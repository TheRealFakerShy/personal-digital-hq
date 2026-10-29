import Link from "next/link";
import type {Locale} from "@/lib/site";
export function UpCloseEntry({locale}:{locale:Locale}) {
  const zh=locale==="zh";
  return <section className="upclose-entry" aria-labelledby="upclose-entry-title" data-motion-scene="section"><div><p className="eyebrow">NUS / UPCLOSE / {zh?"团队产品与品牌方案":"TEAM PRODUCT & BRAND CONCEPT"}</p><h2 id="upclose-entry-title">{zh?"职位名称之外，工作是什么样？":"What happens beyond a job title?"}</h2><p>{zh?"从 69 份问卷，到六阶段职业探索。读团队怎样处理经验、接触机会与下一步判断，也准备一份自己的会谈提问单。":"From 69 survey responses to six stages of career exploration. Read how the team connects first-hand insight, access and follow-through, then prepare a conversation of your own."}</p><Link href={`${zh?"/zh":""}/work/upclose`}>{zh?"走近 UpClose":"Explore UpClose"} ↗</Link></div><div className="upclose-entry-mark" aria-hidden="true"><span>UpClose</span><strong>69 → 6</strong><small>{zh?"问卷回答 / 探索阶段":"RESPONSES / STAGES"}</small></div></section>;
}
