import { getCities, getCounties, isCountyIndexable, getSchools } from "@/lib/data";
import { absoluteUrl, LISTICLE_MIN, SITE_NAME } from "@/lib/site";

export const revalidate = 86400;

export function GET() {
  const cities = getCities().filter((c) => c.count >= LISTICLE_MIN).slice(0, 40);
  const counties = getCounties().filter((c) => isCountyIndexable(c, LISTICLE_MIN));
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> An independent directory of Catholic schools in California. ${getSchools().length} schools listed. Search by city, ZIP, grade level or name, and compare schools side by side.`,
    "",
    "## Main pages",
    `- [Search](${absoluteUrl("/search")}): search schools by name, city, ZIP or grade level`,
    `- [Cities](${absoluteUrl("/cities")}): Catholic schools by California city`,
    `- [Counties](${absoluteUrl("/counties")}): Catholic schools by county and diocese`,
    `- [Listings](${absoluteUrl("/listings")}): every school listing`,
    `- [Compare](${absoluteUrl("/compare")}): compare up to three schools`,
    `- [Guides](${absoluteUrl("/guides")}): parent guides for choosing a school, uniforms, supplies and admissions`,
    `- [How to choose a Catholic school](${absoluteUrl("/guides/how-to-choose-a-catholic-school")}): parent guide`,
    `- [Catholic school uniforms](${absoluteUrl("/guides/catholic-school-uniforms")}): uniform buying guide`,
    `- [Catholic school supply list](${absoluteUrl("/guides/catholic-school-supply-list")}): school supply buying guide`,
    `- [Catholic school admissions prep](${absoluteUrl("/guides/catholic-school-admissions-prep")}): admissions and placement-test prep`,
    `- [Affiliate disclosure](${absoluteUrl("/affiliate-disclosure")}): Amazon Associates disclosure`,
    `- [Partnerships](${absoluteUrl("/partnerships")}): verified school listings and website care for Catholic schools`,
    `- [Contact](${absoluteUrl("/contact")}): listing corrections, verification and general questions`,
    "",
    "## Data sources",
    "- School details and ratings: Google Maps listings",
    "- Grades and enrollment: U.S. Department of Education, NCES Private School Survey 2023-24",
    "",
    ...(counties.length ? ["## Counties", ...counties.map((c) => `- [Catholic schools in ${c.name} County](${absoluteUrl(`/counties/${c.slug}`)}): ${c.count} schools${c.diocese ? `, ${c.diocese}` : ""}`), ""] : []),
    ...(cities.length ? ["## Cities", ...cities.map((c) => `- [Catholic schools in ${c.name}](${absoluteUrl(`/cities/${c.slug}`)}): ${c.count} schools`)] : []),
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
