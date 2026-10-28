import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const snapshotDate = (await readFile(new URL("../lib/current-snapshot.ts", import.meta.url), "utf8")).match(/updatedAt: "([^"]+)"/)[1];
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
  assert.match(chinese, /rel="canonical" href="https:\/\/www.ronaldoli\.com\/zh"/);
  assert.match(chinese, /hrefLang="zh-CN" href="https:\/\/www.ronaldoli\.com\/zh"/);
  assert.match(sitemap, /<loc>https:\/\/www.ronaldoli\.com\/zh<\/loc>/);
  assert.doesNotMatch(sitemap, /<loc>https:\/\/www.ronaldoli\.com\/zh\/<\/loc>/);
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

test("the bilingual now pages render the authoritative dated snapshot", async () => {
  assert.match(await rendered("en", "now"), /Four current threads/);
  assert.match(await rendered("zh", "now"), /最近的四件事/);
});

test("profile metadata uses the canonical host without duplicating the public identity", async () => {
  assert.match(await rendered("en", "about"), /<title>About — Ronaldo Li<\/title>/);
  assert.match(await rendered("zh", "about"), /<title>关于 — Ronaldo Li<\/title>/);
  assert.match(await rendered("en", "contact"), /<title>Contact — Ronaldo Li<\/title>/);
  assert.match(await rendered("zh", "contact"), /<title>联系 — Ronaldo Li<\/title>/);

  for (const locale of ["en", "zh"]) {
    for (const route of ["about", "now", "contact"]) {
      assert.doesNotMatch(
        await rendered(locale, route),
        /<title>[^<]*Ronaldo Li[^<]*Ronaldo Li[^<]*<\/title>/,
      );
    }
  }
});

test("Phase D2 exports six authored, distinct, complete profile documents", async () => {
  const expected = { en: { about: "The names you will see here", now: "What I’m working on and following", contact: "Two ways to start" }, zh: { about: "你可能见过的几个名字", now: "更新于上方日期", contact: "也可以在这里找到我" } };
  const variants = { about: "identity-map", now: "temporal-ledger", contact: "quiet-threshold" };
  for (const locale of ["en", "zh"]) for (const route of ["about", "now", "contact"]) {
    const html = await rendered(locale, route);
    assert.match(html, new RegExp(`data-profile-variant="${variants[route]}"`));
    assert.match(html, new RegExp(expected[locale][route], "i"));
    assert.equal((html.match(/<h1/g) ?? []).length, 1);
    assert.ok(html.indexOf("<h1") < html.indexOf("<h2"));
    assert.doesNotMatch(html, /intentionally concise|establishing the engineering foundation|coming soon|首批内容正在准备|即将开放/i);
    const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1];
    assert.doesNotMatch(main, /href="#"|aria-live=/);
    if (route !== "contact") assert.doesNotMatch(main, /<form|<input/);
    else { assert.match(main, /class="inquiry-desk"/); assert.equal((main.match(/<form/g) ?? []).length, 1); }
    if (route === "about") {
      const portraitControls = main.match(/<div class="portrait-controls"[^>]*>([\s\S]*?)<\/div>/)[1];
      assert.equal((portraitControls.match(/<button[^>]+disabled=""/g) ?? []).length, 4);
      assert.match(main, /id="personal-tours"/);
    }
    else if (route !== "contact") assert.doesNotMatch(main, /<button/);
  }
});

test("Phase D2 current facts, contact boundary, localization, and discovery stay explicit", async () => {
  for (const locale of ["en", "zh"]) {
    const prefix = locale === "zh" ? "/zh" : "";
    const now = await rendered(locale, "now");
    const home = await rendered(locale, "");
    const contact = await rendered(locale, "contact");
    assert.ok(now.includes(`<time dateTime="${snapshotDate}">`));
    for (const fact of locale === "zh" ? ["新加坡国立大学管理学", "这个网站", "一级方程式", "最终幻想 XIV"] : ["Management at NUS", "This Personal Digital HQ", "Formula 1", "Final Fantasy XIV"]) { assert.match(now, new RegExp(fact)); assert.match(home, new RegExp(fact)); }
    assert.match(contact, /href="https:\/\/github\.com\/TheRealFakerShy"/);
    assert.match(contact, /mailto:ronaldoli3721@gmail\.com/);
    assert.doesNotMatch(contact, /tel:|response within|回复时间[^。]*承诺/);
    for (const route of ["about", "now", "contact"]) {
      const html = await rendered(locale, route);
      const alternate = locale === "zh" ? `/${route}` : `/zh/${route}`;
      assert.match(html, new RegExp(`class="language-link"[^>]*href="${alternate}"`));
      assert.match(html, new RegExp(`rel="canonical" href="https://www.ronaldoli\\.com${prefix}/${route}"`));
    }
  }
  const source = await readFile(new URL("../lib/profile-content.ts", import.meta.url), "utf8");
  const component = await readFile(new URL("../components/profile-page.tsx", import.meta.url), "utf8");
  assert.equal((source.match(/satisfies Record<ProfileId, ProfileContent>/g) ?? []).length, 2);
  assert.doesNotMatch(source, /\.\.\.en(?:\.|\[)/);
  assert.match(source, /journeyOverline: "Route \/ 04"/);
  assert.match(source, /journeyOverline: "路径 \/ 04"/);
  assert.match(source, /channelOverline: "LinkedIn \/ GitHub"/);
  assert.match(source, /channelOverline: "LinkedIn \/ GitHub"/);
  assert.match(source, /heroMark: heroDateMark\(currentSnapshots\.en\)/);
  assert.match(source, /heroMark: heroDateMark\(currentSnapshots\.zh\)/);
  assert.match(source, /snapshot\.updatedAt\.slice\(5, 7\)/);
  assert.doesNotMatch(source, /Date\.now|new Date/);
  assert.doesNotMatch(component, /同一系统|The names you will see here|唯一公开渠道|One public channel/);
  assert.doesNotMatch(component, /Route \/ 04|LinkedIn \/ GitHub|09·23/);
  assert.match(await rendered("en", "about"), />Route \/ 04</);
  assert.match(await rendered("zh", "about"), />路径 \/ 04</);
  assert.match(await rendered("en", "contact"), />LinkedIn \/ GitHub</);
  assert.match(await rendered("zh", "contact"), />LinkedIn \/ GitHub</);
  assert.ok((await rendered("en", "now")).includes(">"+snapshotDate.slice(5).replace("-","·")+"</span>"));
  assert.ok((await rendered("zh", "now")).includes(">"+snapshotDate.slice(5).replace("-","·")+"</span>"));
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
    assert.match(html, /www.ronaldoli\.com/);
    for (const signal of ["signal-work", "signal-formula-1", "signal-gaming", "signal-life"]) assert.match(html, new RegExp(signal));
  }
  assert.match(english, /Three outlets\. One Monday decision\./);
  assert.match(english, /Management at NUS/);
  assert.ok(english.includes(`<time dateTime="${snapshotDate}">Reviewed `));
  assert.match(chinese, /三家门店，一个周一决策。/);
  assert.match(chinese, /新加坡国立大学管理学/);
  assert.ok(chinese.includes(`<time dateTime="${snapshotDate}">复核于 `));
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
    assert.ok(html.includes(`<time dateTime="${snapshotDate}">`));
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

test("Phase D1 exports eight authored pillar documents with shared semantics and distinct variants", async () => {
  const sitemap = await readFile(new URL("../out/sitemap.xml", import.meta.url), "utf8");
  const noteCount = (sitemap.match(/<loc>https:\/\/www\.ronaldoli\.com\/life\/notes\/[^<]+<\/loc>/g) ?? []).length;
  assert.ok(noteCount > 0);
  const expected = {
    en: { work: "Turn complexity into choices", "formula-1": "finishing order is only the beginning", gaming: "A first clear proves completion", life: "Attention is how an ordinary moment" },
    zh: { work: "把问题理清", "formula-1": "完赛顺序", gaming: "第一次通关很开心", life: "日常生活里" },
  };
  for (const locale of ["en", "zh"]) {
    for (const pillar of ["work", "formula-1", "gaming", "life"]) {
      const html = await rendered(locale, pillar);
      assert.match(html, new RegExp(`data-pillar-variant="${pillar}"`));
      assert.match(html, new RegExp(expected[locale][pillar], "i"));
      assert.equal((html.match(/<h1/g) ?? []).length, 1);
      assert.ok(html.indexOf("<h1") < html.indexOf("<h2"));
      if(pillar === "life") { assert.match(html,/id="field-notes-title"/); assert.equal((html.match(/class="journal-card(?: |")/g)??[]).length,noteCount); }
      else { assert.equal((html.match(/class="pillar-lenses"/g) ?? []).length, 1); assert.equal((html.match(/class="pillar-thread"/g) ?? []).length, pillar === "gaming" ? 2 : 1); }
      assert.equal((html.match(/class="pillar-related"/g) ?? []).length, 1);
      assert.doesNotMatch(html, /href="#"|href=""|Coming soon|即将推出/);
      for (const sibling of ["work", "formula-1", "gaming", "life"].filter((id) => id !== pillar)) {
        const prefix = locale === "zh" ? "/zh" : "";
        assert.match(html, new RegExp(`href="${prefix}/${sibling}"`));
      }
    }
  }
});

test("Phase D1 pillar metadata, language switches, and sitemap remain route-matched", async () => {
  const sitemap = await readFile(new URL("../out/sitemap.xml", import.meta.url), "utf8");
  for (const pillar of ["work", "formula-1", "gaming", "life"]) {
    const english = await rendered("en", pillar);
    const chinese = await rendered("zh", pillar);
    assert.match(english, new RegExp(`rel="canonical" href="https://www.ronaldoli\\.com/${pillar}"`));
    assert.match(english, new RegExp(`hrefLang="zh-CN" href="https://www.ronaldoli\\.com/zh/${pillar}"`));
    assert.match(english, new RegExp(`class="language-link"[^>]*href="/zh/${pillar}"`));
    assert.match(chinese, new RegExp(`rel="canonical" href="https://www.ronaldoli\\.com/zh/${pillar}"`));
    assert.match(chinese, new RegExp(`hrefLang="en" href="https://www.ronaldoli\\.com/${pillar}"`));
    assert.match(chinese, new RegExp(`class="language-link"[^>]*href="/${pillar}"`));
    assert.match(sitemap, new RegExp(`<loc>https://www.ronaldoli\\.com/${pillar}</loc>`));
    assert.match(sitemap, new RegExp(`<loc>https://www.ronaldoli\\.com/zh/${pillar}</loc>`));
  }
});

test("Phase D1 localization is explicit and supplies localized UI instrumentation", async () => {
  const labels = {
    en: { lenses: "Editorial lenses", related: "Related paths", evidence: "Evidence and disclosure note" },
    zh: { lenses: "我关注的事", related: "相关路径", evidence: "项目说明" },
  };
  const instrumentation = {
    work: "INPUT / CHOICE",
    "formula-1": "S1 / S2 / S3",
    gaming: "PULL / LEARN / REPEAT",
    life: "NOTICE / KEEP",
  };
  for (const locale of ["en", "zh"]) {
    for (const pillar of ["work", "formula-1", "gaming", "life"]) {
      const html = await rendered(locale, pillar);
      if(pillar !== "life") assert.match(html, new RegExp(`>${labels[locale].lenses}<`));
      assert.match(html, new RegExp(`>${labels[locale].related}<`));
      if(pillar !== "life") assert.match(html, new RegExp(`aria-label="${labels[locale].evidence}"`));
      assert.match(html, new RegExp(`>${instrumentation[pillar].replaceAll("/", "\\/")}<`));
    }
  }

  const contentSource = await readFile(new URL("../lib/pillar-content.ts", import.meta.url), "utf8");
  const componentSource = await readFile(new URL("../components/pillar-page.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(contentSource, /\.\.\.en(?:\.|\[)/);
  assert.doesNotMatch(contentSource, /navigationName/);
  assert.equal((contentSource.match(/satisfies Record<PillarId, PillarContent>/g) ?? []).length, 2);
  assert.doesNotMatch(componentSource, /Editorial lenses|编辑视角|Evidence and disclosure note|证据与说明|Related paths|相关路径/);
});

