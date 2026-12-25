 const [clockFace,ck]=cc(384,384);
 function clockHand(t,length,w){
  ck.save();ck.translate(192,192);ck.rotate(t);ck.strokeStyle='#391f1b';ck.lineWidth=w;ck.lineCap='round';ck.beginPath();ck.moveTo(0,18);ck.lineTo(0,-length);ck.stroke();ck.restore()
 }
 circle(ck,'#ffdfa3',192,192,190);
 for(let j=0;j<60;j++){
  ck.save();ck.translate(192,192);ck.rotate(j*TAU/60);ck.fillStyle='#4d3123';
  ck.fillRect(j%5?-1.55:-4,-183,j%5?3.1:8,j%5?10:25);
  if(!(j%5)){ck.font='bold 30px Georgia';ck.textAlign='center';ck.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j/5],0,-122)}
  ck.restore()
 }
 clockHand(-PI*.333,81,12);clockHand(PI*.33,117,8);circle(ck,'#a66832',192,192,13);
 // Ground floor classroom. All desks reuse one Blender mesh.
 const classB=new Batch();
 room.background=new T.Color(0x8296aa);
 for(const s of [-1,1]){
  classB.box(5.44*s,1.98,0,.24,4.18,11.59,'e3d4b8s');
  classB.box(0,1.98,5.72*s,10.91,4.18,.17,'e4dac7s');
  classB.box(5.29*s,.57,0,.07,1.14,11.5,'6a887es');
  classB.box(0,.57,5.579*s,10.7,1.14,.129,'6c8980s');
  classB.box(5.185*s,1.15,0,.11,.082,11.5,'896243w');
  classB.box(0,1.15,5.51*s,10.66,.092,.115,'906044w');
  for(const z of [-3.42,.022,3.43]){
   classB.box(s*2.139,3.577,z,1.93,.17,.39,'777875m');
   classB.box(s*2.139,3.486,z,1.75,.061,.32,'fff5c9e');
   for(const d of [-1,1])classB.rod([s*2.139+d*.71,3.612,z],[s*2.139+d*.71,4,z],.017,metal)
  }
 }
 classB.box(0,4,0,10.72,.164,11.58,'ede6d9s');
 for(let i=0;i<12;i++)for(let j=0;j<13;j++)classB.box((i-5.5)*.893,-.061,(j-6)*.883,.888,.127,.878,pickA(['b6b5aas','b1a895s','bbb1a0s']));
 classB.box(0,1.964,-5.438,7.75,2.043,.177,'695544w');
 classB.box(0,.105,-4.63,8.66,.21,1.79,'a97e56w');
 classB.box(0,.946,-5.241,7.67,.112,.221,'b7a589m');
 for(let j=0;j<6;j++)classB.box(.66+j*.22,1.031,-5.17,.162,.064,.041,j%2?'f1d399':'eee7d9');
 classB.box(.34,.741,-3.972,1.73,1.115,.662,'885639w');
 classB.box(.34,1.314,-3.972,1.858,.117,.787,'b0834ew');
 classB.box(4.436,1.312,5.413,1.52,2.66,.12,'77402cw');
 classB.box(4.436,1.803,5.337,1.081,.992,.05,'7b9999g');
 classB.box(4.918,1.13,5.223,.167,.071,.148,brass);
 classB.box(3.686,1.328,5.301,.081,2.71,.106,black);
 const [chalkboard,board]=cc(1536,404);
 board.fillStyle='#1a4138';board.fillRect(0,0,1536,404);
 for(let i=0;i<27000;i++){board.fillStyle=i%2?'#e0fffd12':'#05101411';board.fillRect(rnd()*1536,rnd()*404,rnd()*8,1.41)}
 board.strokeStyle='#c2d6c84d';board.lineWidth=2;board.strokeRect(18,18,1499,367);
 board.font='74px '+song;board.fillStyle='#f7f0d9';board.textAlign='center';
 board.fillText('桥 梁 工 程',768,164);
 board.font='44px '+song;board.fillStyle='#f3d9a6';board.fillText('连续梁的支点与跨径',768,282);
 board.textAlign='left';board.fillStyle='#e1f0de';board.font='34px '+song;board.fillText('第三讲',62,77);
 board.beginPath();board.moveTo(372,210);board.lineTo(1164,196);board.strokeStyle='#f7e5ae';board.stroke();
 decal(chalkboard,7.422,1.842,0,1.975,-5.327,0,room);
 decal(clockFace,.705,.705,0,3.432,-5.314,0,room);
 const glassWin=[];
 for(let j=0;j<4;j++){
  const z=-3.982+j*2.66;
  classB.box(-5.205,2.24,z,.162,2.334,2.589,metal);
  classB.box(-5.073,1.104,z,.44,.132,2.7,'e4dbc8s');
  classB.box(-5.037,2.192,z,.094,2.201,.046,black);
  classB.box(-5.02,2.684,z,.084,.058,2.54,black);
  for(let s of [-1,1])for(let m=0;m<5;m++)classB.box(-5.04+.071*sin(4*m),2.125,z+s*(1.258-.067*m),.124,2.54,.093,m%2?'4c7883':'355364');
  classB.box(-4.998,3.482,z,.151,.093,2.69,brownWood());
  for(let i=0;i<4;i++)classB.box(5.24,2.302,z+(i-1.5)*.429,.094,.64,.344,'d9cdb7s')
 }
 function brownWood(){return '7f4e3bw'}
 for(let c=-1;c<=1;c++)for(let i=0;i<5;i++){
  const x=c*2.88,z=-2.382+1.338*i;
  place('Desk',x,z,0,0,1,0,room);
  if((i*3+c)%4===0)for(let j=0;j<3;j++)classB.box(x-.461,.835+.035*j,z,.284,.034,.211,pickA(['984545','dccea7','407965']))
 }
 classB.box(-.293,.824,.286,.511,.029,.333,'f8e9c4s');
 classB.box(-.104,.856,.146,.212,.021,.029,'59402cm');
 classB.box(.279,1.014,.166,.128,.379,.133,'43697am');
 classB.box(.279,1.216,.166,.136,.04,.142,black);
 classB.build('教室',room);
 // A warm, illustrated window view shares the foliage atlas with the outdoor scene.
 const [beyond,bc]=cc(2048,512);
 const classroomSky=bc.createLinearGradient(0,0,0,512);
 ['#ffca85','#ffe8a9','#687a78'].forEach((color,i)=>classroomSky.addColorStop(i/2,color));
 bc.fillStyle=classroomSky;bc.fillRect(0,0,2048,512);
 for(let i=0;i<3;i++){bc.fillStyle='#937e71';bc.fillRect(i*715,230,724,305);
  for(let j=0;j<12;j++)for(let f=0;f<4;f++){bc.fillStyle=rnd()<.33?'#ffcc7a':'#695f58';bc.fillRect(i*715+j*60+6,246+f*70,42,42)}}
 for(let j=0;j<45;j++){const s=rnd()*451+114;bc.drawImage(foliage,rnd()*2298-242,rnd()*604-340,s,s)}
 bc.globalCompositeOperation='source-atop';bc.fillStyle='#ff911a63';bc.fillRect(0,0,2048,512);bc.globalCompositeOperation='source-over';
 for(let i=0;i<4;i++){
  const [c,t]=cc(512,512);t.drawImage(beyond,512*i,0,512,512,0,0,512,512);
  decal(c,2.468,2.154,-5.112,2.243,-3.982+2.66*i,PI/2,room,0,false)
 }
 // Small belongings and a timetable.
 const classDetails=new Batch(),schoolRng=seeded(37647);
 const papers=['804342','796c6a','e5caa5','cc7743','476657','304c66'];
 const textSpine=(x,z,y,w,depth,c)=>{
  classDetails.box(x,y,z,w,.035,depth,c);
  classDetails.box(x+.014,y,z,w-.018,.027,depth+.001,'dfd1ba');
  classDetails.box(x,y+.022,z,w,.006,depth,c);
  classDetails.box(x-.04,y+.027,z-.035,w*.493,.002,.064,'e5d0af');
  for(let j=0;j<3;j++)classDetails.box(x-.06,y+.03,z-.055+.017*j,w*.27,.001,.005,metal)
 };
 for(let i=0;i<5;i++)for(let j=-1;j<=1;j++){
  const x=2.88*j,z=-2.382+1.338*i;
  if(i===2&&j===0)continue;
  if(schoolRng()<.6){
   for(let k=0;k<1+(i+j+1)%3;k++)textSpine(x-.46+schoolRng()*.043,z+.005*schoolRng(),.852+k*.053,.316,.248,papers[(k+i+j+2)%papers.length])
  }
  if(schoolRng()<.59){
   const u=x+.646,c=pickA(['cf9c62m','6c8d7fm','425565m','b75440m','ccc0a9m']);
   classDetails.rod([u,.821,z-.124],[u,1.051,z-.124],.049,c,12,.043);
   classDetails.rod([u,1.049,z-.124],[u,1.087,z-.124],.045,black,12)
  }
  if(schoolRng()<.57){
   classDetails.box(x-.047,.829,z+.017,.245,.015,.351,'f9ecd1');
   for(let k=0;k<12;k++)classDetails.box(x-.047,.838,z-.093+k*.019,.214,.002,.0028,'7389ab');
   classDetails.rod([x-.169,.847,z+.135],[x+.088,.847,z+.052],.009,black,7)
  }
  if((i+j+8)%4===0){
   const u=x+.424;
   classDetails.box(u,.542,z+.89,.375,.458,.219,pickA(['b4794a','3d5367','424253','99423e']));
   classDetails.box(u,.465,z+1.016,.299,.193,.069,'2b3642');
   classDetails.box(u,.542,z+1.06,.282,.018,.014,brass);
   for(let s of [-1,1])classDetails.box(u+s*.13,.811,z+.751,.034,.071,.193,'463735')
  }
 }
 // Soft daylight through three panes. The fabric and chalk details soften the sight line.
 for(const s of [-1,1]){
  classDetails.box(s*4.212,3.117,-5.37,.411,.588,.311,black);
  for(let j=0;j<13;j++)classDetails.box(s*4.212,2.895+j*.036,-5.202,.358,.009,.021,metal);
  classDetails.box(s*4.3,.72,-4.83,.422,.24,.316,'a46a46w');
  classDetails.rod([4.19,.123,4.914],[4.19,1.053,4.914],.038,metal)
 }
 classDetails.box(0,3.775,-5.134,6.969,.132,.166,'d4dbd8m');
 classDetails.box(0,3.584,-1.413,.034,.881,.043,metal);
 classDetails.box(0,3.19,-1.413,.655,.221,.544,'d3c9b9m');
 classDetails.rod([-.18,3.18,-1.646],[-.18,3.18,-1.761],.073,black,13);
 classDetails.rod([-.18,3.18,-1.757],[-.18,3.18,-1.777],.052,'7eb0cag',14);
 classDetails.box(-1.813,1.047,-5.212,.241,.096,.107,'5e422dw');
 for(const z of [-3.67,-.271,3.02]){
  classDetails.box(5.141,2.217,z,.169,1.784,2.811,'664530w');
  classDetails.box(5.058,2.217,z,.089,1.689,2.679,'214a48s');
  const [board,c]=cc(964,576);
  c.fillStyle='#244745';c.fillRect(0,0,964,576);c.font='bold 46px '+song;c.fillStyle='#ffe7b3';c.textAlign='center';
  c.fillText(z< -1?'课 程 表':z<1?'社 团 活 动':'教 室 公 告',482,66);
  for(let j=0;j<4;j++)for(let r=0;r<2;r++){
   c.save();c.translate(154+221*j,209+r*228);c.rotate(schoolRng()*.12-.061);
   const c1=pickA(['#ffefd2','#d5e2dc','#e8ae7f','#f4cec0']);
   c.fillStyle=c1;c.fillRect(-92,-101,184,204);
   c.fillStyle='#a75138';c.fillRect(-63,-76,126,14);
   if(z< -1){
    c.strokeStyle='#886650';c.lineWidth=1;for(let u=0;u<7;u++)for(let k=0;k<5;k++)c.strokeRect(-74+29*k,-43+u*17,29,17)
   }else{
    c.fillStyle=pickA(['#284b5f','#6a936e','#8d5948']);c.fillRect(-73,-46,145,63);
    c.fillStyle='#625542';for(let n=0;n<6;n++)c.fillRect(-72,29+n*10,104+schoolRng()*32,3)
   }
   circle(c,'#a33529',0,-95,6);c.restore()
  }
  decal(board,2.618,1.601,4.991,2.217,z,-PI/2,room,0,false)
 }
 classDetails.build('课表与随身物品',room);

 const readingRoom=new T.Scene(),windowPanels=new Map();
 const readingBlocks=[];
 function readingRoomFits(x,z){
  return abs(x)<5.06&&z> -2.75&&z<6.03&&
    !readingBlocks.some(([u,d,w,h])=>abs(x-u)<w&&abs(z-d)<h)
 }


 // Only build the reading room on the first visit. The three panes of the
 // distant view are rendered from the lake-facing wing of this same campus.
 function libraryView(){
  const cam=new T.PerspectiveCamera(90,1,.25,1420);
  cam.position.set(516,13.4,-149);
  const visible=records.map(({obj})=>obj.visible);
  const center=dome.position.clone(),reflection=lakeMix.value;
  try{
   for(const r of records)if(r.dist)r.obj.visible=sq(r.x-516)+sq(r.z+149)<sq(r.dist);
   steps.visible=false;dome.position.copy(cam.position);lakeMix.value=0;
   for(const side of [-1,0,1]){
    const turn=side*PI/2;
    cam.rotation.y=PI/2+turn;
    const n=side||low?512:1024;
    const panel=new T.WebGLRenderTarget(n,n,{stencilBuffer:false});
    renderer.setRenderTarget(panel);renderer.render(outdoor,cam);
    const view=new T.ShaderMaterial({
     uniforms:{campusImage:{value:panel.texture}},
     vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`uniform sampler2D campusImage;
      varying vec2 st;
      void main(){
       vec3 c=texture2D(campusImage,st).rgb;
       float glow=exp(-4.*length(st-vec2(.29,.55)));
       gl_FragColor=vec4(c*vec3(1.05,.972,.917)+vec3(.235,.102,.033)*glow,1.);
      }`
    });
    const sky=new T.Mesh(new T.PlaneGeometry(128.04,128.04),view);
    windowPanels.set(sky,panel);
    sky.position.set(-64*sin(turn),1.57,-64*cos(turn));
    sky.rotation.y=turn;readingRoom.add(sky)
   }
  }finally{
   renderer.setRenderTarget(null);dome.position.copy(center);lakeMix.value=reflection;
   records.forEach(({obj},i)=>obj.visible=visible[i])
  }
 }
 const readingSun=v3(-.52,.46,-1).normalize();
 let librarySolids;
 function prepareReadingRoom(){
  if(!librarySolids){
   libraryView();
   librarySolids=buildReadingRoom()
  }
  // Reuse the campus depth buffer. The viewer refreshes exterior shadows on exit.
  const cam=new T.OrthographicCamera(-8,8,8,-8,.1,42);
  cam.position.copy(readingSun).multiplyScalar(18).add(v3(0,1.7,1.5));
  cam.lookAt(0,1.7,1.5);cam.updateMatrixWorld();
  shadowClip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  const color=renderer.getClearColor(new T.Color());
  const pass=new T.Scene();pass.add(new T.Mesh(librarySolids.geometry,depthMat));
  try{
   renderer.setRenderTarget(depthRT);renderer.setClearColor(0xffffff);renderer.render(pass,cam)
  }finally{renderer.setRenderTarget(null);renderer.setClearColor(color)}
 }
 function buildReadingRoom(){
  const b=new Batch(),random=seeded(12525);
  const mat=material(vertexCode,bodyCode,{},{indoor:{value:2},sunDir:{value:readingSun}});
  const oak='ba8352w',walnut='72422cw',edge='4c3024w',linen='ece1c6',iron='364340m',green='26584b',gold='c99453m';
  const block=(x,z,w,d)=>readingBlocks.push([x,z,w*.5+.225,d*.5+.225]);
  const plane=(image,w,d,x,y,z)=>{const m=decal(image,w,d,x,y,z,0,readingRoom,0);m.rotation.x=-PI/2;return m};
  const [shade,g]=cc(128,128),fade=g.createRadialGradient(64,64,0,64,64,64);
  fade.addColorStop(0,'#2916068f');fade.addColorStop(.65,'#28150647');fade.addColorStop(1,'#28150600');
  g.fillStyle=fade;g.fillRect(0,0,128,128);
  function shadow(x,z,w,d,y=.006){plane(shade,w,d,x,y,z)}
  // Narrow oak boards, a deep sill and a bank of tall windows.
  b.box(0,-.09,1.65,11,.15,9.96,edge);
  for(let i=0;i<32;i++)for(let j=0;j<5;j++){
   const x=(i-15.5)*.34,z=1.65+(j-2)*1.98+(i%2?.31:-.31);
   b.box(x,-.012,z,.337,.024,1.975,tone('b7875dw',.83+.21*random()))
  }
  b.box(0,4.19,1.65,11,.19,9.96,linen);
  b.box(0,2,6.4,11,4.2,.16,'d5c59f');
  b.box(0,.333,-3.212,11,.67,.26,'c1b497');
  b.box(0,.692,-3.15,11,.075,.43,walnut);
  b.box(0,3.886,-3.22,11,.49,.26,'ddceb7');
  for(let i=-3;i<=3;i++){
   const x=i*1.78;
   b.box(x,2.17,-3.23,.085,3.05,.165,iron);
   b.box(x,2.17,-3.132,.029,3.05,.036,'b59771m')
  }
  for(const y of [.77,2.98,3.61])b.box(0,y,-3.226,10.75,.078,.169,iron);
  for(let j=0;j<5;j++)b.box(0,3.59-j*.049,-3.103,10.75,.013,.095,'e0cfaa');
  for(const sign of [-1,1]){
   b.box(sign*5.46,2,1.625,.18,4.2,9.87,linen);
   b.box(sign*5.337,.149,1.625,.104,.298,9.87,walnut);
   b.box(sign*5.32,3.614,1.625,.26,.3,9.87,walnut);
   for(const z of [-1.8,1.52,4.88]){
    const x=sign*2.55;
    for(const p of [-1,1])b.rod([x+.897*p,3.2,z],[x+.897*p,4.1,z],.012,iron);
    b.box(x,3.228,z,2.26,.107,.202,iron);
    b.box(x,3.162,z,2.215,.042,.195,'fff3c6e')
   }
   const x=sign*.564;
   b.box(x,1.325,6.269,1.1,2.65,.081,walnut);
   b.box(x,1.735,6.222,.832,1.47,.041,'344d4d');
   b.box(sign*.145,1.205,6.126,.035,.476,.058,gold);
   b.box(sign*1.164,1.38,6.21,.119,2.76,.22,edge);
   b.box(sign*2.84,1.402,6.25,3.12,2.79,.107,'ab7952w')
  }
  b.box(0,2.737,6.2,2.46,.14,.22,edge);
  decal(plate('图书馆   ·   阅览室','READING ROOM','#26443e','#f1d198',4.6,true),1.73,.376,0,3.13,6.26,PI,readingRoom,0,false);
  const palette=['2d4649','4a6b64','a05c3a','933c36','dac895','c39154','4d5260','566075','713739','c4b69c','344e66'];
  function shelf(x,z,cols,levels){
   const w=cols*.89;
   b.box(x,.5*levels*.36+.105,z,w+.052,levels*.36+.182,.398,walnut);
   b.box(x,.5*levels*.36+.125,z,w,levels*.36,.416,'34241e');
   for(let j=0;j<=cols;j++)b.box(x-w*.5+j*.89,levels*.18+.114,z,.044,levels*.36+.142,.529,oak);
   for(let j=0;j<=levels;j++)b.box(x,.138+j*.36,z,w+.1,.045,.55,oak);
   for(let c=0;c<cols;c++)for(let j=0;j<levels;j++){
    const y=.163+j*.36,start=x-w/2+c*.89+.031;
    for(let u=.008;u<.763;){
     const t=.031+random()*.043,h=.21+random()*.104,d=.423+random()*.067;
     const col=palette[Math.floor(random()*palette.length)];
     b.box(start+u+t*.5,y+h/2,z,t-.004,h,d,col);
     b.box(start+u+t*.5,y+.059,z,t*.81,.03,d+.003,'e4d9b8');
     if(random()>.23)b.box(start+u+t*.5,y+h-.037,z,t*.71,.008,d+.004,gold);
     u+=t
    }
   }
   shadow(x,z,w*1.5,1.14);block(x,z,w+.1,.55)
  }
  for(const side of [-1,1]){
   shelf(side*4.08,-.23,3,7);
   shelf(side*4.08,3.35,3,7);
   shelf(side*3.47,5.74,4,5)
  }
  function chair(x,z){
   shadow(x,z,.95,.81);block(x,z,.52,.53);
   for(const s of [-1,1]){
    for(const d of [-1,1])b.rod([x+s*.228,.008,z+d*.235],[x+s*.187,.466,z+d*.183],.026,walnut,8,.033);
    b.rod([x+s*.187,.432,z+.18],[x+s*.21,.952,z+.28],.026,oak,8)
   }
   b.box(x,.429,z,.48,.06,.459,walnut);
   b.box(x,.476,z,.458,.058,.452,green);
   b.box(x,.815,z+.268,.518,.239,.037,walnut);
   b.box(x,.812,z+.292,.444,.174,.027,'39675e')
  }
  function table(x,z){
   shadow(x,z,3.79,1.79);
   block(x,z,2.84,1.02);
   b.box(x,.753,z,2.84,.071,1.02,oak);
   b.box(x,.71,z,2.76,.023,.987,edge);
   b.box(x,.525,z-.31,2.47,.379,.043,walnut);
   for(const s of [-1,1]){
    for(const d of [-1,1])b.box(x+1.281*s,.359,z+d*.402,.065,.718,.065,iron);
    b.box(x+1.281*s,.038,z,.065,.059,.843,iron);
    chair(x+s*.638,z+.752+s*.065)
   }
   // Two pools of light from a single rail, with the stands behind the books.
   for(const s of [-1,1]){
    const u=x+s*1.032;
    b.rod([u,.791,z-.361],[u,.82,z-.361],.094,iron,16);
    b.rod([u,.81,z-.361],[u,1.372,z-.361],.016,gold,12)
   }
   b.box(x,1.38,z-.361,2.317,.077,.126,green);
   b.box(x,1.339,z-.361,2.219,.016,.1,'ffe39ae');
   for(const s of [-1,1])b.box(x+s*1.142,1.38,z-.361,.044,.081,.131,gold)
  }
  table(0,-1.81);
  for(const s of [-1,1]){
   table(s*2.013,2.094);
   for(let i=0;i<3;i++)b.box(s*2.733,.817+.055*i,2.1,.235,.052,.304,palette[1+i]);
   shadow(3.15*s,-2.32,.98,.92);
   block(3.15*s,-2.32,.53,.53);
   b.rod([3.15*s,0,-2.32],[3.15*s,.66,-2.32],.211,'b56843',20,.312);
   b.rod([3.15*s,.66,-2.32],[3.15*s,.692,-2.32],.326,'c27a52',20);
   b.rod([3.15*s,.69,-2.32],[3.15*s,.695,-2.32],.291,'423223',20);
   for(let i=0;i<31;i++){
    const a=i*2.4,r=.18+random()*.46,h=.89+random()*.996;
    const x=3.15*s,z=-2.32,u=cos(a)*r,v=sin(a)*r;
    const stalk=[x+.46*u,h-.23,z+.46*v],tip=[x+u,h,z+v],top=[x+.7*u,h+.026,z+.7*v];
    b.rod([x,.66,z],stalk,.009,'526a3c',5);
    for(const side of [-.26,.26])b.poly([stalk,top,tip,[x+.74*u-v*side,h-.104,z+.74*v+u*side]],tone('658251f',.63+random()*.69))
   }
  }
  // Facing pages, a pair of pens and two different mugs on the sill-side desk.
  for(const s of [-1,1]){
   const x=s*.638,z=-1.691;
   const cover=s<0?'82372a':'244c52';
   shadow(x,z,.79,.541,.791);
   b.box(x,.802,z,.499,.022,.335,cover);
   for(const d of [-1,1]){
    const u=x+d*.121;
    b.box(u,.828,z,.234,.034,.316,'d2b18b');
    const [page,c]=cc(384,512);
    const fold=c.createLinearGradient(d<0?384:0,0,d<0?0:384,0);
    fold.addColorStop(0,'#9d7958');fold.addColorStop(.072,'#f7deb4');fold.addColorStop(.5,'#fff0d0');fold.addColorStop(1,'#f9e1bd');
    c.fillStyle=fold;c.fillRect(0,0,384,512);
    c.fillStyle='#6d533d';
    for(let j=0;j<23;j++){
     if(j===8||j===17)continue;
     for(let i=0;i<13;i++)c.fillRect(38+i*23,52+j*18,10+random()*11,3+random()*2)
    }
    c.fillStyle='#dfa12866';c.fillRect(37,120,273,15);c.fillRect(37,301,180,16);
    if(s*d>0){
     c.save();c.translate(s>0?205:55,280);c.rotate(-.068);
     c.fillStyle='#81501c55';c.fillRect(4,6,143,134);
     c.fillStyle=s>0?'#f4c49d':'#f3dc8e';c.fillRect(0,0,143,134);
     c.fillStyle='#693e2f';c.textAlign='center';c.font='bold 25px '+song;
     c.fillText(s>0?'结构力学':'桥梁工程',71,55);
     c.fillText(s>0?'整理笔记':'课后习题',71,93);c.restore()
    }
    plane(page,.236,.318,u,.846,z)
   }
   b.box(x,.849,z+.138,.016,.003,.126,'9d302a');
   b.rod([x+.291*s,.801,z+.136],[x+.334*s,.801,z-.061],.009,iron,10);
   b.rod([x+.334*s,.801,z-.061],[x+.338*s,.801,z-.083],.008,gold,8,.001);
   const m=x+.373*s,k=z-.199,cup=s>0?'e6c69c':'538477';
   shadow(m,k,.325,.319,.791);
   b.rod([m,.791,k],[m,.946,k],.062,cup,20,.079);
   b.rod([m,.946,k],[m,.949,k],.071,'502b1c',20);
   for(let i=0;i<10;i++){
    const handle=j=>[m+s*(.057+.066*sin(PI*j/10)),.867+.052*cos(PI*j/10),k];
    b.rod(handle(i),handle(i+1),.012,cup,8)
   }
  }
  return b.build('图书馆 · 靠窗的两个座位',readingRoom,0,mat)
 }

