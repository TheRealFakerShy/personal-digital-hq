import type { MetadataRoute } from "next";
import { routes } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://ronaldoli.com";
  return ["", ...routes].flatMap((route) => ["", "/zh"].map((locale) => {
    const path = route ? `${locale}/${route}` : locale || "/";
    return { url: `${base}${path}`, changeFrequency: route === "now" ? "weekly" as const : "monthly" as const, priority: route ? 0.7 : 1 };
  }));
}
