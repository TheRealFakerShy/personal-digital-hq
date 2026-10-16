import Link from "next/link";
import type { Locale } from "@/lib/site";
export function SignalDispatch({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const links = [{ kind: "work", href: "/work#workflow-notebook", en: ["Follow a requirement", "Change a condition. See a workflow respond."], zh: ["把需求变成可检验的行为", "改一个条件，看看流程如何回应。"] }, { kind: "formula-1", href: "/formula-1#race-weekend", en: ["Find the next race", "Put a race weekend on your clock."], zh: ["让下一个周末进入你的时间", "切换时区，查看赛程，加入日历。"] }, { kind: "life", href: "/contact#inquiry-desk", en: ["Start a conversation", "Turn a shared interest into a message."], zh: ["让共同兴趣开启一段交流", "从一个想法，写成一封来信。"] }];
  return <section className="signal-dispatch" aria-labelledby="signal-dispatch-title"><p className="eyebrow" id="signal-dispatch-title">{zh ? "从理解，到参与 / 三个入口" : "From understanding to participation / Three ways in"}</p><div>{links.map((item, index) => <Link key={item.href} href={`${zh ? "/zh" : ""}${item.href}`} data-dispatch-signal={item.kind}><small>0{index + 1}</small><strong>{item[locale][0]}</strong><p>{item[locale][1]}</p><span aria-hidden="true">↗</span><i aria-hidden="true"/></Link>)}</div></section>;
}
