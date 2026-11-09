import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const js=ts.transpileModule(fs.readFileSync(new URL('../lib/sound-room.ts',import.meta.url),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const m=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
test('equal-tempered pitches retain A4, middle C and octave relationships',()=>{
  assert.equal(m.noteFrequency(69),440);assert.equal(m.noteFrequency(81),880);assert.ok(Math.abs(m.noteFrequency(60)-261.6255653)<1e-6);assert.equal(m.noteName(60),'C4');
  for(let note=36;note<90;note++)assert.ok(Math.abs(m.noteFrequency(note+12)/m.noteFrequency(note)-2)<1e-12);
});
test('known major/minor triads and both inversions match hand-computed notes',()=>{
  const s=m.defaultSound;assert.deepEqual(m.soundChord(s,0).notes,[48,52,55]);assert.deepEqual(m.soundChord({...s,inversion:1},0).notes,[52,55,60]);assert.deepEqual(m.soundChord({...s,inversion:2},0).notes,[55,60,64]);
  assert.deepEqual(m.soundChord({...s,mode:'minor'},0).notes,[48,51,55]);assert.equal(m.soundChord(s,6).quality,'diminished');assert.equal(m.soundChord({...s,mode:'minor'},1).quality,'diminished');
});
test('all roots, modes and inversions preserve pitch classes and ascending voicing',()=>{
  for(let key=0;key<12;key++)for(const mode of ['major','minor'])for(let degree=0;degree<7;degree++)for(let inversion=0;inversion<3;inversion++){
    const s={...m.defaultSound,key,mode,inversion},c=m.soundChord(s,degree),base=m.soundChord({...s,inversion:0},degree);
    assert.equal(c.notes.length,3);assert.ok(c.notes[0]<c.notes[1]&&c.notes[1]<c.notes[2]);assert.deepEqual(c.notes.map(n=>n%12).sort(),base.notes.map(n=>n%12).sort());assert.ok(c.notes.every(n=>n>=48&&n<=85));
  }
});
test('schedules contain twelve bounded events, exact two-beat slots and distinct arpeggio onsets',()=>{
  const original=m.soundPlan(m.defaultSound);assert.equal(original.slot,1.25);assert.equal(original.duration,5.15);assert.equal(original.events.length,12);
  for(const bpm of [60,96,140])for(const style of ['together','arpeggio']){
    const p=m.soundPlan({...m.defaultSound,bpm,style});assert.equal(p.events.length,12);
    for(const e of p.events){assert.ok(e.start>=e.step*p.slot);assert.ok(e.duration>.138);assert.ok(e.start+e.duration<=(e.step+1)*p.slot+1e-9);}
    for(let step=0;step<4;step++){const rows=p.events.filter(e=>e.step===step);assert.equal(new Set(rows.map(e=>e.start)).size,style==='together'?1:3);}
  }
});
test('settings links and recipes reject invalid fields and canonicalise additional data',()=>{
  for(const preset of m.soundPresets){assert.deepEqual(m.readSoundHash(m.soundHash(preset)),preset);assert.deepEqual(m.readSoundRecipe(m.soundRecipe(preset)),preset);}
  for(const value of [{...m.defaultSound,key:12},{...m.defaultSound,bpm:59},{...m.defaultSound,inversion:3},{...m.defaultSound,volume:26},{...m.defaultSound,degrees:[0,1,2]},{...m.defaultSound,degrees:[0,1,2,7]},{...m.defaultSound,wave:'square'}])assert.equal(m.validSound(value),false);
  assert.ok(!m.soundHash({...m.defaultSound,private:'PRIVATE'}).includes('PRIVATE'));
  for(const hash of ['','#sound=%','#sound='+encodeURIComponent('{"v":2}'),'#sound='+ 'x'.repeat(1600)])assert.equal(m.readSoundHash(hash),null);
  assert.equal(m.readSoundRecipe('null'),null);assert.equal(m.readSoundRecipe('x'.repeat(7000)),null);
});
test('PCM WAV has a correct RIFF header, bounded signed samples and finite-value recovery',()=>{
  const wav=m.pcmWav(new Float32Array([-2,-1,0,.5,1,2,NaN]),44100),view=new DataView(wav.buffer),ascii=(a,b)=>String.fromCharCode(...wav.slice(a,b));
  assert.equal(ascii(0,4),'RIFF');assert.equal(ascii(8,12),'WAVE');assert.equal(view.getUint32(4,true),wav.length-8);assert.equal(view.getUint16(22,true),1);assert.equal(view.getUint32(24,true),44100);assert.equal(view.getUint32(28,true),88200);assert.equal(view.getUint16(34,true),16);assert.equal(view.getUint32(40,true),14);
  assert.deepEqual(Array.from({length:7},(_,i)=>view.getInt16(44+i*2,true)),[-32768,-32768,0,16384,32767,32767,0]);
});
test('cloning isolates a reference and notes retain every applied input and pitch',()=>{
  const reference=m.cloneSound(m.defaultSound),next=m.cloneSound(reference);next.degrees[0]=6;assert.equal(reference.degrees[0],0);
  const text=m.soundNotes(reference,false);for(const field of ['96','triangle','together','12%','C3','130.81','5.150'])assert.ok(text.includes(field));
});
