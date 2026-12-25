// Walking world. Local horizontal coordinates are in metres, x follows the entrance avenue.
function buildCampus(T,plan,library){
 'use strict';
 const $=id=>document.getElementById(id);
 const {PI,cos,sin,abs,min,max,sqrt,pow}=Math,TAU=2*PI;
 const clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function seeded(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function circle(c,color,x,y,r){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 const canvas3=$('world');
 const renderer=new T.WebGLRenderer({canvas:canvas3,alpha:false,antialias:true,powerPreference:'high-performance',stencil:false});
 const outdoor=new T.Scene(),room=new T.Scene(),eye=new T.PerspectiveCamera(62,1,.065,1420);
 const v3=(x,y,z)=>new T.Vector3(x,y,z),flat=(x,z)=>new T.Vector2(x,z);
 const project=new T.Vector3(),rnd=seeded(973122),almost=(x,t)=>Math.abs(x)<t;
 const lerpAng=a=>Math.atan2(sin(a),cos(a)),between=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 const rad=(z,x)=>Math.atan2(z,x),sq=x=>x*x;
 const nearLine=(x,z,[ax,az],[bx,bz])=>{
  const dx=bx-ax,dz=bz-az,r=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1));
  return Math.hypot(x-ax-r*dx,z-az-r*dz)
 };
 const inRing=(x,z,p)=>{
  let yes=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const [a,b]=p[i],[u,v]=p[j];if((b>z)!=(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
  }return yes
 };
 function limits(p){
  const xs=p.map(v=>v[0]),zs=p.map(v=>v[1]);return [min(...xs),min(...zs),max(...xs),max(...zs)]
 }
 const textOf=(el,value)=>{if(el.textContent!==value)el.textContent=value};
 const cc=(w,h)=>{const a=canvas(w,h);return [a,a.getContext('2d')]};
 const records=[],R=new T.Matrix4();
 const tex=(image,repeat=false)=>{
  const t=new T.CanvasTexture(image);
  if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t
 };
 const cache=new Map();
 function tint(hex){
  if(Array.isArray(hex))return hex;
  const v=cache.get(hex);if(v)return v;
  const k=parseInt(hex.slice(0,6),16),a=[k>>16,(k>>8)&255,k&255,({s:1,m:2,w:3,b:4,g:5,e:6,f:7,r:8,t:9,h:10,d:11,o:12,n:13,a:14})[hex[6]]||0];
  cache.set(hex,a);return a
 }
 const tone=(col,k)=>{const [r,g,b,j]=tint(col);return [min(255,r*k),min(255,g*k),min(255,b*k),j]};
 const classes=['','s','m','w','b','g','e','f','r','t','h','d','o','n','a'];
 function decorate(g,colors){
  g.setAttribute('rgba',new T.Uint8BufferAttribute(colors,4,true));
  g.computeBoundingSphere();return g
 }
 function unpack([count,faces,scale,colors,en]){
  const raw=atob(en),buf=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)buf[i]=raw.charCodeAt(i);
  const data=new DataView(buf.buffer),pts=new Float32Array(count*3),indices=[],rgba=[],xyz=[],sw=colors.map(tint),merged=new Map();
  for(let i=0;i<pts.length;i++)pts[i]=data.getInt16(i*2,true)/scale;
  for(let j=0;j<faces;j++){
   const k=count*6+j*7,col=data.getUint8(k+6);
   for(let a=0;a<3;a++){
    const n=data.getUint16(k+a*2,true),id=col*65536+n;
    let m=merged.get(id);if(m===undefined){m=xyz.length/3;merged.set(id,m);xyz.push(pts[n*3],pts[n*3+1],pts[n*3+2]);rgba.push(...sw[col])}
    indices.push(m)
   }
  }
  const g=new T.BufferGeometry();g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));return decorate(g,rgba)
 }
 const parts=Object.fromEntries(Object.entries(library).map(([k,v])=>[k,unpack(v)]));
 const batches=[];
 function track(obj,parent,x,y,z,dist=0,shadow=true){
  parent.add(obj);obj.position.set(x,y,z);
  if(parent===outdoor){
   const record={obj,x,z,dist,shadow};records.push(record)
  }
  return obj
 }
 function place(id,x,z,turn=0,y=0,size=1,range=200,parent=outdoor){
  const obj=track(new T.Mesh(parts[id],parent===room?insideMat:worldMat),parent,x,y,z,range);
  obj.name=id;obj.rotation.y=turn;obj.scale.setScalar(size);return obj
 }
 function grouped(id,positions,range,zone=65,geom=parts[id],material=worldMat,cast=true,lod=null,near=80){
  const buckets=new Map(),pivot=new T.Object3D();
  for(const p of positions){
   const key=Math.floor(p[0]/zone)+':'+Math.floor(p[1]/zone);if(!buckets.has(key))buckets.set(key,[]);
   buckets.get(key).push(p)
  }
  for(const subset of buckets.values()){
   const o=new T.InstancedMesh(geom,material,subset.length);
   const x=subset.reduce((a,p)=>a+p[0],0)/subset.length,z=subset.reduce((a,p)=>a+p[1],0)/subset.length;
   for(let i=0;i<subset.length;i++){
    const [xx,zz,angle=0,y=0,sz=1,sy=sz,sx=sz]=subset[i];
    pivot.position.set(xx-x,y,zz-z);pivot.rotation.set(0,angle,0);
    pivot.scale.set(sx,sy,sz);pivot.updateMatrix();o.setMatrixAt(i,pivot.matrix)
   }
   o.computeBoundingSphere();track(o,outdoor,x,0,z,range+zone*.64,cast);o.name=id;batches.push(o);
   if(lod){
    // No extra draws. Retain the original bounds while sharing one far mesh.
    const r=records.at(-1);
    r.fine=geom;r.simple=lod;r.change=near;
    r.padding=max(...subset.map(p=>Math.hypot(p[0]-x,p[1]-z)))
   }
  }
 }
 // Faces sharing a city block are merged.
 class Batch{
  constructor(){this.p=[];this.c=[];this.i=[]}
  poly(pts,col){
   const base=this.p.length/3,k=tint(col);
   for(const p of pts){this.p.push(...p);this.c.push(...k)}
   for(let i=1;i<pts.length-1;i++)this.i.push(base,base+i,base+i+1)
  }
  box(x,y,z,w,h,d,c){
   const a=x-w/2,b=x+w/2,l=y-h/2,r=y+h/2,f=z-d/2,t=z+d/2;
   const base=this.p.length/3,k=tint(c);
   this.p.push(a,l,f,b,l,f,b,r,f,a,r,f,a,l,t,b,l,t,b,r,t,a,r,t);
   for(let i=0;i<8;i++)this.c.push(...k);
   for(const u of [0,2,1,0,3,2,4,5,6,4,6,7,0,4,7,0,7,3,1,2,6,1,6,5,2,3,7,2,7,6,0,1,5,0,5,4])this.i.push(base+u)
  }
  rod(a,b,r,c,n=6,r2=r){
   const ea=v3(...a),eb=v3(...b),axis=eb.clone().sub(ea).normalize(),u=axis.clone().cross(Math.abs(axis.y)>.98?v3(0,0,1):v3(0,1,0)).normalize(),q=axis.clone().cross(u);
   const base=this.p.length/3,k=tint(c);
   for(let j=0;j<n;j++){
    let d=u.clone().multiplyScalar(cos(j*TAU/n)).addScaledVector(q,sin(j*TAU/n));
    this.p.push(...ea.clone().addScaledVector(d,r).toArray(),...eb.clone().addScaledVector(d,r2).toArray());this.c.push(...k,...k);
    const v=base+2*j,w=base+2*((j+1)%n);this.i.push(v,w,v+1,w,w+1,v+1);
    if(j>0&&j<n-1)this.i.push(base,w,v,base+1,v+1,w+1)
   }
  }
  ground(p,y,col,holes=[]){
   const rings=[p,...holes].map(c=>c.map(t=>flat(...t)));
   const tris=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)),base=this.p.length/3,k=tint(col);
   for(const r of rings)for(const t of r){this.p.push(t.x,y,t.y);this.c.push(...k)}
   for(const tri of tris)this.i.push(base+tri[0],base+tri[2],base+tri[1])
  }
  geometry(){
   const g=new T.BufferGeometry();g.setIndex(this.i);g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));return decorate(g,this.c)
  }
  build(name,parent=outdoor,range=0,mat=parent===room?insideMat:worldMat,cast=true){
   if(!this.i.length)return;
   const g=this.geometry(),o=new T.Mesh(g,mat),v=g.boundingSphere.center;
   track(o,parent,0,0,0,range,cast);o.name=name;
   if(parent===outdoor){const r=records.at(-1);r.x=v.x;r.z=v.z}
   return o
  }
 }
 const player={x:17,z:-3.3,y:1.72,yaw:.033,tilt:.165};
 let here=outdoor,elapsed=0,inside=false;
 let scale=1,low=false,adapt=0,frames=0;
 const black='182735m',metal='486174m',brass='c68d4am',brick='965540b',chalk='e8d6bds',lit='ffda94e';
 function resize(){
  const s=min(1.4,devicePixelRatio||1,1850/innerWidth,1140/innerHeight)*scale;
  renderer.setPixelRatio(s);renderer.setSize(innerWidth,innerHeight,false);
  eye.aspect=innerWidth/innerHeight;eye.fov=eye.aspect<1.1?72:61;eye.updateProjectionMatrix()
 }
 function sight(){
  eye.position.set(player.x,player.y,player.z);eye.rotation.order='YXZ';eye.rotation.y=-PI*.5-player.yaw;eye.rotation.x=player.tilt;eye.updateMatrixWorld()
 }

