import Link from "next/link";
import { GuideArticle } from "@/components/GuideArticle";
import { ProductCard } from "@/components/ProductCard";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 86400;

const TITLE = "Catholic School Admissions Prep";
const PATH = "/guides/catholic-school-admissions-prep";

export const metadata = pageMetadata({
  title: `${TITLE} | CaliforniaCatholicSchools.org`,
  description:
    "Catholic school admissions prep for California families: application timelines, interviews, HSPT and other placement tests, and study tools that match the exam the school actually uses.",
  path: PATH,
});

const FAQ = [
  {
    q: "When should we start Catholic school admissions prep?",
    a: "Start when you build the school list, often a year ahead for popular grades. High school placement tests are usually taken in the fall or winter of 8th grade. Ask each school for its current calendar.",
  },
  {
    q: "Do all Catholic high schools use the HSPT?",
    a: "No. Many Catholic high schools use the High School Placement Test from Scholastic Testing Service. Others use a different entrance exam, a school-based assessment, or a combination of records, interview and testing. Ask the admissions office which exam it uses.",
  },
  {
    q: "Are calculators allowed on the HSPT?",
    a: "Scholastic Testing Service says calculators, phones and other technology are not permitted on the HSPT. Students may write in the booklet or use scratch paper. Confirm test-day rules with the school that administers the exam.",
  },
  {
    q: "Can a prep book replace school records and an interview?",
    a: "No. Placement scores are one part of many admissions files. Schools also review grades, teacher comments, attendance, the application and sometimes an interview or shadow day. Prep helps a student show current skills. It does not replace the rest of the file.",
  },
];

export default function AdmissionsPrepGuidePage() {
  return (
    <GuideArticle
      path={PATH}
      title={TITLE}
      description="Catholic school admissions prep is calendar work first and test practice second. This guide covers applications, records, interviews and high school placement tests, then names the study tools that help once you know which exam the school uses."
      faq={FAQ}
      faqHeading="Catholic school admissions prep FAQ"
    >
      <p>
        Admissions questions usually start after a family has a short list of campuses. You have toured, compared grades, and now need to know what
        the application actually asks. This guide is for that stage. It sits beside{" "}
        <Link href="/guides/how-to-choose-a-catholic-school">how to choose a Catholic school</Link>, which covers tours and tuition. Use both. Then
        confirm every date with the school office. A parish elementary campus such as{" "}
        <Link href="/listings/st-cecilia-catholic-elementary-school-los-angeles">St Cecilia Catholic Elementary School</Link> and a high school such
        as <Link href="/listings/jesuit-high-school-carmichael">Jesuit High School</Link> will not run the same process.
      </p>

      <h2>Build the school list before you buy prep materials</h2>
      <p>
        Prep only helps if it matches the schools you will actually apply to. Write down grade, commute, faith life, after-school care and budget.
        Then open the listings. City pages for <Link href="/cities/los-angeles">Los Angeles</Link>, <Link href="/cities/san-francisco">San Francisco</Link>{" "}
        and <Link href="/cities/san-diego">San Diego</Link> show campuses in one place. County pages such as{" "}
        <Link href="/counties/los-angeles">Los Angeles County</Link> and <Link href="/counties/orange">Orange County</Link> help when the right school
        is one town over. Use <Link href="/compare">compare</Link> for up to three schools, and keep an admissions column for open-house dates, testing
        dates and required documents.
      </p>
      <p>
        Elementary admissions and high school admissions are different jobs. Many K-8 parish schools look at age, parish affiliation, sibling status,
        readiness and available seats. Catholic high schools more often add an application essay, transcripts, teacher recommendations and a placement
        test in 8th grade. If your child is in a K-8 school now, look at high schools before 8th grade begins. Waiting until winter of 8th grade
        leaves little time for shadow days and make-up test dates.
      </p>

      <h2>A practical admissions calendar</h2>
      <p>
        Dates move by diocese and by school. Use this sequence as a planning frame, then replace each step with the dates the office publishes.
      </p>
      <ol>
        <li>Spring or summer before the application year: visit campuses, read handbooks, and note parish or sibling priority rules.</li>
        <li>Early fall: attend open houses, request applications, and ask which placement test the high school uses.</li>
        <li>Fall of 8th grade: register for the placement test, request transcripts and recommendations, and schedule interviews or shadow days.</li>
        <li>Winter: submit applications, financial-aid forms and any pastor or parish forms the school requires.</li>
        <li>Late winter or spring: watch for decision letters, waitlist instructions and enrollment deposits.</li>
        <li>Summer: complete health forms, uniform orders and the supply list. See <Link href="/guides/catholic-school-uniforms">Catholic school uniforms</Link> and the <Link href="/guides/catholic-school-supply-list">Catholic school supply list</Link>.</li>
      </ol>
      <p>
        Aid deadlines often close before admission decisions. Ask for the aid timeline on the first call. A strong application does not help if the
        scholarship form is late.
      </p>

      <h2>Documents schools commonly request</h2>
      <p>
        Gather records early. Offices often ask for a birth certificate, baptismal certificate if the family is Catholic, immunization records,
        recent report cards, standardized test scores if the current school issues them, and teacher recommendations. High schools may ask for a
        transcript covering several years. Some schools ask for a pastor recommendation or proof of parish registration. Photocopy everything and
        keep a checklist. A missing immunization record can delay enrollment even after an acceptance letter.
      </p>
      <p>
        Read each application before you write. Word limits, essay prompts and parent statements differ. Answer the prompt the school printed. A
        generic essay that never names the school is easy to spot. If the student writes the essay, let the student write it. Admissions readers
        are looking for the applicant, including ordinary interests and a clear reason for applying.
      </p>

      <h2>Interviews, shadow days and placement visits</h2>
      <p>
        Some schools interview the student, the parents, or both. Treat the interview as a conversation about fit. Students should be ready to talk
        about favorite subjects, activities, service and why this school is on the list. Parents should be ready to ask about class size, support
        services, faith life and the real cost of the year. Bring the questions from the choosing guide. Dress neatly. Follow any uniform or modest
        dress note the school sends.
      </p>
      <p>
        A shadow day, when offered, is one of the best ways to see a normal schedule. The visiting student follows a host, attends class and eats
        lunch on campus. Ask how to request a shadow day and whether the current school must approve the absence. High schools such as{" "}
        <Link href="/listings/flintridge-sacred-heart-academy-la-canada-flintridge">Flintridge Sacred Heart Academy</Link> and{" "}
        <Link href="/listings/mater-dei-catholic-high-school-chula-vista">Mater Dei Catholic High School</Link> publish their own visit rules, so
        check each admissions page rather than assuming one diocesan process covers every campus.
      </p>

      <h2>High school placement tests</h2>
      <p>
        Many Catholic high schools use a placement test to help with admission, scholarships or course placement. The High School Placement Test,
        or HSPT, is published by Scholastic Testing Service. STS describes five subtests: Verbal Skills, Quantitative Skills, Reading, Mathematics
        and Language. Optional science or religion sections may be offered. Each school decides how it uses scores. STS does not send results to
        families unless a school contracts for that service, and STS does not set national test dates. The school or diocese sets registration and
        the calendar.
      </p>
      <p>
        Other Catholic high schools use a different exam or a school-based assessment. Ask for the exam name in writing. Buying an HSPT book for a
        school that uses another test wastes study time. STS also states that it is not affiliated with commercial prep books and does not endorse
        them. A prep book is a practice tool. It is not an official product of the testing company.
      </p>
      <h3>How to prepare without burning out</h3>
      <p>
        Start with a timed practice set so the student sees the format. Review missed items by skill: vocabulary, analogies or verbal reasoning,
        quantitative comparisons, reading passages, math computation, and grammar or language usage. Short, regular sessions beat a single weekend
        cram. STS advises a good night of sleep, a healthy breakfast, careful reading of directions, pacing within each subtest, and guessing when
        unsure because there is no penalty for guessing on the HSPT. Confirm those test-day rules with the school that administers the exam.
      </p>
      <p>
        Calculators are not part of HSPT prep. STS says calculators, phones and other technology are not permitted. Practice mental math and
        scratch-paper work instead. Save calculator shopping for high school courses after enrollment, and only if the math department requires a
        model.
      </p>
      <ProductCard
        title="HSPT prep books"
        lookFor="Choose a book that names the HSPT and includes full-length practice tests with answer explanations. Confirm the school actually uses the HSPT before you buy. Look for current editions and timed practice, then use the book as a study tool rather than as a predicted score."
        query="HSPT prep book practice tests"
      />
      <ProductCard
        title="Catholic high school entrance exam prep"
        lookFor="If the school names the HSPT, TACHS, COOP or another exam, buy prep that matches that exam. A combined Catholic entrance-exam book can help only if it includes the test your schools use. Check the table of contents before you order."
        query="Catholic high school entrance exam prep HSPT"
      />

      <h2>Study tools that support the work</h2>
      <p>
        Tools should make practice easier to review. A quiet timer helps the student learn pacing. Index cards work for vocabulary that appears in
        verbal and reading sections. A simple notebook for missed questions is more useful than a stack of unused workbooks. If the student is also
        preparing for later high school exams, SAT or ACT prep books belong in that later season, after the placement test and after the school
        names which college entrance exam it expects students to take. Do not mix SAT timing drills into an 8th-grade HSPT week unless a counselor
        asks for that.
      </p>
      <ProductCard
        title="Index cards and study timers"
        lookFor="Look for ruled index cards the student will actually carry, and a simple timer that is not a phone. Phones are usually banned on test day, so practice without one."
        query="index cards study timer students"
      />
      <ProductCard
        title="SAT and ACT prep books for later high school"
        lookFor="Use these after admission, when a counselor or college plan calls for them. Choose a book that matches the exam the student will take, includes full practice tests, and explains answers. Confirm current exam format with the College Board or ACT before you buy."
        query="SAT ACT prep books practice tests"
      />

      <h2>Elementary admissions prep</h2>
      <p>
        Kindergarten and transfer applications rarely use a high school placement test. Schools may still ask for a readiness visit, a parent
        meeting, or classroom observation. Prepare by keeping a regular sleep schedule before a visit, practicing bathroom independence for young
        children, and bringing the documents the office listed. Talk with the child about the visit in plain language. A tour is not a pass-fail
        exam, and coaching a four-year-old to recite answers usually works against the visit.
      </p>
      <p>
        Transfer students in later elementary grades should bring recent work samples if the school asks. Ask how the school handles a mid-year
        opening and whether a trial day is part of the process. Parish priority, sibling priority and pastor letters, when used, should be requested
        early. Parish offices have their own calendars.
      </p>

      <h2>What families can do the week of a test or interview</h2>
      <ul>
        <li>Confirm the reporting time, location, required identification and any fee.</li>
        <li>Pack pencils, an eraser and any admission ticket the school named. Leave phones and calculators at home unless the school says otherwise.</li>
        <li>Drive the route once if the campus is unfamiliar. County and city pages on this site list addresses from public school listings.</li>
        <li>Plan a normal breakfast and a calm morning. A new testing routine on the same day adds noise.</li>
        <li>Afterward, write down what the student remembers about timing and difficult sections, then wait for the school to explain scores.</li>
      </ul>
      <p>
        If a student needs testing accommodations, ask the school for its procedure as soon as you register. Documentation rules differ. Do not
        assume a current classroom plan automatically transfers to a placement test.
      </p>

      <h2>Keep admissions tied to the school search</h2>
      <p>
        Prep is easier when the school list is real. Reopen listings when a date changes. Search from the <Link href="/">home page</Link>, browse{" "}
        <Link href="/listings">all listings</Link>, or start from <Link href="/cities">cities</Link> and <Link href="/counties">counties</Link>. Ask
        every admissions office the same core questions: which exam is used, when registration opens, how scores are released, which documents are
        required, and when aid forms are due. Write the answers next to tuition and commute. That notebook, plus a calm study plan, is the whole of
        useful admissions prep.
      </p>
      <p className="source-note">
        Admissions rules, test names and dates differ by school and diocese. Confirm them with each campus. HSPT format and test-day notes above
        follow Scholastic Testing Service parent guidance; schools may add local instructions. Product links open Amazon search results. We do not
        list prices, ratings or ASINs that we have not verified on the product page.
      </p>
    </GuideArticle>
  );
}
