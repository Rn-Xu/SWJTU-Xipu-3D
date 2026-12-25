 // A walkability raster derived from the same polygons as the road surface.
 // A* searches 2 m cells, then checks each shortcut at sub-metre spacing.
 function clearLine(a,b,minimum=36){
  // Supercover grid traversal. The same cells have to be walkable whatever the frame rate.
  let x=Math.floor(a[0]+bx),z=Math.floor(a[1]+bz);
  const endX=Math.floor(b[0]+bx),endZ=Math.floor(b[1]+bz);
  const dx=b[0]-a[0],dz=b[1]-a[1],sx=Math.sign(dx),sz=Math.sign(dz);
  const incX=dx?1/abs(dx):Infinity,incZ=dz?1/abs(dz):Infinity;
  let tx=dx?(x+(sx>0?1:0)-bx-a[0])/dx:Infinity;
  let tz=dz?(z+(sz>0?1:0)-bz-a[1])/dz:Infinity;
  const ok=(i,j)=>i>=0&&j>=0&&i<N&&j<N&&blockData[(i+j*N)*4]>minimum;
  if(!ok(x,z))return false;
  let count=abs(endX-x)+abs(endZ-z)+1;
  while((x!==endX||z!==endZ)&&count-->0){
   if(x!==endX&&z!==endZ&&abs(tx-tz)<.00000001){
    if(!ok(x+sx,z)||!ok(x,z+sz))return false;
    tx+=incX;tz+=incZ;x+=sx;z+=sz
   }else if(z===endZ||(x!==endX&&tx<tz)){tx+=incX;x+=sx}
   else{tz+=incZ;z+=sz}
   if(!ok(x,z))return false
  }
  return x===endX&&z===endZ
 }
 const sideN=N/2,sz=sideN*sideN,score=new Float32Array(sz),prev=new Int32Array(sz),closed=new Uint8Array(sz);
 const nodePos=k=>[(k%sideN)*2-bx+.5,Math.floor(k/sideN)*2-bz+.5];
 function closeNode(x,z,test){
  const a=Math.round((x+bx-.5)/2),b=Math.round((z+bz-.5)/2);
  let good=-1,best=Infinity;
  for(let r=0;r<=14;r++){
   for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
    if(abs(i)!==r&&abs(j)!==r)continue;
    const index=(b+j)*sideN+a+i,p=nodePos(index),d=between([x,z],p);
    if(d<best&&can(...p)&&(!test||clearLine([x,z],p))){best=d;good=index}
   }
   if(good!==-1)return good
  }
  return -1
 }
 function safeNear(x,z){
  if(can(x,z)&&[[-.72,0],[.72,0],[0,.72],[0,-.72]].every(([i,j])=>can(x+i,z+j)))return [x,z];
  for(let r=1;r<67;r++)for(let i=0;i<32;i++){
   const a=x+r*cos(i*PI/16),b=z+r*sin(i*PI/16);
   if([[-.74,0],[.74,0],[0,.74],[0,-.74],[0,0]].every(([dx,dz])=>can(a+dx,b+dz)))return [a,b]
  }
  throw Error('No landing '+x+' / '+z)
 }
 function segmentPath(from,to){
  if(between(from,to)<12&&clearLine(from,to))return [to];
  const first=closeNode(...from,true),last=closeNode(...to,true);
  if(first<0||last<0)return [];
  score.fill(Infinity);closed.fill(0);score[first]=0;
  const queue=[],tx=last%sideN,tz=~~(last/sideN);
  function push(id,s){
   let k=queue.length,p=(k-1)>>1;
   while(k>0&&queue[p][1]>s){queue[k]=queue[p];k=p;p=(p-1)>>1}queue[k]=[id,s]
  }
  function pop(){
   const v=queue[0],tail=queue.pop();if(queue.length){
    let k=0;
    while(k*2+1<queue.length){
     let c=k*2+1;if(c+1<queue.length&&queue[c+1][1]<queue[c][1])c++;
     if(tail[1]<=queue[c][1])break;
     queue[k]=queue[c];k=c
    }
    queue[k]=tail
   }return v[0]
  }
  const offsets=[1,-1,sideN,-sideN,sideN+1,sideN-1,-sideN+1,-sideN-1];
  push(first,0);
  while(queue.length){
   const k=pop();if(closed[k])continue;
   closed[k]=1;if(k===last)break;
   const u=k%sideN,j=~~(k/sideN),x=u*2-bx+.5,z=j*2-bz+.5;
   for(let i=0;i<8;i++){
    const id=k+offsets[i];if(closed[id])continue;
    const a=id%sideN,b=~~(id/sideN),c=a*2-bx+.5,d=b*2-bz+.5;
    const cost=fee(c,d);if(cost<=36||!can((x+c)*.5,(z+d)*.5))continue;
    if(i>=4&&(!can(c,z)||!can(x,d)))continue;
    const g=score[k]+(i<4?1:1.4142)*(cost>182?1:cost>111?1.22:2.095);
    if(g+.0001>=score[id]||!clearLine([x,z],[c,d]))continue;
    score[id]=g;prev[id]=k;
    push(id,g+1.067*Math.hypot(a-tx,b-tz))
   }
  }
  if(!closed[last])return [];
  const rev=[to];let p=last;
  while(p!==first){rev.push(nodePos(p));p=prev[p]}
  rev.push(nodePos(first));rev.reverse();
  const path=[];let a=from;
  for(let i=0;i<rev.length;){
   let k=i,strict=fee(...a)>171?90:36;
   for(let j=i+1;j<min(i+35,rev.length);j++){
    if(!clearLine(a,rev[j],strict))break;
    k=j
   }
   if(k===i&&i+1<rev.length&&clearLine(a,rev[i+1]))k++;
   a=rev[k];path.push(a);i=k+1
  }
  return path
 }
 let approach='avenue';
 const westArea=([x,z])=>x>=-20&&x<=274&&z>=-29&&z<155;
 function joinRoute(from,p,gate=false,maxOffset=Infinity){
  // When walking manually, keep the arrows on the remaining portion of
  // the route. Returning to the first waypoint would point them backwards.
  let next=1,closest=Infinity,foot=from;
  for(let j=1;j<p.length;j++){
   const [u,v]=p[j-1],dx=p[j][0]-u,dz=p[j][1]-v;
   const t=clamp(((from[0]-u)*dx+(from[1]-v)*dz)/(dx*dx+dz*dz||1));
   const hit=[u+t*dx,v+t*dz],d=between(from,hit);
   if(d<closest+.001){closest=d;next=j;foot=hit}
  }
  // While changing route in the gate square join the next junction
  // directly. Projecting back onto the first few metres retraces the entry.
  if(gate&&closest>4&&next===1&&from[0]>8&&from[1]>-15)next=2;
  if(closest>maxOffset)return [];
  const via=p.slice(next,-1);
  if(closest>4&&next>2&&between(foot,p[next])>1.8)via.unshift(foot);
  return via
 }
 function boardApproach(from){
  const [u,d]=hall.local(...from);
  if(d>13.7||d>=9&&abs(u)>1.5)return [hall.plan(0,13.7),boardTurn];
  // Avoid a tiny backwards leg if the player already reached the corner.
  if((u>=1.5||between(from,boardTurn)<1)&&clearLine(from,named.board.p))return [];
  return [boardTurn]
 }
 function search(from,to,mode=approach){
  const route=[];
  const towardTen=to===named.ten.p&&westArea(from)&&between(from,to)>7;
  const via=towardTen?joinRoute(from,plan.approaches[mode],true):
    to===named.lib.p?joinRoute(from,toLibrary,false,26):
    to===named.study.p&&from[0]<281&&from[0]>214&&from[1]>57&&from[1]<132?
    joinRoute(from,[named.ten.p,...acrossLake,[497.7,117.06],[495.21,84.33],[497.67,52.61],[498.1,34.1],to]):
    to===named.atrium.p&&!atAtrium(...from)?[third.plan(0,6.67),third.plan(0,-2)]:
    to===named.board.p?boardApproach(from):
    to===named.train.p&&from[0]>483&&from[0]<604&&from[1]>-3&&from[1]<66?
      joinRoute(from,[named.atrium.p,third.plan(0,3.31),third.plan(0,39.78),[498,34.1],...plan.railWalk.slice(0,-2),to]):
    to===named.train.p?joinRoute(from,fromLibrary,false,28):[];
  let a=from;
  for(const v of [...via,to]){
   if(between(a,v)<.26)continue;
   const dest=v===to?to:can(...v)?v:safeNear(...v);
   const path=via.length&&clearLine(a,dest)?[dest]:segmentPath(a,dest);
   if(!path.length)return segmentPath(from,to);
   route.push(...path);a=dest
  }
  return route
 }
 const stops=[
  ['west','西门',17,-3.3,.033,.165],
  ['ten','天佑斋 10 栋',235.42,88.28,-.018,.131],
  ['study','三号教学楼',506.6,32.25,-.124,.31],
  ['plane','二三教飞机展区',547.852,77.633,2.422,.08],
  ['x','X 桥',434.1,126.76,-.12,.021],
  ['rainbow','虹桥',417.6,270,-.116,.106],
  ['lib','图书馆',...libraryPorch.plan(-3.54,-15.15),Math.atan2(-cos(libraryPorch.yaw),-sin(libraryPorch.yaw)),.082],
  ['food','三食堂',103.77,148.92,-3.075,.143],
  ['court','北区体育场',209.87,-194.73,-2.532,.112],
  ['southField','南区体育场',136.4,642.8,1.082,.036],
  ['south','南门',744,718,-1.57,.218],
  ['train','机车博物园',...hall.plan(0,26.56),hallIn,.142],
  ['front','综合楼',862.81,-156.69,-1.473,.288],
  ['class8','八号教学楼',554.63,-363.37,-1.711,.194],
  ['north','北区生活区',176,-542,2.675,.1],
  ['east','东门',1361,-43.84,.233,.078],
  ['lab','工程训练中心',1115.68,-136.5,-1.329,.153],
  ['garden','蓝桥',431,398,-.14,.014],
  ['belfry','钟亭',595.74,-613.56,-1.712,.126],
  ['motto','竢实扬华墙',724.4,400.61,1.438,.066],
  ['shore','犀湖西岸',416.5,-209.31,-.006,.077],
  ['gym','体育馆',408.3,-145.95,-3.131,.119],
  ['six','六食堂',643.48,-421.55,-.738,.118],
  ['grove','银杏大道',116,11.97,-.061,.106]
 ].map(([id,n,x,z,yaw,tilt],i)=>({id,n,p:safeNear(x,z),yaw,tilt,i}));
 const named=Object.fromEntries(stops.map(x=>[x.id,x]));
 // The door and the platform are stages of their parent map stops.
 named.atrium={id:'atrium',n:'三教中庭',p:third.plan(0,-11.157),yaw:-.132,tilt:.316};
 named.board={id:'board',n:'展厅月台',p:cab.plan(0,6),yaw:cabIn,tilt:.167};
 // Follow the lakeside road, then the clear stair flight beside the central hedge.
 const acrossLake=[[242.46,96.85],[242.5,111.3],[242.86,139.73],[271.92,139.91],[272,147.2],[307.33,145.75],[381.6,144.4],[430.15,141.57],[448.39,138.05],[455.5,132.12],[462.4,129.15],[470.21,125.36],[476.23,120.33]];
 const lakeRoad=plan.roads.find(r=>r.id===207572445).p;
 const forecourt=[642.22,-143.54],bottomStep=libraryPorch.plan(-4,8);
 const toLibrary=[named.ten.p,[242.5,88.28],...acrossLake,...lakeRoad.slice(11,27),forecourt,bottomStep,named.lib.p];
 const fromLibrary=[named.lib.p,bottomStep,forecourt,[648.83,-96.03],[652.35,-70.71],[655.05,-51.31],[671.85,69.43],...plan.railWalk.slice(7,-2),named.train.p];
 const atAtrium=(x,z)=>{const [u,d]=third.local(x,z);return abs(u)<16.42&&d<1.52&&d> -44};
 const inAtrium=()=>!inside&&atAtrium(player.x,player.z);
 const atLibraryStairs=(x,z)=>{
  const [u,d]=libraryPorch.local(x,z);
  return abs(u)<stairSide&&d<=1.9&&d>=-20
 };
 const nearLibraryDoor=(x,z)=>{
  const [u,d]=libraryPorch.local(x,z);
  return abs(u)<7.1&&d< -14.56&&d>=-19.1
 };
 const feet=()=>[player.x,player.z];
 const rangeTo=s=>between(feet(),s.p);
 const bearing=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]);
 const goldPath=new T.BufferGeometry();
 const arrP=new Float32Array(160*9),arrC=new Float32Array(160*9);
 const pAttr=new T.BufferAttribute(arrP,3),cAttr=new T.BufferAttribute(arrC,3);
 goldPath.setAttribute('position',pAttr);goldPath.setAttribute('color',cAttr);
 const goldMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.877,vertexColors:true,side:T.DoubleSide,depthWrite:false});
 const steps=track(new T.Mesh(goldPath,goldMat),outdoor,0,0,0,0,false);
 steps.frustumCulled=false;steps.renderOrder=3;
 // Park the guided camera far enough back to take in each room. Beyond
 // that point a manual walker should keep seeing the door ahead.
 const carStep=cab.plan(0,3.37),classStep=third.plan(0,-33.42),studyDoor=third.plan(0,-2);
 function atCab(){
  const [u,d]=cab.local(player.x,player.z);
  return abs(u)<1.7&&d>2&&d<7.65&&clearLine(feet(),carStep)
 }
 function traceTrail(){
  if(!trail.length||inside){goldPath.setDrawRange(0,0);return}
  let n=0;
  const firstStep=2.64+((reduced?0:elapsed*.88)%1.97);
  const add=(x,z,t,r)=>{
   const sx=cos(t),sz=sin(t),lux=.673+.265*cos((r-elapsed*2.64)*.986);
   for(const k of [-1,1]){
    for(const [a,b]of [[.25,0],[-.097,.192*k],[-.221,.175*k],[.25,0],[-.221,.175*k],[.136,0]]){
     arrP[n]=x+sx*a-sz*b;arrC[n++]=1;
     arrP[n]=level(x,z)+.225;arrC[n++]=.538+.313*lux;
     arrP[n]=z+sz*a+sx*b;arrC[n++]=.166+.302*lux
    }
   }
  };
  const draw=(points,limit)=>{
   let d=0,at=feet(),skip=firstStep;
   for(const p of points){
   const len=between(at,p),a=bearing(at,p);if(len<.1){at=p;continue}
   while(skip<len&&d+skip<limit&&n+36<=arrP.length){add(at[0]+skip*cos(a),at[1]+skip*sin(a),a,d+skip);skip+=1.97}
   skip-=len;d+=len;at=p;if(d>limit)break
   }
  };
  draw(trail,44);
  goldPath.setDrawRange(0,n/3);pAttr.needsUpdate=cAttr.needsUpdate=true
 }
