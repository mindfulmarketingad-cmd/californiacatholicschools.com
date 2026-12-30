import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RelatedGuides } from "@/components/RelatedGuides";
import { getCounties } from "@/lib/data";
import { DIOCESES } from "@/lib/dioceses";
import { joinAnd, n } from "@/lib/facts";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "Catholic Schools by County and Diocese in California | CaliforniaCatholicSchools.org",
  description: "California Catholic schools grouped by county and by the 12 dioceses that cover the state, from the Archdiocese of Los Angeles to the Diocese of Santa Rosa.",
  path: "/counties",
});

export default function CountiesHub() {
  const counties = getCounties();
  const groups = DIOCESES.map((d) => ({ ...d, list: counties.filter((c) => c.diocese === d.name) }))
    .filter((g) => g.list.length)
    .sort((a, b) => b.list.reduce((s, c) => s + c.count, 0) - a.list.reduce((s, c) => s + c.count, 0));
  return (
    <>
      <Breadcrumbs items={[{ href: "/counties", label: "Counties" }]} />
      <div className="wrap">
        <div className="hero">
          <h1>Catholic schools by county and diocese</h1>
          <p style={{ maxWidth: 780 }}>
            California&apos;s Catholic schools sit in 12 dioceses, each covering a set of counties. This directory lists schools in {counties.length} of the
            state&apos;s 58 counties. Pick a county to see every school there, its high schools and its cities.
          </p>
        </div>
        {groups.map((g) => {
          const total = g.list.reduce((s, c) => s + c.count, 0);
          return (
            <section key={g.name} className="section" aria-label={g.name}>
              <h2>
                {g.name} <span style={{ color: "var(--slate)", fontWeight: 400 }}>· {n(total)} {total === 1 ? "school" : "schools"}</span>
              </h2>
              <p style={{ color: "var(--slate)", marginTop: 0 }}>Covers {joinAnd(g.counties)} {g.counties.length > 1 ? "counties" : "County"}.</p>
              <ul className="city-grid">
                {g.list.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/counties/${c.slug}`}>
                      {c.name} County <span>{c.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <p style={{ margin: "4px 0 24px" }}>
          <Link href="/cities">Browse by city</Link> · <Link href="/listings">All listings</Link>
        </p>
        <RelatedGuides />
      </div>
    </>
  );
}
