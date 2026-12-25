// Validate the same polygons that feed Blender, the atlas and the walk mask.
// This script uses no browser and writes nothing.
const {strict:check}=require('node:assert');
const plan=require(process.argv.includes('--build')?'../build/models/layout.json':'../models/layout.json');
function inside([x,z],p){
 let hit=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[u,v]=p[j];
  if((b>z)!=(v>z)&&a+(u-a)*(z-b)/(v-b)>x)hit=!hit
 }
 return hit
}
function wet(p){return plan.water.some(([o,...holes])=>inside(p,o)&&!holes.some(h=>inside(p,h)))}
const side=([x,z],[u,v],[a,b])=>(a-x)*(v-z)-(b-z)*(u-x);
function crossed(a,b,c,d){return side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0}
const segments=[];
for(const [shore,...holes] of plan.water){
 for(const hole of holes)check(hole.every(x=>inside(x,shore)),'Island extends beyond shore');
 for(const p of [shore,...holes])for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  check(!segments.some(([c,d])=>crossed(a,b,c,d)),'Crossed banks near '+a);
  segments.push([a,b])
 }
}
function measure(points){
 let underwater=0,total=0;
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i];
  const len=Math.hypot(x-u,z-v),n=Math.ceil(len*4);total+=len;
  for(let j=0;j<n;j++){
   const t=(j+.5)/n;if(wet([x+(u-x)*t,z+(v-z)*t]))underwater+=len/n
  }
 }
 return {underwater,total}
}
let bridges=0,largest=0;
for(const r of plan.roads){
 const {underwater,total}=measure(r.p);
 if(r.b){
  bridges++;
  check(underwater>=1&&!wet(r.p[0])&&!wet(r.p.at(-1)),'Check bridge and abutments '+r.id)
 }else{
  largest=Math.max(largest,underwater);
  check.equal(underwater,0,'Unbridged path crosses water '+(r.id||r.p[0]))
 }
}
for(const building of plan.buildings){
 const {underwater}=measure([...building.p,building.p[0]]);
 // The original lakeside library projects slightly over the bank.
 check(underwater===0||building.n==='图书馆'&&underwater<3.1,'Check shoreline near '+building.n)
}
check.equal(bridges,17);
for(const [k,p] of Object.entries(plan.approaches)){
 const {underwater,total}=measure(p);check.equal(underwater,0);console.log(k,total.toFixed(1),'m')
}
console.log('water sections',plan.water.length,'bank sections',segments.length,'roads',plan.roads.length,'bridges',bridges,'maximum off-bridge crossing in metres',largest);
