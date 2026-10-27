import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { localOAuthServicesURL } from '../deploy/waline/local-oauth.mjs';
test('Both exported feed formats parse, share canonical item IDs and contain full localized notes', async () => {
  for (const prefix of ['', '/zh']) {
    const raw = await readFile('out' + prefix + '/feed.json', 'utf8'), feed = JSON.parse(raw);
    const rss = JSON.parse(execFileSync('python', ['-X', 'utf8', '-c', 'import json,sys,xml.etree.ElementTree as E; r=E.fromstring(sys.stdin.read()); c=r.find("channel"); print(json.dumps({"language":c.findtext("language"),"self":c.find("{http://www.w3.org/2005/Atom}link").get("href"),"items":[{"id":n.findtext("guid"),"url":n.findtext("link"),"description":n.findtext("description"),"pubDate":n.findtext("pubDate")} for n in c.findall("item")]}))'], { input: await readFile('out' + prefix + '/feed.xml', 'utf8'), encoding: 'utf8' }));
    assert.equal(feed.version, 'https://jsonfeed.org/version/1.1'); const life=await readFile('out'+prefix+'/life.html','utf8');const cards=[...life.matchAll(/<a class="journal-card[^"]*"[^>]*href="([^"]+)"/g)].map(m=>'https://www.ronaldoli.com'+m[1]);assert.ok(cards.length>0);assert.deepEqual(feed.items.map(item=>item.url).sort(),cards.sort()); assert.equal(feed.language, rss.language); assert.equal(rss.self, 'https://www.ronaldoli.com' + prefix + '/feed.xml');
    assert.deepEqual(feed.items.map(item => item.id), rss.items.map(item => item.id));
    for (const [i, item] of feed.items.entries()) {
      assert.equal(item.id, item.url); assert.ok(item.url.startsWith('https://www.ronaldoli.com' + prefix + '/life/notes/')); assert.ok(item.content_text.length > 100); assert.match(item._ljl.authored_date, /^\d{4}-\d{2}-\d{2}$/); assert.equal(item.date_published, undefined); assert.equal(rss.items[i].pubDate, null); assert.ok(rss.items[i].description.includes('<p>'));
    }
    assert.ok(!raw.includes('ljl-comment-drafts') && !raw.includes('ljl-decision-journal'));
  }
});
test('Feed discovery survives article metadata and is present in Life and footer', async () => {
  for (const prefix of ['', '/zh']) for (const route of ['/life', '/work/service-planning', '/account', '/life/notes/one-moment-different-cities']) {
    const html = await readFile('out' + prefix + route + '.html', 'utf8'), head = html.slice(0, html.indexOf('</head>'));
    assert.ok(head.includes('type="application/rss+xml"')); assert.ok(head.includes('href="https://www.ronaldoli.com' + prefix + '/feed.xml"')); assert.ok(head.includes('type="application/feed+json"')); assert.ok(html.includes('href="https://www.ronaldoli.com' + prefix + '/feed.xml"'));
    if (route === '/life') assert.ok(html.includes('id="note-subscription"'));
  }
});
test('Saved-decision entry points are exported with native labels and protected backup defaults', async () => {
  for (const prefix of ['', '/zh']) {
    const account = await readFile('out' + prefix + '/account.html', 'utf8'); assert.ok(account.includes('id="decision-journal"')); assert.ok(account.includes('id="decision-journal-title"'));
    for (const route of ['/work/service-planning', '/formula-1/pit-wall']) { const html=await readFile('out'+prefix+route+'.html','utf8');assert.ok(html.includes('class="decision-recorder"'));assert.ok(html.includes('href="'+prefix+'/account#decision-journal"')); }
    const decisionOption=account.match(/<label class="vault-check">(?:(?!<\/label>)[^])*?(?:决策日志|Decision journal)(?:(?!<\/label>)[^])*?<\/label>/g)?.find(value=>value.includes('type="checkbox"'));
    assert.ok(decisionOption); assert.ok(!decisionOption.includes('checked=""'));
  }
});
test('Native email login can load an empty local OAuth service manifest without a remote fetch', async () => {
  const result=await fetch(localOAuthServicesURL);assert.equal(result.status,200);assert.deepEqual(await result.json(),{services:[]});
});
