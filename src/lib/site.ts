// The site's real domain. Change it here (or set NEXT_PUBLIC_SITE_URL) and every
// canonical URL, the sitemap, robots.txt, llms.txt and schema follow.
export const SITE_DOMAIN = "californiacatholicschools.org";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || `https://${SITE_DOMAIN}`).replace(/\/$/, "");
// Search engines are on (launched Dec 18, 2026 on californiacatholicschools.org).
// To hide the site from search engines again, set NEXT_PUBLIC_SITE_LIVE=false in Vercel and redeploy.
export const SITE_LIVE = process.env.NEXT_PUBLIC_SITE_LIVE !== "false";
export const SITE_NAME = "California Catholic Schools";
export const SITE_SHORT = "CaliforniaCatholicSchools.org";
export const REVALIDATE_SECONDS = 86400;
export const STORE_URL = "https://www.amazon.com/s?k=catholic+school+supplies&tag=mindfulmar026-20";
export const LISTICLE_MIN = 3;

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
