import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faq } from "@/components/Faq";
import { InquiryForm } from "@/components/InquiryForm";
import { VerifyCta } from "@/components/VerifyCta";
import { getCities, getSchools } from "@/lib/data";
import { CONTACT_EMAIL } from "@/lib/inquiry";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "Verify Your Catholic School Listing | CaliforniaCatholicSchools.org",
  description: "Verified School Listing for $59/year: Google indexing, a verified badge, tuition and admissions details, campus photos, and parent inquiries. Optional website and Google Business Profile care.",
  path: "/partnerships",
});

const VERIFIED_POINTS = [
  "Google indexing of the school's dedicated listing page",
  "Verified School badge on city, county, diocese, and listing pages",
  "Custom school description, mission, and programs checklist",
  "Tuition and financial aid details",
  "Open house dates and admissions deadlines",
  "Up to 10 campus photos",
  "Direct parent inquiry form routed to the school's admissions email",
  "Quarterly pageview and click stats",
];

function checkoutUrl(): string | undefined {
  const value = process.env.NEXT_PUBLIC_STRIPE_VERIFIED_LISTING_URL?.trim();
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export default function Partnerships() {
  const schools = getSchools().length;
  const cities = getCities().length;
  const stripeUrl = checkoutUrl();

  return (
    <>
      <Breadcrumbs items={[{ href: "/partnerships", label: "Partnerships" }]} />
      <div className="wrap">
        <div className="hero">
          <p className="kicker">For principals, admissions directors, and parish offices</p>
          <h1>Help families find the right Catholic school</h1>
          <p>
            Parents use this directory to compare Catholic schools
            {schools ? ` across ${schools.toLocaleString("en-US")} listings in ${cities.toLocaleString("en-US")} cities` : ""}. A verified listing puts your
            admissions details, photos, and inquiry form on the page families already open.
          </p>
          <div className="hero-actions">
            <VerifyCta checkoutUrl={stripeUrl} />
            <a className="btn" href="#care">
              Website &amp; Google Business Profile care
            </a>
          </div>
        </div>

        <section className="section" aria-labelledby="verified-h">
          <div className="plan-grid">
            <article className="plan featured" id="verified">
              <p className="plan-kicker">Verified School Listing</p>
              <h2 id="verified-h">$59/year</h2>
              <p>A complete, trustworthy school page that families and Google can use during enrollment season.</p>
              <ul className="checklist">
                {VERIFIED_POINTS.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <p className="plan-cta">
                <VerifyCta checkoutUrl={stripeUrl} />
              </p>
            </article>

            <article className="plan" id="care">
              <p className="plan-kicker">Optional add-on</p>
              <h2>Website &amp; Google Business Profile Care Plan</h2>
              <p>
                For schools whose website is outdated, missing HTTPS, hard to use on a phone, or whose Google Business Profile is missing hours or
                categories.
              </p>
              <ul className="price-list">
                <li>
                  <strong>Monthly Care Plan</strong>
                  <span>from $149/mo</span>
                </li>
                <li>
                  <strong>Website &amp; GBP Refresh</strong>
                  <span>from $750</span>
                </li>
              </ul>
              <p>We start with a short review of the public site and Google listing, then send a plain-language punch list.</p>
              <p className="plan-cta">
                <a className="btn" href="#claim">
                  Request a Free Mini-Audit
                </a>
              </p>
            </article>
          </div>
        </section>

        <section className="section band claim-band" id="claim" aria-labelledby="claim-h">
          <h2 id="claim-h">Claim / partnership inquiry</h2>
          <p className="lede">
            Tell us about your school and which option you want. We confirm details before anything is published. Questions? Email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
          <InquiryForm kind="partnership" />
        </section>

        <Faq
          heading="Partnership questions"
          items={[
            {
              q: "Does every school still appear in the directory?",
              a: "Yes. Every Catholic school we list keeps a public page with the facts we can source. A Verified School Listing adds the details families ask for during admissions.",
            },
            {
              q: "Does paying change the rankings?",
              a: "No. Ranked lists stay ordered by Google reviews and ratings. A verified badge is a trust mark, not a paid ranking boost.",
            },
            {
              q: "Who should fill out the form?",
              a: "A principal, admissions director, or parish office contact who can confirm school details and receive parent inquiries.",
            },
            {
              q: "Who runs this site?",
              a: "CaliforniaCatholicSchools.org is an independent directory. It is not run by any diocese, school, or parish.",
            },
          ]}
        />
        <p className="source-note" style={{ marginBottom: 28 }}>
          Looking for a school instead? <Link href="/listings">Browse listings</Link> or <Link href="/contact">contact us</Link>.
        </p>
      </div>
    </>
  );
}
