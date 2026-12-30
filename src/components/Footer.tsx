import Link from "next/link";
import { Logo } from "./Logo";
import { getCities } from "@/lib/data";
import { STORE_URL } from "@/lib/site";

export function Footer() {
  const cities = getCities().slice(0, 24);
  return (
    <footer className="site-foot">
      <div className="stripes" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="wrap">
        <div className="foot-cols">
          <div>
            <Logo />
            <p style={{ fontSize: 14, marginTop: 12 }}>
              A free directory of Catholic schools across California, from parish preschools to college prep high schools.
            </p>
          </div>
          <div>
            <h2>Find a school</h2>
            <ul>
              <li><Link href="/search">Search schools</Link></li>
              <li><Link href="/cities">Schools by city</Link></li>
              <li><Link href="/counties">Schools by county</Link></li>
              <li><Link href="/listings">All listings</Link></li>
              <li><Link href="/compare">Compare schools</Link></li>
            </ul>
          </div>
          <div>
            <h2>Learn</h2>
            <ul>
              <li><Link href="/guides">Guides</Link></li>
              <li><Link href="/guides/how-to-choose-a-catholic-school">How to choose a school</Link></li>
              <li><Link href="/guides/catholic-school-uniforms">Catholic school uniforms</Link></li>
              <li><Link href="/guides/catholic-school-supply-list">School supply list</Link></li>
              <li><Link href="/guides/catholic-school-admissions-prep">Admissions prep</Link></li>
              <li><Link href="/search#faq">Catholic school FAQ</Link></li>
              <li><Link href="/about">About this directory</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h2>For schools</h2>
            <ul>
              <li><Link href="/partnerships">Partnerships</Link></li>
              <li><Link href="/partnerships#verified">Verified School Listing</Link></li>
              <li><Link href="/partnerships#claim">Claim / inquiry form</Link></li>
              <li><a href={STORE_URL} target="_blank" rel="sponsored nofollow noopener">Store</a></li>
            </ul>
          </div>
        </div>
        {cities.length ? (
          <nav className="foot-cities" aria-label="Catholic schools by city">
            {cities.map((city) => (
              <Link key={city.slug} href={`/cities/${city.slug}`}>
                {city.name}
              </Link>
            ))}
            <Link href="/cities">All cities</Link>
          </nav>
        ) : null}
        <div className="foot-legal">
          <span>© {new Date().getFullYear()} CaliforniaCatholicSchools.org · Not affiliated with any diocese or school.</span>
          <span>As an Amazon Associate we earn from qualifying purchases. · <Link href="/affiliate-disclosure">Affiliate disclosure</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href="/contact">Contact</Link></span>
        </div>
      </div>
    </footer>
  );
}
