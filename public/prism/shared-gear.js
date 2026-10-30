const groups=[['PLD','WAR','DRK','GNB'],['WHM','SCH','AST','SGE'],['MNK','SAM'],['DRG','RPR'],['NIN','VPR'],['BRD','MCH','DNC'],['BLM','SMN','RDM','PCT']];
export const sharedJobGroup=job=>groups.find(g=>g.includes(job))?.slice()??[];
export function normalizeSharedJobs(job,raw=[]){if(!Array.isArray(raw)||raw.some(j=>!sharedJobGroup(job).includes(j)))throw Error('共通职业须使用同一类防具');return [...new Set(raw)];}
export const combatSharedAllowed=(gear,position,jobs=[])=>['mainhand','offhand'].includes(position)||jobs.every(j=>gear.jobs.includes(j));
