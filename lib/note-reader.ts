import type { LifeNote } from './life-notes';
import type { Locale } from './site';
import { readingMinutes } from './reading-time';

export function noteMinutes(note:LifeNote,locale:Locale){const copy=note[locale];return readingMinutes([copy.title,copy.deck,...copy.paragraphs].join(' '));}
export function parallelEdition(search:string){const values=new URLSearchParams(search).getAll('edition');return values.length===1&&values[0]==='parallel';}
export function noteReaderSuffix(search:string,hash:string){const anchor=/^#note-paragraph-([1-9]\d?)$/.test(hash)?hash:'';return (parallelEdition(search)?'?edition=parallel':'')+anchor;}
export function paragraphPreview(text:string,locale:Locale){const limit=locale==='zh'?38:90;const sentence=text.match(locale==='zh'?/^.*?[。！？]/:/^.*?[.!?](?:\s|$)/)?.[0].trim()??text;return sentence.length>limit?sentence.slice(0,limit).trimEnd()+'…':sentence;}
export function noteParagraphs(note:LifeNote,locale:Locale){const other=locale==='zh'?'en':'zh';return Array.from({length:Math.max(note[locale].paragraphs.length,note[other].paragraphs.length)},(_,index)=>({id:`note-paragraph-${index+1}`,number:index+1,primary:note[locale].paragraphs[index]??'',secondary:note[other].paragraphs[index]??''}));}
