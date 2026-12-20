import Link from "next/link";
import { redirect } from "next/navigation";
import { Comparer } from "@/components/Comparer";
import { Faq } from "@/components/Faq";
import { GuideSummary } from "@/components/Guide";
import { MapPins } from "@/components/MapPins";
import { SchoolResult } from "@/components/SchoolResult";
import { SchoolSearch } from "@/components/SchoolSearch";
import { faqItems } from "@/content/faq";
import { GUIDE_QUESTIONS } from "@/content/guide";
import { getCities, getSchools } from "@/lib/data";
import { answer, didYouMean, type Place } from "@/lib/search";
import { relatedSearches } from "@/lib/related";
import { pageMetadata } from "@/lib/seo";
import { serverIndex } from "@/lib/server-index";
import type { GradeLevel, School } from "@/lib/types";

export const dynamic = "force-dynamic";

type Params = { q?: string; lat?: string; lng?: string; oq?: string; exact?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const q = (p.q || "").trim();
  return pageMetadata({
    title: q ? `${q} - Catholic school search` : "Search Catholic schools in California",
    description: q ? `Catholic schools in California matching ${q}.` : "Search California Catholic schools by name, city, ZIP or grade level, and compare them side by side.",
    path: "/search",
    noindex: true,
  });
}

const LEVELS: { level: GradeLevel; label: string; word: string }[] = [
  { level: "preschool", label: "Preschool", word: "preschools" },
  { level: "elementary", label: "Elementary", word: "elementary schools" },
  { level: "middle", label: "Middle school", word: "middle schools" },
  { level: "high", label: "High school", word: "high schools" },
];

function whereText(place: Place | null): string {
  if (!place) return "";
  if (place.kind === "zip") return ` near ${place.zip}`;
  if (place.kind === "county") return ` in ${place.name} County`;
  return ` in ${place.name}`;
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const q = (p.q || "").trim().slice(0, 200);
  const lat = Number(p.lat);
  const lng = Number(p.lng);
  const near = p.lat && p.lng && Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  const index = serverIndex();
  const all = getSchools();
  const bySlug = new Map(all.map((s) => [s.slug, s]));

  let result = answer(index, q, near);
  let respelled = "";
  if (q && !result.matched && all.length) {
    const fixed = didYouMean(index, q);
    if (fixed && fixed.toLowerCase() !== q.toLowerCase()) {
      if (p.exact !== "1" && !p.oq) redirect(`/search?${new URLSearchParams({ q: fixed, oq: q }).toString()}`);
      respelled = fixed;
    }
  }
  const rows = result.results
    .map((row) => ({ school: bySlug.get(row.school.slug) as School, miles: row.miles }))
    .filter((row) => row.school);
  const pack = rows.filter((r) => r.school.latitude != null && r.school.longitude != null).slice(0, 3);
  const packSlugs = new Set(pack.map((r) => r.school.slug));
  const rest = rows.filter((r) => !packSlugs.has(r.school.slug));
  const where = whereText(result.place);
  const cityPage = result.place?.kind === "city" && result.place.listed ? `/cities/${result.place.slug}` : "";
  const cities = getCities().slice(0, 12);
  const related = all.length ? relatedSearches(index, q, result, rows[0]?.school.citySlug || "") : [];

  return (
    <div className="serp">
      <div className="serp-top">
        <div className="wrap">
          <SchoolSearch mode="serp" initialQuery={q} />
          <nav className="serp-tabs" aria-label="Search sections">
            <a href="#results" aria-current="page">
              Schools
            </a>
            <a href="#compare">Compare</a>
            <a href="#faq">FAQ</a>
            <a href="#guide">How to choose</a>
          </nav>
        </div>
      </div>
      <div className="wrap serp-body">
        <div id="results">
          {p.oq ? (
            <p className="serp-meta">
              Showing results for <b>{q}</b>.{" "}
              <Link href={`/search?${new URLSearchParams({ q: p.oq, exact: "1" }).toString()}`}>Search instead for {p.oq}</Link>
            </p>
          ) : null}
          <h1>{all.length ? result.heading : "Catholic school listings are coming soon"}</h1>
          <p className="serp-meta">
            {all.length
              ? `${rows.length.toLocaleString("en-US")} ${rows.length === 1 ? "school" : "schools"}${result.origin ? ", closest first" : ", most reviewed and largest first"}.`
              : "We are adding every Catholic school in California. The comparer, FAQ and guide below already work."}
            {cityPage ? (
              <>
                {" "}
                <Link href={cityPage}>See the {result.place?.name} city page</Link>
              </>
            ) : null}
          </p>
          {all.length ? (
            <div className="level-filter" aria-label="Filter by grade level">
              {LEVELS.map((l) => {
                const on = result.levels.includes(l.level);
                const next = on ? `Catholic schools${where}` : `Catholic ${l.word}${where}`;
                return (
                  <Link key={l.level} href={`/search?${new URLSearchParams({ q: next }).toString()}`} aria-current={on ? "true" : undefined}>
                    {l.label}
                  </Link>
                );
              })}
            </div>
          ) : null}
          {result.note ? <p className="serp-meta">{result.note}</p> : null}
          {respelled ? (
            <p className="serp-meta">
              Did you mean <Link href={`/search?q=${encodeURIComponent(respelled)}`}>{respelled}</Link>?
            </p>
          ) : null}

          {pack.length ? (
            <div className="pack">
              <MapPins
                pins={pack.map((r, i) => ({ slug: r.school.slug, name: r.school.name, lat: r.school.latitude as number, lng: r.school.longitude as number, line: r.school.city, n: i + 1 }))}
              />
              <ul className="pack-list">
                {pack.map((r, i) => (
                  <li key={r.school.slug}>
                    <Link className="pack-item" href={`/listings/${r.school.slug}`}>
                      <span className="num">{i + 1}</span>
                      <span>
                        <h3>{r.school.name}</h3>
                        <p>
                          {r.school.rating != null && r.school.reviews ? `★ ${r.school.rating.toFixed(1)} (${r.school.reviews}) · ` : ""}
                          {r.school.grades ? `Grades ${r.school.grades} · ` : ""}
                          {r.school.city}
                          {r.miles != null ? ` · ${r.miles.toFixed(1)} mi` : ""}
                        </p>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {rest.length ? (
            <>
              {pack.length ? <div className="divider">More results</div> : null}
              <ol className="results">
                {rest.slice(0, 60).map((r) => (
                  <SchoolResult key={r.school.slug} school={r.school} miles={r.miles} />
                ))}
              </ol>
            </>
          ) : null}
          {all.length && !rows.length ? (
            <div className="empty">
              <h3>No schools found</h3>
              <p>Try a city name, a ZIP code, or a grade level like “high school”.</p>
            </div>
          ) : null}
          {related.length ? (
            <section className="related" aria-label="Similar searches">
              <h2>Similar searches</h2>
              <ul>
                {related.map((r) => (
                  <li key={r}>
                    <Link href={`/search?${new URLSearchParams({ q: r }).toString()}`}>
                      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5" />
                      </svg>
                      {r}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <Comparer />
          <Faq items={faqItems({ listed: all.length })} />
          <GuideSummary />
        </div>
        <aside className="side" aria-label="More ways to search">
          <div className="card">
            <h2>Questions to ask on a tour</h2>
            <ul>
              {GUIDE_QUESTIONS.slice(0, 5).map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
            <p style={{ marginTop: 10 }}>
              <Link href="/guides/how-to-choose-a-catholic-school">Full checklist</Link>
            </p>
          </div>
          {cities.length ? (
            <div className="card">
              <h2>Popular cities</h2>
              <ul>
                {cities.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/cities/${c.slug}`}>
                      {c.name} ({c.count})
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="card">
            <h2>Run a Catholic school?</h2>
            <p>Verify your listing, add admissions details, or ask about website and Google Business Profile care.</p>
            <p style={{ marginTop: 10 }}>
              <Link className="btn pink" href="/partnerships">
                Partnerships
              </Link>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
