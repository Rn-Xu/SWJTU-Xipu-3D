// Offline connectivity and motion checks against the actual collision grid.
import {inspect,root} from './browser.mjs';
import assert from 'node:assert/strict';
import {join} from 'node:path';

function places(){
  const c=campus;
  let poses=0;
  for(const s of c.catalog){
    for(const [label,x,z,yaw,tilt] of c.views(s)){
      if(![x,z,yaw,tilt].every(Number.isFinite)||!c.can(x,z))throw Error('Unusable pose '+s.id+'/'+label);
      poses++
    }
  }
  return {poses,ids:c.catalog.map(s=>s.id),featured:c.stops.map(s=>s.id)}
}
function check(start,targets){
  const c=campus,failed=[];
  for(const t of targets)if(start!==t&&!c.routeCheck(c.named[start],c.named[t]))failed.push([start,t]);
  return failed
}
function walk(start,end,mode='avenue'){
  const c=campus,dest=c.named[end];
  c.goTo(c.named[start]);
  if(!c.follow(dest,mode))throw Error('No path to '+end);
  const distance=c.remaining();
  c.held.add('ShiftLeft');
  for(let step=0;c.goal&&step<4800;step++){
    c.control(1/15);
    if(!c.can(c.player.x,c.player.z))throw Error('Off path '+start+' '+end)
  }
  c.release();
  if(c.goal||c.current!==dest||Math.hypot(c.player.x-dest.p[0],c.player.z-dest.p[1])>.3)
    throw Error('Could not finish '+start+' '+end+' '+mode);
  return Math.round(distance*10)/10
}

await inspect(async({run,until})=>{
  await until("typeof campus!=='undefined'&&!!campus&&document.querySelector('#busy').hidden");
  const invoke=(fn,...args)=>run('('+fn.toString()+')(...'+JSON.stringify(args)+')');
  const {ids,featured,poses}=await invoke(places);
  assert.equal(new Set(ids).size,ids.length);
  assert(ids.length>=94&&featured.length>=24&&poses>=108);
  console.log(ids.length,'places,',featured.length,'featured,',poses,'walkable poses.');
  const all=process.argv.includes('--all'),issues=[];
  let paths=0,steps=0;
  for(const from of all?ids:featured){
    const targets=all||from==='west'?ids:featured;
    issues.push(...await invoke(check,from,targets));
    paths+=targets.length-1;
    if(++steps%10===0)console.log('Checked',paths,'directions.')
  }
  assert.deepEqual(issues,[]);
  const journeys=[['west','ten'],['west','ten','canteen'],['ten','lib'],['lib','train'],
    ['train','south'],['plane','west'],['south','north'],['north','east'],['grove','study'],['lib','study']];
  for(const args of journeys)console.log(args.join(' → '),await invoke(walk,...args),'m');
  console.log(paths,'directed routes and',journeys.length,'motion simulations passed.')
},process.argv.includes('--build')?join(root,'build'):root);
