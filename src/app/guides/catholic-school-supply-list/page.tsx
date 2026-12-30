import Link from "next/link";
import { GuideArticle } from "@/components/GuideArticle";
import { ProductCard } from "@/components/ProductCard";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 86400;

const TITLE = "Catholic School Supply List";
const PATH = "/guides/catholic-school-supply-list";

export const metadata = pageMetadata({
  title: `${TITLE} | CaliforniaCatholicSchools.org`,
  description:
    "Catholic school supply list for California families: backpacks, notebooks, writing tools, lunch gear and grade-by-grade extras, plus what to confirm with the school office.",
  path: PATH,
});

const FAQ = [
  {
    q: "Do Catholic schools provide a supply list?",
    a: "Most do, often with the summer packet or the class assignment. Use the school list as the authority. This guide helps you shop that list and fill gaps the list leaves open.",
  },
  {
    q: "Should I buy supplies before the teacher is assigned?",
    a: "Buy durable items that almost every classroom uses, such as a backpack, lunch box and water bottle, after you confirm any school rules. Wait on notebooks, folders and specialty items until the teacher list arrives.",
  },
  {
    q: "What is different about a Catholic high school supply list?",
    a: "High school lists lean toward binders, a planner, graphing or scientific calculators when a course requires them, and fewer crayons or glue sticks. Confirm calculator models with the math department.",
  },
  {
    q: "Are community supplies still common?",
    a: "Many elementary classrooms still ask each family to send tissues, wipes or extra pencils for the shared shelf. The teacher list will say so. Label personal items even when some supplies are shared.",
  },
];

export default function SupplyListGuidePage() {
  return (
    <GuideArticle
      path={PATH}
      title={TITLE}
      description="A useful Catholic school supply list starts with the teacher packet and then fills in the gear that has to last the year. Use this page to shop backpacks, paper, writing tools, lunch items and grade-level extras without buying a second set in October."
      faq={FAQ}
      faqHeading="Catholic school supply list FAQ"
    >
      <p>
        Families usually receive a supply list after enrollment, sometimes weeks after they have already toured campuses on this directory. The list
        is short on purpose. Teachers name what the classroom will use. This guide explains how to read that list, what to look for in each category,
        and which extras are worth packing for a California school day. If you are still choosing a campus, start with{" "}
        <Link href="/guides/how-to-choose-a-catholic-school">how to choose a Catholic school</Link> and the uniform rules in{" "}
        <Link href="/guides/catholic-school-uniforms">Catholic school uniforms</Link>. Then shop supplies once the school, such as{" "}
        <Link href="/listings/st-cecilia-catholic-elementary-school-los-angeles">St Cecilia Catholic Elementary School</Link> or another campus in{" "}
        <Link href="/cities/los-angeles">Los Angeles</Link>, posts the class list.
      </p>

      <h2>How to use the school list</h2>
      <p>
        Treat the teacher list as the assignment and this page as the buying notes. If the list says composition notebooks, do not substitute spiral
        notebooks because they were on sale. If the list says a specific folder color for math, buy that color. Shared classroom supplies, when
        requested, should match the brand or type only if the teacher asks. Otherwise a standard tissue box or disinfectant wipe is enough.
      </p>
      <p>
        Wait for the list before you buy consumables in bulk. Backpacks, lunch boxes and water bottles can be chosen earlier if you already know the
        school rules. Some campuses ban rolling backpacks, wheeled shoes or glass bottles. Ask at the tour, or check the parent handbook if the school
        posts one. City pages for <Link href="/cities/san-diego">San Diego</Link>, <Link href="/cities/san-jose">San Jose</Link> and{" "}
        <Link href="/cities/sacramento">Sacramento</Link> are a practical place to reopen a listing when you need the office phone number again.
      </p>
      <h3>A core list most grades share</h3>
      <ul>
        <li>Backpack sized to the student, with a name label inside and out.</li>
        <li>Lunch box or bag, plus a water bottle the school allows.</li>
        <li>Pencils, erasers and a pencil pouch or box.</li>
        <li>Notebooks or binders in the styles the teacher names.</li>
        <li>Folders, including a take-home folder if the school uses one.</li>
        <li>Crayons, colored pencils or markers for elementary grades.</li>
        <li>Glue sticks, child-safe scissors and a ruler when the list asks.</li>
        <li>Tissues, wipes or other community supplies if requested.</li>
      </ul>

      <h2>Backpacks that survive the year</h2>
      <p>
        A backpack has to fit the child, the locker or cubby, and the daily load. For kindergarten and early elementary, look for a pack the child can
        open alone, with wide straps and a chest clip if the school allows it. For middle and high school, look for a padded laptop or tablet sleeve
        only if the campus issues a device or requires one. A heavy fashion pack with one thin strap is a poor choice for a student who walks or rides
        a bus.
      </p>
      <p>
        Check the school handbook for rolling-bag rules and for size limits. Measure the cubby if you can see it on a tour. Water-resistant fabric
        helps on rainy mornings in the Bay Area. A bright interior makes lost pencils easier to find. Label the pack even if the uniform is already
        labeled. Packs get mixed up at after-school care.
      </p>
      <ProductCard
        title="School backpacks"
        lookFor="Match the pack to the child's size and the school's bag rules. Look for padded straps, a durable zipper, a water-bottle pocket and enough room for a lunch box without crushing papers. Add a laptop sleeve only if a device is required."
        query="kids school backpack"
      />

      <h2>Notebooks, paper and binders</h2>
      <p>
        Elementary lists often ask for composition books, wide-ruled paper and two-pocket folders. Middle and high school lists shift toward binders,
        dividers and college-ruled paper. Buy the ruling the teacher names. Wide rule helps younger writers. College rule is standard once students
        take notes in several subjects. Composition books lie flat and survive a backpack better than cheap spiral notebooks with thin covers.
      </p>
      <p>
        For binders, match the size on the list, usually one inch or one and a half inches for a single subject. Oversized binders waste locker space.
        Clear-view covers help if the school wants a name card on the front. Keep a spare pack of filler paper at home so a Monday shortage does not
        become a Sunday-night store run.
      </p>
      <ProductCard
        title="Composition notebooks and filler paper"
        lookFor="Buy the ruling and page count the teacher lists. Look for sewn bindings on composition books and paper that works with the pencils or pens the class uses."
        query="composition notebooks wide ruled college ruled"
      />
      <ProductCard
        title="School binders and dividers"
        lookFor="Match binder size to the class list. Look for sturdy rings, a clear overlay for a name card, and dividers with pockets if the teacher wants handouts stored by subject."
        query="school binders with dividers"
      />

      <h2>Pencils, pens and classroom tools</h2>
      <p>
        Pre-sharpened pencils save morning time, but a sharpener still belongs in the pouch if the teacher allows it. Many elementary teachers prefer
        wooden pencils for daily work and reserve pens for later grades. Buy the quantity on the list, then add a few extras for the home desk. A
        zip pouch that fits inside the backpack keeps crayons from rolling under the car seat.
      </p>
      <p>
        Colored pencils, crayons and markers should match the list. Washable markers are kinder to uniforms. Child-safe scissors matter in the early
        grades. A 12-inch ruler with both inches and centimeters covers most elementary math. Glue sticks are easier than liquid glue for younger
        students and less likely to leak in a backpack.
      </p>
      <ProductCard
        title="Pencils, erasers and pencil pouches"
        lookFor="Buy the pencil type the teacher names. Look for a pouch with a zipper that a child can close, plus spare erasers. Pre-sharpened pencils help on the first week."
        query="school pencils erasers pencil pouch"
      />
      <ProductCard
        title="Crayons, colored pencils and markers"
        lookFor="Match the count on the supply list. Washable markers and sturdy colored pencils last longer than bargain packs with weak cores. Label the box."
        query="crayons colored pencils washable markers school"
      />

      <h2>Lunch boxes, bottles and snack gear</h2>
      <p>
        California campuses vary on lunch. Some have a hot lunch program. Others expect a packed lunch every day. Ask about microwave access, nut
        rules and whether students eat outdoors. An insulated bag is useful when lunch sits in a classroom until noon. A hard box protects fruit.
        Choose a container the child can open. A latch that needs an adult is a poor fit for first grade.
      </p>
      <p>
        Water bottles should meet school rules. Many campuses want a spill-resistant lid and a bottle that fits the backpack pocket. Label the bottle
        and the lunch box. Ice packs help on warm inland days in Sacramento, Riverside or the Inland Empire. If the school is nut-aware, read labels
        at home and follow the classroom policy.
      </p>
      <ProductCard
        title="Lunch boxes and insulated bags"
        lookFor="Pick a size the child can carry and open. Look for insulation if lunch waits until midday, and for containers that fit the bag without leaking. Avoid glass if the school bans it."
        query="kids lunch box insulated bag"
      />
      <ProductCard
        title="Kids water bottles for school"
        lookFor="Look for a leak-resistant lid, a size that fits the backpack pocket, and a bottle the child can open at lunch. Stainless steel holds temperature. Plastic is lighter. Follow any school ban on glass."
        query="kids water bottle school leakproof"
      />

      <h2>Grade-by-grade extras</h2>
      <h3>Preschool and kindergarten</h3>
      <p>
        Young students need a full change of clothes in a labeled bag, a rest mat or blanket if the school asks, and supplies that are easy to open.
        Crayons beat fine-tip markers. A backpack with a simple zipper beats a complicated latch. Ask whether the school provides nap supplies or
        expects families to send them.
      </p>
      <h3>Elementary grades</h3>
      <p>
        This is the classic supply-list season: folders by subject, a take-home folder, headphones if the class uses devices, and community supplies.
        Headphones should be the simple wired or school-approved type if the list names one. Label every piece. Replace glue sticks and pencils at
        winter break if the first set is gone.
      </p>
      <h3>Middle school and high school</h3>
      <p>
        Older students need a planner, a durable backpack, and course-specific tools. A scientific calculator is common in middle school math. A
        graphing calculator may be required in high school math or science. Confirm the model with the teacher. Do not buy a calculator for the HSPT
        or similar placement tests: Scholastic Testing Service, the publisher of the High School Placement Test, says calculators are not permitted
        on that exam. Save calculator shopping for coursework after admission. High school families comparing campuses such as{" "}
        <Link href="/listings/jesuit-high-school-carmichael">Jesuit High School</Link> or{" "}
        <Link href="/listings/mater-dei-catholic-high-school-chula-vista">Mater Dei Catholic High School</Link> should ask each math department for
        the current calculator list.
      </p>
      <ProductCard
        title="Student planners and assignment notebooks"
        lookFor="Choose a planner with dated weeks if the school does not issue one. Look for enough space for homework notes and a size that fits the binder or backpack."
        query="student planner academic assignment notebook"
      />
      <ProductCard
        title="Scientific calculators for school math"
        lookFor="Buy a calculator only after the teacher names the type. A scientific calculator covers many middle school courses. Graphing models are course-specific. Placement tests such as the HSPT do not allow calculators."
        query="scientific calculator middle school"
      />

      <h2>Labeling, backups and after-school care</h2>
      <p>
        Label the backpack, lunch box, bottle, sweater and supply pouches. After-school programs mix belongings from several grades. Keep a small
        backup kit at home: extra pencils, a glue stick, and a spare folder. If your child attends extended care, pack a snack that meets the program
        rules and a book or quiet activity if the program allows it.
      </p>
      <p>
        Headphones, chargers and devices need the same care as paper supplies. If the school issues a tablet, ask whether a case is required and
        whether the charger stays at school. A lost charger is a common first-month problem.
      </p>
      <ProductCard
        title="Kids headphones for school devices"
        lookFor="Buy the style the teacher lists. Look for a volume limit if the school asks for one, a cord or case that survives a backpack, and a fit that stays on during class."
        query="kids headphones for school classroom"
      />

      <h2>Build the list without overbuying</h2>
      <p>
        Shop in this order: confirm the school list, buy the backpack and lunch gear that meet campus rules, buy paper and writing tools in the named
        styles, then add community supplies. Skip novelty kits that bundle items the teacher did not request. A themed set can still leave you short
        on the one folder color the class actually uses.
      </p>
      <p>
        If you are comparing costs across campuses, add supplies and uniforms to the tuition notes. A school that provides more classroom materials
        may ask for fewer items from home. County pages such as <Link href="/counties/los-angeles">Los Angeles County</Link> and{" "}
        <Link href="/counties/sacramento">Sacramento County</Link> help you reopen nearby listings. Use <Link href="/compare">compare</Link> for
        grades and location, then keep a supply column in the same notebook.
      </p>
      <p>
        After supplies are packed, review <Link href="/guides/catholic-school-admissions-prep">Catholic school admissions prep</Link> if a placement
        test or interview is still ahead. Search more campuses from the <Link href="/">home page</Link> or open{" "}
        <Link href="/listings">all listings</Link> when you need a school contact.
      </p>
      <p className="source-note">
        Supply lists differ by school, grade and teacher. Confirm the current list with the campus before you buy. Product links open Amazon search
        results so you can compare current options. We do not list prices, ratings or ASINs that we have not verified on the product page.
      </p>
    </GuideArticle>
  );
}
