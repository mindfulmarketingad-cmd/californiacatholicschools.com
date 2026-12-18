import { nearestHighSchool } from "./data";
import { gradesLabel } from "./grades";
import type { School } from "./types";

/** Facts about one group of schools (a city or a county), built only from the listing data and the federal survey. */
export function areaFacts(schools: School[], center: { lat: number | null; lng: number | null }) {
  const withStudents = schools.filter((s) => s.students != null && s.students > 0);
  const students = withStudents.reduce((sum, s) => sum + (s.students as number), 0);
  const largest = [...withStudents].sort((a, b) => (b.students as number) - (a.students as number))[0] || null;
  const smallest = withStudents.length > 1 ? [...withStudents].sort((a, b) => (a.students as number) - (b.students as number))[0] : null;
  const high = schools.filter((s) => s.levels.includes("high"));
  const elementary = schools.filter((s) => s.levels.includes("elementary") || s.levels.includes("middle"));
  const preK = schools.filter((s) => /^PK/.test(s.grades) || (s.levels.includes("preschool") && !s.grades));
  const k12 = schools.filter((s) => s.levels.includes("elementary") && s.levels.includes("high"));
  const spans = new Map<string, number>();
  for (const s of schools) if (s.grades) spans.set(gradesLabel(s.grades), (spans.get(gradesLabel(s.grades)) || 0) + 1);
  const commonSpan = [...spans.entries()].sort((a, b) => b[1] - a[1])[0] || null;
  const avgSize = withStudents.length ? Math.round(students / withStudents.length) : null;
  const inArea = new Set(schools.map((s) => s.slug));
  const nearestHigh = !high.length && center.lat != null && center.lng != null ? nearestHighSchool(center.lat, center.lng, inArea) : null;
  const photos = schools.filter((s) => s.photo).length;
  const websites = schools.filter((s) => s.website).length;
  const rated = schools.filter((s) => (s.reviews || 0) > 0);
  return { count: schools.length, students, reported: withStudents.length, largest, smallest, high, elementary, preK, k12, commonSpan, avgSize, nearestHigh, photos, websites, rated };
}

export type AreaFacts = ReturnType<typeof areaFacts>;

export function n(value: number): string {
  return value.toLocaleString("en-US");
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${n(count)} ${count === 1 ? one : many}`;
}

export function joinAnd(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function listNames(schools: School[], max = 4): string {
  const names = schools.slice(0, max).map((s) => s.name);
  const rest = schools.length - names.length;
  if (rest > 0) return `${names.join(", ")} and ${plural(rest, "other")}`;
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
