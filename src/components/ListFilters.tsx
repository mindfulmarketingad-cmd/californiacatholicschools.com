"use client";

/**
 * Filters for a server-rendered list of SchoolResult items. Every school stays in the page's HTML
 * (good for search engines); filters only hide, show and reorder items in the browser and never
 * change the URL, so they create no new pages.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { LOCATION_EVENT, LOCATION_KEY } from "./SchoolSearch";
import { openNow } from "@/lib/hours";
import { haversineMiles } from "@/lib/text";
import type { GradeLevel } from "@/lib/types";

const LEVEL_LABEL: Record<GradeLevel, string> = { preschool: "Preschool", elementary: "Elementary", middle: "Middle school", high: "High school" };
const ORDER: GradeLevel[] = ["preschool", "elementary", "middle", "high"];
type Size = "any" | "small" | "mid" | "large";
type Sort = "default" | "students" | "name" | "near";

function stored(): { lat: number; lng: number } | null {
  try {
    const v = JSON.parse(window.localStorage.getItem(LOCATION_KEY) || "null") as { lat: number; lng: number; at: number } | null;
    return v && Date.now() - v.at < 30 * 864e5 ? { lat: v.lat, lng: v.lng } : null;
  } catch {
    return null;
  }
}

export function ListFilters({ listId, levels, total, hasSizes, hasHours, defaultLabel }: { listId: string; levels: GradeLevel[]; total: number; hasSizes: boolean; hasHours: boolean; defaultLabel: string }) {
  const [picked, setPicked] = useState<GradeLevel[]>([]);
  const [size, setSize] = useState<Size>("any");
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState<Sort>("default");
  const [shown, setShown] = useState(total);
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const levelOptions = useMemo(() => ORDER.filter((l) => levels.includes(l)), [levels]);

  useEffect(() => {
    const read = () => setLoc(stored());
    read();
    window.addEventListener(LOCATION_EVENT, read);
    return () => window.removeEventListener(LOCATION_EVENT, read);
  }, []);

  const apply = useCallback(() => {
    const list = document.getElementById(listId);
    if (!list) return;
    const items = Array.from(list.children) as HTMLElement[];
    const now = new Date();
    let count = 0;
    for (const li of items) {
      const lv = (li.dataset.levels || "").split(" ").filter(Boolean);
      const st = li.dataset.students ? Number(li.dataset.students) : null;
      let ok = !picked.length || picked.some((p) => lv.includes(p));
      if (ok && size !== "any") ok = st != null && (size === "small" ? st < 150 : size === "mid" ? st >= 150 && st <= 300 : st > 300);
      if (ok && open) {
        let hours: Record<string, string> = {};
        try {
          hours = li.dataset.hours ? JSON.parse(li.dataset.hours) : {};
        } catch {}
        ok = openNow(hours, now) === true;
      }
      li.hidden = !ok;
      if (ok) count++;
      const dist = li.querySelector<HTMLElement>("[data-dist]");
      if (loc && li.dataset.lat && li.dataset.lng && sort === "near") {
        const d = haversineMiles(loc.lat, loc.lng, Number(li.dataset.lat), Number(li.dataset.lng));
        li.dataset.miles = String(d);
        if (dist) dist.textContent = ` · ${d < 0.1 ? "under 0.1" : d.toFixed(1)} mi from you`;
      } else if (dist) dist.textContent = "";
    }
    const key = (li: HTMLElement): number | string => {
      if (sort === "students") return -(li.dataset.students ? Number(li.dataset.students) : -1);
      if (sort === "name") return (li.dataset.name || "").toLowerCase();
      if (sort === "near") return li.dataset.miles ? Number(li.dataset.miles) : 1e9;
      return Number(li.dataset.i || 0);
    };
    items
      .sort((a, b) => {
        const x = key(a);
        const y = key(b);
        return typeof x === "string" ? x.localeCompare(String(y)) : x - (y as number);
      })
      .forEach((li) => list.appendChild(li));
    setShown(count);
  }, [listId, picked, size, open, sort, loc]);

  useEffect(() => {
    const list = document.getElementById(listId);
    if (list) Array.from(list.children).forEach((li, i) => {
      const el = li as HTMLElement;
      if (!el.dataset.i) el.dataset.i = String(i);
      if (!el.querySelector("[data-dist]")) {
        const line = el.querySelector(".line");
        if (line) {
          const span = document.createElement("span");
          span.setAttribute("data-dist", "");
          line.appendChild(span);
        }
      }
    });
  }, [listId]);
  useEffect(apply, [apply]);

  const near = () => {
    if (loc) return setSort("near");
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const v = { lat: p.coords.latitude, lng: p.coords.longitude };
        window.localStorage.setItem(LOCATION_KEY, JSON.stringify({ ...v, at: Date.now() }));
        window.dispatchEvent(new Event(LOCATION_EVENT));
        setLoc(v);
        setSort("near");
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 10000 },
    );
  };

  const toggle = (l: GradeLevel) => setPicked((cur) => (cur.includes(l) ? cur.filter((x) => x !== l) : [...cur, l]));
  const active = picked.length > 0 || size !== "any" || open || sort !== "default";
  const clear = () => {
    setPicked([]);
    setSize("any");
    setOpen(false);
    setSort("default");
  };

  return (
    <div className="list-filters" role="region" aria-label="Filter schools">
      <div className="lf-row lf-chips" role="group" aria-label="Grade level">
        {levelOptions.map((l) => (
          <button key={l} type="button" aria-pressed={picked.includes(l)} onClick={() => toggle(l)}>
            {LEVEL_LABEL[l]}
          </button>
        ))}
        {hasHours ? (
          <button type="button" aria-pressed={open} onClick={() => setOpen((v) => !v)}>
            Office open now
          </button>
        ) : null}
      </div>
      <div className="lf-row lf-selects">
        {hasSizes ? (
          <label>
            <span>Enrollment</span>
            <select value={size} onChange={(e) => setSize(e.target.value as Size)}>
              <option value="any">Any size</option>
              <option value="small">Under 150 students</option>
              <option value="mid">150 to 300 students</option>
              <option value="large">Over 300 students</option>
            </select>
          </label>
        ) : null}
        <label>
          <span>Sort by</span>
          <select
            value={sort}
            onChange={(e) => {
              const v = e.target.value as Sort;
              if (v === "near") near();
              else setSort(v);
            }}
          >
            <option value="default">{defaultLabel}</option>
            {hasSizes ? <option value="students">Most students</option> : null}
            <option value="name">Name A to Z</option>
            <option value="near">{locating ? "Finding you…" : "Closest to me"}</option>
          </select>
        </label>
      </div>
      <p className="lf-count" aria-live="polite">
        Showing {shown} of {total} {total === 1 ? "school" : "schools"}
        {active ? (
          <button type="button" className="lf-clear" onClick={clear}>
            Clear filters
          </button>
        ) : null}
      </p>
      {shown === 0 ? <p className="lf-empty">No schools match these filters. Try fewer filters.</p> : null}
    </div>
  );
}
