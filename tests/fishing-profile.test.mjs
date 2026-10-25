import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Public profile links are authored and no third-party LinkedIn embed is required', async () => {
  for (const prefix of ['', 'zh/']) for (const route of ['index', 'about', 'contact']) {
    const file = route === 'index' && prefix ? 'zh.html' : `${prefix}${route}.html`;
    const html = await readFile(`out/${file}`, 'utf8');
    assert.match(html,/href="https:\/\/www\.linkedin\.com\/in\/jinglin-ronaldo-li\/"/);
    assert.match(html,/href="https:\/\/github\.com\/TheRealFakerShy"/);
    assert.doesNotMatch(html,/<iframe|platform\.linkedin\.com/);
  }
});

test('Fishing detail routes retain language discovery and hypothetical-model disclosure', async () => {
  for (const prefix of ['', 'zh/']) {
    const html = await readFile(`out/${prefix}gaming/windows-and-chance.html`,'utf8');
    const alternate = prefix ? '/gaming/windows-and-chance' : '/zh/gaming/windows-and-chance';
    assert.ok(html.includes(`class="language-link"`) && html.includes(`href="${alternate}"`));
    assert.match(html,/73\.8%/);
    assert.match(html,/hypothetical|assumed|假设|假想/);
    assert.doesNotMatch(html,/mailto:|tel:/);
  }
  const sitemap = await readFile('out/sitemap.xml','utf8');
  assert.match(sitemap,/https:\/\/www\.ronaldoli\.com\/zh\/gaming\/windows-and-chance/);
});
