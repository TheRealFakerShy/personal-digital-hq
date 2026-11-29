import Link from "next/link";
import { ReadingGuide } from "@/components/reading-guide";
import { ReadingSurface } from "@/components/reading-surface";
import { circuitPresets } from "@/lib/circuit-workshop";
import type { Locale } from "@/lib/site";
import { CircuitWorkshopLab } from "./circuit-workshop-lab";
import s from "./circuit-workshop.module.css";

const layoutNotes = [
  {
    en: "A long approach leads into a tighter return along the harbour. Use the broad first half to learn the controls, then see how much time you carry through the two turns on the east side.",
    zh: "上半圈开阔，东侧两道弯连续收紧。先在长直道熟悉油门和能量，再看两弯之间能把速度保留多少。",
  },
  {
    en: "A wide loop with few changes of direction. Run one lap with boost on the longest straight, then spend the same energy in two shorter bursts and compare the first two sectors.",
    zh: "弯道较少，适合对比加速用法。先把能量用在最长的直道，再分成两次短加速，比较前两段成绩。",
  },
  {
    en: "The route doubles back around the infield. Read the speed overlay before entering the tight section. Move its deepest point outward and generate a new reference lap.",
    zh: "路线向内场折回，慢弯集中在中段。先看速度色带，把内折最深的控制点向外挪，再生成一圈，比较这一段快了多少。",
  },
  {
    en: "A diagonal approach feeds a quick left–right sequence. Keep the first corner at a steady speed and look for space to accelerate after the second.",
    zh: "斜向直道接一组连续变向。进第一弯时先稳住速度，等第二弯出口打开，再试着把能量用出去。",
  },
];

const experiments = [
  {
    en: ["Open one exit", "In Quarry Bend, move a single infield point and leave the others in place. Generate a reference lap before and after. Compare the speed overlay around that corner and the sector time, which also reflects the change in distance."],
    zh: ["放开一个弯口", "在采石场弯道只移动一个内场控制点。改动前后各生成参考圈，对照弯口的速度色带和该段用时。弯口更快时，也看路线有没有变长。"],
  },
  {
    en: ["Move the start line", "Set another control point as the start. The route stays the same length, but the reference car now accelerates from a different part of the track. Compare its opening sector and speed five seconds after starting."],
    zh: ["换一个发车位置", "把另一个控制点设为发车线。路线总长相同，赛车却要从另一处静止起步。比较第一段用时，再回看起步五秒时各自的速度。"],
  },
  {
    en: ["Drive it in reverse", "Keep the start line and reverse the direction. The corner geometry is familiar, but a long exit can become a long approach. Try moving your braking point and compare your time against the new reference."],
    zh: ["反过来跑一圈", "保留发车线，反转行驶方向。原来能全力加速的出口，可能变成下一圈的长进弯。重新找刹车点，再对照新方向的参考圈。",
    ],
  },
];

export function CircuitWorkshopCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const connections = [
    ["/formula-1/apex-circuit", zh ? "弯心竞速" : "Apex Circuit", zh ? "开房间，和朋友一起发车。" : "Open a room and race your friends."],
    ["/formula-1/race-vault", zh ? "赛车回放室" : "Race Vault", zh ? "对照两圈，找出速度和用时差在哪里。" : "Compare two laps and find where the pace changes."],
    ["/formula-1/stint-studio", zh ? "轮胎节奏沙盘" : "Stint Studio", zh ? "从单圈继续看长距离、轮胎与进站。" : "Take the next step into tyres, stints and pit stops."],
  ];
  return <article id="circuit-workshop-article" className={s.page}>
    <header className={s.hero} data-race-hero="">
      <div className={s.heroInner}>
        <Link href={`${prefix}/formula-1`}>← {zh ? "赛车与策略" : "Racing and strategy"}</Link>
        <h1>{zh ? "自己画赛道，自己跑一圈。" : "Draw the circuit. Drive the lap."}</h1>
        <p>{zh ? "从四条原创赛道出发，拖动控制点重画弯道。看哪里需要提前收油，再开上自己画出的路线，追参考车、比三段圈速。" : "Start from four original circuits and drag the control points to reshape the corners. Find the braking zones, then drive your own layout against a reference car with three sector splits."}</p>
        <div className={s.heroDetails}><a href="#circuit-lab-title">{zh ? "进入赛道工坊" : "Open Circuit Workshop"} ↓</a></div>
      </div>
    </header>
    <ReadingSurface locale={locale} minutes={8}>
      <ReadingGuide locale={locale} kind="circuit-workshop" />
      <div className={s.body}>
        <section aria-labelledby="circuit-lab-title">
          <h2 id="circuit-lab-title" tabIndex={-1} data-reading-section="">{zh ? "赛道工坊" : "Circuit Workshop"}</h2>
          <p>{zh ? "拖动地图上的控制点，也可用滑杆移动。赛车沿路线自动转向，进弯前收油或刹车，出弯再加速。" : "Drag points on the map or move them with the sliders. The car follows the line. Lift or brake before corners and accelerate on exit."}</p>
          <CircuitWorkshopLab locale={locale} />
        </section>
        <section aria-labelledby="circuit-layouts-title">
          <h2 id="circuit-layouts-title" tabIndex={-1} data-reading-section="">{zh ? "四条原创赛道" : "Four original circuits"}</h2>
          <div className={s.studies}>{circuitPresets.map((preset, index) =>
            <article key={preset.en}><h3>{preset[locale]}</h3><p>{layoutNotes[index][locale]}</p></article>
          )}</div>
        </section>
        <section aria-labelledby="circuit-experiments-title">
          <h2 id="circuit-experiments-title" tabIndex={-1} data-reading-section="">{zh ? "改一处，跑一圈" : "Three track design experiments"}</h2>
          <div className={`${s.studies} ${s.experiments}`}>{experiments.map(experiment =>
            <article key={experiment.en[0]}><h3>{experiment[locale][0]}</h3><p>{experiment[locale][1]}</p></article>
          )}</div>
        </section>
        <section aria-labelledby="circuit-timing-title">
          <h2 id="circuit-timing-title" tabIndex={-1} data-reading-section="">{zh ? "怎么看分段成绩" : "How to read the timing"}</h2>
          <p>{zh ? "从发车线起，赛道按距离分成等长的三段。驾驶时的时差对比两辆车到达同一位置所花的时间。每段成绩单独计时，可以看到哪一段追回了差距。" : "The start line divides the circuit into three sectors of equal distance. During a lap the gap compares the time each car took to reach the same position. Each sector is timed separately, so you can see where you gained time back."}</p>
          <p>{zh ? "参考车沿同一条路线判断减速和加速。色带显示弯道的速度参考，实际车速还取决于进弯前的刹车和剩余能量。每种布局和行驶方向独立记录最佳圈。分享链接和 JSON 都可以交给朋友继续编辑。" : "The reference driver reads the same route when choosing where to brake and accelerate. The overlay shows corner speed targets. Actual speed depends on braking and energy. Best laps are recorded for each layout and direction. Share the link or JSON to let a friend edit the circuit."}</p>
        </section>
        <section aria-labelledby="circuit-next-title">
          <h2 id="circuit-next-title" tabIndex={-1} data-reading-section="">{zh ? "继续开下一圈" : "Keep racing"}</h2>
          <nav className={s.connections} aria-label={zh ? "更多赛车内容" : "More racing"}>
            {connections.map(([path, title, detail]) =>
              <Link key={path} href={prefix + path}><strong>{title} ↗</strong><span>{detail}</span></Link>
            )}
          </nav>
        </section>
      </div>
    </ReadingSurface>
  </article>;
}

export function CircuitWorkshopEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={s.entry} data-race-entry="" aria-labelledby="circuit-workshop-entry-title">
    <h2 id="circuit-workshop-entry-title">{zh ? "赛道工坊" : "Circuit Workshop"}</h2>
    <p>{zh ? "自己重画弯道、设定发车线，再开上这条赛道跑计时圈。四条原创布局可编辑，可和参考车对比分段成绩。" : "Reshape corners, place the start line and drive your own timed lap. Edit four original layouts and compare your sectors with a reference car."}</p>
    <Link href={`${zh ? "/zh" : ""}/formula-1/circuit-workshop`}>{zh ? "设计一条赛道" : "Design a circuit"} ↗</Link>
  </section>;
}
