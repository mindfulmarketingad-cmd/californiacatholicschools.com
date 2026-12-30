import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GUIDE_INDEX } from "@/content/guides";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "Catholic School Guides for California Families | CaliforniaCatholicSchools.org",
  description: "Parent guides for California Catholic schools: how to choose a campus, shop uniforms and supplies, and prepare for admissions and placement tests.",
  path: "/guides",
});

export default function GuidesIndex() {
  return (
    <>
      <Breadcrumbs items={[{ href: "/guides", label: "Guides" }]} />
      <div className="wrap">
        <div className="hero">
          <h1>Catholic school guides</h1>
          <p>
            Use these pages before and after you visit a listing. Start with how to choose a school, then use the uniform, supply and admissions guides
            when a campus sends its lists. Browse <Link href="/cities">schools by city</Link> or <Link href="/counties">schools by county</Link> when you
            are ready to compare campuses.
          </p>
        </div>
        <ul className="grid-cards" style={{ paddingBottom: 36 }}>
          {GUIDE_INDEX.map((guide) => (
            <li key={guide.href}>
              <Link className="card link" href={guide.href}>
                <p className="kicker">{guide.kicker}</p>
                <h2 style={{ fontSize: 20, marginBottom: 6 }}>{guide.title}</h2>
                <p>{guide.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
