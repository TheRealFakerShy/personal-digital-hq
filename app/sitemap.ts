import type { MetadataRoute } from "next";
import { routes, siteUrl } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const sectionPages = ["", ...routes].flatMap((route) => ["", "/zh"].map((locale) => {
    const path = route ? `${locale}/${route}` : locale || "/";
    return { url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: route ? 0.7 : 1 };
  }));
  const caseStudies = ["/work/kopi-and-co", "/zh/work/kopi-and-co", "/gaming/windows-and-chance", "/zh/gaming/windows-and-chance"].map((path) => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: 0.8 }));
  return [...sectionPages, ...caseStudies];
}

