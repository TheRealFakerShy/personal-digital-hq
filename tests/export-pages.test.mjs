import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { checkExportPages } from '../scripts/check-export-pages.mjs';

test('A reported render without a matching exported page fails the deployment guard', async () => {
  const root=await mkdtemp(join(tmpdir(),'ljl-export-'));
  try {
    const output=join(root,'out'),manifest=join(root,'manifest.json'); await mkdir(output);
    const data={routes:{'/':{routeType:'page'},'/new-article':{routeType:'page'},'/_not-found':{routeType:'page'},'/feed.xml':{routeType:'route'}},notFoundRoutes:[]};
    await writeFile(manifest,JSON.stringify(data)); await writeFile(join(output,'index.html'),'<h1>Home</h1>');
    await assert.rejects(checkExportPages({manifest,output}),/incomplete: \/new-article/);
    await writeFile(join(output,'new-article.html'),''); await assert.rejects(checkExportPages({manifest,output}),/incomplete/);
    await writeFile(join(output,'new-article.html'),'<h1>New article</h1>'); assert.equal(await checkExportPages({manifest,output}),2);
    data.routes['/../outside']={routeType:'page'}; await writeFile(manifest,JSON.stringify(data)); await assert.rejects(checkExportPages({manifest,output}),/Unexpected/);
    await writeFile(manifest,JSON.stringify({routes:{},notFoundRoutes:[]})); await assert.rejects(checkExportPages({manifest,output}),/No public/);
  } finally { await rm(root,{recursive:true,force:true}); }
});
