import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Comparer } from "@/components/Comparer";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { MapPins } from "@/components/MapPins";
import { SchoolCarousel } from "@/components/SchoolCarousel";
import { ListFilters } from "@/components/ListFilters";
import { SchoolResult } from "@/components/SchoolResult";
import { SchoolSearch } from "@/components/SchoolSearch";
import { countySlug, getCities, getCity, getCounty, nearbyCities, schoolsInCity, reviewedCount, surveyHighSchoolsIn } from "@/lib/data";
import { dioceseFor } from "@/lib/dioceses";
import { areaFacts, joinAnd, listNames, n, plural } from "@/lib/facts";
import { LEVEL_LABEL, LEVEL_PLURAL, gradesLabel } from "@/lib/grades";
import { itemList, pageMetadata } from "@/lib/seo";
import { LISTICLE_MIN } from "@/lib/site";
import type { GradeLevel } from "@/lib/types";
import { toCarousel } from "@/lib/view";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return getCities().map((city) => ({ city: city.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }) {
  const { city: slug } = await params;
  const city = getCity(slug);
  if (!city) return {};
  const f = areaFacts(schoolsInCity(city.slug), city);
  const parts = [
    f.high.length ? plural(f.high.length, "high school") : "",
    f.elementary.length ? `${n(f.elementary.length)} elementary or middle` : "",
    f.students ? `about ${n(f.students)} students` : "",
  ].filter(Boolean);
  return pageMetadata({
    title: `${city.count > 1 ? `${city.count} ` : ""}Catholic Schools in ${city.name}, CA (${new Date().getFullYear()})`,
    description: `${city.count > 1 ? `Compare the ${city.count} Catholic schools in ${city.name}, California` : `The Catholic school in ${city.name}, California`}${parts.length ? `: ${parts.join(", ")}` : ""}. Grades, enrollment, map and how they compare.`,
    path: `/cities/${city.slug}`,
    noindex: city.count < LISTICLE_MIN,
  });
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city: slug } = await params;
  const city = getCity(slug);
  if (!city) notFound();
  const schools = schoolsInCity(city.slug);
  const levels = (["preschool", "elementary", "middle", "high"] as GradeLevel[])
    .map((level) => ({ level, count: schools.filter((s) => s.levels.includes(level)).length }))
    .filter((x) => x.count);
  const pins = schools
    .filter((s) => s.latitude != null && s.longitude != null)
    .map((s, i) => ({ slug: s.slug, name: s.name, lat: s.latitude as number, lng: s.longitude as number, line: s.street, n: i + 1 }));
  const neighbors = nearbyCities(city);
  const top = schools[0];
  const ranked = reviewedCount(schools) >= LISTICLE_MIN;
  const chips = [
    { label: `Catholic schools near me`, query: "Catholic schools near me", near: true },
    ...levels.map((l) => ({ label: `${LEVEL_PLURAL[l.level]} in ${city.name}`, query: `Catholic ${LEVEL_PLURAL[l.level].toLowerCase()} in ${city.name}` })),
  ];
  const f = areaFacts(schools, city);
  const county = city.county ? getCounty(countySlug(city.county)) : undefined;
  const diocese = dioceseFor(city.county);
  const highNames = listNames(f.high);
  const surveyHigh = surveyHighSchoolsIn(city.name);
  const nearHighText = f.nearestHigh
    ? `${f.nearestHigh.name} in ${f.nearestHigh.city}, about ${f.nearestHigh.miles.toFixed(0)} miles away${f.nearestHigh.slug ? "" : " (in the federal survey, not listed here yet)"}`
    : "";
  const intro = [
    `${city.name} has ${plural(schools.length, "Catholic school")} in this directory${levels.length ? `, with ${joinAnd(levels.map((l) => `${n(l.count)} teaching ${LEVEL_LABEL[l.level].toLowerCase()} grades`))}` : ""}.`,
    f.students && f.reported
      ? `${f.reported === schools.length ? "Together they enroll" : `The ${plural(f.reported, "school")} that reported enrollment teach`} about ${n(f.students)} students${f.largest && f.reported > 1 ? `, and ${f.largest.name} is the largest with ${n(f.largest.students as number)}` : ""}.`
      : "",
    f.high.length
      ? `${f.high.length === 1 ? `The city's Catholic high school is ${highNames}.` : `Catholic high schools here: ${highNames}.`}`
      : surveyHigh.length
        ? `This directory does not list a Catholic high school in ${city.name} yet, but the federal private school survey counts ${surveyHigh.length === 1 ? "one" : n(surveyHigh.length)}: ${surveyHigh.slice(0, 5).join(", ")}${surveyHigh.length > 5 ? " and others" : ""}.`
        : f.nearestHigh
          ? `${city.name} has no Catholic high school in this directory or the federal survey; the closest is ${nearHighText}.`
          : "",
    f.preK.length ? `${f.preK.length === schools.length ? (schools.length === 1 ? "It offers" : "All of them offer") : `${plural(f.preK.length, "school")} ${f.preK.length === 1 ? "offers" : "offer"}`} pre-K.` : "",
    city.county ? `${city.name} is in ${city.county} County${diocese ? `, part of the ${diocese}` : ""}.` : "",
  ].filter(Boolean).join(" ");
  const faq = [
    {
      q: `How many Catholic schools are in ${city.name}?`,
      a: `This directory lists ${schools.length} Catholic ${schools.length === 1 ? "school" : "schools"} in ${city.name}, California${levels.length ? `: ${joinAnd(levels.map((l) => `${l.count} with ${LEVEL_LABEL[l.level].toLowerCase()} grades`))}` : ""}.`,
    },
    ...(ranked && top && top.reviews
      ? [{ q: `Which Catholic school in ${city.name} has the most Google reviews?`, a: `${top.name} has the most Google reviews of the ${city.name} Catholic schools listed here, with ${top.reviews.toLocaleString("en-US")} reviews${top.rating != null ? ` and an average rating of ${top.rating.toFixed(1)}` : ""}.` }]
      : []),
    {
      q: `Is there a Catholic high school in ${city.name}?`,
      a: f.high.length
        ? `Yes. ${f.high.length === 1 ? "One school teaches" : `${plural(f.high.length, "school")} teach`} high school grades: ${f.high.slice(0, 6).map((h) => (h.grades ? `${h.name} (grades ${gradesLabel(h.grades)})` : h.name)).join(", ")}${f.high.length > 6 ? " and others" : ""}.`
        : surveyHigh.length
          ? `Yes. None is listed in this directory yet, but the U.S. Department of Education's 2023–24 private school survey lists ${surveyHigh.slice(0, 6).join(", ")}${surveyHigh.length > 6 ? " and others" : ""} in ${city.name}.`
          : f.nearestHigh
            ? `No. The closest Catholic high school is ${nearHighText}, measured from central ${city.name}.`
            : `None is listed in ${city.name} yet.`,
    },
    ...(f.largest && f.reported > 1
      ? [{
          q: `Which is the largest Catholic school in ${city.name}?`,
          a: `${f.largest.name} is the largest, with ${n(f.largest.students as number)} students in the 2023–24 federal private school survey.${f.smallest ? ` The smallest that reported is ${f.smallest.name}, with ${n(f.smallest.students as number)}.` : ""}${f.avgSize ? ` The average is about ${n(f.avgSize)} students per school.` : ""}`,
        }]
      : []),
    ...(f.preK.length
      ? [{ q: `Which ${city.name} Catholic schools have pre-K?`, a: `${listNames(f.preK, 6)} ${f.preK.length === 1 ? "lists" : "list"} pre-K or preschool. Pre-K spots are often limited, so ask early.` }]
      : []),
    ...(diocese
      ? [{ q: `Which Catholic diocese is ${city.name} in?`, a: `${city.name} is in ${city.county} County, which is part of the ${diocese}. Parish schools there follow the diocese's school calendar and policies, while schools run by religious orders set some of their own.` }]
      : []),
  ];

  return (
    <>
      <Breadcrumbs items={[{ href: "/cities", label: "Cities" }, { href: `/cities/${city.slug}`, label: city.name }]} />
      <section className="ghome-screen compact">
        <div className="ghome-mid">
          <SchoolSearch
            mode="home"
            heading={
              <>
                Find <em>Catholic Schools</em> In {city.name}, California ({new Date().getFullYear()})
              </>
            }
            placeholder={`Search ${city.name} schools by name or grade`}
            chips={chips}
            scopeCity={city.slug}
            scopeCityName={city.name}
          />
          <p className="ghome-stat">
            {schools.length} Catholic {schools.length === 1 ? "school" : "schools"} in {city.name}
            {county ? (
              <>
                , <Link href={`/counties/${county.slug}`}>{county.name} County</Link>
              </>
            ) : city.county ? `, ${city.county} County` : ""}{" "}
            · <a href="#list">See the list</a> · <a href="#compare">Compare</a>
          </p>
        </div>
        <SchoolCarousel
          schools={schools.map(toCarousel)}
          heading={`Catholic schools in ${city.name}`}
          nearHeading={`${city.name} Catholic schools near you`}
        />
      </section>
      <div className="wrap" style={{ display: "grid", gap: 8 }}>
        <section className="section" aria-labelledby="glance-h">
          <h2 id="glance-h">{city.name} Catholic schools at a glance</h2>
          <p className="lede" style={{ maxWidth: 780 }}>{intro}</p>
          <div className="facts">
            <div className="fact">
              <b>Schools</b>
              <span>{schools.length}</span>
            </div>
            <div className="fact">
              <b>Students</b>
              <span>{f.students ? `About ${n(f.students)}` : "Not reported"}</span>
            </div>
            <div className="fact">
              <b>High schools</b>
              <span>{f.high.length ? f.high.length : surveyHigh.length ? `${surveyHigh.length} (not listed yet)` : f.nearestHigh ? `0 (nearest ${f.nearestHigh.miles.toFixed(0)} mi)` : "0"}</span>
            </div>
            <div className="fact">
              <b>Most common grades</b>
              <span>{f.commonSpan ? f.commonSpan[0] : "Ask the schools"}</span>
            </div>
            {diocese ? (
              <div className="fact">
                <b>Diocese</b>
                <span>{diocese}</span>
              </div>
            ) : null}
            {county ? (
              <div className="fact">
                <b>County</b>
                <span>
                  <Link href={`/counties/${county.slug}`}>{county.name}</Link> ({county.count})
                </span>
              </div>
            ) : null}
          </div>
          {schools.length < LISTICLE_MIN && county && county.count > schools.length ? (
            <p style={{ marginTop: 12 }}>
              Looking for more options? See all <Link href={`/counties/${county.slug}`}>{county.count} Catholic schools in {county.name} County</Link>.
            </p>
          ) : null}
        </section>
        <section className="section" id="list" aria-labelledby="list-h">
          <h2 id="list-h">
            {ranked ? `The ${schools.length} Catholic schools in ${city.name}, ranked by Google reviews` : `Catholic schools in ${city.name}`}
          </h2>
          <p className="lede">{ranked ? "Schools with the most Google ratings come first. " : ""}Grades and enrollment are from the federal private school survey when the school matched it.</p>
          {pins.length ? (
            <div className="pack" style={{ marginBottom: 16 }}>
              <MapPins pins={pins} />
            </div>
          ) : null}
          {schools.length >= 4 ? (
            <ListFilters
              listId="city-results"
              levels={[...new Set(schools.flatMap((x) => x.levels))]}
              total={schools.length}
              hasSizes={schools.filter((x) => x.students != null).length >= 3}
              hasHours={schools.some((x) => Object.keys(x.hours || {}).length > 0)}
              defaultLabel={ranked ? "Most reviewed" : "Recommended"}
            />
          ) : null}
          <ol className="results" id="city-results">
            {schools.map((school, i) => (
              <SchoolResult key={school.slug} school={school} rank={i + 1} showRank={ranked} />
            ))}
          </ol>
        </section>
        <Comparer title={`Compare ${city.name} Catholic schools`} />
        <Faq items={faq} heading={`${city.name} Catholic school FAQ`} />
        {neighbors.length ? (
          <section className="section" aria-labelledby="near-h">
            <h2 id="near-h">Catholic schools in nearby cities</h2>
            <ul className="city-grid">
              {neighbors.map((n) => (
                <li key={n.slug}>
                  <Link href={`/cities/${n.slug}`}>
                    {n.name} <span>{n.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: 12 }}>
              {county ? (
                <>
                  <Link href={`/counties/${county.slug}`}>All of {county.name} County</Link> ·{" "}
                </>
              ) : null}
              <Link href="/cities">All California cities</Link> · <Link href="/guides/how-to-choose-a-catholic-school">How to choose a Catholic school</Link>
            </p>
          </section>
        ) : null}
      </div>
      <JsonLd data={itemList(`Catholic schools in ${city.name}, CA`, schools)} />
    </>
  );
}
