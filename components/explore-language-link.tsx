"use client";

import {LanguageLink} from "@/components/language-preference";
import { useSyncExternalStore } from "react";
import { conceptHashSnapshot, subscribeConceptHash } from "@/lib/concept-location";

export function ExploreLanguageLink({ href, zh }: { href: string; zh: boolean }) {
  const hash = useSyncExternalStore(subscribeConceptHash, conceptHashSnapshot, () => "");
  return <LanguageLink href={href + hash} zh={zh} />;
}
