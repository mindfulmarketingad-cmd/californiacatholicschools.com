import type { Metadata } from "next";
import { absoluteUrl, SITE_LIVE, SITE_NAME, SITE_URL } from "./site";

export function pageMetadata(input: { title: string; description: string; path: string; noindex?: boolean; image?: string }): Metadata {
  const url = absoluteUrl(input.path);
  const image = input.image || absoluteUrl("/og.png");
  return {
    title: { absolute: input.title },
    description: input.description,
    alternates: { canonical: url },
    robots: !SITE_LIVE ? { index: false, follow: false } : input.noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: { title: input.title, description: input.description, url, siteName: SITE_NAME, type: "website", locale: "en_US", images: [{ url: image }] },
    twitter: { card: "summary_large_image", title: input.title, description: input.description, images: [image] },
  };
}

export function itemList(name: string, schools: { name: string; slug: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: schools.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: absoluteUrl(`/listings/${s.slug}`) })),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/search?q={search_term_string}`, "query-input": "required name=search_term_string" },
  };
}

export function organizationJsonLd() {
  return { "@context": "https://schema.org", "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: absoluteUrl("/icon.svg") };
}
