// Publish a navigation index directly from the 3D viewer's coordinate frame.
import {inspect,root} from './browser.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const checking=process.argv.includes('--check');
const base=process.argv.includes('--build')?join(root,'build'):root;
await inspect(async({run,until})=>{
  await until("typeof campus!=='undefined' && !!campus && document.querySelector('#busy').hidden");
  const rows=await run(`campus.catalog.map(s=>({name:s.n,id:s.id,category:s.kind,x:Math.round(s.anchor[0]*10)/10,
    y:Math.round(-s.anchor[1]*10)/10,views:campus.views(s).map(v=>v[0])}))`);
  const lines=['# 犀浦校区地点索引','',
    rows.length+' 个地点，共 '+rows.reduce((n,r)=>n+r.views.length,0)+' 个地面视角。坐标取自鸟瞰图标注中心，以米为单位，供在 Blender 全校场景内查找附近物体。建筑中心、漫游落点与物体原点可能不同。','',
    '解压后在浏览器中打开 [index.html](../index.html)，把表中的片段加到地址末尾。将 `#walk/` 改成 `#map/` 可定位到鸟瞰图。视角从 0 开始编号，例如 `#walk/lib/3` 是图书馆门廊。','',
    '这里的链接编号与随附底图对应。替换底图或调整建筑顺序后，可用 [catalog.mjs](../tools/catalog.mjs) 重新生成索引。',''];
  for(const tag of ['校门','教学','生活','地标','运动']){
    const subset=rows.filter(r=>r.category===tag);
    lines.push('## '+tag+' · '+subset.length+' 处','','| 地点 | 漫游入口 | Blender X | Blender Y | 视角顺序 |','| --- | --- | ---: | ---: | --- |');
    for(const r of subset)lines.push('| '+r.name+' | `#walk/'+r.id+'` | '+r.x+' | '+r.y+' | '+r.views.join('、')+' |');
    lines.push('')
  }
  lines.push('© 2026 SWJTU-Xipu-3D 项目作者 · [CC BY 4.0](../LICENSE-MODELS.md)　坐标数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。','');
  const out=lines.join('\n');
  if(checking)assert.equal(out,readFileSync(join(root,'docs/PLACES.md'),'utf8'));
  else{
    mkdirSync(join(root,'build/docs'),{recursive:true});
    writeFileSync(join(root,'build/docs/PLACES.md'),out)
  }
  console.log('Indexed',rows.length,'campus locations.')
},base);
