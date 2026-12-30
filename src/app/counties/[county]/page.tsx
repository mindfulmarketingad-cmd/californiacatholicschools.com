import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { ListFilters } from "@/components/ListFilters";
import { MapPins } from "@/components/MapPins";
import { RelatedGuides } from "@/components/RelatedGuides";
import { SchoolCarousel } from "@/components/SchoolCarousel";
import { SchoolResult } from "@/components/SchoolResult";
import { getCounties, getCounty, isCountyIndexable, schoolsInCounty, surveyHighSchoolsInCounty } from "@/lib/data";
import { DIOCESES } from "@/lib/dioceses";
import { areaFacts, joinAnd, listNames, n, plural } from "@/lib/facts";
import { LEVEL_LABEL, gradesLabel } from "@/lib/grades";
import { itemList, pageMetadata } from "@/lib/seo";
import { LISTICLE_MIN } from "@/lib/site";
import type { GradeLevel } from "@/lib/types";
import { toCarousel } from "@/lib/view";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return getCounties().map((c) => ({ county: c.slug }));
}

function centerOf(schools: { latitude: number | null; longitude: number | null }[]) {
  const pts = schools.filter((s) => s.latitude != null && s.longitude != null);
  if (!pts.length) return { lat: null, lng: null };
  return { lat: pts.reduce((a, s) => a + (s.latitude as number), 0) / pts.length, lng: pts.reduce((a, s) => a + (s.longitude as number), 0) / pts.length };
}

export async function generateMetadata({ params }: { params: Promise<{ county: string }> }) {
  const { county: slug } = await params;
  const county = getCounty(slug);
  if (!county) return {};
  const schools = schoolsInCounty(county.name);
  const f = areaFacts(schools, centerOf(schools));
  return pageMetadata({
    title: `Catholic Schools in ${county.name} County, CA | ${n(county.count)} ${county.count === 1 ? "School" : "Schools"} (${new Date().getFullYear()})`,
    description: `Catholic schools in ${county.name} County, California: compare ${plural(county.count, "school")} across ${plural(county.cities.length, "city", "cities")}. Filter by preschool, elementary, middle or high school and see grades, enrollment and addresses.`,
    path: `/counties/${county.slug}`,
    noindex: !isCountyIndexable(county, LISTICLE_MIN),
  });
}

export default async function CountyPage({ params }: { params: Promise<{ county: string }> }) {
  const { county: slug } = await params;
  const county = getCounty(slug);
  if (!county) notFound();
  const schools = schoolsInCounty(county.name);
  const f = areaFacts(schools, centerOf(schools));
  const levels = (["preschool", "elementary", "middle", "high"] as GradeLevel[])
    .map((level) => ({ level, count: schools.filter((s) => s.levels.includes(level)).length }))
    .filter((x) => x.count);
  const pins = schools
    .filter((s) => s.latitude != null && s.longitude != null)
    .map((s, i) => ({ slug: s.slug, name: s.name, lat: s.latitude as number, lng: s.longitude as number, line: `${s.street}, ${s.city}`, n: i + 1 }));
  const topCities = county.cities.slice(0, 3);
  const surveyHigh = surveyHighSchoolsInCounty(county.name);
  const sameDiocese = getCounties().filter((c) => c.slug !== county.slug && c.diocese && c.diocese === county.diocese);
  const dioceseCounties = DIOCESES.find((d) => d.name === county.diocese)?.counties || [];
  const intro = [
    `This directory lists ${plural(schools.length, "Catholic school")} in ${county.name} County across ${plural(county.cities.length, "city", "cities")}${topCities.length > 1 ? `, with the most in ${joinAnd(topCities.map((c) => `${c.name} (${c.count})`))}` : ""}.`,
    f.students ? `The ${f.reported === schools.length ? "" : `${plural(f.reported, "school")} that reported `}enrollment ${f.reported === schools.length ? "totals" : "total"} about ${n(f.students)} students${f.avgSize ? `, about ${n(f.avgSize)} per school` : ""}.` : "",
    f.high.length ? `${plural(f.high.length, "school")} ${f.high.length === 1 ? "teaches" : "teach"} high school grades${f.k12.length ? (f.high.length === 1 ? " and starts in the early grades" : f.k12.length === 1 ? ", one of them starting in the early grades" : `, ${n(f.k12.length)} of them starting in the early grades`) : ""}.` : surveyHigh.length ? `No Catholic high school in the county is listed here yet, but the federal private school survey counts ${surveyHigh.length === 1 ? "one" : n(surveyHigh.length)}: ${surveyHigh.slice(0, 4).join(", ")}${surveyHigh.length > 4 ? " and others" : ""}.` : f.nearestHigh ? `No Catholic high school in the county is listed here yet; the closest is ${f.nearestHigh.name} in ${f.nearestHigh.city}, about ${f.nearestHigh.miles.toFixed(0)} miles from the middle of the county's schools${f.nearestHigh.slug ? "" : " (in the federal survey, not listed here yet)"}.` : "",
    county.diocese ? `${county.name} County is part of the ${county.diocese}${dioceseCounties.length > 1 ? `, which also covers ${joinAnd(dioceseCounties.filter((c) => c !== county.name))} ${dioceseCounties.length > 2 ? "counties" : "County"}` : ""}.` : "",
  ].filter(Boolean).join(" ");
  const faq = [
    {
      q: `How many Catholic schools are in ${county.name} County?`,
      a: `${plural(schools.length, "Catholic school")} in ${county.name} County are listed here${levels.length ? `: ${joinAnd(levels.map((l) => `${n(l.count)} with ${LEVEL_LABEL[l.level].toLowerCase()} grades`))}` : ""}.`,
    },
    {
      q: `Which Catholic high schools are in ${county.name} County?`,
      a: f.high.length
        ? `${listNames(f.high, 10)}.${f.high.length > 10 ? " The full list is shown on this page." : ""}`
        : surveyHigh.length
          ? `None is listed here yet. The U.S. Department of Education's 2023–24 private school survey lists ${surveyHigh.slice(0, 8).join(", ")}${surveyHigh.length > 8 ? " and others" : ""}.`
          : f.nearestHigh
          ? `None is listed here yet. The closest is ${f.nearestHigh.name} in ${f.nearestHigh.city}${f.nearestHigh.slug ? "" : ", from the federal private school survey"}.`
          : "None is listed yet.",
    },
    ...([
      { level: "preschool", q: `Which Catholic preschools are in ${county.name} County?`, label: "preschool or pre-K" },
      { level: "elementary", q: `Which Catholic elementary schools (lower schools) are in ${county.name} County?`, label: "elementary or kindergarten grades" },
      { level: "middle", q: `Which Catholic middle schools are in ${county.name} County?`, label: "middle school grades" },
    ] as const).flatMap(({ level, q, label }) => {
      const matches = schools.filter((s) => s.levels.includes(level));
      if (!matches.length) return [];
      const named = matches.slice(0, 5).map((s) => `${s.name} in ${s.city}${s.grades ? ` (grades ${gradesLabel(s.grades)})` : ""}`);
      const rest = matches.length - named.length;
      return [{
        q,
        a: `This directory lists ${plural(matches.length, "Catholic school")} in ${county.name} County with ${label}: ${joinAnd(named)}${rest > 0 ? `, plus ${plural(rest, "other")}` : ""}. Confirm current grade offerings with each school.`,
      }];
    }),
    ...(f.largest && f.reported > 1
      ? [{ q: `Which is the largest Catholic school in ${county.name} County?`, a: `${f.largest.name} in ${f.largest.city}, with ${n(f.largest.students as number)} students in the 2023–24 federal private school survey${f.largest.grades ? ` (grades ${gradesLabel(f.largest.grades)})` : ""}.` }]
      : []),
    ...(county.diocese ? [{ q: `Which diocese oversees Catholic schools in ${county.name} County?`, a: `${county.name} County is in the ${county.diocese}. Its Catholic schools office supports the parish schools; schools run by religious orders or independent boards also follow their own policies.` }] : []),
  ];

  return (
    <>
      <Breadcrumbs items={[{ href: "/counties", label: "Counties" }, { href: `/counties/${county.slug}`, label: `${county.name} County` }]} />
      <div className="wrap">
        <div className="hero">
          <h1>
            <em>Catholic Schools</em> in {county.name} County, California ({new Date().getFullYear()})
          </h1>
          <p style={{ maxWidth: 780 }}>{intro}</p>
        </div>
        <div className="facts">
          <div className="fact"><b>Schools</b><span>{schools.length}</span></div>
          <div className="fact"><b>Cities</b><span>{county.cities.length}</span></div>
          <div className="fact"><b>Students</b><span>{f.students ? `About ${n(f.students)}` : "Not reported"}</span></div>
          <div className="fact"><b>High schools</b><span>{f.high.length}</span></div>
          <div className="fact"><b>With pre-K</b><span>{f.preK.length}</span></div>
          {county.diocese ? <div className="fact"><b>Diocese</b><span>{county.diocese}</span></div> : null}
        </div>
      </div>
      <div className="wrap" style={{ display: "grid", gap: 8 }}>
        <section className="section" id="list" aria-labelledby="list-h">
          <h2 id="list-h">All Catholic schools in {county.name} County</h2>
          {schools.length > 1 ? (
            <ListFilters
              listId="county-results"
              levels={[...new Set(schools.flatMap((x) => x.levels))]}
              total={schools.length}
              hasSizes={schools.filter((x) => x.students != null).length >= 3}
              hasHours={schools.some((x) => Object.keys(x.hours || {}).length > 0)}
              defaultLabel="Recommended"
            />
          ) : null}
          {pins.length ? (
            <div className="pack" style={{ margin: "16px 0" }}>
              <MapPins pins={pins} />
            </div>
          ) : null}
          <ol className="results" id="county-results">
            {schools.map((school, i) => (
              <SchoolResult key={school.slug} school={school} rank={i + 1} showRank={false} />
            ))}
          </ol>
        </section>
        {levels.length ? (
          <section className="section" id="grades" aria-labelledby="grades-h">
            <h2 id="grades-h">{county.name} County Catholic schools by grade level</h2>
            <p>
              Many Catholic schools serve more than one grade level. Choose a level to see every listed school that reports it, including lower schools that combine elementary and middle grades.
            </p>
            {levels.map(({ level, count }) => (
              <details key={level} id={`grade-${level}`} open={level === "preschool"} style={{ marginTop: 12 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700 }}>
                  {level === "preschool" ? "Catholic preschools" : level === "elementary" ? "Catholic elementary and lower schools" : level === "middle" ? "Catholic middle schools" : "Catholic high schools"} in {county.name} County ({count})
                </summary>
                <ul className="city-grid" style={{ marginTop: 12 }}>
                  {schools.filter((s) => s.levels.includes(level)).map((s) => (
                    <li key={s.slug}>
                      <Link href={`/listings/${s.slug}`}>
                        {s.name} <span>{s.city}{s.grades ? ` · Grades ${gradesLabel(s.grades)}` : ""}{s.students ? ` · ${n(s.students)} students` : ""}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
            {schools.some((s) => s.levels.length === 0) ? (
              <p className="source-note" style={{ marginTop: 12 }}>
                {plural(schools.filter((s) => s.levels.length === 0).length, "school")} in {county.name} County {schools.filter((s) => s.levels.length === 0).length === 1 ? "has" : "have"} no grade levels listed here. These listings remain in the full county list; ask the school which grades it offers.
              </p>
            ) : null}
          </section>
        ) : null}

      </div>
      <SchoolCarousel schools={schools.slice(0, 24).map(toCarousel)} heading={`Catholic schools in ${county.name} County`} nearHeading={`${county.name} County Catholic schools near you`} />
      <div className="wrap" style={{ display: "grid", gap: 8 }}>
        <section className="section" aria-labelledby="cities-h">
          <h2 id="cities-h">{county.name} County cities with Catholic schools</h2>
          <ul className="city-grid">
            {county.cities.map((c) => (
              <li key={c.slug}>
                <Link href={`/cities/${c.slug}`}>
                  {c.name} <span>{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        {sameDiocese.length ? (
          <section className="section" aria-labelledby="dio-h">
            <h2 id="dio-h">Other counties in the {county.diocese}</h2>
            <ul className="city-grid">
              {sameDiocese.map((c) => (
                <li key={c.slug}>
                  <Link href={`/counties/${c.slug}`}>
                    {c.name} County <span>{c.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <p style={{ margin: "4px 0 24px" }}>
          <Link href="/counties">All California counties</Link> · <Link href="/guides/how-to-choose-a-catholic-school">How to choose a Catholic school</Link>
        </p>
        <Faq items={faq} heading={`${county.name} County Catholic school FAQ`} />
        <RelatedGuides heading={`Guides for ${county.name} County Catholic school families`} />
      </div>
      <JsonLd data={itemList(`Catholic schools in ${county.name} County, CA`, schools)} />
    </>
  );
}
