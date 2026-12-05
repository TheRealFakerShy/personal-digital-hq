import { fractalOrbit, type FractalScene } from "@/lib/fractal-voyage";
import type { Locale } from "@/lib/site";
import styles from "./fractal.module.css";

export function FractalOrbitChart({ scene, locale }: { scene: FractalScene; locale: Locale }) {
  const orbit = fractalOrbit(scene), extent = Math.max(2.2, ...orbit.flatMap(p => [Math.abs(p.re), Math.abs(p.im)])) * 1.1;
  const point = (re: number, im: number) => [180 + re / extent * 145, 180 - im / extent * 145], selected = orbit[Math.min(scene.frame, orbit.length - 1)], marker = point(selected.re, selected.im);
  return <figure className={styles.orbitChart}><figcaption>{locale === "zh" ? "z 平面中的迭代轨道" : "The orbit in the z plane"}</figcaption><svg viewBox="0 0 360 360" role="img" aria-label={locale === "zh" ? "复数迭代轨道与当前步" : "Complex orbit and selected step"}>
    <circle cx="180" cy="180" r={145 / extent * 2} fill="none" stroke="#8aaabd25" strokeDasharray="3 6"/><path d="M25,180H335M180,25V335" stroke="#8aaabd66"/>
    <polyline points={orbit.map(p => point(p.re, p.im).join(",")).join(" ")} fill="none" stroke="#86d8cd" strokeWidth="1.8"/>
    {orbit.map(p => { const at = point(p.re, p.im); return <circle key={p.n} cx={at[0]} cy={at[1]} r="2.6" fill="#b3d4ea"/>; })}
    <circle cx={marker[0]} cy={marker[1]} r="6" fill="#f3ca8e"/><text x="326" y="173" fill="#bdcfd8" fontSize="13">Re</text><text x="189" y="35" fill="#bdcfd8" fontSize="13">Im</text><text x="25" y="348" fill="#bdcfd8" fontSize="12">±{extent.toPrecision(3)}</text><text x="270" y="348" fill="#f3ca8e" fontSize="13">n = {selected.n}</text>
  </svg></figure>;
}
