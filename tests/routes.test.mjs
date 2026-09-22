import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const routes = ["work", "formula-1", "gaming", "life", "about", "now", "contact"];
const outputPath = (locale, route = "") => {
  if (locale === "zh" && !route) return new URL("../out/zh.html", import.meta.url);
  const prefix = locale === "zh" ? "zh/" : "";
  return new URL(`../out/${prefix}${route ? `${route}.html` : "index.html"}`, import.meta.url);
};

async function rendered(locale, route) {
  return readFile(outputPath(locale, route), "utf8");
}

test("the static export contains every canonical bilingual route", async () => {
  for (const locale of ["en", "zh"]) {
    for (const route of ["", ...routes]) {
      const html = await rendered(locale, route);
      assert.match(html, /<main id="main-content"[^>]*>/);
      assert.doesNotMatch(html, /data-next-error-message/);
    }
  }
});

test("documents and navigation use the active language", async () => {
  const english = await rendered("en", "work");
  assert.match(english, /<html lang="en" data-scroll-behavior="smooth">/);
  assert.match(english, /aria-label="Primary navigation"/);
  assert.match(english, /href="\/zh\/work"/);
  assert.match(english, />Work &amp; Learning</);

  const chinese = await rendered("zh", "work");
  assert.match(chinese, /<html lang="zh-CN" data-scroll-behavior="smooth">/);
  assert.match(chinese, /aria-label="主导航"/);
  assert.match(chinese, /href="\/work"/);
  assert.match(chinese, />工作与学习</);
});

test("the Chinese home uses one canonical URL without a trailing slash", async () => {
  const english = await rendered("en", "");
  const chinese = await rendered("zh", "");
  const sitemap = await readFile(new URL("../out/sitemap.xml", import.meta.url), "utf8");

  assert.match(english, /class="language-link"[^>]*href="\/zh"/);
  assert.match(chinese, /rel="canonical" href="https:\/\/ronaldoli\.com\/zh"/);
  assert.match(chinese, /hrefLang="zh-CN" href="https:\/\/ronaldoli\.com\/zh"/);
  assert.match(sitemap, /<loc>https:\/\/ronaldoli\.com\/zh<\/loc>/);
  assert.doesNotMatch(sitemap, /<loc>https:\/\/ronaldoli\.com\/zh\/<\/loc>/);
});

test("both homepage documents opt into Next.js smooth-scroll route handling", async () => {
  assert.match(
    await rendered("en", ""),
    /<html lang="en" data-scroll-behavior="smooth">/,
  );
  assert.match(
    await rendered("zh", ""),
    /<html lang="zh-CN" data-scroll-behavior="smooth">/,
  );
});

test("the canonical Formula 1 route replaces the f1 shorthand", async () => {
  const sitemap = await readFile(new URL("../out/sitemap.xml", import.meta.url), "utf8");
  assert.match(sitemap, /\/formula-1</);
  assert.match(sitemap, /\/zh\/formula-1</);
  assert.doesNotMatch(sitemap, /\/f1(?:<|\/)/);
});

test("the bilingual now pages render content imported from MDX", async () => {
  assert.match(await rendered("en", "now"), /Building the foundation/);
  assert.match(await rendered("zh", "now"), /建立基础/);
});

test("essential styles preserve visible content and reduced motion", async () => {
  const css = await readFile(new URL("../styles/globals.css", import.meta.url), "utf8");
  assert.doesNotMatch(css, /opacity:\s*0(?:[;\s}]|$)/);
  assert.match(css, /prefers-reduced-motion/);
});

test("both homepages contain the complete Phase B module sequence and core copy", async () => {
  const english = await rendered("en", "");
  const chinese = await rendered("zh", "");
  const modules = ["hero", "identity-strip", "thesis", "signal-engine", "threads", "field-notes", "now", "journey", "contact-closing"];
  for (const html of [english, chinese]) {
    let position = -1;
    for (const moduleName of modules) {
      const next = html.indexOf(`class=\"${moduleName}`);
      assert.ok(next > position, `${moduleName} should exist in canonical order`);
      position = next;
    }
    assert.match(html, /Ronaldo Li/);
    assert.match(html, /Jinglin Li \/ 李京霖/);
    assert.match(html, /TheFakerShy/);
    assert.match(html, /ronaldoli\.com/);
    for (const signal of ["signal-work", "signal-formula-1", "signal-gaming", "signal-life"]) assert.match(html, new RegExp(signal));
  }
  assert.match(english, /Three outlets\. One Monday decision\./);
  assert.match(english, /Management at NUS/);
  assert.match(english, /<time dateTime="2026-09-22">Updated 22 September 2026<\/time>/);
  assert.match(chinese, /三家门店，一个周一决策。/);
  assert.match(chinese, /NUS 管理学/);
  assert.match(chinese, /<time dateTime="2026-09-22">更新于 2026 年 9 月 22 日<\/time>/);
});

test("homepage language switching is route-matched and content is server-rendered", async () => {
  const english = await rendered("en", "");
  const chinese = await rendered("zh", "");
  assert.match(english, /class="language-link"[^>]*href="\/zh"/);
  assert.match(chinese, /class="language-link"[^>]*href="\/"/);
  assert.doesNotMatch(english, /opacity:\s*0|visibility:\s*hidden/);
  assert.doesNotMatch(chinese, /opacity:\s*0|visibility:\s*hidden/);
  assert.doesNotMatch(english, /<script[^>]+src=[^>]*(home|signal)/i);
});

test("Phase C1 enhancement hooks preserve a complete semantic signal story", async () => {
  for (const locale of ["en", "zh"]) {
    const html = await rendered(locale, "");
    assert.match(html, /class="signal-stage" data-active-signal="work"/);
    assert.match(html, /data-signal="work" aria-current="true"/);
    for (const signal of ["formula-1", "gaming", "life"]) {
      assert.match(html, new RegExp(`data-signal="${signal}"`));
    }
    assert.doesNotMatch(html, /aria-live=/);
  }
});

test("motion CSS enhances only after hydration and has explicit static fallbacks", async () => {
  const css = await readFile(new URL("../styles/globals.css", import.meta.url), "utf8");
  assert.match(css, /html\[data-motion="enhanced"\]/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /\.signal-stage\s*\{[\s\S]*position:\s*sticky/);
  assert.match(css, /@media \(max-width:\s*900px\)[\s\S]*\.signal-stage\s*\{[\s\S]*position:\s*relative/);
});

test("Phase C2 lower-homepage output stays semantic, localized, and ordered", async () => {
  for (const locale of ["en", "zh"]) {
    const html = await rendered(locale, "");
    const regions = ["threads", "life", "now", "journey", "contact"];
    let position = -1;
    for (const region of regions) {
      const next = html.indexOf(`data-c2-region="${region}"`);
      assert.ok(next > position, `${region} should exist in canonical C2 order`);
      position = next;
    }
    assert.equal((html.match(/data-c2-thread=/g) ?? []).length, 3);
    assert.equal((html.match(/data-c2-milestone=/g) ?? []).length, 4);
    assert.match(html, /<time dateTime="2026-09-22">/);
    assert.doesNotMatch(html, /aria-live=/);
  }
  assert.match(await rendered("en", ""), /A wider aperture\./);
  assert.match(await rendered("zh", ""), /把视野拉得更宽。/);
});

test("Phase C2 CSS keeps static and reduced-motion compositions complete", async () => {
  const css = await readFile(new URL("../styles/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.field-notes/);
  assert.match(css, /--journey-progress/);
  assert.match(css, /html\[data-motion="enhanced"\] \.thread/);
  assert.match(
    css,
    /prefers-reduced-motion:[\s\S]*\.journey ol::after[\s\S]*scaleY\(1\)/,
  );
  assert.doesNotMatch(css, /scroll-snap-type|visibility:\s*hidden/);
});
