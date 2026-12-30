import { readFileSync } from "fs";
import path from "path";
import { dioceseFor } from "./dioceses";
import { levelsFromGrades } from "./grades";
import { haversineMiles, slugify, titleCase } from "./text";
import type { DataMeta, School } from "./types";

type Gaz = { places: [string, number, number][]; zips: [string, number, number][] };

let schoolsCache: School[] | null = null;
let gazCache: { places: Map<string, { name: string; lat: number; lng: number }>; zips: Map<string, { lat: number; lng: number }> } | null = null;

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(path.join(process.cwd(), "data", file), "utf8")) as T;
}

export function getSchools(): School[] {
  if (!schoolsCache) {
    schoolsCache = readJson<School[]>("schools.json").filter((school) => school.businessStatus !== "CLOSED_PERMANENTLY");
  }
  return schoolsCache;
}

export function getMeta(): DataMeta {
  return readJson<DataMeta>("meta.json");
}

export function getSchool(slug: string): School | undefined {
  return getSchools().find((school) => school.slug === slug);
}

export function gazetteer() {
  if (!gazCache) {
    const raw = readJson<Gaz>("ca-gazetteer.json");
    gazCache = {
      places: new Map(raw.places.map(([name, lat, lng]) => [slugify(name), { name, lat, lng }])),
      zips: new Map(raw.zips.map(([zip, lat, lng]) => [zip, { lat, lng }])),
    };
  }
  return gazCache;
}

export type City = { name: string; slug: string; count: number; county: string; lat: number | null; lng: number | null };

export function getCities(): City[] {
  const map = new Map<string, City>();
  for (const school of getSchools()) {
    if (!school.citySlug) continue;
    const city = map.get(school.citySlug) || { name: school.city, slug: school.citySlug, count: 0, county: school.county, lat: null, lng: null };
    city.count += 1;
    if (!city.county && school.county) city.county = school.county;
    map.set(school.citySlug, city);
  }
  const gaz = gazetteer();
  for (const city of map.values()) {
    const place = gaz.places.get(city.slug);
    if (place) {
      city.lat = place.lat;
      city.lng = place.lng;
    } else {
      const pts = getSchools().filter((s) => s.citySlug === city.slug && s.latitude != null && s.longitude != null);
      if (pts.length) {
        city.lat = pts.reduce((sum, s) => sum + (s.latitude as number), 0) / pts.length;
        city.lng = pts.reduce((sum, s) => sum + (s.longitude as number), 0) / pts.length;
      }
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function getCity(slug: string): City | undefined {
  return getCities().find((city) => city.slug === slug);
}

export function schoolsInCity(slug: string): School[] {
  return rankSchools(getSchools().filter((school) => school.citySlug === slug));
}

/** Bayesian average so a 5.0 with 3 reviews does not beat a 4.8 with 300. */
export function score(school: School): number {
  const prior = 4.4;
  const weight = 25;
  const n = school.reviews || 0;
  const r = school.rating ?? prior;
  return (r * n + prior * weight) / (n + weight);
}

/** Most ratings first, then score, as the directory standard asks. Google shows no reviews for most schools, so then: has a photo, then enrollment. */
export function reviewedCount(list: School[]): number {
  return list.filter((s) => (s.reviews || 0) > 0).length;
}


export function rankSchools(list: School[]): School[] {
  return [...list].sort(
    (a, b) => (b.reviews || 0) - (a.reviews || 0) ||
      score(b) - score(a) ||
      Number(Boolean(b.photo)) - Number(Boolean(a.photo)) ||
      (b.students || 0) - (a.students || 0) ||
      a.name.localeCompare(b.name),
  );
}

export function nearestSchools(lat: number, lng: number, limit = 12, list = getSchools()) {
  return list
    .filter((s) => s.latitude != null && s.longitude != null)
    .map((school) => ({ school, miles: haversineMiles(lat, lng, school.latitude as number, school.longitude as number) }))
    .sort((a, b) => a.miles - b.miles)
    .slice(0, limit);
}

export function nearbyCities(city: City, limit = 8): City[] {
  if (city.lat == null || city.lng == null) return [];
  return getCities()
    .filter((other) => other.slug !== city.slug && other.lat != null && other.lng != null)
    .map((other) => ({ other, d: haversineMiles(city.lat as number, city.lng as number, other.lat as number, other.lng as number) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, limit)
    .map((item) => item.other);
}

export function cityLabel(name: string): string {
  return titleCase(name);
}

export function counties(): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const school of getSchools()) if (school.county) map.set(school.county, (map.get(school.county) || 0) + 1);
  return [...map.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}

export type County = { name: string; slug: string; count: number; diocese: string; cities: City[] };

export function getCounties(): County[] {
  const cities = getCities();
  const map = new Map<string, County>();
  for (const school of getSchools()) {
    if (!school.county) continue;
    const slug = slugify(school.county);
    const county = map.get(slug) || { name: school.county, slug, count: 0, diocese: dioceseFor(school.county), cities: [] };
    county.count += 1;
    map.set(slug, county);
  }
  for (const county of map.values()) {
    const slugs = new Set(getSchools().filter((s) => s.county === county.name).map((s) => s.citySlug));
    county.cities = cities.filter((c) => slugs.has(c.slug));
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/**
 * A county page is worth indexing when it lists at least `min` schools and is not just a copy of one
 * city page (San Francisco is both a city and a county, so its county page would repeat the city page).
 */
export function isCountyIndexable(county: County, min: number): boolean {
  if (county.count < min) return false;
  const biggest = county.cities[0]?.count || 0;
  return biggest / county.count < 0.8;
}

export function getCounty(slug: string): County | undefined {
  return getCounties().find((c) => c.slug === slug);
}

export function countySlug(name: string): string {
  return slugify(name);
}

export function schoolsInCounty(name: string): School[] {
  return rankSchools(getSchools().filter((s) => s.county === name));
}

/** True when the street field is a campus street, not just "City, CA ZIP". */
export function hasStreetAddress(school: School): boolean {
  const street = (school.street || "").trim();
  if (!street) return false;
  if (/^\d/.test(street)) return true;
  const cityZip = `${school.city}, CA ${school.zip}`.trim().toLowerCase();
  if (street.toLowerCase() === cityZip) return false;
  if (/,\s*CA\s*\d{5}$/i.test(street) && !/\d/.test(street.split(",")[0] || "")) return false;
  return true;
}

/**
 * Count of sourced facts that make a listing page more than a name and a city.
 * A page with fewer than two of these is treated as thin and stays noindex.
 */
export function listingContentFacts(school: School): number {
  return [
    hasStreetAddress(school),
    Boolean(school.phone),
    Boolean(school.website),
    Boolean(school.hours && Object.keys(school.hours).length),
    Boolean(school.grades),
    school.students != null,
    Boolean(school.photo),
    Boolean(school.reviews),
    Boolean(school.about),
  ].filter(Boolean).length;
}

/**
 * Listing pages with substantial sourced content are indexable.
 * Thin pages (almost no street, contact, grades, hours, photo or reviews) stay noindex, follow.
 */
export function isListingIndexable(slug: string): boolean {
  const school = getSchool(slug);
  return Boolean(school && listingContentFacts(school) >= 2);
}

type NcesRow = { id: string; name: string; street: string; city: string; zip: string; county: string; students: number | null; grades: string };
let ncesHighCache: { name: string; city: string; county: string; id: string; lat: number; lng: number }[] | null = null;

/** High schools (grades reaching 9th or above) in the federal survey, placed at their ZIP's center. */
function ncesHighSchools() {
  if (!ncesHighCache) {
    const rows = readJson<{ schools: NcesRow[] }>("nces.json").schools;
    const zips = gazetteer().zips;
    ncesHighCache = rows
      .filter((r) => levelsFromGrades(r.grades).includes("high"))
      .flatMap((r) => {
        const z = zips.get(r.zip);
        return z ? [{ name: surveyName(r.name), city: r.city, county: r.county, id: r.id, lat: z.lat, lng: z.lng }] : [];
      });
  }
  return ncesHighCache;
}

export function surveyName(raw: string): string {
  return titleCase(raw)
    .replace(/\bSt\b(?!\.)/g, "St.")
    .replace(/\b(Of|The|And)\b/g, (w) => w.toLowerCase())
    .replace(/^the/, "The")
    .replace(/\b(\w+) S\b/g, "$1's")
    .replace(/\b(los|las|la) (Angeles|Altos|Gatos|Vegas|Mesa|Habra|Verne|Puente|Jolla|Crescenta)\b/g, (_, a: string, b: string) => `${a[0].toUpperCase()}${a.slice(1)} ${b}`);
}

export type NearHigh = { name: string; city: string; miles: number; slug: string | null };

/**
 * Closest Catholic high school: from this directory's listings, or from the federal survey's full
 * California list when the school is not listed here yet (then distance is to its ZIP's center).
 */
export function nearestHighSchool(lat: number, lng: number, exclude: Set<string> = new Set()): NearHigh | null {
  const listed = nearestSchools(lat, lng, 400).find((n) => n.school.levels.includes("high") && !exclude.has(n.school.slug));
  const listedIds = new Set(getSchools().map((s) => s.ncesId).filter(Boolean));
  const survey = ncesHighSchools()
    .filter((h) => !listedIds.has(h.id))
    .map((h) => ({ h, miles: haversineMiles(lat, lng, h.lat, h.lng) }))
    .sort((a, b) => a.miles - b.miles)[0];
  const best: NearHigh[] = [];
  if (listed) best.push({ name: listed.school.name, city: listed.school.city, miles: listed.miles, slug: listed.school.slug });
  if (survey) best.push({ name: survey.h.name, city: titleCase(survey.h.city), miles: survey.miles, slug: null });
  return best.sort((a, b) => a.miles - b.miles)[0] || null;
}

/** High schools the federal survey lists in a city that this directory does not list yet. */
export function surveyHighSchoolsIn(cityName: string): string[] {
  const listedIds = new Set(getSchools().map((s) => s.ncesId).filter(Boolean));
  const key = slugify(cityName);
  return ncesHighSchools().filter((h) => slugify(h.city) === key && !listedIds.has(h.id)).map((h) => h.name);
}

export function surveyHighSchoolsInCounty(county: string): string[] {
  const listedIds = new Set(getSchools().map((s) => s.ncesId).filter(Boolean));
  return ncesHighSchools().filter((h) => h.county === county && !listedIds.has(h.id)).map((h) => `${h.name} (${titleCase(h.city)})`);
}
