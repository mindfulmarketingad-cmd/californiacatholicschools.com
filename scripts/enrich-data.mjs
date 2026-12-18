/**
 * Second pass over data/schools.json (run after an import):
 *  1. Matches more schools to the federal private school survey (data/nces.json)
 *     when the street number and ZIP agree, or the phone number agrees.
 *  2. Fills an empty county from other schools in the same city, then from the survey.
 *   node scripts/enrich-data.mjs
 */
import { readFileSync, writeFileSync } from "fs";

const S = JSON.parse(readFileSync("data/schools.json", "utf8"));
const N = JSON.parse(readFileSync("data/nces.json", "utf8")).schools;
const used = new Set(S.filter((s) => s.ncesId).map((s) => s.ncesId));
const STOP = new Set(["school", "catholic", "the", "of", "parish", "academy", "elementary", "private", "middle", "high", "preschool", "and", "inc", "st", "saint"]);
const words = (n) => new Set(String(n).toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)));
const shareWord = (a, b) => { const y = words(b); return [...words(a)].some((w) => y.has(w)); };
const streetNo = (s) => (String(s || "").match(/^\s*(\d+)/) || [])[1] || "";
const levels = (grades) => {
  const n = (t) => (t === "PK" ? -1 : t === "KG" ? 0 : Number(t));
  const [a, b] = grades.split("-");
  const lo = n(a), hi = n(b || a);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [];
  const out = [];
  if (lo <= -1) out.push("preschool");
  if (lo <= 5 && hi >= 0) out.push("elementary");
  if (lo <= 8 && hi >= 6) out.push("middle");
  if (hi >= 9) out.push("high");
  return out;
};

let matched = 0;
for (const s of S) {
  if (s.ncesId) continue;
  const phone = String(s.phone || "").replace(/\D/g, "").slice(-10);
  const no = streetNo(s.street);
  // Same address alone is not enough (two schools can share a campus): also need the same phone or a shared name word.
  const hit = N.find((n) => {
    if (used.has(n.id)) return false;
    const samePhone = phone.length === 10 && n.phone === phone;
    const sameAddress = no && n.zip === s.zip && streetNo(n.street) === no;
    return (sameAddress && (samePhone || shareWord(n.name, s.name))) || (samePhone && shareWord(n.name, s.name));
  });
  if (!hit) continue;
  used.add(hit.id);
  s.ncesId = hit.id;
  s.grades = hit.grades;
  s.students = hit.students;
  const lv = levels(hit.grades);
  if (lv.length) s.levels = lv;
  if (!s.county && hit.county) s.county = hit.county;
  matched++;
}

const cityCounty = new Map();
for (const s of S) if (s.county && s.citySlug && !cityCounty.has(s.citySlug)) cityCounty.set(s.citySlug, s.county);
for (const n of N) {
  const slug = n.city.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (n.county && !cityCounty.has(slug)) cityCounty.set(slug, n.county);
}
// Counties for cities no school or survey row gives one for (plain geography).
const KNOWN = { "el-monte": "Los Angeles", clio: "Plumas", rialto: "San Bernardino", oroville: "Butte", temecula: "Riverside", dublin: "Alameda", madera: "Madera", highland: "San Bernardino", clovis: "Fresno", "lemon-grove": "San Diego", "half-moon-bay": "San Mateo", "laguna-niguel": "Orange", coronado: "San Diego", livermore: "Alameda", "yucca-valley": "San Bernardino", "moreno-valley": "Riverside", "angels-camp": "Calaveras", lynwood: "Los Angeles", stanton: "Orange", "san-anselmo": "Marin", encinitas: "San Diego", reseda: "Los Angeles", chino: "San Bernardino", claremont: "Los Angeles", "temple-city": "Los Angeles", paramount: "Los Angeles", "solana-beach": "San Diego", porterville: "Tulare", "jurupa-valley": "Riverside", "san-pablo": "Contra Costa", "el-segundo": "Los Angeles" };
for (const [k, v] of Object.entries(KNOWN)) if (!cityCounty.has(k)) cityCounty.set(k, v);
const zipCounty = new Map();
for (const s of S) if (s.county && s.zip) zipCounty.set(s.zip, s.county);
for (const n of N) if (n.county && n.zip && !zipCounty.has(n.zip)) zipCounty.set(n.zip, n.county);
let filled = 0;
const missing = [];
for (const s of S) {
  if (s.county) continue;
  const c = cityCounty.get(s.citySlug) || zipCounty.get(s.zip) || "";
  if (c) { s.county = c; filled++; } else missing.push(`${s.name} (${s.city} ${s.zip})`);
}
writeFileSync("data/schools.json", JSON.stringify(S));
console.log(`Matched ${matched} more schools to the survey. Filled ${filled} counties. Still no county: ${missing.length}`);
missing.forEach((m) => console.log("  " + m));
