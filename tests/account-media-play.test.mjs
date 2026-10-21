import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Account exports prioritise genuine account controls and organise existing local tools into hidden panels', async () => {
 for (const prefix of ['', '/zh']) {
  const html = await readFile('out' + prefix + '/account.html', 'utf8');
  assert.match(html, /role="tablist"/);assert.equal((html.match(/role="tabpanel"/g)||[]).length,4);
  assert.ok(html.indexOf('id="account-login-title"') < html.indexOf('id="continue-reading"'));
  for(const area of ['access','reading','decisions','backup'])assert.ok(html.includes('aria-controls="account-panel-'+area+'"'));
  for(const area of ['reading','decisions','backup'])assert.match(html,new RegExp('id="account-panel-'+area+'"[^>]*hidden=""'));
  assert.ok(/<input(?=[^>]*name="email")(?=[^>]*type="email")[^>]*>/.test(html), "email control exported");assert.ok(/<input(?=[^>]*name="password")(?=[^>]*type="password")[^>]*>/.test(html), "password control exported");assert.match(html, /<fieldset disabled=""/);
  assert.doesNotMatch(html, /<iframe\b/);assert.match(html, /id="workspace-backup"/);assert.match(html, /id="decision-journal"/);assert.match(html, /type="search"/);
 }
});
test('Every pillar has original-source companions, localized internal routes and no eagerly loaded players', async () => {
 for(const prefix of ['', '/zh'])for(const topic of ['work','formula-1','gaming','life']) {
  const html=await readFile('out'+prefix+'/'+topic+'.html','utf8');assert.ok(html.includes('id="'+topic+'-media"'));
  assert.ok(html.includes('href="#'+topic+'-media"'));assert.equal((html.match(/class="media-resource-number"/g)||[]).length,3);
  assert.doesNotMatch(html, /<iframe\b/);assert.match(html, /class="media-question"/);assert.match(html, /2026-10-22/);
  if(topic==='work')assert.ok(html.includes('href="'+prefix+'/work/urban-systems"'));
  if(topic==='gaming')assert.match(html, /BV1T1ZUBFEQX/);
 }
});
test('Play retains the stacking game, adds an accessible fixed signal puzzle and preserves shared discussions', async () => {
 for(const prefix of ['', '/zh']){
  const html=await readFile('out'+prefix+'/life/play.html','utf8');assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.match(html,/class="layer-game-console"/);assert.match(html,/id="signal-game"/);assert.match(html,/class="signal-board"/);
  const board=html.match(/<div class="signal-board"[^]*?<\/div>/)?.[0];assert.equal((board?.match(/aria-pressed=/g)||[]).length,16);assert.match(html,/data-discussion-path="\/life\/play"/);assert.match(html,/<noscript>/);
 }
});
