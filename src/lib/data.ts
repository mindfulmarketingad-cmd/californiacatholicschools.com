import { readFileSync } from "fs";
import path from "path";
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
