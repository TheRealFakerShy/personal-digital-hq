import type { MetadataRoute } from "next";
import { routes, siteUrl } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...routes].flatMap((route) => ["", "/zh"].map((locale) => {
    const path = route ? `${locale}/${route}` : locale || "/";
    return { url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: route ? 0.7 : 1 };
  }));
}
