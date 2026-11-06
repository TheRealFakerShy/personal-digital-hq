import {expect,test} from "./fixtures";
import {decodeFlow,encodeFlow,flowAt,flowCsv,flowDay,flowDefault,flowMemo,flowPresets,generatedRequests,requestAt,serviceFlow,simulateRequests} from "../../lib/service-flow";
import {discussionPath} from "../../lib/community";
import {navigationEntries,searchNavigation} from "../../lib/quick-navigation";

test("a hand-computed two-request queue includes rework and receiving waits",()=>{
  const r=simulateRequests({...flowDefault,prepareStaff:1,reviewStaff:1,prepareMinutes:10,reviewMinutes:20},[
    {id:1,arrival:0,repeat:true},{id:2,arrival:0,repeat:false},
  ]);
  expect(r.requests[0].visits.map(v=>[v.stage,v.ready,v.start,v.end])).toEqual([
    ["prepare",0,0,10],["review",10,10,30],["prepare",30,30,40],["review",40,50,70],
  ]);
  expect(r.requests[1].visits.map(v=>[v.stage,v.ready,v.start,v.end])).toEqual([
    ["prepare",0,10,20],["review",20,30,50],
  ]);
  expect(r.requests.map(x=>x.finished)).toEqual([70,50]);
  expect(r.averageCompleted).toBe(60);
  expect(requestAt(r.requests[0],40)).toMatchObject({state:"waiting",stage:"review"});
  expect(requestAt(r.requests[0],50)).toMatchObject({state:"working",stage:"review"});
  expect(requestAt(r.requests[0],70).state).toBe("done");
});

test("resource capacity, chronology, FIFO order and request conservation hold across a stress grid",()=>{
  for(const requests of [24,61,96])for(const rework of [0,31,50])for(const pattern of ["steady","burst"] as const){
    const settings={...flowDefault,requests,rework,pattern,prepareStaff:1,reviewStaff:2,prepareMinutes:15,reviewMinutes:25};
    const r=serviceFlow(settings);
    expect(r.repeated).toBe(Math.floor(requests*rework/100));
    expect(r.completed+r.unfinished).toBe(requests);
    expect(r.prepareBusy).toBeLessThanOrEqual(settings.prepareStaff*flowDay);
    expect(r.reviewBusy).toBeLessThanOrEqual(settings.reviewStaff*flowDay);
    for(const request of r.requests){
      expect(request.visits).toHaveLength(request.repeat?4:2);
      for(let i=0;i<request.visits.length;i++){
        const v=request.visits[i];
        expect(v.start).toBeGreaterThanOrEqual(v.ready);
        expect(v.ready).toBe(i===0?request.arrival:request.visits[i-1].end);
      }
      expect(request.finished).toBe(request.visits.at(-1)!.end);
    }
    for(const stage of ["prepare","review"] as const){
      const visits=r.requests.flatMap(r=>r.visits).filter(v=>v.stage===stage).sort((a,b)=>a.start-b.start||a.worker-b.worker);
      expect(visits.map(v=>v.order)).toEqual(visits.map(v=>v.order).sort((a,b)=>a-b));
      for(let worker=0;worker<(stage==="prepare"?settings.prepareStaff:settings.reviewStaff);worker++){
        const assigned=visits.filter(v=>v.worker===worker);
        for(let i=1;i<assigned.length;i++)expect(assigned[i].start).toBeGreaterThanOrEqual(assigned[i-1].end);
      }
    }
    for(let minute=0;minute<=flowDay;minute+=15){
      const counts=flowAt(r,minute);
      expect(Object.values(counts).reduce((a,b)=>a+b,0)).toBe(requests);
      expect(counts.prepareWorking).toBeLessThanOrEqual(settings.prepareStaff);
      expect(counts.reviewWorking).toBeLessThanOrEqual(settings.reviewStaff);
    }
  }
});

test("closing-time cost and elapsed-time measures keep unfinished work visible",()=>{
  const baseline=serviceFlow(flowDefault),fast=serviceFlow(flowPresets[1].settings),capacity=serviceFlow(flowPresets[2].settings);
  expect(fast.completed).toBe(baseline.completed);
  expect(capacity.completed).toBeGreaterThan(baseline.completed);
  expect(capacity.cost).toBeGreaterThan(baseline.cost);
  expect(baseline.unfinished).toBeGreaterThan(0);
  expect(baseline.averagePendingAge).toBeGreaterThan(0);
  expect(baseline.clearAt).toBeGreaterThan(flowDay);
  const late=simulateRequests(flowDefault,[{id:1,arrival:479,repeat:false}]);
  expect(late.completed).toBe(0);
  expect(late.costPerCompleted).toBeNull();
  expect(late.averageCompleted).toBeNull();
  expect(late.averagePendingAge).toBe(1);
  expect(late.prepareBusy).toBe(1);
  expect(late.reviewBusy).toBe(0);
  const memo=flowMemo(capacity,"en",baseline);
  expect(memo).toContain("Pinned comparison");
  expect(memo).toContain("prepare_staff=2; review_staff=1");
  const csv=flowCsv(baseline).trim().split("\r\n");
  expect(csv).toHaveLength(1+baseline.requests.length*2+baseline.repeated*2);
  expect(csv[0]).toContain("complete_by_480");
});

test("versioned settings reject malformed links and preserve every valid setting",()=>{
  for(const preset of flowPresets){
    const state={...preset.settings,pattern:"burst" as const};
    expect(decodeFlow("?flow="+encodeFlow(state))).toEqual({settings:state,invalid:false});
    expect(generatedRequests(state)).toEqual(generatedRequests(state));
  }
  for(const value of ["2.60.2.1.6.12.30.steady","1.999.2.1.6.12.30.steady","1.60.0.1.6.12.30.steady","1.60.2.1.NaN.12.30.steady","1.60.2.1.6.12.30.random","1.60.2.1.6.12.30.steady.extra"]){
    expect(decodeFlow("?flow="+value)).toEqual({settings:flowDefault,invalid:true});
  }
  expect(discussionPath("/zh/work/service-flow?flow=anything")).toBe("/work/service-flow");
  for(const locale of ["en","zh"] as const)expect(searchNavigation(navigationEntries(locale),"service flow")).toEqual(expect.arrayContaining([expect.objectContaining({id:"service-flow"})]));
});

for(const [locale,width,theme] of [["en",1440,"light"],["zh",390,"dark"],["en",390,"dark"],["zh",1440,"light"]] as const){
  test("replay, request trace, pinned comparison and exports in "+locale+" "+width,async({page})=>{
    await page.setViewportSize({width,height:1000});
    await page.addInitScript(theme=>localStorage.setItem("ronaldo-theme",theme),theme);
    await page.goto((locale==="zh"?"/zh":"")+"/work/service-flow");
    await page.addStyleTag({content:"html {font-size:125%;}"});
    const lab=page.locator("#flow-lab"),presets=lab.getByRole("group",{name:locale==="zh"?"实验预设":"Experiment presets"}).getByRole("button");
    await expect(presets.first()).toBeEnabled();
    await expect(lab.getByTestId("flow-completed")).toHaveText("29");
    await lab.getByRole("button",{name:locale==="zh"?"固定当前方案":"Pin current scenario",exact:true}).click();
    await presets.nth(2).click();
    await expect(lab.getByTestId("flow-completed")).toHaveText("59");
    const tables=lab.getByRole("table");
    await expect(tables.last().locator("tbody tr").first().getByRole("cell")).toHaveText(["59","29"]);
    await lab.getByRole("button",{name:locale==="zh"?"回到开门时":"Back to opening"}).click();
    await expect(page.locator("#flow-minute")).toHaveValue("0");
    await lab.getByRole("button",{name:locale==="zh"?"前进 15 分钟":"Step 15 minutes"}).click();
    await expect(page.locator("#flow-minute")).toHaveValue("15");
    await page.locator("#flow-request-1").focus();
    for(let i=0;i<3;i++)await page.keyboard.press("ArrowRight");
    await expect(page.locator("#flow-request-4")).toBeFocused();
    await expect(page.locator("#flow-trace li")).toHaveCount(4);
    await page.locator("#flow-request-4").click();
    await expect(page.locator("#flow-trace-title")).toBeFocused();
    await expect(lab.getByRole("link",{name:locale==="zh"?"保留参数，用 English 继续":"Keep settings and continue in 中文"})).toHaveAttribute("href",(locale==="zh"?"":"/zh")+"/work/service-flow?flow=1.60.2.2.6.12.30.steady#flow-lab-title");
    const [csv]=await Promise.all([page.waitForEvent("download"),lab.getByRole("button",{name:locale==="zh"?"导出逐请求 CSV":"Export request trace CSV"}).click()]);
    const fs=await import("node:fs/promises");
    const csvText=await fs.readFile((await csv.path())!,"utf8");
    expect(csvText.trim().split("\r\n")).toHaveLength(157);
    expect(csvText).toContain("complete_by_480");
    const [memo]=await Promise.all([page.waitForEvent("download"),lab.getByRole("button",{name:locale==="zh"?"下载实验记录":"Download experiment notes"}).click()]);
    const memoText=await fs.readFile((await memo.path())!,"utf8");
    expect(memoText).toContain("review_staff=2");
    expect(memoText).toContain("review_staff=1");
    await expect(page.locator("html")).toHaveAttribute("data-theme",theme);
    expect(await lab.evaluate(el=>[...el.querySelectorAll("*")].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1;}).length)).toBe(0);
  });
}

test("parameter restoration, reduced motion, replay and recovery paths work",async({page})=>{
  await page.goto("/work/service-flow?flow=invalid");
  const lab=page.locator("#flow-lab");
  await expect(lab.getByRole("alert")).toBeVisible();
  await lab.getByRole("group",{name:"Experiment presets"}).getByRole("button").nth(1).click();
  await expect(lab.getByRole("alert")).toHaveCount(0);
  await expect(page).toHaveURL(/flow=1\.60\.2\.1\.3\.12\.30\.steady/);
  await page.reload();
  await expect(page.locator("#flow-prepareMinutes")).toHaveValue("3");
  await expect(lab.getByRole("button",{name:"Play the day"})).toBeEnabled();
  await lab.getByRole("button",{name:"Play the day"}).click();
  await expect.poll(async()=>Number(await page.locator("#flow-minute").inputValue())).toBeGreaterThan(0);
  await lab.getByRole("button",{name:"Pause replay"}).click();
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(lab.getByRole("button",{name:"Play the day"})).toBeDisabled();
  await page.evaluate(()=>{
    Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{throw new Error("blocked");}}});
    URL.createObjectURL=()=>{throw new Error("blocked");};
  });
  await lab.getByRole("button",{name:"Copy settings link"}).click();
  await expect(lab.getByRole("textbox",{name:"Copyable content"})).toHaveValue(/flow=1\.60\.2\.1\.3\.12\.30\.steady/);
  await lab.getByRole("button",{name:"Download experiment notes"}).click();
  await expect(lab.getByRole("textbox",{name:"Copyable content"})).toHaveValue(/Original website-authored fictional exercise/);
});

test("both editions preserve defaults, source context and event traces without scripts",async({browser})=>{
  const context=await browser.newContext({baseURL:"http://127.0.0.1:4173",javaScriptEnabled:false,viewport:{width:390,height:900}});
  try{for(const prefix of ["","/zh"]){
    const page=await context.newPage();await page.goto(prefix+"/work/service-flow");
    await expect(page.getByRole("heading",{level:1})).toBeVisible();
    await expect(page.locator("#flow-lab").getByTestId("flow-completed")).toHaveText("29");
    await expect(page.locator("#flow-requests-title")).toHaveCount(1);
    await expect(page.locator("#flow-trace li")).toHaveCount(2);
    await expect(page.locator("#flow-minute")).toBeDisabled();
    await expect(page.locator("#flow-lab noscript p")).toContainText("JavaScript");
    await expect(page.locator("#flow-method-title")).toHaveCount(1);
    await page.close();
  }}finally{await context.close();}
});
