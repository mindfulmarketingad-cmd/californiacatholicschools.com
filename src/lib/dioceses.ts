/** Which Catholic diocese covers each California county (from each diocese's published territory). */
export const DIOCESES: { name: string; counties: string[] }[] = [
  { name: "Archdiocese of Los Angeles", counties: ["Los Angeles", "Ventura", "Santa Barbara"] },
  { name: "Archdiocese of San Francisco", counties: ["San Francisco", "San Mateo", "Marin"] },
  { name: "Diocese of Fresno", counties: ["Fresno", "Inyo", "Kern", "Kings", "Madera", "Mariposa", "Merced", "Tulare"] },
  { name: "Diocese of Monterey", counties: ["Monterey", "San Benito", "San Luis Obispo", "Santa Cruz"] },
  { name: "Diocese of Oakland", counties: ["Alameda", "Contra Costa"] },
  { name: "Diocese of Orange", counties: ["Orange"] },
  {
    name: "Diocese of Sacramento",
    counties: ["Sacramento", "Placer", "El Dorado", "Yolo", "Solano", "Amador", "Butte", "Colusa", "Glenn", "Lassen", "Modoc", "Nevada", "Plumas", "Shasta", "Sierra", "Siskiyou", "Sutter", "Tehama", "Trinity", "Yuba"],
  },
  { name: "Diocese of San Bernardino", counties: ["San Bernardino", "Riverside"] },
  { name: "Diocese of San Diego", counties: ["San Diego", "Imperial"] },
  { name: "Diocese of San Jose", counties: ["Santa Clara"] },
  { name: "Diocese of Santa Rosa", counties: ["Sonoma", "Napa", "Mendocino", "Lake", "Humboldt", "Del Norte"] },
  { name: "Diocese of Stockton", counties: ["San Joaquin", "Stanislaus", "Calaveras", "Tuolumne", "Alpine", "Mono"] },
];

const BY_COUNTY = new Map(DIOCESES.flatMap((d) => d.counties.map((c) => [c, d.name] as const)));

export function dioceseFor(county: string): string {
  return BY_COUNTY.get(county) || "";
}
