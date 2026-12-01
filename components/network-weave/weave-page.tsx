import Link from "next/link";
import type { Locale } from "@/lib/site";
import { analyseWeave, weaveCases, weaveDescription, weavePath, weaveTitle } from "@/lib/network-weave";
import { WeaveConsole } from "./weave-console";
import styles from "./weave.module.css";
export function WeaveEntry({ locale }: {
    locale: Locale;
}) {
    const zh = locale === "zh";
    return <section id="network-weave-feature" className={styles.entry}>
    <div><h2>{weaveTitle[locale]}</h2><p>{weaveDescription[locale]}</p></div>
    <Link href={(zh ? "/zh" : "") + weavePath}>{zh ? "打开网络，试一次断链" : "Open a network and cut a link"} ↗</Link>
  </section>;
}
export function WeavePage({ locale }: {
    locale: Locale;
}) {
    const zh = locale === "zh", prefix = zh ? "/zh" : "";
    return <article className={styles.page}>
    <header className={styles.hero}><Link href={prefix + "/explore"}>{zh ? "← 探索" : "← Explore"}</Link><h1>{weaveTitle[locale]}</h1><p>{weaveDescription[locale]}</p><a href="#weave-console">{zh ? "开始改一张网" : "Start with a network"} ↘</a></header>
    <WeaveConsole locale={locale}/>
    <section className={styles.cases} id="weave-cases" aria-labelledby="weave-cases-title">
      <h2 id="weave-cases-title">{zh ? "六张网，六种追问" : "Six networks, six questions"}</h2>
      <p>{zh ? "以下均为原创模拟情境。先猜结果，再到上方调节链路验证。" : "These are original simulated scenarios. Predict a result, then change links above to test it."}</p>
      <div className={styles.caseGrid}>{weaveCases.map((puzzle, index) => {
            const result = analyseWeave(puzzle, { scenario: index, closed: [], upgraded: [] });
            return <article key={puzzle.id}><h3>{puzzle.title[locale]}</h3><p>{puzzle.brief[locale]}</p><p>{puzzle.question[locale]}</p>
        <details><summary>{zh ? "查看初始网络" : "Inspect the initial network"}</summary><p>{zh ? `最大吞吐量 ${result.maximum}，最快延迟 ${result.delay}。` : `Maximum throughput ${result.maximum}, shortest delay ${result.delay}.`}</p><ol>{puzzle.links.map((edge, i) => <li key={i}>{puzzle.nodes[edge.from][locale]} → {puzzle.nodes[edge.to][locale]} · {zh ? "容量" : "capacity"} {edge.capacity} · {zh ? "延迟" : "delay"} {edge.delay}</li>)}</ol></details>
        <a href={prefix + weavePath + "?net=1." + index + ".x.x#weave-console"}>{zh ? "试这张网" : "Try this network"} ↗</a></article>;
        })}</div>
    </section>
    <section className={styles.reading}><h2>{zh ? "多一条路以后" : "After adding another route"}</h2>
      <p>{zh ? "最短路线回答的是一次传输可以多快抵达。最大流回答的是同时利用多条路径时，整个网络可以稳定承接多少。两张网可以有一样的最快路线，却有完全不同的承载能力。" : "A shortest route tells you how quickly one transfer can arrive. Maximum flow tells you how much the network can carry when several routes work together. Two networks can share the same fastest route and have very different throughput."}</p>
      <p>{zh ? "在「临近关站的换乘」里，前段通道很宽，终点附近却收得很紧。连续升级入口，很可能看不到总量上升。试着先找把起点和终点分开的最小割，再决定把容量加在哪里。" : "In the interchange scenario, wide upstream corridors converge on narrow exits. Repeatedly upgrading entrances may leave total flow unchanged. Locate a minimum cut separating the source and destination before deciding where to add capacity."}</p>
      <p>{zh ? "在「通宵渲染」里，快路径和大容量路径各有作用。保留近路，把新增容量放到另一侧，就能看到延迟和吞吐量各自变化的条件。把当前配置设成 A，再关闭一段出口，对照绕路之后还能承接多少。" : "In the overnight-render scenario, the quick route and the high-capacity route serve different purposes. Keep the shortcut and expand the other branch to see how delay and throughput respond separately. Pin a configuration as A, close an exit, then compare how much its detour can carry."}</p>
      <div className={styles.actions}><Link href={prefix + "/explore/resilience"}>{zh ? "继续做故障演练" : "Continue with disruption drills"} ↗</Link><Link href={prefix + "/explore/shift-grid"}>{zh ? "把链路换成工位，试排程" : "Turn stations into a schedule"} ↗</Link><a href="/api/network-weave.json" download>{zh ? "下载六组网络 JSON" : "Download six networks as JSON"}</a></div>
    </section>
  </article>;
}
