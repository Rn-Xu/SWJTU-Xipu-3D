// The same geometry is built by the viewer and the offline Blender exporter.
// This function is serialized into the local page, so all of its helpers live here.
export function capture(){
  const {outdoor,room,readingRoom,records,treeMeshes,paving,waterMesh,floor,steps,backdrop}=campus.sources();
  const tracked=new Map(records.map(r=>[r.obj,r]));
  const objects=[],meshes=[],textures=[],chunks=[],images=new Map(),cache=new Map();
  let length=0;
  function put(array){
    const data=new Uint8Array(array.buffer,array.byteOffset,array.byteLength);
    const start=length;length+=data.length;
    chunks.push(data);return [start,data.length]
  }
  function texture(canvas){
    if(!(canvas instanceof HTMLCanvasElement))throw Error('Expected a locally drawn canvas');
    if(images.has(canvas))return images.get(canvas);
    const binary=atob(canvas.toDataURL('image/png').split(',')[1]);
    const buf=new Uint8Array(binary.length);
    for(let k=0;k<buf.length;k++)buf[k]=binary.charCodeAt(k);
    const id=textures.push({png:put(buf),w:canvas.width,h:canvas.height})-1;
    images.set(canvas,id);return id
  }
  function geometry(g,kind,canvas){
    if(cache.has(g)&&!canvas)return cache.get(g);
    const pos=g.getAttribute('position'),attrs=g.attributes;
    const idx=g.index?.array??Uint32Array.from({length:pos.count},(_,k)=>k);
    const spec={kind,xyz:put(pos.array),indices:put(Uint32Array.from(idx))};
    if(canvas){
      spec.uv=put(attrs.uv.array);spec.image=texture(canvas)
    }else if(attrs.rgba)spec.rgba=put(attrs.rgba.array);
    const id=meshes.push(spec)-1;
    if(!canvas)cache.set(g,id);return id
  }
  // Trace the same expanded campus outline used by the atlas. Its cap carries the
  // road texture. A small rim gives the base thickness in an oblique view.
  function footprint(){
    const mask=campus.atlas.base.material.uniforms.cutout.value.image;
    const n=1024,el=document.createElement('canvas');el.width=n;el.height=n;
    const ctx=el.getContext('2d');ctx.drawImage(mask,0,0,n,n);
    const pix=ctx.getImageData(0,0,n,n).data,W=n+1,edges=new Map();
    const on=(x,y)=>x>=0&&x<n&&y>=0&&y<n&&pix[(x+y*n)*4]>=128;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(on(x,y)){
      const a=x+y*W;
      if(!on(x,y-1))edges.set(a,a+1);
      if(!on(x+1,y))edges.set(a+1,a+W+1);
      if(!on(x,y+1))edges.set(a+W+1,a+W);
      if(!on(x-1,y))edges.set(a+W,a)
    }
    let outer=[];
    while(edges.size){
      let j=edges.keys().next().value;
      const path=[];
      while(edges.has(j)){
        path.push([j%W,Math.floor(j/W)]);
        const k=j;j=edges.get(k);edges.delete(k)
      }
      if(path.length>outer.length)outer=path
    }
    // Remove individual pixel stair-steps but retain sharp changes of direction.
    function simplify(points){
      const [x,y]=points[0],[u,v]=points.at(-1),dx=u-x,dy=v-y,d=dx*dx+dy*dy||1;
      let high=.89,at=0;
      for(let i=1;i<points.length-1;i++){
        const [a,b]=points[i],t=Math.max(0,Math.min(1,((a-x)*dx+(b-y)*dy)/d));
        const h=Math.hypot(a-x-dx*t,b-y-dy*t);
        if(h>high){high=h;at=i}
      }
      if(!at)return [points[0]];
      return simplify(points.slice(0,at+1)).concat(simplify(points.slice(at)))
    }
    const poly=simplify([...outer,outer[0]]).map(([x,y])=>[x*1800/n-135,y*1800/n-900]);
    if(poly.length<15)throw Error('Missing campus outline');
    return poly
  }
  // Bake the atlas turf and paving colours into a portable diffuse texture.
  function diffuse(){
    const image=document.createElement('canvas');
    image.width=paving.width;image.height=paving.height;
    const pen=image.getContext('2d');pen.drawImage(paving,0,0);
    const pixels=pen.getImageData(0,0,image.width,image.height),p=pixels.data;
    for(let i=0;i<p.length;i+=4){
      const r=p[i],g=p[i+1],b=p[i+2];
      if(g-b>19&&g-r>-6){
        p[i]=148+(g-133)*.81;p[i+1]=180+(g-133)*.78;p[i+2]=138+(g-133)*.64
      }else if(Math.max(r,g,b)-Math.min(r,g,b)<36){
        p[i]=r*.58+94;p[i+1]=g*.58+93;p[i+2]=b*.58+86
      }
    }
    pen.putImageData(pixels,0,0);return image
  }
  const outline=footprint(),ground=texture(diffuse());
  const keep=new Set(['Lamp','Bike','Seat','三教 · 蓝车','三教 · 黄车','电动车','广场 · 绿篱','广场 · 冬树']);
  const identity=new THREE.Matrix4(),local=new THREE.Matrix4(),world=new THREE.Matrix4();
  function add(obj,scene,tree=-1){
    if(!obj.isMesh||obj===floor||obj===steps)return;
    const name=obj.name,record=tracked.get(obj);
    if(scene===0&&tree<0&&!record&&!name.includes('车门'))return;
    if(obj.isInstancedMesh&&tree<0&&!keep.has(name))return;
    if(name==='校外远景'||name==='落叶'||name==='校园行人')return;
    const geo=record?.fine??obj.geometry;
    let picture=obj.material.map?.image;
    if(!picture&&scene===2)picture=backdrop(obj);
    let kind=tree>=0?'tree'+tree:obj===waterMesh?'water':picture?'label':'solid';
    if(obj.material.uniforms?.campusImage)kind='view';
    if(kind==='solid'&&!geo.attributes.rgba)kind='glass';
    const title=kind==='view'?'窗外 · 犀湖':kind==='glass'?'三教 · 中庭玻璃':(name.trim()||'图文');
    const mesh=geometry(geo,kind,picture);
    const matrices=[];
    for(let i=0;i<(obj.isInstancedMesh?obj.count:1);i++){
      if(obj.isInstancedMesh)obj.getMatrixAt(i,local);
      world.multiplyMatrices(obj.matrixWorld,obj.isInstancedMesh?local:identity);
      matrices.push(world.toArray())
    }
    if(matrices.length)objects.push({scene,name:title,mesh,matrices})
  }
  for(const [s,space] of [outdoor,room,readingRoom].entries())space.traverse(o=>add(o,s));
  treeMeshes.forEach((o,i)=>{o.updateMatrixWorld(true);add(o,0,i)});
  const all=new Uint8Array(length);
  let offset=0;
  for(const part of chunks){all.set(part,offset);offset+=part.length}
  globalThis.readScenePart=(start,end)=>{
    let s='';
    for(let j=start;j<end;j+=16384)s+=String.fromCharCode(...all.subarray(j,Math.min(j+16384,end)));
    return btoa(s)
  };
  return {length,objects,meshes,textures,outline,ground}
}
