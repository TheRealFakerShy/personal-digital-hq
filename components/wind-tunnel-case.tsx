import Link from "next/link";
import { DecisionWindTunnel } from "@/components/decision-wind-tunnel";
import { windTunnelDescription, windTunnelTitle } from "@/lib/decision-wind-tunnel";
import type { Locale } from "@/lib/site";
import styles from "./decision-wind-tunnel.module.css";

export function WindTunnelCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article className={styles.page}>
    <header className={styles.hero} data-motion-scene="hero">
      <div>
        <Link href={prefix + "/explore"}>{zh ? "探索" : "Explore"}</Link>
        <h1>{windTunnelTitle[locale]}</h1>
        <p>{windTunnelDescription[locale]}</p>
      </div>
      <a href="#wind-desk" data-surface-motion="true">{zh ? "打开风洞" : "Enter the wind tunnel"}</a>
    </header>
    <DecisionWindTunnel locale={locale} />
    <section className={styles.method} aria-labelledby="wind-method-title">
      <h2 id="wind-method-title">{zh ? "读懂这张图" : "Read the map"}</h2>
      <dl>
        <div><dt>{zh ? "三条轴" : "Three directions"}</dt><dd>{zh ? "三项权重合计 100%。靠近一个角，就提高那个角代表的优先级。每种底色对应一个领先方案，颜色越深，前两名越接近。" : "The three weights total 100%. Moving towards a corner gives that criterion more weight. The colour identifies the leading option, and darker areas have a narrower lead."}</dd></div>
        <div><dt>{zh ? "加权得分" : "Weighted score"}</dt><dd>{zh ? "每项评分乘以它的权重，再把三项相加。比较的是这组偏好下的结果，改评分和改权重会产生不同的影响。" : "Multiply each rating by its priority weight and add the three results. Editing an option changes its performance, while shifting the weights changes what matters to the decision."}</dd></div>
        <div><dt>{zh ? "被支配的方案" : "Dominated options"}</dt><dd>{zh ? "如果另一个方案每一项都不差，且至少有一项更好，原方案便被支配。它仍可能在零权重的边界上并列。" : "An option is dominated when another matches or beats it on every criterion and beats it on at least one. It can still tie on an edge where the relevant weights are zero."}</dd></div>
      </dl>
      <a href="/api/decision-wind-tunnel.json">{zh ? "下载六组案例数据（JSON）" : "Download the six studies (JSON)"}</a>
    </section>
  </article>;
}
