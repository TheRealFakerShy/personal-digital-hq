import { expect, test } from "./fixtures";
test("closing a link changes flow, comparison restores A and export keeps the network",async({page})=>{
  await page.goto("/explore/network-weave");
  const console=page.locator("#weave-console");
  await expect(console.getByLabel("Scenario")).toBeEnabled();
  const initial=await console.locator("strong").first().textContent();
  await console.getByLabel("Close link 1",{exact:true}).check();
  await expect(console.locator("strong").first()).not.toHaveText(initial!);
  await console.getByRole("button",{name:"Restore A",exact:true}).click();
  await expect(console.getByLabel("Close link 1",{exact:true})).not.toBeChecked();
  await console.getByText("Scan single-link failures").click();
  await expect(console.getByRole("region",{name:"Single-link failure scan"}).locator("tbody tr")).toHaveCount(8);
  await console.getByLabel("Upgrade link 1",{exact:true}).check();
  await console.getByRole("button",{name:"Pin current as A"}).click();
  await console.getByRole("button",{name:"Reset scenario"}).click();
  await console.getByRole("button",{name:"Restore A",exact:true}).click();
  await expect(console.getByLabel("Upgrade link 1",{exact:true})).toBeChecked();
  const download=page.waitForEvent("download");
  await console.getByRole("button",{name:"Export CSV"}).click();
  expect((await download).suggestedFilename()).toBe("network-weave.csv");
  await console.getByRole("button",{name:"Share network",exact:true}).click();
  await expect(console.getByLabel("Network link")).toHaveValue(/net=1\.0\.x\.0/);
  await console.getByRole("link",{name:"用中文继续"}).click();
  await expect(console.getByLabel("升级链路 1",{exact:true})).toBeChecked();
  await page.reload();
  await expect(console.getByLabel("升级链路 1",{exact:true})).toBeChecked();
});
test("all scenarios fit enlarged text and show their static graph when animation is reduced",async({page})=>{
  for(const locale of ["","/zh"]){
    await page.setViewportSize({width:320,height:850});
    await page.goto(locale+"/explore/network-weave");
    const picker=page.locator("#weave-console select");
    await expect(picker).toBeEnabled();
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.evaluate(()=>{document.documentElement.style.fontSize="125%";});
    for(let i=0;i<6;i++){
      await picker.selectOption(String(i));
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
      await expect(page.locator("canvas")).toBeVisible();
    }
  }
});
test("no-script readers can inspect every network and route to the next experiment",async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  try{
    const page=await context.newPage();
    await page.goto("http://127.0.0.1:4173/zh/explore/network-weave");
    await expect(page.locator("#weave-cases article")).toHaveCount(6);
    for(const item of await page.locator("#weave-cases details").all()){
      await item.locator("summary").click();
      await expect(item.locator("ol")).toBeVisible();
    }
    await expect(page.locator('a[href="/zh/explore/resilience"]')).toBeVisible();
  }finally{await context.close();}
});
