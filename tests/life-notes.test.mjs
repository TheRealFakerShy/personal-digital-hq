import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const slugs=['beyond-the-job-title','choose-the-problem-before-the-answer','old-projects-new-questions','what-to-build-with-stronger-tools','leave-room-for-the-reply','ask-what-the-data-can-answer','bugis-beyond-the-price','giving-an-idea-a-shape','singapore-on-foot','a-small-kitchen-plan','one-centimetre-short','interfaces-worth-using','a-grey-sky-and-a-longer-question','small-tools-from-familiar-interests','after-the-chequered-flag','the-next-pull','what-a-handoff-needs','one-moment-different-cities'];
// Every card actually featured at Home must resolve and remain in the complete index.
const featuredCount=4;
test('Life notes and original game have complete static bilingual editions and discovery',async()=>{
  const sitemap=await readFile('out/sitemap.xml','utf8');
  for(const prefix of ['', '/zh']){
    const life=await readFile(`out${prefix}/life.html`,'utf8'),home=await readFile(prefix?'out/zh.html':'out/index.html','utf8');
    for(const slug of slugs){const path=`${prefix}/life/notes/${slug}`,html=await readFile(`out${path}.html`,'utf8');assert.match(html,/<article class="life-note/);assert.equal((html.match(/<h1/g)||[]).length,1);assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com${path}"`));assert.ok(sitemap.includes(`https://www.ronaldoli.com${path}`));assert.ok(life.includes(`href="${path}"`));const onward=html.match(/<nav class="note-other"[\s\S]*?<\/nav>/)?.[0];assert.ok(onward);assert.equal((onward.match(/<a /g)||[]).length,4);assert.ok(onward.includes(`href="${prefix}/life#field-notes"`));}
    const featureSection=home.match(/class="field-notes section-pad"[\s\S]*?class="field-notes-more"/)?.[0];
    assert.ok(featureSection);
    const featured=[...featureSection.matchAll(/href="((?:\/zh)?\/life\/notes\/[^"#]+)"/g)].map(match=>match[1]);
    assert.equal(featured.length,featuredCount); assert.equal(new Set(featured).size,featuredCount);
    for(const path of featured){assert.ok(life.includes(`href="${path}"`)); assert.match(await readFile(`out${path}.html`,'utf8'),/<article class="life-note/);}
    assert.ok(home.includes(`class="field-notes-more" href="${prefix}/life"`),'Home retains the complete notes index');
    const game=await readFile(`out${prefix}/life/play.html`,'utf8');assert.match(game,/<noscript>/);assert.match(game,/class="layer-rules"/);assert.ok(game.includes(`href="${prefix}/life/notes/one-centimetre-short"`));
    const gaming=await readFile(`out${prefix}/gaming.html`,'utf8');assert.match(gaming,/BrainRent/);assert.match(gaming,/33 \/ 61/);assert.match(gaming,/candywriter.com\/games\//);assert.match(gaming,/cn.fflogs.com\/character\/id\/21150331/);
    const work=await readFile(`out${prefix}/work.html`,'utf8');assert.match(work,/id="decision-notebook"/);assert.equal((work.match(/class="decision-card"/g)||[]).length,6);
  }
});
