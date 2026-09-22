import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
export default function NotFound() { return <SiteShell locale="en"><section className="page-intro"><p className="eyebrow">404</p><h1>Signal not found.</h1><p className="lede">This route is not part of the current transmission.</p><Link className="inline-link" href="/">Return home</Link></section></SiteShell>; }
