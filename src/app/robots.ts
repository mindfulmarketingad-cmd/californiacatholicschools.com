import type { MetadataRoute } from "next";
import { absoluteUrl, SITE_LIVE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!SITE_LIVE) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }], sitemap: absoluteUrl("/sitemap.xml") };
}
