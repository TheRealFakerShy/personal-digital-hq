"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { portraitFromHash } from "@/lib/portrait";
const subscribe = (notify: () => void) => { window.addEventListener("hashchange", notify); return () => window.removeEventListener("hashchange", notify); };
const snapshot = () => { const hash = window.location.hash; return hash === `#portrait-${portraitFromHash(hash)}` || hash === "#portrait" ? hash : ""; };
export function PortraitLanguageLink({ href, zh }: { href: string; zh: boolean }) {
  const hash = useSyncExternalStore(subscribe, snapshot, () => "");
  return <Link className="language-link" href={href + hash} lang={zh ? "en" : "zh-CN"} hrefLang={zh ? "en" : "zh-CN"}>{zh ? "English" : "简体中文"}<span aria-hidden="true">↗</span></Link>;
}
