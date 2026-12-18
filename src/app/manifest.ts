import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "California Catholic Schools",
    short_name: "CA Catholic Schools",
    description: "Find and compare Catholic schools across California.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2b90ff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
