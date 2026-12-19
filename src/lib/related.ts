/** "Similar searches" shown at the bottom of search results. Every suggestion is checked to return schools. */
import { getCities, getCity } from "./data";
import { answer, type Answer, type SearchIndex } from "./search";
import { haversineMiles, normalize } from "./text";
import type { GradeLevel } from "./types";

const WORD: Record<GradeLevel, string> = {
  preschool: "preschools",
  elementary: "elementary schools",
  middle: "middle schools",
  high: "high schools",
};
const ORDER: GradeLevel[] = ["high", "preschool", "elementary", "middle"];

function closestCities(lat: number, lng: number, skip: string, n: number) {
  return getCities()
    .filter((c) => c.slug !== skip && c.lat != null && c.lng != null)
    .map((c) => ({ c, d: haversineMiles(lat, lng, c.lat as number, c.lng as number) }))
    .sort((a, b) => a.d - b.d || b.c.count - a.c.count)
    .slice(0, n)
    .map((x) => x.c);
}

export function relatedSearches(index: SearchIndex, q: string, result: Answer, topCitySlug = "", max = 8): string[] {
  const out: string[] = [];
  const level = result.levels[0];
  const what = level ? `Catholic ${WORD[level]}` : "Catholic schools";
  const place = result.place;
  const otherLevels = ORDER.filter((l) => !result.levels.includes(l));

  let anchor: { name: string; slug: string; lat: number | null; lng: number | null; county: string } | null = null;
  if (place?.kind === "city") {
    const c = getCity(place.slug);
    anchor = { name: place.name, slug: place.slug, lat: place.lat, lng: place.lng, county: c?.county || "" };
  } else if (!place && topCitySlug && q.trim()) {
    const c = getCity(topCitySlug);
    if (c) anchor = { name: c.name, slug: c.slug, lat: c.lat, lng: c.lng, county: c.county };
  }

  if (place?.kind === "zip") {
    for (const l of otherLevels.slice(0, 2)) out.push(`Catholic ${WORD[l]} near ${place.zip}`);
    if (level) out.push(`Catholic schools near ${place.zip}`);
    for (const c of closestCities(place.lat, place.lng, "", 5)) out.push(`${what} in ${c.name}`);
  } else if (place?.kind === "county") {
    for (const l of otherLevels.slice(0, 2)) out.push(`Catholic ${WORD[l]} in ${place.name} County`);
    if (level) out.push(`Catholic schools in ${place.name} County`);
    const top = getCities().filter((c) => c.county === place.name).sort((a, b) => b.count - a.count).slice(0, 5);
    for (const c of top) out.push(`${what} in ${c.name}`);
  } else if (anchor) {
    if (!place) out.push(`Catholic schools in ${anchor.name}`);
    for (const l of otherLevels.slice(0, place ? 3 : 2)) out.push(`Catholic ${WORD[l]} in ${anchor.name}`);
    if (level && place) out.push(`Catholic schools in ${anchor.name}`);
    if (anchor.lat != null && anchor.lng != null) for (const c of closestCities(anchor.lat, anchor.lng, anchor.slug, 4)) out.push(`${what} in ${c.name}`);
    if (anchor.county) out.push(`${what} in ${anchor.county} County`);
  } else {
    for (const c of getCities().slice(0, 4)) out.push(`Catholic schools in ${c.name}`);
    for (const l of ORDER.slice(0, 3)) out.push(`Catholic ${WORD[l]} in California`);
    out.push("Catholic schools near me");
  }

  const seen = new Set([normalize(q)]);
  const keep: string[] = [];
  for (const s of out) {
    const key = normalize(s);
    if (seen.has(key)) continue;
    seen.add(key);
    if (!/near me$/.test(s) && !answer(index, s).results.length) continue;
    keep.push(s);
    if (keep.length >= max) break;
  }
  return keep;
}
