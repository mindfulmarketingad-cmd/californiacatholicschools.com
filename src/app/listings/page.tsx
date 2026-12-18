import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { SchoolResult } from "@/components/SchoolResult";
import { SchoolSearch } from "@/components/SchoolSearch";
import { getSchools, rankSchools, reviewedCount } from "@/lib/data";
import { LEVEL_PLURAL, gradesLabel } from "@/lib/grades";
import { itemList, pageMetadata } from "@/lib/seo";
import type { GradeLevel } from "@/lib/types";

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "All California Catholic School Listings | CaliforniaCatholicSchools.com",
  description: "Every Catholic school in our California directory, with grades, Google ratings and links to each school's page.",
  path: "/listings",
});

export default function ListingsHub() {
  const schools = rankSchools(getSchools());
  const top = schools.slice(0, 10);
  const reviewed = reviewedCount(schools) >= 10;
  const levels: GradeLevel[] = ["high", "elementary", "middle", "preschool"];
  const byCity = new Map<string, typeof schools>();
  for (const s of [...schools].sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name))) {
    byCity.set(s.city, [...(byCity.get(s.city) || []), s]);
  }
  return (
    <>
      <Breadcrumbs items={[{ href: "/listings", label: "Listings" }]} />
      <div className="wrap">
        <div className="hero">
          <h1>California Catholic school listings</h1>
          <p>
            {schools.length
              ? `${schools.length.toLocaleString("en-US")} Catholic schools, from parish preschools to college prep high schools.${reviewed ? " The most reviewed are first." : ""}`
              : "Listings are being added now. Each school will get its own page with grades, location, hours and Google rating."}
          </p>
        </div>
        <div style={{ maxWidth: 640, margin: "8px 0 20px" }}>
          <SchoolSearch mode="serp" placeholder="Search a school by name" />
        </div>
        {schools.length ? (
          <>
            <div className="level-filter">
              {levels.map((level) => (
                <Link key={level} href={`/search?q=${encodeURIComponent(`Catholic ${LEVEL_PLURAL[level].toLowerCase()}`)}`}>
                  {LEVEL_PLURAL[level]} ({schools.filter((s) => s.levels.includes(level)).length})
                </Link>
              ))}
            </div>
            {reviewed ? (
            <section className="section" style={{ paddingTop: 10 }}>
              <h2>Most reviewed Catholic schools in California</h2>
              <ol className="results">
                {top.map((s, i) => (
                  <SchoolResult key={s.slug} school={s} rank={i + 1} showRank />
                ))}
              </ol>
            </section>
            ) : null}
            <section className="section">
              <h2>Every listing by city</h2>
              <div className="grid-cards">
                {[...byCity.entries()].map(([city, list]) => (
                  <div key={city} className="card">
                    <h3>
                      <Link href={`/cities/${list[0].citySlug}`}>{city}</Link>
                    </h3>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14.5 }}>
                      {list.map((s) => (
                        <li key={s.slug}>
                          <Link href={`/listings/${s.slug}`}>{s.name}</Link>
                          {s.grades ? <span style={{ color: "var(--slate)" }}> · {gradesLabel(s.grades)}</span> : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
            {reviewed ? <JsonLd data={itemList("Most reviewed Catholic schools in California", top)} /> : null}
          </>
        ) : (
          <div className="empty">
            <h2>Listings are on the way</h2>
            <p>
              Run a Catholic school in California? <Link href="/partnerships#claim">Ask to be listed first</Link>.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
