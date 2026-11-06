import Link from "next/link";
import type {Locale} from "@/lib/site";
import s from "./service-flow.module.css";
const contexts={
  ocbc:{en:"The proposal follows a resolved request across teams. Try a fictional day of preparation, receiving and repeat visits, and compare the backlog with the staffing cost.",zh:"方案把已解决请求放在跨团队口径下。换到一个虚构营业日，观察准备、接收与返工怎样形成积压，再把人手和成本一起比较。"},
  upclose:{en:"Booking, attendance and completion each need a handoff. Explore the general queue problem in a separate fictional model, keeping its assumptions apart from the UpClose pilot.",zh:"预约、到场和完成，各有需要接住的环节。用另一个虚构模型观察排队与返工，再回到 UpClose 的试点问题，分别检验各自的假设。"},
  delivery:{en:"The delivery desk schedules project activities and shared people. Add a different view: requests arriving through a day, two teams, and one possible full repeat.",zh:"交付实验安排项目工作与共享人手。再换一个时间视角：请求在一天里陆续到达，经过两组人员，还可能完整返工一次。"},
};
export function ServiceFlowInvitation({locale,context}:{locale:Locale;context:keyof typeof contexts}){
 const zh=locale==="zh";
 return <aside className={s.invitation}><p className="eyebrow">{zh?"本站原创延伸 / 服务流实验室":"WEBSITE-AUTHORED EXTENSION / SERVICE FLOW LAB"}</p><h3>{zh?"下一步完成了，整件事呢？":"One step finished. What about the request?"}</h3><p>{contexts[context][locale]}</p><Link href={(zh?"/zh":"")+"/work/service-flow#flow-lab-title"}>{zh?"追踪请求、回放一天，再作对照":"Follow a request, replay the day and compare"} ↗</Link></aside>;
}
