import {test} from 'node:test';
import assert from 'node:assert/strict';
import {acquisitionHTML,detailHTML,sourceReference,sourceItemIDs,iconURL} from '../public/prism/equipment-detail.js';
import {gearCardHTML,sourcesHTML} from '../public/prism/presentation.js';
const meta={jobs:{BSM:{name:'锻铁匠'}},ui:{icons:{1:1001,2:2001}},sourceItems:{3:{id:3,icon:2003}}};
const gear={id:1,name:'测试<&装备',icon:1001,level:720,equipLevel:100,materiaSlot:2,materiaAdvanced:true,unique:true,untradable:true,sources:[{kind:'duty',name:'测试副本',level:100,chest:2},{kind:'container',container_id:4,name:'武器箱',icon:3004,duties:[{name:'测试副本',level:100}]},{kind:'quest',name:'测试任务',level:100,method:'quest_reward'},{kind:'exchange',npc_name:'兑换员',map:'主城',x:1.2,y:3.4,costs:[{id:2,name:'兑换币<&',amount:200},{id:3,name:'兑换材料',amount:1}]},{kind:'craft',job:'BSM',level:100,stars:2,yield:1,materials:[{id:5,name:'制作材料',amount:4,icon:2005}]}]};
const view={entry:{id:1,quality:'HQ',materias:[['CRT',12],null,['DET',11]],customStats:{CRT:300,DET:72}},stats:{PDMG:141,CRT:287,DET:72},native:{PDMG:145,CRT:300,DET:72},sync_target:635,defense:{DEF:12},native_defense:{DEF:15},melds:[],meld_gain:{},meld_waste:{}};

test('acquisition names link to the right item, duty and quest, with escaped currency and metadata icons',()=>{
 const copy=structuredClone({gear,meta}),html=acquisitionHTML(gear,meta,20);
 for(const title of ['测试副本','任务:测试任务','物品:武器箱','物品:兑换币<&','兑换员'])assert.ok(html.includes(encodeURIComponent(title)));
 assert.ok(html.includes('兑换币&lt;&amp;'));assert.ok(!html.includes('兑换币<&'));assert.ok(html.includes('002003.tex'));assert.ok(html.includes('002005.tex'));
 assert.ok(!html.includes('获取详情'));assert.ok(html.indexOf('装备箱')<html.indexOf('副本掉落'));
 assert.ok(html.includes('source-cost-row'));assert.ok(html.includes('data-source-item="2"'));assert.deepEqual({gear,meta},copy);
 assert.deepEqual(sourcesHTML(gear,meta,20),html);
});

test('icons can be disabled throughout source and detailed equipment rendering',()=>{
 assert.ok(!acquisitionHTML(gear,meta,20,false).includes('<img'));
 assert.ok(!detailHTML({g:gear,v:view,pos:'mainhand',meta,icons:false}).includes('<img'));
 assert.equal(iconURL(0),null);assert.equal(iconURL('bad'),null);assert.equal(iconURL(-12),null);assert.ok(iconURL(1001).includes('/001000/001001.tex'));
 assert.deepEqual(sourceItemIDs(gear),[4,2,3,5]);
 const fallback=acquisitionHTML({id:9,name:'未知来源',sources:[]},meta,2,false);assert.ok(fallback.includes(encodeURIComponent('物品:未知来源')));assert.ok(!fallback.includes('undefined'));
});

test('synced detail keeps native stats and original allocation distinct from effective stats and suppressed melds',()=>{
 const copy=structuredClone({gear,view}),html=detailHTML({g:gear,v:view,pos:'mainhand',meta});
 assert.ok(html.includes('同步至 i635'));assert.ok(html.includes('原始属性 · i720'));assert.ok(html.includes('300'));assert.ok(html.includes('287'));assert.ok(html.includes('肝武副属性分配'));assert.ok(html.includes('同步后失效'));assert.ok(html.includes('暴击 +0'));assert.ok(html.includes('物理防御力'));assert.ok(html.includes('不可交易'));
 assert.ok(html.includes('equipment-detail-title'));assert.ok(html.includes('data-detail-close'));assert.ok(html.includes('data-source-kind="craft"'));assert.deepEqual({gear,view},copy);
 const actual={...view,sync_target:null,melds:[{index:0,gain:12,waste:42},{index:2,gain:36,waste:0}]};const unsynced=detailHTML({g:gear,v:actual,pos:'mainhand',meta});assert.ok(unsynced.includes('暴击 +12'));assert.ok(unsynced.includes('溢出 42'));assert.ok(unsynced.includes('信念 +36'));assert.ok(!unsynced.includes('同步后失效'));assert.ok(unsynced.includes('装备本体属性 · 不含魔晶石')); 
});

test('equipment names and icons open the in-page detail dialog, while source names retain hyperlinks',()=>{
 const html=gearCardHTML('mainhand',gear,view,meta);assert.equal((html.match(/data-inspect="mainhand"/g)??[]).length,2);assert.ok(html.includes('aria-haspopup="dialog"'));assert.ok(html.includes('class="equipment-name"'));assert.ok(html.includes('data-source-gear="1"'));assert.ok(!html.includes('target="_blank" rel="noopener">测试&lt;&amp;装备</a>'));
 assert.deepEqual(sourceReference({kind:'quest',name:'剧情'},gear,meta),{href:'https://ff14.huijiwiki.com/wiki/'+encodeURIComponent('任务:剧情'),title:'剧情'});
});

test('detail content has an explicit English presentation while preserving untranslated proper names',()=>{
 globalThis.document={documentElement:{lang:'en'}};
 try{const html=detailHTML({g:gear,v:view,pos:'mainhand',meta});assert.ok(html.includes('Effective stats · Synced to i635'));assert.ok(html.includes('Disabled by sync'));assert.ok(html.includes('测试&lt;&amp;装备'));assert.ok(html.includes('武器箱'));assert.ok(html.includes('Where to obtain'));assert.ok(html.includes('Critical Hit')||html.includes('Crit'));assert.ok(!html.includes('当前有效属性'));}finally{delete globalThis.document;}
});
