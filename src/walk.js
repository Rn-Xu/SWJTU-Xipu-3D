 // Movement is integrated in short substeps to keep thin railings solid.
 const held=new Set(),stick={x:0,y:0};
 let walking=false,locationStop=null,viewIndex=0,interiorExit=null;
 let trail=[],goal=null,roadTime=0,approachChosen='avenue';
 function halt(){
  trail=[];goal=null;velocity=0;lean=0
 }
 function release(){
  held.clear();stick.x=stick.y=0
 }
 function rotate(dYaw,dPitch){
  if(goal)halt();
  player.yaw=lerpAng(player.yaw+dYaw);player.tilt=clamp(player.tilt+dPitch,-1.42,1.42)
 }
 function fits(x,z){
  if(!inside)return can(x,z);
  if(here===readingRoom)return readingRoomFits(x,z);
  if(abs(x)>4.706||z< -3.275||z>5.06)return false;
  for(let i=-1;i<=1;i++)for(let j=0;j<5;j++)if(abs(x-2.88*i)<.977&&abs(z-(-2.08+j*1.338))<.599)return false;
  return true
 }
 function stepBy(dx,dz){
  const n=max(1,Math.ceil(Math.hypot(dx,dz)/.18));
  for(let k=0;k<n;k++){
   if(fits(player.x+dx/n,player.z))player.x+=dx/n;
   if(fits(player.x,player.z+dz/n))player.z+=dz/n
  }
 }
 function switchMode(moving){
  halt();release();dismount();
  if(inside)leaveInterior();
  walking=moving;shadowX=1e5;resize();atlas.dirty()
 }
 function goTo(s,index=0){
  switchMode(true);
  const options=views(s),pose=options[index]||options[0];
  const [,x,z,yaw,tilt]=pose;
  const [u,v]=can(x,z)?[x,z]:safeNear(x,z);
  Object.assign(player,{x:u,z:v,y:1.663+level(u,v),yaw,tilt});
  locationStop=s;viewIndex=options.indexOf(pose);sight()
 }
 function rideAllowed(){
  return walking&&!inside&&!atLibraryStairs(player.x,player.z)&&!inHall(player.x,player.z)&&!inAtrium()
 }
 function cycle(){
  if(mounted)dismount();else if(rideAllowed())mounted=true;
  return mounted
 }
 function visibleRoom(){
  if(!walking)return '';
  if(inside)return here===readingRoom?'lib':'study';
  if(nearLibraryDoor(player.x,player.z)||rangeTo(named.lib)<4.6)return 'lib';
  if(inAtrium()||rangeTo(named.study)<8)return 'study';
  return ''
 }
 function enterInterior(id=visibleRoom()){
  if(!walking||inside||!['study','lib'].includes(id))return;
  halt();release();dismount();interiorExit={...player};
  if(id==='lib'){
   prepareReadingRoom();here=readingRoom;
   Object.assign(player,{x:.28,z:1.12,y:1.57,yaw:-1.65,tilt:-.136})
  }else{
   here=room;
   Object.assign(player,{x:1.256,z:4.828,y:1.566,yaw:-1.681,tilt:-.023})
  }
  locationStop=named[id];inside=true;sight()
 }
 function leaveInterior(){
  if(!inside)return;
  halt();release();Object.assign(player,interiorExit);
  here=outdoor;inside=false;shadowX=1e5;sight()
 }
 function follow(s,mode='avenue'){
  if(!walking)return false;
  leaveInterior();halt();release();
  approachChosen=mode;
  trail=search(feet(),landing(s).p,mode);
  if(!trail.length&&rangeTo(s)<1)trail=[s.p];
  if(trail.length)goal=s;
  return !!goal
 }
 function remaining(){
  let d=0,p=feet();
  for(const q of trail){d+=between(p,q);p=q}
  return d
 }
 function arrive(){
  const at=goal;halt();locationStop=at;
  viewIndex=views(at).findIndex(([,x,z])=>Math.hypot(x-player.x,z-player.z)<.5);
  player.yaw=at.yaw;player.tilt=at.tilt;
  if(!rideAllowed())dismount()
 }
 function control(dt){
  const axis=(a,b)=>Number(held.has(a))-Number(held.has(b));
  const turn=axis('ArrowRight','ArrowLeft'),tilt=axis('ArrowUp','ArrowDown');
  const forward=axis('KeyW','KeyS')-stick.y,right=axis('KeyD','KeyA')+stick.x;
  const input=Math.hypot(forward,right),oldYaw=player.yaw;
  if(goal&&(input||turn||tilt))halt();
  if(turn||tilt)rotate(turn*dt*1.84,tilt*dt*1.5);
  if(mounted&&!rideAllowed())dismount();
  const fast=boost();
  const speed=inside?(fast?3.4:1.92):mounted?(fast?25:13):goal?(fast?19:6.8):(fast?11:4.3);
  velocity=mix(velocity,input||goal?speed:0,1-Math.exp(-dt*10));
  let amount=0;
  if(goal){
   let left=velocity*dt;
   while(trail.length&&left>0){
    const p=trail[0],d=between(feet(),p),a=bearing(feet(),p);
    player.yaw+=lerpAng(a-player.yaw)*(1-Math.exp(-dt*8));
    player.tilt=mix(player.tilt,atLibraryStairs(player.x,player.z)?.142:.036,dt*3);
    if(!clearLine(feet(),p)){
     // Intervene only on a stale path, for instance if a custom object moved.
     const retry=goal;follow(retry,approachChosen);break
    }
    const k=min(left,d);
    if(d<=left){player.x=p[0];player.z=p[1];trail.shift()}
    else{player.x+=k*cos(a);player.z+=k*sin(a)}
    amount+=k;left-=k;
    if(!trail.length)arrive()
   }
  }else if(input){
   const c=cos(player.yaw),s=sin(player.yaw),k=dt*velocity/max(1,input);
   const start=feet();
   stepBy((forward*c-right*s)*k,(forward*s+right*c)*k);
   amount=between(start,feet())
  }
  if(amount<.0001&&!goal)velocity=0;
  if(mounted&&!rideAllowed())dismount();
  roadTime+=amount*2.11;
  lean=mix(lean,clamp(lerpAng(player.yaw-oldYaw)*.85,-.14,.14),min(dt*8,1));
  const bob=reduced||amount===0?0:(mounted?.008:.023)*sin(roadTime);
  player.y=mix(player.y,(inside?1.57:(mounted?1.54:1.663)+level(player.x,player.z))+bob,1-Math.exp(-dt*18))
 }
