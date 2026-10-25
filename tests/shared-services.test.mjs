import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
test('All original game editions expose an opt-in shared board and the note has reading metadata',async()=>{
 for(const prefix of ['', '/zh']){const play=await readFile('out'+prefix+'/life/play.html','utf8');assert.equal((play.match(/class="shared-board"/g)||[]).length,2);const start=await readFile('out'+prefix+'/life/start-sequence.html','utf8');assert.equal((start.match(/class="shared-board"/g)||[]).length,1);const note=await readFile('out'+prefix+'/life/notes/old-projects-new-questions.html','utf8');assert.ok(note.includes('class="note-publication"'));assert.ok(note.includes('2026-10-25'));assert.match(note,/class="reading-tools"/);}
});
