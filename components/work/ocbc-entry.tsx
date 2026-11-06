import Link from "next/link";
import type {Locale} from "@/lib/site";
import s from "./ocbc.module.css";
export function OcbcEntry({locale}:{locale:Locale}) {
  const zh=locale==="zh";
  return <section className={s.entry} aria-labelledby="ocbc-entry-title" data-motion-scene="section"><div><p className="eyebrow">NUS / DIGITAL TRANSFORMATION</p><h2 id="ocbc-entry-title">{zh?"数字化之后，价值怎样发生？":"Digital capability. What earns the return?"}</h2><p>{zh?"回看 OCBC 小组方案：服务请求、真实可避免的费用、年度效果与一次性现金。再用两站点推演，检查数字和服务是否一起过关。":"Read the OCBC team proposal through resolved requests, avoidable expenses, annual effects and one-time cash. Then test both economics and service conditions in a two-site rehearsal."}</p><Link href={(zh?"/zh":"")+"/work/ocbc"}>{zh?"阅读案例与试点推演":"Read the case & rehearse the pilot"} ↗</Link><p><Link href={(zh?"/zh":"")+"/work/service-flow"}>{zh?"延伸：回放请求的排队与返工":"Extend the case: replay queues and rework"} ↗</Link></p></div><div className={s.entryMark} aria-hidden="true"><span>CAPABILITY → VALUE</span><strong>01 / 03</strong><small>{zh?"我的参与 / 团队三条主线":"MY INITIATIVE / THREE TEAM INITIATIVES"}</small></div></section>;
}
