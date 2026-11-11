import {test,expect} from './fixtures';

const race='/formula-1/the-cost-of-a-stop';

test('English Skyfrond and Chinese fish links are localized, labeled, and open independently',async({page})=>{
  for(const prefix of ['', '/zh']) {
    await page.goto(prefix+'/gaming/windows-and-chance');
    await expect(page.locator('#fishing-story-title')).toContainText(prefix?'碧空之心':'Skyfrond');
    await expect(page.locator('.context-links a')).toHaveCount(prefix ? 7 : 5);
    await expect(page.locator('.context-links a[href="https://fish.ffmomola.com/#/wiki/fishing/spot/315/fish/52009"]')).toHaveAttribute('target','_blank');
    for(const link of await page.locator('.context-links a').all()) {
      await expect(link).toHaveAttribute('rel','noopener noreferrer');
      await expect(link.locator('.sr-only')).toContainText(prefix?'新标签页':'new tab');
    }
  }
});

test('Atlas filters real stories and preserves language when entering a case',async({page})=>{
  await page.goto('/explore');await expect(page.locator('.atlas-card')).toHaveCount(3);
  await page.getByRole('button',{name:'Chance 01',exact:true}).click();
  await expect(page.locator('.atlas-card')).toHaveCount(1);await expect(page.locator('.atlas-result')).toHaveText('1 published story');
  await page.getByRole('button',{name:'All signals 03',exact:true}).click();
  await expect(page.locator('.atlas-card')).toHaveCount(3);
  await page.locator('.language-menu summary').click();await page.locator('.language-link').click();
  await expect(page).toHaveURL('/zh/explore');
  await page.locator('.atlas-card[data-signal="gaming"]').click();
  await expect(page).toHaveURL('/zh/gaming/windows-and-chance');
});

test('Sensitivity map is keyboard inspectable, applies a cell to B and preserves fixed A',async({page})=>{
  await page.goto(race);await page.getByRole('button',{name:'Pin current as A'}).click();
  const map=page.locator('.sensitivity-scroll');await expect(map.locator('button')).toHaveCount(42);
  const tabstop=map.locator('button[tabindex="0"]');await tabstop.focus();
  await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
  await expect(page.locator('#strategy-pace')).toHaveValue('1');await expect(page.locator('#strategy-pit')).toHaveValue('20');
  await expect(page.locator('.strategy-reference dl')).toContainText('0.7 s');
  await expect(page.locator('[data-result="comparison"]')).toHaveText('6.6 s quicker');
  await expect(map.locator('button[aria-pressed="true"]')).toHaveCount(1);
  await page.locator('#strategy-laps').focus();await page.keyboard.press('Home');
  await expect(page.locator('.sensitivity-threshold output')).toContainText('4.32');
});

test('Scene choreography enhances visible scenes, responds to scrolling and resets for reduced motion',async({page})=>{
  await page.goto('/formula-1');
  await expect(page.locator('.pillar-hero')).toHaveAttribute('data-scene-enhanced','true');
  await expect(page.locator('.pillar-hero')).toHaveAttribute('data-scene-entered','true');
  const initial=await page.locator('.pillar-hero').evaluate(e=>e.style.getPropertyValue('--scene-progress'));
  await page.evaluate(()=>scrollBy(0,400));
  await expect.poll(()=>page.locator('.pillar-hero').evaluate(e=>e.style.getPropertyValue('--scene-progress'))).not.toBe(initial);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('[data-scene-enhanced]')).toHaveCount(0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('.pillar-hero')).toHaveAttribute('data-scene-enhanced','true');
  await page.locator('.footer-atlas').click();
  await expect(page.locator('.atlas-hero')).toHaveAttribute('data-scene-enhanced','true');
  await expect(page.locator('.pillar-hero')).toHaveCount(0);
});

test('Resource-card glint is a pointer enhancement and does not move the content under reduced motion',async({page})=>{
  await page.goto('/gaming/windows-and-chance');const link=page.locator('.context-link').first();await link.scrollIntoViewIfNeeded();
  const box=(await link.boundingBox())!;await page.mouse.move(box.x+30,box.y+30);
  await expect.poll(()=>link.evaluate(e=>e.style.getPropertyValue('--glint-x'))).not.toBe('');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(link).toHaveCSS('transform','none');
});

test('No-JavaScript retains all atlas stories, fish resources, and sensitivity values',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173/explore');await expect(page.locator('.atlas-card')).toHaveCount(3);await expect(page.locator('.atlas-filters button').first()).toBeDisabled();
  await page.goto('http://127.0.0.1:4173'+race);await expect(page.locator('.sensitivity-scroll button')).toHaveCount(42);await expect(page.locator('.sensitivity-scroll button').first()).toBeDisabled();
  await page.goto('http://127.0.0.1:4173/gaming/windows-and-chance');await expect(page.locator('#fishing-story-title')).toContainText('Skyfrond');await expect(page.locator('.context-link')).toHaveCount(5);
  await context.close();
});

for(const prefix of ['', '/zh']) for(const theme of ['light','dark']) test(`Atlas, exits and strategy map fit ${prefix||'en'} ${theme} at all viewports`,async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const route of ['/explore',race,'/gaming/windows-and-chance','/formula-1']) {
    await page.goto(prefix+route);await page.locator('.theme-menu summary').click();await page.locator(`[data-theme-option="${theme}"]`).click();await page.keyboard.press('Escape');
    for(const width of [360,390,768,1024,1440]) {
      await page.setViewportSize({width,height:900});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
      if(route===race) {await page.locator('.sensitivity-scroll').scrollIntoViewIfNeeded();await expect(page.locator('.sensitivity-scroll')).toBeVisible();}
      if(route.includes('windows')) {await page.locator('.context-link').first().scrollIntoViewIfNeeded();await expect(page.locator('.context-link').first()).toBeVisible();}
    }
  }
  expect(errors).toEqual([]);
});
