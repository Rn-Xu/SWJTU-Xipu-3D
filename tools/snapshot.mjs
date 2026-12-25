// Export the actual runtime scene with an isolated local browser and Blender.
import {existsSync,mkdtempDisposableSync,readFileSync,writeFileSync,appendFileSync,
        copyFileSync} from 'node:fs';
import {portable} from './portable.mjs';
import {join,basename} from 'node:path';
import {spawnSync} from 'node:child_process';
import {zstdCompressSync,zstdDecompressSync,constants as z} from 'node:zlib';
import assert from 'node:assert/strict';
import {inspect,root} from './browser.mjs';
import {capture} from './capture.mjs';

function blender(script,...args){
  const bin=process.env.BLENDER_PATH||['/Applications/Blender.app/Contents/MacOS/Blender',
    '/usr/bin/blender','C:/Program Files/Blender Foundation/Blender 4.5/blender.exe'].find(existsSync)||'blender';
  const result=spawnSync(bin,['--background','--factory-startup','--disable-autoexec','--python-exit-code','1',
    '--python',join(root,'tools',script),'--',...args],{cwd:root,stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)throw Error('Blender failed: '+script)
}

async function extract(dir){
  await inspect(async({run,until})=>{
    await until("typeof campus!=='undefined' && !!campus && document.querySelector('#busy').hidden");
    const scene=await run('('+capture.toString()+')()');
    writeFileSync(join(dir,'scene.json'),JSON.stringify(scene));
    const target=join(dir,'scene.bin');
    for(let i=0;i<scene.length;i+=1048576){
      const end=Math.min(i+1048576,scene.length);
      const bytes=Buffer.from(await run('readScenePart('+i+','+end+')'),'base64');
      assert.equal(bytes.length,end-i);
      appendFileSync(target,bytes)
    }
    console.log('Captured',scene.meshes.length,'mesh buffers and',scene.textures.length,'local textures.')
  },join(root,'build'))
}

function audit(raw){
  assert.equal(raw.subarray(0,7).toString(),'BLENDER');
  for(const pattern of [root,'/Users/','/home/','/private/var/folders/','/var/folders/','\\Users\\','.stage-','scene.bin','scene.json']){
    if(raw.includes(pattern))throw Error('Non-portable path in Blender file: '+pattern)
  }
}
export function verify(path){
  const file=readFileSync(path);
  audit(file.subarray(0,7).toString()==='BLENDER'?file:zstdDecompressSync(file));
  blender('verify_blend.py',path)
}
async function assemble(){
  const path=join(root,'build/models/Xipu.blend');
  await import('./build.mjs');
  const temp=mkdtempDisposableSync(join(root,'build/.stage-'));
  try{
    await extract(temp.path);
    const rawPath=join(temp.path,'Xipu.blend');
    blender('assemble.py',temp.path);
    const data=portable(readFileSync(rawPath));
    audit(data);
    const safe=join(temp.path,'packed.blend');
    writeFileSync(safe,zstdCompressSync(data,{params:{[z.ZSTD_c_compressionLevel]:6}}));
    verify(safe);
    copyFileSync(safe,path);
    console.log('Saved',basename(path))
  }finally{temp.remove()}
}
if(import.meta.main){
  if(process.argv.includes('--check'))verify(join(root,'models/Xipu.blend'));
  else await assemble()
}
