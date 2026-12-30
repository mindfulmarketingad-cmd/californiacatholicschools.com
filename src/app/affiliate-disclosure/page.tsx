import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { AMAZON_TAG } from "@/lib/affiliate";

export const metadata = pageMetadata({
  title: "Affiliate Disclosure | CaliforniaCatholicSchools.org",
  description: "How CaliforniaCatholicSchools.org uses Amazon Associates links, what that means for readers, and how advertising stays separate from school listings.",
  path: "/affiliate-disclosure",
});

export default function AffiliateDisclosurePage() {
  return (
    <>
      <Breadcrumbs items={[{ href: "/affiliate-disclosure", label: "Affiliate disclosure" }]} />
      <div className="wrap prose" style={{ paddingBottom: 30 }}>
        <div className="hero" style={{ paddingBottom: 0 }}>
          <h1>Affiliate disclosure</h1>
          <p>As an Amazon Associate we earn from qualifying purchases. Some links are affiliate links.</p>
        </div>
        <h2>Amazon Associates</h2>
        <p>
          CaliforniaCatholicSchools.org is a participant in the Amazon Services LLC Associates Program, an affiliate advertising program designed to
          provide a means for sites to earn advertising fees by advertising and linking to Amazon.com. Our Amazon associate tag is {AMAZON_TAG}.
        </p>
        <p>
          When you click an Amazon link on this site and make a qualifying purchase, we may earn a commission. The price you pay is the same as if you
          had gone to Amazon directly. We do not receive extra payment for ranking one product above another, and we do not publish prices, ratings or
          review counts that we cannot keep current.
        </p>
        <h2>Where affiliate links appear</h2>
        <p>
          Affiliate links appear on our shopping and admissions guides, including{" "}
          <Link href="/guides/catholic-school-uniforms">Catholic school uniforms</Link>,{" "}
          <Link href="/guides/catholic-school-supply-list">Catholic school supply list</Link> and{" "}
          <Link href="/guides/catholic-school-admissions-prep">Catholic school admissions prep</Link>. The Store link in the header and footer also
          opens an Amazon search. Product buttons are marked as sponsored links.
        </p>
        <h2>What we do not do</h2>
        <ul>
          <li>We do not sell school rankings, ratings or placement in city or county lists.</li>
          <li>We do not invent tuition, test scores, ASINs, prices or product specs.</li>
          <li>We do not treat a commission as a reason to recommend a school or a product category a family does not need.</li>
        </ul>
        <h2>Advertising</h2>
        <p>
          This site also uses Google AdSense. Ads are separate from affiliate product cards. For cookie and advertising details, read our{" "}
          <Link href="/privacy">privacy policy</Link>. For listing and site terms, read our <Link href="/terms">terms of use</Link>.
        </p>
        <h2>Questions</h2>
        <p>
          If a link looks wrong, or you want to know whether a page uses affiliate links, write through the <Link href="/contact">contact page</Link>.
        </p>
      </div>
    </>
  );
}
