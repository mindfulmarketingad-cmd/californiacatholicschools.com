"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { COMPARE_EVENT, COMPARE_MAX, readCompare, writeCompare } from "./CompareToggle";
import { LOCATION_KEY, loadSearchIndex } from "./SchoolSearch";
import { LEVEL_LABEL, gradesLabel } from "@/lib/grades";
import { haversineMiles } from "@/lib/text";
import { nameScore, type IndexSchool, type SearchIndex } from "@/lib/search";

export function Comparer({ initial = [], title = "Compare schools side by side" }: { initial?: string[]; title?: string }) {
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    loadSearchIndex().then(setIndex).catch(() => setFailed(true));
    const fromUrl = initial.length ? initial : readCompare();
    setPicked(fromUrl.slice(0, COMPARE_MAX));
    if (initial.length) writeCompare(initial);
    const sync = (event: Event) => setPicked(((event as CustomEvent<string[]>).detail || readCompare()).slice(0, COMPARE_MAX));
    window.addEventListener(COMPARE_EVENT, sync);
    try {
      const v = JSON.parse(window.localStorage.getItem(LOCATION_KEY) || "null");
      if (v && Number.isFinite(v.lat)) setLoc({ lat: v.lat, lng: v.lng });
    } catch {
      // ignore
    }
    return () => window.removeEventListener(COMPARE_EVENT, sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bySlug = useMemo(() => new Map((index?.schools || []).map((s) => [s.slug, s])), [index]);
  const chosen = picked.map((slug) => bySlug.get(slug)).filter(Boolean) as IndexSchool[];

  function set(slot: number, slug: string | null) {
    const next = [...picked];
    if (slug) next[slot] = slug;
    else next.splice(slot, 1);
    const clean = [...new Set(next.filter(Boolean))].slice(0, COMPARE_MAX);
    setPicked(clean);
    writeCompare(clean);
  }

  const shareHref = chosen.length ? `/compare?s=${chosen.map((s) => s.slug).join(",")}` : "/compare";
  const best = (values: (number | null)[], high = true) => {
    const nums = values.filter((v): v is number => v != null);
    if (nums.length < 2) return null;
    return high ? Math.max(...nums) : Math.min(...nums);
  };
  const topRating = best(chosen.map((s) => s.rating));
  const topReviews = best(chosen.map((s) => s.reviews));
  const miles = chosen.map((s) => (loc && s.lat != null && s.lng != null ? haversineMiles(loc.lat, loc.lng, s.lat, s.lng) : null));
  const closest = best(miles, false);

  return (
    <section className="compare" id="compare" aria-labelledby="compare-h">
      <h2 id="compare-h">{title}</h2>
      <p className="help">Pick up to three schools, or press “+ Compare” on any result. Your picks stay saved on this device.</p>
      {failed ? <p className="help">The comparer could not load. Refresh the page to try again.</p> : null}
      <div className="compare-pick">
        {Array.from({ length: COMPARE_MAX }, (_, slot) => (
          <Slot key={slot} slot={slot} index={index} school={chosen[slot]} onPick={(slug) => set(slot, slug)} exclude={picked} />
        ))}
      </div>
      {chosen.length >= 1 ? (
        <div className="ctable-wrap">
          <table className="ctable">
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Detail</span>
                </th>
                {chosen.map((s) => (
                  <th scope="col" key={s.slug}>
                    <Link href={`/listings/${s.slug}`}>{s.name}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="City" values={chosen.map((s) => s.city || "—")} />
              <Row label="County" values={chosen.map((s) => (s.county ? `${s.county} County` : "—"))} />
              <Row label="Grades" values={chosen.map((s) => (s.grades ? gradesLabel(s.grades) : "Not listed"))} />
              <Row label="School levels" values={chosen.map((s) => (s.levels.length ? s.levels.map((l) => LEVEL_LABEL[l]).join(", ") : "Not listed"))} />
              <Row label="Students" values={chosen.map((s) => (s.students != null ? s.students.toLocaleString("en-US") : "Not listed"))} />
              <Row
                label="Google rating"
                values={chosen.map((s) => (s.rating != null ? `★ ${s.rating.toFixed(1)}` : "No rating"))}
                best={chosen.map((s) => topRating != null && s.rating === topRating)}
              />
              <Row
                label="Google reviews"
                values={chosen.map((s) => (s.reviews != null ? s.reviews.toLocaleString("en-US") : "0"))}
                best={chosen.map((s) => topReviews != null && s.reviews === topReviews)}
              />
              {loc ? (
                <Row
                  label="Distance from you"
                  values={miles.map((m) => (m != null ? `${m.toFixed(1)} mi` : "—"))}
                  best={miles.map((m) => closest != null && m === closest)}
                />
              ) : null}
              <tr>
                <th scope="row">Next step</th>
                {chosen.map((s) => (
                  <td key={s.slug}>
                    <Link className="btn primary" href={`/listings/${s.slug}`}>
                      View school
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <p className="help" style={{ marginTop: 10 }}>
            Grades and enrollment come from the U.S. Department of Education private school survey. Ratings come from Google. Tuition changes yearly, so ask each school for its current rates.{" "}
            {chosen.length > 1 ? (
              <Link href={shareHref} className="inline" style={{ color: "var(--blue-dark)", textDecoration: "underline" }}>
                Link to this comparison
              </Link>
            ) : null}
          </p>
        </div>
      ) : null}
    </section>
  );
}

function Row({ label, values, best }: { label: string; values: string[]; best?: boolean[] }) {
  return (
    <tr>
      <th scope="row">{label}</th>
      {values.map((v, i) => (
        <td key={i} className={best?.[i] ? "best" : undefined}>
          {v}
        </td>
      ))}
    </tr>
  );
}

function Slot({ slot, index, school, onPick, exclude }: { slot: number; index: SearchIndex | null; school?: IndexSchool; onPick: (slug: string | null) => void; exclude: string[] }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const hits = useMemo(() => {
    if (!index || q.trim().length < 2) return [];
    const typed = q.trim().toLowerCase();
    return index.schools
      .filter((s) => !exclude.includes(s.slug))
      .map((s) => {
        const byName = nameScore(s, q);
        const byCity = s.city.toLowerCase().startsWith(typed) ? 5 : -1;
        return { s, score: byName >= 0 ? byName : byCity };
      })
      .filter((x) => x.score >= 0)
      .sort((a, b) => a.score - b.score || (b.s.reviews || 0) - (a.s.reviews || 0))
      .slice(0, 8)
      .map((x) => x.s);
  }, [index, q, exclude]);

  if (school) {
    return (
      <div className="slot">
        <label>School {slot + 1}</label>
        <div className="chosen">
          <span>{school.name}</span>
          <button type="button" aria-label={`Remove ${school.name}`} onClick={() => onPick(null)}>
            ×
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="slot">
      <label htmlFor={`cmp-${slot}`}>School {slot + 1}</label>
      <input
        id={`cmp-${slot}`}
        value={q}
        placeholder={index && !index.schools.length ? "Listings coming soon" : "Type a school or city"}
        autoComplete="off"
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
      />
      {open && hits.length ? (
        <ul>
          {hits.map((s) => (
            <li key={s.slug}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onPick(s.slug);
                  setQ("");
                }}
              >
                {s.name} <span style={{ color: "var(--slate)" }}>· {s.city}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
