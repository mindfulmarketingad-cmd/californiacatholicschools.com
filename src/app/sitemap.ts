import type { MetadataRoute } from "next";
import { getCities, getCounties, isCountyIndexable, getMeta, getSchools, isListingIndexable } from "@/lib/data";
import { absoluteUrl, LISTICLE_MIN } from "@/lib/site";

export const revalidate = 86400;

export default function sitemap(): MetadataRoute.Sitemap {
  const meta = getMeta();
  const updated = meta.importedAt ? new Date(meta.importedAt) : new Date();
  const fixed = ["/", "/cities", "/counties", "/listings", "/partnerships", "/contact", "/privacy", "/terms", "/about", "/guides", "/guides/how-to-choose-a-catholic-school", "/guides/catholic-school-uniforms", "/guides/catholic-school-supply-list", "/guides/catholic-school-admissions-prep", "/affiliate-disclosure"].map((path) => ({ url: absoluteUrl(path), lastModified: path.startsWith("/guides") || path === "/affiliate-disclosure" ? new Date("2026-12-30") : updated }));
  const cities = getCities()
    .filter((c) => c.count >= LISTICLE_MIN)
    .map((c) => ({ url: absoluteUrl(`/cities/${c.slug}`), lastModified: updated }));
  const counties = getCounties()
    
    .filter((c) => isCountyIndexable(c, LISTICLE_MIN))
    .map((c) => ({ url: absoluteUrl(`/counties/${c.slug}`), lastModified: updated }));
  const schools = getSchools().filter((s) => isListingIndexable(s.slug)).map((s) => ({ url: absoluteUrl(`/listings/${s.slug}`), lastModified: updated }));
  return [...fixed, ...counties, ...cities, ...schools];
}
