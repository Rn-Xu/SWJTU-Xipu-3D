 // Individual branch forks and translucent sprays of leaves, clustered in spatial cells.
 const streetLamps=[],bikes=[],benches=[];
 // Both mapped carriageways widen around the island, then converge again.
 // Measure both from the flag court junction towards the east gate.
 function addEastWalk(){
  const lane=id=>plan.roads.find(r=>r.id===id).p;
  const a=lane(532472150),b=lane(532472151).slice().reverse();
  const [x,z]=a[0].map((v,i)=>(v+b[0][i])/2);
  const f=footprint(x,z,-Math.atan2(a[5][1]+b[5][1]-2*z,a[5][0]+b[5][0]-2*x));
  const [south,north]=[a,b].map(line=>line.map(p=>f.local(...p)));
  const side=(line,u)=>{
   const j=line.findIndex(p=>p[0]>=u),[s,l]=line[j-1],[t,r]=line[j];
   return mix(l,r,(u-s)/(t-s))
  };
  const r=seeded(532472150),stone=new Batch(),obstacles=[...trunks,...streetLamps].filter(([x])=>x>950);
  const roads=plan.roads.filter(e=>e.p.some(([x,z])=>x>948&&z> -160&&z<0));
  for(const [line,s] of [[south,1],[north,-1]]){
   const pavement=[7,...line.slice(1,5).map(p=>p[0]),442].map(u=>f.plan(u,side(line,u)+11.5*s));
   pathStroke(land,pavement,3.77,'#867e73');
   pathStroke(land,pavement,3.35,'#c9bda9');
   for(const id of s>0?[536135149,532472168,532472170]:[532472153,532472154,532472155,532472165]){
    const path=lane(id);
    for(const p of [path[0],path.at(-1)]){
     const [u,d]=f.local(...p);
     if(abs(d)<28)pathStroke(land,[p,f.plan(u,side(line,u)+11.5*s)],2.64,'#b8ac99')
    }
   }
  }
  // Pick the nearest gap between the existing lamp posts and tree pits.
  const crossings=[15,431].map(u=>{
   const clear=v=>obstacles.every(([x,z])=>{
    const [t,d]=f.local(x,z);return abs(d)>19||abs(t-v)>2.46
   });
   return [0,1,-1,2,-2,3,-3,4,-4,5,-5].map(h=>u+h).find(clear)??u
  });
  for(const u of crossings){
   pathStroke(land,[f.plan(u,-16),f.plan(u,16)],3.53,'#bfb49f');
   pathStroke(land,[f.plan(u,-9.1),f.plan(u,9.1)],3.81,'#605e5b');
   for(let j=-9;j<=9;j++)stone.box(u,.015,j*.923,3.48,.022,.473,'e4e0d1s')
  }
  // Reuse the canopy instances and the common trunk collision pass. A
  // local seed leaves tree placement elsewhere on campus unchanged.
  for(const [line,s] of [[south,1],[north,-1]])for(let u=22;u<424;u+=6.87){
   const [x,z]=f.plan(u,side(line,u)+7.65*s),size=.94+.27*r();
   if(!can(x,z)||crossings.some(t=>abs(t-u)<4)||
      obstacles.some(([a,b])=>Math.hypot(a-x,b-z)<4.82)||
      roads.some(e=>e.p.slice(1).some((p,i)=>nearLine(x,z,e.p[i],p)<e.w/2+1.92)))continue;
   beds[2].push([x,z,TAU*r(),-.021,size]);trunks.push([x,z,size]);
   disk2(land,x,z,.946,'#574637');contact(x,z,4.31,3.85,.42)
  }
  // Fit a low planted oval inside the clear strip between the two verges.
  const ring=[];
  for(let i=0;i<56;i++){
   const t=TAU*i/56,u=219+20*cos(t),l=side(north,u),h=side(south,u);
   const d=(l+h)/2+clamp(6.62*sin(t),4.97-(h-l)/2,(h-l)/2-4.97);
   ring.push(f.plan(u,d))
  }
  pathStroke(land,[...ring,ring[0]],.66,'#cbc7b6');
  area(land,ring,'#57813e');
  for(let u=205;u<=233;u+=1.45){
   const mid=(side(north,u)+side(south,u))/2;
   for(const s of [-1,1])beds[3].push([...f.plan(u,mid+s*2.5),TAU*r(),-.075,.65+.18*r()])
  }
  installSite(stone,'东门 · 林荫道过街线',x,z,f.yaw,565)
 }
 function addFlagCourt(){
  const stone=new Batch(),ivory='f1eadb',joint='968c7es',steel='a8a49bm';
  stone.box(0,.009,0,7.38,.046,4.94,'c8bdaas');
  stone.box(0,.011,2.976,2.755,.046,1.012,'c8bdaas');
  stone.box(0,.038,0,6.121,.012,4.127,'918777s');
  stone.box(0,.31,0,5.974,.551,3.972,joint);
  for(let s of [-1,1]){
   for(let j=-2;j<=2;j++)stone.box(j*1.2,.312,1.982*s,1.19,.526,.036,ivory);
   for(let j=0;j<4;j++)stone.box(2.979*s,.312,j-1.5,.042,.526,.991,ivory)
  }
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)
   stone.box(i-2.5,.604,j-1.5,.993,.032,.993,(i+j)%3?'eae2d5':'e3dccc');
  for(let i=0;i<3;i++){
   const y=.177+i*.148,d=2.761-i*.304;
   stone.box(0,y*.5,d,2.082,y,.303,'e4dbce');
   stone.box(0,y-.013,d,2.103,.032,.323,ivory)
  }
  function post(x,z){
   stone.rod([x,.621,z],[x,.638,z],.102,'b3a998s',8);
   stone.rod([x,.636,z],[x,1.188,z],.083,ivory,8,.066);
   stone.rod([x,1.188,z],[x,1.208,z],.074,'dfd5c5',8,.056);
   const point=(a,b)=>[x+.081*sin(a)*cos(b),1.26-.081*cos(a),z+.081*sin(a)*sin(b)];
   for(let i=0;i<5;i++)for(let j=0;j<10;j++){
    const a=i*PI/5,b=(i+1)*PI/5,c=j*TAU/10,e=(j+1)*TAU/10;
    const face=[point(a,c),point(b,c)];
    if(i<4)face.push(point(b,e));
    if(i>0)face.push(point(a,e));
    stone.poly(face,ivory)
   }
  }
  // Interlocking links follow the sag of each short span between bollards.
  function chain(x,z,u,d){
   const dx=u-x,dz=d-z,n=20;
   for(let j=0;j<n;j++){
    const skew=j%2?.011:-.011;
    function link(k,h){
     const t=(j+.5+k)/n;
     return [x+dx*t+dz*skew*h,1.044-.844*t*(1-t)+h*.022,z+dz*t-dx*skew*h]
    }
    const rim=[link(-.666,0),link(0,1),link(.666,0),link(0,-1)];
    const hole=[link(-.358,0),link(0,.37),link(.358,0),link(0,-.37)];
    for(let i=0;i<4;i++){
     const k=(i+1)%4;
     stone.poly([rim[i],rim[k],hole[k],hole[i]],i<2?'d02722m':'a81717m')
    }
   }
  }
  for(const s of [-1,1]){
   const x=2.61*s;
   post(x,0);
   for(const t of [-1,1]){
    const z=1.641*t;
    post(x,z);post(s*1.083,z);
    chain(x,z,s*1.083,z);chain(x,z,x,0)
   }
  }
  stone.rod([0,.62,0],[0,.678,0],.159,'858079m',12,.119);
  stone.rod([0,.678,0],[0,16,0],.092,steel,16,.044);
  stone.rod([0,15.967,0],[0,16.036,0],.071,'cac4b8m',10,.054);
  stone.rod([0,1.414,0],[0,1.47,0],.099,'696762m',12);
  stone.rod([-.141,1.444,0],[.141,1.444,0],.016,steel,6);
  for(const s of [-1,1]){
   stone.rod([s*.133,1.455,0],[s*.061,15.979,0],.006,'bfb7a8',4);
   stone.rod([s*.137,1.471,0],[-s*.089,1.383,.066],.009,'756656',5)
  }
  // Keep the flagstaff in range from the upper landing even in low detail.
  installSite(stone,'图书馆草坪 · 升旗台',libraryLawn.x,libraryLawn.z,libraryLawn.yaw,360)
 }
 const leafR=seeded(2468);
 const [foliage,leafPen]=cc(768,768);
 function spray(x,y,len,angle,gen){
  const ex=x+len*cos(angle),ey=y+len*sin(angle);
  leafPen.lineWidth=gen*1.42+1.15;leafPen.strokeStyle=gen>1?'#65543b':'#897853';
  leafPen.beginPath();leafPen.moveTo(x,y);leafPen.lineTo(ex,ey);leafPen.stroke();
  if(gen){
   for(let i=0;i<3;i++)spray(mix(x,ex,.45+leafR()*.55),mix(y,ey,.42+leafR()*.58),len*(.49+.258*leafR()),angle+(i-1)*.59+leafR()*.67-.343,gen-1)
  }else for(let j=0;j<10;j++){
   const a=angle+leafR()*3.68-1.84,rad=4+leafR()*42;
   leafPen.save();leafPen.translate(ex+cos(a)*rad,ey+sin(a)*rad);
   leafPen.rotate(a+1.67+leafR()*.91);leafPen.scale(.55+leafR()*.67,.75+leafR()*.72);
   const i=~~(125+leafR()*129);
   leafPen.fillStyle='rgb('+i+','+~~(i*(.86+.14*leafR()))+','+~~(i*(.72+.28*leafR()))+')';
   leafPen.beginPath();leafPen.moveTo(0,7);
   leafPen.bezierCurveTo(-.4,1,-7,-1,-9,-7);
   leafPen.quadraticCurveTo(-2,-12,0,-7);
   leafPen.quadraticCurveTo(3,-12,10,-7);
   leafPen.bezierCurveTo(7,0,.4,1,0,7);
   leafPen.fill();leafPen.restore()
  }
 }
 for(let i=0;i<10;i++)spray(382,383,89+leafR()*58,i*TAU/10+.23*leafR(),3);
 const leafTexture=tex(foliage);
 const leafDepth=new T.MeshDepthMaterial({map:leafTexture,alphaTest:.41,depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
 const leafMat=material(`
  attribute vec3 pigment;varying vec3 paint;varying vec3 wp;varying vec2 st;
  uniform float seconds;
  void main(){
   vec4 p=vec4(position,1.);
   #ifdef USE_INSTANCING
   p=instanceMatrix*p;
   #endif
   wp=(modelMatrix*p).xyz;st=uv;paint=pigment;
   #ifdef USE_INSTANCING
   float id=fract(instanceMatrix[3].x*.185+instanceMatrix[3].z*.706);
   paint*=mix(vec3(.85,.854,.86),vec3(1.135,1.062,1.17),id);
   paint.g*=.952+.116*fract(7.42*id);
   #endif
   wp.x+=.032*wp.y*.39*sin(seconds*1.23+wp.z+wp.x*.47);
   wp.z+=.039*cos(wp.y+wp.x*.8+seconds*.87);
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
  }`,noiseCode+shadowCode+`
  uniform sampler2D sprayMap;varying vec3 paint,wp;varying vec2 st;
  void main(){
   vec4 leaf=texture2D(sprayMap,st);
   if(leaf.a<.336)discard;
   vec3 d=normalize(wp-cameraPosition);
   float r=dot(st-.5,st-.5);
   float shine=pow(max(0.,dot(sunDir,d)),4.);
   float v=direct(wp,vec3(.0,.9,.15));
   float rim=smoothstep(.073,.286,r);
   vec3 c=paint*(leaf.rgb*.76+.17)*(.83+.34*st.y+.114*rim);
   c*=mix(vec3(.56,.596,.703),vec3(1.085,1.002,.881),v);
   c+=shine*vec3(.315,.162,.042)*leaf.r*(.66+.34*v)*(1.-frost*.55);
   c+=vec3(.017,.018,.027);
   gl_FragColor=vec4(aerial(c,d,distance(wp,cameraPosition)),1.);
  }`,{alphaToCoverage:true},{sprayMap:{value:leafTexture}});
 function makeCrown(group,bush){
  const bark=new Batch(),branch=new Batch(),p=[],uv=[],rgba=[],idx=[];
  const dark=group===0?[.086,.193,.123]:group===1?[.339,.189,.074]:[.537,.38,.085];
  const bright=group===0?[.46,.578,.21]:group===1?[.956,.526,.168]:[1.22,.979,.315];
  function sprayPlane(x,y,z,size,angle,slope,k){
   const base=p.length/3;
   const cx=cos(angle),cz=sin(angle);
   for(const [u,v]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    p.push(x+cx*size*u-cz*v*slope*size,y+v*.927*size,z+cz*u*size+cx*v*size*slope);
    uv.push(.5+.5*u,.5+.5*v);
    for(let i=0;i<3;i++)rgba.push(mix(dark[i],bright[i],k)*(v===1?1:.768))
   }
   idx.push(base,base+1,base+2,base,base+2,base+3)
  }
  if(!bush){
   branch.rod([0,0,0],[.052,4.85,.026],.236,'503930t',5,.112);
   bark.rod([0,0,0],[.118,2.485,-.11],.265,'483930t',8,.18);
   bark.rod([.118,2.44,-.11],[-.169,5.511,.083],.186,'5e4331t',7,.071);
   for(let n=0;n<5;n++){
    const a=n*1.257;
    bark.rod([0,.497,0],[.448*cos(a),.006,.403*sin(a)],.112,'544235t',6,.083)
   }
  }
  const m=bush?8:group===2?21:18;
  for(let j=0;j<m;j++){
   let t=j/m,a=2.399963*j+leafR()*.8;
   let y=bush?.744+leafR()*.568:3.37+(group===2?5.82:4.59)*t+.742*leafR();
   let r=bush?.64:(group===2?3.19-2.24*t:2.08+1.101*sin(t*PI)-1.034*t)*(.766+.478*leafR());
   const x=cos(a)*r,z=sin(a)*r;
   if(!bush){
    const joint=[x*.45,2.727+t*2.717,z*.45];
    if(j<6)branch.rod([0,2.13+t*2.031,0],[x*.86,y,z*.86],.125,'5a4133t',4,.039);
    bark.rod([.027,min(4.811,1.896+t*3.427),-.066],joint,.112,'5a4133t',6,.074);
    bark.rod(joint,[x,y,z],.079,'604534t',5,.026);
    bark.rod(joint,[x*.825-z*.312,y-.326,z*.825+x*.44],.059,'644534t',4,.016);
   }
   for(let i=0;i<3;i++){
    const sz=(bush?.974:1.483)*(.839+.424*leafR())*(1-.39*(bush?0:max(0,(t-.75)*4)));
    sprayPlane(x+(leafR()-.5)*.532,y+leafR()*.49,z+(leafR()-.5)*.55,sz,a+i*1.193,-.94+.55*i+.57*leafR(),bush?.21+.5*leafR():.18+.491*t+.259*leafR());
   }
  }
  const g=new T.BufferGeometry();
  for(const [key,values,n]of [['position',p,3],['uv',uv,2],['pigment',rgba,3]])g.setAttribute(key,new T.Float32BufferAttribute(values,n));
  g.setIndex(idx);g.computeBoundingSphere();
  if(bush)return [g];
  const far=new T.BufferGeometry();
  for(const key of Object.keys(g.attributes))far.setAttribute(key,g.attributes[key]);
  // At long range retain two of each three overlapping sprays.
  far.setIndex(idx.filter((v,i)=>i%18<12));far.boundingSphere=g.boundingSphere;
  return [g,bark.geometry(),far,branch.geometry()]
 }
 const beds=[[],[],[],[],[]],trunks=[];
 const nearApproach=(x,z,r=1.49)=>x<277&&x>0&&z>0&&z<144&&Object.values(plan.approaches).some(line=>line.slice(1).some((q,i)=>nearLine(x,z,line[i],q)<r));
 const museumView=(x,z)=>{
  if(x<738||x>836||z<459||z>590)return false;
  const [u,d]=parkGate.local(x,z);
  if(abs(u)<6.2&&d> -54&&d<45)return true;
  const [a,b]=hall.local(x,z);
  return a>14&&a<32&&b> -21&&b<60||a> -24&&a<=14&&b> -4&&b<31
 };
 function plant(x,z,size=.96,g=2,force=false){
  if(!force&&x>617&&x<816&&z>103&&z<517&&plan.spine.slice(1).some((q,i)=>nearLine(x,z,plan.spine[i],q)<6.874))return;
  if(nearApproach(x,z,1.67)||Math.hypot(x-272,z-140)<4.3)return;
  // Keep sight lines through entrances and across the western stand.
  if((x>360&&x<411&&Math.abs(z+146.25)<10.6)||Math.hypot(x-25.08,z-37.61)<5.16)return;
  if(x<226&&x>30&&z< -103&&z> -386){
   const u=x-169.77,v=z+232.73;
   if(Math.hypot(.947*u+.32*v,max(0,abs(.947*v-.32*u)-53))<86)return
  }
  if(!force&&(fee(x,z)>123||fee(x,z)<43))return;
  if(onField(x,z)||(x>740&&x<780&&z>545&&z<584)||(x>83&&x<115&&z>128&&z<169))return;
  if((x>520&&x<590&&z> -408&&z< -341)||(x>1094&&x<1147&&z> -179&&z< -120)||
     (x>837&&x<888&&z> -221&&z< -137)||(x>1320&&abs(z+37)<25))return;
  if(!force&&x>495&&x<586&&z>-301&&z< -119)return;
  if(!force&&((x>399&&x<450&&z<-194&&z>-233)||(x>527&&x<585&&z>-109&&z<-59)))return;
  if(!force&&((x>478&&x<647&&z>-21&&z<69)||(x>739&&x<808&&z>503&&z<612)||
      plan.planes.some(([a,b])=>Math.hypot(x-a,z-b)<15)))return;
  if(!force&&((x<79&&abs(z+2)<31)||(x>225&&x<277&&z>31&&z<146)||(x>396&&x<458&&z<-117&&z>-158)))return;
  if(Math.hypot(x-594,z+628)<12||Math.hypot(x-726,z-415)<18)return;
  // Keep the campus seed sequence intact when replacing scattered trees
  // with the two planted rows and their clear central sightline.
  const spin=rnd()*6.28;
  if(x>504&&x<564&&z>70&&z<113){
   const [u,d]=airCourt.local(x,z);
   if(abs(u)<24.4&&d> -17.75&&d<12.43)return
  }
  if(museumView(x,z)||x>489&&x<512&&z>68&&z<101&&nearLine(x,z,...plan.railWalk.slice(0,2))<2.68)return;
  if(x>624&&x<655&&z> -218&&z< -140){
   const [u,d]=libraryPorch.local(x,z);
   if(abs(u)<35&&d> -16&&d<2)return
  }
  if(x>633&&x<953&&z> -237&&z< -67){
   const [u,d]=libraryLawn.local(x,z);
   if((d>=-280&&d<15&&abs(u)<(d< -146?40:38))||(d>=15&&d<26&&abs(u)<14))return
  }
  beds[g].push([x,z,spin,-.021,size]);trunks.push([x,z,size]);
  if(fee(x,z)<130)lockAt(x,z,.475);
  const w=4.82*size;
  land.save();land.translate(x-2.873*size,z+1.77*size);land.scale(1.28,.86);
  const fill=land.createRadialGradient(0,0,0,0,0,w);fill.addColorStop(0,'#1a19315a');fill.addColorStop(.69,'#241e362b');fill.addColorStop(1,'#16203b00');
  land.fillStyle=fill;land.fillRect(-w,-w,2*w,2*w);land.restore();
  disk2(land,x,z,1.144*size,'#45372966')
 }
 for(let s of [-1,1]){
  for(let j=0;j<7;j++)plant(23.8+j*7.88,s*(29.7+2*rnd())-2,1.24+.294*rnd(),j%3===1?2:0,true);
  for(let j=5;j<34;j++){
   let x=18.56+j*11.17;
   if(Math.abs(110-x)<5||abs(307-x)<6||abs(x-270)<6)continue;
   plant(x,s*14.47,.995+rnd()*.31,j%7===4?1:2,true)
  }
  for(const z of [27.9,34.2,40.5,46.8]){
   plant(-13.6+rnd()*3,z*s,1.1+.259*rnd(),z<36?2:1,true)
  }
  for(let j=0;j<6;j++)plant(4.7+j*2.125,(24+rnd()*3)*s,1.058+.42*rnd(),j%2?0:2,true);
  for(let i=0;i<17;i++)plant(276+23*(s>0)+.9*rnd(),58+11*i,.855+.3*rnd(),i%3===2?2:0);
  for(let i=0;i<9;i++){
   const z=61+i*8.8;
   if(z<77||z>100)plant(s>0?268.54:226.92,z,.729+.212*rnd(),s>0?2:0)
  }
  streetLamps.push([39.9,s*20.8-2.03,PI/2]);
  for(let j=3;j<18;j++)streetLamps.push([31+21*j,s*13.589,PI/2])
 }
 for(const [x,z]of [[-14,-24.96],[-14,24.96],[-23,22.52],[-23,-22.52],[245,48],[269,49],[225,42],[416,-130],[416,-142],[430,-130],[430,-142],[491,17],[491,46]])streetLamps.push([x,z,0,0,.961]);
 for(const p of [[409,-153],[396,-148],[416,-109],[430,-115],[404,-130],[411,-123],[406,-175],[436,-162],[413,-181]])plant(...p,1.04+rnd()*.3,rnd()<.5?1:2,true);
 // Frame the view from the west bank without obscuring the water terrace.
 for(let j=0;j<13;j++){
  const z=43.27+9.85*j;
  plant(-3.07+.74*streetSeed(),z,.855+.587*streetSeed(),j%3,true);
  if(z<110)plant(-15.38+2.56*streetSeed(),z-2.65,1.01+.55*streetSeed(),j%2,true)
 }
 for(const [j,p] of [[412.6,-222.7],[408.65,-242.4],[416.38,-196.07],[417.34,-188.8],[433.32,-160.44],
    [541.74,-289.75],[536.87,-283.5],[534.82,-277.26],[546.88,-304.56],[518.527,-139.35],
    [517.63,-133.77],[515.55,-127.63],[511.78,-121.68],[514.27,-114.68],[519.93,-109.74],[523.16,-102.43]].entries()){
   plant(...p,1.072+.465*streetSeed(),j%3,true)
 }
 for(const [kind,p]of plan.green){
  const [x,z,u,v]=limits(p);if(kind!=='forest')continue;
  const r=min(135,.0111*(u-x)*(v-z));
  for(let i=0;i<r;i++){
   let a=x+rnd()*(u-x),b=z+rnd()*(v-z);
   if(inRing(a,b,p))plant(a,b,.81+rnd()*.585,~~(rnd()*3))
  }
 }
 for(const {p,w,b}of plan.roads)if(w>=5.4&&!b){
  let offset=7;
  for(let j=1;j<p.length;j++){
   let [x,z]=p[j-1],[u,v]=p[j],l=between(p[j-1],p[j]),a=(u-x)/l,d=(v-z)/l;
   while(offset<l){
    for(let s of [-1,1]){
     let px=x+a*offset-s*d*(w*.5+3.6),pz=z+d*offset+s*a*(w*.5+3.6);
     if(abs(pz)>20||px>400)plant(px,pz,.77+rnd()*.456,rnd()<.63?0:rnd()>.4?2:1)
    }
    if(rnd()<.353&&(abs(z)>20||x>410)){
     const t=[x+a*offset+d*(w/2+1.61),z+d*offset-a*(w/2+1.61),-Math.atan2(d,a)];
     if(!museumView(...t)&&!((t[0]>482&&t[0]<562&&t[1]>0&&t[1]<72)||(t[0]>740&&t[0]<808&&t[1]>506&&t[1]<617))&&!(abs(t[0]-552)<6&&abs(t[1]+376)<19)&&!onField(t[0],t[1])&&!nearApproach(t[0],t[1])&&can(t[0],t[1])&&(t[0]>80||abs(t[1]+2)>26))streetLamps.push(t)
    }
    offset+=13.74
   }
   offset-=l
  }
 }
 for(let z=-62;z<395;z+=10.678){
  const spine=plan.spine,k=spine.findIndex(p=>p[1]>z);
  if(k<1||[-19,65.7,99.1,111.6,176,212.7,228,260.2,319,361,385.2].some(v=>abs(z-v)<7.37))continue;
  const [a,b]=spine[k-1],[u,v]=spine[k],x=mix(a,u,(z-b)/(v-b));
  for(const s of [-1,1]){
   const px=x+3.478*s,pz=z-.459*s;
   if(fee(px,pz)>36)plant(px,pz,.821+.223*streetSeed(),s===-1?0:2,true)
  }
 }
 for(let i=0;i<2588;i++){
  const a=rnd()*1428,b=rnd()*1650-816;
  if(a>400||abs(b)>215)plant(a,b,.895+.826*rnd(),rnd()<.673?0:1)
 }
 for(const [j,b] of plan.water[0][0].entries())if(j%2&&b[1]<380&&b[1]>-588)for(let i=0;i<3;i++)plant(b[0]+(rnd()-.5)*14,b[1]+(rnd()-.5)*14,.84+rnd()*.591,~~(rnd()*3));
 for(let j=0;j<32;j++)for(let s of [-1,1]){
  beds[3].push([-10.6+rnd()*.853,s*(27.32+j*.624),rnd()*6,0,.579+.163*rnd()]);
  beds[3].push([216.93+j*.61,88+s*(13.916+rnd()*.28),rnd()*6,0,.392+.139*rnd()])
 }
 for(let j=0;j<21;j++)beds[j%3?3:4].push([-16.5+4.17*cos(j*TAU/21),2.52*sin(j*TAU/21),rnd()*6,.25,.274+rnd()*.063]);
 for(let j=23;j<144;j++){
  const x=32.4+j*2.36;
  if([110,213,309,341].some(cx=>abs(cx-x)<6))continue;
  for(let k=-1;k<=1;k++)beds[k===0&&j%8===2?4:3].push([x+k*.576,k*1.091+streetSeed()*.43,rnd()*6,.065,.392+.196*rnd()]);
  if(j%9===1)plant(x,.06,.812+.087*rnd(),0,true)
 }
 function buildGroves(){for(let i=0;i<beds.length;i++){
  const [g,bark,far,trunk]=makeCrown(i<3?i:i===3?0:1,i>=3);
  grouped('叶簇 '+i,beds[i],i<3?203:84,i<3?58:41,g,leafMat,true,far,87);
  if(bark)grouped('树干 '+i,beds[i],181,58,bark,worldMat,true,trunk,46)
 }
 }
 // Cycle stands at the main entrances.
 for(let j=0;j<14;j++){
  for(const [x,z] of [[238.83,55.93],[238.83,98.14],[57.38,23],[33.8,-26.88],[4.5,20.6],[312.02,53.7],[381,148]])bikes.push([x+rnd()*.51,z+j*.78,.357+rnd()*.356,0,.915+rnd()*.105])
 }
 for(let j=0;j<17;j++){
  const x=38.84+20.87*j;
  if(!nearApproach(x,17.4,3.25))benches.push([x,17.411,PI])
 }
 for(const p of [[228.5,95,-PI/2],[228.5,99,-PI/2],[432,-124,PI*.38],[432,-147,PI*.47],[427,-96,PI*.4],[29.23,-18,0],[414,14,PI*.38]])benches.push(p);
 for(let j=0;j<9;j++)bikes.push([225,80.63+j*.8,.19+streetSeed()*.208,0,.923]);
 for(const [j,z] of [49.6,71.1,93.1,131.7,153.41].entries()){
  benches.push([7.273,z,PI/2]);contact(7.273,z,1.196,2,.548)
 }
 for(let j=0;j<13;j++)bikes.push([487.3+streetSeed()*.47,54.46+j*1.371,1.69+streetSeed()*.4,0,.918]);
 for(let s of [-1,1])for(let i=0;i<3;i++){
  const [x,z]=third.plan(s*15.176,s<0&&i===1?50.92:48.88+i*4.31);
  if(i===0)streetLamps.push([x,z,third.yaw]);
  if(i===1)benches.push([x,z,third.yaw+s*1.571]);
  if(i===2)plant(x,z,.869,0,true)
 }
 // Drooping willow sprays use a separate transparent leaf atlas. Trunks
 // and forks are solid meshes. Distant foliage shares one instanced draw.
 function riverWillows(){
  const r=seeded(31461),branch=new Batch(),[map,c]=cc(384,968);
  c.lineCap='round';
  for(let j=0;j<31;j++){
   let x=31+r()*319,y=r()*26-14,drift=(r()-.5)*2.96,count=39+~~(43*r());
   c.strokeStyle='#95926e';c.lineWidth=.95+r()*1.56;
   const a=1.71*r();
   for(let k=0;k<count;k++){
    c.beginPath();c.moveTo(x,y);
    x+=drift*(1-k/count)+r()*2.22-1.11+sin(k*.37+a)*.43;y+=8.57+3.26*r();
    c.lineTo(x,y);c.stroke();
    const size=15+24*r(),d=k%2?1:-1;
    c.save();c.translate(x,y);c.rotate(-d*(.149+r()*.669));
    const f=141+~~(r()*114);
    c.fillStyle='rgb('+f+','+(f-5)+','+(f-42)+')';
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(6,size*.37,1,size);c.quadraticCurveTo(-4,size*.517,0,0);c.fill();c.restore()
   }
  }
  const g=new T.BufferGeometry(),pts=[],uv=[],indices=[],colors=[];
  const bark='594432t',base=[0,.04,0];
  branch.rod(base,[.215,1.638,-.042],.34,bark,9,.221);
  for(let j=0;j<6;j++){
   const a=j*PI/3;
   branch.rod([.12,.737,0],[.553*cos(a),0,.653*sin(a)],.13,bark,6,.062)
  }
  for(let j=0;j<16;j++){
   const a=j*2.39996,high=4.924+3.125*r(),radius=2.906+.951*r()-(high-5)*.396;
   const t=[.115,.89+r()*.675,0],u=[.676*cos(a),2.862+1.683*r(),.731*sin(a)];
   const q=[radius*.566*cos(a),high-.592,.566*radius*sin(a)];
   branch.rod(t,u,.153,bark,6,.088);branch.rod(u,q,.088,bark,5,.044);
   for(let k=0;k<4;k++){
    const angle=a+.171*(k-1.5),w=radius*(.732+.36*r()),size=.389+.386*r(),x=w*cos(angle),z=w*sin(angle);
    const l=high-.553+r()*.931,drop=min(l-1.12,2.089+r()*4.587);
    branch.rod(q,[x,l-.187,z],.052,bark,5,.011);
    const tint=.27+.733*r(),right=angle+1.571+1.187*(r()-.5),start=pts.length/3;
    for(let n=0;n<=5;n++){
     const t=n/5,drift=.442*sin(Math.sqrt(t)*2.99)+.837*t;
     for(const s of [-1,1]){
      pts.push(x+drift*cos(angle)+s*size*cos(right),l-drop*t+.476*sin(t*PI*1.63)+s*.096,z+drift*sin(angle)+s*size*sin(right));
      uv.push((s+1)/2,1-t);
      colors.push(.717*tint+.107,.682*tint+.158,.191*tint+.024)
     }
     if(n>0){
      const v=start+2*n;
      indices.push(v-2,v-1,v+1,v-2,v+1,v)
     }
    }
   }
  }
  for(const [key,arr,size]of [['position',pts,3],['pigment',colors,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,size));
  g.setIndex(indices);g.computeBoundingSphere();
  const mat=material(leafMat.vertexShader,leafMat.fragmentShader,{alphaToCoverage:true},{sprayMap:{value:tex(map)}});
  mat.vertexShader=leafMat.vertexShader.replace('.032*wp.y*.39','.17*(1.-st.y)').replace('.039*cos','.146*(1.-st.y)*cos');
  mat.fragmentShader=leafMat.fragmentShader.replace('leaf.a<.336','leaf.a<.198');
  const places=[];
  for(const [x,z,k]of [[475.27,-19,1.029],[466.32,9,1.08],[466.23,32.08,1.068],[470.6,55.73,1.292],[479.49,83.11,1.016],
    [477.21,141.25,.958],[481.23,218.28,1.098],[490.13,287.17,1.17],[491.17,319.72,1.016],
    [438.11,161.185,1.139],[435.57,42.833,1.187],[434.21,13.272,.937],[437.1,-71.414,1.19],[435.5,-106.7,1.173],
    [363.24,422.43,1.04],[431.72,404.66,.97],[279.32,497.81,1.03],[243.72,596.63,1.22],
    [31.25,544.62,1.191],[54.43,567.29,1.084],[93.21,537.2,1.22],[151.7,559.42,1.27],[119.34,562.7,1.139],
    [501.3,-537.7,1.21],[420.74,-629.9,1.166],[650.51,-381.7,.992]]){
   if(!can(x,z)||plan.roads.some(e=>e.p.slice(1).some((q,i)=>nearLine(x,z,e.p[i],q)<e.w*.52+1.32)))continue;
   places.push([x,z,r()*TAU,.008,k]);trunks.push([x,z,k]);contact(x,z,3.369,3.739,.54);
   for(let j=0;j<5;j++)beds[3].push([x+.89*cos(j*1.257),z+.89*sin(j*1.257),j,0,.413+.221*r()])
  }
  grouped('水岸 · 垂柳',places,144,73,g,mat,false);
  grouped('柳树干',places,188,79,branch.geometry())
 }
 riverWillows();
 // Low blocks, aquatic grass clusters and reeds follow real bank segments.
 // Omit them at bridge decks and beside the existing stone promenade.
 {
  const r=seeded(9072),chunks=new Map(),ring=plan.water[0][0];
  for(let i=0;i<ring.length;i++){
   const [a,b]=ring[i],[x,z]=ring[(i+1)%ring.length],len=Math.hypot(a-x,b-z);
   if((b< -151&&b> -318&&a<445)||b< -557||a< -9||b>629||len<.18)continue;
   const nx=-(z-b)/len,nz=(x-a)/len;
   const count=Math.ceil(len/1.869);
   for(let n=0;n<count;n++){
    const f=(n+.5)/count,cx=mix(a,x,f),cz=mix(b,z,f);
    if(bridges.some(road=>road.p.slice(1).some((q,j)=>nearLine(cx,cz,road.p[j],q)<road.w*.5+1.8)))continue;
    const coord=(side,h,t)=>[mix(a,x,(n+t)/count)+side*nx,h,mix(b,z,(n+t)/count)+side*nz];
    const key=Math.floor(cx/119)+':'+Math.floor(cz/119);
    if(!chunks.has(key))chunks.set(key,new Batch());
    const h=chunks.get(key);
    const quay=i>=86&&i<123;
    if(quay||b<353&&b> -89||b>501){
     const stone=tone('beba9fs',.763+r()*.251);
     h.poly([coord(-.256,.221,0),coord(-.256,.221,.993),coord(.256,.221,.993),coord(.256,.221,0)],stone);
     for(const s of [-.25,.25])h.poly([coord(s,.238,0),coord(s,.238,1),coord(s,.016,1),coord(s,.016,0)],'6e6960s')
    }
    if(quay||r()<.37)continue;
    for(let j=0;j<10;j++){
     const u=r()*.86,v=(r()-.5)*1.392,ht=.174+.653*r();
     h.poly([coord(v-.065,.019,u),coord(v+.105,.021,u+.014),coord(v+r()*.397-.196,ht,u+.073)],j%3?'73792df':'b7a54bf');
     if(j===2||j===7){
      h.rod(coord(v,.036,u),coord(v,ht+.036,u),.0096,'79653bt',3);
      h.rod(coord(v,ht,u),coord(v,ht+.193,u),.027,'a27039t',4,.014)
     }
    }
   }
  }
  for(const o of chunks.values())o.build('沿湖石岸与水草',outdoor,145,worldMat,false)
 }
 // The lawn is seen lengthwise from the flagstaff. Flowering trees are
 // lower than the green perimeter planting. Leave both road crossings open.
 function plantLibraryWalk(){
  const r=seeded(55183),f=libraryLawn,flowerTrees=[],pale='dddac9',bark='493b33t';
  const join=(u,d,size,trees)=>{
   const [x,z]=f.plan(u,d);
   if(!can(x,z)||Math.hypot(x-862.81,z+156.69)<2.6||
    streetLamps.some(([a,b])=>Math.hypot(a-x,b-z)<1.92)||
    trunks.some(([a,b])=>Math.hypot(a-x,b-z)<3.74))return;
   const flowering=trees===flowerTrees;
   trees.push([x,z,r()*TAU,-.016,size,size*(flowering?.919+.17*r():1)]);
   if(flowering){
    // Broken, soft shade compensates for the cutouts not being solid shadow casters.
    const scatter=seeded(~~((d+287)*997));
    for(let i=0;i<9;i++)contact(x-5.9+scatter()*4.6,z+.8+scatter()*3.2,2.47,2.36,.105)
   }
   trunks.push([x,z,size]);contact(x,z,4.22*size,3.91*size,.443);
   disk2(land,x,z,.59*size,'#554231');
   disk2(land,x,z,.38*size,'#352e23')
  };
  const localRoads=plan.roads.filter(e=>e.p.some(([x,z])=>x>605&&x<1010&&z> -270&&z< -35));
  for(const s of [-1,1]){
   for(let i=0;i<24;i++)join(s*(19.23+.33*r()),-3.13-5.634*i+.24*(r()-.5),.938+.162*r(),flowerTrees);
   for(let i=0;i<7;i++)join(s*(23.48+.41*r()),-154.33-6.12*i,.912+.181*r(),flowerTrees);
   for(let i=0;i<36;i++){
    const d=-3.6-7.58*i,u=s*((d< -147?42.2:39.18)+2.24*r());
    const [x,z]=f.plan(u,d);
    if(localRoads.some(e=>e.p.slice(1).some((q,j)=>nearLine(x,z,e.p[j],q)<e.w*.5+1.72)))continue;
    join(u,d,1.375+r()*.351,beds[0]);
    if(d< -147||abs(d+76)<5||abs(d+91)<4)continue;
    // Keep the entrances to the main building and the transverse walks clear.
    for(let j=-3;j<=3;j++){
     const [a,b]=f.plan(u-s*1.72,d+j*.606);
     if(can(a,b)&&!localRoads.some(e=>e.p.slice(1).some((q,i)=>nearLine(a,b,e.p[i],q)<e.w*.5+.92)))
      beds[3].push([a,b,j*.59,-.088,.384+.042*cos(j)])
    }
   }
  }

  // One shared cutout of many five-petal flowers along dark branchlets.
  // Small groups of flowers sit on the ends of actual forked branches.
  const [petals,c]=cc(512,512);
  const bloom=(x,y,rad)=>{
   const t=TAU*r(),color=['#fff9f1','#f7ddd8','#f9f2eb','#d9b3b4','#fff0eb'][~~(5*r())];
   c.fillStyle=color;c.beginPath();
   for(let j=0;j<5;j++){
    const a=t+TAU*j/5,u=x+cos(a)*rad*.57,v=y+sin(a)*rad*.57;
    c.moveTo(u,v);c.ellipse(u,v,rad*.54,rad*.449,a,0,TAU)
   }
   c.fill();circle(c,'#c98968',x,y,.231*rad)
  };
  const clusters=[];
  function twig(x,y,a,len,n){
   const b=x+cos(a)*len,d=y+sin(a)*len;
   c.lineWidth=1.16+n*.922;c.strokeStyle=n?'#614237':'#a26a59';
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mix(x,b,.42)+r()*14-7,mix(y,d,.47)+r()*12-6,b,d);c.stroke();
   if(n){
    for(let i=-1;i<=1;i++)twig(b,d,a+i*.689+r()*.47-.235,len*(.511+r()*.207),n-1)
   }else clusters.push([b,d])
  }
  for(let j=0;j<10;j++)twig(256,256,j*2.4,57+36*r(),3);
  for(const [x,y]of clusters)for(let j=0;j<8;j++){
   const a=TAU*r(),radius=26*r();bloom(x+cos(a)*radius,y+sin(a)*radius,2.28+4.12*r())
  }
  const blossomMat=material(leafMat.vertexShader,leafMat.fragmentShader,{alphaToCoverage:true},{sprayMap:{value:tex(petals)}});
  const wood=new Batch(),farWood=new Batch(),tips=[],uv=[],tints=[],indices=[],sparse=[];
  function fan(x,y,z,rad,a,slope,keep){
   const v=tips.length/3,shade=.823+r()*.183;
   for(const [i,j]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    tips.push(x+rad*(cos(a)*i-sin(a)*slope*j),y+j*.81*rad,z+rad*(sin(a)*i+cos(a)*slope*j));
    uv.push(.5+.5*i,.5+.5*j);
    const intensity=(j>0?1.23:.906)*shade*(.824+clamp((y-3.4)/3.25)*.225);
    tints.push(intensity*.939,intensity*.967,intensity*.944)
   }
   indices.push(v,v+1,v+2,v,v+2,v+3);
   if(keep)sparse.push(v,v+1,v+2,v,v+2,v+3)
  }
  for(const b of [wood,farWood]){
   b.rod([0,0,0],[.032,1.24,.044],.164,pale,8,.118);
   b.rod([.032,1.23,.044],[-.109,2.32,.126],.119,bark,7,.091)
  }
  for(let i=0;i<10;i++){
   const a=i*2.399+.25*r(),height=3.615+i*.301+.58*r(),radius=3.29-i*.281+.28*r();
   const joint=[cos(a)*.83,2.987+i*.102,sin(a)*.83],top=[cos(a)*radius,height,sin(a)*radius];
   const foot=[-.041,1.445+(i%4)*.239,.091];
   wood.rod(foot,joint,.094,bark,6,.054);wood.rod(joint,top,.056,bark,5,.016);
   farWood.rod(foot,top,.085,bark,4,.021);
   for(let j=-1;j<=1;j++){
    const angle=a+j*.366,span=radius*(.831+.217*r());
    const x=cos(angle)*span,y=height+.5*r(),z=sin(angle)*span;
    if(j)wood.rod(joint,[x,y,z],.036,bark,4,.009);
    const size=1.093+.42*r();
    fan(x,y,z,size,angle+.113,.422+r()*.478,true);
    fan(x+.16,y+.237,z-.16,size*.923,angle+1.585,r()*.7-.38,!j)
   }
  }
  const canopy=new T.BufferGeometry();
  canopy.setAttribute('position',new T.Float32BufferAttribute(tips,3));
  canopy.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  canopy.setAttribute('pigment',new T.Float32BufferAttribute(tints,3));canopy.setIndex(indices);canopy.computeBoundingSphere();
  const distant=new T.BufferGeometry();
  for(const [name,attr]of Object.entries(canopy.attributes))distant.setAttribute(name,attr);
  distant.setIndex(sparse);distant.boundingSphere=canopy.boundingSphere;
  grouped('图书馆草坪 · 花树',flowerTrees,295,57,canopy,blossomMat,false,distant,48);
  grouped('图书馆草坪 · 枝干',flowerTrees,272,57,wood.geometry(),worldMat,true,farWood.geometry(),31)
 }
 function plantAirCourt(){
  const f=airCourt,r=seeded(51803),ground=new Batch();
  const tuck=(u,d,g,size)=>{
   const [x,z]=f.plan(u,d);
   if(!can(x,z)||trunks.some(([a,b])=>Math.hypot(a-x,b-z)<3.41))return;
   if(plan.railWalk.slice(1,6).some((p,i)=>nearLine(x,z,plan.railWalk[i],p)<2.59))return;
   const yaw=r()*TAU,sz=size*(.916+r()*.139);
   const radius=sz*(d< -8?.689:.932);
   beds[g].push([x,z,yaw,0,radius,sz*1.156,radius]);trunks.push([x,z,radius]);
   const h=.974+.087*r();
   ground.rod([x,.009,z],[x+radius*.073*cos(yaw+.749),h,z-radius*.073*sin(yaw+.749)],radius*.287,'e2e1dcs',9,radius*.251);
   disk2(land,x,z,.568*sz,'#52422d');contact(x,z,3.91*sz,3.41*sz,.432);
   for(let j=0;j<43;j++){
    const u=x+2.4*r()-1.2,d=z+1.48*r()-.74;
    ground.poly([[u-.046,.013,d],[u+.049,.009,d-.044],[u+.071,.023,d+.054]],j%3?'9f814cf':'c1a24ef')
   }
  };
  for(const [j,u]of [-26.8,-17.1,-9.41,-2.54,4.68,11.47,19.05,28.55].entries())tuck(u,-9.871,j===0?1:0,j>=4?.812:.893);
  for(const d of [13.91,22.51])for(let k=0;k<8;k++){
   const u=-17.91+k*6.596+2.17*r();
   if(abs(u-1.3)<2&&d>20)continue;
   tuck(u,d+2.182*(r()-.5),k%6===5?2:0,1.19+.319*r())
  }
  for(const p of [[18.32,6.64],[20.95,.32],[26.77,-4.11],[-20.67,-3.96],[-25.41,-7.32]])tuck(...p,0,1.204);
  for(let j=0;j<3;j++)parkScooter(...f.plan(-21.46-j*1.141,-10.226),f.yaw-.986+.268*r(),j+1,.91);
  for(let j=0;j<4;j++)parkScooter(...f.plan(-14.82-j*1.112,-16.49),f.yaw+.827+.211*r(),j,.987);
  ground.build('二三教 · 路树与落叶',outdoor,122,worldMat,false)
 }
 // On the library side the flowering walk gives way to a granite square,
 // clipped hedges and two pairs of deciduous rows with whitewashed bases.
 function addLibrarySquare(){
  const f=libraryPorch,r=seeded(127419),rows=[],hedges=[],stone=new Batch(),twigs=new Batch(),far=new Batch();
  const bark='493b32t',white='e3e2d9s';
  const stem=(a,b,w,w2,color=bark)=>{
   twigs.rod(a,b,w,color,5,w2);
   if(w>=.052)far.rod(a,b,w,color,4,w2)
  };
  stem([0,0,0],[.026,1.12,.005],.187,.133,white);
  stem([.026,1.12,.005],[-.05,5.7,-.043],.135,.086);
  stem([-.05,5.7,-.043],[.108,11.79,.085],.087,.013);
  for(let i=0;i<23;i++){
   const t=i/23,ang=i*2.395+r()*.243,h=2.53+8.314*t,span=(1-t*.784)*(1.834+r()*.921);
   const pt=(u,v,k=0)=>[cos(ang+k)*u,h+v,sin(ang+k)*u];
   const a=pt(span*.713,.822+r()*.665),b=pt(span,2.11+r()*.54,.141);
   stem([t*.14-.057,h,t*.11-.034],a,.069-.035*t,.036-.019*t);
   stem(a,b,.038-.017*t,.011);
   for(const s of [-1,1]){
    const v=pt(span*.917,2.014+r()*.677,s*.43);
    stem(a,v,.025,.008);
    stem(b,pt(span+.216,b[1]-h+.547,s*.157),.012,.004);
    if(i%3||s===1)continue;
    for(let j=0;j<10;j++){
     const x=v[0]+r()*.652-.32,y=v[1]+r()*.591-.37,z=v[2]+r()*.4-.26;
     twigs.poly([[x-.053,y,z],[x+.051,y-.088,z+.05],[x+.081,y+.031,z-.046]],j%3?'d79d30f':'e2bc48f')
    }
   }
  }
  const shrub=new Batch(),lowHedge=new Batch();
  for(const b of [shrub,lowHedge])b.box(0,.323,0,.846,.548,.974,'365333f');
  for(let i=0;i<15;i++){
   const x=(i%3-1)*.266,z=(Math.floor(i/3)-2)*.181;
   shrub.rod([x,.22,z],[x,.659+r()*.087,z],.211,tone('426633f',.844+r()*.273),6,.174)
  }
  for(const s of [-1,1]){
   for(const u of [6.86,18.6])for(const [a,b]of libraryBeds){
    const n=Math.ceil((b-a)/1.02),l=(b-a)/n,center=s*u;
    for(const t of [-1,1]){
     const x=center+t*2.24;
     stone.box(x,.066,(a+b)/2,1.042,.131,b-a,'aaa49as');
     for(let i=0;i<n;i++)hedges.push([...f.plan(x,a+l*(i+.5)),f.yaw,.084,l*1.041,.908+r()*.097,1]);
     stone.box(center,.05,t===1?a:b,5.4,.103,.151,'b5ae9fs')
    }
    for(const d of [a+(b-a)*.218,b-(b-a)*.213]){
     const [x,z]=f.plan(center,d),size=.849+r()*.22;
     rows.push([x,z,TAU*r(),0,size]);trunks.push([x,z,size]);
     contact(x,z,2.62,1.831,.455)
    }
    for(let j=0;j<72;j++){
     const u=center+(r()-.5)*3.71,d=mix(a,b,r());
     stone.poly([[u-.075,.022,d-.023],[u+.096,.026,d-.042],[u+.038,.013,d+.098]],j%4?'bd873af':'cdab3af')
    }
   }
   // Evergreen planting frames both ends of the stair without closing the walk.
   for(const [j,[u,d]] of [[29.44,-6.97],[34.57,-3.42],[27.22,-1.614],[38.3,10],[37.91,18.8],[35.81,27.19],[36.67,36.6],[34.84,45.3],
       [30.75,55.13],[27.54,61.7],[27.86,72.45],[27.1,80.32],[28,89.08]].entries()){
    const [x,z]=f.plan(s*u,d),sz=1.147+.247*r();
    if(!can(x,z)||trunks.some(([a,b])=>Math.hypot(x-a,z-b)<3.6))continue;
    beds[j===1&&s<0||j%6===4?2:0].push([x,z,r()*TAU,-.013,sz]);
    trunks.push([x,z,sz]);disk2(land,x,z,1.829,'#64733e');
    contact(x,z,4.5,4.5,.517);
    stone.rod([s*u,.023,d],[s*u+.05*sz,1.135,d-.04*sz],.293*sz,white,8,.254*sz)
   }
  }
  for(let i=0;i<8;i++)parkScooter(...f.plan(22.33+i*1.039,-.082-r()*.469),f.yaw+1.19+.426*r(),i%4,.872+r()*.145);
  grouped('广场 · 冬树',rows,216,67,twigs.geometry(),worldMat,true,far.geometry(),80);
  grouped('广场 · 绿篱',hedges,147,53,shrub.geometry(),worldMat,true,lowHedge.geometry(),31);
  installSite(stone,'图书馆广场 · 树池与落叶',f.x,f.z,f.yaw,158)
 }
 function addLawnEdges(){
  const f=libraryLawn,b=new Batch(),r=seeded(634),concrete='bbb6a8s',yellow='d5b05a';
  for(let i=-17;i<=17;i++){
   const u=i*1.166;
   b.box(u,.046,4.214,1.152,.119,.187,i%5?concrete:'ada899s');
   b.box(u,.018,4.396,1.164,.029,.174,'77746as')
  }
  for(const x of [-2.171,7.595,-12.49]){
   const d=4.694;
   b.box(x,.024,d,.791,.024,.393,black);
   for(let j=-5;j<=5;j++)b.box(x+.069*j,.044,d,.031,.018,.398,'686760m')
  }
  for(const side of [-1,1]){
   for(let i=0;i<66;i++){
    const d=-1.91-2.017*i;
    b.box(side*23.677,.044,d,.179,.106,2.009,concrete)
   }
   for(let i=0;i<14;i++){
    const x=(i-6.5)*3.36;
    b.poly([[x-.068, .023, 5.04],[x+.068,.023,5.04],[x+.068+side*4.31,.023,10.71],[x-.068+side*4.31,.023,10.71]],yellow)
   }
   b.box(0,.019,7.873+side*2.836,48.48,.012,.117,yellow);
   // Jointed stone curb turns into the side roads.
   for(let i=0;i<7;i++){
    const point=(j,w,y)=>[side*(19.851+w*sin(j*PI/14)),y,.491+w*cos(j*PI/14)];
    for(const [w,h,v,a] of [[3.65,.105,3.821,.105],[3.821,.105,3.821,0],[3.65,0,3.65,.105]])
     b.poly([point(i,w,h),point(i+.987,w,h),point(i+.987,v,a),point(i,v,a)],concrete)
   }
  }
  // Low heads, well inside the tree rows, leave the walk and the central strip open.
  const heads=[],drops=[];
  for(const s of [-1,1])for(let j=0;j<7;j++){
   const u=s*11.95,d=-3.2-20.85*j;
   b.rod([u,0,d],[u,.132,d],.031,'28342em',6,.019);
   b.rod([u,.118,d],[u,.143,d],.046,'343832m',6);
   const [x,z]=f.plan(u,d);disk2(land,x,z,.202,'#454e2b');
   for(let i=0;i<144;i++){
    heads.push(u,.143,d);
    drops.push(r(),r()-.5,r(),2.4*j+.49*s)
   }
  }
  // A fine spray from each head. Vary the launch direction at the time of
  // emission so the drops already airborne continue on a ballistic arc.
  const water=new T.BufferGeometry();
  water.setAttribute('position',new T.Float32BufferAttribute(heads,3));
  water.setAttribute('spray',new T.Float32BufferAttribute(drops,4));
  water.computeBoundingSphere();water.boundingSphere.radius+=8;
  const mist=material(`
   uniform float seconds;
   attribute vec4 spray;varying float alpha;
   void main(){
    float t=fract(spray.x+seconds*1.294)*.773;
    float a=.733*sin((seconds-t)*.91+spray.w)+.082*spray.y;
    vec3 velocity=vec3(-sign(position.x)*cos(a)*(6.89+1.4*spray.z),3.47+.74*spray.y,sin(a)*6.7);
    vec3 p=position+velocity*t-vec3(0.,4.905*t*t,0.);
    vec4 v=modelViewMatrix*vec4(p,1.);
    alpha=.49*(1.-smoothstep(23.,72.,-v.z))*(1.-smoothstep(.34,.8,t))*step(0.,p.y);
    gl_PointSize=clamp(22./max(1.,-v.z),1.,2.4);
    gl_Position=projectionMatrix*v;
   }`,`
   varying float alpha;
   void main(){
    gl_FragColor=vec4(.89,.954,1.,alpha*(1.-smoothstep(.18,.52,length(gl_PointCoord-.5))));
   }`,{transparent:true,depthWrite:false});
  const spray=track(new T.Points(water,mist),outdoor,f.x,0,f.z,142,false);
  spray.rotation.y=f.yaw;spray.name='草坪 · 微喷';
  installSite(b,'图书馆草坪 · 路缘与排水',f.x,f.z,f.yaw,174);
  // Reuse small patches of clipped grass and petals only near the camera.
  const tufts=new Batch(),sites=[];
  for(let i=0;i<106;i++){
   const x=5*r()-2.5,z=5*r()-2.5,ht=.023+.03*r(),w=.007+.012*r();
   for(const s of [-1,1])tufts.poly([[x-w,.008,z],[x+w,.008,z+.016],[x+s*.042,ht,z-.034]],i%3?'98af54':'a9ba69')
  }
  for(let s of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<27;j++){
   if(i===0&&j===0)continue;
   sites.push([...f.plan((2.72+5.09*i)*s,-.61-5.13*j),r()*TAU])
  }
  grouped('草坪 · 草叶',sites,12,12,tufts.geometry(),worldMat,false);
  const fallen=new Batch(),edges=[];
  for(let i=0;i<169;i++){
   const x=(r()-.5)*4.8,z=(r()-.5)*5,sz=.009+.031*r();
   fallen.poly([[x-sz,.017,z],[x+.27*sz,.023,z+sz],[x+sz,.018,z],[x,.02,z-.7*sz]],i%3?'edcbc3f':'f3ddd6f')
  }
  for(let s of [-1,1])for(let j=0;j<27;j++)edges.push([...f.plan(s*(20.1+.718*r()),-1-5*j),TAU*r()]);
  grouped('草坪 · 落花',edges,29,21,fallen.geometry(),worldMat,false)
 }
 {
  const stone=new Batch(),r=seeded(207596107);
  for(const [i,[x,z]]of centreBeds.entries()){
   beds[i%3?2:0].push([x,z,TAU*r(),-.01,.87+.23*r()]);trunks.push([x,z,1]);
   contact(x,z,4.32,3.36,.48);
   for(const s of [-1,1]){
    stone.box(x+s*2.78,.166,z,.24,.35,3.81,'a6a194s');
    stone.box(x,.166,z+s*1.78,5.36,.35,.25,'a6a194s');
    stone.box(x,.347,z+s*1.78,5.8,.07,.43,'dfd8c9s');
    for(let j=-3;j<=3;j++)beds[3].push([x+j*.73,z+s*1.02,r()*TAU,-.04,.62+r()*.12])
   }
   for(let j=0;j<4;j++)stone.box(x,.411,z+1.6+j*.114,3.68,.075,.099,'8c5841t')
  }
  stone.build('双创中心 · 庭院树池与坐凳',outdoor,104,worldMat,false)
 }
 addEastWalk();addFlagCourt();plantLibraryWalk();addLibrarySquare();addLawnEdges();plantAirCourt();
 for(const s of [-1,1]){
  for(const u of [11,19]){
   const [x,z]=parkGate.plan(s*u,29);
   if(can(x,z)&&trunks.every(([a,b])=>Math.hypot(a-x,b-z)>4.3))plant(x,z,1.04,u===19?1:2,true)
  }
  for(let j=0;j<15;j++)beds[3].push([...parkGate.plan(s*(10.4+.667*j),28.92),.82*j,0,.55]);
  benches.push([...parkGate.plan(s*6.8,40),parkGate.yaw+PI])
 }
 for(const [x,z,size,g]of southPlanting){
  if(trunks.every(([a,b])=>Math.hypot(x-a,z-b)>3.97))plant(x,z,size,g,true)
 }
 for(const [x,z,s]of trunks)lockAt(x,z,max(.84,.75*s));
 for(const [x,z]of streetLamps)lockAt(x,z,.84);
 for(const [x,z]of bikes)lockAt(x,z,1.22);
 for(const [x,z]of benches)lockAt(x,z,1.18);
 for(const [x,z]of [[550,21],[550,32]])lockAt(x,z,1.41);
 for(let j=-9;j<10;j++)lockAt(85.6+j,0,2.84);
 for(const [x,z,sz,g,y]of shrubBeds)beds[g].push([x,z,streetSeed()*TAU,y,sz]);
 buildScooters();buildGroves();grouped('Bike',bikes,51,29);grouped('Seat',benches,69,53);grouped('Lamp',streetLamps,115,67);
 for(const [x,z]of streetLamps){
  const grad=land.createRadialGradient(x,z,0,x,z,6);grad.addColorStop(0,'#ffb54c42');grad.addColorStop(1,'#fdd88900');
  land.fillStyle=grad;land.fillRect(x-6,z-6,12,12)
 }
 groundTex.needsUpdate=true;


 // Tinted haloes and fallen ginkgo leaves.
 const luminous=[],hues=[],dimensions=[];
 function glowAt(x,y,z,size,strength=1,c=[1,.652,.231]){
  luminous.push(x,y,z);hues.push(...c);dimensions.push(size,strength,rnd()*TAU)
 }
 for(const p of campGlow)glowAt(...p);
 for(const [x,z,rot]of streetLamps)for(const s of [-1,1])glowAt(x+.709*s*cos(rot),4.429,z-.709*s*sin(rot),3.46,1.38);
 for(const s of [-1,1]){
  glowAt(-9.55,3.19,s*2.65,1.78,.684);
  for(const x of [416,430])glowAt(x,1.271,-136+s*6,1.5,.639);
  glowAt(247.02,3.697,88+s*1.9,1.482,.736);
  glowAt(8.51,3.19,s*2.65,1.78,.684);
 }
 const glowG=new T.BufferGeometry();
 for(const [k,a]of [['position',luminous],['source',hues],['power',dimensions]])glowG.setAttribute(k,new T.Float32BufferAttribute(a,3));
 const glowU={value:480};
 const glowMaterial=material(`attribute vec3 source,power;varying vec3 rgb;uniform float heightPixel;uniform float seconds;void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*p;gl_PointSize=clamp(power.x*heightPixel/max(.01,-p.z),1.,424.);
 rgb=source*power.y*(.972+.028*cos(seconds*2.5+power.z))*exp(-p.z*p.z*.000193);
 }`,`varying vec3 rgb;void main(){vec2 v=gl_PointCoord-.5;float r=dot(v,v);gl_FragColor=vec4(rgb*(exp(-21.*r)*.092+exp(-94.*r)*.285+exp(-288.*r)*.887),1.);}`,
 {transparent:true,depthWrite:false,blending:T.AdditiveBlending},{heightPixel:glowU});
 const flares=track(new T.Points(glowG,glowMaterial),outdoor,0,0,0,0,false);
 flares.renderOrder=4;
 const fall=new Batch();
 for(let i=0;i<9050;i++){
  let x=-28+rnd()*429,z=(rnd()-.5)*38;
  if(i%3===0){x=240+(rnd()-.5)*19;z=45+rnd()*87}
  if(i%5===0){x=420+24*rnd();z=-168+39*rnd()}
  if(i%4===0){x=-32+rnd()*37;z=-20+rnd()*43}
  const w=.024+rnd()*.064,y=.023+rnd()*.007,b=rnd()*TAU,u=sin(b)*w,v=cos(b)*w;
  fall.poly([[x-u,y,z-v],[x+v*.55,y+.01,z-u*.55],[x+u,y,z+v],[x-v*.48,y+.007,z+u*.48]],pickA(['dd8e33','cc862c','ae5421','f6bd43','b47129','eeb742']))
 }
 fall.build('落叶',outdoor,308,worldMat,false);
 const driftG=new T.BufferGeometry(),folks=[];
 const fv=[];for(let i=0;i<322;i++)fv.push(rnd()*47,rnd()*19,rnd()*47);
 driftG.setAttribute('position',new T.Float32BufferAttribute(fv,3));
 const driftM=material(`
 uniform float seconds,heightPixel,frost;varying float angle,alpha;varying vec3 color1;
 void main(){
 vec3 q=position;
 q.x+=sin(seconds*.77+position.z)*1.074+seconds*.528;q.z+=cos(position.x+.56*seconds)*.741;q.y-=seconds*(.518+.25*fract(position.z));
 q.xz=mod(q.xz-cameraPosition.xz+23.5,47.)-23.5+cameraPosition.xz;
 q.y=mod(q.y,19.);
 vec4 p=viewMatrix*vec4(q,1.);
 gl_Position=projectionMatrix*p;
 gl_PointSize=clamp((.075+.076*fract(position.x))*heightPixel/max(.5,-p.z),1.,21.);
 angle=position.x+seconds*2.94;alpha=smoothstep(.07,.55,q.y)*(.41+frost*.57)*(1.-smoothstep(12.,23.,length(q.xz-cameraPosition.xz)));
 color1=mix(vec3(1.,.645,.149),vec3(1.,.996,.948),step(fract(position.y*7.),frost));
 }`,`varying float angle,alpha;varying vec3 color1;void main(){
 vec2 q=gl_PointCoord-.5;q=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*q;
 float a=1.-smoothstep(.26,.52,length(q*vec2(1.,1.6+.49*cos(2.7*angle))));
 gl_FragColor=vec4(color1,alpha*a);
 }`,{transparent:true,depthWrite:false},{heightPixel:glowU});
 const driftLeaves=track(new T.Points(driftG,driftM),outdoor,0,0,0,0,false);
 driftLeaves.frustumCulled=false;
 const busA=place('Bus',55,-7.3,0,0,1,0),busB=place('Bus',360,9.5,PI,0,1,0);
 for(const bus of [busA,busB]){
  const routeTitle=bus===busA?'校园巴士　·　西门':'校园巴士　·　犀湖';
  decal(plate(routeTitle,'','#122837','#ffdf81',7.24),1.462,.171,-2.456,1.925,0,east,bus);
  decal(plate(routeTitle,'','#122837','#ffdf81',7.24),1.462,.171,2.42,1.844,0,-east,bus);
  decal(plate('西 南 交 通 大 学','','#2d675f','#fbe7be',8.63,true),1.796,.224,.046,.608,.904,0,bus);
  decal(plate('西 南 交 通 大 学','','#2d675f','#fbe7be',8.63,true),1.796,.224,.046,.608,-.904,PI,bus)
 }
 // A planted foot travels back relative to the pelvis at walking speed.
 // Solve each knee from that ankle position, keeping the sole on the path.
 const walkers=[],wardrobe=[],passer=seeded(246180);
 const [footShade,fc]=cc(96,96),softFoot=fc.createRadialGradient(48,48,0,48,48,48);
 softFoot.addColorStop(0,'#160e0eb5');softFoot.addColorStop(.4,'#210e0f64');softFoot.addColorStop(1,'#20150f00');
 fc.fillStyle=softFoot;fc.fillRect(0,0,96,96);
 const footMat=new T.MeshBasicMaterial({map:tex(footShade),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const footGeometry=new T.PlaneGeometry(1.371,.783);footGeometry.rotateX(-PI/2);
 function outfit(index){
  if(wardrobe[index])return wardrobe[index];
  const upper=new Batch(),sleeve=new Batch(),leg=new Batch(),shin=new Batch(),shoe=new Batch();
  const coat=['9b4736','623c42','344f65','987354','42625c','4c3d50','3d4556','bb9c71'][index];
  const boot=index%3?'312d30':'936551',pants=['2f3c46','2a303c','454951','344963'][index%4];
  const skin=index%3?'d4a37f':'c39573',hair=index%2?'312526':'252127',edge=tone(coat,.67);
  const scarf=['d7ad7a','ac795f','c2ae95','a13124','cead79','ae382b','9c7252','303a46'][index];
  const bag=index%3?'352f37':'705945';
  function profile(q,levels,color,n=10){
   const v=([y,x,w,r],a)=>[x+cos(a)*w,y,sin(a)*r];
   for(let i=1;i<levels.length;i++)for(let k=0;k<n;k++){
    const a=k*TAU/n,b=(k+1)*TAU/n;
    q.poly([v(levels[i-1],a),v(levels[i-1],b),v(levels[i],b),v(levels[i],a)],color)
   }
  }
  profile(upper,[[.672,0,.09,.147],[.69,0,.16,.208],[.913,.01,.145,.18],[1.218,.022,.157,.218],[1.335,.019,.131,.231],[1.41,.025,.091,.132]],coat,12);
  upper.rod([.034,1.363,0],[.039,1.61,0],.074,skin,8,.068);
  for(const s of [-1,1]){
   upper.rod([.167,1.193,.127*s],[.13,.981,.116*s],.018,bag,5);
   upper.rod([.161,1.19,.131*s],[.087,1.375,.162*s],.025,bag,6);
   upper.rod([.087,1.375,.162*s],[-.17,1.291,.14*s],.026,bag,6);
   upper.rod([.147,.946,s*.106],[.114,.853,s*.16],.012,edge,5)
  }
  upper.rod([.161,.705,0],[.164,1.214,0],.007,edge,5);
  upper.rod([.166,1.184,0],[.151,1.318,0],.007,edge,5);
  upper.box(-.169,1.062,0,.179,.465,.319,bag);
  upper.box(-.247,1.031,0,.122,.317,.254,tone(bag,1.16));
  upper.box(-.309,1.145,0,.014,.016,.245,'a89674');
  upper.box(-.32,1.018,0,.01,.046,.078,'bfa885');
  profile(upper,[[1.335,.032,.169,.179],[1.384,.034,.182,.174],[1.444,.046,.134,.157],[1.46,.038,.123,.124]],scarf);
  upper.rod([.176,1.395,.063],[.184,1.159,.048],.044,scarf,6,.036);
  if(index%2)upper.rod([.171,1.4,-.02],[.2,1.222,-.047],.038,scarf,6,.029);
  profile(upper,[[1.472,.081,.046,.047],[1.53,.072,.09,.083],[1.603,.063,.103,.103],[1.683,.058,.104,.104],[1.733,.055,.068,.079]],skin,12);
  upper.rod([.167,1.568,0],[.18,1.559,0],.011,skin,6,.008);
  upper.box(.164,1.531,0,.006,.004,.031,'88493c');
  for(const s of [-1,1]){
   upper.box(.159,1.589,s*.039,.01,.011,.013,'372529');
   upper.box(.157,1.612,s*.041,.009,.005,.031,hair);
   upper.rod([.035,1.558,s*.104],[.059,1.603,s*.099],.022,skin,6)
  }
  profile(upper,[[1.61,.023,.084,.11],[1.654,.049,.12,.119],[1.705,.049,.116,.117],[1.755,.046,.085,.081],[1.772,.042,.005,.005]],hair);
  upper.rod([-.025,1.531,0],[-.008,1.661,0],.073,hair,9,.102);
  if(index%3===0){
   upper.rod([-.052,1.65,0],[-.135,1.588,0],.056,hair,8,.061);
   upper.rod([-.132,1.604,0],[-.139,1.361,.088],.067,hair,8,.039)
  }else if(index===5||index===2){
   upper.rod([.038,1.651,0],[.042,1.737,0],.14,scarf,12,.118);
   upper.rod([.042,1.735,0],[.041,1.818,0],.118,scarf,10,.033)
  }
  sleeve.rod([0,.028,0],[.017,-.269,0],.088,coat,8,.079);
  sleeve.rod([.011,-.256,0],[.093,-.516,0],.081,coat,8,.062);
  sleeve.rod([.083,-.493,0],[.099,-.548,0],.067,edge,8,.054);
  sleeve.rod([.093,-.524,0],[.123,-.631,0],.046,skin,7,.034);
  leg.rod([0,.02,0],[0,-.391,0],.094,pants,8,.073);
  leg.rod([0,-.343,0],[0,-.411,0],.076,pants,8,.068);
  shin.rod([0,.021,0],[0,-.387,0],.075,pants,8,.059);
  shin.rod([0,-.352,0],[0,-.386,0],.066,tone(pants,1.18),8,.067);
  shoe.box(0,-.032,0,.154,.126,.13,boot);
  shoe.box(.1,-.055,0,.172,.077,.127,boot);
  shoe.box(.055,-.089,0,.271,.026,.136,'c0ac94');
  const g=[upper,sleeve,leg,shin,shoe].map(q=>q.geometry());
  wardrobe[index]=g;return g
 }
 function pedestrian(x,z,dir,span,along,end=null){
  const id=walkers.length%8,g=outfit(id),scale=.921+.117*passer();
  const group=new T.Group(),limbs=[];
  const cast=(n,parent)=>{
   const o=new T.Mesh(g[n],worldMat);o.name='校园行人';parent.add(o);return o
  };
  const torso=cast(0,group),spot=new T.Mesh(footGeometry,footMat);group.add(spot);
  for(const s of [-1,1]){
   const arm=cast(1,torso),leg=cast(2,group),shin=cast(3,leg),shoe=cast(4,shin);
   arm.position.set(0,1.285,s*.22);
   shin.position.set(0,-.397,0);shoe.position.set(0,-.404,0);
   limbs.push({arm,leg,shin,shoe,s})
  }
  group.scale.setScalar(scale);outdoor.add(group);
  const [dx,dz]=end?[end[0]-x,end[1]-z]:along?[0,span]:[span,0];
  span=Math.hypot(dx,dz);
  walkers.push({group,torso,x,z,dx:dx/span,dz:dz/span,span,scale,spot,
   offset:(passer()+(dir<0?1:0))*span,speed:1.045+.371*passer(),limbs})
 }
 function stroll(p,t){
  const q=(t*p.speed+p.offset)%(p.span*2),r=q>p.span?2*p.span-q:q;
  const x=p.x+r*p.dx,z=p.z+r*p.dz,d=Math.hypot(x-player.x,z-player.z);
  p.group.visible=d<(low?48:76)&&d>.569;
  if(!p.group.visible)return;
  const orientation=-Math.atan2(p.dz,p.dx);
  const edge=min(r,p.span-r),f=clamp(edge/.438);
  const turn=(1-f*f*(3-2*f))*PI*.5*(r>p.span*.5?1:-1)*(q>p.span?-1:1);
  p.group.rotation.y=orientation+(q>p.span?PI:0)+turn;
  p.group.position.set(x,level(x,z)+.006,z);
  const u=(t*p.speed+p.offset)/(1.224*p.scale),gait=TAU*u;
  const y=.823-.013*cos(2*gait);
  p.torso.position.set(0,y-.831,.019*sin(gait));
  p.torso.rotation.y=.085*cos(gait);p.torso.rotation.z=-.009-.004*sin(gait);
  p.spot.position.set(-.013,.053,0);
  for(const {arm,leg,shin,shoe,s} of p.limbs){
   const phase=(u+(s>0?.5:0))%1,up=clamp((phase-.521)/.479);
   const shift=phase<.521?.319-1.224*phase:.319*(2*up*up*(3-2*up)-1);
   const x=shift*(.666+.334*f),drop=y-.102-.129*sin(PI*up);
   const distance=Math.hypot(x,drop);
   const a=Math.atan2(x,drop)+Math.acos(clamp((.397*.397+distance*distance-.404*.404)/(.794*distance),-1,1));
   const k=Math.acos(clamp((.397*.397+.404*.404-distance*distance)/(.794*.404),-1,1))-PI;
   leg.position.set(0,y,s*.096);leg.rotation.z=a;
   shin.rotation.z=k;shoe.rotation.z=-a-k-.2*sin(up*TAU);
   arm.rotation.z=-.237*cos(TAU*phase)
  }
 }
 pedestrian(12.15,49,1,51,true);pedestrian(23.36,63,-1,43,true);
 pedestrian(123.21,42.72,1,41,false);pedestrian(190.31,134.42,1,32,false);
 for(let i=0;i<11;i++)pedestrian(22+i*31,(i%2?-1:1)*(12.23+rnd()*3),i%3?-1:1,37,false);
 pedestrian(229.31,69,1,14,true);pedestrian(269.69,78,-1,71,true);pedestrian(389,-70,1,110,true);
 pedestrian(...parkGate.plan(1.08,-11),1,0,false,parkGate.plan(1.08,-29));
 pedestrian(743.3,555,-1,0,false,[744,565.2]);
 pedestrian(501.2,117,-1,47,false);pedestrian(646,97,1,39,false);
 pedestrian(378,22,1,45,false);pedestrian(...third.plan(-2.781,38),1,0,false,third.plan(-2.781,5.692));
 pedestrian(...third.plan(3.72,-7.414),1,0,false,third.plan(3.72,-31.42));
 function traffic(t){
  busA.position.x=351-((t*6.46+132)%320);
  busA.rotation.y=PI;
  busB.position.x=33+((t*5.42+61)%339);
  busB.rotation.y=0;
  for(const p of walkers)stroll(p,t)
 }

