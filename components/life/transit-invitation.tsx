import Link from "next/link";
import type { Locale } from "@/lib/site";
import { transitPath } from "@/lib/transit-network";

export function TransitInvitation({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className="city-invitation" aria-labelledby="transit-invitation-title">
    <div>
      <h2 id="transit-invitation-title">{zh ? "轨道换乘实验室" : "Transit Transfer Lab"}</h2>
      <p>{zh ? "错过一班车，会晚到多久？在两张虚构线网里换乘、绕行，逐分钟找出还能准时到站的路线。"
        : "How much will one missed train cost you? Try transfers and detours across two fictional rail networks, then find the last minute you can leave."}</p>
      <Link className="journal-cta" href={(zh ? "/zh" : "") + transitPath}>{zh ? "打开换乘实验室" : "Open Transit Transfer Lab"}</Link>
    </div>
  </section>;
}
