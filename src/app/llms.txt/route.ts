import { getCities, getSchools } from "@/lib/data";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export const revalidate = 86400;

export function GET() {
  const cities = getCities().slice(0, 40);
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> An independent directory of Catholic schools in California. ${getSchools().length} schools listed. Search by city, ZIP, grade level or name, and compare schools side by side.`,
    "",
    "## Main pages",
    `- [Search](${absoluteUrl("/search")}): search schools by name, city, ZIP or grade level`,
    `- [Cities](${absoluteUrl("/cities")}): Catholic schools by California city`,
    `- [Listings](${absoluteUrl("/listings")}): every school listing`,
    `- [Compare](${absoluteUrl("/compare")}): compare up to three schools`,
    `- [How to choose a Catholic school](${absoluteUrl("/guides/how-to-choose-a-catholic-school")}): parent guide`,
    `- [Partnerships](${absoluteUrl("/partnerships")}): free listing claims, featured placement and advertising`,
    "",
    "## Data sources",
    "- School details and ratings: Google Maps listings",
    "- Grades and enrollment: U.S. Department of Education, NCES Private School Survey 2023-24",
    "",
    ...(cities.length ? ["## Cities", ...cities.map((c) => `- [Catholic schools in ${c.name}](${absoluteUrl(`/cities/${c.slug}`)}): ${c.count} schools`)] : []),
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
