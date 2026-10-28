import { test as base, expect, type BrowserContext } from "@playwright/test";
import {replayExport} from "./offline-export";

export async function mockEnvironment(context: BrowserContext) {
  await context.route('https://ipwho.is/**', route => route.fulfill({ json: { success:true, city:'Singapore', region:'Singapore', country:'Singapore', latitude:1.352178, longitude:103.819234, timezone:{id:'Asia/Singapore'} } }));
  await context.route('https://api.open-meteo.com/**', route => route.fulfill({ json: { timezone:'Asia/Singapore', current:{temperature_2m:29.2,weather_code:3,time:'2026-10-16T01:00'} } }));
}
export const test = base.extend({
  browser: [async ({browser}, runFixture) => {
    if (process.env.PW_OFFLINE_EXPORT !== "1") return runFixture(browser);
    const createContext = browser.newContext.bind(browser);
    browser.newContext = async options => {const context = await createContext(options);await replayExport(context);return context;};
    try {await runFixture(browser);} finally {browser.newContext = createContext;}
  }, {scope:"worker"}],
  context: async ({ context }, runFixture) => { await mockEnvironment(context); await runFixture(context); },
});
export { expect };
export type { Page } from "@playwright/test";
