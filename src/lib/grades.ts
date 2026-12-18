import type { GradeLevel } from "./types";

const ORDER: Record<string, number> = { PK: -1, KG: 0 };

function gradeNumber(token: string): number | null {
  const t = token.trim().toUpperCase();
  if (t in ORDER) return ORDER[t];
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** "PK-8" -> preschool, elementary, middle. */
export function levelsFromGrades(grades: string): GradeLevel[] {
  const [lowRaw, highRaw] = grades.split("-");
  const low = gradeNumber(lowRaw || "");
  const high = gradeNumber(highRaw || lowRaw || "");
  if (low == null || high == null) return [];
  const levels: GradeLevel[] = [];
  if (low <= -1) levels.push("preschool");
  if (low <= 5 && high >= 0) levels.push("elementary");
  if (low <= 8 && high >= 6) levels.push("middle");
  if (high >= 9) levels.push("high");
  return levels;
}

export function levelsFromName(name: string): GradeLevel[] {
  const n = name.toLowerCase();
  if (/\b(high school|prep|preparatory|academy of our lady|secondary)\b/.test(n)) return ["high"];
  if (/\bpreschool|early learning|child development\b/.test(n)) return ["preschool"];
  return [];
}

export const LEVEL_LABEL: Record<GradeLevel, string> = {
  preschool: "Preschool",
  elementary: "Elementary",
  middle: "Middle school",
  high: "High school",
};

export function gradesLabel(grades: string): string {
  if (!grades) return "";
  return grades.replace(/^PK/, "Pre-K").replace(/^KG/, "K").replace(/-KG$/, "-K");
}

export const LEVEL_PLURAL: Record<GradeLevel, string> = {
  preschool: "Preschools",
  elementary: "Elementary schools",
  middle: "Middle schools",
  high: "High schools",
};
