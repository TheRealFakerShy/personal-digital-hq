"""Deterministic web shards from the pinned canonical desktop catalog."""
from pathlib import Path
import gzip,json,hashlib
root=Path(__file__).resolve().parents[1]/'public/prism'
c=json.loads(gzip.decompress((root/'catalog.json.gz').read_bytes()))
families={'tank':['GLA','MRD','PLD','WAR','DRK','GNB'],'healer':['CNJ','WHM','SCH','AST','SGE'],'striking':['PGL','MNK','SAM','BST'],'maiming':['LNC','DRG','RPR'],'scouting':['ROG','NIN','VPR'],'ranged':['ARC','BRD','MCH','DNC'],'caster':['THM','ACN','BLM','SMN','RDM','BLU','PCT'],'craft':['CRP','BSM','ARM','GSM','LTW','WVR','ALC','CUL'],'gather':['MIN','BTN','FSH']}
out=root/'data';out.mkdir(exist_ok=True)
def write(name,data):
 raw=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
 body=gzip.compress(raw,mtime=0);sha=hashlib.sha256(body).hexdigest();file=f'{name}-{sha[:12]}.json.gz';(out/file).write_bytes(body)
 return dict(file=file,bytes=len(body),sha256=sha)
common={k:v for k,v in c.items() if k not in ('items','ui')};common['ui']={'duties':c['ui']['duties'],'icons':{}}
manifest=dict(version=2,snapshot=c['manifest']['catalog_sha256'],common=write('common',common),chunks={},jobs={})
for family,jobs in families.items():
 items=[dict(g,icon=c['ui']['icons'].get(str(g['id']))) for g in c['items'] if any(j in g['jobs'] for j in jobs)]
 manifest['chunks'][family]=dict(write(family,items),items=len(items))
 for j in jobs:manifest['jobs'][j]=family
(out/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'full_bytes':(root/'catalog.json.gz').stat().st_size,'common_bytes':manifest['common']['bytes'],'WHM_first_bytes':manifest['common']['bytes']+manifest['chunks']['healer']['bytes'],'BLM_first_bytes':manifest['common']['bytes']+manifest['chunks']['caster']['bytes'],'all_shards_bytes':sum(x['bytes'] for x in manifest['chunks'].values())+manifest['common']['bytes']}))
