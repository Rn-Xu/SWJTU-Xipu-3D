 // Campus street details. These are original set dressings placed on top of
 // the public footprints, not replicas of any private residence or shop.
 const streetSeed=seeded(987061),shrubBeds=[],campGlow=[];
 function contact(x,z,w,d,opacity=.44){
  land.save();land.translate(x,z);land.scale(w,d);
  const g=land.createRadialGradient(0,0,.02,0,0,1);
  g.addColorStop(0,'rgba(16,24,27,'+opacity+')');g.addColorStop(.49,'rgba(24,26,31,'+(opacity*.6)+')');
  g.addColorStop(1,'rgba(18,19,22,0)');land.fillStyle=g;land.fillRect(-1,-1,2,2);land.restore()
 }
 function blockStrip(x,z,w,d){
  for(let p=-w/2;p<=w/2+.01;p+=.59)for(let u=-d/2;u<=d/2+.01;u+=.59)lockAt(x+p,z+u,.701)
 }
 function planter(b,x,z,w,d,pots=false){
  contact(x,z,w*.78+.24,d*.85+.29);
  const side='797876s';
  b.box(x,.174,z,w,.347,d,pots?'99513db':side);
  b.box(x,.364,z,w+.105,.072,d+.105,pots?'c68162s':'c7b99fs');
  b.box(x,.414,z,w-.18,.04,d-.18,'584034');
  const n=Math.ceil(w/.63),m=Math.ceil(d/.63);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const u=x-w/2+(i+.5)*w/n,v=z-d/2+(j+.5)*d/m;
   shrubBeds.push([u,v,.26+.123*streetSeed(),streetSeed()<.12?4:3,.39]);
   if(pots&&i%2===0){
    for(let k=0;k<5;k++){
     const dx=streetSeed()*.42-.21,dz=streetSeed()*.41-.2;
     b.rod([u,.48,v],[u+dx,.923,v+dz],.018,'35573af',3);
     b.rod([u+dx,.86,v+dz],[u+dx,.95,v+dz],.038,k%2?'eaad4ff':'d66350f',5,.062)
    }
   }
  }
  blockStrip(x,z,w,d)
 }
 function hangingSign(b,title,sub,x,y,z,angle,width,accent){
  const pt=siteAt(x,z,angle);
  const c=abs(cos(angle))>.5;
  b.box(x,y,z,c?width:.14,.874,c?.14:width,metal);
  b.box(x,y+.442,z,c?width+.071:.237,.059,c?.237:width+.071,'b99c67m');
  b.box(x,y-.43,z,c?width-.05:.159,.042,c?.159:width-.05,'f9c783e');
  decal(plate(title,sub,accent,'#fff0c9',width/.79,true),width-.056,.796,...pt(0,0,.078).map((v,i)=>i===1?y:v),angle,outdoor,82,false)
 }
 // A covered pedestrian lane, Jinghua Rd -> south living area.
 {
  const row=new Batch(),shop='19443em',birch='ba8351w',paper='f1e0b5s',brown='714334w';
  row.box(53.59,3.655,114.39,21.09,.28,8.28,'28423dm');
  for(let j=0;j<56;j++)row.box(43.106+j*.381,3.488,114.39,.087,.09,8.22,birch);
  for(const x of [43.38,48.48,53.58,58.68,63.78]){
   row.box(x,3.409,114.4,.182,.224,8.406,shop);
   for(const z of [110.98,117.932]){
    row.box(x,1.802,z,.205,3.6,.227,shop);
    row.box(x,.374,z,.326,.744,.367,'7d8079s');
    row.box(x,2.907,z,.29,.346,.32,'ffdb95e');
    for(const s of [-1,1])row.rod([x,2.56,z],[x+.88*s,3.38,z],.047,brown,5);
    lockAt(x,z,.67)
   }
   for(const z of [112.23,116.59]){
    row.box(x,3.299,z,.618,.067,.729,'282e30m');
    row.box(x,3.248,z,.521,.036,.62,'ffdb92e');campGlow.push([x,3.16,z,1.93,.75])
   }
  }
  hangingSign(row,'三服　·　第三食堂','S O U T H    C A M P U S    /    0 3',42.824,3.384,114.43,east,6.982,'#173e37');
  hangingSign(row,'菁华路　·　西门　↑','J I N G H U A   R D .     /     W E S T   G A T E',64.174,3.384,114.43,-east,6.982,'#173e37');
  hangingSign(row,'天佑斋　10 — 14 栋　↑','T I A N Y O U   R E S I D E N C E',62.513,2.953,114.46,east,5.45,'#254961');
  for(const [s,z] of [[-1,110.414],[1,118.302]]){
   row.box(53.23,.442,z,19.981,.883,.522,'774a33w');
   for(let j=0;j<4;j++){
    const x=45.95+j*5.10;
    row.box(x,1.824,z,4.857,2.024,.422,shop);
    row.box(x,1.838,z-.238*s,4.644,1.806,.121,s<0?'5d4031':'815943');
    row.box(x,2.912,z-.103*s,4.807,.417,.493,shop);
    row.box(x,2.692,z-.269*s,4.519,.063,.251,'ffdaa0e');
    row.box(x,.932,z-.269*s,4.862,.118,.613,'c88756w');
    const titles=s>0?['面食','家常小炒','米饭','热饮']:['校园生活','文具','书刊','打印'];
    decal(plate(titles[j],'',null,'#fff3cd',5,true),1.61,.327,x,2.91,z-.37*s,s>0?PI:0,outdoor,42);
    // Different counters on each side. Keep the mapped walking strip clear.
    if(s<0){
     for(let k=0;k<3;k++){
      row.box(x,1.142+k*.41,z+.321,4.151,.047,.333,'7c5436w');
      let d=x-1.98;
      while(d<x+1.85){
       const w=.1+streetSeed()*.121,h=.199+streetSeed()*.142;
       row.box(d,1.165+k*.41+h*.5,z+.312,w,h,.198,['ac4741','cc934f','aa9971','497579','bfcecc','647158'][~~(streetSeed()*6)]);
       row.box(d,1.237+k*.41,z+.415,w*.931,.039,.015,'efe7cc');d+=w+.017
      }
     }
    }else{
     for(let k=0;k<4;k++){
      const t=x-1.52+k*.96;
      row.box(t,1.246,z-.382,.731,.122,.47,'aaafb0m');
      row.box(t,1.318,z-.382,.68,.066,.406,['aa5f2e','77763a','b67742','e5d8bf'][k]);
      row.box(t,2.093,z-.319,.834,.674,.046,k%2?'f8cf91':'e8d7b3');
      for(let i=0;i<4;i++)row.box(t,2.293-i*.114,z-.354,.486+streetSeed()*.21,.042,.032,'8d4b32')
     }
    }
   }
  }
  for(const [x,z] of [[40.41,111.18],[40.41,117.34],[66.536,111.21],[65.52,117.291]])planter(row,x,z,2.264,1.095,true);
  for(let k=0;k<2;k++){
   const z=k?117.19:111.817,x=38.057;
   row.box(x,1.033,z,.082,1.98,1.273,shop);
   row.box(x,.025,z,.811,.051,1.616,metal);
   const [panel,c]=cc(248,376);
   c.fillStyle=k?'#783733':'#174842';c.fillRect(0,0,248,376);c.lineWidth=2;c.strokeStyle='#f2d59f';c.strokeRect(10,10,228,356);
   c.textAlign='center';c.fillStyle='#ffe5b4';c.font='bold 40px '+song;c.fillText(k?'粟 园':'三 服',124,69);
   c.font='17px Georgia';c.fillText(k?'C A N T E E N   3':'S E R V I C E   3',124,98);
   c.font='24px '+song;
   for(const [j,t] of (k?['今日供应','红烧牛肉面','麻婆豆腐','番茄炒蛋','银耳汤']:['生活服务','日用百货','书刊文具','图文打印','热饮']).entries()){
    c.fillText(t,124,146+j*42);c.fillRect(49,155+j*42,150,1)
   }
   decal(panel,1.208,1.846,x-.058,1.046,z,east,outdoor,39,false);lockAt(x,z,.842)
  }
  row.build('菁华路 · 三食堂连廊',outdoor,136)
 }

 // Gate and avenue. Separate strips of granite, ramps at junctions and
 // shallow grates follow the actual sides of the two carriageways.
 {
  const b=new Batch(),kerb='b3ad9fs';
  // A low planted traffic island leaves the lettering visible across
  // the road. Its two axes also define the collision mask in ground.js.
  const island=(i,h,r=1)=>[-16.5+5.7*r*cos(i*TAU/56),h,3.62*r*sin(i*TAU/56)];
  for(let i=0;i<56;i++){
   const strip=(y,r,h,s,c)=>b.poly([island(i,y,r),island(i+1,y,r),island(i+1,h,s),island(i,h,s)],c);
   strip(.003,1,.215,1,i%2?'aca99es':'bdb6a7s');
   strip(.215,1,.215,.941,'d6cbb4s');
   b.poly([island(i,.208,.941),island(i+1,.208,.941),[-16.5,.208,0]],'465b34f')
  }
  const bedSeed=seeded(701);
  for(let j=0;j<118;j++){
   const [x,y,z]=island(j*21.391,.127,.875*Math.sqrt((j+.5)/118));
   shrubBeds.push([x,z,.33+bedSeed()*.118,j>81?4:3,y])
  }
  contact(-16.5,0,6.84,4.59);
  for(const s of [-1,1]){
   const white='e1ddces';
   for(let j=0;j<13;j++)b.box(-38.34+j*1.14,.031,s*18,.596,.019,4.57,white);
   for(let j=0;j<6;j++)b.box(-16.45,.033,s*(5.65+j*1.122),3.59,.023,.566,white);
   for(const x of [-38.77,-24.23]){
    b.box(x,.025,s*51.43,.142,.021,60.97,white);
    b.box(x,.029,s*7.07,.14,.023,14.02,white)
   }
   for(let j=0;j<7;j++){
    b.box(-31.5+s*3.63,.027,s*(24+j*8),.127,.021,4.28,white);
    b.box(-31.5-s*3.63,.027,s*(24+j*8),.127,.021,4.28,white)
   }
   b.box(-31.5+s*.114,.033,0,.103,.018,25.51,'e3bb63m');
   b.box(-5.57,.028,s*11.917,27.69,.017,.124,white);
   b.box(-4.03,.028,s*6.08,18.78,.017,.145,white);
   const z=8.81*s;
   b.box(-10.48,.039,z,2.62,.018,.274,white);
   b.poly([[-10.48+s*2.386,.048,z],[-10.48+s*1.169,.048,z-.593],[-10.48+s*1.169,.048,z+.593]],white);
   for(const q of [16.2,19.5,22.8])campGlow.push([-5.62,3.017,s*q,1.32,.61]);
   contact(-3.5,19.5*s,5.51,8.52,.529)
  }
  for(let sign of [-1,1]){
   for(let x=83;x<386;x+=1.85){
    if([110,212,308,341].some(z=>abs(x-z)<5.11))continue;
    const toneC=tone(kerb,.842+.19*streetSeed());
    b.box(x,.066,sign*2.867,1.837,.136,.256,toneC);
    b.box(x,.054,sign*11.209,1.83,.111,.219,toneC);
    if(x<241&&x%43<2){
     b.box(x,.011,sign*10.75,.757,.019,.421,'252d32m');
     for(let j=0;j<10;j++)b.box(x-.35+j*.079,.023,sign*10.75,.038,.009,.413,'67706fm')
    }
   }
   for(let x=83;x<377;x+=9.4){
    if([110,212,308,341].some(z=>abs(x-z)<8))continue;
    for(const s of [-1,1]){
     const z=sign*(1.86+.379*streetSeed())*s;
     if(sign===1)shrubBeds.push([x,z,.294+.19*streetSeed(),3,.095])
    }
   }
   for(let j=0;j<12;j++){
    const x=50.613+j*1.77,z=sign*17.155-2.03;
    b.rod([x,0,z],[x,.758,z],.08,'404648m',7,.072);
    for(let m=0;m<2;m++)b.rod([x,.48+.126*m,z],[x,.56+.126*m,z],.084,m?'ffc94de':'ddd6c2m',7);
    contact(x,z,.45,.513);
    lockAt(x,z,.476)
   }
   for(let j=0;j<6;j++){
    const x=58.5+j*2.161,z=21.36*sign-2.03;
    b.box(x,.118,z,2.14,.236,.293,kerb)
   }
   for(const x of [65,86,152,206]){
    const z=sign*(5.31+.872*streetSeed());
    b.rod([x,.013,z],[x,.024,z],.388,'3b454cm',24);
    b.rod([x,.026,z],[x,.028,z],.31,'55565am',24);
    for(let j=-3;j<=3;j++)b.box(x+j*.073,.035,z,.023,.01,.423-.031*abs(j),'30373cm')
   }
   // Ground-level details at the main entrance to the two halls.
   planter(b,44.89,-2.03+sign*21.99,9.18,2.743);
   planter(b,61.943,-2.03+sign*24.822,6.41,1.742,true);
  }
  for(let x=87;x<126;x+=.62){
   if(abs(x-110.3)<4.4)continue;
   b.box(x,.018,12.93,.61,.028,.374,'b99c5fs');
   for(let k=0;k<3;k++)b.box(x,.044,12.814+k*.112,.51,.032,.048,'d5ad65s')
  }
  // Visible granite and signal markings at the Jinghua intersection.
  for(const x of [-1,1])for(let k=0;k<6;k++){
   b.box(18+x*(.63+1.29*k),.042,28,.639,.017,4.87,'d9d6cas')
  }
  b.build('西门 · 路缘与入口',outdoor,435)
 }
 {
  const b=new Batch();
  for(const [x,z,turn,label,sub] of [
   [71.77,14.203,east,'扬 华 大 道','Y A N G H U A   A V E .'],
   [25.08,37.61,PI,'菁 华 路','J I N G H U A   R D .'],
   [383.6,136.56,east,'秋 华 路','Q I U H U A   R D .']
  ]){
   b.rod([x,0,z],[x,3.704,z],.071,'436068m',7);
   b.rod([x,0,z],[x,.373,z],.14,'555e62m',7);
   const pt=siteAt(x,z,turn);
   for(const s of [-1,1]){
    const [a,_,d]=pt(0,0,s*.112);
    decal(plate(label,sub,'#145363','#f5f5d9',4.34),3.141,.749,a,3.262,d,turn+(s<0?PI:0),outdoor,81,false)
   }
   lockAt(x,z,.783)
  }
  for(const [n,x,z,yaw] of [
   ['13',130.18,48.86,PI],['14',201.233,49.28,PI],
   ['11',183.77,93.4,east],['12',174.543,116.58,-east],
   ['10',254.586,47.925,PI],['10',255.24,128.079,0]
  ]){
   const [wx,_,wz]=siteAt(x,z,yaw)(0,0,.241);
   b.box(x,3.411,z,yaw===PI||yaw===0?4.012:.46,.936,yaw===PI||yaw===0?.46:4.012,'35484bm');
   const title=plate('天佑斋　'+n+' 栋','T I A N Y O U   '+n,'#194952','#f6e5c3',4.591,true);
   decal(title,3.934,.862,wx,3.411,wz,yaw,outdoor,78,false)
  }
  // Freestanding wayfinding at the two interfaces of the courtyard.
  for(const [x,z,angle,top,sub] of [[93.27,42.46,PI,'天 佑 斋','10  /  11  /  12  /  13  /  14'],
          [186.32,132.19,0,'天 佑 斋','10  /  11  /  12  /  13  /  14'],[239.14,52.52,PI,'十 栋　↑','T I A N Y O U    1 0']]){
   b.box(x,.18,z,2.715,.36,.778,'91857as');
   b.box(x,1.018,z,2.493,1.427,.37,'174150m');
   b.box(x,1.79,z,2.54,.13,.42,'bc9963m');
   b.box(x,.427,z,2.48,.037,.41,'ffdb97e');
   decal(plate(top,sub,'#16414b','#f8dfa9',2.71,true),2.342,.865,x,1.136,z+.201*cos(angle),angle,outdoor,61,false);
   contact(x,z,2,.82);blockStrip(x,z,2.77,.86)
  }
  b.build('校内路牌与园区号牌',outdoor,315)
 }
 // Parked scooters share wheel and body geometry. Orient the long axis
 // along each bay so the two tyre contacts also bound its collision.
 const scooterPaint=['d7ddd4m','324655m','91bfbbm','d8a19bm','d5c3a2m'],scooterRows=scooterPaint.map(()=>[]);
 function parkScooter(x,z,yaw,i,size=1){
  scooterRows[i%scooterPaint.length].push([x,z,yaw,0,size]);
  for(const t of [-.52,0,.52])lockAt(x+cos(yaw)*t,z-sin(yaw)*t,.72);
  contact(x,z,.98,.63,.76)
 }
 function buildScooters(){
  for(const [index,row]of scooterRows.entries()){
   const b=new Batch(),body=scooterPaint[index],tyre='1e2329',seat=index===4?'714b3ew':'282932',rim='9ca8aam';
   for(const x of [-.537,.537]){
    b.rod([x,.236,-.067],[x,.236,.067],.236,tyre,18);
    for(const s of [-1,1]){
     const z=.07*s;
     b.rod([x,.236,z],[x,.236,z+s*.012],.164,'48515am',14);
     b.rod([x,.236,z+s*.013],[x,.236,z+s*.019],.085,rim,9);
     for(let i=0;i<5;i++)b.rod([x,.236,z+s*.014],[x+.15*sin(i*TAU/5),.236+.15*cos(i*TAU/5),z+s*.014],.015,rim,4);
     b.rod([x,.236,.089*s],[x-.071,.507,.089*s],.028,metal,5)
    }
   }
   // Profile rings soften the seat, rear fairing and curved front apron.
   function bodywork(rows,color){
    let last;
    for(const [x,y,w,l] of rows){
     const ring=Array.from({length:12},(_,i)=>[x+l*cos(i*TAU/12),y,w*sin(i*TAU/12)]);
     if(last)for(let j=0;j<12;j++){
      const k=(j+1)%12;b.poly([ring[j],ring[k],last[k],last[j]],color)
     }
     else b.poly(ring,color);
     last=ring
    }
    b.poly(last,color)
   }
   bodywork([[-.387,.268,.114,.216],[-.369,.458,.214,.36],[-.356,.616,.217,.352],[-.331,.671,.172,.296]],body);
   bodywork([[-.345,.651,.176,.342],[-.333,.726,.203,.363],[-.329,.778,.156,.331]],seat);
   bodywork([[.254,.216,.147,.093],[.38,.509,.216,.104],[.431,.735,.182,.084],[.397,.898,.117,.067]],body);
   b.box(.008,.212,0,.811,.121,.325,body);
   b.box(.054,.286,0,.57,.03,.339,tyre);
   b.box(-.707,.534,0,.041,.067,.206,'aa322cm');
   b.rod([.409,.805,0],[.328,1.022,0],.036,metal,7);
   b.rod([.318,1.016,-.315],[.318,1.016,.315],.024,tyre,6);
   for(const s of [-1,1]){
    b.rod([.319,1.018,s*.188],[.293,1.191,s*.266],.011,rim,4);
    b.rod([.273,1.184,s*.266],[.308,1.184,s*.266],.054,tyre,8);
    b.rod([.281,1.013,s*.34],[.317,1.016,s*.201],.034,tyre,6)
   }
   if(index%2===0){
    b.rod([.375,.942,0],[.496,.942,0],.092,body,10,.078);
    b.rod([.497,.942,0],[.51,.942,0],.064,'d5d8cbm',10)
   }else{
    b.box(.622,.632,0,.241,.035,.329,tyre);
    for(const s of [-1,1]){
     for(let j=0;j<4;j++){
      b.box(.627,.659+j*.046,.166*s,.275,.012,.012,tyre);
      b.box(.627+s*.134,.659+j*.046,0,.012,.012,.334,tyre)
     }
     for(const t of [-1,1])b.box(.627+s*.135,.729,t*.164,.019,.202,.019,tyre)
    }
   }
   grouped('电动车',row,39,26,b.geometry())
  }
 }
 {
  const b=new Batch(),r=seeded(10204),enamel='e1e1dcs',steel='a3aeb4m';
  const drain=(x,z)=>{
   b.box(x,.017,z,.361,.032,.806,'242f36m');
   for(let j=-5;j<=5;j++)b.box(x,.036,z+j*.067,.342,.013,.032,'667078m')
  };
  for(const s of [-1,1]){
   for(const [cx,d,w,l] of [[245.68,20.55,2.37,31.68],[239.01,17.48,2.08,25.45]]){
    const z=88+d*s;
    for(const side of [-1,1]){
     b.box(cx+side*w*.5,.016,z,.084,.018,l,enamel);
     b.box(cx,.016,z+side*l*.5,w,.018,.089,enamel)
    }
    for(let j=1;j<l/5;j++)b.box(cx,.016,z+s*(j*5-l*.5),w,.017,.062,enamel)
   }
   for(let j=0;j<29;j++){
    const z=88+s*(5.167+1.04*j+(.5-r())*.172);
    if(j===7||j===18||j===25||s<0&&j===11)continue;
    parkScooter(245.6+(r()-.5)*.28,z,PI+(r()-.5)*.632,~~(r()*5),.866+.184*r())
   }
   for(let j=0;j<(s<0?8:4);j++)parkScooter(239.03,88+s*(5.37+1.095*j),.11+r()*.396,j%3,.93);
   for(let j=0;j<5;j++)drain(244.33,88+s*(4.18+j*7.246));
   const z=88+s*36.78;
   for(const side of [-1,1]){
    const x=242.46+side*3.238;
    b.box(x,1.163,z,.39,2.326,.392,'413e3bm');lockAt(x,z,.79);
    b.box(x,2.35,z,.466,.112,.449,'a09887s');
    for(let i=0;i<10;i++){
     const u=x-side*(.23+.123*i);
     b.box(u,1.043,z,.036,1.804-.036*i,.041,'383f45m')
    }
    for(const y of [.246,1.49,1.768])b.box(x-.8*side,y,z,1.27,.059,.076,'383f45m');
    blockStrip(x-.8*side,z,1.32,.18)
   }
  }
  // Open stainless clothes horses stand on the north side of the court.
  const fabric=['b8b8b4','8899aa','424d62','e4dacb','9e8b99','577488'];
  for(let i=0;i<5;i++){
   const x=230.76+i*1.445,z=80.49+.18*(i%2);
   for(const s of [-1,1]){
    for(const t of [-1,1])b.rod([x+t*.52,0,z+s*2.19],[x-t*.22,1.637,z+s*2.19],.024,steel,6);
    b.rod([x+s*.223,1.632,z-2.45],[x+s*.223,1.632,z+2.45],.026,steel,6);
    b.rod([x-.23,1.63,z+s*2.19],[x+.23,1.63,z+s*2.19],.019,steel,5);
    b.rod([x+s*.343,.398,z-2.19],[x+s*.343,.398,z+2.19],.018,steel,5);
    for(const t of [-1,1])b.rod([x+t*.52,.006,z+s*2.19],[x+t*.486,.081,z+s*2.19],.033,'363638m',5,.028)
   }
   b.rod([x,1.628,z-2.332],[x,1.628,z+2.332],.022,steel,6);
   for(let j=0;j<6;j++){
    if(r()<.19)continue;
    const hue=fabric[~~(r()*fabric.length)],end=.44+r()*.464,t=(i+j)%2?1:-1;
    const q=(a,h)=>[x+t*(.216+.026*sin(a*2.42)+.054*h),mix(1.65,end+.028*sin(a),h),z-2.107+.711*j+.069*a];
    const checkered=(i*2+j)%5===2;
    for(let m=0;m<8;m++){
     const n=checkered?12:1;
     for(let k=0;k<n;k++){
      const col=checkered?['e6e1d9','a1a3bd','767ca2'][m%2+k%2]:hue;
      b.poly([q(m,k/n),q(m+1,k/n),q(m+1,(k+1)/n),q(m,(k+1)/n)],col)
     }
     if(!checkered&&j%3===0)for(const h of [.69,.77])b.poly([q(m,h),q(m+1,h),q(m+1,h+.043),q(m,h+.043)].map(([a,y,c])=>[a+.008*t,y,c]),'e9e2dd')
    }
    for(const a of [1,7])b.box(...q(a,0),.074,.082,.027,'c4b291w')
   }
   contact(x,z,.96,3.25,.45);blockStrip(x,z,.849,4.62)
  }
  for(const [x,z] of [[236.42,94.61],[235.17,104.07],[229.14,75.53]]){
   b.rod([x,0,z],[x,3.611,z],.079,'acb2b2m',10,.058);
   b.rod([x,3.608,z],[x,3.673,z],.332,'ffe3a9e',19,.41);
   b.rod([x,3.673,z],[x,3.838,z],.451,steel,19,.166);
   campGlow.push([x,3.542,z,1.654,.661]);lockAt(x,z,.784)
  }
  planter(b,234.16,92.657,3.66,.741,true);
  planter(b,226.986,98.91,.979,8.57,true);
  contact(241.2,91,.871,.63,.74);
  contact(246.1,88,3.58,6.32,.56);
  b.build('十栋 · 车位、晾衣架和院灯',outdoor,94)
 }
 // The west bank is derived directly from the water polygon. Keep the
 // promenade open and place the low wall on the water side of the path.
 {
  const ring=plan.water[0][0],b=new Batch();
  for(let j=0;j<ring.length;j++){
   const a=ring[j],d=ring[(j+1)%ring.length];
   if(a[0]>445||d[0]>445||a[1]>-153||a[1]<-314||d[1]>-153||d[1]<-314)continue;
   const len=between(a,d),count=Math.ceil(len/2.43),w=len/count;
   const pt=(t,h,m=0)=>[a[0]+(d[0]-a[0])*t/len+m,h,a[1]+(d[1]-a[1])*t/len];
   const slab=(t,size,y,depth,height,c)=>{
    const A=pt(t,y,-depth),B=pt(t+size,y,-depth),C=pt(t+size,y,.21),D=pt(t,y,.21);
    b.poly([A,B,C,D],c);
    for(const [i,k]of [[A,B],[D,C],[A,D],[B,C]])b.poly([i,k,[k[0],y-height,k[2]],[i[0],y-height,i[2]]],c)
   };
   for(let i=0;i<count;i++){
    const t=i*w;slab(t,w,.301,.401,.34,'797774s');
    slab(t+.013,w-.026,.366,.46,.112,tone('c4b9a7s',.924+.122*streetSeed()));
    const v=pt(t,.631,-.082);
    b.box(...v,.163,.568,.161,'58616am');
    b.box(v[0],.932,v[2],.178,.056,.176,'b7a68dm');
    b.box(v[0],.466,v[2],.202,.21,.204,'82786ds');
    for(const h of [.571,.872])b.rod(pt(t,h,-.081),pt(t+w,h,-.081),h>.8?.039:.024,h>.8?'976345w':'6c7376m',6)
   }
   for(let i=0;i<=len;i+=.311){
    const [x,y,z]=pt(i,0,-.137);lockAt(x,z,.549)
   }
   for(let i=0;i<4;i++){
    const t=streetSeed()*len;
    if(Math.abs(pt(t,0)[2]+209)<9)continue;
    for(let k=0;k<14;k++){
     const [x,_,z]=pt(t+1.082*streetSeed(),0,.621+.728*streetSeed()),h=.413+streetSeed()*.82;
     b.poly([[x,.016,z-.044],[x+.17,h,z+.082],[x,.042,z+.044]],k%3?'6a743cf':'a69555f');
     if(k%4===0)b.rod([x,.08,z],[x+.089,h+.22,z+.07],.017,'b58a40w',3)
    }
   }
  }
  // Short stone turnout where the view opens onto the curved library.
  pathStroke(land,[[412.2,-226.3],[417.026,-210.9],[421.2,-195.41]],7.19,'#b4a794');
  b.build('犀湖 · 临水栏杆与芦苇',outdoor,230)
 }
 // Jinghua Road. Keep intersections, service entrances and the give-way
 // area at the west gate open. The boundary turns with the school parcel.
 {
  const b=new Batch();
  for(const sign of [-1,1]){
   const x=17.94+sign*4.21;
   for(let p=29.65;p<209;p+=1.49){
    if([35,45.5,115.95,139,162].some(z=>abs(p-z)<4.8))continue;
    b.box(x,.074,p,.224,.147,1.48,tone('bbb6a9s',.877+.169*streetSeed()));
    b.box(x-sign*.486,.017,p,.087,.017,1.5,'cad0c1s');
    if(p%30<1.5){
     b.box(x-sign*.262,.011,p,.223,.018,.89,'272e36m');
     for(let k=-5;k<=5;k++)b.box(x-sign*.262,.026,p+.077*k,.186,.018,.028,'5d6869m')
    }
   }
  }
  for(const z of [106.8,123.13])for(let i=0;i<8;i++)b.box(14.22+1.06*i,.026,z,.57,.016,2.67,'e0dfc8s');
  for(const z of [53.7,79,99,126.5,149.5]){
   const x=10.17;
   b.rod([x,.06,z],[x,4.081,z],.072,metal,7,.062);
   b.box(x,4.036,z,.62,.203,.664,'254248m');
   b.box(x,3.917,z,.483,.078,.473,'ffcf7de');
   b.box(x,3.65,z,.86,.072,.115,brass);lockAt(x,z,.667);
   for(let sign of [-1,1]){
    b.box(x+sign*.278,2.694,z,.447,1.826,.062,sign===1?'874337':'184554');
    for(let j=0;j<4;j++)b.box(x+sign*.278,2.383+j*.187,z-.045,.259,.066,.016,'dec595m')
   }
   campGlow.push([x,3.81,z,2.495,.874]);contact(x,z,.892,.847,.61);
   const glow=land.createRadialGradient(x,z,0,x,z,5.2);glow.addColorStop(0,'#ffb54c46');glow.addColorStop(1,'#ffcf9400');
   land.fillStyle=glow;land.fillRect(x-5.23,z-5.23,10.46,10.46)
  }
  for(let i=1;i<plan.edge.length;i++){
   const a=plan.edge[i-1],d=plan.edge[i];
   if(a[0]>6||d[0]>6||a[1]*d[1]<=0||min(abs(a[1]),abs(d[1]))<36||max(abs(a[1]),abs(d[1]))>309)continue;
   const len=between(a,d),count=Math.ceil(len/4.36);
   const pt=(t,h)=>[mix(a[0],d[0],t/count),h,mix(a[1],d[1],t/count)];
   for(let j=0;j<count;j++){
    b.box(...pt(j,1.081),.464,2.16,.497,'8c5340b');
    b.box(...pt(j,2.181),.558,.174,.58,'d5be9ds');
    b.box(...pt(j,.311),.552,.625,.586,'827873s');
    b.poly([pt(j,0),pt(j,.519),pt(j+1,.519),pt(j+1,0)],'797672s');
    for(const y of [.512,1.669,1.91])b.rod(pt(j,y),pt(j+1,y),y<1?.094:.041,y<1?'bdada1s':metal,4);
    for(let k=1;k<12;k++){
     const t=j+k/12;
     const dh=.024*count/len;
     b.poly([pt(t-dh,.544),pt(t+dh,.544),pt(t+dh,1.926),pt(t-dh,1.926)],'35404am')
    }
   }
  }
  for(let z=37;z<=163;z+=.92){
   const x=3.46+.67*sin(z*.151);
   shrubBeds.push([x,z,.57+.26*streetSeed(),streetSeed()<.11?4:3,.018])
  }
  b.build('菁华路 · 路缘与校界',outdoor,211)
 }
 function residentialPassages(){
  // Paint the walking links on the same canvas as the carriageways.
  // The centre of each crossing follows the footway into the next court.
  for(const [x,z,yaw,width] of [
   [110.3,7.2,0,8.1],[97.7,45.5,0,5.5],[243.1,46,0,5.5],
   [91.2,115.6,PI/2,5.5],[182.8,139.4,0,5.5],[95.95,410.91,PI/2,5.5],
   [102.5,-452,PI/2,5.5],[102.8,-543,PI/2,5.5],[103.15,-643.35,PI/2,5.5],
   [103.5,-750,PI/2,5.5],[167.93,-442.28,0,8.1]
  ]){
   land.save();land.translate(x,z);land.rotate(yaw);
   const n=width>7?8:5;
   land.fillStyle='#dedbcc';
   for(let i=0;i<n;i++)land.fillRect(-1.54,(i-(n-1)/2)*.96-.24,3.08,.48);
   for(const s of [-1,1]){
    land.fillStyle='#c39f5d';land.fillRect(-1.26,s*(width/2+.76)-.27,2.52,.54);
    land.fillStyle='#373c40';land.fillRect(1.94*s-.46,s*(width/2-.35)-.24,.92,.48)
   }
   land.restore()
  }
  // Cantilever the eaves off the facade to keep all three walkways open.
  const north=new Batch(),south=new Batch();
  for(const [b,x,z,yaw,depth,w,h,label,sub] of [
   [north,91.56,-643.53,-east,3.46,6.62,3.92,'北 区 商 业 街','N O R T H    A R C A D E'],
   [north,41.45,-644,east,2.79,6.62,3.92,'北 区 商 业 街','N O R T H    A R C A D E'],
   [south,153.41,312.63,PI,1.61,4.83,3.19,'天 佑 斋　3 栋','T I A N Y O U    0 3']
  ]){
   const pt=siteAt(x,z,yaw),side=abs(sin(yaw))>.5;
   const beam=(u,y,d,a,t,l,c)=>b.box(...pt(u,y,d),side?l:a,t,side?a:l,c);
   beam(0,h,depth/2-.13,w,.17,depth+.26,metal);
   beam(0,h+.105,depth/2,w+.075,.058,depth+.13,'ad9c82m');
   for(const s of [-1,1]){
    beam(s*w*.34,h-.11,depth*.68,.82,.063,.16,lit);
    b.rod(pt(s*w*.38,h+1.18,-.1),pt(s*w*.38,h+.12,depth*.88),.042,metal,5)
   }
   const [a,_,d]=pt(0,0,depth);
   hangingSign(b,label,sub,a,h+.34,d,yaw,w-.18,b===north?'#254b43':'#194952');
   campGlow.push([...pt(0,h-.16,depth*.71),2.6,.71]);
   contact(a,d,side?2:w*.64,side?w*.64:2,.28)
  }
  north.build('北区商业街 · 东西通道',outdoor,105);
  south.build('天佑斋三栋 · 院落入口',outdoor,91)
 }
 residentialPassages();
 // Distant urban context only. The silhouettes sit outside the walkable
 // campus and are not registered as surveyed buildings or map destinations.
 {
  const urban=seeded(91733);
  function skyline(x,z,dx,dz,n,turn){
   const b=new Batch();
   for(let i=0;i<n;i++){
    const x0=x+i*dx+urban()*21,z0=z+i*dz+urban()*32;
    const width=21+urban()*17,depth=16+urban()*8,floors=13+~~(urban()*15),h=floors*3.05+1.81;
    const pt=siteAt(x0,z0,turn);
    const c=tone(i%4===0?'b6aaaa':'e0dacf',.71+.28*urban());
    const slab=(mx,my,mz,w,t,d,col)=>{
     b.box(...pt(mx,my,mz),turn===0||turn===PI?w:d,t,turn===0||turn===PI?d:w,col)
    };
    slab(0,h*.5-2,0,width,h+4,depth,c);
    slab(width*.11,h+1.44,-.93,width*.363,2.956,depth*.817,'928f8d');
    slab(0,h-.22,0,width+1.052,.566,depth+.994,'a9a4a0');
    const bays=~~(width/5.59),step=width/bays;
    const pane=(a,y,w,k,o,t)=>b.poly([pt(a,y,o),pt(a+w,y,o),pt(a+w,y+k,o),pt(a,y+k,o),],t);
    for(let j=0;j<bays;j++){
     const t=-width*.5+step*j+.726;
     pane(t,1.6,step-1.35,h-2,depth*.5+.214,j%3===0?'475254':'515565');
     for(let k=0;k<3;k++)pane(t+.23,4.068+~~(urban()*(floors-2))*3.05,step*.55,1.751,depth*.5+.297,'ebae63e')
    }
    for(let floor=0;floor<floors;floor++)pane(-width*.5,floor*3.05+.18,width,.79,depth*.5+.325,c)
   }
   b.build('校外远景',outdoor,892,worldMat,false)
  }
  skyline(-188,-751,0,58,13,PI/2);skyline(-257,17,0,62,14,PI/2);
  skyline(53,-953,58,0,14,0);skyline(937,-616,59,12,8,0);
  skyline(24,932,54,0,17,PI);skyline(1218,487,0,-56,7,-PI/2);
  skyline(1503,-315,0,53,9,-PI/2)
 }
