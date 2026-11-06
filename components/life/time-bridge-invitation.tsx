import Link from "next/link";
import type {Locale} from "@/lib/site";
import s from "./time-bridge.module.css";
export function TimeBridgeInvitation({locale}:{locale:Locale}){
 const zh=locale==="zh";
 return <section className={s.invitation} aria-labelledby="time-bridge-entry-title"><p className="eyebrow">{zh?"跨城时间 / 同一刻的不同日常":"CROSS-CITY TIME / SEVERAL LOCAL DAYS"}</p><h2 id="time-bridge-entry-title" tabIndex={-1}>{zh?"新加坡的晚上，另一座城几点？":"An evening here. What time is it there?"}</h2><p>{zh?"选两至四座城市，填写当地可用时段，寻找一段完整的共同窗口。跨午夜、夏令时和半小时时差都放在对照里，再把选中的时间下载到日历。":"Choose two to four cities, enter local availability and find a complete shared window. Keep overnight dates, daylight-saving changes and fractional-hour offsets visible, then take the selected interval into a calendar."}</p><Link href={(zh?"/zh":"")+"/life/time-bridge"}>{zh?"打开跨城时间工作台":"Open the cross-city time workspace"} ↗</Link></section>;
}
