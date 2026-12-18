/**
 * Import Outscraper Google Maps CSV exports into data/schools.json.
 *
 *   npm run import -- path/to/outscraper.csv [more.csv ...]          replace all listings
 *   npm run import -- --add path/to/more.csv                          add to existing listings
 *
 * Keeps California rows that are Catholic schools, drops permanently closed places and duplicates,
 * and adds grades, enrollment and county from the federal private school survey (data/nces.json)
 * when a row matches a school there by ZIP and name, or by phone number.
 */
import { readFileSync, writeFileSync } from "fs";
import path from "path";
import { parseCsv } from "./csv";
import { levelsFromGrades, levelsFromName } from "../src/lib/grades";
import { canonical } from "../src/lib/search";
import { slugify, titleCase } from "../src/lib/text";
import { cleanCounty } from "../src/lib/counties";
import type { School } from "../src/lib/types";

type Nces = { id: string; name: string; street: string; city: string; zip: string; phone: string; county: string; students: number | null; grades: string };

const root = process.cwd();
const args = process.argv.slice(2);
const add = args.includes("--add");
const files = args.filter((arg) => !arg.startsWith("--"));
if (!files.length) {
  console.error("Usage: npm run import -- [--add] file.csv [file2.csv ...]");
  process.exit(1);
}

const nces = (JSON.parse(readFileSync(path.join(root, "data/nces.json"), "utf8")) as { schools: Nces[] }).schools;
const existing: School[] = add ? JSON.parse(readFileSync(path.join(root, "data/schools.json"), "utf8")) : [];

const pick = (row: Record<string, string>, ...keys: string[]) => {
  for (const key of keys) if (row[key]) return row[key];
  return "";
};

function num(value: string): number | null {
  const n = Number(value.replace(/,/g, ""));
  return value && Number.isFinite(n) ? n : null;
}

function parseHours(value: string): Record<string, string> {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value) as Record<string, string | string[]>;
    return Object.fromEntries(Object.entries(parsed).map(([day, hours]) => [day, Array.isArray(hours) ? hours.join(", ") : String(hours)]));
  } catch {
    const out: Record<string, string> = {};
    for (const part of value.split("|")) {
      const [day, ...rest] = part.split(",");
      if (day && rest.length) out[day.trim()] = rest.join(",").trim();
    }
    return out;
  }
}

function words(name: string): Set<string> {
  return new Set(canonical(name).split(" ").filter((w) => w && !["school", "catholic", "the", "of", "parish", "academy"].includes(w)));
}

function similar(a: string, b: string): number {
  const x = words(a);
  const y = words(b);
  if (!x.size || !y.size) return 0;
  let both = 0;
  for (const w of x) if (y.has(w)) both++;
  return both / Math.max(x.size, y.size);
}

function matchNces(name: string, zip: string, phone: string): Nces | null {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length === 10) {
    const byPhone = nces.find((n) => n.phone === digits);
    if (byPhone && similar(byPhone.name, name) >= 0.34) return byPhone;
  }
  let best: { n: Nces; s: number } | null = null;
  for (const n of nces) {
    if (n.zip !== zip) continue;
    const s = similar(n.name, name);
    if (s >= 0.5 && (!best || s > best.s)) best = { n, s };
  }
  return best ? best.n : null;
}

const rows = files.flatMap((file) => parseCsv(readFileSync(file, "utf8")));
let skipped = { state: 0, notCatholic: 0, closed: 0, tempClosed: 0, notASchool: 0, dupe: 0 };
const out: School[] = [...existing];
const seenIds = new Set(existing.map((s) => s.id));
const seenNameAddr = new Set(existing.map((s) => `${canonical(s.name)}|${canonical(s.street)}`));
const slugs = new Set(existing.map((s) => s.slug));

for (const row of rows) {
  const name = pick(row, "name");
  if (!name) continue;
  const stateCode = pick(row, "state_code", "us_state", "state");
  const zip = pick(row, "postal_code", "zip").slice(0, 5);
  const isCa = /^(ca|california)$/i.test(stateCode) || /^9[0-6]\d{3}$/.test(zip);
  if (!isCa) {
    skipped.state++;
    continue;
  }
  const status = pick(row, "business_status").toUpperCase();
  if (status === "CLOSED_PERMANENTLY") {
    skipped.closed++;
    continue;
  }
  if (status === "CLOSED_TEMPORARILY") {
    skipped.tempClosed++;
    continue;
  }
  const phone = pick(row, "phone").replace(/[^\d+]/g, "");
  const matched = matchNces(name, zip, phone);
  const typeText = `${pick(row, "category", "type")} ${pick(row, "subtypes")}`.toLowerCase();
  const looksSchool = /school|academy|preschool|kindergarten|education/.test(typeText) || /school|academy|prep|preschool|kindergarten/i.test(name);
  // Keep a row only when the federal survey lists it as a Catholic school, or Google calls it Catholic and a school.
  if (!matched && !(looksSchool && (/catholic/.test(typeText) || /catholic/i.test(name)))) {
    skipped.notCatholic++;
    continue;
  }
  // Churches, diocese offices, universities and religion classes are not schools; other faiths' schools are not Catholic.
  const mainType = pick(row, "category", "type").toLowerCase();
  const notSchool =
    /\b(department|office|superintendent|university|school of religion|school-religion|religious education|faith formation|extended care|science lab|collaborative|educational network|convent|onward scholars|calvary)\b/i.test(name) ||
    (/(?<!the )\b(baptist|lutheran|methodist|presbyterian|adventist|episcopal|foursquare)\b/i.test(name) && !/catholic/i.test(name)) ||
    (/\bchristian\b/i.test(name) && !/catholic/i.test(name)) ||
    (/church$/.test(mainType) && !/school|academy|preschool/i.test(name));
  const churchOnly = /church$/.test(mainType) && !/school|academy|preschool/i.test(name);
  if ((notSchool && !matched) || churchOnly) {
    skipped.notASchool++;
    continue;
  }
  const id = pick(row, "place_id", "google_id") || `${canonical(name)}-${zip}`;
  const street = pick(row, "street", "address");
  const key = `${canonical(name)}|${canonical(street)}`;
  if (seenIds.has(id) || seenNameAddr.has(key)) {
    skipped.dupe++;
    continue;
  }
  seenIds.add(id);
  seenNameAddr.add(key);
  const city = pick(row, "city") || matched?.city || "";
  let slug = slugify(`${name} ${city}`);
  for (let n = 2; slugs.has(slug); n++) slug = `${slugify(`${name} ${city}`)}-${n}`;
  slugs.add(slug);
  const grades = matched?.grades || "";
  out.push({
    id,
    slug,
    name,
    address: pick(row, "full_address", "address") || [street, city, `CA ${zip}`].filter(Boolean).join(", "),
    street,
    city: titleCase(city),
    citySlug: slugify(city),
    county: cleanCounty(matched?.county) || cleanCounty(pick(row, "county", "borough")),
    zip,
    phone,
    website: /^https?:\/\//i.test(pick(row, "site", "website")) ? pick(row, "site", "website") : "",
    latitude: num(pick(row, "latitude")),
    longitude: num(pick(row, "longitude")),
    rating: num(pick(row, "rating")),
    reviews: num(pick(row, "reviews")),
    hours: parseHours(pick(row, "working_hours", "working_hours_old_format")),
    photo: /^https:\/\//.test(pick(row, "photo")) ? pick(row, "photo") : "",
    category: pick(row, "category", "type"),
    about: pick(row, "description"),
    businessStatus: status || "OPERATIONAL",
    grades,
    levels: grades ? levelsFromGrades(grades) : levelsFromName(name),
    students: matched?.students ?? null,
    ncesId: matched?.id || "",
    coed: "",
  });
}

writeFileSync(path.join(root, "data/schools.json"), JSON.stringify(out, null, 1));
writeFileSync(
  path.join(root, "data/meta.json"),
  JSON.stringify({ importedAt: new Date().toISOString(), source: "Outscraper (Google Maps)", count: out.length }, null, 1),
);
const enriched = out.filter((s) => s.ncesId).length;
console.log(`Imported ${out.length} schools (${enriched} matched to the federal survey). Skipped:`, skipped);
