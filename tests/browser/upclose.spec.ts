import {readFile} from "node:fs/promises";
import {test,expect} from "./fixtures";
import {careerBrief,evidencePercent,inquiryFocus,upcloseEvidence,upcloseProgrammes,upcloseJourney} from "../../lib/upclose";
import {readingItem} from "../../lib/reading-catalogue";
import {discussionPath} from "../../lib/community";
import {filterDirectory} from "../../lib/content-directory";
import {noteFor,noteNext} from "../../lib/life-notes";

test("@logic UpClose retains the report's distinct denominators, consent categories and programme timings",()=>{
  const access=upcloseEvidence.find(item=>item.id==="access")!,ai=upcloseEvidence.find(item=>item.id==="ai")!;
  expect(access.facts.map(f=>[f.count,f.denominator])).toEqual([[6,68],[3,68]]);
  expect(evidencePercent(3,68)).toBe("4.4%");expect(ai.facts.map(f=>[f.count,f.denominator])).toEqual([[54,69],[27,69]]);
  expect(upcloseProgrammes.map(item=>[item.id,item.sessions*item.hoursPerSession,item.preference])).toEqual([["sprint",6,26],["deep-dive",6,30],["reform",12,13]]);
  expect(upcloseProgrammes.reduce((sum,item)=>sum+item.preference,0)).toBe(69);expect(upcloseJourney).toHaveLength(6);
  for(const item of upcloseEvidence){expect(item.source).toContain("Table A2.");for(const fact of item.facts){expect(Number.isInteger(fact.count)).toBe(true);expect(fact.count).toBeLessThanOrEqual(fact.denominator);}}
});
test("@logic preparation follows the selected question in either language, with bounded user text",()=>{
  for(const locale of ["en","zh"] as const)for(const focus of Object.keys(inquiryFocus) as (keyof typeof inquiryFocus)[])for(const programme of upcloseProgrammes){
    const text=careerBrief({locale,focus,programme:programme.id,role:"A role\nwith context",question:"One question"});
    expect(text).toContain("A role with context");expect(text).toContain(programme.name);expect(text).toContain(inquiryFocus[focus].questions[locale][0]);expect(text).toContain("One question");
  }
  const text=careerBrief({locale:"en",focus:"reality",programme:"sprint",role:"r".repeat(100),question:"q".repeat(400)});expect(text).not.toContain("r".repeat(81));expect(text).not.toContain("q".repeat(301));
});
test("@logic the case and note share existing discovery, discussion and reading routes",()=>{
  expect(readingItem("upclose")?.path).toBe("/work/upclose");expect(discussionPath("/zh/work/upclose")).toBe("/work/upclose");
  expect(filterDirectory("work","职业 UpClose").map(item=>item.id)).toContain("upclose");
  const note=noteFor("beyond-the-job-title")!;expect(noteNext(note)).toBe("/work/upclose");expect(note.en.paragraphs).toHaveLength(note.zh.paragraphs.length);
});

for(const prefix of ["","/zh"]){
  test("Evidence filters and a personal conversation brief work together "+(prefix||"en"),async({page},testInfo)=>{
    const zh=!!prefix;await page.goto(prefix+"/work/upclose");await expect(page.locator(".upclose-finding")).toHaveCount(7);
    await page.locator(".upclose-filters button").last().click();await expect(page.locator(".upclose-finding")).toHaveCount(1);await expect(page.locator('[data-finding="privacy"]')).toContainText("39 / 69");
    await page.locator(".upclose-filters button").first().click();await expect(page.locator(".upclose-finding")).toHaveCount(7);
    await page.locator("[data-brief-role]").fill(zh?"产品经理 <script>":"Product manager <script>");
    await page.locator(".upclose-brief fieldset button").last().click();await page.locator("[data-brief-programme]").selectOption("reform");await page.locator("[data-brief-question]").fill(zh?"最难交接的事情是什么？":"What is the hardest handoff?");
    const brief=page.locator("[data-career-brief]");await expect(brief).toContainText("<script>");await expect(brief).toContainText(zh?"12 小时":"12 hours");await expect(brief).toContainText(zh?"最难交接":"hardest handoff");
    const downloadEvent=page.waitForEvent("download");await page.locator(".upclose-brief-actions a").click();const download=await downloadEvent;const target=testInfo.outputPath("brief.txt");await download.saveAs(target);const content=await readFile(target,"utf8");expect(content).toContain(zh?"产品经理 <script>":"Product manager <script>");expect(content).toContain(zh?"职业会谈准备单":"Career conversation brief");
    await page.evaluate(()=>{Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async(text:string)=>{document.body.dataset.copiedBrief=text;}}});});await page.locator(".upclose-brief-actions button").click();await expect(page.locator(".upclose-feedback")).toContainText(zh?"准备单已复制":"Brief copied");await expect(page.locator("body")).toHaveAttribute("data-copied-brief",content);
    await page.evaluate(()=>{Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{throw Error("blocked");}}});});await page.locator(".upclose-brief-actions button").click();await expect(page.locator(".upclose-feedback")).toContainText(zh?"未能复制":"Copy did not finish");
    await page.reload();await expect(page.locator("[data-brief-role]")).toHaveValue("");
    await page.goto(prefix+"/work");await page.locator(".upclose-entry a").click();await expect(page).toHaveURL(new RegExp(prefix+"/work/upclose$"));
    await page.locator('.upclose-onward a[href="'+prefix+'/life/notes/beyond-the-job-title"]').click();await expect(page.locator(".note-paragraph")).toHaveCount(7);
  });
  test("The case stays complete at narrow widths, larger text and without scripts "+(prefix||"en"),async({page,browser})=>{
    const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
    for(const width of [1440,768,375]){await page.setViewportSize({width,height:1000});await page.goto(prefix+"/work/upclose");await page.evaluate(()=>{document.documentElement.style.fontSize="125%";});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);await expect(page.locator(".upclose-journey > li")).toHaveCount(6);await expect(page.locator(".upclose-programmes article")).toHaveCount(3);}
    expect(errors).toEqual([]);const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const plain=await context.newPage();await plain.goto(prefix+"/work/upclose");await expect(plain.locator(".upclose-finding")).toHaveCount(7);await expect(plain.locator(".upclose-filters button").first()).toBeDisabled();await expect(plain.locator(".upclose-brief-actions a")).toHaveAttribute("href",/^data:text\/plain/);await context.close();
  });
}

test("A disclosure opened before hydration survives initialisation",async({page})=>{
  let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route("**/_next/**/*.js",async route=>{await gate;await route.fallback();});
  try{
    await page.goto("/work",{waitUntil:"commit"});const menu=page.locator('[data-mega="work"]');await menu.locator("summary").click();await expect(menu).toHaveAttribute("open","");
    release();await expect(menu.locator(".mega-edition button")).toBeVisible();await expect(menu).toHaveAttribute("open","");
  }finally{release();}
});
