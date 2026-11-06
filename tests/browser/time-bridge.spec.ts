import {expect,test} from "./fixtures";
import {calendarText,decodeMeet,encodeMeet,inWindow,localParts,meetCities,meetDefault,meetMemo,meetPlan,meetPresets,meetingCalendar,meetingCsv,parseMinute,referenceStart,validMeetDate,type MeetState} from "../../lib/cross-city-time";
import {discussionPath} from "../../lib/community";

test("the reference day, fractional offsets and previous local dates are explicit",()=>{
  expect(new Date(referenceStart("2026-11-07")).toISOString()).toBe("2026-11-06T16:00:00.000Z");
  const base=meetPlan(meetDefault);
  expect(base.matches).toHaveLength(9);
  expect(base.selected.covered).toBe(4);
  expect(new Date(base.selected.start).toISOString()).toBe("2026-11-07T12:00:00.000Z");
  const t=Date.parse("2026-11-07T04:00:00Z");
  expect(localParts(t,"Asia/Kathmandu")).toMatchObject({minute:585,offset:345});
  expect(localParts(t,"Asia/Kolkata")).toMatchObject({minute:570,offset:330});
  expect(localParts(t,"America/New_York").date).toBe("2026-11-06");
  for(const city of meetCities)expect(Number.isFinite(localParts(t,city.zone).offset)).toBe(true);
});

test("full-window checks handle midnight, exclusive ends and empty windows",()=>{
  const state:MeetState={date:"2026-11-07",duration:60,slot:50,members:[
    {city:"singapore",from:0,until:1425},{city:"ithaca",from:1320,until:120},
  ]};
  const p=meetPlan(state);
  expect(p.selected.covered).toBe(2);
  expect(localParts(p.selected.start,"America/New_York")).toMatchObject({date:"2026-11-06",minute:1410});
  expect(localParts(p.selected.end,"America/New_York")).toMatchObject({date:"2026-11-07",minute:30});
  const ordinary:MeetState={...state,slot:36,members:[{city:"singapore",from:540,until:600},{city:"beijing",from:540,until:600}]};
  expect(meetPlan(ordinary).selected.covered).toBe(2);
  expect(meetPlan({...ordinary,slot:37}).selected.covered).toBe(0);
  expect(meetPlan({...ordinary,members:ordinary.members.map(m=>({...m,until:m.from}))}).matches).toHaveLength(0);
  expect(parseMinute("09:15")).toBe(555);
  expect(parseMinute("09:07")).toBeNull();
  expect(parseMinute("24:00")).toBeNull();
});

test("spring and autumn preserve elapsed duration and inspect repeated-hour interiors",()=>{
  const spring=meetPlan(meetPresets[2].state),fall=meetPlan(meetPresets[3].state);
  expect(spring.selected.end-spring.selected.start).toBe(3600000);
  expect(localParts(spring.selected.start,"America/New_York")).toMatchObject({minute:90,offset:-300});
  expect(localParts(spring.selected.end,"America/New_York")).toMatchObject({minute:210,offset:-240});
  expect(localParts(fall.selected.start,"America/New_York")).toMatchObject({minute:90,offset:-240});
  expect(localParts(fall.selected.end,"America/New_York")).toMatchObject({minute:90,offset:-300});
  const restricted:MeetState={...structuredClone(meetPresets[3].state),slot:55};
  restricted.members[1]={...restricted.members[1],from:90,until:120};
  const r=meetPlan(restricted),member=restricted.members[1];
  expect(inWindow(localParts(r.selected.start,"America/New_York").minute,member)).toBe(true);
  expect(inWindow(localParts(r.selected.end,"America/New_York").minute,member)).toBe(true);
  expect(r.selected.inside[1]).toBe(false);
});

test("calendar text round-trips UTF-8 folding and fixed UTC event endpoints",()=>{
  const title=("跨城交流🎵, A; B\\C ").repeat(8)+"\r\nBEGIN:VEVENT";
  const ics=meetingCalendar(meetPresets[3].state,"zh",title,Date.parse("2026-11-07T00:00:00Z"));
  const unfolded=ics.replace(/\r\n[ \t]/g,"");
  expect(unfolded).toContain("DTSTART:20261101T053000Z");
  expect(unfolded).toContain("DTEND:20261101T063000Z");
  expect(unfolded).toContain("DTSTAMP:20261107T000000Z");
  expect(unfolded.match(/^BEGIN:VEVENT$/gm)).toHaveLength(1);
  expect(unfolded).not.toContain("TZID=");
  expect(unfolded).not.toContain("\uFFFD");
  for(const line of ics.split("\r\n"))expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  expect(calendarText("A\\B,C;D\nE")).toBe("A\\\\B\\,C\\;D\\nE");
  expect(ics.endsWith("\r\n")).toBe(true);
});

test("versioned parameters reject malformed states and exports retain full context",()=>{
  for(const p of meetPresets)expect(decodeMeet("?meet="+encodeURIComponent(encodeMeet(p.state)))).toEqual({state:p.state,invalid:false});
  for(const value of [
    "2|2026-11-07|60|80|singapore,0,60;beijing,0,60",
    "1|2026-02-30|60|80|singapore,0,60;beijing,0,60",
    "1|2026-11-07|60|95|singapore,0,60;beijing,0,60",
    "1|2026-11-07|60|80|singapore,0,60;singapore,0,60",
    "1|2026-11-07|60|80|unknown,0,60;beijing,0,60",
    "1|2026-11-07|60|80|singapore,7,60;beijing,0,60",
  ])expect(decodeMeet("?meet="+encodeURIComponent(value)).invalid).toBe(true);
  expect(validMeetDate("2028-02-29")).toBe(true);
  expect(validMeetDate("2026-02-29")).toBe(false);
  expect(validMeetDate("2041-01-01")).toBe(false);
  expect(discussionPath("/zh/life/time-bridge?meet=x")).toBe("/life/time-bridge");
  const csv=meetingCsv(meetDefault).trim().split("\r\n");
  expect(csv).toHaveLength(94);
  expect(csv[0]).toContain("full slot covered");
  expect(csv[0]).toContain("daily window");
  expect(meetMemo(meetDefault,"en","A comparison")).toContain("Daily availability windows");
});

for(const [locale,width,theme] of [["en",1440,"light"],["zh",390,"dark"],["en",390,"dark"],["zh",1440,"light"]] as const){
  test("city windows, clock changes and downloads in "+locale+" "+width,async({page})=>{
    await page.setViewportSize({width,height:1000});
    await page.addInitScript(theme=>localStorage.setItem("ronaldo-theme",theme),theme);
    await page.goto((locale==="zh"?"/zh":"")+"/life/time-bridge");
    await page.addStyleTag({content:"html {font-size:125%;}"});
    const lab=page.locator("#meet-lab"),presets=lab.getByRole("group",{name:locale==="zh"?"时间示例":"Time examples"}).getByRole("button");
    await expect(presets.first()).toBeEnabled();
    await expect(lab.getByTestId("meet-coverage")).toHaveText("4/4");
    await expect(lab.getByTestId("meet-matches")).toHaveText("9");
    await presets.nth(2).click();
    const clock=lab.locator("article").nth(1);
    await expect(clock).toContainText("01:30");
    await expect(clock).toContainText("03:30");
    await presets.nth(3).click();
    await expect(clock).toContainText("UTC−04:00");
    await expect(clock).toContainText("UTC−05:00");
    await expect(lab.getByTestId("meet-coverage")).toHaveText("3/3");
    await page.locator("#meet-title").fill("Private title, cross-city review");
    const [ics]=await Promise.all([page.waitForEvent("download"),lab.getByRole("button",{name:locale==="zh"?"下载日历文件 .ics":"Download calendar .ics"}).click()]);
    const fs=await import("node:fs/promises");
    const content=(await fs.readFile((await ics.path())!,"utf8")).replace(/\r\n[ \t]/g,"");
    expect(ics.suggestedFilename()).toBe("cross-city-2026-11-01-"+locale+".ics");
    expect(content).toContain("DTSTART:20261101T053000Z");
    expect(content).toContain("DTEND:20261101T063000Z");
    expect(content).toContain("Private title\\, cross-city review");
    expect(page.url()).not.toContain("Private");
    const [csv]=await Promise.all([page.waitForEvent("download"),lab.getByRole("button",{name:locale==="zh"?"导出全部候选 CSV":"Export all candidates CSV"}).click()]);
    expect((await fs.readFile((await csv.path())!,"utf8")).trim().split("\r\n")).toHaveLength(94);
    await page.locator("#meet-from-1").fill("01:30");
    await page.locator("#meet-until-1").fill("02:00");
    await page.locator("#meet-slot").press("ArrowRight");
    await expect(lab.getByTestId("meet-coverage")).toHaveText("2/3");
    await expect(page.locator("html")).toHaveAttribute("data-theme",theme);
    const language=lab.getByRole("link",{name:locale==="zh"?"保留参数，用 English 继续":"Keep settings and continue in 中文"});
    const href=await language.getAttribute("href");
    expect(decodeMeet(new URL(href!,"https://www.ronaldoli.com").search).state.slot).toBe(55);
    expect(await lab.evaluate(el=>[...el.querySelectorAll("*")].filter(item=>{
      if(item.closest("[data-meet-scroll]"))return false;
      const r=item.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1;
    }).length)).toBe(0);
  });
}

test("member controls, invalid links, zero matches and clipboard/download fallbacks work",async({page})=>{
  await page.goto("/life/time-bridge?meet=invalid");
  const lab=page.locator("#meet-lab");
  await expect(lab.getByRole("alert")).toBeVisible();
  await lab.getByRole("group",{name:"Time examples"}).getByRole("button").nth(2).click();
  await expect(lab.getByRole("alert")).toHaveCount(0);
  await lab.getByRole("button",{name:"Add a city",exact:true}).click();
  await expect(lab.locator("fieldset")).toHaveCount(4);
  await lab.getByRole("button",{name:"Remove city Beijing"}).click();
  await expect(lab.locator("fieldset")).toHaveCount(3);
  await page.locator("#meet-from-1").fill("01:00");
  await page.locator("#meet-until-1").fill("01:00");
  await expect(lab.getByTestId("meet-matches")).toHaveText("0");
  await lab.getByRole("button",{name:"Include near matches"}).click();
  await expect(lab.getByRole("button",{name:/cities covered/}).first()).toBeVisible();
  await page.reload();
  await expect(page.locator("#meet-from-1")).toHaveValue("01:00");
  await page.locator("#meet-title").fill("Keep this title private");
  await page.evaluate(()=>{
    Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{throw new Error("blocked");}}});
    URL.createObjectURL=()=>{throw new Error("blocked");};
  });
  await lab.getByRole("button",{name:"Copy current settings link"}).click();
  const fallback=lab.getByRole("textbox",{name:"Copyable content"});
  await expect(fallback).toHaveValue(/meet=/);
  expect(await fallback.inputValue()).not.toContain("Keep this title private");
  await lab.getByRole("button",{name:"Download calendar .ics"}).click();
  await expect(fallback).toHaveValue(/BEGIN:VCALENDAR/);
});

test("default city comparisons and all default candidate starts remain readable without scripts",async({browser})=>{
  const context=await browser.newContext({baseURL:"http://127.0.0.1:4173",javaScriptEnabled:false,viewport:{width:390,height:900}});
  try{for(const prefix of ["","/zh"]){
    const page=await context.newPage();await page.goto(prefix+"/life/time-bridge");
    await expect(page.getByRole("heading",{level:1})).toBeVisible();
    await expect(page.locator("#meet-lab").getByTestId("meet-matches")).toHaveText("9");
    await expect(page.locator("#meet-date")).toBeDisabled();
    await expect(page.locator("#meet-lab noscript p").first()).toContainText("JavaScript");
    await expect(page.locator("#meet-lab noscript p").last()).toContainText("22:00–23:00");
    await expect(page.locator("#meet-method-title")).toHaveCount(1);
    await page.close();
  }}finally{await context.close();}
});
