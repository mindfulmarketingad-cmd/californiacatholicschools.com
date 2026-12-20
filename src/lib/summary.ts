/**
 * A 50 to 100 word summary for each school page, built only from data we hold:
 * Google listing (address, hours, category, contact), the 2023-24 federal private school
 * survey (grades, enrollment), the diocese map and distances to other schools.
 * Nothing is guessed: a sentence is left out when its data is missing.
 */
import { getSchools, nearestHighSchool, nearestSchools, schoolsInCity, schoolsInCounty } from "./data";
import { dioceseFor } from "./dioceses";
import { gradesLabel } from "./grades";
import { formatPhone } from "./text";
import type { School } from "./types";

const ORDINAL = ["largest", "second-largest", "third-largest", "fourth-largest", "fifth-largest"];

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

function pick<T>(seed: string, options: T[]): T {
  return options[hash(seed) % options.length];
}

function words(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function gradeNumber(token: string): number | null {
  const t = token.trim().toUpperCase();
  if (t === "PK") return -1;
  if (t === "KG") return 0;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** Number of grade levels a range covers: PK-8 is 10 (Pre-K, K, 1st to 8th). */
function gradeSpan(grades: string): number | null {
  const [a, b] = grades.split("-");
  const lo = gradeNumber(a || "");
  const hi = gradeNumber(b || a || "");
  return lo == null || hi == null || hi < lo ? null : hi - lo + 1;
}

export function kindPhrase(s: School): string {
  const g = s.grades;
  if (g) {
    const label = gradesLabel(g);
    if (/^(PK|KG|1)-12$/.test(g)) return `school that teaches every grade from ${g.startsWith("PK") ? "preschool" : g.startsWith("KG") ? "kindergarten" : "1st grade"} through 12th`;
    if (/-12$/.test(g)) return `high school serving grades ${label}`;
    if (/^PK-8$/.test(g)) return `school serving preschool through 8th grade`;
    if (/^KG-8$/.test(g)) return `elementary and middle school serving kindergarten through 8th grade`;
    if (/-8$/.test(g)) return `school serving grades ${label}`;
    return `school serving grades ${label}`;
  }
  const cat = s.category.toLowerCase();
  if (/high school|preparatory/.test(cat)) return cat.includes("girls") ? "girls' high school" : "high school";
  if (/middle school/.test(cat)) return "middle school";
  if (/elementary|primary/.test(cat)) return "elementary school";
  if (/preschool|kindergarten/.test(cat)) return "preschool";
  if (s.levels.includes("high")) return "high school";
  if (s.levels.includes("preschool") && s.levels.length === 1) return "preschool";
  return "school";
}

function clock(value: string): string {
  return value.replace(/(\d)(AM|PM)/g, "$1 $2").replace("-", " to ");
}

function hoursSentence(s: School, seed: string): string {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((d) => s.hours?.[d]).filter(Boolean) as string[];
  const usable = days.filter((v) => /^\d{1,2}(:\d\d)?(AM|PM)-\d{1,2}(:\d\d)?(AM|PM)$/.test(v));
  if (usable.length < 3) return "";
  const counts = new Map<string, number>();
  for (const v of usable) counts.set(v, (counts.get(v) || 0) + 1);
  const [top, n] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  if (n < 3) return "";
  const when = n === 5 ? "weekdays" : "most weekdays";
  return pick(seed + "h", [
    `Google lists the office as open ${when} from ${clock(top)}.`,
    `Its office hours on Google run ${clock(top)} on ${when}.`,
    `On ${when}, the office is listed on Google as open ${clock(top)}.`,
  ]);
}

/** Schools sharing one survey record (a parish school and its preschool, say) count once. */
function uniqueBySurvey(list: School[]): School[] {
  const seen = new Set<string>();
  return list.filter((x) => {
    if (x.students == null || !x.ncesId) return false;
    if (seen.has(x.ncesId)) return false;
    seen.add(x.ncesId);
    return true;
  });
}

function sizeSentence(s: School, seed: string): string {
  if (s.students == null || !s.grades) return "";
  const shared = getSchools().some((o) => o.slug !== s.slug && o.ncesId && o.ncesId === s.ncesId);
  const span = gradeSpan(s.grades);
  const perGrade = span && span > 1 ? Math.round(s.students / span) : null;
  const count = s.students.toLocaleString("en-US");
  const base = shared
    ? `The 2023–24 federal private school survey record matched to this campus shows ${count} students`
    : pick(seed + "s", [
        `The 2023–24 federal private school survey counts ${count} students`,
        `According to the 2023–24 federal private school survey, ${count} students attend`,
        `Enrollment was ${count} students in the 2023–24 federal private school survey`,
      ]);
  const per = perGrade ? `, or about ${perGrade} per grade` : "";
  if (shared) return `${base}${per}.`;

  // Compare like with like: high schools with high schools, grade schools with grade schools.
  const isHigh = s.levels.includes("high");
  const same = (x: School) => x.levels.includes("high") === isHigh;
  const type = isHigh ? "Catholic high schools" : "Catholic grade schools";
  const city = uniqueBySurvey(schoolsInCity(s.citySlug)).filter(same);
  if (city.length >= 3) {
    const rank = [...city].sort((a, b) => (b.students || 0) - (a.students || 0)).findIndex((x) => x.ncesId === s.ncesId);
    if (rank >= 0 && rank < ORDINAL.length) return `${base}${per}, making it the ${ORDINAL[rank]} of the ${city.length} ${type} in ${s.city} that reported enrollment.`;
  }
  const county = uniqueBySurvey(schoolsInCounty(s.county)).filter(same);
  if (county.length >= 3) {
    const avg = Math.round(county.reduce((sum, x) => sum + (x.students || 0), 0) / county.length);
    const rel = s.students >= avg * 1.1 ? "above" : s.students <= avg * 0.9 ? "below" : "close to";
    return `${base}${per}, ${rel} the ${s.county} County average of about ${avg.toLocaleString("en-US")} for ${type}.`;
  }
  return `${base}${per}.`;
}

function neighborSentence(s: School, seed: string): string {
  if (s.latitude == null || s.longitude == null) return "";
  const near = nearestSchools(s.latitude, s.longitude, 60).filter((n) => n.school.slug !== s.slug && n.school.street !== s.street);
  if (!near.length) return "";
  const first = near[0];
  const within5 = near.filter((n) => n.miles <= 5).length;
  const d = first.miles < 0.1 ? "less than 0.1" : first.miles.toFixed(1);
  const where = first.school.city === s.city ? "" : ` in ${first.school.city}`;
  const more = within5 > 1 ? `, and ${within5} listed Catholic schools are within 5 miles` : "";
  return pick(seed + "n", [
    `The closest other Catholic school listed here is ${first.school.name}${where}, ${d} miles away${more}.`,
    `${first.school.name}${where} is the nearest other Catholic school in this directory, ${d} miles away${more}.`,
  ]);
}

function milesText(miles: number): string {
  if (miles < 1) return "less than a mile away";
  const r = Math.round(miles);
  return `about ${r} ${r === 1 ? "mile" : "miles"} away`;
}

function nearestOtherSlug(s: School): string {
  if (s.latitude == null || s.longitude == null) return "";
  const n = nearestSchools(s.latitude, s.longitude, 60).find((x) => x.school.slug !== s.slug && x.school.street !== s.street);
  return n ? n.school.slug : "";
}

function nextStepSentence(s: School, seed: string): string {
  if (s.latitude == null || s.longitude == null) return "";
  if (s.levels.includes("high")) {
    const feeders = nearestSchools(s.latitude, s.longitude, 200).filter(
      (n) => n.miles <= 10 && n.school.slug !== s.slug && !n.school.levels.includes("high") && (n.school.levels.includes("middle") || n.school.levels.includes("elementary")),
    ).length;
    if (!feeders) return "";
    return pick(seed + "f", [
      `Within 10 miles, ${feeders} Catholic elementary and middle ${feeders === 1 ? "school is" : "schools are"} listed in this directory.`,
      `This directory lists ${feeders} Catholic elementary and middle ${feeders === 1 ? "school" : "schools"} within 10 miles.`,
    ]);
  }
  if (s.levels.length === 1 && s.levels[0] === "preschool") return "";
  const high = nearestHighSchool(s.latitude, s.longitude, new Set([s.slug]));
  if (!high || high.miles > 60) return "";
  if (high.slug && high.slug === nearestOtherSlug(s)) return `That school is also the nearest Catholic high school.`;
  const where = high.city === s.city ? "" : ` in ${high.city}`;
  return pick(seed + "c", [
    `For high school, the nearest Catholic option is ${high.name}${where}, ${milesText(high.miles)}.`,
    `Families looking ahead to high school will find ${high.name}${where} ${milesText(high.miles)}.`,
  ]);
}

function contactSentence(s: School, seed: string): string {
  const phone = s.phone ? formatPhone(s.phone) : "";
  if (phone && s.website) return pick(seed + "k", [`To ask about tuition, openings or a tour, call ${phone} or visit the school's website.`, `Tuition, openings and tours are best confirmed directly: call ${phone} or use the school's website.`]);
  if (phone) return `To ask about tuition, openings or a tour, call the office at ${phone}.`;
  if (s.website) return "To ask about tuition, openings or a tour, use the contact details on the school's website.";
  return "";
}

export function schoolSummary(s: School): string {
  const seed = s.slug;
  const diocese = dioceseFor(s.county);
  const county = s.county ? `${s.county} County` : "";
  const article = /^[aeiou]/i.test(kindPhrase(s)) ? "an" : "a";
  const intro = pick(seed + "i", [
    `${s.name} is ${article} Catholic ${kindPhrase(s)} at ${s.street} in ${s.city}${county ? `, ${county}` : ""}${diocese ? `, within the ${diocese}` : ""}.`,
    `Located at ${s.street} in ${s.city}${county ? ` (${county})` : ""}, ${s.name} is ${article} Catholic ${kindPhrase(s)}${diocese ? ` in the ${diocese}` : ""}.`,
  ]);

  const required = [intro, sizeSentence(s, seed), neighborSentence(s, seed), nextStepSentence(s, seed)].filter(Boolean);
  const optional = [hoursSentence(s, seed), contactSentence(s, seed)].filter(Boolean);
  const inCity = schoolsInCity(s.citySlug).length;
  const inCounty = schoolsInCounty(s.county);
  const countyCities = new Set(inCounty.map((x) => x.citySlug)).size;
  const area = s.county
    ? inCounty.length === inCity
      ? `${inCity === 1 ? `It is the only Catholic school in ${s.county} County in this directory.` : `All ${inCity} Catholic schools this directory lists in ${s.county} County are in ${s.city}.`}`
      : `${inCity === 1 ? `It is the only Catholic school in ${s.city} in this directory` : `${s.city} has ${inCity} Catholic schools in this directory`}, and ${s.county} County has ${inCounty.length} across ${countyCities} ${countyCities === 1 ? "city" : "cities"}.`
    : "";

  const out = [...required];
  for (const sentence of optional) {
    if (words([...out, sentence].join(" ")) <= 100) out.push(sentence);
  }
  // Short summaries (missing survey or hours data) get the area sentence too.
  if (area && words(out.join(" ")) < 60 && words([...out, area].join(" ")) <= 100) out.splice(out.length > 2 ? 2 : out.length, 0, area);
  // Keep under 100 words by dropping the least important sentences from the end.
  while (words(out.join(" ")) > 100 && out.length > 2) out.splice(out.length - 1, 1);
  return out.join(" ");
}

/** Short, data-only highlight for a city listicle card. Missing fields are left out. */
export function schoolHighlight(s: School): string {
  const diocese = dioceseFor(s.county);
  const kind = kindPhrase(s);
  const place = s.street || s.address;
  const parts = [
    `${s.name} is a Catholic ${kind}${place ? ` at ${place}` : ""} in ${s.city}${s.county ? `, ${s.county} County` : ""}${diocese ? `, within the ${diocese}` : ""}.`,
  ];
  if (s.students != null) {
    parts.push(`It reported ${s.students.toLocaleString("en-US")} students in the 2023–24 federal private school survey.`);
  } else if (!s.grades && s.category) {
    parts.push(`Google lists the campus as a ${s.category.toLowerCase()}.`);
  }
  if (s.rating != null && s.reviews) {
    parts.push(`Google reviewers rate it ${s.rating.toFixed(1)} from ${s.reviews.toLocaleString("en-US")} ${s.reviews === 1 ? "review" : "reviews"}.`);
  }
  const phone = s.phone ? formatPhone(s.phone) : "";
  if (phone && s.website) parts.push(`For tuition, openings or a tour, call ${phone} or visit the school website.`);
  else if (phone) parts.push(`For tuition, openings or a tour, call ${phone}.`);
  else if (s.website) parts.push("For tuition, openings or a tour, use the school's website.");
  return parts.join(" ");
}
