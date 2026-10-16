"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { conceptHashSnapshot, subscribeConceptHash } from "@/lib/concept-location";

export function ExploreLanguageLink({ href, zh }: { href: string; zh: boolean }) {
  const hash = useSyncExternalStore(subscribeConceptHash, conceptHashSnapshot, () => "");
  return <Link className="language-link" href={href + hash} lang={zh ? "en" : "zh-CN"} hrefLang={zh ? "en" : "zh-CN"}>{zh ? "English" : "简体中文"}<span aria-hidden="true">↗</span></Link>;
}
