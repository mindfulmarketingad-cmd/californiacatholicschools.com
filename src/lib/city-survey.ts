import { readFileSync } from "fs";
import path from "path";
import { levelsFromGrades } from "./grades";
import { normalize, slugify } from "./text";
import { surveyName as displayName } from "./data";
import type { School } from "./types";

type SurveyRow = { id: string; name: string; street: string; city: string; zip: string; phone: string; students: number | null; grades: string };
export type CitySurveyHigh = { id: string; names: string[]; street: string; city: string; zip: string; grades: string; students: number | null };

let cache: { survey: SurveyRow[]; listed: School[] } | null = null;
const phoneKey = (value: string) => (value || "").replace(/\D/g, "").slice(-10);

/** Historical NCES high school records for a city, excluding campuses already in the directory. */
export function citySurveyHighSchools(citySlug: string): CitySurveyHigh[] {
  if (!cache) {
    cache = {
      survey: JSON.parse(readFileSync(path.join(process.cwd(), "data", "nces.json"), "utf8")).schools,
      listed: JSON.parse(readFileSync(path.join(process.cwd(), "data", "schools.json"), "utf8")),
    };
  }
  const { survey, listed } = cache;
  const ids = new Set(listed.map((s) => s.ncesId).filter(Boolean));
  const local = listed.filter((s) => s.citySlug === citySlug);
  const groups = new Map<string, CitySurveyHigh>();
  for (const row of survey) {
    if (slugify(row.city) !== citySlug || ids.has(row.id) || !levelsFromGrades(row.grades).includes("high")) continue;
    const address = normalize(row.street || "");
    const duplicate = local.some((s) =>
      s.levels.includes("high") &&
      ((address && normalize(s.street || "") === address) || (phoneKey(row.phone).length === 10 && phoneKey(s.phone) === phoneKey(row.phone)))
    );
    if (duplicate) continue;
    const street = (row.street || "").replace(/\s*\(no Ste #\)/i, "").trim();
    const key = address ? `${address}|${row.zip}|${phoneKey(row.phone)}` : row.id;
    const existing = groups.get(key);
    if (existing) {
      existing.names.push(displayName(row.name));
      if (existing.students !== row.students) existing.students = null;
      if (existing.grades !== row.grades) existing.grades = "";
    } else {
      groups.set(key, { id: row.id, names: [displayName(row.name)], street, city: row.city, zip: row.zip, grades: row.grades, students: row.students });
    }
  }
  return [...groups.values()].sort((a, b) => a.names[0].localeCompare(b.names[0]));
}
