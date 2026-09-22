import type { Locale } from "@/lib/site";

export function SiteFooter({ locale }: { locale: Locale }) {
  return <footer className="site-footer"><p><span>LJL</span> · Ronaldo Li / Jinglin Li / 李京霖 · TheFakerShy</p><p>{locale === "en" ? "A resilient, static-first personal home." : "一座可靠、静态优先的个人主页。"}</p></footer>;
}
