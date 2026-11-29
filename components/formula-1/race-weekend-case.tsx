import Link from "next/link";
import { championshipPath } from "@/lib/race-championship";
import { stewardsPath } from "@/lib/stewards-room";
import { garagePath } from "@/lib/race-garage";
import { reviewPath } from "@/lib/race-strategy-review";
import { defaultWeekend, stintLaps, weekendPath, weekendRaces, weekendSearch, type Pace, type Tyre } from "@/lib/race-weekend-sim";
import type { Locale } from "@/lib/site";
import { RaceWeekend } from "./race-weekend";
import s from "./race-weekend.module.css";

const briefs = {
  harbour: {
    en: "Start on softs and attack for three laps. Then replay with medium tyres and a balanced opening. Check whether the early track position is still worth the wear at lap six.",
    zh: "软胎起步，前三圈全力进攻。再换中性胎、用均衡节奏重跑一次。跑到第六圈时，前面抢到的位置还值不值得那份磨损？",
  },
  granite: {
    en: "Keep your first set until lap seven, when the safety car comes out. Try taking new tyres there, then undo the decision and stay out. Inspect lap eight as well as the restart.",
    zh: "把首套轮胎留到第七圈安全车出动。先试进站换胎，再撤销这一段，改成留在赛道。除了看重启，也看看第八圈结束时的排位。",
  },
  metro: {
    en: "Rain starts on lap seven. Save the decision to lap six, then compare pitting for wets with staying out for three more laps. The two choices can share the same first half of the race.",
    zh: "第七圈开始下雨。先跑到第六圈，再比较进站换雨胎与多留三圈。两次尝试可以沿用完全相同的前半程。",
  },
  yellow: {
    en: "Laps seven and eight run behind the safety car, and rain starts on lap ten. Try taking wets under the safety car, then compare waiting for rain. Look at lap nine separately to see what the early stop costs on dry track.",
    zh: "第七、八圈跟随安全车，第十圈下雨。试试安全车期间提前换雨胎，再比较等到下雨才进站。单独回放第九圈，看看提前换胎在干地上要付出多少时间。",
  },
  clock: {
    en: "Start on softs and try using the early safety car on lap four for a stop. Then go back to qualifying and try to beat the cutoff. A better grid slot changes the starting gaps for both your plan and the reference.",
    zh: "软胎起步，试着利用第四圈的安全车进站。然后回排位台挑战截止线。更靠前的发车位会同时改变你的策略和参考策略的起步差距。",
  },
};

const checkpoints = {
  harbour: {
    tyre: "soft", paces: ["attack"],
    en: "Three hard laps on softs. Use the forecast to see which call gains a place by lap six and which is fastest over the full distance.",
    zh: "软胎全力跑了三圈。看看哪条指令能在第六圈前抢到位置，哪条能最快完赛。",
  },
  granite: {
    tyre: "medium", paces: ["attack", "attack"],
    en: "Six laps of attack on mediums. At the safety car, compare a fresh set and track position before the restart.",
    zh: "中性胎连续进攻六圈后，安全车出动。比较现在换新胎和继续守住赛道位置的结果。",
  },
  metro: {
    tyre: "medium", paces: ["manage", "manage"],
    en: "The rain starts on your next lap. If you stay out now, check when the forecast plans to fit wets and what waiting costs.",
    zh: "下一圈开始下雨。如果现在留在赛道，看看推演会安排何时换雨胎，以及多等一段要付出多少时间。",
  },
  yellow: {
    tyre: "medium", paces: ["manage", "save"],
    en: "The safety car comes out on the next lap, with rain three laps later. Compare taking wets now with waiting for the rain.",
    zh: "下一圈出安全车，三圈后下雨。比较现在换雨胎和等到下雨再进站的完赛差距。",
  },
  clock: {
    tyre: "soft", paces: ["attack"],
    en: "The safety car arrives at the first window. Change the next stint from balanced to attack and see how the forecast shifts.",
    zh: "第一个进站窗口恰逢安全车。把下一段从均衡改为进攻，看推演结果怎样变化。",
  },
} satisfies Record<typeof weekendRaces[number]["id"], { tyre: Tyre; paces: Pace[]; en: string; zh: string }>;

export function RaceWeekendCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article className={s.page}>
    <header className={s.hero}>
      <div className={s.heroBody}>
        <Link href={prefix + "/formula-1"}>← {zh ? "一级方程式" : "Formula 1"}</Link>
        <h1>{zh ? "比赛周末" : "Race Weekend"}</h1>
        <p>{zh ? "19 号车，四车发车，十二圈正赛。把排位带来的起跑位变成完赛成绩，每三圈作一次决定。" : "Car 19. Four on the grid. Twelve laps. Carry your qualifying result into the race and make a new call every three laps."}</p>
        <nav className={s.links} aria-label={zh ? "比赛周末导航" : "Race weekend navigation"}>
          <a href="#weekend-console">{zh ? "前往维修墙" : "Go to the pit wall"} ↓</a>
          <a href="#weekend-briefs">{zh ? "五份赛前简报" : "Five race briefings"} ↓</a>
          <Link href={prefix + championshipPath}>{zh ? "19 号冠军赛" : "Car 19 Championship"} ↗</Link>
          <Link href={prefix + garagePath}>{zh ? "19 号策略车库" : "Car 19 Strategy Garage"} ↗</Link>
          <a href="#weekend-checkpoints">{zh ? "赛中挑战" : "Mid-race challenges"} ↓</a>
          <Link href={prefix + reviewPath}>{zh ? "进站策略对照" : "Pit Strategy Review"} ↗</Link>
        </nav>
      </div>
    </header>
    <div className={s.body}>
      <RaceWeekend locale={locale} />
      <section className={s.briefings} aria-labelledby="weekend-briefs">
        <h2 id="weekend-briefs">{zh ? "五份赛前简报" : "Five race briefings"}</h2>
        <div className={s.cards}>{weekendRaces.map(race => <article key={race.id}>
          <h3>{race[locale]}</h3><p>{briefs[race.id][locale]}</p>
          <a href={prefix + weekendPath + weekendSearch(defaultWeekend(race.id)) + "#weekend-console"}>
            {zh ? "载入赛况" : "Load scenario"} ↗<span className="sr-only"> {race[locale]}</span>
          </a>
        </article>)}</div>
      </section>
      <section className={s.briefings} aria-labelledby="weekend-checkpoints">
        <h2 id="weekend-checkpoints">{zh ? "五场赛中挑战" : "Five mid-race challenges"}</h2>
        <div className={s.cards}>{weekendRaces.map(race => {
          const checkpoint = checkpoints[race.id];
          const calls = checkpoint.paces.map(pace => ({ pace, pit: null }));
          const lap = calls.length * stintLaps + 1;
          const url = prefix + weekendPath + weekendSearch({ ...defaultWeekend(race.id), tyre: checkpoint.tyre, calls });
          return <article key={race.id}>
            <h3>{race[locale]}</h3>
            <p>{checkpoint[locale]}</p>
            <a href={url + "#weekend-console"} aria-label={zh
              ? `接手第 ${lap} 圈 · ${race.zh}`
              : `Take over on lap ${lap} · ${race.en}`}>
              {zh ? `接手第 ${lap} 圈` : `Take over on lap ${lap}`} ↗
            </a>
          </article>;
        })}</div>
      </section>
      <section className={s.rules} aria-labelledby="weekend-rules">
        <h2 id="weekend-rules">{zh ? "怎样复盘这十二圈" : "How to read the twelve laps"}</h2>
        <p>{zh ? "五场均为原创模拟。排位无有效圈时从 P4 发车。正赛用累计时间排位，干地、雨天和磨损分别影响圈速。安全车会压缩车距，也会降低进站损失。" : "All five races are fictional simulations. A missed qualifying lap starts P4. Elapsed time determines race order. Conditions and tyre wear change lap times. The safety car bunches the field and reduces pit loss."}</p>
        <p>{zh ? "参考车手和你从同一位置发车，使用中性胎与均衡节奏。它在第七圈换胎，遇到降雨则在该段开始时换雨胎。比较用时差时，也看一眼两套方案在赛道上的位置。" : "The reference starts in your grid slot on mediums and uses a balanced pace. It changes tyres on lap seven, and fits wets at the start of a rainy stint. Compare track position as well as the elapsed-time delta."}</p>
        <nav className={s.links} aria-label={zh ? "继续探索" : "Continue exploring"}>
          <Link href={prefix + "/formula-1/qualifying-desk"}>{zh ? "从排位开始" : "Start in qualifying"} ↗</Link>
          <Link href={prefix + "/formula-1/stint-studio"}>{zh ? "继续比较进站窗口" : "Compare pit windows in Stint Studio"} ↗</Link>
        </nav>
      </section>
    </div>
  </article>;
}

export function RaceWeekendEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={s.entry} data-race-entry="" aria-labelledby="race-weekend-entry">
    <h2 id="race-weekend-entry">{zh ? "比赛周末" : "Race Weekend"}</h2>
    <p>{zh ? "排位定起跑位，正赛每三圈作一次决定。用 19 号车跑完十二圈，再逐圈复盘换胎、降雨和安全车。" : "Take a qualifying result into a twelve-lap race. Call the strategy for Car 19, then replay the pit stops, rain and restarts."}</p>
    <nav className={s.links} aria-label={zh ? "选择赛车模式" : "Choose a racing mode"}>
      <Link href={(zh ? "/zh" : "") + weekendPath}>{zh ? "开始比赛周末" : "Start a race weekend"} ↗</Link>
      <Link href={(zh ? "/zh" : "") + championshipPath}>{zh ? "参加 19 号冠军赛" : "Enter Car 19 Championship"} ↗</Link>
      <Link href={(zh ? "/zh" : "") + stewardsPath}>{zh ? "打开赛会调查室" : "Open Stewards’ Room"} ↗</Link>
    </nav>
  </section>;
}
