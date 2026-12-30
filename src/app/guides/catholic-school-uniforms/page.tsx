import Link from "next/link";
import { GuideArticle } from "@/components/GuideArticle";
import { ProductCard } from "@/components/ProductCard";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 86400;

const TITLE = "Catholic School Uniforms";
const PATH = "/guides/catholic-school-uniforms";
const DESCRIPTION =
  "A practical buying guide for Catholic school uniforms in California: how to read the dress code, what to buy first, and what to look for in polos, bottoms, layers, shoes and P.E. kits.";

export const metadata = pageMetadata({
  title: `${TITLE} | CaliforniaCatholicSchools.org`,
  description:
    "Catholic school uniforms buying guide: read the dress code, match approved colors and logos, and choose polos, bottoms, layers, shoes and P.E. clothes that last the school year.",
  path: PATH,
});

const FAQ = [
  {
    q: "Do all Catholic schools in California require uniforms?",
    a: "Most parish elementary schools and many Catholic high schools do. A few campuses use a dress code instead of a full uniform. Ask the school office for the current uniform list before you buy anything.",
  },
  {
    q: "Can I buy Catholic school uniforms on Amazon?",
    a: "Often yes for everyday pieces such as polos, pants, socks and P.E. clothes, as long as the color, fabric and logo rules match the school list. Some schools require a specific vendor, plaid or embroidered logo. Follow the school list first.",
  },
  {
    q: "How many uniform sets does a student need?",
    a: "Plan for enough tops and bottoms to cover the school week plus laundry day, and add a spare for spills or growth. Many families start with three to five polos and two or three bottoms, then adjust after the first month.",
  },
  {
    q: "What if my child is between sizes?",
    a: "Use the brand size chart and the school hem or length rules. Size up when the chart and the dress code both allow it, especially for pants and jumpers that need to last a growth spurt. Keep receipts until the first week of wear.",
  },
];

export default function UniformsGuidePage() {
  return (
    <GuideArticle
      path={PATH}
      title={TITLE}
      description="Most California Catholic schools send a uniform list with the acceptance packet. This guide shows how to read that list, what to buy first, and how to choose clothes that meet the dress code and survive a full school year."
      faq={FAQ}
      faqHeading="Catholic school uniforms FAQ"
    >
      <p>
        A uniform list looks short until you add P.E. clothes, Mass-day extras, a winter layer and shoes that meet the playground rules. Families
        searching for a campus on this directory often get the dress code only after a tour or an acceptance letter. Use this page with the school
        list in hand. Start with <Link href="/guides/how-to-choose-a-catholic-school">how to choose a Catholic school</Link> if you are still comparing
        campuses, then come back here when a school such as{" "}
        <Link href="/listings/st-cecilia-catholic-elementary-school-los-angeles">St Cecilia Catholic Elementary School</Link> in Los Angeles, or a high
        school such as <Link href="/listings/jesuit-high-school-carmichael">Jesuit High School</Link> in Carmichael, sends its clothing rules.
      </p>

      <h2>Read the dress code before you shop</h2>
      <p>
        Catholic school uniforms are a dress code with a shopping list attached. The list usually names colors, approved garments, logo rules, shoe
        types and what is banned. Buy from that list. A navy polo from a big-box store can fail inspection if the school requires a specific collar,
        a logo, or a vendor plaid. A plaid jumper from the wrong mill can be close enough for a photo and still be out of code on the first day.
      </p>
      <p>
        Ask the office four questions before you spend money: which items must come from the named supplier, which items may be bought anywhere if
        they match the color and style, whether used uniforms are allowed, and whether P.E. and Mass-day clothes differ from the daily uniform. Write
        the answers on the list. If you are touring several campuses in <Link href="/cities/los-angeles">Los Angeles</Link>,{" "}
        <Link href="/cities/san-francisco">San Francisco</Link> or <Link href="/cities/san-diego">San Diego</Link>, keep a separate list for each
        school. Colors that look similar in a parking lot can be different shades in a classroom.
      </p>
      <h3>What a typical list includes</h3>
      <ul>
        <li>Daily tops: polo shirts, oxford shirts or blouses in one or two colors.</li>
        <li>Daily bottoms: pants, shorts, skirts, skorts, jumpers or kilts, often with a required length.</li>
        <li>Layers: cardigans, sweaters, vests or fleece in school colors.</li>
        <li>Shoes and socks: closed-toe shoes, often with limits on lights, wheels or high tops.</li>
        <li>P.E. kit: school T-shirt or sweatshirt, shorts or sweatpants, and athletic shoes.</li>
        <li>Optional or seasonal items: tights, belts, hair accessories, rain jackets and spirit wear.</li>
      </ul>

      <h2>What to buy first</h2>
      <p>
        Buy the items that must match exactly before you buy extras. If the school requires a logo polo or a specific plaid, order those first and
        confirm the ship date. Everyday socks, belts and plain undershirts can wait. Shoes should be bought early enough for a break-in week, because
        a stiff new pair on the first Monday is a common first-week problem.
      </p>
      <p>
        Try clothes on with the underlayers the child will actually wear. A jumper that fits over a summer T-shirt may bind over a winter oxford. Pants
        that look fine standing still may be short once the child sits on the floor for calendar time. For high school, check whether the campus uses
        a belt, a tucked shirt, or a specific outer layer on chapel days. High schools such as{" "}
        <Link href="/listings/flintridge-sacred-heart-academy-la-canada-flintridge">Flintridge Sacred Heart Academy</Link> and{" "}
        <Link href="/listings/mater-dei-catholic-high-school-chula-vista">Mater Dei Catholic High School</Link> publish their own rules, so do not
        assume an elementary uniform from a parish school will transfer.
      </p>

      <h2>Polo shirts and blouses</h2>
      <p>
        The daily top is the piece that wears out first. Look for a knit that holds its collar after washing, a color that matches the school swatch,
        and a size that covers the waistband when the child reaches up. Pique knits are common because they keep their shape. Interlock knits feel
        softer and can pill faster. If the school allows either short or long sleeves, buy both: California mornings can be cool even when the
        afternoon is warm, and a long-sleeve polo is often easier than adding a sweater that the dress code treats as optional.
      </p>
      <p>
        Check logo rules. Some schools allow a plain polo in the school color. Others require an embroidered crest. If a logo is required, confirm
        whether you may add it yourself or must buy the shirt from the vendor. Wash one shirt before you buy a week of them, so you can see shrinkage
        and colorfastness. Brands families often see in school-uniform searches include French Toast, Nautica, Lands End and Classroom Uniforms. Match
        the garment to the school list rather than to a brand name.
      </p>
      <ProductCard
        title="School uniform polo shirts"
        lookFor="Look for the school color, a collar that stays flat, reinforced buttons or a placket that survives the dryer, and a size chart that includes husky or plus sizes if your child needs them. Confirm whether a logo is required."
        query="catholic school uniform polo shirt"
      />

      <h2>Pants, shorts, skirts and jumpers</h2>
      <p>
        Bottoms have to meet length rules and survive recess. For pants, look for a waist that stays up without a tight belt, pockets that are allowed,
        and a fabric that does not shine after a few washes. Flat-front pants are common. Cargo pockets are often banned. Shorts usually have an
        inseam minimum. Skirts, skorts and jumpers usually have a length rule measured from the knee or from the floor while the child is kneeling.
        Buy the length the school names, even if a shorter style is easier to find.
      </p>
      <p>
        Plaid is where families lose the most money. A school plaid is a specific pattern, not any green-and-blue check. If the list names a vendor
        plaid, buy that plaid. If the list allows a solid navy or khaki bottom instead, that is usually the simpler path for everyday wear. Adjustable
        waists help younger students. Older students often prefer a regular waist with a belt if the dress code requires a tucked shirt.
      </p>
      <ProductCard
        title="School uniform pants and shorts"
        lookFor="Match the school color, check for a reinforced knee or seat if the child is hard on clothes, and confirm pocket style. Size with the shoes and socks the child will wear to school."
        query="school uniform pants kids"
      />
      <ProductCard
        title="School uniform skirts, skorts and jumpers"
        lookFor="Check the length rule first. Look for built-in shorts on skorts, adjustable waists for growing students, and a plaid that matches the school vendor if plaid is required."
        query="girls school uniform jumper skirt skort"
      />

      <h2>Sweaters, layers and outerwear</h2>
      <p>
        Layers are where California campuses differ. A coastal school in San Francisco may want a sweater most of the year. An inland school in
        Sacramento or Riverside may need a light layer in the morning and nothing by lunch. Read whether the sweater must be the school color, whether
        hoods are allowed in class, and whether a rain jacket can be any color on the playground. A cardigan that matches the uniform is usually more
        useful than a fashion hoodie that has to come off at the classroom door.
      </p>
      <p>
        Check fiber content if the child has sensitive skin. Cotton blends breathe. Acrylic sweaters can pill. Fleece is warm and often limited to
        outdoor wear. If the school sells a logo fleece, compare it with a plain school-color layer only if the dress code allows plain layers.
      </p>
      <ProductCard
        title="School uniform sweaters and cardigans"
        lookFor="Match the school color, check button or zipper quality, and confirm whether the layer must carry a logo. Buy a size that fits over the daily shirt without pulling at the shoulders."
        query="school uniform cardigan sweater kids"
      />

      <h2>Shoes, socks and belts</h2>
      <p>
        Shoe rules are safety rules as much as style rules. Most elementary campuses want closed-toe shoes with a closed heel or a secure strap, and
        many ban wheels, lights and open sandals. High schools may allow a wider range of dress shoes or athletic shoes on P.E. days. Read the rule,
        then shop for a sole that grips a wet lunch court and a fit that leaves a thumb-width of growing room. Leather or leather-like uppers wipe
        clean. Mesh athletic shoes breathe but may fail a dress-shoe rule on Mass days.
      </p>
      <p>
        Socks and tights sound minor until inspection. Some schools require a specific sock color or knee socks with jumpers. Belts, when required,
        are usually solid brown or black. Buy two pairs of the required socks at the start of the year. Lost socks are a weekly event in elementary
        grades.
      </p>
      <ProductCard
        title="School uniform shoes"
        lookFor="Start with the school shoe rule. Then look for a closed toe, a sole that will not mark the gym floor, and a closure the child can manage alone. Avoid styles the dress code bans, even if they are sold as school shoes."
        query="kids school uniform shoes black"
      />

      <h2>P.E. uniforms and spirit wear</h2>
      <p>
        Many Catholic schools use a separate P.E. kit: a school T-shirt or sweatshirt, shorts or sweatpants, and athletic shoes. Buy the kit the
        school names. A random team shirt can be out of code even if the colors are close. Check whether jewelry, including religious medals, must
        come off for P.E. Ask how often P.E. meets so you know how many kits to wash each week.
      </p>
      <p>
        Spirit wear is usually optional and sold by the school or a parent group. It is useful for free-dress days if the school allows it. It is not
        a substitute for the daily uniform unless the office says so.
      </p>
      <ProductCard
        title="Kids P.E. clothes and athletic shoes"
        lookFor="Match school colors if the P.E. kit is specified. Look for shorts with a modest inseam, sweatpants that meet the dress code, and athletic shoes with a non-marking sole if the gym requires it."
        query="kids pe uniform shorts shirt athletic shoes"
      />

      <h2>Labels, laundry and making uniforms last</h2>
      <p>
        Label every piece, including shoes and sweaters. Iron-on or stamp labels work better than marker on dark fabric. Wash inside out, skip high
        dryer heat on knits, and hang jumpers and sweaters if the care label asks for it. Keep a stain stick in the backpack for lunch spills. A
        spare polo in a zip bag has saved more than one picture day.
      </p>
      <p>
        Used uniforms are worth asking about. Many parish schools run a used-uniform sale or a parent swap. Buy used only if the garment still meets
        the current dress code. A retired plaid is a poor bargain. For growing students, hemming a slightly long pant is easier than replacing a pair
        that is already short.
      </p>
      <ProductCard
        title="Clothing labels for school uniforms"
        lookFor="Choose labels that survive the washer and dryer, work on fabric and shoes, and are easy for a child to read at pickup. Stamp or iron-on sets are simpler than sewing for most families."
        query="clothing labels for kids school uniforms"
      />

      <h2>Budget without cutting corners on the dress code</h2>
      <p>
        Uniform cost is part of the yearly school budget, along with tuition, fees and supplies. Ask whether the school has a uniform bank, a sibling
        swap, or a required vendor with a payment plan. Buy the required logo and plaid pieces first. Fill in extra polos and socks after you know
        the fit. Multipacks can help with socks and plain polos when the dress code allows them. They do not help if the school requires a vendor
        shirt.
      </p>
      <p>
        Compare the full cost of two campuses if you are still deciding. A school with a simple polo-and-khaki list may cost less to dress than a
        school with a required plaid and blazer. That difference belongs in the same notebook as tuition. Use the{" "}
        <Link href="/compare">school comparer</Link> for grades and location, then add uniform and supply notes from each office. County pages such
        as <Link href="/counties/los-angeles">Los Angeles County</Link>, <Link href="/counties/orange">Orange County</Link> and{" "}
        <Link href="/counties/san-diego">San Diego County</Link> help you see nearby campuses before you buy a wardrobe that only one school will
        accept.
      </p>

      <h2>A simple shopping order</h2>
      <ol>
        <li>Get the current uniform list and mark vendor-only items.</li>
        <li>Measure the child and check each brand size chart.</li>
        <li>Order logo, plaid or vendor pieces first.</li>
        <li>Buy everyday polos, bottoms, socks and shoes that match the list.</li>
        <li>Add layers, P.E. clothes and labels.</li>
        <li>Wash one of each item, try the full outfit, and keep receipts until the first week of school.</li>
      </ol>
      <p>
        When the uniform is sorted, use the <Link href="/guides/catholic-school-supply-list">Catholic school supply list</Link> for backpacks,
        notebooks and lunch gear, and the <Link href="/guides/catholic-school-admissions-prep">Catholic school admissions prep</Link> guide if a high
        school placement test is still ahead. Search campuses on the <Link href="/">home page</Link> or open{" "}
        <Link href="/listings">all listings</Link> when you need the school office contact again.
      </p>
      <p className="source-note">
        Dress codes differ by campus and can change each year. Confirm colors, logos, vendors and shoe rules with the school before you buy. Product
        links open Amazon search results so you can compare current options. We do not list prices, ratings or ASINs that we have not verified on
        the product page.
      </p>
    </GuideArticle>
  );
}
