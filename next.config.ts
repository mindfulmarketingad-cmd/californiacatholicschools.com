import type { NextConfig } from "next";
import { SITE_LIVE } from "./src/lib/site";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/**": ["./data/**/*.json"],
  },
  async redirects() {
    return [{ source: "/verify", destination: "/partnerships", permanent: false }];
  },
  async headers() {
    // Until the real domain is live, tell search engines not to index any URL.
    if (SITE_LIVE) return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
