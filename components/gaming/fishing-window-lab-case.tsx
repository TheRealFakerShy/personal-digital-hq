import Link from "next/link";
import { windowPresets } from "@/lib/fishing-window-lab";
import type { Locale } from "@/lib/site";
import { FishingWindowLab } from "./fishing-window-lab";
import s from "./fishing-window-lab.module.css";

const studies = [
  {
    en: "In the first example, raising the prerequisite bite rate from 20% to 35% lifts one-window success from 49.87% to 61.14%. Compare how the setup failures change. Set both prerequisite rates to 100% to see what can still end a run.",
    zh: "第一组示例里，前置鱼咬钩率从 20% 调到 35%，单窗成功率从 49.87% 升到 61.14%。看看「前置未完成」少了多少，再把前置鱼的咬钩率和钓起率都设为 100%，观察剩下的空窗是怎么来的。",
  },
  {
    en: "Increase the actions available under Intuition and keep the window fixed. More Intuition time can help when it runs out first. If the window closes first, the extra actions may never be used.",
    zh: "保持窗口长度，只增加鱼识可用行动数。鱼识先用尽时，多给几次机会可能有用。如果窗口先关，增加的机会可能根本来不及用。",
  },
  {
    en: "Hold the target bite rate fixed and improve landing after the bite. Replay both plans with the same seed and inspect a target slip. The simulation separates the missed bite from the lost fish.",
    zh: "把目标鱼的咬钩率固定，只提高咬钩后钓起的概率。用同一个种子回放两套方案，找一条脱钩记录，对照它和没等到咬钩的区别。",
  },
  {
    en: "Add two actions to the window without changing the catch assumptions. Compare how often the window closes just after setup. Now hold the window fixed and change how many windows you attend.",
    zh: "保持每步的假设，给窗口多两次行动，观察前置刚完成就关窗的比例。再把单窗条件固定，只改参加的窗口数，看看单窗成功率和累计成功率怎样分别变化。",
  },
];

export function FishingWindowLabCase({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  return <article id="fishing-window-lab-article" className={s.page}>
    <header className={s.hero}>
      <div className={s.heroInner}>
        <Link href={`${prefix}/gaming/fish-watch`}>← {zh ? "鱼皇时钟" : "Legendary Fish Watch"}</Link>
        <h1>{zh ? "鱼皇窗口实验台" : "Fishing Window Lab"}</h1>
        <p>{zh ? "前置鱼没起来、鱼识用完，还是最后一口脱钩？调整两套假设，看一整个窗口怎样走完，再比较多参加几次能带来多少机会。" : "Did setup take too long, did Intuition expire, or did the final bite slip? Compare two sets of assumptions through an entire window, then see what attending more windows changes."}</p>
        <nav className={s.heroLinks} aria-label={zh ? "实验台导航" : "Lab navigation"}>
          <a href="#window-lab-title">{zh ? "开始实验" : "Start the experiment"} ↓</a>
          <a href="#window-studies-title">{zh ? "四组动手实验" : "Four experiments to try"} ↓</a>
        </nav>
      </div>
    </header>
    <div className={s.body}>
      <section aria-labelledby="window-lab-title">
        <h2 id="window-lab-title" tabIndex={-1}>{zh ? "比较两套出钓方案" : "Compare two plans"}</h2>
        <FishingWindowLab locale={locale} />
      </section>
      <section aria-labelledby="window-studies-title">
        <h2 id="window-studies-title" tabIndex={-1}>{zh ? "四组动手实验" : "Four experiments to try"}</h2>
        <div className={s.studies}>{studies.map((study, index) => <article key={windowPresets[index].en}>
          <h3>{windowPresets[index][locale]}</h3><p>{study[locale]}</p>
        </article>)}</div>
      </section>
      <section aria-labelledby="window-model-title">
        <h2 id="window-model-title" tabIndex={-1}>{zh ? "看懂一次空窗" : "Read a window without a catch"}</h2>
        <p>{zh ? "每次行动只能尝试前置鱼或目标鱼。钓起一条前置鱼后，下一步开始使用鱼识。鱼识用尽或窗口结束，本轮就停止。这个简化模型把多条前置、连锁和技能操作留给原来的钓法攻略。" : "Each action attempts either setup or the target. Landing one prerequisite opens Intuition on the next action. The run stops when Intuition expires or the window closes. Use the fishing guides for the actual prerequisites, chains and skill choices."}</p>
        <p>{zh ? "单窗结果由模型逐步计算。累计概率假设每个窗口的条件相同，结果互相独立。回放只展示同一随机种子下的一次可能过程，换种子会换过程，计算出的概率保持相同。" : "The model calculates outcomes action by action. Cumulative results assume identical, independent windows. Replay shows one possible run with a shared random seed. Changing the seed changes the example run while the calculated probabilities stay the same."}</p>
        <p>{zh ? "记录实际窗口时，可以分开写下前置未完成、目标未咬钩和目标脱钩。先分清在哪一步停下，再回头决定要比较哪项假设。" : "In your own log, distinguish incomplete setup, no target bite and a target that slipped. The point where a run stops gives you a more specific assumption to compare next."}</p>
        <p><Link href={`${prefix}/gaming/windows-and-chance`}>{zh ? "碧空之心与窗口记录" : "Skyfrond and the fishing field notes"} ↗</Link></p>
      </section>
    </div>
  </article>;
}

export function FishingWindowLabEntry({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section className={s.entry} aria-labelledby="fishing-window-lab-entry">
    <h2 id="fishing-window-lab-entry">{zh ? "鱼皇窗口实验台" : "Fishing Window Lab"}</h2>
    <p>{zh ? "把前置鱼、鱼识和脱钩分开调，比较两套方案的单窗和累计成功率，也能逐步回放一次模拟窗口。" : "Adjust setup, Intuition and landing separately. Compare two plans over one or many windows, or replay a simulated window action by action."}</p>
    <Link href={`${zh ? "/zh" : ""}/gaming/fishing-window-lab`}>{zh ? "打开实验台" : "Open the lab"} ↗</Link>
  </section>;
}
