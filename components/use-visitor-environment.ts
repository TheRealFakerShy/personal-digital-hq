"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ensureEnvironment, environmentSnapshot, environmentServerSnapshot, subscribeEnvironment } from "@/lib/visitor-environment";

export function useVisitorEnvironment() {
  const environment = useSyncExternalStore(subscribeEnvironment, environmentSnapshot, environmentServerSnapshot);
  useEffect(() => { void ensureEnvironment(); }, []);
  return environment;
}
