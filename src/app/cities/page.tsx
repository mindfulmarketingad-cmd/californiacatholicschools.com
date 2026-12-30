import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RelatedGuides } from "@/components/RelatedGuides";
import { SchoolSearch } from "@/components/SchoolSearch";
import { counties, getCities } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { slugify } from "@/lib/text";

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "Catholic Schools by City in California | CaliforniaCatholicSchools.org",
  description: "Browse California Catholic schools city by city, from Los Angeles and San Diego to Sacramento, Fresno and the Bay Area.",
  path: "/cities",
});

export default function CitiesHub() {
  const cities = getCities();
  const byLetter = new Map<string, typeof cities>();
  for (const city of [...cities].sort((a, b) => a.name.localeCompare(b.name))) {
    const letter = city.name[0].toUpperCase();
    byLetter.set(letter, [...(byLetter.get(letter) || []), city]);
  }
  const countyList = counties();
  return (
    <>
      <Breadcrumbs items={[{ href: "/cities", label: "Cities" }]} />
      <div className="wrap">
        <div className="hero">
          <h1>Catholic schools by city</h1>
          <p>
            {cities.length
              ? `${cities.length.toLocaleString("en-US")} California cities with at least one Catholic school. Pick a city to read its numbered school list, see campuses on a map and compare them.`
              : "City pages open as school listings are added. Search below or read the guide in the meantime."}
          </p>
        </div>
        <div style={{ maxWidth: 640, margin: "8px 0 26px" }}>
          <SchoolSearch mode="serp" placeholder="Type a city or ZIP" />
        </div>
        {cities.length ? (
          <>
            <section className="section" style={{ paddingTop: 0 }}>
              <h2>Cities with the most Catholic schools</h2>
              <div className="grid-cards">
                {cities.slice(0, 12).map((city) => (
                  <Link key={city.slug} href={`/cities/${city.slug}`} className="card link">
                    <h3>{city.name}</h3>
                    <p className="count">
                      {city.count} {city.count === 1 ? "school" : "schools"}
                    </p>
                    {city.county ? <p>{city.county} County</p> : null}
                  </Link>
                ))}
              </div>
            </section>
            <section className="section">
              <h2>All cities A to Z</h2>
              <nav className="letters" aria-label="Jump to letter">
                {[...byLetter.keys()].map((letter) => (
                  <a key={letter} href={`#letter-${letter}`}>
                    {letter}
                  </a>
                ))}
              </nav>
              {[...byLetter.entries()].map(([letter, list]) => (
                <div key={letter} id={`letter-${letter}`} style={{ marginBottom: 18 }}>
                  <h3 style={{ fontSize: 20, margin: "8px 0" }}>{letter}</h3>
                  <ul className="city-grid">
                    {list.map((city) => (
                      <li key={city.slug}>
                        <Link href={`/cities/${city.slug}`}>
                          {city.name} <span>{city.count}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
            {countyList.length ? (
              <section className="section">
                <h2>By county</h2>
                <p style={{ color: "var(--slate)", marginTop: 0 }}>
                  Smaller cities are grouped on their county page. <Link href="/counties">See counties by diocese</Link>.
                </p>
                <ul className="city-grid">
                  {countyList.map((c) => (
                    <li key={c.name}>
                      <Link href={`/counties/${slugify(c.name)}`}>
                        {c.name} County <span>{c.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        ) : (
          <div className="empty">
            <h2>City pages are on the way</h2>
            <p>
              We are adding Catholic schools across California now. Meanwhile, read <Link href="/guides/how-to-choose-a-catholic-school">how to choose a Catholic school</Link>.
            </p>
          </div>
        )}
        <RelatedGuides />
      </div>
    </>
  );
}
