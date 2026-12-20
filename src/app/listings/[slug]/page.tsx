import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CompareToggle } from "@/components/CompareToggle";
import { JsonLd } from "@/components/JsonLd";
import { MapPins } from "@/components/MapPins";
import { SchoolCarousel } from "@/components/SchoolCarousel";
import { directionsUrl } from "@/components/SchoolResult";
import { NearbyGrid } from "@/components/NearbyGrid";
import { Tile } from "@/components/Tile";
import { countySlug, getSchool, getSchools, isListingIndexable, nearestHighSchool, nearestSchools, schoolsInCity } from "@/lib/data";
import { dioceseFor } from "@/lib/dioceses";
import { LEVEL_LABEL, gradesLabel } from "@/lib/grades";
import { WEEK } from "@/lib/hours";
import { pageMetadata } from "@/lib/seo";
import { schoolSummary } from "@/lib/summary";
import { absoluteUrl } from "@/lib/site";
import { formatPhone } from "@/lib/text";
import { toCarousel } from "@/lib/view";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return getSchools().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getSchool(slug);
  if (!s) return {};
  const bits = [s.grades ? `Grades ${gradesLabel(s.grades)}` : "", s.rating != null && s.reviews ? `${s.rating.toFixed(1)}★ from ${s.reviews} Google reviews` : ""].filter(Boolean).join(", ");
  return pageMetadata({
    title: `${s.name}, ${s.city} CA | Catholic School`,
    description: `${s.name} is a Catholic school in ${s.city}, California.${bits ? ` ${bits}.` : ""} Address, phone, hours, map and nearby Catholic schools.`,
    path: `/listings/${s.slug}`,
    image: s.photo || undefined,
    // Hidden from search until the school claims and builds out its page (data/claimed.json).
    noindex: !isListingIndexable(s.slug),
  });
}

export default async function ListingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getSchool(slug);
  if (!s) notFound();
  const sameCity = schoolsInCity(s.citySlug).filter((o) => o.slug !== s.slug);
  const near = s.latitude != null && s.longitude != null ? nearestSchools(s.latitude, s.longitude, 13).filter((n) => n.school.slug !== s.slug).slice(0, 12) : [];
  const diocese = dioceseFor(s.county);
  const nearHigh = !s.levels.includes("high") && s.latitude != null && s.longitude != null ? nearestHighSchool(s.latitude, s.longitude, new Set([s.slug])) : null;
  const summary = schoolSummary(s);
  const hasHours = Object.keys(s.hours || {}).length > 0;
  const tel = s.phone.replace(/[^\d+]/g, "");
  const schema = {
    "@context": "https://schema.org",
    "@type": s.levels.includes("high") && s.levels.length === 1 ? "HighSchool" : s.levels.includes("preschool") && s.levels.length === 1 ? "Preschool" : "School",
    name: s.name,
    url: absoluteUrl(`/listings/${s.slug}`),
    ...(s.website ? { sameAs: [s.website] } : {}),
    ...(s.photo ? { image: s.photo } : {}),
    ...(s.phone ? { telephone: formatPhone(s.phone) } : {}),
    address: { "@type": "PostalAddress", streetAddress: s.street, addressLocality: s.city, addressRegion: "CA", postalCode: s.zip, addressCountry: "US" },
    ...(s.latitude != null ? { geo: { "@type": "GeoCoordinates", latitude: s.latitude, longitude: s.longitude } } : {}),
    ...(s.rating != null && s.reviews ? { aggregateRating: { "@type": "AggregateRating", ratingValue: s.rating, reviewCount: s.reviews, bestRating: 5 } } : {}),
  };
  const today = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "long" }).format(new Date());

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/cities", label: "Cities" },
          { href: `/cities/${s.citySlug}`, label: s.city },
          { href: `/listings/${s.slug}`, label: s.name },
        ]}
      />
      <div className="wrap listing-head">
        <div>
          <div className="listing-photo">
            <Tile />
            {s.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.photo} alt={`${s.name} in ${s.city}`} referrerPolicy="no-referrer" />
            ) : null}
          </div>
          <h1>{s.name}</h1>
          <p style={{ color: "var(--slate)", margin: "6px 0 0" }}>
            Catholic school in {s.city}, California
            {s.county ? (
              <>
                {" · "}
                <Link href={`/counties/${countySlug(s.county)}`}>{s.county} County</Link>
              </>
            ) : null}
            {diocese ? ` · ${diocese}` : ""}
          </p>
          <div className="tags" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            {s.rating != null && s.reviews ? (
              <span className="stars">
                ★ {s.rating.toFixed(1)} <em>({s.reviews.toLocaleString("en-US")} Google reviews)</em>
              </span>
            ) : null}
            {s.levels.map((level) => (
              <span key={level} className="pill level">
                {LEVEL_LABEL[level]}
              </span>
            ))}
          </div>
          <section className="school-summary" aria-label={`About ${s.name}`}>
            <h2>About {s.name}</h2>
            <p>{summary}</p>
          </section>
          <div className="facts">
            <div className="fact">
              <b>Grades</b>
              <span>{s.grades ? gradesLabel(s.grades) : "Ask the school"}</span>
            </div>
            <div className="fact">
              <b>Students</b>
              <span>{s.students != null ? s.students.toLocaleString("en-US") : "Not listed"}</span>
            </div>
            <div className="fact">
              <b>Tuition</b>
              <span>Ask the school</span>
            </div>
            <div className="fact">
              <b>City</b>
              <span>
                <Link href={`/cities/${s.citySlug}`}>{s.city}</Link>
              </span>
            </div>
            {nearHigh ? (
              <div className="fact">
                <b>Nearest Catholic high school</b>
                <span>
                  {nearHigh.slug ? <Link href={`/listings/${nearHigh.slug}`}>{nearHigh.name}</Link> : `${nearHigh.name}, ${nearHigh.city}`} ({nearHigh.miles.toFixed(1)} mi)
                </span>
              </div>
            ) : null}
          </div>
          <div className="acts" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {s.website ? (
              <a className="btn primary" href={s.website} target="_blank" rel="noopener nofollow">
                Visit website
              </a>
            ) : null}
            {tel ? (
              <a className="btn" href={`tel:${tel}`}>
                Call {formatPhone(s.phone)}
              </a>
            ) : null}
            <a className="btn" href={directionsUrl(s)} target="_blank" rel="noopener">
              Directions
            </a>
            <CompareToggle slug={s.slug} name={s.name} />
          </div>
          {s.about ? (
            <section className="prose" style={{ marginTop: 22 }}>
              <h2>From the school</h2>
              <p>{s.about}</p>
            </section>
          ) : null}
          <p className="source-note" style={{ marginTop: 18 }}>
            Address, hours and rating are from Google.{s.ncesId ? ` Grades and enrollment are from the U.S. Department of Education 2023–24 Private School Survey (school ID ${s.ncesId}).` : ""} Is something wrong?{" "}
            <Link href="/partnerships#claim" style={{ textDecoration: "underline" }}>
              Verify or update this listing
            </Link>
            .
          </p>
        </div>
        <aside className="side">
          {s.latitude != null && s.longitude != null ? (
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <MapPins pins={[{ slug: s.slug, name: s.name, lat: s.latitude, lng: s.longitude, line: s.street, n: 1 }]} className="venue-map" zoom={14} />
              <p style={{ padding: "10px 14px", margin: 0 }}>{s.address}</p>
            </div>
          ) : (
            <div className="card">
              <h2>Address</h2>
              <p>{s.address}</p>
            </div>
          )}
          {hasHours ? (
            <div className="card">
              <h2>Office hours</h2>
              <table className="hours">
                <tbody>
                  {WEEK.filter((d) => s.hours[d]).map((day) => (
                    <tr key={day} className={day === today ? "today" : undefined}>
                      <td>{day}</td>
                      <td>{s.hours[day]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          <div className="card">
            <h2>Visiting tips</h2>
            <ul>
              <li>Ask for the current tuition sheet and fees.</li>
              <li>Ask whether your child&apos;s grade has a waitlist.</li>
              <li>Book a tour on a normal school day.</li>
            </ul>
            <p style={{ marginTop: 8 }}>
              <Link href="/guides/how-to-choose-a-catholic-school">More questions to ask</Link>
            </p>
          </div>
        </aside>
      </div>
      {sameCity.length ? (
        <SchoolCarousel schools={sameCity.map(toCarousel)} heading={`Other Catholic schools in ${s.city}`} allHref={`/cities/${s.citySlug}`} useLocation={false} />
      ) : null}
      {near.length ? (
        <div className="wrap">
          <section className="section">
            <h2>Nearby Catholic schools</h2>
            <NearbyGrid
              items={near.map(({ school, miles }) => ({ slug: school.slug, name: school.name, city: school.city, photo: school.photo, grades: gradesLabel(school.grades), miles }))}
            />
            <p style={{ marginTop: 14 }}>
              <Link className="btn" href={`/compare?s=${[s.slug, ...near.slice(0, 2).map((n) => n.school.slug)].join(",")}`}>
                Compare with the two closest
              </Link>
            </p>
          </section>
        </div>
      ) : null}
      <JsonLd data={schema} />
    </>
  );
}
