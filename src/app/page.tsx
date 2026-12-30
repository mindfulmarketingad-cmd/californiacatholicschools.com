import Link from "next/link";
import { GuideSummary } from "@/components/Guide";
import { SchoolCarousel } from "@/components/SchoolCarousel";
import { SchoolSearch } from "@/components/SchoolSearch";
import { getCities, getSchools, rankSchools } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { toCarousel } from "@/lib/view";

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "Catholic Schools Near Me in California | CaliforniaCatholicSchools.org",
  description: "Find Catholic schools near you in California. Search by city, ZIP, grade level or school name, see Google ratings, and compare schools side by side.",
  path: "/",
});

const CHIPS = [
  { label: "Catholic schools near me", query: "Catholic schools near me", near: true },
  { label: "Catholic high schools", query: "Catholic high schools" },
  { label: "K–8 parish schools", query: "Catholic elementary schools" },
  { label: "Catholic preschools", query: "Catholic preschools" },
  { label: "Los Angeles", query: "Catholic schools in Los Angeles" },
  { label: "San Diego", query: "Catholic schools in San Diego" },
  { label: "San Francisco", query: "Catholic schools in San Francisco" },
  { label: "Sacramento", query: "Catholic schools in Sacramento" },
];

export default function Home() {
  const schools = getSchools();
  const cities = getCities();
  const top = rankSchools(schools).slice(0, 60).map(toCarousel);
  return (
    <>
      <section className="ghome-screen">
        <div className="ghome-mid">
          <SchoolSearch
            mode="home"
            heading={
              <>
                Find <em>Catholic Schools</em> Near Me
              </>
            }
            placeholder="Enter a city, ZIP or school name"
            chips={CHIPS}
          />
          <p className="ghome-stat">
            {schools.length ? (
              <>
                {schools.length.toLocaleString("en-US")} Catholic schools in {cities.length.toLocaleString("en-US")} California cities ·{" "}
                <Link href="/cities">Browse by city</Link> · <Link href="/compare">Compare schools</Link>
              </>
            ) : (
              <>
                School listings are being added now. Read <Link href="/guides/how-to-choose-a-catholic-school">how to choose a Catholic school</Link> while you wait.
              </>
            )}
          </p>
        </div>
        <SchoolCarousel schools={top} heading={top.filter((s) => (s.reviews || 0) > 0).length >= 10 ? "Most reviewed Catholic schools in California" : "Catholic schools in California"} allHref="/listings" priorityFirst />
      </section>
      {cities.length ? (
        <section className="section band">
          <div className="wrap">
            <h2>Catholic schools by city</h2>
            <ul className="city-grid">
              {cities.slice(0, 24).map((city) => (
                <li key={city.slug}>
                  <Link href={`/cities/${city.slug}`}>
                    {city.name} <span>{city.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: 14 }}>
              <Link className="btn" href="/cities">
                All {cities.length} cities
              </Link>
            </p>
          </div>
        </section>
      ) : null}
      <div className="wrap">
        <GuideSummary />
      </div>
    </>
  );
}
