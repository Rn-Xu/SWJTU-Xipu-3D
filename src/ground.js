 // One map feeds the ground, collision mask, automatic walking and route overview.
 // Use identical orthonormal frames for geometry, waypoints, clearances
 // and camera height, so walking through a doorway matches the mesh.
 function footprint(x,z,yaw){
  const c=cos(yaw),s=sin(yaw);
  return {
   plan:(u,d)=>[x+c*u+s*d,z-s*u+c*d],
   local:(a,b)=>[c*(a-x)-s*(b-z),s*(a-x)+c*(b-z)],
   point:(u,h,d)=>[x+c*u+s*d,h,z-s*u+c*d],
   yaw,x,z
  }
 }
 const third=footprint(553.79,25.985,-PI/2+.132);
 // The long exhibit follows the short road between teaching blocks 2 and 3.
 const airCourt=footprint(plan.planes[0][0],plan.planes[0][1]-5.1,.124);
 const airHalf=14.73,airDepth=7.09;
 const tenDoor=footprint(247.25,88,-PI/2),tenStep=.34,tenSill=.93;
 const tenRise=d=>tenSill*clamp((3.03-d)/(6*tenStep));
 const hall=footprint(plan.hall[0],plan.hall[1],-PI/2+plan.hall[2]);
 const hallIn=Math.atan2(-cos(hall.yaw),-sin(hall.yaw));
 const railYard=footprint(...plan.yard.frame);
 const [ssU,ssD,ssRot]=plan.park.SS1;
 const ss1=footprint(...hall.plan(ssU,ssD),hall.yaw+ssRot);
 // Cab coordinates begin on the centre line. Positive d points onto the platform.
 const cab=footprint(...ss1.plan(plan.yard.cabOffset,0),ss1.yaw);
 const cabIn=Math.atan2(-cos(cab.yaw),-sin(cab.yaw));
 const boardTurn=hall.plan(0,hall.local(cab.x,cab.z)[1]);
 const parkGate=footprint(...plan.parkGate);
 const parkWalk=plan.roads.find(r=>r.reference==='park').p;
 const gateLeaf=(side,t)=>[side*(3.126-t*(side<0?.139:.326)),-.044-t*(side<0?.99:.945)];
 // Local -d follows the lawn from the flagstaff to the library. The axis
 // meets the outer edge of the entrance bay (outline 36–37) at 285.425 m.
 const libraryLawn=footprint(926,-124.5,PI/2-.194);
 const libraryPorch=footprint(...libraryLawn.plan(0,-285.425),libraryLawn.yaw);
 const stairStarts=[0,5.26,10.52],stairRun=3.96,stairTop=14.48,stairSide=21.92;
 const libraryRise=d=>1.92*(clamp(-d/stairRun)+clamp((-d-stairStarts[1])/stairRun)+clamp((-d-stairStarts[2])/stairRun));
 const inHall=(a,b)=>{const [u,d]=hall.local(a,b);return u>=-18&&u<=14&&d<9&&d> -3.37};
 const plazaDrop=(u,d)=>clamp(min(13.62-abs(u),15.9-abs(d-23.13))/5.12)*1.57;
 function level(x,z){
  if(x>244&&x<249&&abs(z-88)<3.08)return tenRise(tenDoor.x-x);
  if(x>619&&x<652&&z> -209&&z< -154){
   const [u,d]=libraryPorch.local(x,z);
   if(abs(u)<stairSide+.12&&d<0&&d> -20)return libraryRise(d)
  }
  if(x>495&&x<602&&z>0&&z<58){
   const [u,d]=third.local(x,z);
   if(abs(u)<16.5&&d<5.4&&d>-43.76)return clamp((5.43-d)/2.54)*.627;
   return -plazaDrop(u,d)
  }
  if(abs(x-hall.x)<40&&abs(z-hall.z)<62){
   const [u,d]=hall.local(x,z);
   if(u>=-18&&u<=14&&d>=-3.36&&d<=20.3)return .42;
   if(d>20.3&&u>=-6.32&&u<=-4.25)return .42*clamp((24.63-d)/4.33);
   if(d>20.3&&u>=-4.065&&u<=4.265)return .42*clamp((21.71-d)/1.41);
   const [along,across]=railYard.local(x,z);
   if(along> -47&&along<29.8&&abs(across+11.2)<7.4)return .11
  }
  return 0
 }
 function region(frame,u,d,w,h){
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>frame.plan(u+w*.5*i,d+h*.5*j))
 }
 const N=1800,bx=135,bz=900;
 const groundSize=min(4096,renderer.capabilities.maxTextureSize);
 const [paving,land]=cc(groundSize,groundSize),[walkMap,walk]=cc(N,N);
 const res=groundSize/N;
 land.scale(res,res);land.translate(bx,bz);walk.translate(bx,bz);
 const trace=(c,p,close=true)=>{
  c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);if(close)c.closePath()
 };
 function area(c,p,color,holes=[]){
  trace(c,p);for(const q of holes){c.moveTo(...q[0]);for(let j=1;j<q.length;j++)c.lineTo(...q[j]);c.closePath()}
  c.fillStyle=color;c.fill('evenodd')
 }
 function pathStroke(c,p,width,color,dashes){
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';
  c.setLineDash(dashes||[]);trace(c,p,false);c.stroke();c.setLineDash([])
 }
 function rrect(c,x,z,w,d,r,color,stroke=0){
  c.beginPath();c.roundRect(x-w*.5,z-d*.5,w,d,r);
  if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=color;c.fill()}
 }
 function disk2(c,x,z,r,fill){c.beginPath();c.arc(x,z,r,0,TAU);c.fillStyle=fill;c.fill()}
 function zone(x,z,w,h,c='#949b99',pay='#888'){
  land.fillStyle=c;land.fillRect(x-w/2,z-h/2,w,h);
  walk.fillStyle=pay;walk.fillRect(x-w/2,z-h/2,w,h)
 }
 land.fillStyle='#687353';land.fillRect(-bx,-bz,N,N);
 walk.fillStyle='#000';walk.fillRect(-bx,-bz,N,N);
 area(land,plan.edge,'#89915d');area(walk,plan.edge,'#494949');
 for(const [kind,ring]of plan.green){if(ring.length>2)area(land,ring,kind==='forest'?'#586f46':'#919961')}
 for(const [outer,...holes]of plan.water){
  pathStroke(land,[...outer,outer[0]],4.4,'#87877c');area(land,outer,'#405461',holes);area(walk,outer,'#000',holes);
  pathStroke(walk,[...outer,outer[0]],1.8,'#000')
 }
 for(const [kind,sport,p] of plan.sport){
  const [x,z,u,v]=limits(p);if(sport==='soccer'||kind!=='pitch'||u-x>79||v-z>108||p.length<3)continue;
  area(land,p,sport==='basketball'?'#a5664b':sport==='tennis'?'#387872':'#507981');
  pathStroke(land,[...p,p[0]],.5,'#d3cdb3');
  const a=(x+u)*.5,b=(z+v)*.5;
  pathStroke(land,u-x>v-z?[[a,z],[a,v]]:[[x,b],[u,b]],.44,'#d6d4bc');
  land.beginPath();land.arc(a,b,min(3.1,(v-z)*.24),0,TAU);land.stroke()
 }
 function field(x,z,w,h,rotate=0,small=false){
  land.save();land.translate(x,z);land.rotate(rotate);
  rrect(land,0,0,w,h,w*.5,'#9c5742');
  for(let j=1;j<9;j++)rrect(land,0,0,w-j*2.59,h-j*2.59,w/2-j*1.295,'#dfc8a6',.28);
  rrect(land,0,0,w-25,h-25,w*.5-12.5,'#58804c');
  if(small){land.restore();return}
  for(let j=-5;j<=5;j++)rrect(land,0,j*9,64,9,.1,j%2?'#5e8d53':'#6a985f');
  rrect(land,0,0,64,99,0,'#e9e7c8',.46);rrect(land,0,0,64,.3,.08,'#e7e3c1');
  land.beginPath();land.arc(0,0,9.2,0,TAU);land.stroke();
  for(const s of [-1,1]){rrect(land,0,s*41,40.4,17,0,'#e6e4c5',.42);rrect(land,0,s*46.8,18.4,5.4,0,'#e6e4c5',.4)}
  land.restore()
 }
 const athletics=[[169.77,-232.73,112,181,.326],[116.28,695.63,112,176,.596]];
 for(const [j,args] of athletics.entries())field(...args,j===1);
 // Six pitched areas share the southern track in the map data.
 const minis=[];
 for(const [kind,sport,p] of plan.sport){
  if(kind!=='pitch'||sport!=='soccer'||p[0][1]<400)continue;
  const a=p[0],b=p[1],m=p[2],w=between(a,b),h=between(b,m);
  const x=(a[0]+m[0])/2,z=(a[1]+m[1])/2,t=Math.atan2(b[1]-a[1],b[0]-a[0]);
  minis.push({x,z,t,w,h});land.save();land.translate(x,z);land.rotate(t);
  rrect(land,0,0,w,h,.21,'#407351');
  for(let n=0;n<10;n++)rrect(land,(n-4.5)*w/10,0,w/10,h,0,n%2?'#44785b':'#558859');
  rrect(land,0,0,w-.62,h-.79,0,'#dfedd6',.276);rrect(land,0,0,.267,h-.74,0,'#d7dfc6');
  land.beginPath();land.arc(0,0,h*.14,0,TAU);land.stroke();
  for(const side of [-1,1])rrect(land,side*(w*.42-.31),0,w*.16,h*.529,0,'#d9e0ca',.263);
  land.restore()
 }
 function onField(x,z){
  return athletics.some(([a,b,w,h,t])=>{
   const u=cos(t)*(x-a)+sin(t)*(z-b),v=cos(t)*(z-b)-sin(t)*(x-a);
   return Math.hypot(u,max(0,abs(v)-(h-w)*.5))<w*.5+5
  })
 }
 zone(-6,0,82,63,'#b1a89e');zone(53,.1,55,41,'#aa9c87');
 zone(239.5,88,15,30,'#b4a898');
 zone(376,-146.7,31,51,'#a3a298');
 zone(90,124,9,19,'#ad9f87');
 zone(55,114.4,41,10.3,'#9a9082','#c2c2c2');
 zone(79,115.12,23,8.2,'#b5a997','#c2c2c2');
 zone(92,145,14,32,'#b3a392','#b3b3b3');
 zone(243,94,7.5,91,'#9b938a','#c2c2c2');
 zone(644,-430,19,39,'#b1ab9f');
 // Campus walks run alongside the divided roadway and enter the dorm court.
 for(const s of [-1,1]){
  const verge=[[71,12*s],[108,12*s],[344,12*s],[383,12*s]];
  pathStroke(land,verge,3.097,'#c1b3a0');
  pathStroke(walk,verge,3.16,'#e7e7e7')
 }
 for(const [x,z,w,d] of [[234,55,13,16],[230,119,14,11],[93,85,11,12],[229,94,9,27],[240.5,129,6,14],[98,144,18,28],[247,139,25,9]]){
  rrect(land,x,z,w,d,1,'#aaa393')
 }
 // Subtle planted borders in the court. Keep the actual paths clear.
 for(const [x,z,w,d] of [[218,85,17,15],[221,104,24,7],[167,87,9,22],[118,94,6,15]]){
  rrect(land,x,z,w,d,2,'#586837');rrect(land,x,z,w-1,d-1,1.5,'#79814c')
 }
 zone(428,-136,22,19,'#a39586');zone(505,30,14,34,'#ad9f8c');
 pathStroke(land,[[493,35],[552,26.7]],10.97,'#ae9c88');
 pathStroke(walk,[[493,35],[552,26.7]],10.97,'#f6f6f6');
 pathStroke(land,[[530,12],[533,46]],6.15,'#a59382');
 pathStroke(land,[[515,21],[530,30],[520,42]],3.24,'#aa9985');
 zone(546,27,13,21,'#b2a58f');
 zone(744,686,45,59);zone(120,6,55,24,'#ada38c');
 // Closed pedestrian ways are paved areas. Lay them below the lawns so
 // the through routes follow the paved edges instead of cutting the grass.
 for(const {p}of plan.plazas){
  area(land,p,'#b6ac9d');area(walk,p,'#a6a6a6');
  pathStroke(land,[...p,p[0]],.59,'#978d80')
 }
 // Seven and the entrance to the locomotive park share a sightline.
 area(land,region(parkGate,0,38.6,17.6,11.3),'#b5a998');
 area(walk,region(parkGate,0,38.6,17.6,11.3),'#bfbfbf');
 for(const s of [-1,1]){
  pathStroke(land,[parkGate.plan(8*s,43),parkGate.plan(8*s,33),parkGate.plan(2.5*s,33)],.42,'#8a8176');
  rrect(land,...parkGate.plan(15*s,28.92),10.84,3.91,.8,'#59733d')
 }
 const academyCourt=[[218,-389],[260,-421],[326,-426],[357,-408],[367,-362],
  [370,-298],[350,-279],[310,-280],[276,-294],[240,-339]];
 area(land,academyCourt,'#b6b1a6');area(walk,academyCourt,'#929292');
 for(const [x,z,w,d] of [[263,-390,21,14],[345,-371,30,22],[344,-285,33,14]]){
  for(let u=x-w/2;u<=x+w/2;u+=3)pathStroke(land,[[u,z-d/2],[u,z+d/2]],.21,'#908c84');
  for(let v=z-d/2;v<=z+d/2;v+=3)pathStroke(land,[[x-w/2,v],[x+w/2,v]],.21,'#908c84')
 }
 // Planting follows the angled auditorium wall and leaves the passage
 // through to the teaching court open on the same axis as the lake walk.
 const centreBeds=[[337,-355],[347,-355],[347,-345],[351,-304],[343,-295],
  [313,-289],[299,-292],[267,-384],[252,-398]];
 for(const [x,z] of centreBeds){
  rrect(land,x,z,5.8,3.82,.35,'#898679');rrect(land,x,z,5.38,3.4,.22,'#617645');
  rrect(walk,x,z,5.96,4,.24,'#111')
 }
 // The cross street separates the two lawns at d=-142.
 const lawnBounds=[[23.6,-137.34,4.24],[27.1,-193.425,-150.3]];
 {
  const soil=seeded(61936);
  land.save();land.translate(libraryLawn.x,libraryLawn.z);land.rotate(-libraryLawn.yaw);
  for(const [w,back,front]of lawnBounds){
   const mid=(back+front)/2;
   area(walk,region(libraryLawn,0,mid,w*2,front-back),'#494949');
   land.save();rrect(land,0,mid,w*2,front-back,4.6,'#608139');land.clip();
   // Cooler root zones below the flower trees, lighter turf in the middle.
   const turf=land.createLinearGradient(-w,0,w,0);
   for(const [a,col]of [[0,'#405c30'],[.13,'#4b7030'],[.3,'#537a30'],[.52,'#618436'],[.72,'#54782d'],[.9,'#486d30'],[1,'#395b30']])turf.addColorStop(a,col);
   land.fillStyle=turf;land.fillRect(-w,back,w*2,front-back);
   for(let i=0;i<320;i++){
    const u=(soil()*2-1)*w,d=mix(back,front,soil()),r=1+soil()*6;
    const patch=land.createRadialGradient(u,d,0,u,d,r);
    patch.addColorStop(0,i%3?'#87ab3a16':'#1f441d1c');patch.addColorStop(1,'#80903000');
    land.fillStyle=patch;land.fillRect(u-r,d-r,r*2,r*2)
   }
   land.restore()
  }
  // Narrow apron between the two existing carriageways. The foot of
  // the flag steps opens onto a flush section in the kerb.
  land.fillStyle='#5c5d5c';land.fillRect(-26.5,4.22,53,8.18);
  land.fillStyle='#b4aea2';land.fillRect(-26.5,12.4,53,2.6);
  land.restore()
 }
 // Open-air locomotive park. The station steps face into the forecourt.
 const trackBed=region(railYard,-8.6,-11.2,77.6,16.3);
 area(land,trackBed,'#75804d');area(walk,trackBed,'#595959');
 for(const [u,d,w,l,c,pay] of [
  [-20.8,19.25,8.6,23,'#73834a','#696969'],
  [-1.91,26.13,15.2,11.7,'#b7ad9e','#c9c9c9'],[-2,8.47,32,23.66,'#b59c86','#d8d8d8'],
  [-12.6,25.9,7.5,11,'#838856','#777777']]){
  area(land,region(hall,u,d,w,l),c);
  area(walk,region(hall,u,d,w,l),pay)
 }
 for(const [x,z]of plan.planes.slice(1)){
  disk2(land,x,z,11.72,'#b6ab94');disk2(land,x,z,10.49,'#857a6a');
  disk2(walk,x,z,11.63,'#c2c2c2')
 }
 area(land,region(third,0,24.45,33.66,49),'#c2b3a2');
 area(walk,region(third,0,24.45,31,49),'#bebebe');
 pathStroke(walk,[third.plan(0,55),third.plan(0,-40)],6.06,'#fff');
 
 zone(96.1,147.6,24.35,18.14,'#ada393');zone(868,-189,36,43,'#b7aea3');
 zone(552,-384,29,34,'#bfae90');zone(1119.8,-155.76,24.68,23.39,'#aea090');zone(411,-114,12,39,'#99958c');
 zone(553,-99,37,17,'#a89883');
 const roadway=plan.roads.slice().sort((a,b)=>a.w-b.w);
 for(const road of roadway)if(!road.b)pathStroke(land,road.p,road.w+(road.w>4.9?4.24:1.3),road.w>4.9?'#bcb2a2':'#8f9179');
 for(const road of roadway){
  const {p,w,b}=road;
  pathStroke(land,p,w+.46,'#85837c');
  pathStroke(land,p,w,w>=5?'#5b5b60':w<3?'#a89680':'#9c897c');
  if(w>=7.8)pathStroke(land,p,.232,'#d3b471',[3.1,5]);
  pathStroke(walk,p,w+.55,w>=5?'#fff':'#ececec')
 }
 // Shoreline protection stays active even where a path grazes the bank.
 for(const [outer,...holes]of plan.water)area(walk,outer,'#000',holes);
 for(const {b,w,p}of roadway)if(b)pathStroke(walk,p,w+.6,'#fff');
 // Shared asphalt lane, pale blue parking and the low lawn opposite Ten.
 zone(242.65,88,9.3,79.35,'#60636a','#dfdfdf');
 zone(233.4,88,11.6,7.6,'#60636a','#dadada');
 for(const s of [-1,1]){
  const z=88+20.55*s;
  rrect(land,245.63,z,2.37,31.68,.6,'#94adb6');
  rrect(land,238.96,88+s*17.48,2.08,25.45,.46,'#94adb6');
  rrect(land,231.8,88+s*10.87,11.91,12.33,1.34,s<0?'#888786':'#778b48')
 }
 zone(45.5,-2.03,71,36,'#626268','#fefefe');
 // The two porticoes are open. The readers occupy just one cell each,
 // leaving the same clear aisles in the walking raster and in the mesh.
 const westReaders=[14.5,16.5,19.5,22.5,24.5],westPiers=[13.5,25.5];
 zone(-31.5,0,15,61,'#56575e','#b6b6b6');
 for(const s of [-1,1]){
  pathStroke(land,[[-31.5,30*s],[-31.5,105*s]],15,'#56575e');
  zone(-7.5,s*19.5,32.9,14.8,'#b9b4ad','#e4e4e4');
  zone(-5.5,s*9,37,7.65,'#5b5b60','#dedede');
  zone(-17,s*18,32,2.12,'#bcb7ae','#fff');
  for(const z of westPiers)for(const x of [-6.12,-.88])barrier(x,s*z,1.26,1.28);
  for(const z of westReaders)barrier(-3.5,s*z,1.78,.34,false);
  barrier(-3.5,s*12.5,8.02,.52);
  barrier(-3.91,s*38.6,.22,24.8,false);
  barrier(-5.45,s*5.5,.51,.43);
 }
 for(let i=-5;i<=5;i++){
  const depth=3.62*Math.sqrt(1-sq(i/5.7));
  barrier(-16.5+i,0,1,depth*2,false)
 }
 zone(593.75,-627.72,10.37,10.37,'#bdb4a2');
 zone(726.3,415,29,18,'#ac9a8a');
 for(const dir of [-1,1])pathStroke(land,[[8,-2.03+dir*18],[70,-2.03+dir*18],[90,dir*13]],.37,'#c9bca8');
 const solidRects=[[-.52,0,18.4,10.42],
 [54.3,20.59,5.04,6.21],[54.3,-24.65,5.04,6.21],[593.75,-627.72,7.25,7.25],[726.36,415.03,25.32,3.54],[241.2,91,.88,.99],[1400.3,-44.33,3.16,2.32],[1396.29,-25.21,3.16,2.32]];
 function barrier(x,z,w,d,shade=true){
  walk.fillStyle='#000';walk.fillRect(x-w/2-.38,z-d/2-.38,w+.76,d+.76);
  if(shade){land.fillStyle='#29232332';land.fillRect(x-w*.5-.52,z-d*.5-.52,w+1.04,d+1.04)}
 }
 for(const a of solidRects)barrier(...a);
 for(const [x,z]of plan.planes.slice(1))disk2(walk,x,z,9.72,'#000');
 function solid(frame,u,d,w,h,extra=.37){
  area(walk,region(frame,u,d,w+extra*2,h+extra*2),'#000');
  area(land,region(frame,u,d,w+1,h+1),'#21132144')
 }
 // A partially covered pixel in the cost map can still be walkable.
 // For narrow rails and glass doors test each metre cell against the
 // rotated rectangle on both world axes and both local axes.
 function blockFootprint(frame,u,d,w,h){
  const [x0,z0,x1,z1]=limits(region(frame,u,d,w,h));
  const pad=.5*(abs(cos(frame.yaw))+abs(sin(frame.yaw)));
  walk.fillStyle='#000';
  for(let x=Math.floor(x0);x<x1;x++)for(let z=Math.floor(z0);z<z1;z++){
   const [a,b]=frame.local(x+.5,z+.5);
   if(abs(u-a)<w*.5+pad&&abs(d-b)<h*.5+pad)walk.fillRect(x,z,1,1)
  }
 }
 // The stone plinth and its chains are raised above the walking surface.
 solid(libraryLawn,0,0,6.04,4.04,.26);
 solid(libraryLawn,0,2.45,2.15,.91,.14);
 // Trains, turnout levers and buffer stops share the track geometry.
 for(const [x,i]of plan.yard.switches)solid(railYard,x+.82,plan.yard.tracks[i]-2.39,2.62,.848);
 for(const d of plan.yard.tracks)for(const x of [-46.26,29.12])solid(railYard,x,d,.6,2.1);
 for(const [id,offset,length,width] of [['Engine',-4.058,21.5,3.39],['SS1',0,18.751,3.63],
    ['DF4',0,19.755,3.66],['CFC',0,20.38,3.53]]){
  const [u,d,angle]=plan.park[id], [x,z]=hall.plan(u,d);
  solid(footprint(x,z,hall.yaw+angle),offset,0,length,width,.26)
 }
 for(const p of [
   [-10.36,10.76,16.37,.37],[-10.36,1.36,16.37,.37],[-18.19,6.06,.326,9.497],
   [-2.568,2.75,.51,3.04],[-2.568,9.37,.51,3.04],[-11.483,6.06,9.49,2.391],
   [-10.701,2.29,13.45,.86],[-10.701,9.83,13.45,.86],[2.53,5.95,.474,1.461],[2.53,10.12,.54,1.53],
   [-12.168,20.38,11.697,2.05],[9.12,20.38,9.78,2.05],[6.21,13.563,1.871,1.59],
   [-5.37,16.88,1.48,.989],[4.23,16.88,1.48,.989],[-12,12.357,7.87,.19],[10.38,12.357,6.23,.19],
   [-8.36,-20.54,79.81,.51],
   [-16.54,11.24,1.43,.611],[-6.32,22.45,.074,4.35],[-4.25,22.45,.074,4.35]
 ])solid(hall,...p);
 for(const x of [-17.75,-12.68,-7.61,-2.54,2.53])solid(hall,x,-1.19,.749,.749);
 for(const x of [-15.174,-10.129,-5.077,8.611])solid(hall,x,.453,3.21,.754);
 // Preserve the road surface through the zebra crossing. Path, gate and
 // perimeter use the same vertices as the route and the visible ironwork.
 pathStroke(land,parkWalk.slice(2),3.48,'#a69b8e');
 area(land,region(parkGate,0,.03,6.48,12.18),'#978f82');
 area(walk,region(parkGate,0,.03,6.48,12.18),'#eee');
 for(const line of plan.parkFence){
  pathStroke(land,line,1.38,'#32231e57');
  pathStroke(walk,line,2.08,'#000')
 }
 solid(parkGate,-4.3,0,2.24,1.04);
 solid(parkGate,3.96,0,1.56,1.04);
 for(const s of [-1,1])pathStroke(walk,[0,3.12].map(t=>parkGate.plan(...gateLeaf(s,t))),1.47,'#000');
 const roadById=new Map(plan.roads.filter(r=>r.id).map(r=>[r.id,r]));
 for(const b of plan.buildings){
  if(b.k==='shed'||b.k==='museum')continue;
  if(b.k==='school'||b.k==='office'){
   for(const p of b.holes){
    area(land,p,'#718546');pathStroke(land,[...p,p[0]],6.8,'#b7ab9b')
   }
  }
  // Reuse the western crescent mask for the solid grandstand.
  area(walk,b.p,'#000',b.holes);pathStroke(walk,[...b.p,b.p[0]],1.02,'#000');
  for(let j=1;j<=4;j++)pathStroke(land,[...b.p,b.p[0]],j*.94,'#1f1b251d');
 }
 // Keep the mapped passages open only where the matching ground-floor
 // walls are cut in architecture.js. Leave neighbouring blocks solid.
 for(const b of plan.buildings)if(b.passages){
  const [x,z,u,v]=limits(b.p);
  for(const c of [land,walk]){
   c.save();c.beginPath();c.rect(x-2,z-2,u-x+4,v-z+4);c.clip();
   for(const id of b.passages){
    const r=roadById.get(id);
    pathStroke(c,r.p,c===walk?r.w-.57:r.w,c===walk?'#dbdbdb':'#a1988b')
   }
   c.restore()
  }
 }
 // Steps end at a recessed doorway. Keep the entrance and both paths
 // through the court on the original ground plane.
 area(walk,region(tenDoor,0,1.31,5.74,4.53),'#ddd');
 for(const s of [-1,1])blockFootprint(tenDoor,s*3.08,.84,.352,4.51);
 blockFootprint(tenDoor,0,-1.36,6.34,.48);
 // A glass rail sits on the inside of the footpath. Preserve the west
 // approach to the classroom, including the path past the rear airframe.
 area(land,region(airCourt,-.27,-13.831,64.19,7.58),'#545862');
 area(land,region(airCourt,-.37,-9.808,59.77,2.803),'#828349');
 area(land,region(airCourt,0,0,airHalf*2+3.87,airDepth*2+3.87),'#aba99e');
 area(walk,region(airCourt,0,0,airHalf*2+4.18,airDepth*2+4.18),'#d3d3d3');
 blockFootprint(airCourt,0,0,airHalf*2+.114,airDepth*2+.114);
 area(land,region(airCourt,0,0,airHalf*2,airDepth*2),'#758449');
 area(land,region(airCourt,0,-10.706,33.43,1.16),'#747941');
 area(land,region(airCourt,.45,-14.055,60.35,5.336),'#53555b');
 area(walk,region(airCourt,0,-13.74,61.73,4.961),'#efefef');
 solid(airCourt,-3.18,-16.587,10.83,1.217,.315);
 // The reading terrace stands on piers above this stretch of the quay.
 const quay=roadById.get(530350941).p;
 pathStroke(walk,quay.slice(10,17),2.19,'#dcdcdc');
 for(const x of [549.01,558.06])for(let i=-2;i<=2;i++)
  barrier(x,-201.585+4.984*i,.95,.95);
 // Keep the transverse path flush with the stone forecourt, and the
 // old through-road behind the doors clear of the raised terrace.
 area(land,region(libraryPorch,0,24,75,51),'#aaa9a6');
 area(walk,region(libraryPorch,0,25,70,46),'#cbcbcb');
 // Beyond the open square, two rows of tree beds break at each crossing.
 const libraryBeds=[[47,60],[66.3,77.7],[82.4,91.1]];
 area(land,region(libraryPorch,0,69.4,59.8,45.2),'#afa99f');
 area(walk,region(libraryPorch,0,69.4,58.1,45.2),'#bebebe');
 for(const s of [-1,1])for(const u of [6.86,18.6])for(const [a,b]of libraryBeds){
  const d=(a+b)*.5;
  area(land,region(libraryPorch,u*s,d,5.3,b-a),'#817148');
  area(walk,region(libraryPorch,u*s,d,5.3,b-a),'#444');
  for(const v of [-1,1])solid(libraryPorch,u*s+v*2.24,d,.71,b-a-.15,.31)
 }
 area(walk,region(libraryPorch,0,-8.05,stairSide*2,20.24),'#d4d4d4');
 blockFootprint(libraryPorch,0,-7.3,1.82,14.52);
 blockFootprint(libraryPorch,0,-19.81,44.82,1.702);
 solid(libraryPorch,-25.43,-11.79,5.7,1.84,.38);
 for(const s of [-1,1]){
  blockFootprint(libraryPorch,s*22.08,-9.31,.68,18.71);
  solid(libraryPorch,s*29.94,-15.56,15.49,6.68,.38);
  for(const u of [9.41,11.09])blockFootprint(libraryPorch,s*u,-15.62,1.19,1.57);
  // The round shafts leave a little more room than square piers.
  for(const u of [7.79,16.72]){
   const [x,z]=libraryPorch.plan(s*u,-17.61);
   for(let i=Math.floor(x)-1;i<=x+1;i++)for(let j=Math.floor(z)-1;j<=z+1;j++){
    if(sq(max(0,abs(x-i-.5)-.5))+sq(max(0,abs(z-j-.5)-.5))<sq(.481))walk.fillRect(i,j,1,1)
   }
  }
 }
 // A passage through the central curtain wall opens into the atrium.
 area(walk,region(third,0,-12.1,4.075,28.4),'#ebebeb');
 area(walk,region(third,0,-23.02,23.821,41.11),'#cdcdcd');
 area(land,region(third,0,-22,24,46),'#b9af9f');
 solid(third,0,-43.91,44,.877);
 solid(third,0,-37.812,16.93,4.18);
 for(const s of [-1,1]){
  solid(third,s*14.32,-28.5,4.21,43.13);
  solid(third,s*10.04,-23.4,6.17,7.35);
  solid(third,s*10,-6.09,1.24,1.04)
 }
 // Keep the shortcut over the planted verge out of the *recommended* path.
 for(let x=82;x<383;x+=.87) {
  if(abs(x-110)<6||abs(x-213)<6||abs(x-309)<6||abs(x-341)<6)continue;
  rrect(land,x,.12,.94,5.82,.18,'#566239');
  rrect(walk,x,.12,1.0,5.61,.12,'#111')
 }
 const groundTex=tex(paving);groundTex.flipY=false;
 const blockData=walk.getImageData(0,0,N,N).data;
 const atIndex=(x,z)=>Math.floor(x+bx)+Math.floor(z+bz)*N;
 function fee(x,z){return x<=-bx||z<=-bz||x>=N-bx||z>=N-bz?0:blockData[4*atIndex(x,z)]}
 function can(x,z){return fee(x,z)>36}
 function lockAt(x,z,r){
  for(let i=Math.floor(x-r);i<=x+r;i++)for(let j=Math.floor(z-r);j<=z+r;j++)if(sq(x-i-.5)+sq(z-j-.5)<r*r)blockData[atIndex(i,j)*4]=0
 }
 const groundMat=material(passGeo,noiseCode+shadowCode+`
 varying vec3 wp;varying vec2 st;uniform sampler2D pavement;
 void main(){
  vec3 dir=normalize(wp-cameraPosition);float len=distance(cameraPosition,wp);
  vec2 q=wp.xz;
  vec2 delta=q-vec2(553.79,25.985);
  vec2 local=vec2(dot(delta,vec2(.131617, .991300)),dot(delta,vec2(-.991300,.131617)));
  if(abs(local.x)<13.613 && abs(local.y-23.13)<15.896) discard;
  vec3 p=texture2D(pavement,(q+vec2(135.,900.))/1800.).rgb;
  float rate=max(length(dFdx(q)),length(dFdy(q)));
  float gran=(n2(q*81.)-.5)*(1.-smoothstep(.024,.067,rate)),low=fb(q*.33)-.5,micro=(n2(q*8.)-.5)*(1.-smoothstep(.078,.392,rate));
  vec2 j=vec2(q.x*1.7,q.y*3.4);j.x+=.5*mod(floor(j.y),2.);
  vec2 e=abs(fract(j)-.5);
  float joint=max(smoothstep(.48,.497,e.x),smoothstep(.457,.492,e.y))*(1.-smoothstep(6.,28.,len));
  float grass=smoothstep(.04,.115,p.g-p.b)*smoothstep(-.015,.06,p.g-p.r);
  float paved=smoothstep(.41,.58,p.r)*(1.-grass)*(1.-smoothstep(.082,.214,p.r-p.g));
  float road=(1.-paved)*(1.-grass);
  float detail=1.-smoothstep(17.,82.,len);
  p*=1.+.297*low+.213*gran*detail+(.104*micro-.27*joint+(n2(floor(j))-.5)*.095)*paved;
  p*=1.+grass*(.186*micro+.221*gran+.19*low);
  // At walking distance break up the clipped turf into fine blades. Limit
  // the extra texture taps to the two lawns, clear of the roads.
  if(q.x>645.&&q.x<938.&&q.y> -209.&&q.y< -94.&&grass>.48){
   vec2 rel=q-vec2(926.,-124.5);
   vec2 bed=vec2(dot(rel,vec2(.19279,-.98124)),dot(rel,vec2(.98124,.19279)));
   if((abs(bed.x)<23.6&&bed.y<4.2&&bed.y> -137.3)||(abs(bed.x)<27.1&&bed.y< -150.3&&bed.y> -193.425)){
    float stripe=sin(bed.x*1.26+low*.38);
    float comb=(n2(bed*vec2(94.,42.)+micro*1.62)-.5)*(1.-smoothstep(.019,.124,rate));
    p*=1.+.028*stripe+.32*comb+.115*(n2(bed*vec2(2.8,9.9))-.5)*detail;
   }
  }
  // Rain-darkened tire tracks run parallel to the carriageway. Stone
  // paving joints and the rubber track do not share the asphalt texture.
  float lane=abs(abs(q.y)-7.14);
  float tyre=exp(-10.*pow(abs(lane-.78),2.))*step(78.,q.x)*step(q.x,404.);
  p*=1.-.139*tyre*road;
  p*=1.+(.094*(n2(q*1.91)-.5)+.084*(fb(q*vec2(.031,.477))-.5))*road;
  // Dark granite bands lead from the stairs to the winter avenue.
  // Evaluate the joints in metres so the bands stay crisp underfoot.
  if(q.x>634.&&q.x<748.&&q.y> -222.&&q.y< -124.){
   vec2 rel=q-vec2(926.,-124.5);
   vec2 court=vec2(dot(rel,vec2(.192787,-.981241)),dot(rel,vec2(.981241,.192787))+285.425);
   float side=abs(court.x);
   if(court.y>-.73 && ((court.y<46.97 && side<37.45) || (court.y<91.98&&side<4.2))){
    vec2 t=court/vec2(.75,1.2);
    vec2 joints=abs(fract(t+.5)-.5);
    float seam=(1.-smoothstep(.001,.011+rate*.23,min(joints.x,joints.y)))*(1.-smoothstep(.024,.21,rate));
    float band=1.-smoothstep(.744,.759+rate*.19,abs(side-3.75));
    if(court.y<46.97&&side>6.)band=1.-smoothstep(.722,.753+rate*.15,abs(side-11.25));
    vec3 slab=side<12.?vec3(.704,.622,.586):vec3(.646,.642,.612);
    vec3 rock=mix(slab,vec3(.266,.284,.308),band);
    p=rock*(1.+.169*low+.241*gran*detail+.124*micro+.061*(n2(floor(t))-.5)-.261*seam);
    road=.034+.38*band;grass=0.;
   }
  }
  float sm=direct(wp,vec3(0.,1.,0.));
  vec3 result=p*(vec3(.521,.588,.72)+vec3(.682,.473,.296)*sm*(1.-.62*frost));
  float spec=pow(max(0.,dot(reflect(dir,vec3(0.,1.,0.)),sunDir)),8.);
  float wet=smoothstep(.06,.29,low+.22*micro+.09*gran);
  result+=vec3(.99,.676,.37)*sm*spec*(.069+wet*.55)*road;
  result+=vec3(.12,.16,.24)*wet*(1.-grass)*(.7-.55*sm);
  float glint=pow(max(.01,1.-abs(dir.y)),9.);
  result+=glint*.075*vec3(.756,.844,.958)*(1.-grass);
  vec2 v=q-vec2(244.,88.);v.y=max(0.,abs(v.y)-2.7);
  vec2 s=q-vec2(549.05,27.23);s.y=max(0.,abs(s.y)-6.);
  float halo=2.77/(6.11+dot(v,v))+2.23/(7.7+dot(s,s));
  float cones=0.;
  for(int jx=0;jx<4;jx++){
   vec2 center=vec2(46.43+5.33*float(jx),114.88);
   vec2 u=q-center;cones+=1.21/(6.+dot(u,u));
  }
  result+=vec3(.827,.435,.197)*(halo+.839*cones)*(.72+.46*p);
  gl_FragColor=vec4(aerial(result,dir,len),1.);
 }`,{}, {pavement:{value:groundTex}});
 const floor=track(new T.Mesh(new T.PlaneGeometry(N,N),groundMat),outdoor,N/2-bx,0,0,0,false);
 floor.rotation.x=-PI/2;
 const shore=new Batch();
 for(const [ring,...holes]of plan.water)shore.ground(ring,.044,'345764',holes);
 const mirrorView=new T.PerspectiveCamera(),mirrorVP=new T.Matrix4();
 const lakeTarget=new T.WebGLRenderTarget(640,360,{depthBuffer:true,stencilBuffer:false,generateMipmaps:false});
 const lakeMix={value:0};
 const lakeMat=material(passGeo,noiseCode+shadowCode+`
 varying vec3 wp;
 uniform sampler2D lakeColor;
 uniform mat4 reflectedVP;
 uniform float bounced;
 void main(){
  vec3 d=normalize(wp-cameraPosition);
  float dist=distance(wp,cameraPosition);
  vec2 st=wp.xz;
  float a=fb(st*vec2(1.31,7.1)+vec2(seconds*.23,seconds*.33))-.5;
  float b=fb(st.yx*vec2(1.233,6.84)+vec2(0.,seconds*.432))-.5;
  float v=fb(st*vec2(.88,4.98)-vec2(seconds*.156,seconds*.62))-.5;
  vec3 n=normalize(vec3((a+v)*.104,1.,b*.167));vec3 ray=reflect(d,n);
  float fres=pow(1.-clamp(-d.y,0.,1.),4.);
  float glint=pow(max(.0,dot(ray,sunDir)),152.);
  float trees=smoothstep(.013,.21,ray.y+.29*(fb(vec2(atan(ray.x,ray.z)*32.,ray.y*6.))-.5));
  vec3 refl=mix(vec3(.133,.222,.226),skyColor(ray),trees);
  if(bounced>.0){
   vec4 clip=reflectedVP*vec4(wp,1.);
   vec2 uv=clip.xy/max(.05,clip.w)*.5+.5;
   uv+=vec2(a*.012+v*.004,b*.042+v*.019)*(1.-.72*smoothstep(16.,115.,dist));
   float fade=smoothstep(0.,.053,min(.5-abs(uv.x-.5),.5-abs(uv.y-.5)));
   vec3 reflected=texture2D(lakeColor,clamp(uv,.002,.998)).rgb;
   refl=mix(refl,reflected*vec3(.966,1.,1.048),bounced*fade*.974);
  }
  vec3 col=mix(vec3(.045,.196,.205),refl,.322+.557*fres)+glint*vec3(1.,.74,.37)*1.247;
  col+=.047*vec3((a+v)*.84+b);gl_FragColor=vec4(aerial(col,d,dist*.422),1.);
 }`,{polygonOffset:true,polygonOffsetFactor:-.28,polygonOffsetUnits:-1.67}, {reflectedVP:{value:mirrorVP},lakeColor:{value:lakeTarget.texture},bounced:lakeMix});
 const waterMesh=shore.build('犀湖与溪流',outdoor,0,lakeMat,false);
 // Use a cached planar reflection near the lake only. Projecting each fragment into the
 // last reflection camera keeps the shoreline anchored while the player turns.
 let mirrorTick=-30,mirrorX=-1e4,mirrorZ=-1e4,mirrorYaw=0,mirrorTilt=0,mirrorAspect=0;
 function waterReflection(){
  const {x,z,y,yaw,tilt}=player;
  const proximity=max(
   min(clamp((123-abs(x-462))/39),clamp((z+855)/36),clamp((490-z)/36)),
   min(clamp((126-abs(x-903))/44),clamp((165-abs(z+324))/42)),
   min(clamp((111-abs(z-544))/39),clamp((353-x)/41)),
   min(clamp((93-abs(x-322))/56),clamp((z-390)/39)),
   min(clamp((85-abs(x+26))/26),clamp((z-129)/38))
  )*clamp((y-.82)*2);
  if(proximity<=0||tilt>.764||inAtrium()||inHall(x,z)){lakeMix.value=0;return}
  const distance=Math.hypot(x-mirrorX,z-mirrorZ),angle=abs(yaw-mirrorYaw)+abs(tilt-mirrorTilt);
  lakeMix.value=proximity;
  const refresh=low?.202:.098;
  const age=elapsed-mirrorTick;
  if(mirrorAspect===eye.aspect&&angle<.22&&distance<6&&(age<refresh||(distance<.11&&angle<.017&&age<.68)))return;
  mirrorX=x;mirrorZ=z;mirrorYaw=yaw;mirrorTilt=tilt;mirrorTick=elapsed;mirrorAspect=eye.aspect;
  const w=low?352:640;
  const h=Math.round(w/clamp(eye.aspect,1.19,2.3));
  if(w!==lakeTarget.width||h!==lakeTarget.height)lakeTarget.setSize(w,h);
  mirrorView.copy(eye,false);mirrorView.position.y=.088-y;mirrorView.rotation.x=-tilt;
  mirrorView.fov=eye.fov+10;mirrorView.updateProjectionMatrix();mirrorView.updateMatrixWorld();
  mirrorVP.multiplyMatrices(mirrorView.projectionMatrix,mirrorView.matrixWorldInverse);
  const hidden=[];
  for(const r of records){
   if(!r.obj.visible)continue;
   if(r.obj===floor||r.obj===waterMesh||r.obj===steps||r.obj===driftLeaves||
      (r.dist>0&&r.dist<130&&sq(r.x-x)+sq(r.z-z)>78*78)||
      (r.dist>0&&sq(r.x-x)+sq(r.z-z)>320*320)){
    hidden.push(r.obj);r.obj.visible=false
   }
  }
  dome.position.copy(mirrorView.position);
  renderer.setRenderTarget(lakeTarget);renderer.render(outdoor,mirrorView);renderer.setRenderTarget(null);
  dome.position.copy(eye.position);for(const item of hidden)item.visible=true
 }
 // End of the water pass.


