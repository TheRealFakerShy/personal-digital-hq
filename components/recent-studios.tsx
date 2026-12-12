import { FinishEntry } from "@/components/finish-camera/finish-page";
import { CellEntry } from "@/components/cell-studio/cell-page";
import { TourEntry } from "@/components/route-weaver/tour-page";
import { LinkageEntry } from "@/components/linkage-atelier/linkage-page";
import { RhythmEntry } from "@/components/rhythm-loom/rhythm-page";
import { FractalEntry } from "@/components/fractal-voyage/fractal-page";
import { PhotonEntry } from "@/components/photon-relay/photon-page";
import { WaveEntry } from "@/components/wave-observatory/wave-page";
import { FoundryEntry } from "@/components/form-foundry/foundry-page";
import { EchoEntry } from "@/components/echo-atlas/echo-page";
import { GardenEntry } from "@/components/signal-garden/garden-page";
import type { Locale } from "@/lib/site";
import styles from "./form-foundry/foundry.module.css";

export function RecentStudios({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <section data-edition="releases" className={styles.recent} aria-labelledby="recent-studios-title"><header><p className={styles.kicker}>{zh ? "最近新增" : "RECENT ADDITIONS"}</p><h2 id="recent-studios-title">{zh ? "在这里，亲手试试。" : "Try something new."}</h2><p>{zh ? "慢放一场冲线，拼出一幅图，或替一段旅程重新排个顺序。" : "Slow a race to a crawl, make a mosaic or reroute a journey."}</p></header><div className="release-leads"><FinishEntry locale={locale}/><div className={styles.featuredStudios}><CellEntry locale={locale}/><TourEntry locale={locale}/></div></div><div className={styles.studioChoices} data-edition="library">
    <details name="recent-studios" open><summary><strong>{zh ? "连杆画坊" : "Linkage Atelier"}</strong><span>{zh ? "转动机构，比较并保存描点轨迹" : "Turn a mechanism and keep its coupler curve"}</span></summary><LinkageEntry locale={locale}/></details>
    <details name="recent-studios"><summary><strong>{zh ? "节奏织机" : "Rhythm Loom"}</strong><span>{zh ? "编排循环，把声音与图像一起留下" : "Weave loops and keep their sound and score"}</span></summary><RhythmEntry locale={locale}/></details>
    <details name="recent-studios"><summary><strong>{zh ? "分形远航" : "Fractal Voyage"}</strong><span>{zh ? "选一个参数，展开两幅平面" : "Choose a parameter and explore two planes"}</span></summary><FractalEntry locale={locale}/></details>
    <details name="recent-studios"><summary><strong>{zh ? "光子接力" : "Photon Relay"}</strong><span>{zh ? "转动镜面，让所有目标亮起" : "Turn mirrors and light every target"}</span></summary><PhotonEntry locale={locale}/></details>
    <details name="recent-studios"><summary><strong>{zh ? "波场观察室" : "Wave Observatory"}</strong><span>{zh ? "画屏障，追踪波的传播" : "Draw barriers and follow a wave"}</span></summary><WaveEntry locale={locale}/></details>
    <details name="recent-studios"><summary><strong>{zh ? "形态铸造室" : "Form Foundry"}</strong><span>{zh ? "塑造与导出三维形体" : "Shape and export 3D forms"}</span></summary><FoundryEntry locale={locale}/></details>
    <details name="recent-studios"><summary><strong>{zh ? "回声航图" : "Echo Atlas"}</strong><span>{zh ? "测绘一片未知海域" : "Survey an unseen sea"}</span></summary><EchoEntry locale={locale}/></details>
    <details name="recent-studios"><summary><strong>{zh ? "信号花园" : "Signal Garden"}</strong><span>{zh ? "种下逐代演化的图案" : "Plant an evolving pattern"}</span></summary><GardenEntry locale={locale}/></details>
  </div></section>;
}
