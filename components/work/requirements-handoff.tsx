import type { Locale } from "@/lib/site";
export function RequirementsHandoff({locale}:{locale:Locale}){
  const zh=locale==="zh";
  const items=zh?[
    ["口径由谁确认？","管理层、财务、人事行政和开发测试，关心的问题并不相同。把待确认的定义与负责确认的人写在一起，下一位接手的人才知道该找谁继续。"],
    ["几份材料对得上吗？","字段字典里的约束，应该能在原型、计算流程和验收样例里找到对应。改动一个条件后，沿着同一个字段逐项核对，比只更新一段说明更稳妥。"],
    ["例外出现后，谁接手？","权限和例外规则需要落到操作上：谁能发起、谁能查看或修改、缺少信息怎样退回，以及后续处理需要留下什么记录。"],
    ["结果怎样反馈回来？","把输入、预期路径和实际表现放在一起，反馈才容易定位。再注明涉及哪版规则、还有什么待确认，方便下一轮修改与复测。"],
  ]:[
    ["Who confirms the meaning?","Management, finance, HR and implementation teams bring different questions. Keeping an open definition beside the person who can confirm it gives the next owner a practical way to continue."],
    ["Do the materials agree?","A field constraint should connect to the prototype, calculation flow and acceptance examples. After changing a condition, trace the field across those materials rather than updating only the prose."],
    ["Who takes the exception?","Permissions and exceptions need an operational next step: who can start, view or amend a request, how incomplete information is returned, and what record the next person needs."],
    ["How does feedback return?","Put the input, expected route and observed behaviour together. Add the rule version and any open question so the next change and retest have a clear starting point."],
  ];
  return <section className="requirements-handoff case-desk" aria-labelledby="requirements-handoff-title"><header><p className="eyebrow">{zh?"交接与复盘 / 让下一步有据可循":"HANDOFF & REVIEW / LEAVE A WAY FORWARD"}</p><h2 id="requirements-handoff-title" tabIndex={-1} data-reading-section="">{zh?"交接前，把这四个问题留清楚。":"Four questions to leave clear at handoff."}</h2><p>{zh?"这段实习既涉及需求材料，也涉及口径确认、开发交底、问题反馈和提测跟进。现在回看，我会用下面四个问题，检查一份需求是否已经方便别人接手。":"The role covered requirements material, clarification, development handoff, feedback and testing follow-up. Looking back, these are four questions I would use to review whether someone else can continue the work."}</p></header><ol>{items.map(([title,body],i)=><li key={title}><span aria-hidden="true">0{i+1}</span><div><h3>{title}</h3><p>{body}</p></div></li>)}</ol></section>;
}
