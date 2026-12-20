import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getMeta } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "About CaliforniaCatholicSchools.org", description: "How this independent directory of California Catholic schools is built, where the data comes from and how schools are ranked.", path: "/about" });

export default function About() {
  const meta = getMeta();
  return (
    <>
      <Breadcrumbs items={[{ href: "/about", label: "About" }]} />
      <div className="wrap prose" style={{ paddingBottom: 30 }}>
        <div className="hero" style={{ paddingBottom: 0 }}>
          <h1>About this directory</h1>
          <p>CaliforniaCatholicSchools.org helps families find and compare Catholic schools near them. It is independent and is not run by any diocese, parish or school.</p>
        </div>
        <h2>Where the data comes from</h2>
        <ul>
          <li>School names, addresses, phone numbers, hours, photos and ratings come from Google Maps listings.</li>
          <li>Grade spans, enrollment and county come from the U.S. Department of Education&apos;s 2023–24 Private School Survey, when a school matches it.</li>
          <li>We do not publish tuition, test scores or rankings we cannot source.</li>
        </ul>
        {meta.importedAt ? <p>Listings last updated {new Date(meta.importedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}.</p> : null}
        <h2>How lists are ordered</h2>
        <p>Schools with the most Google ratings come first, then the highest average rating. Google shows no reviews for most schools, so after that, schools with photos and larger enrollment come first. Featured placements are always labeled and never change the ranked order.</p>
        <h2>Fix a listing</h2>
        <p>
          School staff can verify a listing or send corrections on our <Link href="/partnerships#claim">Partnerships page</Link>, or write through the <Link href="/contact">contact page</Link>.
        </p>
      </div>
    </>
  );
}
