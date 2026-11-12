import Link from "next/link";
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
          <a href="#shade-studies">{zh ? "四组日照实验" : "Four shade studies"} ↓</a>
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
      <section className={s.method} aria-labelledby="shade-method">
        <h2 id="shade-method">{zh ? "阴影是怎么量出来的" : "How the walk is measured"}</h2>
        <p>{zh ? "这是 120 × 88 米的示例街区。六座城市各按当地时间计算太阳位置。实心建筑从地面到屋顶都会投影，连廊和凉亭只计算顶棚。绿色线段是步道落在阴影里的部分，重叠的投影只计一次。" : "The example block measures 120 by 88 metres. Solar position uses the local time in each of the six cities. Solid buildings cast a shadow from ground to roof, while canopies and pavilions use their roof projection. Green segments show the shaded length, counting overlapping shadows once."}</p>
        <p>{zh ? "从 06:00 到 20:00，每 15 分钟计算一帧。光线按晴空几何计算，太阳落到地平线下后，阴影长度一栏留空。" : "From 06:00 to 20:00, each frame uses clear-sky geometry at 15-minute intervals. Shade lengths are blank when the sun is below the horizon."}</p>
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
