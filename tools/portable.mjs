// Only used on the uncompressed, factory-startup files produced by assemble.py.
// Resolve fields from Blender's embedded SDNA rather than guessing path lengths
// or replacing substrings in arbitrary mesh or image buffers.
import assert from 'node:assert/strict';

function schema(dna){
  let p=0;
  const tag=name=>{
    assert.equal(dna.toString('ascii',p,p+4),name,'Unexpected Blender file structure');
    p+=4
  };
  const short=()=>{const n=dna.readUInt16LE(p);p+=2;return n};
  const count=()=>{const n=dna.readUInt32LE(p);p+=4;return n};
  const align=()=>{p=Math.ceil(p/4)*4};
  function table(name){
    tag(name);
    const data=Array.from({length:count()},()=>{
      const start=p,end=dna.indexOf(0,p);
      assert(end>=p);p=end+1;return dna.toString('ascii',start,end)
    });
    align();return data
  }
  tag('SDNA');
  const fields=table('NAME'),types=table('TYPE');
  tag('TLEN');
  const sizes=types.map(short);align();
  tag('STRC');
  return Array.from({length:count()},()=>{
    const idx=short(),n=short(),members=new Map();
    let offset=0;
    for(let j=0;j<n;j++){
      const type=short(),name=fields[short()];
      const repeats=Array.from(name.matchAll(/\[(\d+)\]/g),m=>Number(m[1])).reduce((x,y)=>x*y,1);
      const size=(name.includes('*')?8:sizes[type])*repeats;
      members.set(name.split('[')[0],{type:types[type],offset,size});offset+=size
    }
    return {type:types[idx],members,size:sizes[idx],span:offset}
  })
}

export function portable(raw){
  assert.equal(raw.toString('ascii',0,9),'BLENDER-v','Export using 64-bit Blender 4.5 LTS');
  const blocks=[];
  for(let p=12;p+24<=raw.length;){
    const code=raw.toString('ascii',p,p+4),next=p+24+raw.readUInt32LE(p+4);
    if(code==='ENDB')break;
    assert(next<=raw.length);
    blocks.push({code,index:raw.readUInt32LE(p+16),body:raw.subarray(p+24,next)});
    p=next
  }
  const layouts=schema(blocks.find(b=>b.code==='DNA1').body);
  const names=new Map(layouts.map(s=>[s.type,s]));
  function field(view,key){
    const layout=names.get(view.type),item=layout.members.get(key);
    assert(item && layout.size===layout.span && layout.size===view.bytes.length,'Unsupported field '+view.type+'.'+key);
    const bytes=view.bytes.subarray(item.offset,item.offset+item.size);
    return {bytes,type:item.type}
  }
  function string(view,key,value){
    const {bytes,type}=field(view,key);
    assert.equal(type,'char');
    const end=bytes.indexOf(0);
    assert(end>=0);
    if(value===undefined){bytes.fill(0,end);return}
    assert(Buffer.byteLength(value)<bytes.length);
    bytes.fill(0);bytes.write(value)
  }
  let globals=0;
  for(const {index,body,code} of blocks){
    const type=layouts[index]?.type,view={bytes:body,type};
    if(code==='GLOB'&&type==='FileGlobal'){
      string(view,'filename','Xipu.blend');globals++
    }else if(type==='FileSelectParams'||type==='FileAssetSelectParams'){
      const params=type==='FileSelectParams'?view:field(view,'base_params');
      string(params,'dir','//');
      for(const key of ['file','renamefile','filter_search'])string(params,key,'')
    }else if(type==='View3D'||type==='Scene'){
      const shading=field(type==='View3D'?view:field(view,'display'),'shading');
      string(shading,'studio_light');string(shading,'lookdev_light');
      string(shading,'matcap','clay_studio.exr')
    }else if(type==='ImagePackedFile')string(view,'filepath');
    else if(type==='Image')string(view,'name')
  }
  assert.equal(globals,1,'Missing FileGlobal');
  return raw
}
