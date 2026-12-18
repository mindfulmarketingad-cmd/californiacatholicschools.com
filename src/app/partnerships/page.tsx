import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faq } from "@/components/Faq";
import { getCities, getSchools } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: "Partnerships for Catholic Schools & Education Businesses | CaliforniaCatholicSchools.org",
  description: "Claim your free school listing, get featured placement in your city, promote open houses, or reach California Catholic school families.",
  path: "/partnerships",
});

const OFFERS = [
  {
    id: "claim",
    title: "Claim your free listing",
    body: "Every Catholic school in California gets a free page. Claim yours to fix details and add what families ask about.",
    points: ["Correct your address, phone, hours and website", "Add your grades, programs and open house dates", "Add photos and a short school description"],
  },
  {
    id: "featured",
    title: "Featured placement",
    body: "Show your school first where families are already looking.",
    points: ["Top spot on your city page and in nearby searches", "A place in the homepage carousel", "A Featured badge on your listing"],
  },
  {
    id: "enrollment",
    title: "Open house and enrollment promotion",
    body: "Put your open house, application deadline or tuition assistance in front of local families during enrollment season.",
    points: ["Banner on your city page", "Callout on nearby school pages", "Seasonal timing around open house months"],
  },
  {
    id: "sponsor",
    title: "Sponsored guides",
    body: "Sponsor a helpful guide, such as choosing a Catholic high school or paying for Catholic school, with clear sponsor labels.",
    points: ["Guide sponsorship with your name and link", "City guides for your service area", "Labeled as sponsored, always"],
  },
  {
    id: "advertise",
    title: "Advertise to school families",
    body: "For businesses that serve Catholic school families: uniform shops, tutors, test prep, summer camps, after-school programs and transportation.",
    points: ["City page and search page placements", "Category sponsorship", "Links that point to your own site"],
  },
  {
    id: "data",
    title: "Diocese and data partnerships",
    body: "Dioceses, school networks and education groups can send us verified school data or partner on research and family resources.",
    points: ["Bulk listing updates", "Verified school information", "Co-branded resources for families"],
  },
];

export default function Partnerships() {
  const schools = getSchools().length;
  const cities = getCities().length;
  return (
    <>
      <Breadcrumbs items={[{ href: "/partnerships", label: "Partnerships" }]} />
      <div className="wrap">
        <div className="hero">
          <h1>Partner with California Catholic Schools</h1>
          <p>
            Families come here to find and compare Catholic schools near them
            {schools ? ` across ${schools.toLocaleString("en-US")} listings in ${cities.toLocaleString("en-US")} cities` : ""}. Schools and local businesses can work with us
            in a few ways.
          </p>
        </div>
        <section className="section">
          <div className="offer-grid">
            {OFFERS.map((o) => (
              <article key={o.id} id={o.id} className="offer">
                <h3>{o.title}</h3>
                <p>{o.body}</p>
                <ul>
                  {o.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
        <section className="section band" style={{ borderRadius: 16, padding: 24 }}>
          <h2>How to get started</h2>
          <ol style={{ margin: 0, paddingLeft: 20 }}>
            <li>Find your school on the site, or tell us it is missing.</li>
            <li>Tell us which option you want and the city or cities you serve.</li>
            <li>We confirm details and pricing with you before anything goes live.</li>
          </ol>
          <p style={{ marginTop: 14, color: "var(--slate)" }}>The inquiry form opens soon. Listings stay free for every school.</p>
          <p style={{ marginTop: 8 }}>
            <Link className="btn primary" href="/listings">
              Find your school
            </Link>
          </p>
        </section>
        <Faq
          heading="Partnership questions"
          items={[
            { q: "Is a basic listing really free?", a: "Yes. Every Catholic school in California can have a free listing, and claiming it is free." },
            { q: "Does paying change the rankings?", a: "No. Ranked lists are ordered by Google reviews and ratings. Featured spots are shown separately and are always labeled." },
            { q: "Can businesses that are not schools advertise?", a: "Yes, if they serve school families, such as uniform shops, tutors, test prep, camps and after-school programs. Every ad is labeled." },
            { q: "Who runs this site?", a: "CaliforniaCatholicSchools.org is an independent directory. It is not run by any diocese, school or parish." },
          ]}
        />
      </div>
    </>
  );
}
