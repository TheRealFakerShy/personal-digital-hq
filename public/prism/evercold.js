const url = new URL(location.href);
let preference;
try { preference = localStorage.getItem('prism-language-v1'); } catch {}
const requested = url.searchParams.get('lang');
const english = ['en', 'zh'].includes(requested) ? requested === 'en'
  : ['en', 'zh'].includes(preference) ? preference === 'en'
  : !navigator.language.toLowerCase().startsWith('zh');
document.documentElement.lang = english ? 'en' : 'zh-CN';
if (english) {
  document.title = 'Evercold · Prism XIV 8.0 Outlook';
  document.querySelector('meta[name=description]').content = 'Prism XIV Evercold outlook and an interactive gear-stat sensitivity experiment.';
  for (const node of document.querySelectorAll('[data-en]')) node.textContent = node.dataset.en;
}
const languageLink = document.getElementById('outlook-language');
languageLink.href = english ? '?lang=zh' : '?lang=en';
languageLink.textContent = english ? '简体中文' : 'English';
languageLink.hreflang = english ? 'zh-CN' : 'en';
for (const link of document.querySelectorAll('[data-prism-path]')) {
  const target = new URL(link.href);
  target.searchParams.set('lang', english ? 'en' : 'zh');
  link.href = target.href;
}

const form = document.getElementById('outlook-weights');
const inputs = ['crit', 'det', 'direct'].map(stat => form.elements.namedItem(stat));
function calculate() {
  const [crit, det, direct] = inputs.map(input => input.valueAsNumber);
  const scoreA = 120 * crit + 40 * det;
  const scoreB = 40 * crit + 100 * det + 35 * direct;
  const delta = scoreA - scoreB;
  const threshold = (60 * det + 35 * direct) / 80;
  const max = Math.max(scoreA, scoreB, 1);
  for (const [id, score] of [['a', scoreA], ['b', scoreB]]) {
    document.getElementById('score-' + id).value = score.toFixed(2);
    document.getElementById('bar-' + id).style.setProperty('--fill', 100 * score / max + '%');
  }
  for (const input of inputs) document.getElementById(input.name + '-value').value = input.valueAsNumber.toFixed(2);
  const winner = delta > 0 ? 'A' : 'B';
  const gap = Math.abs(delta).toFixed(2);
  const tied = Math.abs(delta) < 1e-8;
  const result = english
    ? (tied ? 'The profiles tie.' : `${winner} leads by ${gap} points.`)
    : (tied ? '两套方案同分。' : `${winner} 领先 ${gap} 分。`);
  const crossing = threshold >= 2
    ? (english ? ' A cannot overtake within this slider range.' : ' 当前滑块范围内 A 无法反超。')
    : (english ? ` A leads above a Crit weight of ${threshold.toFixed(3)}.` : ` 暴击权重超过 ${threshold.toFixed(3)} 时 A 领先。`);
  document.getElementById('outlook-comparison').textContent = result + crossing;
}
form.addEventListener('input', calculate);
form.addEventListener('click', event => {
  const preset = event.target.closest('[data-weights]');
  if (!preset) return;
  preset.dataset.weights.split(',').forEach((weight, index) => { inputs[index].value = weight; });
  calculate();
});
calculate();
