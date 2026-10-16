import { readFile, mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

// Optional authoring step; the generated PNGs are committed, so hosting needs no browser.
const cards = JSON.parse(await readFile(new URL("../design/article-cards.json", import.meta.url), "utf8"));
const logo = await readFile(new URL("../public/brand/ljl-favicon.svg", import.meta.url), "base64");
const output = new URL("../public/social/", import.meta.url);
await mkdir(output, { recursive: true });
const locales = process.env.SHARE_CARD_LOCALE ? [process.env.SHARE_CARD_LOCALE] : ["en", "zh"];
if (locales.some(locale => !["en", "zh"].includes(locale))) throw new Error("SHARE_CARD_LOCALE must be en or zh");
const escape = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

const art = {
  work: `<svg viewBox="0 0 420 420"><g fill="none" stroke="currentColor" stroke-width="1.3"><rect x="48" y="58" width="262" height="158" rx="12"/><rect x="78" y="88" width="262" height="158" rx="12"/><rect x="108" y="118" width="262" height="158" rx="12"/><path d="M133 159h92m-92 24h190m-190 24h150m-150 24h65"/></g><text x="98" y="360" fill="currentColor" font-size="82" font-weight="600" letter-spacing="-5">40<tspan font-size="22" letter-spacing="1"> MIN</tspan></text></svg>`,
  "formula-1": `<svg viewBox="0 0 420 420"><g fill="none" stroke="currentColor"><ellipse cx="220" cy="190" rx="170" ry="85" transform="rotate(-35 220 190)"/><ellipse cx="220" cy="190" rx="170" ry="85" transform="rotate(35 220 190)" stroke-dasharray="3 5"/><path d="M65 320h300M65 60v260" opacity=".5"/><path d="M65 85Q210 125 350 306" stroke-width="3"/><path d="M65 250h300" stroke-dasharray="8 8"/></g><circle cx="304" cy="250" r="7" fill="currentColor"/><text x="100" y="385" fill="currentColor" font-size="18" letter-spacing="6">POSITION ↔ PACE</text></svg>`,
  gaming: `<svg viewBox="0 0 420 420"><g fill="none" stroke="currentColor"><circle cx="220" cy="188" r="148" opacity=".35"/><circle cx="220" cy="188" r="108" stroke-dasharray="3 6"/><path d="M94 188h252M220 61v255" opacity=".3"/><path d="M100 250Q150 230 185 170T335 90" stroke-width="3"/></g><g fill="currentColor"><circle cx="100" cy="250" r="6"/><circle cx="185" cy="170" r="6"/><circle cx="335" cy="90" r="6"/></g><text x="100" y="380" fill="currentColor" font-size="30" letter-spacing="2">1 − (1 − p)ⁿ</text></svg>`,
};

const browser = await chromium.launch({ executablePath: process.env.SHARE_CARD_CHROMIUM || undefined, args: ["--no-sandbox", "--disable-dev-shm-usage", "--no-zygote"] });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const [kind, card] of Object.entries(cards)) for (const locale of locales) {
    const t = card[locale];
    await page.setContent(`<!doctype html><html lang="${locale === "zh" ? "zh-CN" : "en"}"><head><meta charset="utf-8"><style>
      *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#0c1011;color:#f4f3ee;font-family:Arial,"Noto Sans SC",sans-serif;overflow:hidden}
      .frame{position:relative;width:100%;height:100%;padding:40px 52px;background:radial-gradient(ellipse at 95% 100%,${card.accent}17,transparent 60%);border-top:4px solid ${card.accent}}
      header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff38;padding-bottom:22px}.brand{display:flex;align-items:center;gap:14px;font-size:23px;font-weight:600}.brand img{width:48px;height:43px}header>span{font:12px monospace;letter-spacing:2px;color:${card.accent}}
      .copy{position:relative;z-index:1;width:705px;margin-top:42px}.eyebrow{margin:0 0 22px;font-size:13px;letter-spacing:2px;color:${card.accent};font-weight:600}h1{font-size:${locale === "zh" ? "72px" : "82px"};letter-spacing:${locale === "zh" ? "-2px" : "-4px"};line-height:1.07;margin:0;font-weight:600}h1 span{display:block}.description{font-size:19px;line-height:1.65;color:#b4b9bd;max-width:640px;margin-top:25px}
      .art{position:absolute;right:12px;top:150px;width:420px;height:420px;color:${card.accent};opacity:.9}.art svg{width:100%;height:100%;font-family:Arial,sans-serif}footer{position:absolute;bottom:30px;left:52px;right:52px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid #ffffff38;padding-top:18px;font:11px monospace;letter-spacing:2px;color:#b4b9bd}.domain{color:#f4f3ee;font-size:14px;letter-spacing:0}
    </style></head><body><div class="frame"><header><div class="brand"><img alt="" src="data:image/svg+xml;base64,${logo}">Ronaldo Li</div><span>${escape(card.label)}</span></header><div class="copy"><p class="eyebrow">${escape(t.eyebrow)}</p><h1>${t.lines.map(line => `<span>${escape(line)}</span>`).join("")}</h1><p class="description">${escape(t.description)}</p></div><div class="art">${art[kind]}</div><footer><span>${escape(t.footnote)}</span><span class="domain">ronaldoli.com</span></footer></div></body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const overlap = await page.evaluate(() => {
      const title = document.querySelector("h1").getBoundingClientRect();
      const description = document.querySelector(".description").getBoundingClientRect();
      const footer = document.querySelector("footer").getBoundingClientRect();
      return title.right > 800 || description.bottom > footer.top - 12;
    });
    if (overlap) throw new Error(`Share-card layout overflow: ${kind}/${locale}`);
    await page.screenshot({ path: new URL(`${kind}-${locale}.png`, output).pathname });
    console.log(`Rendered ${kind}-${locale}.png (1200 × 630)`);
  }
} finally { await browser.close(); }
