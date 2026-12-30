import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { faqItems } from "@/content/faq";
import { GUIDE_QUESTIONS, GUIDE_STEPS } from "@/content/guide";
import { getSchools } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 86400;

const TITLE = "How to Choose a Catholic School in California: A Parent's Guide";

export const metadata = pageMetadata({
  title: `${TITLE} | CaliforniaCatholicSchools.org`,
  description: "A step-by-step guide to choosing a Catholic school in California: grade spans, tours, tuition and aid, class size, faith life and the questions to ask.",
  path: "/guides/how-to-choose-a-catholic-school",
});

export default function GuidePage() {
  return (
    <>
      <Breadcrumbs items={[{ href: "/guides", label: "Guides" }, { href: "/guides/how-to-choose-a-catholic-school", label: "How to choose a Catholic school" }]} />
      <div className="wrap">
        <article className="prose" style={{ paddingBottom: 30 }}>
          <div className="hero" style={{ paddingBottom: 0 }}>
            <h1>{TITLE}</h1>
            <p>
              Choosing a school is easier when you compare the same things at every school. This guide gives you the steps, the numbers worth asking for and the questions to bring on every tour.
            </p>
          </div>
          <h2>Know what California offers</h2>
          <p>
            The U.S. Department of Education&apos;s 2023–24 Private School Survey lists 510 Roman Catholic schools in California. About three in four are elementary schools that teach kindergarten or pre-K through 8th grade, often run by a parish. About 80 are high schools (grades 9–12), run by a diocese or a religious order. A few cover every grade from pre-K through 12th.
          </p>
          <p>
            That split matters. If your child starts at a K–8 parish school, you will choose again in 8th grade, and many Catholic high schools ask for an application and a placement test in the fall of 8th grade.
          </p>
          <h2>Eight steps to the right school</h2>
          {GUIDE_STEPS.map((step, i) => (
            <section key={step.title}>
              <h3>
                {i + 1}. {step.title}
              </h3>
              <p>{step.body}</p>
            </section>
          ))}
          <h2>Questions to ask on every tour</h2>
          <ul className="checklist">
            {GUIDE_QUESTIONS.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
          <h2>Compare schools side by side</h2>
          <p>
            Write the answers into one table so you compare like with like. Our <Link href="/compare">school comparer</Link> lines up grades, enrollment, Google ratings and distance for up to three schools. Add tuition and the answers you got on each tour, and the choice usually becomes clear.
          </p>
          <h2>Start your search</h2>
          <p>
            <Link href="/search">Search Catholic schools</Link> by city, ZIP or grade level, or <Link href="/cities">browse schools by city</Link>.
          </p>
          <p>
            After you have a short list, read <Link href="/guides/catholic-school-admissions-prep">Catholic school admissions prep</Link>, then use the{" "}
            <Link href="/guides/catholic-school-uniforms">uniform guide</Link> and <Link href="/guides/catholic-school-supply-list">supply list</Link> when
            the school sends its packets. More pages are on the <Link href="/guides">guides index</Link>.
          </p>
          <p className="source-note">
            Sources: U.S. Department of Education, National Center for Education Statistics, Private School Universe Survey 2023–24 (school counts and grade spans). Tuition, aid and admission rules differ by school, so confirm them with each school.
          </p>
        </article>
        <Faq items={faqItems({ listed: getSchools().length })} />
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: TITLE,
          mainEntityOfPage: absoluteUrl("/guides/how-to-choose-a-catholic-school"),
          author: { "@type": "Organization", name: "California Catholic Schools" },
          publisher: { "@type": "Organization", name: "California Catholic Schools", logo: { "@type": "ImageObject", url: absoluteUrl("/icon.svg") } },
        }}
      />
    </>
  );
}
