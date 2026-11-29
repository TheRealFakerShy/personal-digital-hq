import { ResilienceChapterLink } from "@/components/resilience/resilience-feature";
import Link from "next/link";
import { qualifyingScenarios, qualifyingSearch } from "@/lib/qualifying-desk";
import type { Locale } from "@/lib/site";
import { QualifyingDesk } from "./qualifying-desk";
import s from "./qualifying-desk.module.css";

const studies: Record<string, { en: string; zh: string }> = {
  harbour: {
    en: "Run the balanced out-lap at 1:04, then at 1:06. The second release starts its flying lap right as No. 62 does. Compare the grip you gained against the traffic you picked up.",
    zh: "用均衡暖胎，在 1:04 和 1:06 各出站一次。第二次会和 62 号车同一秒开圈。看看晚两秒换来的路面收益，能抵消多少慢车损失。",
  },
  granite: {
    en: "Keep the 0:55 release. Go from the 22-second out-lap to the 34-second one, then check which sector gives back the most time and how much margin is left at the cutoff.",
    zh: "固定在 0:55 出站，把 22 秒的出场圈换成 34 秒。看哪一段追回的时间最多，再看开圈时距截止还剩几秒。",
  },
  metro: {
    en: "Start at 1:20, then release four seconds earlier. The two attempts fall on opposite sides of No. 62 at the start line. Compare which cars you pick up over the three sectors and find an even earlier slot with clean air.",
    zh: "先用默认方案在 1:20 开圈，再把出站提前四秒。两次开圈分别落在 62 号车前后。逐段看前车号码，再往前找一档全程干净的出站时刻。",
  },
  yellow: {
    en: "Look for both valid release windows. Try a sector two that ends before 1:32, then one that starts at 1:51 or later. Compare which plan leaves more margin before the session cutoff.",
    zh: "分别找两条有效路线，让第二段在 1:32 前跑完，或等到 1:51 再进第二段。看看哪条路线在开圈截止前留得更宽裕。",
  },
  clock: {
    en: "The session stops accepting new laps at 1:23. Set a 1:01 release with the quick out-lap, then switch to balanced without moving the release. Watch the same plan cross from legal to late.",
    zh: "1:23 是开圈截止点。用抢出站在 1:01 放车，正好踩线开圈。出站时间不动，切到均衡暖胎，再看成绩能否入榜。",
  },
};

export function QualifyingCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const path = `${prefix}/formula-1/qualifying-desk`;
  return <article id="qualifying-article">
    <header className={s.hero}>
      <div className={s.heroInner}>
        <Link href={`${prefix}/formula-1`}>← {zh ? "一级方程式" : "Formula 1"}</Link>
        <h1>{zh ? "排位发车台" : "Qualifying Desk"}</h1>
        <p>{zh ? "路面还在变快，前面三辆车也在排队开圈。选好出站时刻和暖胎方式，把最快的一圈带回成绩表。" : "The track is getting faster, and three rivals are already lining up for a lap. Time your release and choose an out-lap to put your fastest time on the board."}</p>
        <nav className={s.links} aria-label={zh ? "排位发车台导航" : "Qualifying desk navigation"}>
          <a href="#qualifying-controls">{zh ? "坐上发车台" : "Take the pit wall"} ↓</a>
          <a href="#qualifying-briefings">{zh ? "五场排位挑战" : "Five qualifying challenges"} ↓</a>
        </nav>
      </div>
    </header>
    <div className={s.body}>
      <QualifyingDesk locale={locale} />
      <section className={s.briefings} aria-labelledby="qualifying-briefings">
        <h2 id="qualifying-briefings" tabIndex={-1}>{zh ? "五场排位挑战" : "Five qualifying challenges"}</h2>
        <div className={s.briefingCards}>{qualifyingScenarios.map(scenario => <article key={scenario.id}>
          <h3>{scenario.title[locale]}</h3>
          <p>{studies[scenario.id][locale]}</p>
          <a href={path + qualifyingSearch(scenario, scenario.opening) + "#qualifying-controls"}>
            {zh ? `载入${scenario.title.zh}` : `Load ${scenario.title.en}`} ↗
          </a>
        </article>)}</div>
      </section>
      <ResilienceChapterLink locale={locale} topic="formula-1"/>
      <section className={s.rules} aria-labelledby="qualifying-rules">
        <h2 id="qualifying-rules">{zh ? "读懂发车台上的时间" : "Read the timing screen"}</h2>
        <p>{zh ? "五场排位均为原创模拟。开圈时刻等于出站时刻加出场圈用时。踩线开圈依然有效。黄旗与对应计时段重叠时，该圈作废。" : "All five sessions are fictional simulations. The flying lap starts after the out-lap. Starting exactly at the cutoff is legal. A yellow flag overlapping its timed sector invalidates the lap."}</p>
        <p>{zh ? "抓地力随开圈时刻提高，暖胎收益主要出现在第一段。进每一段时，发车台重新计算和前车的间距，四秒以内会损失时间。回放里的虚线标出开圈截止，白线是你正在查看的时刻。" : "Later starts gain grip, while warmer tyres save most time in sector one. The desk measures the gap to the car ahead at each sector entry. A gap under four seconds costs time. The dashed line marks the start cutoff, and the white line marks the replay cursor."}</p>
        <div className={s.links}>
          <Link href={`${prefix}/formula-1/circuit-workshop`}>{zh ? "自己画赛道，跑一个计时圈" : "Design a circuit and drive a timed lap"} ↗</Link>
          <Link href={`${prefix}/formula-1/pit-wall`}>{zh ? "切到正赛，比较进站方案" : "Compare pit calls in the race"} ↗</Link>
        </div>
      </section>
    </div>
  </article>;
}

export function QualifyingEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={s.entry} data-race-entry="" aria-labelledby="qualifying-entry">
    <h2 id="qualifying-entry">{zh ? "排位发车台" : "Qualifying Desk"}</h2>
    <p>{zh ? "排位只剩一个出场圈。你要等路面再快一点，还是抢在慢车前面开圈？五个场景，按秒放车。" : "One out-lap left. Wait for more grip or get out ahead of traffic? Call the release in five timed scenarios."}</p>
    <Link href={`${zh ? "/zh" : ""}/formula-1/qualifying-desk`}>{zh ? "进入排位发车台" : "Open Qualifying Desk"} ↗</Link>
  </section>;
}
