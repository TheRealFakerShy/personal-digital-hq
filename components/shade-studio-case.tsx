import Link from "next/link";
import { defaultDeparture, shadePlanSearch, type DeparturePreference } from "@/lib/shade-planner";
import { shadeSearch, shadeStudies } from "@/lib/shade-studio";
import type { Locale } from "@/lib/site";
import { ShadeStudio } from "./shade-studio";
import s from "./shade-studio.module.css";

const notes = [
  {
    en: "Singapore, 13:00. Follow the diagonal through the court and add the central canopy. Move one hour either way, then switch to the north walk. Notice how a structure can shade one crossing and miss the other entirely.",
    zh: "新加坡，13:00。沿斜线穿过庭院，给中间加一段连廊。时间往前后各拨一小时，再换成北侧步道。看看同一座连廊能遮住哪段路，又会漏掉哪条路。",
    href: "/life/notes/singapore-on-foot",
    link: { en: "Singapore on foot", zh: "步行中的新加坡" },
  },
  {
    en: "Beijing, December. Keep the tower south of the court and compare the north and south walks at noon. Start at 12 metres and increase the height. Watch the shadow reach each path at a different point.",
    zh: "北京，十二月。高楼放在庭院南侧，先比较中午的南北两条步道。再从 12 米往上加高，看楼影什么时候够到每一条路。",
    href: "/life/city-observatory",
    link: { en: "Compare daylight across cities", zh: "对照城市日照时长" },
  },
  {
    en: "Repeat the tower study in June. Keep the time, height and route fixed. Look at the sun angle first, then compare the portion of the walk in shade. A shorter shadow can still shade the nearest path.",
    zh: "把高楼实验放到六月重做，时间、高度和路线都照旧。先看太阳高度，再看有多少步道在阴影里。影子变短之后，离楼最近的路还能遮住多少？",
    href: "/work/urban-systems",
    link: { en: "Read the cities project notebook", zh: "阅读城市系统项目札记" },
  },
  {
    en: "Ithaca, 18:00. Start with a low pavilion. Try 16:00 and 19:00 on the same route and see whether the roof shade crosses it or moves past the end. Then jump to the quarter-hour with the most additional shade.",
    zh: "伊萨卡，18:00。从一座低凉亭开始。走同一条路线，试试 16:00 和 19:00，看影子落在步道上，还是越过了尽头。最后跳到当天新增阴影最多的时刻。",
    href: "/work/sustainable-education",
    link: { en: "See the Cornell school design", zh: "查看康奈尔学校设计项目" },
  },
];

const departureStudies = [
  {
    id: "canopy-at-lunch",
    study: 0,
    pref: defaultDeparture,
    en: ["A lunch walk with time to spare", "From 11:00 to 14:00, look for 30 minutes of departure flexibility and at least 20% shade. On the diagonal route, the central canopy takes the model from zero qualifying starts to eleven. Check the north and south walks to see where that improvement stops."],
    zh: ["午饭晚出门半小时", "在 11:00 到 14:00 之间，找一段 30 分钟的出发时间，步道阴影至少占 20%。示例里，中庭连廊让斜穿庭院这条路从 0 个达标起点增加到 11 个。再看南北两条路，找出这座连廊照顾不到的地方。"],
  },
  {
    id: "winter-sun",
    study: 1,
    pref: { light: "sun", cover: 75, flex: 45, band: "noon" },
    en: ["Save some winter sun", "In December, ask for 75% direct sun and 45 minutes of flexibility. On the north walk, adding the tower takes qualifying starts from ten to zero. Lower the tower a few metres at a time to see when a usable window reappears."],
    zh: ["给冬天留一点太阳", "十二月午间，要求至少 75% 的路段晒得到太阳，出发时间可浮动 45 分钟。加建南侧高楼后，北侧步道的达标起点从 10 个降到 0 个。把楼逐步调低，看看何时能重新找到出发时段。"],
  },
  {
    id: "empty-morning",
    study: 2,
    pref: { light: "shade", cover: 25, flex: 60, band: "morning" },
    en: ["When the morning search comes back empty", "Keep the June tower and ask for an hour of flexibility with 25% shade. All three routes miss the target. Change one constraint at a time to see whether the hour, the coverage or the morning search is the limiting factor."],
    zh: ["三条路线都没达标时", "保留六月的南侧高楼，要求早晨有一小时可以出发，且步道至少四分之一在阴影里。三条路都没达标。每次只放宽一个条件，看看是出门太早、时间要求太长，还是遮阴目标太高。"],
  },
  {
    id: "ithaca-evening",
    study: 3,
    pref: { light: "shade", cover: 15, flex: 45, band: "evening" },
    en: ["A pavilion for the evening walk", "In Ithaca, the west pavilion adds six qualifying starts on the south walk at a 15% shade target over 45 minutes. Inspect the strongest departure window and then check the north walk, where the existing buildings already provide some late shade."],
    zh: ["傍晚的凉亭帮到了哪条路", "伊萨卡傍晚，要求阴影覆盖 15%，出发时间可浮动 45 分钟。西侧凉亭给南侧步道多出了 6 个达标起点。点开最佳时段，再换到北侧，看看原有建筑已经把哪些路段遮住了。"],
  },
] satisfies readonly { id: string; study: number; pref: DeparturePreference; en: string[]; zh: string[] }[];

export function ShadeStudioCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article id="shade-studio-article">
    <header className={s.hero}>
      <div className={s.heroInner}>
        <Link href={prefix + "/life/city-observatory"}>← {zh ? "城市观察台" : "City observatory"}</Link>
        <h1>{zh ? "街区日照台" : "Shade Studio"}</h1>
        <p>{zh ? "走同一段路，几点能走在阴影里？把街区搬到另一座城市，加一座连廊或高楼，从早到晚看影子落在哪儿。" : "When does the same walk fall into shade? Move the block to another city, add a canopy or tower, and follow the shadows from morning to evening."}</p>
        <nav className={s.links} aria-label={zh ? "日照台导航" : "Shade Studio navigation"}>
          <a href="#shade-controls">{zh ? "开始设置街区" : "Set up the block"} ↓</a>
          <a href="#shade-departures">{zh ? "步行出发规划" : "Plan a departure"} ↓</a>
          <a href="#shade-studies">{zh ? "日照实验" : "Shade studies"} ↓</a>
        </nav>
      </div>
    </header>
    <div className={s.body}>
      <ShadeStudio locale={locale} />
      <section className={s.stories} aria-labelledby="shade-studies">
        <h2 id="shade-studies" tabIndex={-1}>{zh ? "四组日照实验" : "Four shade studies"}</h2>
        <div className={s.cards}>{shadeStudies.map((study, index) => {
          const note = notes[index];
          return <article key={study.id}>
            <h3>{study[locale]}</h3>
            <p>{note[locale]}</p>
            <div className={s.links}>
              <a href={prefix + "/life/shade-studio" + shadeSearch(study.state) + "#shade-controls"}>{zh ? "载入方案" : "Load study"} ↗</a>
              <Link href={prefix + note.href}>{note.link[locale]} ↗</Link>
            </div>
          </article>;
        })}</div>
      </section>
      <section className={s.stories} aria-labelledby="shade-departure-studies">
        <h2 id="shade-departure-studies" tabIndex={-1}>{zh ? "四种出发取舍" : "Four departure trade-offs"}</h2>
        <div className={s.cards}>{departureStudies.map(study => {
          const [title, body] = study[locale];
          const state = shadeStudies[study.study].state;
          return <article key={study.id}>
            <h3>{title}</h3>
            <p>{body}</p>
            <a href={prefix + "/life/shade-studio" + shadePlanSearch(state, study.pref) + "#shade-departures"}>{zh ? "载入出发条件" : "Load departure criteria"} ↗</a>
          </article>;
        })}</div>
      </section>
      <section className={s.method} aria-labelledby="shade-method">
        <h2 id="shade-method">{zh ? "阴影是怎么量出来的" : "How the walk is measured"}</h2>
        <p>{zh ? "这是 120 × 88 米的示例街区。六座城市各按当地时间计算太阳位置。实心建筑从地面到屋顶都会投影，连廊和凉亭只计算顶棚。绿色线段是步道落在阴影里的部分，重叠的投影只计一次。" : "The example block measures 120 by 88 metres. Solar position uses the local time in each of the six cities. Solid buildings cast a shadow from ground to roof, while canopies and pavilions use their roof projection. Green segments show the shaded length, counting overlapping shadows once."}</p>
        <p>{zh ? "从 06:00 到 20:00，每 15 分钟计算一帧。光线按晴空几何计算，太阳落到地平线下后，阴影长度一栏留空。" : "From 06:00 to 20:00, each frame uses clear-sky geometry at 15-minute intervals. Shade lengths are blank when the sun is below the horizon."}</p>
        <p>{zh ? "候选时段按最低覆盖率排序，其次比较平均覆盖率，仍相同则取更早的时刻。绿色代表走阴影，橙色代表晒太阳。达标起点按 15 分钟计数，相邻起点对应的时段可以重叠。" : "Departure windows rank by their lowest coverage, then their average, then earlier starts. Green marks shade targets and orange marks sun targets. Starts are counted every 15 minutes and neighbouring windows can overlap."}</p>
      </section>
    </div>
  </article>;
}

export function ShadeStudioEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={s.entry} aria-labelledby="shade-studio-entry">
    <h2 id="shade-studio-entry">{zh ? "街区日照台" : "Shade Studio"}</h2>
    <p>{zh ? "同一条步道，从早到晚能走多少米阴影？换城市、季节或一座建筑，两张地图并排看。" : "How many metres of the same walk fall in shade? Compare two maps as you change the city, the season or a building."}</p>
    <Link href={`${zh ? "/zh" : ""}/life/shade-studio`}>{zh ? "进入街区日照台" : "Open Shade Studio"} ↗</Link>
  </section>;
}
