import { articleSharing } from "@/lib/article-sharing";
import type { Metadata } from "next";
import { KopiCaseStudy } from "@/components/work/kopi-case-study";
import { kopiCaseContent } from "@/lib/kopi-case-content";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = { ...articleSharing("work", "en"),
  ...kopiCaseContent.en.metadata,
  alternates: { canonical: "/work/kopi-and-co", languages: { en: "/work/kopi-and-co", "zh-CN": "/zh/work/kopi-and-co" } },
};

export default function KopiCasePage() {
  return <SiteShell locale="en" route="work" alternateHref="/zh/work/kopi-and-co"><KopiCaseStudy content={kopiCaseContent.en} /></SiteShell>;
}

