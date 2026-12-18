export type FaqItem = { q: string; a: string };

/** Answers stay general where policies differ by school, and give a number only where the source data has one. */
export function faqItems(count: { listed: number }): FaqItem[] {
  return [
    {
      q: "How many Catholic schools are in California?",
      a: "The U.S. Department of Education's 2023–24 Private School Survey lists 510 Roman Catholic schools in California. Most teach kindergarten or pre-K through 8th grade, and about 80 are high schools (grades 9–12)." +
        (count.listed ? ` This directory lists ${count.listed.toLocaleString("en-US")} of them so far.` : ""),
    },
    {
      q: "Do you have to be Catholic to attend a Catholic school?",
      a: "Usually not. Most Catholic schools welcome students of every faith. Many give enrollment priority or a lower tuition rate to families registered at a sponsoring parish, and most expect every student to take part in religion classes and school Masses. Ask each school about its own policy.",
    },
    {
      q: "How much does Catholic school cost in California?",
      a: "Tuition is set by each school and changes every year. Elementary schools usually cost less than high schools, and many parish schools charge less to active parishioners or offer sibling discounts. Expect extra fees for registration, books, uniforms and fundraising commitments. Ask the school office for the current tuition sheet.",
    },
    {
      q: "Is financial aid available?",
      a: "Many Catholic schools offer need-based tuition assistance, and some dioceses run their own scholarship funds. Aid deadlines are often months before the school year starts, so ask about aid when you first contact a school.",
    },
    {
      q: "When should I apply?",
      a: "Many schools hold open houses in the fall and take applications in the winter for the next school year. Catholic high schools often ask 8th graders to take a placement test, such as the HSPT. Openings in popular grades can fill early, so contact schools a year ahead when you can.",
    },
    {
      q: "Are Catholic schools in California accredited?",
      a: "Many are accredited through the Western Association of Schools and Colleges (WASC), often together with the Western Catholic Educational Association (WCEA). Ask the school which accreditation it holds and when it was last renewed.",
    },
    {
      q: "Do Catholic schools require uniforms?",
      a: "Most do. Schools usually name an approved uniform supplier and may have separate uniforms for P.E. and Mass days. Ask for the uniform list before you budget for the year.",
    },
    {
      q: "How are schools ordered on this site?",
      a: "Schools with the most Google ratings come first. Google shows no reviews for most schools, so after that, schools with photos and larger enrollment come first. Grade spans and enrollment come from the federal private school survey when a school matches it. We never invent ratings, tuition or test scores.",
    },
    {
      q: "How do I add or update my school's listing?",
      a: "School staff can claim a listing for free and send updates on our Partnerships page. That page also explains featured placement and other ways to work with us.",
    },
  ];
}
