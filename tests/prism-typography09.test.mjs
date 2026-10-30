import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizeAppearance,normalizeFont,themes} from '../public/prism/appearance.js';

test('saved v0.9 font preferences migrate to available bundled families',()=>{
 for(const [old,font] of [['editorial-ui','prism-serif'],['horizon-ui','prism-sans'],['clear-ui','prism-sans']]){
  const migrated=normalizeAppearance({font:old,design:'river-crown',size:'20'});
  assert.equal(normalizeFont(old),font);
  assert.equal(migrated.font,font);
  assert.equal(normalizeAppearance(migrated).font,font);
  assert.equal(migrated.design,'river-crown');
  assert.equal(migrated.size,'20');
 }
 for(const font of ['anthropic-ui','openai-ui','licensed-ui','prism-sans','prism-serif','prism-mono','PingFang SC','constructor','toString'])assert.equal(normalizeFont(font),font);
 for(const font of [null,undefined,{},'', 'x'.repeat(101)])assert.equal(normalizeFont(font),'anthropic-ui');
 const css=fs.readFileSync(new URL('../public/prism/typography-v09.css',import.meta.url),'utf8');
 assert.doesNotMatch(css,/@font-face|atelier-sans|atelier-serif|horizon-cn|clear-cn/);
 const html=fs.readFileSync(new URL('../public/prism/index.html',import.meta.url),'utf8');
 for(const theme of themes)assert.ok(html.includes('value="'+theme.font+'"'));
});
