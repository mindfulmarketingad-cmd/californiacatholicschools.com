const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function minutes(token: string): number | null {
  const m = token.trim().toUpperCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3] === "PM") h += 12;
  if (!m[3] && Number(m[1]) === 12) h = 12;
  return h * 60 + Number(m[2] || 0);
}

/** Open now, in California time. Returns null when hours are unknown. */
export function openNow(hours: Record<string, string>, now = new Date()): boolean | null {
  if (!hours || !Object.keys(hours).length) return null;
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "long", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(now);
  const day = parts.find((p) => p.type === "weekday")?.value || DAYS[now.getDay()];
  const hour = Number(parts.find((p) => p.type === "hour")?.value || 0) % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value || 0);
  const value = hours[day];
  if (!value) return null;
  if (/closed/i.test(value)) return false;
  if (/24 hours/i.test(value)) return true;
  const current = hour * 60 + minute;
  for (const range of value.split(/,\s*/)) {
    const [a, b] = range.split(/[-–]/);
    if (!a || !b) continue;
    let start = minutes(a);
    const end = minutes(b);
    if (start == null || end == null) continue;
    if (!/AM|PM/i.test(a) && /PM/i.test(b) && start < 12 * 60 && start + 12 * 60 < end) start = start;
    if (current >= start && current < end) return true;
  }
  return false;
}

export const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
