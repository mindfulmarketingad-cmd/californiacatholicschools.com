import Link from "next/link";
import { notFound } from "next/navigation";
import { AnchorDetails } from "@/components/AnchorDetails";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Comparer } from "@/components/Comparer";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { MapPins } from "@/components/MapPins";
import { ListFilters } from "@/components/ListFilters";
import { RelatedGuides } from "@/components/RelatedGuides";
import { SchoolListicle } from "@/components/SchoolListicle";
import { countySlug, getCities, getCity, getCounty, nearbyCities, schoolsInCity, reviewedCount } from "@/lib/data";
import { citySurveyHighSchools } from "@/lib/city-survey";
import { dioceseFor } from "@/lib/dioceses";
import { areaFacts, joinAnd, listNames, n, plural } from "@/lib/facts";
import { LEVEL_LABEL, gradesLabel } from "@/lib/grades";
import { itemList, pageMetadata } from "@/lib/seo";
import { LISTICLE_MIN } from "@/lib/site";
import type { GradeLevel } from "@/lib/types";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return getCities().map((city) => ({ city: city.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }) {
  const { city: slug } = await params;
  const city = getCity(slug);
  if (!city) return {};
  return pageMetadata({
    title: (() => { const lead = `Catholic Schools in ${city.name}, CA`; const full = lead + " | " + n(city.count) + " " + (city.count === 1 ? "School" : "Schools") + " and Grades"; return full.length <= 65 ? full : lead + " | " + n(city.count) + " " + (city.count === 1 ? "School" : "Schools"); })(),
    description: `Catholic schools in ${city.name}, California: browse ${plural(city.count, "private Catholic school")}. Compare grades, enrollment, ZIP codes and school addresses.`,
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
  const f = areaFacts(schools, city);
  const county = city.county ? getCounty(countySlug(city.county)) : undefined;
  const diocese = dioceseFor(city.county);
  const highNames = listNames(f.high);
  const year = new Date().getFullYear();
  const intro = [
    `${city.name} has ${plural(schools.length, "Catholic school")} in this directory${levels.length ? `, with ${joinAnd(levels.map((l) => `${n(l.count)} teaching ${LEVEL_LABEL[l.level].toLowerCase()} grades`))}` : ""}.`,
    f.students && f.reported
      ? schools.length === 1
        ? `It enrolls about ${n(f.students)} students.`
        : `${f.reported === schools.length ? "Together they enroll" : `The ${plural(f.reported, "school")} that reported enrollment teach`} about ${n(f.students)} students${f.largest && f.reported > 1 ? `, and ${f.largest.name} is the largest with ${n(f.largest.students as number)}` : ""}.`
      : "",
    f.high.length
      ? `${f.high.length === 1 ? `The city's Catholic high school is ${highNames}.` : `Catholic high schools here: ${highNames}.`}`
      : "",
    f.preK.length ? `${f.preK.length === schools.length ? (schools.length === 1 ? "It offers" : "All of them offer") : `${plural(f.preK.length, "school")} ${f.preK.length === 1 ? "offers" : "offer"}`} pre-K.` : "",
    city.county ? `${city.name} is in ${city.county} County${diocese ? `, part of the ${diocese}` : ""}.` : "",
  ].filter(Boolean).join(" ");
  const surveyHigh = citySurveyHighSchools(city.slug);
  const surveyNames = surveyHigh.map((school) => school.names.join(" / "));
  const combined = schools.filter((school) => school.levels.includes("elementary") && school.levels.includes("middle"));
  const unknownGrades = schools.filter((school) => school.levels.length === 0);
  const zipOf = (school: (typeof schools)[number]) => (/^\d{5}(?:-\d{4})?$/.test(school.zip || "") ? school.zip.slice(0, 5) : "");
  const zipMap = new Map<string, typeof schools>();
  for (const school of schools) {
    const zip = zipOf(school);
    if (zip) zipMap.set(zip, [...(zipMap.get(zip) || []), school]);
  }
  const zipGroups = [...zipMap.entries()].sort(([a], [b]) => a.localeCompare(b));
  const unknownZip = schools.filter((school) => !zipOf(school));
  const gradeLabels: Record<GradeLevel, string> = {
    preschool: "Catholic preschools",
    elementary: "Catholic elementary schools",
    middle: "Catholic middle schools",
    high: "Catholic high schools",
  };

  const extraFaqs: { q: string; a: string }[] = [];
  if (!f.high.length && (surveyHigh.length || f.nearestHigh)) {
    extraFaqs.push({
      q: "Is there a Catholic high school in " + city.name + "?",
      a: [
        "No high school in " + city.name + " has a listing in this directory yet.",
        surveyHigh.length
          ? "The U.S. Department of Education's 2023–24 private school survey recorded these Catholic high school campuses in " + city.name + ": " + joinAnd(surveyNames) + ". Confirm current operation and grades with each school."
          : f.nearestHigh
            ? "The closest Catholic high school in our records is " + f.nearestHigh.name + " in " + f.nearestHigh.city + (f.nearestHigh.slug ? "." : ", from the 2023–24 federal private school survey.")
            : "",
      ].filter(Boolean).join(" "),
    });
  } else if (surveyHigh.length) {
    extraFaqs.push({
      q: "What other Catholic high schools are in " + city.name + "?",
      a: "The U.S. Department of Education's 2023–24 private school survey also recorded " + joinAnd(surveyNames) + " in " + city.name + ". These campuses do not have listings in this directory. Confirm current operation and grades with each school.",
    });
  }
  for (const level of ["elementary", "middle"] as const) {
    const matches = schools.filter((school) => school.levels.includes(level));
    if (!matches.length) continue;
    const named = matches.slice(0, 5).map((school) => school.name + (school.grades ? " (grades " + gradesLabel(school.grades) + ")" : ""));
    const rest = matches.length - named.length;
    extraFaqs.push({
      q: "Which Catholic " + level + " schools are in " + city.name + "?",
      a: "This directory lists " + plural(matches.length, "Catholic school") + " in " + city.name + " with " + level + " grades: " + joinAnd(named) + (rest > 0 ? ", plus " + plural(rest, "other") : "") + ". Confirm current grades with the school.",
    });
  }
  extraFaqs.push({
    q: "Are the Catholic schools in " + city.name + " private schools?",
    a: "Catholic schools are one part of the private school options for families in " + city.name + ". This page covers the Catholic schools in our directory, not every private school. Contact each campus for current tuition, financial aid, admissions dates and openings.",
  });

  const faq = [
    {
      q: `How many Catholic schools are in ${city.name}?`,
      a: `This directory lists ${schools.length} Catholic ${schools.length === 1 ? "school" : "schools"} in ${city.name}, California${levels.length ? `: ${joinAnd(levels.map((l) => `${l.count} with ${LEVEL_LABEL[l.level].toLowerCase()} grades`))}` : ""}.`,
    },
    ...(ranked && top && top.reviews
      ? [{ q: `Which Catholic school in ${city.name} has the most Google reviews?`, a: `${top.name} has the most Google reviews of the ${city.name} Catholic schools listed here, with ${top.reviews.toLocaleString("en-US")} reviews${top.rating != null ? ` and an average rating of ${top.rating.toFixed(1)}` : ""}.` }]
      : []),
    ...(f.high.length
      ? [{
          q: `Is there a Catholic high school in ${city.name}?`,
          a: `Yes. ${f.high.length === 1 ? "One school teaches" : `${plural(f.high.length, "school")} teach`} high school grades: ${f.high.slice(0, 6).map((h) => (h.grades ? `${h.name} (grades ${gradesLabel(h.grades)})` : h.name)).join(", ")}${f.high.length > 6 ? " and others" : ""}.`,
        }]
      : []),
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
  faq.push(...extraFaqs);
  const heading = "Catholic Schools in " + city.name + ", California";

  return (
    <>
      <Breadcrumbs items={[{ href: "/cities", label: "Cities" }, { href: `/cities/${city.slug}`, label: city.name }]} />
      <article className="wrap listicle-page">
        <header className="hero listicle-hero">
          <p className="kicker">California Catholic schools · {year} city list</p>
          <h1>{heading}</h1>
          <p>{intro}</p>
          <p>
            {schools.length > 1
              ? "Use this numbered list to compare grades, diocese, address, phone and website for each campus."
              : "Use the details below for grades, diocese, address, phone and website."}{" "}
            Open a school page for hours and nearby options, or <a href="#compare">compare up to three schools</a>.
            {county ? (
              <>
                {" "}
                For more campuses nearby, see <Link href={`/counties/${county.slug}`}>{plural(county.count, "Catholic school")} in {county.name} County</Link>.
              </>
            ) : null}{" "}
            New to choosing a school? Read <Link href="/guides/how-to-choose-a-catholic-school">how to choose a Catholic school</Link>.
          </p>
        </header>
        {schools.length > 1 ? (
          <section id="filter" aria-label={"Filter Catholic schools in " + city.name} style={{ margin: "20px 0" }}>
            <ListFilters
              listId="city-results"
              levels={[...new Set(schools.flatMap((x) => x.levels))]}
              total={schools.length}
              hasSizes={schools.filter((x) => x.students != null).length >= 3}
              hasHours={schools.some((x) => Object.keys(x.hours || {}).length > 0)}
              defaultLabel={ranked ? "Most reviewed" : "Recommended"}
            />
            {levels.length || zipGroups.length > 1 ? (
              <nav aria-label="Browse school groups" style={{ marginTop: 12, lineHeight: 1.8 }}>
                {levels.length ? (
                  <>
                    Browse by grade:{" "}
                    {levels.map(({ level }, i) => (
                      <span key={level}>
                        {i > 0 ? " · " : ""}
                        <a style={{ color: "var(--blue-dark)", textDecoration: "underline" }} href={"#city-grade-" + level}>{LEVEL_LABEL[level]}</a>
                      </span>
                    ))}
                    {zipGroups.length > 1 ? " · " : ""}
                  </>
                ) : null}
                {zipGroups.length > 1 ? <a style={{ color: "var(--blue-dark)", textDecoration: "underline" }} href="#city-zips">Schools by ZIP code</a> : null}
              </nav>
            ) : null}
          </section>
        ) : null}
        <section className="section" id="list" aria-labelledby="list-h">
          <h2 id="list-h">
            {ranked ? `The ${schools.length} Catholic schools in ${city.name}, ranked by Google reviews` : `Catholic schools in ${city.name}`}
          </h2>
          <p className="lede">
            {ranked ? "Schools with the most Google ratings come first. " : ""}
            {schools.length > 1 ? "Each entry lists" : "This entry lists"} the facts families usually check first. Grade spans and enrollment figures come from the U.S. Department of Education survey when we could match the campus. Address, phone and website come from the school's public listing.
          </p>
          {pins.length ? (
            <div className="pack" style={{ marginBottom: 16 }}>
              <MapPins pins={pins} />
            </div>
          ) : null}
          <ol className="listicle results" id="city-results">
            {schools.map((school, i) => (
              <SchoolListicle key={school.slug} school={school} rank={i + 1} showRankNote={ranked} />
            ))}
          </ol>
          <p className="source-note" style={{ marginTop: 16 }}>
            This directory is independent and is not affiliated with any diocese or school. Confirm tuition, openings and admissions dates with each campus.{" "}
            <Link href="/partnerships#claim">Schools can claim a listing</Link> to update details.
          </p>
        </section>
        <section className="section" id="city-grades" aria-labelledby="city-grades-h">
          <AnchorDetails />
          <h2 id="city-grades-h">Catholic schools in {city.name} by grade level</h2>
          <p>
            {combined.length
              ? plural(combined.length, "listed school") + " in " + city.name + (combined.length === 1 ? " serves" : " serve") + " both elementary and middle school grades. "
              : ""}
            {f.k12.length
              ? joinAnd(f.k12.map((school) => school.name + (school.grades ? " (grades " + gradesLabel(school.grades) + ")" : ""))) + (f.k12.length === 1 ? " teaches" : " teach") + " both elementary and high school grades. "
              : ""}
            A school that serves more than one grade level appears in each matching group. Enrollment figures are from the 2023–24 federal private school survey where available.
          </p>
          <div style={{ display: "grid", gap: 10 }}>
            {levels.map(({ level, count }, i) => (
              <details key={level} id={"city-grade-" + level} open={i === 0} style={{ border: "1px solid var(--line)", borderRadius: 12, padding: "14px 16px", scrollMarginTop: 88 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700 }}>
                  {gradeLabels[level]} in {city.name} ({count})
                </summary>
                <ul style={{ margin: "12px 0 0", paddingLeft: 20, display: "grid", gap: 8 }}>
                  {schools.filter((school) => school.levels.includes(level)).map((school) => (
                    <li key={school.slug}>
                      <Link href={"/listings/" + school.slug}>{school.name}</Link>
                      {": "}
                      {[
                        school.grades ? "Grades " + gradesLabel(school.grades) : "",
                        school.students != null && school.students > 0 ? n(school.students) + " students" : "",
                        zipOf(school) ? "ZIP " + zipOf(school) : "",
                      ].filter(Boolean).join(" · ") || "See school page for available details"}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
          {unknownGrades.length ? (
            <p className="source-note" style={{ marginTop: 12 }}>
              {plural(unknownGrades.length, "listed school")} {unknownGrades.length === 1 ? "does" : "do"} not have grade levels recorded here: {listNames(unknownGrades, 6)}. {unknownGrades.length === 1 ? "It remains" : "They remain"} in the full list; ask the school which grades it offers.
            </p>
          ) : null}
          {surveyHigh.length ? (
            <div style={{ marginTop: 20 }}>
              <h3>{f.high.length ? "Other Catholic high schools" : "Catholic high schools"} in {city.name} from the federal survey</h3>
              <p>
                The U.S. Department of Education&apos;s 2023–24 Private School Universe Survey recorded {plural(surveyHigh.length, "additional Catholic high school campus", "additional Catholic high school campuses")} in {city.name}. {surveyHigh.length === 1 ? "This campus does" : "These campuses do"} not have a listing in this directory. Confirm with each school that it is open and which grades it currently offers.
              </p>
              <ul style={{ paddingLeft: 20, display: "grid", gap: 8 }}>
                {surveyHigh.map((school) => (
                  <li key={school.id}>
                    <strong>{school.names.join(" / ")}</strong>
                    {": "}
                    {[
                      [school.street, city.name, "CA " + school.zip].filter(Boolean).join(", "),
                      school.grades ? "Grades " + gradesLabel(school.grades) : "",
                      school.students != null && school.students > 0 ? n(school.students) + " students in 2023–24" : "",
                    ].filter(Boolean).join(" · ")}
                  </li>
                ))}
              </ul>
            </div>
          ) : !f.high.length && f.nearestHigh ? (
            <p style={{ marginTop: 16 }}>
              The closest Catholic high school in our records is{" "}
              {f.nearestHigh.slug ? <Link href={"/listings/" + f.nearestHigh.slug}>{f.nearestHigh.name}</Link> : f.nearestHigh.name}
              {" "}in {f.nearestHigh.city}{f.nearestHigh.slug ? "" : " (2023–24 federal private school survey)"}.
            </p>
          ) : null}
        </section>

        {zipGroups.length > 1 ? (
          <section className="section" id="city-zips" aria-labelledby="city-zips-h" style={{ scrollMarginTop: 88 }}>
            <h2 id="city-zips-h">Catholic schools in {city.name} by ZIP code</h2>
            <p>The listed schools are spread across {plural(zipGroups.length, "ZIP code")}. Use the ZIP code to narrow your shortlist around home or work.</p>
            <dl style={{ display: "grid", gap: 10 }}>
              {zipGroups.map(([zip, members]) => (
                <div key={zip}>
                  <dt style={{ fontWeight: 700 }}>{city.name} {zip} ({plural(members.length, "school")})</dt>
                  <dd style={{ margin: "2px 0 0" }}>
                    {members.map((school, i) => (
                      <span key={school.slug}>
                        {i > 0 ? ", " : ""}
                        <Link href={"/listings/" + school.slug}>{school.name}</Link>
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
            {unknownZip.length ? <p className="source-note">{plural(unknownZip.length, "school")} without a recorded ZIP code {unknownZip.length === 1 ? "is" : "are"} included in the full list above.</p> : null}
          </section>
        ) : null}
        <section className="section" aria-labelledby="glance-h">
          <h2 id="glance-h">{city.name} Catholic schools at a glance</h2>
          <div className="facts">
            <div className="fact">
              <b>Schools</b>
              <span>{schools.length}</span>
            </div>
            <div className="fact">
              <b>Students</b>
              <span>{f.students ? `About ${n(f.students)}` : "Not reported"}</span>
            </div>
            {f.high.length ? (
              <div className="fact">
                <b>High schools</b>
                <span>{f.high.length}</span>
              </div>
            ) : null}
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
        {schools.length > 1 ? (
          <nav className="listicle-toc" aria-labelledby="toc-h">
            <h2 id="toc-h">Schools in this {city.name} list</h2>
            <ol>
              {schools.map((school) => (
                <li key={school.slug}>
                  <a href={`#school-${school.slug}`}>{school.name}</a>
                  {school.grades ? <span>Grades {gradesLabel(school.grades)}</span> : null}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
        <Comparer title={`Compare ${city.name} Catholic schools`} />
        <RelatedGuides heading={`Guides for ${city.name} Catholic school families`} />
        {neighbors.length ? (
          <section className="section" aria-labelledby="near-h">
            <h2 id="near-h">Catholic schools in nearby cities</h2>
            <ul className="city-grid">
              {neighbors.map((n) => (
                <li key={n.slug}>
                  <Link href={`/cities/${n.slug}`}>
                    {"Catholic schools in " + n.name} <span>{n.count}</span>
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
        ) : (
          <p style={{ margin: "8px 0 24px" }}>
            <Link href="/cities">All California cities</Link> · <Link href="/guides/how-to-choose-a-catholic-school">How to choose a Catholic school</Link>
          </p>
        )}
              <Faq items={faq} heading={`${city.name} Catholic school FAQ`} />
            </article>
      <JsonLd data={itemList(`Catholic schools in ${city.name}, CA`, schools)} />
    </>
  );
}
