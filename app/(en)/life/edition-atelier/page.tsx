import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { EditionAtelierCase } from "@/components/exhibition/edition-atelier-case";
export const metadata: Metadata = { title: "Edition Atelier — Art, Type and a Little Space", description: "Compose posters, square cards and landscape covers from the creative notebook. Edit framing, colours and type, compare designs, export PNG and reload editable recipes.", alternates: { canonical: "/life/edition-atelier", languages: { en: "/life/edition-atelier", "zh-CN": "/zh/life/edition-atelier" } } };
export default function Page() { return <SiteShell locale="en" route="life" alternateHref="/zh/life/edition-atelier"><EditionAtelierCase locale="en"/></SiteShell>; }
