"use client";

import { useSyncExternalStore } from "react";
import { LanguageLink } from "@/components/language-preference";
import { parallelChangeEvent, parallelHash, readParallelHash } from "@/lib/parallel-stories";

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  window.addEventListener(parallelChangeEvent, callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener(parallelChangeEvent, callback);
  };
}
function selectedFrame() {
  const pair = readParallelHash(location.hash);
  return pair ? parallelHash(pair) : "";
}
export function ParallelLanguageLink({ href, zh }: { href: string; zh: boolean }) {
  const hash = useSyncExternalStore(subscribe, selectedFrame, () => "");
  return <LanguageLink href={href + hash} zh={zh} />;
}
