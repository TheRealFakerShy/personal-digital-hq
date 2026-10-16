import {expect,test} from '../browser/fixtures';
async function fill(page: import('@playwright/test').Page){await page.goto('/contact');await page.getByLabel('Your name',{exact:true}).fill('QA Visitor');await page.getByLabel('Reply email',{exact:true}).fill('visitor@example.org');await page.getByLabel('What would you like to discuss?',{exact:true}).fill('A local intercepted test inquiry.');}
test('Configured delivery requires disclosure, posts once and only acknowledges provider acceptance',async({page})=>{
 let calls=0;let body:Record<string,string>={};await page.route('https://formspree.io/f/**',route=>{calls++;body=route.request().postDataJSON();return route.fulfill({status:200,json:{ok:true}});});
 await fill(page);await expect(page.locator('.inquiry-primary')).toContainText('Submit inquiry');await page.locator('.inquiry-primary').click();expect(calls).toBe(0);
 await page.locator('input[name="consent"]').check();await page.locator('.inquiry-primary').click();await expect(page.locator('.inquiry-feedback')).toContainText('has been submitted');expect(calls).toBe(1);expect(body.email).toBe('visitor@example.org');expect(body.message).toBe('A local intercepted test inquiry.');expect(body._subject).toContain('ronaldoli.com');
});
test('A provider failure keeps the message and offers a mail fallback without a success claim',async({page})=>{
 await page.route('https://formspree.io/f/**',route=>route.fulfill({status:429,json:{errors:[{message:'limit'}]}}));await fill(page);await page.locator('input[name="consent"]').check();await page.locator('.inquiry-primary').click();await expect(page.locator('.inquiry-feedback')).toContainText('could not confirm');await expect(page.locator('textarea[name="message"]')).toHaveValue('A local intercepted test inquiry.');await expect(page.locator('.inquiry-actions a')).toHaveAttribute('href',/^mailto:/);
});
