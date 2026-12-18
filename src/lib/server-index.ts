import { readFileSync } from "fs";
import path from "path";
import { getCities, getSchools } from "./data";
import { encodeLevels, prepareIndex, type SearchIndex, type SearchIndexFile } from "./search";

let cache: SearchIndex | null = null;

/** The same index the browser loads, built in memory on the server. */
export function serverIndex(): SearchIndex {
  if (cache) return cache;
  const gaz = JSON.parse(readFileSync(path.join(process.cwd(), "data", "ca-gazetteer.json"), "utf8")) as { places: [string, number, number][]; zips: [string, number, number][] };
  const file: SearchIndexFile = {
    schools: getSchools().map((s) => [s.slug, s.name, s.city, s.citySlug, s.zip, s.latitude, s.longitude, s.rating, s.reviews, s.photo, s.grades, encodeLevels(s.levels), s.county, s.students]),
    cities: getCities().map((c) => [c.name, c.slug, c.count, c.lat, c.lng]),
    zips: gaz.zips,
    places: gaz.places,
  };
  cache = prepareIndex(file);
  return cache;
}
