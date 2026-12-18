import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Comparer } from "@/components/Comparer";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { MapPins } from "@/components/MapPins";
import { SchoolCarousel } from "@/components/SchoolCarousel";
import { SchoolResult } from "@/components/SchoolResult";
import { SchoolSearch } from "@/components/SchoolSearch";
import { getCities, getCity, nearbyCities, schoolsInCity, reviewedCount } from "@/lib/data";
import { LEVEL_LABEL, LEVEL_PLURAL } from "@/lib/grades";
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
  return pageMetadata({
    title: `${city.count > 1 ? `${city.count} ` : ""}Catholic Schools in ${city.name}, CA (${new Date().getFullYear()})`,
    description: `Find Catholic schools in ${city.name}, California. See grades, Google ratings and locations, and compare ${city.name} Catholic schools side by side.`,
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
  const faq = [
    {
      q: `How many Catholic schools are in ${city.name}?`,
      a: `This directory lists ${schools.length} Catholic ${schools.length === 1 ? "school" : "schools"} in ${city.name}, California${levels.length ? `: ${levels.map((l) => `${l.count} with ${LEVEL_LABEL[l.level].toLowerCase()} grades`).join(", ")}` : ""}.`,
    },
    ...(ranked && top && top.reviews
      ? [{ q: `Which Catholic school in ${city.name} has the most Google reviews?`, a: `${top.name} has the most Google reviews of the ${city.name} Catholic schools listed here, with ${top.reviews.toLocaleString("en-US")} reviews${top.rating != null ? ` and an average rating of ${top.rating.toFixed(1)}` : ""}.` }]
      : []),
    {
      q: `How much is Catholic school tuition in ${city.name}?`,
      a: `Each school sets its own tuition, and rates change every year. Call or visit the website of each ${city.name} school for its current tuition sheet, and ask about parishioner rates, sibling discounts and tuition assistance.`,
    },
    {
      q: `Do Catholic schools in ${city.name} accept non-Catholic students?`,
      a: "Most Catholic schools welcome families of every faith, though many give priority to registered parishioners. Ask each school about its admission order.",
    },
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
            {city.county ? `, ${city.county} County` : ""} · <a href="#list">See the list</a> · <a href="#compare">Compare</a>
          </p>
        </div>
        <SchoolCarousel
          schools={schools.map(toCarousel)}
          heading={`Catholic schools in ${city.name}`}
          nearHeading={`${city.name} Catholic schools near you`}
        />
      </section>
      <div className="wrap" style={{ display: "grid", gap: 8 }}>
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
          <ol className="results">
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
              <Link href="/cities">All California cities</Link> · <Link href="/guides/how-to-choose-a-catholic-school">How to choose a Catholic school</Link>
            </p>
          </section>
        ) : null}
      </div>
      <JsonLd data={itemList(`Catholic schools in ${city.name}, CA`, schools)} />
    </>
  );
}
