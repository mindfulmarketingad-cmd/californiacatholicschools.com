export const AMAZON_TAG = "mindfulmar026-20";
export const AFFILIATE_REL = "sponsored nofollow noopener";
export const AFFILIATE_DISCLOSURE =
  "As an Amazon Associate we earn from qualifying purchases. Some links are affiliate links.";

export function amazonSearchUrl(query: string): string {
  return `https://www.amazon.com/s?k=${encodeURIComponent(query)}&tag=${AMAZON_TAG}`;
}
