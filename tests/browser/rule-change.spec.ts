import { test, expect } from './fixtures';
import { evaluateWorkflow, readWorkflowRule, workflowFields, workflowBaseline, workflowRulePresets, type WorkflowInput } from '../../lib/workflow-notebook';
import { navigationEntries } from '../../lib/quick-navigation';
import { guideSections } from '../../lib/reading-guides';
import { traceExamples } from '../../lib/case-process';
const input=(amount:string,exception=false,purpose='Valid purpose'):WorkflowInput=>({amount,purpose,exception});

test('@logic default routing preserves all six established acceptance examples',()=>{
  for(const example of traceExamples) expect(evaluateWorkflow(example.input)).toBe(example.expected);
  expect(Object.isFrozen(workflowBaseline)).toBe(true);
});
test('@logic strict and inclusive rules differ at the boundary, not on either side',()=>{
  for(const threshold of [1,300,500,800,100000]) {
    const strict={threshold,inclusive:false},inclusive={threshold,inclusive:true};
    expect(evaluateWorkflow(input(String(threshold)),strict)).toBe('review');
    expect(evaluateWorkflow(input(String(threshold)),inclusive)).toBe('exception');
    for(const amount of [threshold-.01,threshold+.01]) expect(evaluateWorkflow(input(String(amount)),strict)).toBe(evaluateWorkflow(input(String(amount)),inclusive));
  }
});
test('@logic invalid fields always stop routing before exceptions and authorisation',()=>{
  for(const rule of workflowRulePresets) for(const exception of [false,true]) {
    for(const amount of ['', ' ', '0','-1','100000.01','NaN','Infinity']) expect(evaluateWorkflow(input(amount,exception),rule)).toBe('incomplete');
    for(const purpose of ['', '  ','ab','用 ']) expect(evaluateWorkflow(input('800',exception,purpose),rule)).toBe('incomplete');
  }
  expect(workflowFields(input('0',true,'ab'))).toEqual({amount:false,purpose:false});
  expect(workflowFields(input('0.01',false,'  用途三  '))).toEqual({amount:true,purpose:true});
});
test('@logic an exception record preserves the valid route under every preset',()=>{
  for(const rule of workflowRulePresets) for(const amount of ['0.01','300','500','501','800','100000']) expect(evaluateWorkflow(input(amount,true),rule)).toBe('review');
});
test('@logic increasing a strict threshold cannot create a new exception route',()=>{
  for(const amount of ['1','299','300','350','500','501','800','99999','100000']) {
    const results=[1,300,500,800,100000].map(threshold=>evaluateWorkflow(input(amount),{threshold,inclusive:false}));
    const firstReview=results.indexOf('review');if(firstReview>=0) expect(results.slice(firstReview).every(result=>result==='review')).toBe(true);
  }
});
test('@logic presets change the intended examples while keeping inputs and baseline fixed',()=>{
  const before=JSON.stringify(traceExamples),baseline=JSON.stringify(workflowBaseline);
  expect(workflowRulePresets.map(rule=>traceExamples.filter(example=>evaluateWorkflow(example.input)!==evaluateWorkflow(example.input,rule)).length)).toEqual([1,2,1,0]);
  expect(JSON.stringify(traceExamples)).toBe(before);expect(JSON.stringify(workflowBaseline)).toBe(baseline);
});
test('@logic rule drafts reject missing, fractional, nonfinite and out-of-range thresholds',()=>{
  for(const value of ['', ' ', '0','-1','0.5','300.1','100001','Infinity','NaN','words']) expect(readWorkflowRule(value,true)).toBeNull();
  for(const threshold of [1,300,500,800,100000]) for(const inclusive of [false,true]) expect(readWorkflowRule(String(threshold),inclusive)).toEqual({threshold,inclusive});
});

test('@logic rule comparison discovery and reading guide use the same localized targets',()=>{
  for(const locale of ['en','zh'] as const){
    expect(navigationEntries(locale).find(entry=>entry.id==='rule-change')?.href).toBe((locale==='zh'?'/zh':'')+'/work/requirements-to-rules#rule-change-title');
    const ids=guideSections('requirements',locale).map(section=>section.id);expect(ids).toContain('rule-change-title');expect(ids).toContain('requirements-handoff-title');
  }
});

for(const prefix of ['', '/zh'])test(`Rule desk compares presets, rejects bad drafts and keeps the baseline ${prefix||'en'}`,async({page})=>{
  await page.goto(prefix+'/work/requirements-to-rules#rule-change-title');const desk=page.locator('.rule-change-desk');
  await expect(desk.locator('.rule-comparison-table tbody tr')).toHaveCount(6);await expect(desk.locator('tr[data-changed]')).toHaveCount(1);
  for(const [index,count] of [1,2,1,0].entries()){await desk.locator('.rule-presets button').nth(index).click();await expect(desk.locator('tr[data-changed]')).toHaveCount(count);}
  await desk.locator('.rule-editor input').fill('300');await expect(desk.locator('.rule-pair strong').last()).toHaveText('> 500');
  await desk.locator('.rule-editor button').click();await expect(desk.locator('tr[data-changed]')).toHaveCount(2);
  await desk.locator('.rule-editor input').fill('');await desk.locator('.rule-editor button').click();await expect(desk.locator('.rule-editor input')).toHaveAttribute('aria-invalid','true');await expect(desk.locator('tr[data-changed]')).toHaveCount(2);await expect(desk.locator('.rule-pair strong').first()).toHaveText('> 500');
  await desk.locator('.rule-custom summary').click();await desk.locator('.rule-custom-fields input').nth(1).fill('ab');await expect(desk.locator('.rule-custom-results dd').first()).toHaveText(prefix?'先修正字段':'Correct the fields first');await expect(desk.locator('.rule-custom-results dd').last()).toHaveText(prefix?'先修正字段':'Correct the fields first');
});
test('Single-request validation describes the same limits as its controls',async({page})=>{
  await page.goto('/zh/work#workflow-notebook');const desk=page.locator('.workflow-notebook');await desk.locator('input[type=text]').fill('ab');await expect(desk.locator('input[type=text]')).toHaveAttribute('aria-invalid','true');await expect(desk.locator('.workflow-result')).toContainText('至少 3 个字符');
  await desk.locator('.workflow-rule-link a').click();await expect(page).toHaveURL(/#rule-change-title$/);
});
