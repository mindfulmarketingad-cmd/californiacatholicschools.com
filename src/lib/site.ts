export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://californiacatholicschools.com").replace(/\/$/, "");
export const SITE_NAME = "California Catholic Schools";
export const SITE_SHORT = "CaliforniaCatholicSchools.com";
export const REVALIDATE_SECONDS = 86400;
export const STORE_URL = "https://www.amazon.com/s?k=catholic+school+supplies&tag=mindfulmar026-20";
export const LISTICLE_MIN = 3;

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
