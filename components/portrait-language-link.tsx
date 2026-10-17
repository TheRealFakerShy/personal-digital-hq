"use client";

import {LanguageLink} from "@/components/language-preference";
import { useSyncExternalStore } from "react";
import { portraitFromHash } from "@/lib/portrait";
const subscribe = (notify: () => void) => { window.addEventListener("hashchange", notify); return () => window.removeEventListener("hashchange", notify); };
const snapshot = () => { const hash = window.location.hash; return hash === `#portrait-${portraitFromHash(hash)}` || hash === "#portrait" ? hash : ""; };
export function PortraitLanguageLink({ href, zh }: { href: string; zh: boolean }) {
  const hash = useSyncExternalStore(subscribe, snapshot, () => "");
  return <LanguageLink href={href + hash} zh={zh} />;
}
