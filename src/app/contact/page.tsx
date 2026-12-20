import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { InquiryForm } from "@/components/InquiryForm";
import { CONTACT_EMAIL } from "@/lib/inquiry";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact CaliforniaCatholicSchools.org",
  description: "Contact CaliforniaCatholicSchools.org about listing corrections, school verification, or general questions. Email hello@californiacatholicschools.org.",
  path: "/contact",
});

export default function Contact() {
  return (
    <>
      <Breadcrumbs items={[{ href: "/contact", label: "Contact" }]} />
      <div className="wrap">
        <div className="hero">
          <h1>Contact us</h1>
          <p>
            Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or use the form below. We read every message and reply by email.
          </p>
        </div>
        <section className="section contact-grid">
          <div className="prose">
            <h2>Parents and families</h2>
            <p>
              Use this directory to compare schools, then confirm tuition, openings, and tour dates with the campus. If a listing has a wrong address,
              phone number, or website, tell us the school name and the correction.
            </p>
            <h2>School administrators and parish offices</h2>
            <p>
              For listing corrections, write with the school name, city, and the details that should change. To verify a listing, add admissions
              information, or ask about website and Google Business Profile care, use the <Link href="/partnerships">Partnerships</Link> page or this
              form.
            </p>
            <h2>General questions</h2>
            <p>
              For privacy questions, see our <Link href="/privacy">privacy policy</Link>. For how listings are sourced and ordered, see{" "}
              <Link href="/about">About this directory</Link>.
            </p>
          </div>
          <div>
            <h2>Send a message</h2>
            <InquiryForm kind="contact" />
          </div>
        </section>
      </div>
    </>
  );
}
