export type GuideCard = {
  href: string;
  title: string;
  description: string;
  kicker: string;
};

export const GUIDE_INDEX: GuideCard[] = [
  {
    href: "/guides/how-to-choose-a-catholic-school",
    title: "How to Choose a Catholic School in California",
    description: "A step-by-step parent guide covering grade spans, tours, tuition, aid, class size and the questions to ask.",
    kicker: "Choosing a school",
  },
  {
    href: "/guides/catholic-school-uniforms",
    title: "Catholic School Uniforms",
    description: "How to read a uniform list, what to buy first, and how to shop polos, bottoms, layers, shoes and P.E. kits without guessing.",
    kicker: "Buying guide",
  },
  {
    href: "/guides/catholic-school-supply-list",
    title: "Catholic School Supply List",
    description: "A practical supply list for parish elementary and Catholic high school, plus what to look for in backpacks, notebooks and lunch gear.",
    kicker: "Buying guide",
  },
  {
    href: "/guides/catholic-school-admissions-prep",
    title: "Catholic School Admissions Prep",
    description: "How Catholic school applications, interviews and high school placement tests work, and which study tools actually help.",
    kicker: "Admissions",
  },
];

export const AFFILIATE_GUIDES = GUIDE_INDEX.filter((guide) => guide.href !== "/guides/how-to-choose-a-catholic-school");
