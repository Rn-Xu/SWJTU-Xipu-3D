 function decal(surface,w,h,x,y,z,turn=0,parent=outdoor,dist=135,alpha=true){
  const map=tex(surface);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:alpha,depthWrite:!alpha,alphaTest:.006,polygonOffset:true,polygonOffsetFactor:-1});
  const item=track(new T.Mesh(new T.PlaneGeometry(w,h),mat),parent,x,y,z,dist,false);item.rotation.y=turn;item.renderOrder=2;
  return item
 }
 const song='"Kaiti SC","STKaiti","KaiTi","STSong","Songti SC","SimSun",serif';
 function plate(str,sub='',fill='#143846',color='#ffe3ad',ratio=4,serif=false){
  const height=256,width=Math.round(height*ratio);
  const [el,c]=cc(width,height);
  if(fill){
   c.fillStyle=fill;c.fillRect(0,0,width,height);
   c.strokeStyle=color;c.lineWidth=3;c.strokeRect(10,10,width-20,height-20)
  }
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=color;
  c.shadowColor='#140c096e';c.shadowBlur=5;c.shadowOffsetY=5;
  c.font='bold '+Math.floor(256*(sub?.535:.666))+'px '+(serif?song:'"PingFang SC","Microsoft YaHei",sans-serif');
  c.fillText(str,width/2,sub?108:136,width*.91);
  if(sub){
   c.shadowBlur=0;c.shadowOffsetY=0;c.font='550 41px Georgia,serif';c.fillText(sub,width/2,210,width*.86)
  }
  return el
 }
 const east=-PI/2;
 place('South',744,698,0,0,1,430);
 const metalwork=new Batch(),masonry=new Batch(),rail=new Batch();
 place('High3',third.x,third.z,third.yaw,0,1,969);
 place('Belfry',593.75,-627.72,.127,0,1,296);
 const outlineByName=Object.fromEntries(plan.buildings.filter(b=>b.n).map(b=>[b.n,b]));
 const arcPts=outlineByName['图书馆'].p;
 place('Library',arcPts[6][0],(arcPts[7][1]+arcPts[8][1])/2,east,0,1,790);
 place('Grandstand',169.77,-232.73,-.326,0,1,635);
 for(const [n,id] of [['体育馆','Gym'],['游泳馆','PoolRoof'],['羽毛球馆','ShuttleRoof'],['乒乓球馆','TableRoof'],['健美操馆','StudioRoof']]){
  const [x,z]=outlineByName[n].c;
  place(id,x,z,0,0,1,id==='Gym'?710:546)
 }
 decal(plate('体　育　馆','',null,'#243745',6.92,true),7.577,.623,369.36,7.765,-146.7,PI/2,outdoor,146);
 place('Motto',726.36,415.03,PI+.132,0,1,245);
 function gilded(words,steps=6,front='#ffdb85',base='#ffc357'){
  const [a,ctx]=cc(2048,278);
  ctx.font='bold 237px '+song;ctx.textBaseline='middle';ctx.textAlign='center';
  const l=ctx.createLinearGradient(0,38,0,235);
  l.addColorStop(0,front);l.addColorStop(.5,'#ffe39c');l.addColorStop(1,base);
  for(const [i,s]of [...words].entries()){
   const x=(i+.5)*2048/steps;
   ctx.shadowColor='#2f0c08';ctx.shadowOffsetY=9;ctx.shadowBlur=7;
   ctx.lineWidth=4;ctx.strokeStyle='#844120';ctx.strokeText(s,x,149);
   ctx.shadowColor='transparent';ctx.fillStyle=l;ctx.fillText(s,x,144)
  }
  return a
 }
 {
  const face=PI+.132,sx=sin(face),sz=cos(face);
  const [carve,pen]=cc(1536,395);
  pen.font='bold 337px '+song;pen.textAlign='center';pen.textBaseline='middle';pen.shadowColor='#f0d5a4a8';pen.shadowBlur=3;pen.shadowOffsetY=-6;pen.fillStyle='#191b1c';
  for(const [i,ch]of [...'華揚實竢'].entries())pen.fillText(ch,192+i*384,213);
  decal(carve,5.536,1.452,726.36+sx*.667,2.091,415.03+sz*.667,face);
  decal(plate('交大','1896',null,'#b1bbaa',1.68,true),.816,.63,726.36+sx*.764,3.861,415.03+sz*.764,face);
  decal(plate('西 南 交 通 大 学','1896',null,'#c0b595',5.3,true),5.574,1.289,726.36-sx*.67,2.091,415.03-sz*.67,.132);
 }
 // The street gate, the pedestrian shelters and the arch are three
 // separate silhouettes from the approach across the street.
 {
  const shell=new Batch(),trim=new Batch();
  const red='963e30b',cap='b9b4a9s',sill='554b49s',iron='232c33m',alloy='aab6bbm';
  function parapet(x,z,w,d,y,h){
   shell.box(x,y-.073,z,w-.38,.154,d-.38,'3c3937m');
   shell.box(x,y+h/2,z,w,h,d,red);
   shell.box(x,y+h+.036,z,w+.076,.075,d+.076,'604941m');
   shell.box(x,y+h+.104,z,w+.198,.073,d+.198,cap)
  }
  parapet(-.52,0,18.63,10.52,3.36,1.08);
  shell.box(-.52,.2,0,18.39,.4,10.39,sill);
  shell.box(-.52,1.83,0,16.52,3.08,9.15,'21303ag');
  for(const s of [-1,1]){
   const end=-.52+s*8.91;
   for(const t of [-1,1]){
    shell.box(end,1.8,4.52*t,.96,3.21,1.31,red);
    shell.box(end,.213,4.52*t,1.02,.426,1.38,sill)
   }
   // Return the glazing into the side bays, with a recess at each door.
   for(let j=-4;j<=4;j++){
    const x=-.52+j*1.78,z=s*4.868;
    shell.box(x,1.97,z,1.776,2.55,.109,j%3?'354854g':'263846g');
    trim.box(x+.871,1.97,z+.069*s,.081,2.67,.102,iron)
   }
   for(const y of [.68,2.64,3.22])trim.box(-.52,y,4.94*s,16.07,.087,.103,iron);
   shell.box(-.52,.49,4.777*s,16.2,.361,.541,red);
   for(const x of [-4.97,3.93])shell.box(x,1.83,4.811*s,.624,3.33,.739,red);
   const face=-.52+8.586*s;
   for(let j=-3;j<3;j++){
    const z=(j+.5)*1.299;
    shell.box(face,1.83,z,.107,2.88,1.292,abs(z)<1.3?'1d2a35g':'354854g');
    if(abs(z)<1.3)trim.box(face+.113*s,1.39,z*.32,.058,.61,.042,alloy)
   }
   for(let j=-3;j<=3;j++)trim.box(face+.067*s,1.849,1.299*j,.118,2.89,.085,iron);
   for(const y of [.449,2.642,3.23])trim.box(face+.066*s,y,0,.12,.096,7.79,iron);
   trim.box(face+.091*s,1.176,0,.031,.068,7.78,'889aa3m');
   for(const z of [-2.65,0,2.65])trim.box(end+.102*s,3.264,z,.39,.061,.571,'ffe5b2e');

   const mid=19.5*s;
   parapet(-3.5,mid,7.22,13.54,3.26,1.006);
   for(const x of [-6.12,-.88])for(const q of westPiers){
    shell.box(x,1.72,s*q,1.26,3.23,1.28,red);
    shell.box(x,.159,s*q,1.35,.318,1.366,sill);
    shell.box(x,.347,s*q,1.307,.069,1.335,cap)
   }
   for(let j=-4;j<=4;j++)trim.box(-3.5+j*.739,3.181,mid,.702,.039,11.17,'ada190m');
   for(const x of [-5.62,-1.38])for(const z of [16.2,19.5,22.8]){
    trim.box(x,3.124,z*s,.371,.104,.806,iron);
    trim.box(x,3.061,z*s,.306,.032,.729,'ffebc2e')
   }
   for(const q of westReaders){
    const z=q*s;
    trim.box(-3.5,.09,z,1.8,.18,.384,iron);
    trim.box(-3.5,.56,z,1.748,.864,.334,alloy);
    trim.box(-3.5,1.019,z,1.77,.074,.352,iron);
    for(const dir of [-1,1]){
     const x=-3.5+dir*.787;
     trim.box(x,1.228,z,.058,.39,.067,iron);
     trim.box(x,1.472,z,.104,.336,.229,iron);
     trim.box(x+.056*dir,1.493,z,.014,.226,.174,'164355g');
     trim.box(x+.055*dir,1.341,z,.022,.025,.129,'62dba5e');
     trim.box(-3.5+dir*.884,.77,z,.032,.054,.236,'6ee4a4e')
    }
   }
   shell.box(-3.5,.107,12.5*s,8.02,.214,.528,cap);
   for(let i=0;i<6;i++){
    const x=-6.76+1.31*i,z=12.5*s;
    trim.rod([x,.18,z],[x,1.044,z],.048,alloy,8)
   }
   for(const y of [.513,1.04])trim.rod([-6.76,y,12.5*s],[-.21,y,12.5*s],.049,alloy,8);
   // Raised vehicle arm and a small signal cabinet on the inner kerb.
   const x=-5.45,z=5.5*s;
   trim.box(x,.611,z,.51,1.22,.43,iron);
   trim.box(x,.79,z,.531,.629,.444,'da9a44m');
   for(let j=0;j<9;j++)trim.box(x-.29,1.2+j*.327,z+s*.116,.089,.329,.132,j%2?'f1eee1m':'c84430m');
   trim.box(x,1.26,z,.463,.064,.342,'67d792e')
  }
  shell.build('西门 · 砖砌门岗和两侧人行廊',outdoor,334);
  trim.build('西门 · 玻璃门窗与通行闸机',outdoor,117)
 }
 {
  const arch=new Batch(),red='b04332a',soffit='e6dfd2s',inner='f4f1e8s',shadow='732d25a';
  const span=25.55,beam=13.84,depth=2.26;
  arch.box(0,15.46,0,span*2,3.24,depth*2,red);
  arch.box(0,17.148,0,51.25,.136,4.679,'8c382da');
  arch.box(0,17.243,0,51.31,.063,4.75,'b2896dm');
  for(const s of [-1,1]){
   arch.box(s*24.496,beam/2,0,2.108,beam,4.518,red);
   arch.box(s*24.496,.172,0,2.21,.344,4.613,shadow);
   arch.box(0,13.823,s*2.137,47.05,.084,.177,shadow)
  }
  // One continuous rib per bay rests on the outer ellipse.
  for(let i=-7;i<=7;i++){
   const u=3.026*i,y=12.26*Math.sqrt(1-sq((abs(u)+.236)/23.92));
   arch.box(u,(beam+y)/2,0,.5,beam-y+.062,3.753,'9f3c2da')
  }
  for(let i=0;i<112;i++){
   const band=(rx,ry,d,ax,ay,q,color)=>{
    const pt=(j,x,y,t)=>[x*cos(j*PI/112),y*sin(j*PI/112),t];
    arch.poly([pt(i,rx,ry,d),pt(i+1,rx,ry,d),pt(i+1,ax,ay,q),pt(i,ax,ay,q)],color)
   };
   for(const s of [-1,1]){
    band(19.77,10.32,depth*s,21.58,10.93,depth*s,inner);
    band(21.58,10.93,depth*s,21.58,10.93,2.345*s,shadow);
    band(21.58,10.93,2.345*s,23.92,12.26,2.345*s,red)
   }
   band(19.77,10.32,-depth,19.77,10.32,depth,soffit);
   band(23.92,12.26,-2.345,23.92,12.26,2.345,shadow)
  }
  installSite(arch,'西门 · 红拱与单排竖柱',54.3,-2.03,east,498);
  const letters=gilded('西南交通大学');
  for(const s of [-1,1])decal(letters,20.36,2.754,54.3+2.294*s,15.47,-2.03,-s*east,outdoor,351)
 }
 for(const [i,label]of ['唐山','山海关','成都','峨眉'].entries()){
  const rot=.127+i*PI*.5;
  decal(plate(label,'',null,'#e3b467',2.4,true),1.089,.487,593.75+sin(rot)*2.724,6.211,-627.72+cos(rot)*2.724,rot)
 }
 decal(plate('交 通 大 学','',null,'#462b24',4.61,true),7.741,1.625,744,10.646,699.453);
 decal(plate('唐山路矿学堂','',null,'#462b24',5.68,true),7.622,1.396,744,10.653,696.548,PI);
 // One module spans two rooms. The small awning windows sit above
 // the common pair of condensers, between the glazed drying balconies.
 function tenWing(x,z,yaw,w,n,seed){
  const r=seeded(seed),main=new Batch(),fine=new Batch(),pitch=w/n;
  const bone='e5deces',brick='914831b',charcoal='383b40b',iron='18212bm',white='d7dedcm';
  const bay=pitch*.374;
  main.box(0,10.27,-.116,w,20.54,.23,charcoal);
  main.box(0,.242,.057,w,.484,.21,'898786s');
  main.box(0,20.14,.073,w,.91,.28,brick);
  main.box(0,20.628,.094,w+.044,.1,.329,'716964m');
  for(let j=0;j<=n;j++){
   const u=(j-n/2)*pitch;
   main.box(u,10.08,.096,j===0||j===n?.29:.174,20.11,.324,j%3===0||j===n?brick:charcoal)
  }
  for(let i=0;i<n;i++){
   const u=(i+.5-n*.5)*pitch;
   const wing=(pitch-bay)/2-.145;
   main.box(u,10.2,.075,bay,19.99,.165,charcoal);
   for(let k=0;k<6;k++){
    const y=.46+3.208*k,low=k===0?1.16:.36;
    for(const s of [-1,1]){
     const v=u+s*(bay+wing)*.5;
     main.box(v,y+.118,.149,wing+.04,.362,.344,i%4===1&&s<0?brick:bone);
     if(k===0)for(let m=0;m<3;m++)main.box(v,y+.435+m*.283,.168,wing+.04,.136,.366,bone);
     const height=3.04-low;
     main.box(v,y+low+height/2,.082,wing,height,.198,iron);
     for(const t of [-1,1]){
      const q=v+t*wing*.24,color=r()<.108?'dba060g':k?['425566g','587589g','283c4bg','758693g'][~~(r()*4)]:'697484g';
      main.box(q,y+low+height/2,.179,wing*.46,height-.124,.04,color)
     }
     fine.box(v,y+2.524,.219,wing,.067,.052,iron);
     fine.box(v,y+1.93,.216,wing*.916,.048,.039,iron);
     if(k>0){
      for(let m=0;m<5;m++)fine.box(v,y+.502+m*.154,.226,wing-.071,.032,.017,'c8d1cfm');
      fine.box(v,y+.349,.239,wing,.054,.215,bone)
     }
     const h=u+s*bay*.222,hinge=y+2.22,lift=(i*2+k+s+2)%5===0?.26:0;
     main.box(h,y+2.065,.186,bay*.239,1.75,.096,iron);
     main.box(h,y+2.545,.243,bay*.194,.674,.031,'547186g');
     const glass=(a,b,d)=>[h+bay*.097*a,hinge-b,.267+lift*b+d];
     fine.poly([glass(-1,0,0),glass(1,0,0),glass(1,.94,0),glass(-1,.94,0)],'75939fg');
     fine.rod(glass(-1,.94,.009),glass(1,.94,.009),.036,iron,4);
     if(lift)for(const t of [-1,1])fine.rod(glass(t,0,0),glass(t,.94,0),.035,iron,4);
     const outlet=[u+s*.108,y+2.766,.213],joint=[u+s*.14,y+2.705,.311];
     fine.rod(outlet,joint,.021,white,5);
     fine.rod(joint,[u+s*.131,y+.842,.325],.021,white,5);
     fine.box(u+s*(bay*.5-.045),y+.654,.519,.077,.973,.754,white)
    }
    main.box(u,y+.12,.24,bay,.288,.496,bone);
    main.box(u,y+.641,.456,bay-.09,.851,.588,'545c61m');
    for(const v of [-.5,0,.5])main.box(u+v*(bay-.061),y+.651,.887,.075,.996,.085,white);
    for(const h of [.187,1.122])main.box(u,y+h,.515,bay,.066,.811,white);
    for(let l=0;l<10;l++){
     const h=y+.267+.086*l;
     fine.box(u,h,.881,bay-.05,.044,.068,white);
     for(const s of [-1,1])fine.box(u+s*(bay*.5-.029),h,.483,.039,.044,.73,white)
    }
   }
  }
  installSite(main,'天佑斋 · 灰砖窗墙',x,z,yaw,243);
  installSite(fine,'天佑斋 · 百叶与外推窗',x,z,yaw,72)
 }
 {
  const shell=new Batch(),trim=new Batch(),f=tenDoor;
  const russet='934c34b',cream='e6e0d3s',frame='1c2733m',chrome='aeb8bbm',tile='ac9285s';
  const stone='d7c4b5s',blue='295986m',white='e9e9e1m',g=tenSill;
  const u0=3.58,width=39.91-u0;
  shell.box(0,10.12,-9.25,79.82,20.25,13.99,'504e4db');
  shell.box(0,20.434,-8.123,80.02,.376,16.37,russet);
  shell.box(0,20.678,-8.123,80.14,.116,16.46,'73777bm');
  for(const s of [-1,1]){
   const center=s*(u0+width*.5);
   shell.box(center,10.09,-1.32,width,20.18,2.41,russet);
   tenWing(f.x,88+center,east,width,5,s<0?1008:1009);
   shell.box(s*3.408,10.245,-.596,.483,20.49,2.671,russet);
   shell.box(s*3.386,.235,.111,.566,.47,1.488,'706962s');
   for(let k=0;k<6;k++){
    const h=2.021+k*3.208;
    for(let m=0;m<4;m++){
     const u=-6.06+4.01*m;
     shell.box(s*39.942,h,u-8.104,.118,2.18,2.919,frame);
     shell.box(s*40.018,h,u-8.104,.048,2.011,2.743,'4c697ag');
     trim.box(s*40.055,h,u-8.104,.058,2.156,.065,frame)
    }
    for(let j=0;j<20;j++){
     const u=s*(1.87+j*1.982);
     shell.box(u,h,-16.283,1.712,2.193,.112,frame);
     shell.box(u,h,-16.357,1.568,2.052,.048,(k*11+7*j)%9?'466074g':'d99957g')
    }
    shell.box(s*39.978,h+1.438,-8.13,.16,.234,16.08,cream)
   }
   shell.box(s*24,21.417,-8.2,6.28,1.404,6.93,'bdafa0s');
   shell.box(s*24,22.194,-8.2,6.55,.154,7.13,'535967m');
   for(let j=0;j<8;j++)trim.box(s*(21.52+.71*j),21.42,-4.718,.466,.686,.061,'46494am')
  }
  for(let k=0;k<5;k++){
   const h=4.184+k*3.213;
   shell.box(0,h,-.851,6.422,.322,3.092,cream);
   shell.box(0,h-.079,.728,6.452,k?.376:.653,.134,cream);
   shell.box(0,h+1.602,-2.221,6.337,2.978,.207,'c4bfb1s');
   for(const s of [-1,1]){
    shell.box(s*2.241,h+1.41,-2.056,1.257,2.476,.173,frame);
    shell.box(s*2.241,h+1.518,-1.956,1.131,2.105,.058,'3a5466g');
    trim.box(s*2.241,h+2.047,-1.903,1.177,.077,.065,frame);
    if(k)trim.box(s*2.065,h-.184,-.618,.968,.051,.214,'ffebc8e');
    for(let j=0;j<5;j++)trim.box(s*3.146,h+1.96+j*.082,-1.153,.032,.062,.61,'787d7em')
   }
   for(let j=0;j<6;j++)shell.box(0,h+.364+j*.171,.598,6.351,j===5?.074:.044,.066,white);
   for(let i=-3;i<=3;i++)shell.box(i*1.038,h+.795,.563,.055,1.055,.07,white)
  }
  shell.box(0,20.063,.654,6.33,.923,.204,blue);
  for(let j=-20;j<=20;j++)trim.box(j*.15,19.695,.802,.063,1.191,.136,'356697m');

  // Six treads, sloping stone cheeks and a sheltered landing. The front
  // edge and the six rises are shared with the walking surface.
  for(let j=0;j<6;j++){
   const d=3.03-j*tenStep,h=tenRise(d-tenStep);
   shell.box(0,h/2,d-tenStep*.5,5.886,h,tenStep+.002,tile);
   trim.box(0,h-.022,d-.142,5.893,.049,.32,stone);
   for(let i=-2;i<=2;i++)trim.box(i*1.124+.32*(j%2),h+.004,d-.18,.009,.004,.291,'877d73s')
  }
  shell.box(0,g*.5,-.498,6.32,g,2.988,tile);
  for(const s of [-1,1]){
   const lo=2.918*s,hi=3.244*s;
   for(const u of [lo,hi])shell.poly([[u,0,3.08],[u,.218,3.08],[u,1.171,.867],[u,0,.867]],tile);
   shell.poly([[lo,.218,3.08],[hi,.218,3.08],[hi,1.171,.867],[lo,1.171,.867]],stone);
   shell.box(s*3.081,.109,3.074,.326,.218,.021,tile);
   shell.box(s*3.081,.611,.774,.326,1.162,.196,tile)
  }
  shell.box(0,g+.025,-.54,2.64,.046,1.57,'363c42t');
  shell.box(0,g+1.436,-2.041,6.266,2.872,.28,'d3cfc1s');
  shell.box(0,g+1.412,-1.818,3.379,2.825,.14,frame);
  shell.box(0,g+1.457,-1.718,3.227,2.677,.101,'354859g');
  for(const s of [-1,1]){
   for(const u of [.965,1.588])shell.box(u*s,g+1.402,-1.599,.083,2.804,.174,frame);
   shell.box(s*1.265,g+1.25,-1.512,.594,.101,.029,blue);
   trim.box(s*1.965,g+2.804,-.634,.912,.076,.226,'fff1cbe');
   trim.rod([s*1.9,g+2.816,.223],[s*1.9,g+2.919,.223],.115,chrome,14);
   trim.rod([s*1.9,g+2.805,.223],[s*1.9,g+2.817,.223],.099,'ffebbbe',14);
   trim.box(s*2.384,g+1.443,-1.809,1.163,.982,.06,chrome);
   const [board,p]=cc(332,268);
   p.fillStyle='#e6eeed';p.fillRect(0,0,332,268);p.fillStyle='#26648d';p.fillRect(0,0,332,39);p.fillRect(0,247,332,10);
   p.textAlign='center';p.fillStyle='#fff';p.font='bold 21px sans-serif';p.fillText(s<0?'公 寓 公 告 栏':'宿 舍 生 活 栏',166,27);
   for(let i=0;i<3;i++){
    p.fillStyle='#fff';p.fillRect(12+106*i,51,95,183);p.fillStyle='#6092ad';p.fillRect(21+106*i,64,77,9);
    p.fillStyle='#8193a2';for(let k=0;k<12;k++)p.fillRect(21+106*i,87+k*11,k%4===3?47:78,3)
   }
   decal(board,1.109,.928,...f.point(s*2.384,g+1.443,-1.768),east,outdoor,46,false)
  }
  for(const h of [g+.07,g+2.21,g+2.76])shell.box(0,h,-1.626,3.237,.089,.171,frame);
  // Offset one leaf into the recess, with the handles following its angle.
  for(const s of [-1,1]){
   const turn=s<0?-.932:0,a=new Batch();
   const v=s*.465;
   a.box(v,1.129,0,.925,2.164,.067,frame);
   a.box(v,1.15,.037,.818,1.936,.027,'233e52g');
   a.box(v,1.25,.065,.894,.099,.018,blue);
   a.box(v,1.668,.065,.897,.041,.02,chrome);
   a.rod([s*.108,.78,.147],[s*.108,1.44,.147],.017,chrome,7);
   for(const h of [.796,1.432])a.rod([s*.108,h,.066],[s*.108,h,.154],.016,chrome,6);
   const [xx,zz]=f.plan(s*.951*(1-cos(turn)),-1.523+s*.951*sin(turn));
   for(let j=1;j<a.p.length;j+=3)a.p[j]+=g;
   installSite(a,'十栋 · 玻璃门',xx,zz,east+turn,52)
  }
  trim.box(-2.403,g+.531,-.28,.637,1.062,.067,chrome);
  trim.box(-2.403,g+.049,-.28,.714,.087,.463,frame);
  trim.box(-2.403,g+1.191,-.271,.668,.903,.09,frame);
  const [notice,ink]=cc(240,320);
  ink.fillStyle='#205784';ink.fillRect(0,0,240,320);
  ink.fillStyle='#fff';ink.font='bold 34px sans-serif';ink.textAlign='center';ink.fillText('温馨提示',120,53);
  ink.fillRect(14,75,212,224);ink.fillStyle='#53768a';
  for(let j=0;j<8;j++)ink.fillRect(36,121+16*j,j%4===3?103:169,4);
  ink.font='20px sans-serif';ink.fillText('天佑斋',160,277);
  decal(notice,.586,.79,...f.point(-2.403,g+1.198,-.211),east,outdoor,25,false);
  const [sign,p]=cc(784,212);
  p.fillStyle='#064f97';p.fillRect(0,0,784,212);
  p.fillStyle='#ffce26';p.fillRect(0,0,221,212);
  p.textAlign='center';p.fillStyle='#182433';p.font='bold 155px sans-serif';p.fillText('10',110,162);
  p.fillStyle='white';p.font='bold 106px sans-serif';p.fillText('天 佑 斋',498,123);
  p.font='bold 35px sans-serif';p.fillText('TIAN YOU ZHAI',498,180);
  trim.box(0,4.09,.792,1.981,.56,.091,frame);
  decal(sign,1.944,.524,...f.point(0,4.09,.845),east,outdoor,127,false);
  const [welcomeHome,ctx]=cc(1024,205);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#cd2924';ctx.strokeStyle='#f6b440';ctx.lineWidth=5;
  for(const [i,ch] of [...'欢迎回家'].entries()){
   ctx.save();ctx.translate(128+i*256,102);ctx.rotate(PI/4);ctx.fillStyle='#ca271e';ctx.fillRect(-70,-70,140,140);ctx.strokeRect(-61,-61,122,122);ctx.rotate(-PI/4);
   ctx.fillStyle='#ffd466';ctx.font='bold 91px '+song;ctx.fillText(ch,0,4);ctx.restore()
  }
  decal(welcomeHome,2.53,.501,...f.point(0,3.431,-1.509),east,outdoor,49);
  installSite(shell,'天佑斋十栋 · 红砖门廊',f.x,f.z,east,291);
  installSite(trim,'天佑斋十栋 · 窗框与踏步',f.x,f.z,east,90);
  decal(plate('天佑斋','',null,'#fae7bf',4.61,true),.304,.082,240.945,1.552,91,east,outdoor,18)
 }
 // Camp stylisation follows the footprint and the courtyard holes even on distant buildings.
 const paintSet={
  dorm:['d7d3c9s','d4cec2s','ded9d0s','c9c9bfs'],school:['b37958b','b9815ab','d3b99cs','dfc1a0s'],
  sport:['77939es','98a5a6s'],library:['cfb99as'],food:['b87852b','c28156b'],office:['bc9f80s'],
  tall:['c8b192s'],shed:['6b6c74m'],lab:['bca992s','cbb498s'],small:['95745fs']
 };
 const pickA=a=>a[~~(rnd()*a.length)];
 function facade(name,b,seed){
  const {h,holes,k,c}=b,main=new Batch(),extra=new Batch();
  // Stop the generic ceiling and its return walls behind the portico.
  const p=k==='library'?b.p.map((v,i)=>i===36?libraryPorch.plan(-15.78,-20.3):i===37?libraryPorch.plan(13.18,-20.3):v):b.p;
  const isGlass=k==='library'||k==='office'||k==='sport',shed=k==='shed';
  const courtyard=/^天佑斋1[1-4]号楼/.test(name);
  const outer=courtyard?'d4d7d3s':k==='sport'?'ced2d1s':k==='school'&&name!=='8号教学楼'?'a3543db':pickA(paintSet[k]||paintSet.lab);
  const floors=shed?1:max(1,Math.round(h/(k==='dorm'?3.4:isGlass?4.47:3.8))),step=h/floors;
  main.ground(p,h,'566370r',holes);
  if(shed)main.ground(p,h-.29,'353a47m',holes);
  // Open only the floor intersected by a mapped walk. Sample in local
  // metres so an oblique road also clears the inner face of a courtyard.
  const ceiling=min(step-.31,3.84),spans=[];
  function runs(len,inside,emit){
   const n=Math.ceil(len/.22);let start=null;
   for(let i=0;i<=n;i++){
    if(i<n&&inside((i+.5)*len/n)){if(start===null)start=i*len/n}
    else if(start!==null){emit(start,i*len/n);start=null}
   }
  }
  if(b.passages){
   const [x0,z0,x1,z1]=limits(p);
   for(const id of b.passages){
    const {p:line,w}=roadById.get(id);
    for(let j=1;j<line.length;j++){
     const a=line[j-1],b=line[j];
     if(max(a[0],b[0])<x0-6||min(a[0],b[0])>x1+6||max(a[1],b[1])<z0-6||min(a[1],b[1])>z1+6)continue;
     spans.push([a,b,w/2+.56])
    }
   }
   main.ground(p,ceiling,'868887s',holes);
   for(const [a,b,r]of spans){
    const len=between(a,b),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
    const pt=(d,y,t)=>[a[0]+dx*d-dz*t,y,a[1]+dz*d+dx*t];
    for(const s of [-1,1]){
     const t=r*s;
     runs(len,d=>{
      const [x,_,z]=pt(d,0,t);
      return inRing(x,z,p)&&!holes.some(ring=>inRing(x,z,ring))&&
        !spans.some(([l,q,w])=>l!==a&&nearLine(x,z,l,q)<w-.04)
     },(l,q)=>{
      main.poly([pt(l,0,t),pt(q,0,t),pt(q,ceiling,t),pt(l,ceiling,t)],'a49c8ds');
      extra.poly([pt(l,0,t),pt(q,0,t),pt(q,.48,t),pt(l,.48,t)].map(([x,y,z])=>[x+.02*s*dz,y,z-.02*s*dx]),'565b60s')
     })
    }
    for(let d=2.5;d<len;d+=5.8){
     const [x,_,z]=pt(d,0,0);
     if(inRing(x,z,p)&&!holes.some(ring=>inRing(x,z,ring)))extra.rod(pt(d,ceiling-.09,-.78),pt(d,ceiling-.09,.78),.058,lit,5)
    }
   }
  }
  let biggest=0,sign=null;
  for(const [j,ring] of [p,...holes].entries()){
   let sum=0;for(let i=0;i<ring.length;i++){const [x,z]=ring[i],[a,d]=ring[(i+1)%ring.length];sum+=x*d-z*a}
   const direction=(sum>0?1:-1)*(j===0?1:-1);
   for(let i=0;i<ring.length;i++){
    if(k==='library'&&j===0&&(i<23||i>=50))continue;
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
    if(l<.03)continue;
    const libraryBay=k==='library'&&!j&&i===36;
    const dx=(u-x)/l,dz=(v-z)/l,nx=dz*direction,nz=-dx*direction;
    // Only the two returns facing the courtyard are seen with Ten.
    const dormReturn=!j&&((name==='天佑斋14号楼'&&i===2)||(name==='天佑斋11号楼'&&i===3));
    if(dormReturn)tenWing((x+u)/2,(z+v)/2,Math.atan2(nx,nz),l,4,1420+i);
    const a=(d,y,o=0)=>[x+dx*d+nx*o,y,z+dz*d+nz*o];
    const openings=[];
    if(spans.length)runs(l,d=>spans.some(([q,t,w])=>nearLine(x+dx*d,z+dz*d,q,t)<w),
     (start,end)=>openings.push([start,end]));
    function slab(batch,d,w,y,h,o,color){
     if(libraryBay||dormReturn)return;
     const draw=(lo,hi,bottom,top)=>{
      if(hi>lo+.002&&top>bottom+.002)batch.poly([a(lo,bottom,o),a(hi,bottom,o),a(hi,top,o),a(lo,top,o)],color)
     };
     if(!openings.length||y>=ceiling)return draw(d,d+w,y,y+h);
     draw(d,d+w,ceiling,y+h);
     let left=d;
     for(const [lo,hi] of openings){
      draw(left,min(d+w,lo),y,min(y+h,ceiling));left=max(left,hi)
     }
     draw(left,d+w,y,min(y+h,ceiling))
    }
    const skin=tone(outer,.956+.074*rnd());
    if(!shed){
     slab(main,0,l,-.07,h+.07,0,skin);
     slab(main,0,l,.02,.651,.036,'685e5bs')
    }
    slab(main,0,l,h-.31,.48,.04,'544e51m');
    slab(main,0,l,h-.13,.093,.068,'ead9bdm');
    for(const [lo,hi] of openings){
     slab(main,lo,hi-lo,ceiling,.32,.14,'49555cm');
     slab(extra,lo,hi-lo,ceiling,.048,.161,lit)
    }
    if(l<2.3)continue;
    if(name==='7号教学楼'&&!j&&l>20){
     // South-west corner of Seven. Its blank service tower and the deep
     // white balcony runs are visible behind the museum's outdoor exhibits.
     const corner=i===1,start=0,extent=corner?l-10.83:l;
     const count=Math.round(extent/3.774),pitch=extent/count;
     const rail='d0d5d1m',lip='c0c0b9s';
     for(let floor=0;floor<6;floor++){
      const h=3.629*floor;
      slab(main,start,extent,h+.849,2.242,.142,'393331m');
      slab(main,start,extent,h+.718,.17,.22,lip);
      for(let j=0;j<count;j++){
       const u=j*pitch;
       slab(main,u+.077,pitch-.153,h+.94,2.099,.189,(j*7+floor*9)%11===0?'d4995fg':'537285g');
       for(let m=0;m<4;m++)slab(main,u+m*pitch/4,.061,h+.849,2.242,.271,rail);
       slab(extra,u+.029,pitch-.067,h+2.513,.082,.297,rail);
       if((j+floor)%2){
        slab(extra,u+.037,.863,h+.083,.534,.538,lip);
        for(let m=0;m<6;m++)slab(extra,u+.075,.623,h+.129+m*.072,.032,.562,'56585am')
       }
      }
      if(floor&&floor!==4){
       main.poly([a(start,h+.614,.214),a(extent,h+.614,.214),a(extent,h+.614,1.193),a(start,h+.614,1.193)],lip);
       slab(main,start,extent,h+.474,.179,1.214,rail);
       slab(main,start,extent,h+1.674,.074,1.214,rail);
       for(let u=.119;u<extent;u+=.267)slab(extra,u,.034,h+.616,1.076,1.214,rail)
      }
      if(corner){
       slab(main,l-4.143,1.273,h+.574,2.816,.07,'354455g');
       slab(main,l-4.244,.085,h+.489,2.943,.092,rail);
       slab(main,l-2.872,.064,h+.489,2.943,.092,rail);
       slab(main,l-4.176,1.321,h+2.361,.088,.119,rail);
       slab(main,l-9.99,2.722,h+.597,2.92,.081,'582f28b');
       slab(main,l-9.93,2.596,h+.661,.337,.088,'783e2eb')
      }
     }
     if(corner){
      slab(main,l-10.812,10.824,21.939,2.64,.019,skin);
      main.poly([a(l-10.819,24.546,.019),a(l,24.546,.019),a(l,24.546,-7.22),a(l-10.819,24.546,-7.22)],'695455s');
      for(let u of [l-10.821,l]){
       main.poly([a(u,21.962,0),a(u,24.563,0),a(u,24.563,-7.22),a(u,21.962,-7.22)],skin)
      }
      const [canvas,c]=cc(176,962);
      c.font='bold 140px '+song;c.fillStyle='#fff4df';c.shadowOffsetY=6;c.shadowOffsetX=3;c.shadowBlur=6;c.shadowColor='#3c190f';
      c.textAlign='center';for(const [m,t]of [...'7号教学楼'].entries())c.fillText(t,87,154+182*m,169);
      decal(canvas,1.53,7.943,...a(l-5.818,18.32,.221),Math.atan2(nx,nz),outdoor,236)
     }
     continue
    }
    const cols=max(1,Math.floor(l/(isGlass?4.34:3.76))),pitch=l/cols,sw=pitch*(isGlass?.872:.68);
    const front=k==='dorm'?z<80?1.09:.94:1;
    const entrance=~~(cols*.5);
    if(!j&&l*(1-.23*abs(nx))>biggest&&l>=12){biggest=l*(1-.23*abs(nx));sign={a,nx,nz,i:entrance,pitch,y:step}}
    if(shed){
     for(let j=0;j<=cols;j+=2)main.rod(a(j*pitch,0),a(j*pitch,h),.113,metal,5);
     continue
    }
    for(let f=0;f<floors;f++){
     const base=f*step;
     if(f)slab(main,0,l,base-.24,k==='dorm'?.282:.176,.078,k==='dorm'?'6d8491m':isGlass?'616674m':'ccbda7s');
     for(let n=0;n<cols;n++){
      const c=(n+.5)*pitch,d=c-sw*.5,door=f===0&&n===entrance&&l>12&&j===0;
      const low=base+(door?.09:isGlass?.37:.872),hh=base+step-.51-low;
      const lit=rnd()<(k==='sport'?.035:k==='dorm'?.24:k==='food'?.35:.122);
      const col=lit?pickA(['e9a05cg','ebb47cg','f5c990g','f0ad69g']):pickA(['33475bg','75869bg','4b5e73g','435b6cg']);
      // Keep the seeded window choices for the rest of the campus stable.
      if(libraryBay||dormReturn)continue;
      slab(main,d-.064,sw+.128,low-.061,hh+.121,.099,black);
      slab(main,d,sw,low,hh,.129,col);
      slab(extra,c-.041,.082,low,hh,.167,metal);
      slab(extra,d,sw,low+hh*.73,.073,.174,metal);
      if(courtyard&&!door&&l>17&&f>0){
       // Recessed slab returns, downpipes, external air conditioners.
       extra.poly([a(d-.43,base,.02),a(d-.43,base+step,.02),a(d-.43,base+step,.736),a(d-.43,base,.736)],'c2c6c4s');
       if(n%3===2)extra.rod(a(d-.34,base,.83),a(d-.34,base+step,.83),.052,'99a2a3m',5);
       if((n+f)%4===0){
        slab(extra,d+.13,.847,base+2.121,.599,.854,'d7dad5m');
        for(let e=0;e<5;e++)slab(extra,d+.221,.566,base+2.2+e*.095,.039,.867,'778489m')
       }
      }
      if(door&&!openings.some(([lo,hi])=>d+sw+.31>lo&&d-.31<hi)){
       slab(main,d-.27,sw+.54,low+hh,.45,.29,'195054m');
       extra.poly([a(d-.31,low+hh,.08),a(d+sw+.31,low+hh,.08),a(d+sw+.31,low+hh,1.31),a(d-.31,low+hh,1.31)],'566a70m');
       slab(extra,d-.31,sw+.62,low+hh,.107,1.31,'f3c47be')
      }else if(k==='dorm'){
       extra.poly([a(d-.5,base+.23,.02),a(d+sw+.5,base+.23,.02),a(d+sw+.5,base+.23,.744),a(d-.5,base+.23,.744)],'b3a89cs');
       slab(extra,d-.5,sw+1,base+.196,.313,.745,'798e9bs');
       slab(extra,d-.5,sw+1,base+1.22,.087,.736,metal);
       for(let r=0;r<6;r++)slab(extra,d-.291+r*(sw+.82)/6,.051,base+.46,.76,.737,metal)
      }else{
       slab(extra,d-.15,sw+.3,low-.135,.096,.186,'e3cbb3s');
       if(isGlass)slab(extra,d-.219,.177,base,step,.241,'ecd5b8s')
      }
     }
    }
   }
  }
  if(sign&&name&&!shed&&k!=='library'){
   const {a,nx,nz,i,pitch,y}=sign;
   const q=a((i+.5)*pitch,y-.304,.339),w=min(4.4,pitch*.89);
   decal(plate(name.replace('天佑斋','').replace('号楼','栋'),'',null,'#fff5cd',6.32),w,.417,...q,Math.atan2(nx,nz),outdoor,53)
  }
  main.build(name||k,outdoor,k==='small'?168:k==='library'?710:520);
  extra.build('近景 '+name,outdoor,156)
 }
 for(const [i,b] of plan.buildings.entries())if(!['天佑斋10号楼','3号教学楼'].includes(b.n)&&!['arena','stand','museum','innovation'].includes(b.k))facade(b.n,b,i);
 // Painted steel, cast stone bollards, traffic markings, recessed bus shelters.
 for(const s of [-1,1]){
  for(const q of [12.5,14.5,19.5,24.5,26.5]){
   const x=-10.5,z=s*q;
   metalwork.rod([x,0,z],[x,.821,z],.117,black,10);
   metalwork.rod([x,.617,z],[x,.713,z],.121,brass,10);
   lockAt(x,z,.64)
  }
  for(const x of [2.5,5.5,8.5,11.5]){
   metalwork.box(x,.36,12.5*s,.344,.72,.344,metal);
   metalwork.box(x,.669,12.5*s,.353,.088,.353,lit);
   lockAt(x,12.5*s,.617)
  }
  for(let i=4;i<21;i++){
   let x=24+i*16.57;
   for(let k of [3.22,10.98])metalwork.box(x,.041,s*k,14.05,.018,.114,'dad6bbm');
   if(i%3===0){
    const b=x+2.941,z=7.42*s,dir=s;
    metalwork.box(x,.046,z,5.34,.013,.158,'f6e9c1s');
    metalwork.poly([[x+3.5*dir,.056,z],[x+1.43*dir,.056,z-.613],[x+1.43*dir,.056,z+.613]],'f8eed1s')
   }
  }
  for(let l=0;l<6;l++){
   const z=s*(27+l*3.2);
   metalwork.box(-3.9,.912,z,.223,1.819,.22,metal);
   for(let y of [.26,1.53])metalwork.box(-3.91,y,z+s*1.6,.076,.074,3.22,metal);
   for(let j=0;j<15;j++)metalwork.box(-3.91,.868,z+s*.211*j,.039,1.54,.036,black)
  }
 }
 for(let j=-13;j<14;j++){
  metalwork.box(34.31,.039,-2.03+j*1.28,6.659,.018,.663,'ece3d6s')
 }
 for(const s of [-1,1]){
  metalwork.box(51.3,.043,-2.03+17.332*s,56.01,.015,.157,'e7deb8m');
  metalwork.box(26.62,.042,-2.03+8.519*s,.42,.014,16.625,'efe6c9m');
  for(let j=0;j<6;j++)metalwork.box(42.34+7.13*j,.043,-2.03+8.861*s,4.127,.021,.16,'e7dfbfs');
  for(let j=0;j<2;j++)metalwork.box(j?59.53:18.92,.049,-2.03+s*.159,j?40.16:19.33,.019,.136,'dfac5cm')
 }
 {
  const p=85.6;metalwork.box(p,.084,0,18.81,.171,5.38,'a2988es');
  metalwork.box(p,.201,0,18.539,.12,4.921,'4e692cf')
 }
 for(const [x,z,dir,top,lower,yaw]of [
  [78.6,13.8,-1,'扬华大道　↑','天佑斋　→',east],
  [115,16.4,-1,'犀　湖　↑','南　区　→',east],
  [225,13,-1,'体育馆　←','天佑斋　→',east],
  [310,12,-1,'犀　湖　↑','鸿哲斋　→',east],
  [394,-18,1,'←　图书馆','X 桥　→',east],
  [239,43,1,'鸿哲斋　↑','10 栋　→',east],
  [382,122,1,'X 桥　↑','←　银杏大道',east],
  [24,111,-1,'三食堂　↑','←　天佑斋',PI],
  [95,109,-1,'12 栋　↑','三食堂　→',east],
  [176.8,135.3,-1,'十一栋　↑','←　天佑斋 10 栋',east]
 ]){
  metalwork.rod([x,0,z],[x,3.818,z],.069,metal);metalwork.rod([x,0,z],[x,.31,z],.111,black);
  for(let j=0;j<2;j++){
   const front=yaw===east,di=dir*.886;
   const a=front?x:x+di,q=front?z+di:z;
   metalwork.box(a,3.537-j*.569,q,front?.145:2.294,.52,front?2.294:.145,metal);
   decal(plate(j?lower:top,'',j?'#214946':'#1c4359','#f2ebd0',4.62),2.297,.508,a-(front?.077:0),3.537-j*.569,q-(front?0:.077),yaw)
  }
  lockAt(x,z,.84)
 }
 metalwork.build('扬华大道 · 路标与门前广场',outdoor,460);
 const bridges=plan.roads.filter(e=>e.b);
 // An X is one crossing. Trim both rails against the other deck at the joint.
 const isX=r=>r.p.some(([x,z])=>abs(x-462.4)<.03&&abs(z-129.15)<.03);
 const junction=bridges.filter(isX);
 for(const road of bridges){
  const rail=new Batch(),arr=road.p,w=road.w+.728,xBridge=isX(road),rain=arr[0][1]>245&&arr[0][1]<302&&arr[0][0]>405;
  const blue=abs(arr[0][1]-398.53)<1;
  const steel=blue?'357594m':xBridge?'a8bcc4m':rain?'808c8dm':'636d6dm',cap=blue?'4e9cc4m':xBridge?'5a5854m':'5e5c57m';
  for(let j=1;j<arr.length;j++){
   let [a,b]=arr[j-1],[c,d]=arr[j],dx=c-a,dz=d-b,mag=Math.hypot(dx,dz)||1;
   const at=(t,y=0,lat=0)=>[a+t*dx-lat*dz/mag,y,b+t*dz+lat*dx/mag];
   const strip=(i,l,h,v,col)=>rail.poly([at(i,h,v),at(i,h,-v),at(l,h,-v),at(l,h,v)],col);
   strip(-.04/mag,1+.04/mag,.146,w*.5,xBridge?'ac9b86s':rain?'a39d93s':'aa9271w');
   for(let m=.2;m<mag;m+=1.48)strip(m/mag,(m+.023)/mag,.15,w*.5,'706659s');
   for(const k of [-1,1]){
    const z0=w*.494*k;
    const under=at(0,-.024,z0),end=at(1,-.024,z0);
    rail.poly([at(0,.146,z0),under,end,at(1,.146,z0)],steel);
    const crossed=t=>{
     if(!xBridge)return false;
     const [x,_,z]=at(t,0,z0);
     return junction.some(r=>r!==road&&r.p.slice(1).some((q,i)=>nearLine(x,z,q,r.p[i],q)<2.52))
    };
    let segments=xBridge?Math.ceil(mag/.29):1;
    let lo=null;
    for(let n=0;n<=segments;n++){
     const on=n<segments&&!crossed((n+.5)/segments);
     if(on&&lo===null)lo=n/segments;
     if(on||lo===null)continue;
     const hi=n/segments;
     if((hi-lo)*mag>.32){
      for(const h of [.256,.58,.806,1.214])rail.rod(at(lo,h,z0),at(hi,h,z0),h>1?.062:.025,h>1?cap:steel,6);
      const count=Math.ceil((hi-lo)*mag/1.86);
      for(let m=0;m<=count;m++){
       const t=mix(lo,hi,m/count);
       rail.rod(at(t,.117,z0),at(t,1.219,z0),.059,steel);
       if(m%3===0)rail.box(...at(t,1.137,z0),.136,.077,.146,'ffe6b1e');
      }
     }
     lo=null
    }
   }
  }
  rail.build('桥面与护栏',outdoor,rain||xBridge?352:204)
 }
 // Paired structural arches spring from the inner decks, not above the water.
 for(const r of bridges.filter(q=>abs(q.p[0][1]-265.78)<.1||abs(q.p[0][1]-280.65)<.1)){
  const [[x,z],[u,v]]=r.p,k=z<270?1:-1;
  const at=(t,off=0)=>[mix(x,u,t)+.129*k*1.973,.201+11.93*4*t*(1-t)+off,mix(z,v,t)+k*1.973];
  for(let j=0;j<40;j++){
   const a=at(j/40),b=at((j+1)/40);
   rail.rod(a,b,.424,'b54133m',10);
   rail.rod(at(j/40,.53),at((j+1)/40,.53),.074,'db5546m',6);
   if(j%2===0&&j>0)rail.rod(a,[a[0],.16,a[2]],.044,'c4c7c9m',6)
  }
  for(const p of [at(0),at(1)])rail.box(p[0],.43,p[2],1.56,.828,1.467,'978c83s')
 }
 rail.build('虹桥 · 红拱',outdoor,485);

 // The axial stair, porch and two galleries are separate from the
 // waterside reading terrace. Local +d points straight at the flag.
 {
  const f=libraryPorch,b=new Batch(),trim=new Batch(),hedge=new Batch(),r=seeded(13006);
  const white='dfddd5s',cream='eeece4s',grey='999b9cs',steel='899498m',dark='323e47m';
  const slate='636970s',stone='989493s',lip='b8b4ads',mark='3e4146s',top=libraryRise(-stairTop);
  const span=stairSide*2;
  // Stone cores share their tread spacing with the smooth walking slope.
  for(const [j,start] of stairStarts.entries()){
   const rise=libraryRise(-start-stairRun);
   for(let k=0;k<12;k++){
    const front=-start-k*stairRun/12,h=libraryRise(front-stairRun/12);
    b.box(0,h/2,front-.165,span,h,.331,stone);
    trim.box(0,h-.016,front-.154,span,.034,.332,lip);
    trim.box(0,h-.063,front+.006,span,.023,.014,'6d6864s');
    for(const s of [-1,1])for(const offset of [11.22,21.46]){
     const w=offset>18?.453:.641;
     b.box(offset*s,h-.074,front-.156,w,.157,.353,mark)
    }
    for(let i=-9;i<=9;i++)trim.box(i*2.293+(k%2)*.682,h+.003,front-.162,.011,.006,.318,'776f69s')
   }
   if(j!==2)b.box(0,rise*.5,-start-stairRun-.65,span,rise,1.301,lip);
   const toe=-start-.062,heel=toe-stairRun+.118;
   // Low, clipped shrubs follow each flight in a stone planting trough.
   const point=(u,y,d)=>[u,libraryRise(d)+y,d];
   for(const x of [-.894,.894]){
    b.poly([point(x,.015,toe),point(x,.47,toe),point(x,.47,heel),point(x,.015,heel)],slate);
    const a=x-Math.sign(x)*.129;
    b.poly([point(x,.47,toe),point(a,.47,toe),point(a,.47,heel),point(x,.47,heel)],grey)
   }
   for(const q of [toe,heel])b.poly([point(-.894,0,q),point(.894,0,q),point(.894,.47,q),point(-.894,.47,q)],slate);
   b.poly([point(-.83,.391,toe),point(.83,.391,toe),point(.83,.391,heel),point(-.83,.391,heel)],'3f5234f');
   for(let m=0;m<13;m++)for(let k=0;k<5;k++){
    const d=mix(toe,heel,(m+.5)/13),u=(k-2)*.291+.036*r(),h=libraryRise(d);
    const tint=tone('435a30f',.78+r()*.409);
    hedge.rod([u,h+.375,d],[u,h+.726+r()*.053,d],.232,tint,6,.188);
    for(let q=0;q<3;q++){
     const t=r()*TAU,dx=u+.152*cos(t),z=d+.153*sin(t);
     hedge.rod([dx,h+.62,z],[dx,h+.821+r()*.047,z],.112,tone(tint,.844+r()*.45),5,.065)
    }
   }
  }
  b.box(0,top*.5,-17.048,span,top,5.151,'ada9a3s');
  for(const s of [-1,1]){
   const outer=s*22.394,inner=s*21.774;
   const run=[0,-3.96,-5.26,-9.22,-10.52,-stairTop,-19.3];
   for(let i=1;i<run.length;i++){
    const a=run[i-1],v=run[i],up=(u,d,h)=>[u,d===0?h:libraryRise(d)+h,d];
    for(const u of [inner,outer])b.poly([[u,0,a],[u,0,v],up(u,v,.824),up(u,a,.824)],grey);
    b.poly([up(inner,a,.824),up(inner,v,.824),up(outer,v,.824),up(outer,a,.824)],lip);
    const rail=(d,h)=>up(s*22.058,d,h);
    b.rod(rail(a,1.039),rail(v,1.039),.059,'d2d6d4m',8);
    for(let j=0;j<3;j++){
     const t=mix(a,v,j/3);
     trim.rod(rail(t,.814),rail(t,1.042),.032,steel,6)
    }
    if(i%2===1)trim.box(s*21.742,libraryRise(v)+.431,v-.091,.025,.116,.319,'e1d4bce')
   }
   b.box(s*22.084,.405,.008,.622,.826,.059,grey)
  }
  // Slightly bowed, stone-clad outer frame with three long open slots.
  const setback=u=>-14.986-.00256*u*u;
  function ribbon(a,v,y,h,d,depth,color){
   const count=Math.ceil((v-a)/1.541);
   const pt=(t,q,k)=>[t,q,setback(t)+k];
   for(let j=0;j<count;j++){
    const l=mix(a,v,j/count),u=mix(a,v,(j+1)/count);
    for(const k of [d,d-depth])b.poly([pt(l,y,k),pt(u,y,k),pt(u,y+h,k),pt(l,y+h,k)],color);
    for(const q of [y,y+h])b.poly([pt(l,q,d),pt(u,q,d),pt(u,q,d-depth),pt(l,q,d-depth)],color);
    for(const q of [y+.8,y+1.6,y+2.4])if(q<y+h)trim.poly([pt(l,q,d+.012),pt(u,q,d+.012),pt(u,q+.018,d+.012),pt(l,q+.018,d+.012)],'a9a9a7s');
    trim.poly([pt(l,y,d+.012),pt(l+.014,y,d+.012),pt(l+.014,y+h,d+.012),pt(l,y+h,d+.012)],'aaa9a6s')
   }
   for(const u of [a,v])b.poly([pt(u,y,d),pt(u,y+h,d),pt(u,y+h,d-depth),pt(u,y,d-depth)],color)
  }
  ribbon(-37.61,37.61,23.427,3.403,0,1.247,white);
  ribbon(-37.69,37.69,26.831,.121,.063,1.335,cream);
  ribbon(-37.61,37.61,19.788,1.461,0,1.244,white);
  ribbon(-34.116,34.116,19.644,.142,-.043,1.061,steel);
  for(const s of [-1,1]){
   for(const u of [9.41,11.09]){
    const d=setback(u);
    b.box(s*u,(top+24.96)/2,d-.471,1.104,24.96-top,1.392,white);
    b.box(s*u,top+.267,d-.471,1.197,.538,1.512,'aaa9a3s');
    for(let j=1;j<=16;j++)trim.box(s*u,top+.8*j,d+.234,1.101,.016,.014,'a1a3a0s')
   }
   for(const u of [7.79,16.72]){
    const q=[s*u,top,-17.61];
    b.rod(q,[q[0],19.91,q[2]],.477,'d3d1cbs',18);
    b.rod(q,[q[0],top+.33,q[2]],.536,grey,18);
    for(let k=1;k<11;k++)trim.rod([q[0],top+k*1.106,q[2]],[q[0],top+k*1.106+.022,q[2]],.481,'999995s',16)
   }
   const u=s*35.142;
   b.box(u,13.021,-19.477,5.056,26.057,2.854,white);
   b.box(s*34.57,15.15,-17.994,.547,15.81,.146,dark);
   b.box(s*35.94,4.167,-17.942,3.049,8.334,.253,'727678s');
   for(let k=0;k<19;k++)trim.box(u,8.563+k*.767,-18.041,4.928,.017,.046,'a1a3a0s')
  }
  for(let j=-13;j<=13;j++){
   const u=j*2.37,d=setback(u),depth=24+d;
   b.box(u,22.708,d-depth*.5-.413,.332,1.404,depth,'47525bm');
   trim.box(u+.313,23.107,d-depth*.5,.092,.107,depth-.66,steel)
  }
  b.box(0,23.649,-24.52,67.43,6.127,1.295,'52616cm');
  b.box(0,22.584,-23.83,65.96,2.346,.26,'344b59g');
  b.box(0,27.041,-25.96,55.81,.777,9.852,'737e86m');
  b.rod([-27,27.023,-21.62],[27,27.023,-21.62],.691,'818b90m',16);
  for(const s of [-1,1]){
   b.box(s*19.5,28.062,-25.256,7.283,1.896,5.527,'c2c4c2s');
   b.box(s*19.5,28.258,-22.413,5.447,.901,.144,'556b79g')
  }
  // The dark recessed front is visible between the pairs of pale piers.
  function glazing(u,y,d,w,h,count){
   const pitch=w/count;
   b.box(u,y,d-.121,w,h,.238,dark);
   for(let i=0;i<count;i++){
    const x=u-w/2+pitch*(i+.5);
    b.box(x,y,d,pitch-.067,h-.102,.054,['435966g','334b5bg','476373g','3e5362g'][i%4]);
    trim.box(x-pitch*.5,y,d+.036,.052,h,.105,steel)
   }
   for(const k of [-.5,.236,.5])b.box(u,y+k*h,d+.034,w,.08,.118,steel)
  }
  b.box(0,10.295,-19.892,45.02,20.592,1.531,slate);
  b.box(0,17.827,-17.422,45.03,4.19,4.12,'676e74m');
  glazing(0,19.193,-15.319,44.637,.789,30);
  for(let j=-15;j<=15;j++)trim.box(j*1.445,17.193,-15.348,.025,2.941,.034,'41474bm');
  for(let j=0;j<=3;j++)trim.box(0,15.792+j*.962,-15.344,44.68,.026,.044,'41474bm');
  // Shallow coffers above the public landing.
  for(let j=-8;j<=8;j++)for(let n=0;n<2;n++){
   const x=j*2.615,d=-16.42-1.765*n;
   trim.box(x,15.696,d,2.19,.074,1.431,'444e55m');
   trim.box(x,15.65,d,1.87,.053,1.115,'596873m');
   if(j%2===0)trim.box(x,15.614,d,.687,.029,.137,'ffefc8e')
  }
  glazing(0,13.964,-19.04,44.02,3.465,26);
  glazing(0,top+2.362,-19.027,44.03,4.729,32);
  b.box(0,11.193,-18.91,44.1,1.499,.43,'666e72m');
  b.box(0,10.531,-18.55,14.29,.362,.605,'e2e1d4s');
  trim.box(0,10.409,-18.238,14.15,.138,.034,'ffebc7e');
  for(const s of [-1,1]){
   for(let k=0;k<3;k++){
    const x=s*(1.176+2.364*k);
    trim.box(x,top+3.222,-18.805,2.384,.112,.213,steel);
    trim.box(x,top+1.621,-18.82,.053,3.23,.14,steel);
    trim.box(x+s*1.148,top+1.62,-18.819,.089,3.246,.163,steel);
    for(const t of [-1,1]){
     trim.box(x+t*.582,top+1.044,-18.729,1.13,.094,.016,'b3c0bcm');
     trim.rod([x+t*.107,top+.875,-18.671],[x+t*.107,top+1.722,-18.671],.031,cream,6)
    }
   }
   for(let j=0;j<=8;j++)trim.box(s*j*2.421,top+.004,-16.808,.018,.007,4.552,'827774s');
   for(let j=0;j<5;j++)trim.box(s*10.831,top+.005,-15.007-j*.908,21.68,.007,.018,'827774s');
   // Flanking galleries step inward on the top floor, behind the stone fascia.
   const u=s*27.466;
   b.box(s*29.96,6.342,-15.668,15.13,12.684,6.579,slate);
   b.box(u,16.207,-17.667,10.336,7.381,3.122,'657076s');
   for(const y of [3.35,9.425,17.394])glazing(u,y,y>14?-16.012:-12.28,10.196,3.196,8);
   for(const y of [.61,6.614,12.611])b.box(u,y,-12.223,10.487,.379,.509,'919796s');
   for(const y of [7.08,13.08]){
    for(const x of [-4.851,-2.42,0,2.42,4.851])trim.box(u+x,y+.483,-11.976,.041,.965,.039,steel);
    for(const h of [.415,.96])trim.box(u,y+h,-11.976,9.768,.045,.051,steel)
   }
   b.box(s*34.981,6.911,-15.069,4.936,13.779,5.736,'71767bs');
   b.box(s*34.981,14.882,-16.239,4.936,2.162,3.389,'71767bs');
   for(let j=1;j<14;j++)trim.box(s*34.981,j*.987,-12.194,4.933,.016,.034,'484f56s')
  }
  b.box(-25.431,8.711,-11.727,5.744,17.429,1.651,'565d62s');
  for(let j=1;j<17;j++)trim.box(-25.431,j*1.005,-10.893,5.746,.027,.033,'3b4349s');
  for(let j=-1;j<=1;j++)trim.box(-25.431+j*1.699,8.745,-10.891,.022,17.367,.041,'3b4349s');
  const [letters,c]=cc(412,1344);
  c.font='bold 353px '+song;c.textAlign='center';c.textBaseline='middle';
  for(const [i,k] of [...'圖書館'].entries()){
   c.fillStyle='#372d1c';c.fillText(k,198,207+i*391);
   c.fillStyle='#f2ca75';c.fillText(k,207,197+i*391)
  }
  c.font='bold 118px Georgia';c.fillStyle='#c6b594';c.fillText('Library',206,1259,392);
  decal(letters,2.596,8.388,...f.point(-25.43,8.85,-10.855),f.yaw,outdoor,234);
  const librarySign=plate('图 书 馆','L I B R A R Y','#234240','#f3dcaa',4.85,true);
  for(const side of [-1,1]){
   const u=side*3.54;
   trim.box(u,top+3.59,-18.84,2.287,.524,.116,'20332em');
   decal(librarySign,2.211,.457,...f.point(u,top+3.59,-18.771),f.yaw,outdoor,44,false)
  }
  // A small shield set into the glazed transom, as seen from the steps.
  const [shield,ink]=cc(316,364);
  ink.beginPath();ink.moveTo(16,60);ink.quadraticCurveTo(158,-27,300,60);
  ink.lineTo(300,186);ink.quadraticCurveTo(299,286,158,349);
  ink.quadraticCurveTo(17,286,16,186);ink.closePath();ink.fillStyle='#253847';ink.fill();
  ink.strokeStyle='#bec7bf';ink.lineWidth=12;ink.stroke();
  ink.fillStyle='#bec7bf';ink.fillRect(15,152,285,9);ink.fillRect(154,38,8,287);
  for(const s of [-1,1])for(const j of [1,2,3]){
   ink.fillRect(152+s*33*j,218,11,61-8*j);
   ink.beginPath();ink.moveTo(158+s*28,133);ink.lineTo(158+s*107,69);ink.lineTo(158+s*107,132);ink.stroke()
  }
  ink.font='bold 41px Georgia';ink.textAlign='center';ink.fillText('1 8 9 6',158,204);
  b.box(0,13.659,-18.856,2.985,3.712,.396,'41494dm');
  decal(shield,2.129,2.521,...f.point(0,13.593,-18.626),f.yaw,outdoor,167);
  installSite(b,'图书馆正门 · 三段宽阶与石框',f.x,f.z,f.yaw,485);
  installSite(trim,'图书馆正门 · 门窗、石缝和扶手',f.x,f.z,f.yaw,133);
  installSite(hedge,'图书馆正门 · 阶间绿篱',f.x,f.z,f.yaw,104)
 }
 // Outlying destinations use the same ground coordinates as the navigation raster.
 function installSite(batch,name,x,z,yaw,limit=205){
  const mesh=batch.build(name,outdoor,limit);
  mesh.geometry.rotateY(yaw);mesh.geometry.translate(x,0,z);mesh.geometry.computeBoundingSphere();
  records.at(-1).x=x;records.at(-1).z=z
 }
 const siteAt=(x,z,t)=>(u,h,d)=>[x+cos(t)*u+sin(t)*d,h,z-sin(t)*u+cos(t)*d];
 const siteBlock=([x,_,z],r)=>lockAt(x,z,r);
 // The centre's open court sits between the teaching wing and the
 // auditorium. Only their two floor plates touch the walking surface.
 if(outlineByName['大学生创新创业教育中心']&&outlineByName['双创中心多功能厅']){
  const wing=outlineByName['大学生创新创业教育中心'],aud=outlineByName['双创中心多功能厅'];
  const shell=new Batch(),trim=new Batch();
  const ash='51555as',cream='e6dfd0s',shade='8b8882s',rust='a14d39b',frame='344550m';
  function centreWall([x,z],[a,b],i,h,hall){
   const length=Math.hypot(a-x,b-z),dx=(a-x)/length,dz=(b-z)/length;
   const P=(t,y,d)=>[x+t*dx+d*dz,y,z+t*dz-d*dx];
   const lake=dz>.43,court=hall?i===5:i>=2&&i<=5;
   const sign=hall?i===0:i===1;
   const n=Math.round(length/3.84),pitch=length/n,floors=hall?3:5,step=(h-6)/floors;
   function panel(batch,l,r,y,top,d,c){
    batch.poly([P(l,y,d),P(r,y,d),P(r,top,d),P(l,top,d)],c)
   }
   function shelf(y,thickness,d,c){
    panel(shell,0,length,y,y+thickness,d,c);
    for(const t of [y,y+thickness])shell.poly([P(0,t,0),P(length,t,0),P(length,t,d),P(0,t,d)],t===y?shade:c)
   }
   panel(shell,0,length,-.08,6,0,ash);
   panel(shell,0,length,6,h,0,'2e404cg');
   shelf(5.64,.36,court?1.6:.91,cream);
   shelf(h-.51,.51,lake?1.18:.68,cream);
   for(let j=1;j<floors;j++)shelf(5.59+step*j,.42,court?1.47:.28,court&&j%2?rust:shade);
   for(let j=0;j<n;j++){
    const t=j*pitch,w=t+pitch,door=(sign||court)&&abs(j+.5-n/2)<1.61;
    if(door||j%3!==0){
     panel(shell,t+.17,w-.17,door?.04:.84,4.18,.056,door?'886f57g':'37495ag');
     const m=t+pitch*.5;
     panel(trim,m-.038,m+.038,door?.04:.8,4.19,.089,frame);
     panel(trim,t+.14,w-.14,3.15,3.24,.09,frame);
     if(door)for(const s of [-1,1])trim.rod(P(m+s*.11,.88,.135),P(m+s*.11,1.56,.135),.026,brass,5)
    }
    for(let k=0;k<floors;k++){
     const y=6+k*step,litPane=(j*5+k*3+i*7)%17===2;
     if(litPane)panel(shell,t+.11,w-.11,y+.34,y+step-.66,.042,'c89058g');
     panel(trim,t+pitch*.5-.043,t+pitch*.5+.043,y,y+step-.43,.086,frame);
     panel(trim,t,w,y+step-1.19,y+step-1.1,.1,frame);
     if(court)panel(trim,t,w,y+.81,y+.94,1.425,frame)
    }
    // Deep, closely spaced stone fins turn towards the water. Their
    // reveals remain legible across the lake without a texture atlas.
    const count=lake&&!court?3:1;
    for(let k=0;k<count;k++){
     const l=t+pitch*k/count,r=l+(k?.129:.36),d=lake&&!court?1.06:.48;
     panel(shell,l,r,5.96,h-.31,d,cream);
     for(const e of [l,r])shell.poly([P(e,5.96,0),P(e,h-.31,0),P(e,h-.31,d),P(e,5.96,d)],k?shade:'c3baafs')
    }
   }
   if(sign){
    const str=hall?'多 功 能 厅':'大学生创新创业教育中心';
    decal(plate(str,'',null,'#ffe7bd',hall?6:12),hall?6.9:13.8,1.11,...P(length*.5,4.95,.096),Math.atan2(dz,-dx),outdoor,144)
   }
  }
  for(const block of [wing,aud]){
   const hall=block===aud,{p,h}=block,top=hall?h-8:h;
   for(let j=0;j<p.length;j++)centreWall(p[j],p[(j+1)%p.length],j,top,hall);
   shell.ground(p,top,'606a73r');
   if(!hall)continue;
   // Layered roof, set back from the six-sided hall in three folds.
   let lower=p,y=top;
   for(const [scale,rise,c] of [[.85,2.2,'87929cm'],[.84,.89,'42586bg'],[.61,3.61,'a5aeb5m'],[.61,1.3,cream]]){
    const ring=p.map(([x,z])=>[mix(block.c[0],x,scale),mix(block.c[1],z,scale)]);
    for(let i=0;i<p.length;i++){
     const j=(i+1)%p.length,pt=([x,z],h)=>[x,h,z];
     shell.poly([pt(lower[i],y),pt(lower[j],y),pt(ring[j],y+rise),pt(ring[i],y+rise)],c);
     trim.rod(pt(lower[i],y+.042),pt(ring[i],y+rise+.042),.062,frame,5)
    }
    lower=ring;y+=rise
   }
   shell.ground(lower,h,'657583r')
  }
  // Span the narrow neck of the court at second-floor level.
  const x=287,z=-370,span=16;
  shell.box(x,5.99,z,5.76,.48,span,rust);
  shell.box(x,8.06,z,5.24,3.7,span,'425b69g');
  shell.box(x,10.1,z,5.77,.43,span,cream);
  for(const s of [-1,1]){
   shell.box(x+s*2.69,6.51,z,.21,.63,span,rust);
   for(let i=-7;i<=7;i++)trim.box(x+s*2.65,8.24,z+i,.099,3.27,.074,frame)
  }
  shell.build('双创中心 · 平台教室与多功能厅',outdoor,630);
  trim.build('双创中心 · 窗框与金属收边',outdoor,178)
 }
 for(const [name,x,z,yaw,sign,accent]of [
  ['粟　园',85.95,147.68,1.54,'第 三 食 堂','#843e32'],
  ['综合楼',869.12,-211.89,-.021,'西 南 交 通 大 学','#233d52'],
  ['第 八 教 学 楼',550.23,-395.53,.145,'教 学 区','#214453'],
  ['工程训练中心',1123.52,-166.76,-.195,'A　座','#304c5d']
 ]){
  const b=new Batch(),pt=siteAt(x,z,yaw),restaurant=name==='粟　园',office=name==='综合楼';
  const pale='d9d1bds',dark=restaurant?'76332aw':office?'283b53m':'214554m';
  for(let i=0;i<4;i++){
   b.box(0,.063+.129*i,2,16.787-i*.638,.131,6.41-i*.85,office?'a3a09cs':'a9a59cs');
   b.box(0,.109+.129*i,5.22-i*.43,16.766-i*.638,.025,.043,'dcd6c8s')
  }
  b.box(0,2.354,.509,14.353,4.614,.893,dark);
  for(let i=-4;i<=4;i++){
   const u=i*1.412;
   b.box(u,2.5,1.069,1.35,3.94,.118,restaurant&&i%3!==0?'ebad67g':i%4===0?'6486a3g':'354969g');
   b.box(u+.67,2.45,1.172,.068,4.04,.129,'8e9896m');
   b.box(u,3.43,1.188,1.476,.073,.114,'bdc5bbm');
   if(abs(i)<2)b.box(u+.432,1.759,1.246,.095,.714,.081,brass)
  }
  b.box(0,4.58,2.232,16.78,.366,4.85,dark);
  b.box(0,5.407,4.25,15.207,1.79,.669,dark);
  b.box(0,6.297,4.303,15.41,.086,.77,brass);
  b.box(0,4.427,4.639,15.521,.076,.145,lit);
  for(let j=-6;j<=6;j++){
   b.box(j*1.211,4.37,2.925,.112,.06,3.52,'b27a4cw');
   if(j%2===0)b.box(j*1.208,4.33,3.951,.3,.1,.12,lit)
  }
  for(const s of [-1,1]){
   for(const m of [5.159,7.119]){
    b.box(s*m,2.348,3.832,.624,4.31,.62,pale);
    b.box(s*m,.518,3.823,.795,1.001,.854,metal);
    b.box(s*m,3.222,4.148,.221,.985,.112,dark);
    b.box(s*m,3.221,4.229,.163,.791,.099,lit);
    siteBlock(pt(s*m,0,3.835),.946)
   }
   if(office){
    for(let k=0;k<6;k++){
     let u=s*(8.55+k*1.606);
     b.box(u,14.388,.545,.237,28.68,1.41,'b7af9fs');
     b.box(u,14.388,1.284,.089,28.68,.078,brass)
    }
   }else{
    b.box(s*8.73,1.276,2.851,1.512,1.39,.193,metal);
    for(const a of [-1,1])b.box(s*8.73+a*.491,.34,2.852,.096,.654,.218,metal);
    b.box(s*8.73,2.013,2.938,1.749,.124,.395,dark);
    for(let k=0;k<4;k++){
     b.box(s*8.73+(k-1.5)*.313,1.329,2.988,.293,1.089,.088,['d6bb87','e7dfb1','a4502f','47808f'][k]);
     for(let j=0;j<6;j++)b.box(s*8.73+(k-1.5)*.313,1.614-j*.077,3.051,.197,.023,.042,'644232')
    }
    siteBlock(pt(s*8.73,0,2.986),1.056)
   }
   if(restaurant){
    for(let k=0;k<3;k++){
     let u=s*(2.56+k*.881);
     b.rod([u,4.45,4.059],[u,3.936,4.059],.023,brass);
     b.rod([u,3.998,4.059],[u,3.694,4.059],.191,'9f2d20',9,.317);
     b.rod([u,3.693,4.059],[u,3.406,4.059],.318,'dd5632',9,.184);
     b.rod([u,3.406,4.059],[u,3.315,4.059],.129,lit)
    }
   }
  }
  decal(plate(name,sign,accent,'#ffe4ae',7.41,true),9.68,1.512,...pt(0,5.401,4.641),yaw);
  installSite(b,name,x,z,yaw,295)
 }
 {
  const b=new Batch(),x=1398.36,z=-34.91,yaw=east-.205,pt=siteAt(x,z,yaw);
  for(const s of [-1,1]){
   b.box(10.209*s,3.586,0,2.204,7.161,3.633,'a5583fb');
   for(let j=0;j<10;j++)b.box(10.209*s,.313+j*.731,0,2.268,.033,3.716,'debf9as');
   b.box(10.2*s,.517,0,2.573,1.067,4.128,'4e545em');
   b.box(10.2*s,6.936,.034,2.558,.368,4.02,'d5bd95s');
   for(const a of [-1,1])b.box(10.209*s+a*.501,3.552,1.856,.124,3.347,.15,lit);
   siteBlock(pt(10.2*s,0,0),1.537)
  }
  b.box(0,7.314,0,23.491,.391,4.177,'304350m');
  b.box(0,6.514,1.243,18.455,1.543,.68,'5e382dw');
  b.box(0,5.772,1.516,18.5,.058,.153,lit);
  decal(plate('西 南 交 通 大 学　·　东 门','',null,'#ffe2a4',10.188,true),13.886,1.342,...pt(0,6.438,1.649),yaw);
  installSite(b,'东门',x,z,yaw,409)
 }


 for(const {x,z,w,h,t} of minis){
  const b=new Batch(),pt=siteAt(x,z,-t);
  for(const side of [-1,1]){
   const r=side*(w*.5-.33),n=r+side*.77,l=h<30?1.51:2.21;
   const high=h<30?1.917:2.18;
   for(const k of [-l,l]){
    b.box(r,high*.5,k,.078,high,.078,'e9eee0m');
    b.rod([n,.021,k],[r,high,k],.033,'e2e1d7m',4);
    siteBlock(pt(r,0,k),.576)
   }
   for(let i=0;i<=16;i++){
    let y=lerpQ(i/16);b.rod([n,0,y],[r,high,y],.011,'dddcd3m',3)
   }
   function lerpQ(a){return -l+2*l*a}
   for(let i=1;i<10;i++)b.rod([mix(n,r,i*.1),high*i*.1,-l],[mix(n,r,i*.1),high*i*.1,l],.009,'ceccbc',3);
   b.box(r,high,0,.1,.095,l*2.09,'f4f4ebm')
  }
  installSite(b,'南区足球场',x,z,-t,162)
 }
 for(const [index,[x,z,w,h,yaw]] of athletics.entries()){
  const b=new Batch(),pt=siteAt(x,z,-yaw),white='e4ded0m',nets='c1c3bdm',teal='225870m';
  for(const s of [-1,1]){
   if(!index){
   const line=s*49.5,end=s*51.67;
   for(const a of [-1,1]){
    const u=a*3.662;
    b.box(u,1.21,line,.121,2.48,.121,white);
    b.rod([u,.061,end],[u,2.396,line],.038,white);
    b.rod([u,.055,end],[u,.055,line],.046,white);
    siteBlock(pt(u,0,line),.621);
    for(let k=0;k<=6;k++)b.rod([u,.02+.331*k,line],[u,.02+.331*k,end-.302*s*k],.008,nets,3)
   }
   b.box(0,2.44,line,7.486,.128,.121,white);
   for(let k=0;k<=36;k++){
    const u=(k-18)*.201;
    b.rod([u,.03,end],[u,2.448,line],.011,nets,3)
   }
   for(let k=0;k<13;k++)b.rod([-3.65,.076+.189*k,end-s*.165*k],[3.65,.076+.189*k,end-s*.165*k],.01,nets,3);
   }
   for(const k of [-1,1]){
    const u=s*54.71,d=k*46.95;
    b.rod([u,.059,d],[u,18.03,d],.23,metal,9,.147);
    b.box(u,18.23,d,.53,2.187,4.693,'4d555cm');
    for(let j=0;j<6;j++)for(let r of [-1,1])b.box(u-.287*s,18.226+r*.467,d+(j-2.5)*.731,.186,.694,.607,'ffe7c0e');
    siteBlock(pt(u,0,d),.92)
   }
  }
  if(index){
  for(let k=0;k<7;k++){
   const dx=58.7+k*.945;
   b.box(dx,.247+.369*k,0,.951,.494+.737*k,73.2,'aca498s');
   for(let j=0;j<82;j++){
    const d=(j-40.5)*.86;if(j%14<2)continue;
    b.box(dx,.563+.737*k,d,.481,.144,.691,k%4===0?'e7c297s':j%7?'387797m':'bdd5d9m');
    b.box(dx+.209,.825+.737*k,d,.087,.44,.672,j%7?'326585m':'c2c4c0m')
   }
  }
  for(let k=-4;k<=4;k++){
   const d=k*8.917;
   b.box(65.42,5.024,d,.331,10.047,.361,'b3b2a7m');
   b.rod([65.42,6.51,d],[60.147,9.812,d],.093,metal);
   b.box(61.12,9.832,d,11.86,.22,.191,teal)
  }
  b.box(61.152,10.105,0,12.879,.361,76.32,metal);
  b.box(54.714,10.061,0,.247,.796,76.45,teal);
  for(let k=0;k<10;k++){
   const t=62.935,d=(k-4.5)*7.14;
   siteBlock(pt(t,0,d),5.601)
  }
  }
  b.box(0,4.259,-86.354,15.672,5.139,.448,'1b313em');
  for(const s of [-1,1])b.box(s*5.854,1.042,-86.354,.348,2.117,.389,metal);
  decal(plate('0    :    0',index?'南 区 体 育 场':'北 区 体 育 场','#163448','#f0bc70',3.432),14.995,4.676,...pt(0,4.276,-86.031),-yaw);
  installSite(b,'球场、跑道与看台',x,z,-yaw,305);
 }


