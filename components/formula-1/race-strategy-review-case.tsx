import Link from "next/link";
import { reviewPath } from "@/lib/race-strategy-review";
import { defaultWeekend, weekendPath, weekendRaces, weekendSearch } from "@/lib/race-weekend-sim";
import type { Locale } from "@/lib/site";
import { RaceStrategyReview } from "./race-strategy-review";
import s from "./race-strategy-review.module.css";

const briefs = {
  harbour: { comparison: "4-soft", en: "Fit softs on lap four. Follow the gap to the finish, then switch to two stops and see whether a second fresh set earns back its pit loss.", zh: "第四圈换软胎，跟踪用时差直到终点。再切换到两停，看看第二套新胎能不能挣回多停一次的时间。" },
  granite: { comparison: "7-medium", en: "Fit mediums under the safety car. Inspect lap eight, then jump to lap twelve to see what the fresh set gains once the race goes green.", zh: "安全车期间换中性胎。先看第八圈车阵压缩后的差距，再看新胎在比赛重启后能追回多少时间。" },
  metro: { comparison: "10-wet", en: "Wait until lap ten for wets, then try lap seven instead. Lap nine shows the cost of spending three rainy laps on the starting tyre.", zh: "先等到第十圈才换雨胎，再改到第七圈。看第九圈的累计用时，算算用起步胎多跑三个雨圈的代价。" },
  yellow: { comparison: "7-wet", en: "Take wets under the safety car, then try staying on slicks through lap nine. Compare both with two stops: fresh slicks under the safety car, then wets when it rains.", zh: "先试安全车期间提前换雨胎，再试用干胎撑过第九圈。接着比较两停：安全车时换新干胎，等下雨再换雨胎。" },
  clock: { comparison: "4-medium", en: "Take mediums at the first stop window. Compare with staying out at the restart and at the finish. How much of the change comes after the restart?", zh: "在第一个窗口换中性胎。把重启时和终点时的差距都跟全程不进站对照，看看变化有多少来自重启之后。" },
};

export function RaceStrategyReviewCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article className={s.page}>
    <header className={s.hero}>
      <div className={s.heroInner}>
        <Link href={prefix + weekendPath}>← {zh ? "比赛周末" : "Race Weekend"}</Link>
        <h1>{zh ? "进站策略对照" : "Pit Strategy Review"}</h1>
        <p>{zh ? "同一个发车位，同一场十二圈正赛。换一次进站决定，看看第几圈开始追回时间。" : "Same grid slot, same twelve-lap race. Change the pit call and see when the time comes back."}</p>
      </div>
    </header>
    <div className={s.body}>
      <RaceStrategyReview locale={locale} />
      <section className={s.cases} aria-labelledby="strategy-exercises">
        <h2 id="strategy-exercises">{zh ? "五场策略练习" : "Five pit-wall exercises"}</h2>
        <div className={s.cards}>{weekendRaces.map(race => {
          const brief = briefs[race.id];
          const query = new URLSearchParams(weekendSearch(defaultWeekend(race.id)));
          query.set("comparison", brief.comparison);
          return <article key={race.id}>
            <h3>{race[locale]}</h3>
            <p>{brief[locale]}</p>
            <a href={prefix + reviewPath + "?" + query + "#strategy-desk"}
              aria-label={zh ? `载入对照 · ${race.zh}` : `Load comparison · ${race.en}`}>{zh ? "载入对照" : "Load comparison"} ↗</a>
          </article>;
        })}</div>
      </section>
    </div>
  </article>;
}
