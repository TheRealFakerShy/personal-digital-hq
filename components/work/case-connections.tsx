import Link from "next/link";
import {ProjectRouteDesk} from "./project-route-desk";
import type {Locale} from "@/lib/site";
import {workCaseConnections,workConnectionsHeading,type WorkCaseId} from "@/lib/work-case-connections";

export function CaseConnections({locale,current}:{locale:Locale;current?:WorkCaseId}){
  if(!current)return <ProjectRouteDesk locale={locale}/>;
  const zh=locale==="zh",prefix=zh?"/zh":"",cases=workCaseConnections.filter(c=>c.id!==current);
  return <section className={`work-case-connections${current?" work-case-connections--related":""}`} id="work-case-connections" aria-labelledby="work-case-connections-title" data-motion-scene="section"><header><p className="eyebrow">{zh?"案例之间 / 带着问题继续读":"Between cases / Carry the question forward"}</p><h2 id="work-case-connections-title">{current?(zh?"接下来，换一个项目看看。":"Take the question into another project."):workConnectionsHeading[locale]}</h2><p>{zh?"三个项目面对的问题不同：数据能支持什么、规则能否落实、不同团队如何协作。顺着你关心的问题，可以继续读到具体的方法与例子。":"These projects ask different questions: what the data supports, how a rule can be implemented, and how teams connect their decisions. Follow the question that interests you into the working examples."}</p><Link className="case-evidence-link" href={`${prefix}/work/evidence-studio`}>{zh?"从数据到下一步：进入证据准备台":"From the data to the next question: open the evidence studio"} ↗</Link></header><div className="case-connection-grid">{cases.map(c=><Link key={c.id} href={`${prefix}${c.path}`}><span className="eyebrow">{c[locale].focus}</span><h3>{c[locale].title}</h3><strong>{c[locale].question}</strong><p>{c[locale].connection}</p><span className="case-connection-action">{c[locale].link} <b aria-hidden="true">↗</b></span></Link>)}</div></section>;
}
