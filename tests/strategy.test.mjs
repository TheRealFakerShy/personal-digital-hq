import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';

test('Brand distribution is absent from the export, while owner originals and project downloads remain', async () => {
  for (const path of ['downloads/ronaldo-li-brand-kit.zip','brand/ljl-brand-board.png','brand/ljl-brand-board.svg','brand/ljl-mark-ink.svg','brand/ljl-mark-paper.svg']) await assert.rejects(access(`out/${path}`));
  await access('design/brand/ronaldo-li-brand-kit.zip');
  await access('out/brand/ljl-favicon.svg');
  await access('out/downloads/kopi-and-co-public-evidence.zip');
  for (const prefix of ['', 'zh/']) {
    const html=await readFile(`out/${prefix}about.html`,'utf8');
    assert.doesNotMatch(html,/href="\/(?:downloads\/ronaldo-li-brand-kit|brand\/ljl-mark|brand\/ljl-brand-board)/);
    assert.match(html,/href="\/downloads\/kopi-and-co-public-evidence.zip"/);
  }
});

test('Bilingual strategy articles have sources, static results, canonicals, discovery, and related reading', async () => {
  const sitemap=await readFile('out/sitemap.xml','utf8');
  for (const prefix of ['', 'zh/']) {
    const path=`${prefix}formula-1/the-cost-of-a-stop`;
    const html=await readFile(`out/${path}.html`,'utf8');
    assert.match(html,/fia\.com\/news\/f1-hamilton/);
    assert.match(html,/formula1\.com\/en\/latest\/article/);
    assert.match(html,/data-result="catch">(?:Lap 21|第 21 圈)</);
    assert.match(html,/Illustrative assumptions|示例|假设/);
    assert.ok(html.includes(`rel="canonical" href="https://www.ronaldoli.com/${path}"`));
    assert.ok(sitemap.includes(`https://www.ronaldoli.com/${path}`));
    assert.ok(html.includes(`href="/${prefix}work/kopi-and-co"`));
    assert.ok(html.includes(`href="/${prefix}gaming/windows-and-chance"`));
    for (const discovery of [prefix ? 'zh' : 'index',`${prefix}formula-1`,`${prefix}gaming/windows-and-chance`,`${prefix}work/kopi-and-co`]) assert.ok((await readFile(`out/${discovery}.html`,'utf8')).includes(`href="/${path}"`));
  }
});
