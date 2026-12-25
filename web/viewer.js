'use strict';
// All displayed strings and icons are local. Location names go through textContent.
const $=id=>document.getElementById(id);
const paths={
  layers:'M12 3 2 8l10 5 10-5L12 3ZM2 12l10 5 10-5M2 16l10 5 10-5',
  walk:'M15 5a1.5 1.5 0 1 0-.01 0ZM7 14l1-5 5-1 3 4 4 1M13 8l-2 6 4 3 1 5M11 14l-2 4-4 3',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  expand:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',
  help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM9.2 9a2.9 2.9 0 1 1 4.4 2.6c-1.2.7-1.6 1.2-1.6 2.5M12 17v.1',
  menu:'M4 6h16M4 12h16M4 18h16',collapse:'M3 4h18v16H3ZM9 4v16m7-11-3 3 3 3',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  column:'M3 4h7v7H3ZM14 4h7v7h-7ZM3 15h7v6H3ZM14 15h7v6h-7Z',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  frame:'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4M9 9h6v6H9Z',
  drag:'M6 9V6a1.5 1.5 0 1 1 3 0v4-6a1.5 1.5 0 1 1 3 0v6-5a1.5 1.5 0 1 1 3 0v5-3a1.5 1.5 0 1 1 3 0v8a7 7 0 0 1-12 4l-4-5a1.5 1.5 0 0 1 2-2l2 2V9',
  close:'M5.5 5.5l13 13m0-13-13 13',arrow:'m9 6 6 6-6 6',
  gate:'M2 5h20v3H2ZM4 8v12h3v-6a6 5 0 0 1 10 0v6h3V8M2 20h7m6 0h7',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
  train:'M6 18q-1 0-1-3V6q0-3 7-3t7 3v9q0 3-2 3ZM5 11h14M5 6h14m-7 0v5M8 14.5h.1m7.9 0h.1M9 18l-3 3m9-3 3 3',
  building:'M2 9h20L12 3 2 9Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',
  plane:'m3 16 4 1 1 4 2-1 1-5 5-4 3 9 2-2-1-10 2-3c1-2-1-4-3-3l-3 2-10-1-2 2 9 3-4 5-5 1Z',
  dorm:'M5 21V4h12v17M3 21h18m-4-11h3v11M8 8h1m4 0h1m-6 4h1m4 0h1m-4 9v-5h3v5',
  wave:'M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0',
  sport:'M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0Zm10-10v20M2 12h20M5 5q8 7 0 14M19 5q-8 7 0 14',
  tree:'M3 17h14l-4-6h2L10 3l-5 8h2Zm7 0v4m8-14 4 8h-3m0 0v5',
  bowl:'M2 12h20q-2 8-10 8T2 12Zm6 9h8M7 9q-3-2 0-5m5 4q-3-2 0-5m5 6q-3-2 0-5',
  track:'M9 4h6a8 8 0 0 1 0 16H9A8 8 0 0 1 9 4Zm0 4h6a4 4 0 0 1 0 8H9a4 4 0 0 1 0-8ZM12 8v8',
  bell:'M12 3v2M4 17h16l-2-3v-4a6 6 0 0 0-12 0v4Zm6 3q2 2 4 0',
  lab:'M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8m-2 3h.1',
  wall:'M3 5h18v14H3ZM3 10h18M3 15h18M9 5v5m7 0v5m-7 0v4',
  bridge:'M2 17h20M5 4v16M19 4v16M5 5q7 16 14 0m-7 8v4m-4-7v7m8-7v7',
  bike:'M8 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Zm15 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM5 16l4-8 4 8H5Zm8 0 4-8H9m10 8-3-12h-3M6 6h4',
  door:'M3 21h12m3 0h3M6 21V4h12v17m-3-16L9 7v14m3-7h.1',
  stop:'M6 5h12q1 0 1 1v12q0 1-1 1H6q-1 0-1-1V6q0-1 1-1Z',
  crosshair:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 2v4m0 12v4M2 12h4m12 0h4m-9-2h2v4h-2z',
  route:'M7 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM22 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM7 18h10a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h10'
};
function icon(name){
 const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
 s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','glyph');s.setAttribute('aria-hidden','true');
 const p=document.createElementNS(s.namespaceURI,'path');
 p.setAttribute('d',paths[name]);s.append(p);return s
}
function namedButton(el,shape,label){
 el.replaceChildren(icon(shape),document.createTextNode(label))
}
function button(label,action){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;
 return b
}
function mark(el,value){el.setAttribute('aria-pressed',String(value))}
function problem(error){
 $('busy').hidden=false;$('busy').classList.add('failed');
 $('loading').textContent='三维场景加载失败。请用支持 WebGL 的现代浏览器打开完整项目，确认 web 和 vendor 文件夹在入口旁。';
 console.error(error)
}
let campus;
try{
 campus=createXipuCampus();
 mount(campus)
}catch(error){problem(error)}

function mount(model){
 const {catalog,atlas,player,named}=model;
 const body=document.body,canvas=$('world');
 const phone=matchMedia('(max-width:930px)'),touch=matchMedia('(pointer:coarse)');
 let listOpen=!phone.matches,selection=null,category='精选',labels=true,toastTimer;
 let previousStop=null,previousView=-2,previousAction='',lastTravel=-1;
 const notice=message=>{
  clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,2600)
 };
 for(const el of document.querySelectorAll('[data-icon]')){
  el.prepend(icon(el.dataset.icon));if(el.title)el.setAttribute('aria-label',el.title)
 }
 function measure(){
  const left=listOpen&&!phone.matches?$('sidebar').getBoundingClientRect().right:0;
  const right=phone.matches?0:38;
  const top=phone.matches?62:78;
  const bottom=phone.matches?43:58;
  atlas.measure({x:left+4,y:top,w:innerWidth-left-right-8,h:Math.max(145,innerHeight-top-bottom)});
  atlas.dirty()
 }
 function list(value){
  listOpen=value;body.classList.toggle('list-open',value);
  $('sidebar').hidden=!value;$('directory').hidden=value;
  $('directory').setAttribute('aria-expanded',String(value));
  measure()
 }
 function info(s){
  selection=s;
  $('detail').hidden=!s;
  body.classList.toggle('detail',!!s);
  $('hint').hidden=!!s||touch.matches;
  if(s){
   $('kind').dataset.kind=s.kind;$('kind').textContent=s.kind+(s.featured?'　/　漫游点':'　/　建筑外观');
   $('place').textContent=s.n;$('intro').textContent=s.note;
   namedButton($('follow'),'route',model.walking||model.current?'自动前往':'从西门出发')
  }
  for(const row of $('results').children)if(row.classList.contains('item'))mark(row,row.dataset.id===s?.id);
  atlas.dirty()
 }
 function focusPlace(s){
  if(model.walking)model.halt();
  if(phone.matches)list(false);
  info(s);
  if(!model.walking){
   const zoom=Math.max(3.25,Math.min(atlas.orbit.zoom,7));
   const up=Math.min(146,innerHeight*.19)/(atlas.px()*zoom/atlas.orbit.zoom)/Math.sin(atlas.orbit.pitch);
   atlas.point(s.anchor[0]-Math.cos(atlas.orbit.yaw)*up*.42,s.anchor[1]-Math.sin(atlas.orbit.yaw)*up*.42,zoom);
  }
  canvas.focus({preventScroll:true})
 }
 function filter(c){
  category=c;
  $('search').value='';renderList()
 }
 const filters=['精选','教学','生活','地标','运动','校门'];
 for(const label of filters)$('filters').append(button(label,()=>filter(label)));
 const normalize=s=>s.toLowerCase().replace(/[\s·、（）（()号]/g,'').replace(/楼栋/g,'栋');
 function renderList(){
  const query=normalize($('search').value);
  const arr=catalog.filter(s=>query?
   normalize(s.n+' '+s.keywords+' '+s.kind).includes(query):
   category==='全部'||(category==='精选'?s.featured:s.kind===category));
  for(const b of $('filters').children)mark(b,!query&&b.textContent===category);
  $('listTitle').textContent=query?'搜索结果':category==='全部'?'全部地点':category+'地点';
  $('count').textContent=arr.length+' 处';$('results').replaceChildren();
  for(const s of arr){
   const row=button('',()=>focusPlace(s));
   row.className='item';row.dataset.id=s.id;row.dataset.kind=s.kind;
   const pin=document.createElement('span'),title=document.createElement('span');
   const chevron=icon('arrow');chevron.classList.add('spot');
   pin.append(icon(s.icon));title.textContent=s.n;title.className='label';
   row.append(pin,title,chevron);mark(row,s===selection);$('results').append(row)
  }
  if(!arr.length){
   const empty=document.createElement('div');empty.className='empty';
   empty.textContent='没有找到这个地点';
   empty.append(button('查看全部地点',()=>filter('全部')));$('results').append(empty)
  }
  $('results').scrollTop=0;
  const all=category==='全部'&&!query;
  namedButton($('showAll'),'column',all?'返回精选地点':'查看全部 '+catalog.length+' 处地点');
  $('showAll').onclick=()=>filter(all?'精选':'全部')
 }
 $('search').oninput=renderList;
 $('search').onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('results').querySelector('button.item')?.click()}
 };
 function openDirectory(search=false){
  if(model.walking)model.halt();info(null);model.release();list(true);
  if(search){$('search').focus();$('search').select()}
 }
 $('directory').onclick=()=>openDirectory();
 $('collapse').onclick=()=>{list(false);canvas.focus()};
 $('closeDetail').onclick=()=>info(null);
 // Place labels in priority order, then skip any label covering another one
 // or a control. Their anchors stay in metres while the card sizes use CSS px.
 const pinOrder=['lib','west','train','study','ten','gym','south','east','north','belfry','shore','southField','motto','front','grove','rainbow','lab','plane','class8','court','garden','six','food','x'];
 const priority=[...pinOrder.map(k=>named[k]),...catalog.filter(s=>!s.featured)];
 const pins=new Map();
 for(const s of priority){
  const b=button('',()=>focusPlace(s)),badge=document.createElement('span');
  b.className='pin';b.dataset.kind=s.kind;b.dataset.id=s.id;b.hidden=true;
  badge.append(icon(s.icon));b.append(badge,document.createTextNode(s.n));
  $('pins').append(b);pins.set(s,b)
 }
 const dims=new Map();
 function drawPins(){
  const fit=atlas.orbit,px=atlas.px();
  body.classList.toggle('overview',fit.zoom<=1.04&&Math.hypot(fit.x-635,fit.z)<155);
  const used=['compactTitle','touchHint','sidebar','directory','modes','utilities','tools','detail','hint','credit'].map($)
   .filter(el=>el.offsetWidth).map(el=>el.getBoundingClientRect());
  const order=selection?[selection,...priority.filter(s=>s!==selection)]:priority;
  let count=0;
  const maxLabels=Math.max(6,Math.min(Math.floor(innerHeight*innerWidth/77400),42));
  for(const s of order){
   const b=pins.get(s);
   if(!labels||(!s.featured&&s!==selection&&fit.zoom<2.9)||count>=maxLabels){b.hidden=true;continue}
   const [x,y]=atlas.project(s.anchor);
   if(x<0||y<40||x>innerWidth||y>innerHeight){b.hidden=true;continue}
   if(!dims.has(b)){
    b.hidden=false;dims.set(b,[b.offsetWidth,b.offsetHeight])
   }
   const [w,h]=dims.get(b);
   const r={left:x-w/2,right:x+w/2,top:y-h-15,bottom:y};
   const gap=fit.zoom<1.5?13:8;
   const collision=used.some(u=>u.left<r.right+gap&&r.left<u.right+gap&&u.top<r.bottom+5&&r.top<u.bottom+6);
   if(r.left<7||r.right>innerWidth-7||r.top<7||y>innerHeight-5||collision){b.hidden=true;continue}
   b.style.transform='translate3d('+Math.round(r.left)+'px,'+Math.round(r.top)+'px,0)';
   b.hidden=false;mark(b,selection===s);used.push(r);count++
  }
  const [nx,nz]=model.plan.north;
  const a=fit.yaw;
  const heading=Math.atan2(Math.cos(a)*nz-Math.sin(a)*nx,(Math.sin(a)*nz+Math.cos(a)*nx)*Math.sin(fit.pitch));
  $('needle').style.transform='rotate('+heading+'rad)';
  const interval=[1,2,5,10,20,50,100,200,500,1000].filter(n=>n*px<99).pop()||1;
  $('scale').style.width=Math.max(interval*px,33)+'px';$('scale').textContent=interval+' m';
  $('plus').disabled=fit.zoom>=20.999;$('minus').disabled=fit.zoom<=.651
 }
 function updatePosition(){
  const s=model.current,id=model.visibleRoom(),index=model.index;
  const distance=model.goal?Math.ceil(model.remaining()):0;
  const action=[model.inside,id,model.goal?.id,model.mounted,model.rideAllowed()].join('/');
  if(previousStop===s&&previousView===index&&action===previousAction&&lastTravel===distance)return;
  const change=previousStop!==s||previousView!==index||action!==previousAction;
  previousStop=s;previousView=index;previousAction=action;lastTravel=distance;
  $('position').textContent=model.goal?'前往'+model.goal.n+' · '+distance+' m':
   model.inside?(id==='lib'?'图书馆 · 阅览室':'三教 · 教室'):s.n;
  if(!change)return;
  $('poses').replaceChildren();
  if(!model.goal&&!model.inside){
   const angles=model.views(s);
   if(angles.length>1)angles.forEach(([title],i)=>{
    const b=button(title,()=>visit(s,i));mark(b,index===i);$('poses').append(b)
   })
  }
  $('cycle').hidden=!model.rideAllowed()&&!model.mounted;
  namedButton($('cycle'),'bike',model.mounted?'下车':'骑行');mark($('cycle'),model.mounted);
  $('inside').hidden=!id||!!model.goal;
  namedButton($('inside'),'door',model.inside?'回到室外':id==='lib'?'进入阅览室':'进入教室');
  $('stop').hidden=!model.goal;
  if(model.goal&&model.goal.id==='ten'&&model.player.x<80&&Math.abs(model.player.z)<40){
   for(const [name,mode] of [['银杏大道','avenue'],['三食堂','canteen']]){
    const b=button(name,()=>{model.follow(named.ten,mode);markRoute(mode)});
    b.dataset.route=mode;$('poses').append(b)
   }
   markRoute('avenue')
  }
 }
 function markRoute(mode){
  for(const b of $('poses').querySelectorAll('[data-route]'))mark(b,b.dataset.route===mode)
 }
 function sync(){
  body.classList.toggle('walk',model.walking);
  $('walking').hidden=!model.walking;
  mark($('aerial'),!model.walking);mark($('ground'),model.walking);
  if(model.walking)updatePosition();
  measure()
 }
 function visit(s,index=0){
  info(null);list(false);
  model.goTo(s,index);previousStop=null;sync();canvas.focus()
 }
 function goMap(center=false){
  const was=model.current;
  if(model.walking){model.back();list(!phone.matches)}
  info(null);sync();
  if(center&&was)atlas.point(player.x,player.z,4);
  canvas.focus()
 }
 function reset(){
  goMap();atlas.home()
 }
 function wander(){
  if(selection){visit(selection);return}
  if(model.walking)return;
  list(false);model.resume();previousStop=null;sync();canvas.focus()
 }
 function startFollowing(){
  if(!selection)return;
  const dest=selection;
  info(null);list(false);if(!model.walking)model.resume();
  const arrived=model.follow(dest);
  previousStop=null;sync();canvas.focus();
  if(!arrived)notice('当前位置无法自动到达，请使用“到此漫游”')
 }
 function room(){
  if(model.inside)model.leaveInterior();
  else if(model.visibleRoom())model.enterInterior();
  updatePosition();canvas.focus()
 }
 function stop(){
  model.halt();updatePosition();canvas.focus()
 }
 $('visit').onclick=()=>visit(selection);
 $('follow').onclick=startFollowing;
 $('ground').onclick=wander;$('aerial').onclick=()=>goMap();
 $('reset').onclick=reset;$('locate').onclick=()=>goMap(true);
 $('labels').onclick=()=>{labels=!labels;mark($('labels'),labels);atlas.dirty()};
 $('orient').onclick=()=>{
  const [x,z]=model.plan.north;
  atlas.jump({yaw:Math.atan2(z,x),pitch:1.49})
 };
 $('plus').onclick=()=>atlas.zoom(1.4);
 $('minus').onclick=()=>atlas.zoom(1/1.4);
 $('cycle').onclick=()=>{model.cycle();updatePosition();canvas.focus()};
 $('inside').onclick=room;$('stop').onclick=stop;
 $('guide').onclick=()=>{model.release();$('help').showModal()};
 $('closeHelp').onclick=()=>$('help').close();
 $('help').onclick=e=>{
  if(e.target!==$('help'))return;
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()
 };
 $('fullscreen').hidden=!document.fullscreenEnabled;
 $('fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{notice('当前窗口未允许全屏')}
 };
 document.addEventListener('fullscreenchange',()=>{mark($('fullscreen'),!!document.fullscreenElement);$('fullscreen').title=document.fullscreenElement?'退出全屏':'全屏'});
 const fingers=new Map();
 let pointer=null;
 const touchPair=()=>{
  const [a,b]=fingers.values();
  return [(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)]
 };
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.addEventListener('pointerdown',e=>{
  if(phone.matches&&listOpen){list(false);return}
  if(document.activeElement!==canvas)canvas.focus({preventScroll:true});
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  pointer={action:e.button===2||e.shiftKey?'drag':'spin',moved:fingers.size>1?12:0}
 });
 canvas.addEventListener('pointermove',e=>{
  const f=fingers.get(e.pointerId);if(!f||!pointer)return;
  const before=fingers.size===2?touchPair():null;
  const dx=e.clientX-f.x,dy=e.clientY-f.y;
  f.x=e.clientX;f.y=e.clientY;
  pointer.moved+=Math.abs(dx)+Math.abs(dy);
  if(model.walking){
   if(fingers.size===1)model.rotate(dx*.0046,-dy*.0042)
  }else if(before){
   const [x,y,d]=touchPair();
   atlas.drag(x-before[0],y-before[1],false);atlas.zoom(d/Math.max(before[2],1),x,y)
  }else atlas.drag(dx,dy,pointer.action==='spin')
 });
 function up(e){
  if(!fingers.delete(e.pointerId))return;
  if(pointer&&pointer.moved<5&&!model.walking&&e.button===0&&e.type==='pointerup'){
   const s=atlas.pick(e.clientX,e.clientY);
   if(s)focusPlace(s);else info(null)
  }
  if(!fingers.size)pointer=null
 }
 for(const name of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(name,up);
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();
  const v=e.deltaMode===1?20:1;
  if(model.walking)model.rotate(e.deltaX*v*.002,-e.deltaY*v*.002);
  else atlas.zoom(Math.exp(-Math.max(-.5,Math.min(.5,e.deltaY*v*(e.ctrlKey?.014:.0023)))),e.clientX,e.clientY)
 },{passive:false});
 const pad=$('pad');
 function steer(e){
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const k=Math.max(34,Math.hypot(x,y));model.stick.x=x/k;model.stick.y=y/k;
  pad.firstElementChild.style.transform='translate('+x/k*33+'px,'+y/k*33+'px)'
 }
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)};
 pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)};
 pad.onlostpointercapture=()=>{model.stick.x=model.stick.y=0;pad.firstElementChild.style.transform=''};
 const arrows=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
 window.addEventListener('keydown',e=>{
  if($('help').open||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.code;
  if(e.key==='Escape'){
   e.preventDefault();
   if(e.target===$('search')&&e.target.value){e.target.value='';renderList()}
   else if(selection)info(null);
   else if(listOpen&&(phone.matches||model.walking))list(false);
   else if(model.inside)room();
   else if(model.goal)stop();
   else if(model.walking)goMap();else canvas.focus();
   return
  }
  if(e.target===$('search'))return;
  if(k==='Slash'){e.preventDefault();openDirectory(true);return}
  if(e.repeat&&!arrows.has(k))return;
  if(k==='KeyM'){model.walking?goMap():wander();return}
  if(k==='Home'){e.preventDefault();reset();return}
  if(!model.walking){
   if(k==='Equal'||k==='NumpadAdd')atlas.zoom(1.3);
   if(k==='Minus'||k==='NumpadSubtract')atlas.zoom(1/1.3);
   if(k.startsWith('Arrow')){
    e.preventDefault();
    atlas.drag((k==='ArrowRight'?1:k==='ArrowLeft'?-1:0)*20,(k==='ArrowUp'?-1:k==='ArrowDown'?1:0)*15,!e.shiftKey)
   }
   return
  }
  if(arrows.has(k)){
   e.preventDefault();if(listOpen&&phone.matches)list(false);
   if(selection&&!k.startsWith('Shift'))info(null);
   model.held.add(k)
  }
  if(k==='KeyV')$('cycle').click();
  if(k==='KeyE'&&!model.goal)room();
  if(k==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();stop()}
 });
 window.addEventListener('keyup',e=>model.held.delete(e.code));
 window.addEventListener('blur',()=>{model.release();fingers.clear();pointer=null});
 window.addEventListener('resize',()=>{dims.clear();model.resize();measure()});
 phone.addEventListener('change',()=>list(!model.walking&&!phone.matches));
 let loss=false,then=performance.now();
 canvas.onwebglcontextlost=e=>{
  e.preventDefault();loss=true;model.release();$('loading').textContent='显卡正在恢复，请稍候…';$('busy').hidden=false
 };
 canvas.onwebglcontextrestored=()=>{model.recover();loss=false;$('busy').hidden=true};
 function tick(now){
  const dt=Math.min(.08,Math.max(.001,(now-then)/1000));then=now;
  if(!document.hidden&&!loss&&!$('help').open){
   try{
    const drawn=model.frame(dt);
    if(model.walking)updatePosition();else if(drawn)drawPins();
   }catch(error){problem(error);return}
  }
  requestAnimationFrame(tick)
 }
 list(listOpen);renderList();info(null);sync();atlas.home(true);
 // Stable links such as #walk/lib or #map/plane refer only to local, named sites.
 function readLink(){
  const [mode,id,angle]=location.hash.slice(1).split('/');
  if(!catalog.includes(named[id]))return;
  if(mode==='walk')visit(named[id],Number(angle)||0);
  if(mode==='map'){goMap();focusPlace(named[id])}
 }
 window.addEventListener('hashchange',readLink);readLink();
 $('busy').hidden=true;tick(performance.now())
}
