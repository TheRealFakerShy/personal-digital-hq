import Link from "next/link";
import { FlowRelayLab } from "./flow-relay-lab";
import { relayApi, relayDescription, relayTitle, relayStudies } from "@/lib/flow-relay";
import type { Locale } from "@/lib/site";
import { waitingMovesNote } from "@/lib/waiting-moves-note";
import styles from "./flow-relay.module.css";

export function FlowRelayPage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article className={styles.page}>
    <header className={styles.hero}>
      <div>
        <Link href={prefix + "/explore"}>{zh ? "探索" : "Explore"}</Link>
        <h1>{relayTitle[locale]}</h1>
        <p>{relayDescription[locale]}</p>
        <a className={styles.primary} href="#relay-desk">{zh ? "开始实验" : "Start the experiment"}</a>
      </div>
      <div className={styles.heroArt} aria-hidden="true"><span/><span/><span/></div>
    </header>
    <FlowRelayLab locale={locale}/>
    <section className={styles.notes} aria-labelledby="relay-rules-title">
      <h2 id="relay-rules-title">{zh ? "这些规则怎样改变结果" : "How the rules change the run"}</h2>
      <dl>
        <div><dt>{zh ? "交接会堵回上游" : "A full buffer pushes back"}</dt><dd>{zh ? "每站一次处理一项任务。下游没有候队位置，上游即使做完也要扣住该项，无法开始下一项。时间带显示每一拍在哪站出现这种堵塞。" : "Each station works on one job at a time. When the next queue is full, the current station holds the finished job and cannot start another. The timeline shows where this happens on each tick."}</dd></div>
        <div><dt>{zh ? "放得慢，可能只是把等待挪到场外" : "A release gap can move the wait outside"}</dt><dd>{zh ? "场内任务峰值包含候队和处理中任务。放行间隔会限制入场速度，所以请同时比较场外等待总量和按时完成数。" : "Peak in the system includes both queued jobs and jobs at a desk. A release gap meters entry, so compare outside wait and on-time counts before calling a smaller in-system peak a win."}</dd></div>
        <div><dt>{zh ? "两套方案遇到同一场中断" : "Both runs face the same interruption"}</dt><dd>{zh ? "基线每站一个候队位，不设放行间隔，也不加派人手。援手让指定工位每拍处理两单位，工位暂停时停止处理和交接。任务在目标时刻结束前完成即算按时。" : "The baseline gives each station one waiting slot, no release gap and no extra help. Extra help doubles the selected desk’s work per tick. A paused desk cannot work or hand off. Finishing by the target tick counts as on time."}</dd></div>
      </dl>
      <a href={relayApi}>{zh ? "四组模拟输入（JSON）" : "Four scenario inputs (JSON)"}</a>
    </section>
    <section className={styles.notes} aria-labelledby="relay-reading-title">
      <h2 id="relay-reading-title">{zh ? "回到四个主题" : "Follow the four original threads"}</h2>
      <p>{zh ? "上面的到达、工时和中断均为原创教学情境。下面的作品提供了各自的背景和独立玩法。" : "The arrivals, workloads and interruptions above are fictional teaching scenarios. The linked work provides the context and its own experiments."}</p>
      <div className={styles.sourceGrid}>{relayStudies.map(study => <Link href={prefix + study.source.path} key={study.id}><strong>{study.source.label[locale]}</strong><span>{study.title[locale]}</span></Link>)}</div>
      <p><Link href={prefix + waitingMovesNote.href}>{zh ? "读札记《等候去了哪里？》" : "Read the field note “Where does the wait go?”"}</Link></p>
    </section>
  </article>;
}
