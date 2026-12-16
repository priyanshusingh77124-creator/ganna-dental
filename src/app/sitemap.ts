import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://ganna-dental.vercel.app" }, { url: "https://ganna-dental.vercel.app/desk" }];
}
