import {interfaceText} from './locale-v05.js?v=0.9.1';
import {prepJobs, prepSlots, prepLevels} from './evercold-prep-data.js?v=0.9.2';
import {loadJSON} from './data-json.js?v=0.9.1';
import {translate} from './locale.js?v=0.9.2';
import {wikiItem} from './gear-model.js?v=0.9.1';
import {bindIconFallbacks} from './icon-loader.js?v=0.9.1';

Object.assign(interfaceText, {
  '新职业备装':'New job prep',
  '90／100 级备装':'Lv. 90 / 100 prep',
  '8.0 前瞻 ↗':'8.0 outlook ↗',
  '先收齐 90 级起步和 100 级换装的防具与饰品，开服后按游戏内适用职业复核。':'Collect armour and accessories for levels 90 and 100. Check job eligibility in game at launch.',
  '备装职业':'Job to prepare for',
  '换装等级':'Gear milestone',
  '90 级 · 解锁起步':'Level 90 · Unlock',
  '100 级 · 升级接力':'Level 100 · Leveling bridge',
  '候选来自国服 7.57 同职能的共通装备。武器栏、正式适用职业、GCD 与伤害模型待 8.0 数据核对。':'Candidates use shared role gear from CN 7.57. Weapon slots, job eligibility, GCD and damage models await 8.0 data.',
  '备装进度':'Gear preparation progress',
  '重试加载':'Retry loading',
  '在主配装器试算':'Simulate in the workbench',
  '90–100 级前瞻场景。可搭配现有共通防具、饰品、魔晶石与食品。面板沿用国服 7.57 规则和同职能参考武器。':'Level 90–100 preview. Build a set with existing shared armour, accessories, materia and food. The stats use CN 7.57 rules and a same-role reference weapon.',
  '本次参考武器':'Reference weapon',
  '参考武器未载入。':'Reference weapon unavailable.',
  '属性与平均装等计入这把 7.57 武器的参考数值。共通装备的正式职业适用范围以 8.0 实装为准。':'Stats and average item level include this 7.57 weapon as a reference. Final job eligibility for shared gear depends on the 8.0 release.',
  '估算平均装等':'Estimated average item level',
  '同步后估算平均装等':'Estimated synced item level',
  '输入威力，试算伤害 ↗':'Enter potency to estimate damage ↗',
  '坚城卫':'Bastion',
  '迅风猎手':'Zephyr',
  '坚城卫 · 8.0 前瞻':'Bastion · 8.0 Preview',
  '迅风猎手 · 8.0 前瞻':'Zephyr · 8.0 Preview',
});

const storageKey = 'prism-evercold-prep-v1';
const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);

export function mountEvercoldPrep(rpc, initial, simulate) {
  const root = document.getElementById('prep');
  const jobInput = root.querySelector('#prep-job');
  const levelInput = root.querySelector('#prep-level');
  const slots = root.querySelector('#prep-slots');
  const status = root.querySelector('#prep-status');
  const progress = root.querySelector('#prep-progress');
  const retry = root.querySelector('#prep-retry');
  const simulateButton = root.querySelector('#prep-simulate');
  const cache = new Map();
  const dictionaries = new Map();
  let generation = 0;
  let storageIssue = false;
  let saved = {};
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey));
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) saved = raw;
  } catch {}
  if (Object.hasOwn(prepJobs, initial.get('prep'))) jobInput.value = initial.get('prep');
  const initialLevel = Number(initial.get('level'));
  if (prepLevels.includes(initialLevel)) levelInput.value = String(initialLevel);

  const en = () => document.documentElement.lang === 'en';
  const t = (zh, english) => en() ? english : zh;
  let active = null;

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
      storageIssue = false;
    } catch {
      storageIssue = true;
    }
  }

  function paintStatus() {
    const count = Object.keys(prepSlots).filter(slot => active?.picks[slot]?.ready).length;
    progress.value = count;
    status.textContent = t(`已备齐 ${count} / 10 件防具与饰品`, `${count} / 10 armour and accessory slots ready`);
    if (storageIssue) status.textContent += t(' · 浏览器无法保存，清单仅在本次打开时有效。', ' · Browser storage is unavailable for this session.');
  }

  function paint() {
    const {rows, picks, names} = active;
    slots.innerHTML = Object.entries(prepSlots).map(([slot, labels]) => {
      const chosen = rows[slot].find(item => item.id === picks[slot]?.id);
      const otherRing = slot === 'ring1' ? 'ring2' : 'ring1';
      const options = rows[slot].map(item => {
        const unavailable = slot.startsWith('ring') && item.unique && picks[otherRing]?.id === item.id;
        return `<option value="${item.id}"${chosen?.id === item.id ? ' selected' : ''}${unavailable ? ' disabled' : ''}>Lv.${item.equipLevel} · i${item.level} · ${escape(names[item.name] ?? item.name)}</option>`;
      }).join('');
      const icon = chosen?.icon;
      const path = icon ? `ui/icon/${String(Math.floor(icon / 1000) * 1000).padStart(6, '0')}/${String(icon).padStart(6, '0')}.tex` : '';
      return `<article class="prep-slot">
        <label for="prep-pick-${slot}">${labels[en() ? 1 : 0]}</label>
        <select id="prep-pick-${slot}" data-pick-slot="${slot}">
          <option value="">${t('选择备装', 'Choose gear')}</option>${options}
        </select>
        ${chosen ? `<div class="prep-source">
          ${icon && document.body.dataset.icons !== 'off' ? `<img src="https://v2.xivapi.com/api/asset?path=${path}&amp;format=png" width="28" height="28" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
          <div><span>${escape(en() ? translate(chosen.source || '查看物品详情') : chosen.source || '查看物品详情')}</span>
          <a href="${wikiItem(chosen.id, chosen.name)}" target="_blank" rel="noopener noreferrer">${t('物品与获取途径 ↗', 'Item & acquisition ↗')}</a></div>
        </div>` : ''}
        <label class="prep-ready"><input type="checkbox" data-ready-slot="${slot}"${chosen ? '' : ' disabled'}${chosen && picks[slot]?.ready ? ' checked' : ''}> ${t('已备齐', 'Ready')}</label>
      </article>`;
    }).join('');
    bindIconFallbacks(slots);
    paintStatus();
  }

  async function open() {
    if (root.hidden) return;
    const request = ++generation;
    const job = jobInput.value;
    const level = Number(levelInput.value);
    const key = job + '-' + level;
    const profile = prepJobs[job];
    if (!profile || !prepLevels.includes(level)) return;
    root.querySelector('#prep-role').textContent = t(profile.zh + ' · ' + profile.role + ' · 国服 7.57', profile.en + ' · ' + profile.roleEn + ' · CN 7.57');
    status.textContent = t('正在读取现有装备…', 'Loading existing gear…');
    retry.hidden = true;
    simulateButton.disabled = true;
    progress.value = 0;
    active = null;
    slots.replaceChildren();
    slots.setAttribute('aria-busy', 'true');
    try {
      if (!cache.has(key)) {
        cache.set(key, rpc('evercold-prep', {job, level}).catch(error => {
          cache.delete(key);
          throw error;
        }));
      }
      if (en() && !dictionaries.has(profile.family)) {
        dictionaries.set(profile.family, loadJSON('./locales/en-' + profile.family + '.json.gz').catch(() => {
          dictionaries.delete(profile.family);
          return {};
        }));
      }
      const [rows, names] = await Promise.all([
        cache.get(key), en() ? dictionaries.get(profile.family) : {},
      ]);
      if (request !== generation) return;
      const raw = saved[key] ?? {};
      const picks = {};
      for (const slot of Object.keys(prepSlots)) {
        const item = rows[slot].find(entry => entry.id === raw[slot]?.id);
        if (item && !(slot === 'ring2' && item.unique && picks.ring1?.id === item.id)) {
          picks[slot] = {id: item.id, ready: raw[slot]?.ready === true};
        }
      }
      active = {rows, picks, names, job: profile.job, level};
      simulateButton.disabled = false;
      saved[key] = picks;
      paint();
    } catch {
      if (request !== generation) return;
      status.textContent = t('装备目录暂时无法载入。', 'The gear catalogue could not load.');
      retry.hidden = false;
    } finally {
      if (request === generation) slots.setAttribute('aria-busy', 'false');
    }
  }

  simulateButton.onclick = async () => {
    if (!active) return;
    const current = active;
    simulateButton.disabled = true;
    try {
      const entries = Object.fromEntries(Object.entries(current.picks).map(([slot, item]) => [slot, {id:item.id, materias:[]}]));
      await simulate(current.job, current.level, entries);
    } catch {
      status.textContent = t('暂时无法打开试算，请重试。', 'Could not open the simulation. Try again.');
    } finally {
      if (current === active) simulateButton.disabled = false;
    }
  };
  jobInput.onchange = levelInput.onchange = retry.onclick = open;
  slots.onchange = event => {
    if (!active) return;
    const input = event.target;
    const slot = input.dataset.pickSlot || input.dataset.readySlot;
    if (!Object.hasOwn(prepSlots, slot)) return;
    if (input.dataset.pickSlot) {
      const item = active.rows[slot].find(entry => entry.id === Number(input.value));
      if (!item) delete active.picks[slot];
      else {
        const otherRing = slot === 'ring1' ? 'ring2' : 'ring1';
        if (slot.startsWith('ring') && item.unique && active.picks[otherRing]?.id === item.id) {
          input.value = active.picks[slot]?.id ?? '';
          return;
        }
        active.picks[slot] = {id: item.id, ready: false};
      }
      persist();
      paint();
      document.getElementById(input.id)?.focus();
    } else if (active.picks[slot]) {
      active.picks[slot].ready = input.checked;
      persist();
      paintStatus();
    }
  };
  let language = document.documentElement.lang;
  document.addEventListener('prism-language-ready', () => {
    if (language === document.documentElement.lang) return;
    language = document.documentElement.lang;
    open();
  });
  return {open};
}
