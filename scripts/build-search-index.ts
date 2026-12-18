import { mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { encodeLevels, type SearchIndexFile } from "../src/lib/search";
import type { School } from "../src/lib/types";

const root = process.cwd();
const schools = (JSON.parse(readFileSync(path.join(root, "data/schools.json"), "utf8")) as School[]).filter((s) => s.businessStatus !== "CLOSED_PERMANENTLY");
const gaz = JSON.parse(readFileSync(path.join(root, "data/ca-gazetteer.json"), "utf8")) as { places: [string, number, number][]; zips: [string, number, number][] };

const cities = new Map<string, { name: string; slug: string; count: number; lat: number; lng: number; n: number }>();
for (const s of schools) {
  const c = cities.get(s.citySlug) || { name: s.city, slug: s.citySlug, count: 0, lat: 0, lng: 0, n: 0 };
  c.count++;
  if (s.latitude != null && s.longitude != null) {
    c.lat += s.latitude;
    c.lng += s.longitude;
    c.n++;
  }
  cities.set(s.citySlug, c);
}
const placeBySlug = new Map(gaz.places.map(([name, lat, lng]) => [name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), [lat, lng] as [number, number]]));

const file: SearchIndexFile = {
  schools: schools.map((s) => [
    s.slug,
    s.name,
    s.city,
    s.citySlug,
    s.zip,
    s.latitude,
    s.longitude,
    s.rating,
    s.reviews,
    s.photo,
    s.grades,
    encodeLevels(s.levels),
    s.county,
    s.students,
  ]),
  cities: [...cities.values()].map((c) => {
    const known = placeBySlug.get(c.slug);
    const lat = known ? known[0] : c.n ? Math.round((c.lat / c.n) * 1e4) / 1e4 : null;
    const lng = known ? known[1] : c.n ? Math.round((c.lng / c.n) * 1e4) / 1e4 : null;
    return [c.name, c.slug, c.count, lat, lng];
  }),
  zips: gaz.zips,
  places: gaz.places,
};

mkdirSync(path.join(root, "public/search"), { recursive: true });
writeFileSync(path.join(root, "public/search/index.json"), JSON.stringify(file));
writeFileSync(
  path.join(root, "public/search/lucky.json"),
  JSON.stringify(schools.filter((s) => s.businessStatus === "OPERATIONAL" || !s.businessStatus).map((s) => s.slug)),
);
console.log(`Search index: ${file.schools.length} schools, ${file.cities.length} cities, ${file.zips.length} ZIPs.`);
