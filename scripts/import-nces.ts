/**
 * Builds data/schools.json from the federal NCES private school list alone
 * (no Google data: no ratings, hours or photos; map pins at the ZIP's center).
 * Use only if the owner wants the NCES list live before the Outscraper file.
 *   npm run import:nces
 * --local-qa adds made-up ratings for local layout checks. Never commit that output.
 */
import { readFileSync, writeFileSync } from "fs";
import path from "path";
import { levelsFromGrades, levelsFromName } from "../src/lib/grades";
import { slugify, titleCase } from "../src/lib/text";
import type { School } from "../src/lib/types";

const root = process.cwd();
const qa = process.argv.includes("--local-qa");
const nces = JSON.parse(readFileSync(path.join(root, "data/nces.json"), "utf8")) as {
  schools: { id: string; name: string; street: string; city: string; zip: string; phone: string; county: string; students: number | null; grades: string }[];
};
const gaz = JSON.parse(readFileSync(path.join(root, "data/ca-gazetteer.json"), "utf8")) as { zips: [string, number, number][] };
const zips = new Map(gaz.zips.map(([z, lat, lng]) => [z, { lat, lng }]));

const fixName = (n: string) =>
  titleCase(n)
    .replace(/\bSt\b(?!\.)/g, "St.")
    .replace(/\bOf\b/g, "of")
    .replace(/\bThe\b(?!^)/g, "the")
    .replace(/^the/, "The")
    .replace(/\bAnd\b/g, "and")
    .replace(/\b(Lady|Mary|Michael|Patrick|Joseph|Anne|Ann|Peter|Paul|John|Jude|Mark|Luke)s\b/g, "$1's")
    .replace(/\b(\w+) S\b/g, "$1's")
    .replace(/\bSt\. la\b/g, "St. La")
    .replace(/\bJserra\b/g, "JSerra");

const used = new Set<string>();
let seed = 7;
const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
const schools: School[] = nces.schools.map((r) => {
  const name = fixName(r.name);
  let slug = slugify(`${name} ${r.city}`);
  let n = 2;
  while (used.has(slug)) slug = slugify(`${name} ${r.city} ${n++}`);
  used.add(slug);
  const z = zips.get(r.zip);
  const levels = levelsFromGrades(r.grades);
  return {
    id: `nces-${r.id}`,
    slug,
    name,
    address: `${r.street}, ${r.city}, CA ${r.zip}`,
    street: r.street,
    city: r.city,
    citySlug: slugify(r.city),
    county: r.county,
    zip: r.zip,
    phone: r.phone,
    website: "",
    latitude: z ? z.lat : null,
    longitude: z ? z.lng : null,
    rating: qa ? Math.round((3.8 + rand() * 1.2) * 10) / 10 : null,
    reviews: qa ? Math.floor(rand() * 300) : null,
    hours: {},
    photo: "",
    category: "Catholic school",
    about: "",
    businessStatus: "OPERATIONAL",
    grades: r.grades,
    levels: levels.length ? levels : levelsFromName(name),
    students: r.students,
    ncesId: r.id,
    coed: "",
  };
});
writeFileSync(path.join(root, "data/schools.json"), JSON.stringify(schools));
writeFileSync(
  path.join(root, "data/meta.json"),
  JSON.stringify({ importedAt: new Date().toISOString(), source: qa ? "LOCAL QA ONLY" : "NCES PSS 2023-24", count: schools.length }, null, 2),
);
console.log(`Wrote ${schools.length} schools${qa ? " (LOCAL QA, made-up ratings)" : ""}.`);
