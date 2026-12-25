// Test the shipped file:// page with networking disabled. Uses a temporary profile.
import {inspect,root} from './browser.mjs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

function bounds(ids){
  const rects=ids.map(id=>[id,document.getElementById(id).getBoundingClientRect()]).filter(([,r])=>r.width&&r.height);
  const errors=[];
  for(const [i,[id,r]] of rects.entries()){
    if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)errors.push(id+' clipped');
    for(const [other,b] of rects.slice(i+1)){
      if(r.left<b.right-1&&b.left<r.right-1&&r.top<b.bottom-1&&b.top<r.bottom-1)errors.push(id+' overlaps '+other)
    }
  }
  return errors
}
await inspect(async({run,send,click,until,key,mouse,size,wait,clean})=>{
  const must=async expr=>assert(await run('!!('+expr+')'),expr);
  const press=async k=>{await key(k);await key(k,false);await wait(100)};
  const jump=async hash=>{await run('location.hash='+JSON.stringify(hash));await wait(340)};
  const fit=async(...ids)=>{
    const problems=await run('('+bounds.toString()+')('+JSON.stringify(ids)+')');
    assert.deepEqual(problems,[])
  };
  await until("typeof campus!=='undefined' && !!campus && $('busy').hidden");
  await must("!campus.walking && $('results').children.length===24");
  await fit('sidebar','modes','utilities','tools','hint','credit');
  await click('#labels');await until("!document.querySelector('.pin:not([hidden])')");
  await click('#labels');await until("!!document.querySelector('.pin:not([hidden])')");
  await click('#plus');await must('campus.atlas.orbit.zoom>1');
  await click('#reset');await until('Math.abs(campus.atlas.orbit.zoom-1)<.00001');
  const yaw=await run('campus.atlas.orbit.yaw');
  await mouse('mousePressed',1030,155,'left',1);
  await mouse('mouseMoved',1090,170,'left',1);
  await mouse('mouseReleased',1090,170);
  assert(Math.abs(yaw-await run('campus.atlas.orbit.yaw'))>.05);
  await click('#orient');
  await until("Math.abs(campus.atlas.orbit.yaw-Math.atan2(campus.plan.north[1],campus.plan.north[0]))<.0001");
  await click('#reset');await wait(530);
  await click('#showAll');
  await must("$('results').children.length===campus.catalog.length");
  await click('#search');await send('Input.insertText',{text:'510'});
  await must("$('results').firstElementChild.dataset.id==='plane'");
  await click('.item[data-id="plane"]');
  await must("!$('detail').hidden&&$('place').textContent.includes('飞机')");
  await click('#visit');await until("campus.walking&&campus.current.id==='plane'");
  await click('#poses button:nth-child(2)');await must('campus.index===1');
  await click('#cycle');await must('campus.mounted');
  await press('KeyV');await must('!campus.mounted');
  await press('KeyM');await until('!campus.walking');
  await press('Home');await wait(580);
  await click('#guide');await must("$('help').open&&$('help').textContent.includes('CC BY 4.0')");
  await click('#closeHelp');
  console.log('Atlas, compass, drag, search, poses, cycling and credits passed.');
  await jump('walk/west');await until("campus.walking&&campus.current.id==='west'");
  const before=await run('campus.player.x');
  await key('KeyW');await wait(500);await key('KeyW',false);
  assert(await run('campus.player.x')>before);
  await jump('map/ten');await until("!campus.walking&&!$('detail').hidden");
  await click('#follow');await until("campus.goal?.id==='ten'");
  await click('[data-route="canteen"]');await must('campus.remaining()>335');
  await click('#stop');await must('!campus.goal');
  for(const [id,i] of [['lib',3],['study',1]]){
    await jump('walk/'+id+'/'+i);
    await until("campus.current.id==='"+id+"' && !$('inside').hidden");
    const point=await run('JSON.stringify(campus.player)');
    await press('KeyE');await until('campus.inside');await must("!campus.rideAllowed()");
    await click('#inside');await until('!campus.inside');
    assert.equal(await run('JSON.stringify(campus.player)'),point)
  }
  await click('#locate');await until('!campus.walking&&campus.atlas.orbit.zoom>3.9');
  await click('#reset');await wait(550);
  console.log('Walking, two approaches, hash links, interiors and locate passed.');
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:3});
  for(const [w,h] of [[320,568],[375,667],[812,375],[768,1024],[390,844]]){
    await size(w,h,true);await wait(300);
    await fit('directory','modes','utilities','tools','credit','compactTitle','touchHint');
    await must("$('credit').offsetWidth>0&&$('world').clientWidth===innerWidth")
  }
  const touch=(type,...points)=>send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],i)=>({x,y,id:i+1}))});
  const prior=await run('campus.atlas.orbit.zoom');
  await touch('touchStart',[140,209],[235,209]);await touch('touchMove',[113,209],[260,209]);await touch('touchEnd');
  await wait(200);assert(await run('campus.atlas.orbit.zoom')>prior);
  await click('#directory');await click('#showAll');await click('.item[data-id="lib"]');
  await fit('directory','modes','utilities','detail','credit');
  await click('#visit');await click('#poses button:nth-child(4)');await until("!$('inside').hidden");
  await fit('directory','modes','utilities','where','controls','credit','pad');
  await click('#inside');await until("campus.inside");
  await touch('touchStart',[72,734]);await wait(160);
  await must('Math.abs(campus.stick.y)>.1');await touch('touchEnd');
  await until('campus.stick.y===0');
  await click('#inside');await click('#aerial');await until('!campus.walking');
  await must("!$('busy').classList.contains('failed')");
  clean();console.log('Portrait, landscape, touch zoom, virtual joystick and offline checks passed.')
},process.argv.includes('--build')?join(root,'build'):root);
