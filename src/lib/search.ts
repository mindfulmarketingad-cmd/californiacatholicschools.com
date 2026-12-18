/**
 * Smart search shared by the browser (autocomplete) and the server (/search results).
 * Reads intent from plain language: "catholic high schools in sacramento", "pre-k near 94110",
 * "st marys stockton", typos like "sacremento" or "jesuit hgih".
 */
import { damerau, haversineMiles, normalize, slugify } from "./text";
import type { GradeLevel } from "./types";

export type IndexSchool = {
  slug: string;
  name: string;
  city: string;
  citySlug: string;
  zip: string;
  lat: number | null;
  lng: number | null;
  rating: number | null;
  reviews: number | null;
  photo: string;
  grades: string;
  levels: GradeLevel[];
  county: string;
  students: number | null;
  /** Normalized name for matching. */
  key: string;
  words: string[];
};

export type IndexCity = { name: string; slug: string; count: number; lat: number | null; lng: number | null };

export type SearchIndex = {
  schools: IndexSchool[];
  cities: IndexCity[];
  /** Every California ZIP and place we know, so empty areas still resolve to a point. */
  zips: Map<string, { lat: number; lng: number }>;
  places: { name: string; slug: string; lat: number; lng: number }[];
};

export type SchoolTuple = [string, string, string, string, string, number | null, number | null, number | null, number | null, string, string, string, string, number | null];

export type SearchIndexFile = {
  schools: SchoolTuple[];
  cities: [string, string, number, number | null, number | null][];
  zips: [string, number, number][];
  places: [string, number, number][];
};

const LEVEL_CODES: Record<string, GradeLevel> = { p: "preschool", e: "elementary", m: "middle", h: "high" };

export function encodeLevels(levels: GradeLevel[]): string {
  return levels.map((level) => level[0]).join("");
}

export function prepareIndex(file: SearchIndexFile): SearchIndex {
  return {
    schools: file.schools.map((row) => {
      const key = canonical(row[1]);
      return {
        slug: row[0],
        name: row[1],
        city: row[2],
        citySlug: row[3],
        zip: row[4],
        lat: row[5],
        lng: row[6],
        rating: row[7],
        reviews: row[8],
        photo: row[9],
        grades: row[10],
        levels: row[11].split("").map((c) => LEVEL_CODES[c]).filter(Boolean),
        county: row[12],
        students: row[13] ?? null,
        key,
        words: key.split(" ").filter(Boolean),
      };
    }),
    cities: file.cities.map(([name, slug, count, lat, lng]) => ({ name, slug, count, lat, lng })),
    zips: new Map(file.zips.map(([zip, lat, lng]) => [zip, { lat, lng }])),
    places: file.places.map(([name, lat, lng]) => ({ name, slug: slugify(name), lat, lng })),
  };
}

/** Lowercase, no punctuation, Saint/Mount/Santa spelled one way. */
export function canonical(value: string): string {
  return normalize(value)
    .replace(/\bsaints?\b/g, (m) => (m === "saints" ? "sts" : "st"))
    .replace(/\bmount\b/g, "mt")
    .replace(/\bsainte\b/g, "ste")
    .replace(/\bacademy\b/g, "academy")
    .replace(/\s+/g, " ")
    .trim();
}

const LEVEL_WORDS: [RegExp, GradeLevel][] = [
  [/\b(pre ?school|pre ?k|pk|tk|transitional kindergarten|daycare|day care|nursery|early (learning|education|childhood))\b/, "preschool"],
  [/\b(elementary|grade school|grammar school|primary|kindergarten|k ?8|k ?through ?8|parish school|parochial)\b/, "elementary"],
  [/\b(middle( school)?|junior high|jr high|6 ?8|intermediate)\b/, "middle"],
  [/\b(high ?schools?|hs|prep|preparatory|secondary|9 ?12|college prep)\b/, "high"],
];

const STOP = new Set([
  "catholic", "catholics", "school", "schools", "in", "near", "nearby", "around", "best", "top", "good", "rated", "private",
  "ca", "calif", "california", "the", "a", "an", "of", "for", "and", "me", "my", "area", "list", "find", "show", "christian", "roman",
]);

export type ReadQuery = {
  raw: string;
  levels: GradeLevel[];
  nearMe: boolean;
  zip: string;
  /** What is left after levels, ZIPs and filler words are taken out. */
  rest: string;
  coed: "" | "girls" | "boys";
};

export function readQuery(query: string): ReadQuery {
  let text = canonical(query);
  const levels: GradeLevel[] = [];
  for (const [pattern, level] of LEVEL_WORDS) {
    if (pattern.test(text)) {
      levels.push(level);
      text = text.replace(pattern, " ");
    }
  }
  let coed: ReadQuery["coed"] = "";
  if (/\b(all )?girls?\b/.test(text)) {
    coed = "girls";
    text = text.replace(/\b(all )?girls?\b/, " ");
  } else if (/\b(all )?boys?\b/.test(text)) {
    coed = "boys";
    text = text.replace(/\b(all )?boys?\b/, " ");
  }
  const nearMe = /\bnear me\b|\bnearby\b|\bclose to me\b|\baround me\b/.test(normalize(query));
  const zipMatch = text.match(/\b(9[0-6]\d{3})\b/);
  const zip = zipMatch ? zipMatch[1] : "";
  if (zip) text = text.replace(zip, " ");
  const rest = text
    .split(" ")
    .filter((word) => word && !STOP.has(word))
    .join(" ")
    .trim();
  return { raw: query, levels, nearMe, zip, rest, coed };
}

export type Place =
  | { kind: "city"; name: string; slug: string; lat: number | null; lng: number | null; listed: boolean }
  | { kind: "zip"; name: string; zip: string; lat: number; lng: number }
  | { kind: "county"; name: string };

/** Find a city, county or ZIP inside free text. Returns the place and the words it used. */
export function findPlace(index: SearchIndex, rest: string, zip: string): { place: Place | null; leftover: string } {
  if (zip) {
    const point = index.zips.get(zip);
    if (point) return { place: { kind: "zip", name: zip, zip, lat: point.lat, lng: point.lng }, leftover: rest };
  }
  if (!rest) return { place: null, leftover: "" };
  const words = rest.split(" ");
  const countyAt = words.indexOf("county");
  if (countyAt > 0) {
    for (let take = Math.min(3, countyAt); take >= 1; take--) {
      const name = words.slice(countyAt - take, countyAt).join(" ");
      const hit = index.schools.find((school) => normalize(school.county) === name);
      if (hit) {
        return { place: { kind: "county", name: hit.county }, leftover: [...words.slice(0, countyAt - take), ...words.slice(countyAt + 1)].join(" ") };
      }
    }
  }
  // Longest run of words that names a city, exact first, then one typo per word.
  for (let size = Math.min(4, words.length); size >= 1; size--) {
    for (let start = 0; start + size <= words.length; start++) {
      const phrase = words.slice(start, start + size).join(" ");
      const leftover = [...words.slice(0, start), ...words.slice(start + size)].join(" ");
      const city = cityByName(index, phrase, false);
      if (city) return { place: city, leftover };
    }
  }
  for (let size = Math.min(4, words.length); size >= 1; size--) {
    for (let start = 0; start + size <= words.length; start++) {
      const phrase = words.slice(start, start + size).join(" ");
      if (phrase.length < 5) continue;
      const leftover = [...words.slice(0, start), ...words.slice(start + size)].join(" ");
      // A school name word ("joseph") must not be read as a misspelled city.
      if (leftover === "" && index.schools.some((school) => school.words.includes(phrase))) continue;
      const city = cityByName(index, phrase, true);
      if (city) return { place: city, leftover };
    }
  }
  return { place: null, leftover: rest };
}

function cityByName(index: SearchIndex, phrase: string, fuzzy: boolean): Place | null {
  const slug = slugify(phrase.replace(/\bst\b/g, "saint").replace(/\bmt\b/g, "mount"));
  const plain = slugify(phrase);
  const listed = index.cities.find((city) => city.slug === plain || city.slug === slug);
  if (listed) return { kind: "city", name: listed.name, slug: listed.slug, lat: listed.lat, lng: listed.lng, listed: true };
  const known = index.places.find((place) => place.slug === plain || place.slug === slug);
  if (known) return { kind: "city", name: known.name, slug: known.slug, lat: known.lat, lng: known.lng, listed: false };
  if (!fuzzy) return null;
  const limit = phrase.length >= 8 ? 2 : 1;
  let best: { d: number; city: Place } | null = null;
  for (const city of index.cities) {
    const d = damerau(plain.replace(/-/g, " "), city.name.toLowerCase(), limit);
    if (d <= limit && (!best || d < best.d)) best = { d, city: { kind: "city", name: city.name, slug: city.slug, lat: city.lat, lng: city.lng, listed: true } };
  }
  if (best) return best.city;
  for (const place of index.places) {
    const d = damerau(plain.replace(/-/g, " "), place.name.toLowerCase(), limit);
    if (d <= limit && (!best || d < best.d)) best = { d, city: { kind: "city", name: place.name, slug: place.slug, lat: place.lat, lng: place.lng, listed: false } };
  }
  return best ? best.city : null;
}

/** 0 = exact, higher = looser; -1 = no match. */
export function nameScore(school: IndexSchool, text: string): number {
  if (!text) return -1;
  const q = canonical(text);
  if (!q) return -1;
  if (school.key === q) return 0;
  if (school.key.startsWith(q)) return 1;
  if (school.key.includes(` ${q}`) || school.key.includes(q)) return 2;
  const tokens = q.split(" ").filter((t) => t && !STOP.has(t));
  if (!tokens.length) return -1;
  let total = 3;
  for (const token of tokens) {
    if (school.words.some((word) => word === token)) continue;
    if (token.length >= 3 && school.words.some((word) => word.startsWith(token))) {
      total += 1;
      continue;
    }
    const limit = token.length >= 7 ? 2 : token.length >= 4 ? 1 : 0;
    if (limit && school.words.some((word) => damerau(token, word, limit) <= limit)) {
      total += 3;
      continue;
    }
    return -1;
  }
  return total;
}

export type Suggestion =
  | { kind: "school"; key: string; label: string; hint: string; slug: string; photo: string }
  | { kind: "city"; key: string; label: string; hint: string; slug: string; listed: boolean }
  | { kind: "zip"; key: string; label: string; hint: string }
  | { kind: "query"; key: string; label: string; hint: string };

const LEVEL_PLURAL: Record<GradeLevel, string> = {
  preschool: "Catholic preschools",
  elementary: "Catholic elementary schools",
  middle: "Catholic middle schools",
  high: "Catholic high schools",
};

export function suggest(index: SearchIndex, query: string, limit = 8, scopeCity = ""): Suggestion[] {
  const typed = query.trim();
  if (!typed) return [];
  const read = readQuery(typed);
  const out: Suggestion[] = [];
  const seen = new Set<string>();
  const push = (item: Suggestion) => {
    if (out.length >= limit || seen.has(item.key)) return;
    seen.add(item.key);
    out.push(item);
  };
  const digits = typed.replace(/\s/g, "");
  if (/^\d{1,5}$/.test(digits)) {
    const zips = [...index.zips.keys()].filter((zip) => zip.startsWith(digits)).sort();
    const withSchools = new Set(index.schools.map((s) => s.zip));
    zips.sort((a, b) => Number(withSchools.has(b)) - Number(withSchools.has(a)) || a.localeCompare(b));
    for (const zip of zips.slice(0, 5)) push({ kind: "zip", key: `zip:${zip}`, label: zip, hint: withSchools.has(zip) ? "ZIP code" : "ZIP code · nearest schools" });
  }
  const { place, leftover } = findPlace(index, read.rest, read.zip);
  const placeName = place ? (place.kind === "county" ? `${place.name} County` : place.name) : "";
  // Grade level + place: "high schools in Fresno".
  if (read.levels.length) {
    const where = placeName || (scopeCity || "");
    for (const level of read.levels) {
      push({ kind: "query", key: `q:${level}:${where}`, label: `${LEVEL_PLURAL[level]}${where ? ` in ${where}` : read.nearMe ? " near me" : " in California"}`, hint: "Search" });
    }
  }
  const prefix = canonical(read.rest);
  if (!scopeCity && prefix && !/^\d+$/.test(prefix)) {
    const starts = index.cities.filter((city) => city.name.toLowerCase().startsWith(prefix) || slugify(city.name).startsWith(slugify(prefix)));
    for (const city of starts.slice(0, 3)) push({ kind: "city", key: `city:${city.slug}`, label: `${city.name}, CA`, hint: `${city.count} ${city.count === 1 ? "school" : "schools"}`, slug: city.slug, listed: true });
    if (place && place.kind === "city") push({ kind: "city", key: `city:${place.slug}`, label: `${place.name}, CA`, hint: place.listed ? "City" : "City · nearest schools", slug: place.slug, listed: place.listed });
    if (out.length < 3) {
      for (const known of index.places.filter((p) => p.name.toLowerCase().startsWith(prefix)).slice(0, 2)) {
        push({ kind: "city", key: `city:${known.slug}`, label: `${known.name}, CA`, hint: "City · nearest schools", slug: known.slug, listed: false });
      }
    }
  }
  const nameText = place ? leftover : read.rest;
  const pool = index.schools.filter((school) => {
    if (scopeCity && school.citySlug !== scopeCity) return false;
    if (place?.kind === "city" && place.listed && leftover && school.citySlug !== place.slug) return false;
    if (read.levels.length && school.levels.length && !read.levels.some((level) => school.levels.includes(level))) return false;
    return true;
  });
  const hits = pool
    .map((school) => ({ school, s: nameScore(school, nameText || (place ? "" : typed)) }))
    .filter((item) => item.s >= 0)
    .sort((a, b) => a.s - b.s || (b.school.reviews || 0) - (a.school.reviews || 0));
  for (const { school } of hits) {
    push({ kind: "school", key: `school:${school.slug}`, label: school.name, hint: `${school.city}${school.grades ? ` · ${school.grades}` : ""}`, slug: school.slug, photo: school.photo });
  }
  if (!out.length && prefix.length >= 3) {
    push({ kind: "query", key: `q:${typed}`, label: typed, hint: "Search all schools" });
  }
  return out.slice(0, limit);
}

export type RankedSchool = { school: IndexSchool; miles: number | null };

export type Answer = {
  heading: string;
  place: Place | null;
  levels: GradeLevel[];
  coed: ReadQuery["coed"];
  results: RankedSchool[];
  origin: { lat: number; lng: number } | null;
  matched: boolean;
  note: string;
};

const RADIUS_MILES = 25;

export function answer(index: SearchIndex, query: string, near: { lat: number; lng: number } | null = null, scopeCity = ""): Answer {
  const read = readQuery(query || (near ? "near me" : ""));
  let { place, leftover } = findPlace(index, read.rest, read.zip);
  if (!place && scopeCity) {
    const city = index.cities.find((c) => c.slug === scopeCity);
    if (city) place = { kind: "city", name: city.name, slug: city.slug, lat: city.lat, lng: city.lng, listed: true };
  }
  const levelOk = (s: IndexSchool) => !read.levels.length || !s.levels.length || read.levels.some((level) => s.levels.includes(level));
  const levelLabel = read.levels.length ? LEVEL_PLURAL[read.levels[0]] : "Catholic schools";

  let origin: { lat: number; lng: number } | null = near;
  if (place?.kind === "zip") origin = { lat: place.lat, lng: place.lng };
  if (place?.kind === "city" && place.lat != null && place.lng != null) origin = { lat: place.lat, lng: place.lng };

  const nameText = place ? leftover : read.rest;
  if (nameText) {
    const named = index.schools
      .filter((s) => (place?.kind === "city" && place.listed ? s.citySlug === place.slug || !origin : true))
      .map((school) => ({ school, s: nameScore(school, nameText) }))
      .filter((item) => item.s >= 0 && levelOk(item.school))
      .sort((a, b) => a.s - b.s || (b.school.reviews || 0) - (a.school.reviews || 0));
    if (named.length) {
      return {
        heading: `Schools matching “${query.trim()}”`,
        place,
        levels: read.levels,
        coed: read.coed,
        results: named.slice(0, 40).map(({ school }) => ({ school, miles: origin && school.lat != null && school.lng != null ? haversineMiles(origin.lat, origin.lng, school.lat, school.lng) : null })),
        origin,
        matched: true,
        note: "",
      };
    }
  }

  let pool = index.schools.filter((s) => levelOk(s));
  let note = "";
  if (place?.kind === "county") {
    pool = pool.filter((s) => s.county === place.name);
    return { heading: `${levelLabel} in ${place.name} County`, place, levels: read.levels, coed: read.coed, results: byReviews(pool), origin: null, matched: pool.length > 0, note };
  }
  if (place?.kind === "city" && place.listed) {
    const inCity = pool.filter((s) => s.citySlug === place.slug);
    const others = origin ? withinRadius(pool.filter((s) => s.citySlug !== place.slug), origin, RADIUS_MILES) : [];
    const results = [...withMiles(inCity, origin), ...others];
    return {
      heading: `${levelLabel} in ${place.name}, CA`,
      place,
      levels: read.levels,
      coed: read.coed,
      results,
      origin,
      matched: results.length > 0,
      note: inCity.length ? "" : `No listed ${levelLabel.toLowerCase()} in ${place.name} yet. These are the closest.`,
    };
  }
  if (origin) {
    let results = withinRadius(pool, origin, RADIUS_MILES);
    if (!results.length) {
      results = withMiles(pool, origin).sort((a, b) => (a.miles ?? 1e9) - (b.miles ?? 1e9)).slice(0, 12);
      if (results.length) note = `Nothing within ${RADIUS_MILES} miles. These are the closest.`;
    }
    const where = place ? (place.kind === "zip" ? `ZIP ${place.zip}` : `${place.name}, CA`) : "you";
    return { heading: `${levelLabel} near ${where}`, place, levels: read.levels, coed: read.coed, results, origin, matched: results.length > 0, note };
  }
  if (!read.rest && !read.zip) {
    return { heading: `${levelLabel} in California`, place: null, levels: read.levels, coed: read.coed, results: byReviews(pool), origin: null, matched: pool.length > 0, note };
  }
  return { heading: `No schools match “${query.trim()}”`, place: null, levels: read.levels, coed: read.coed, results: [], origin: null, matched: false, note: "" };
}

function withMiles(list: IndexSchool[], origin: { lat: number; lng: number } | null): RankedSchool[] {
  return list.map((school) => ({
    school,
    miles: origin && school.lat != null && school.lng != null ? haversineMiles(origin.lat, origin.lng, school.lat, school.lng) : null,
  })).sort((a, b) => (b.school.reviews || 0) - (a.school.reviews || 0));
}

function withinRadius(list: IndexSchool[], origin: { lat: number; lng: number }, radius: number): RankedSchool[] {
  return withMiles(list, origin)
    .filter((row) => row.miles != null && row.miles <= radius)
    .sort((a, b) => (a.miles as number) - (b.miles as number));
}

function byReviews(list: IndexSchool[]): RankedSchool[] {
  return [...list].sort((a, b) => (b.reviews || 0) - (a.reviews || 0) || a.name.localeCompare(b.name)).map((school) => ({ school, miles: null }));
}

/** One respelling for a search that found nothing: "sacremento" -> "sacramento". */
export function didYouMean(index: SearchIndex, query: string): string {
  const read = readQuery(query);
  const words = read.rest.split(" ").filter(Boolean);
  if (!words.length) return "";
  const vocab = new Set<string>();
  for (const s of index.schools) for (const w of s.words) vocab.add(w);
  for (const c of index.cities) for (const w of normalize(c.name).split(" ")) vocab.add(w);
  let changed = false;
  const fixed = words.map((word) => {
    if (vocab.has(word) || word.length < 4) return word;
    let best = "";
    let bestD = 3;
    for (const candidate of vocab) {
      const d = damerau(word, candidate, 2);
      if (d < bestD) {
        bestD = d;
        best = candidate;
      }
    }
    if (best) {
      changed = true;
      return best;
    }
    return word;
  });
  if (!changed) return "";
  const levelWords = read.levels.map((level) => ({ preschool: "preschool", elementary: "elementary", middle: "middle school", high: "high school" })[level]);
  return [...levelWords, fixed.join(" ")].join(" ").trim();
}
