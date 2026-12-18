import type { MetadataRoute } from "next";
import { getCities, getMeta, getSchools } from "@/lib/data";
import { absoluteUrl, LISTICLE_MIN } from "@/lib/site";

export const revalidate = 86400;

export default function sitemap(): MetadataRoute.Sitemap {
  const meta = getMeta();
  const updated = meta.importedAt ? new Date(meta.importedAt) : new Date();
  const fixed = ["/", "/cities", "/listings", "/partnerships", "/compare", "/guides/how-to-choose-a-catholic-school", "/about"].map((path) => ({ url: absoluteUrl(path), lastModified: updated }));
  const cities = getCities()
    .filter((c) => c.count >= LISTICLE_MIN)
    .map((c) => ({ url: absoluteUrl(`/cities/${c.slug}`), lastModified: updated }));
  const schools = getSchools().map((s) => ({ url: absoluteUrl(`/listings/${s.slug}`), lastModified: updated }));
  return [...fixed, ...cities, ...schools];
}
