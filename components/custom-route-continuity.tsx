"use client";

import { lazy, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/site";

const RouteNavigation = lazy(() => import("./custom-route-navigation"));

export function CustomRouteContinuity({ locale }: { locale: Locale }) {
  const params = useSearchParams();
  const path = usePathname();
  const route = params.get("customRoute");
  const index = params.get("routeStop");
  if (!route || route.length > 1024 || index === null || !/^[0-7]$/.test(index)) return null;
  return <Suspense fallback={null}><RouteNavigation locale={locale} route={route} index={Number(index)} path={path} /></Suspense>;
}
