 // Cheng Tang Road and south entrance. Offset both edges from the
 // imported centreline, so the historic gate stays aligned with the lane.
 const southPlanting=[];
 {
  const avenue=plan.roads.find(q=>q.id===207570521).p;
  const curbs=new Batch(),green=new Batch(),r=seeded(17011);
  function offset(z,u,h=0){
   const j=max(1,avenue.findIndex(p=>p[1]>=z));
   const [x,a]=avenue[j-1],[y,b]=avenue[j];
   return [mix(x,y,(z-a)/(b-a))+u,h,z]
  }
  const breaks=[501,549,559,565,603.8,676,698,715];
  for(let z=506;z<727;z+=1.021){
   const t=z+1.021;
   for(const s of [-1,1]){
    const seg=(a,b,y,c)=>curbs.poly([offset(z,s*a,y),offset(t,s*a,y),offset(t,s*b,y),offset(z,s*b,y)],c);
    if(z%7.1<4.6&&abs(z-698)>12)seg(0,.055,.032,'dbc584s');
    if(abs(z-698)>12)seg(3.579,3.711,.034,'ddd3bas');
    if(breaks.some(b=>abs(z-b)<(b===698?14:3.6)))continue;
    seg(4.003,4.273,.13,z%9<1.6?'a1998cs':'c7bdaas');
    seg(4.271,6.733,.074,z%7<1?'c3b6a9s':'b6a696s');
    seg(5.52,5.721,.083,'d4ba79s');seg(6.735,6.927,.098,'a89879s');
    seg(6.929,8.63,.052,'677542f');
    curbs.poly([offset(z,4*s,.016),offset(t,4*s,.016),offset(t,4*s,.13),offset(z,4*s,.13)],'847769s');
    if(z%17<1.03){
     for(let k=0;k<8;k++)seg(3.013+.062*k,3.052+.062*k,.052,'3c4142m')
    }
   }
  }
  for(const z of [543.5,570.311,672.71,708.61]){
   for(let i=-4;i<=4;i++)curbs.box(...offset(z,i*.871,.028),.417,.036,2.899,'d7d3bfs')
  }
  for(const s of [-1,1]){
   for(let z=512;z<728;z+=9.775){
    if(breaks.some(b=>abs(z-b)<6.21)||abs(z-698)<17.9||s===1&&z<581)continue;
    const [x,,q]=offset(z,7.88*s);
    if(!can(x,q))continue;
    southPlanting.push([x,q,.88+.31*r(),z%4<2?0:2]);
    for(let j=-5;j<=5;j++){
     if(!j)continue;
     const [u,,d]=offset(z+j*.657,(7.874+.158*r())*s);
     shrubBeds.push([u,d,.328+.201*r(),j%5?3:4,.052])
    }
   }
   // Screen the distant skyline with the line of trees beyond the forecourt.
   for(let j=0;j<11;j++){
    const x=744+s*(18+j*6.17);
    southPlanting.push([x,722.9-1.243*s*j+3*r(),.959+.493*r(),j%3]);
    if(j<4)southPlanting.push([x,682.11+6.78*r(),.978+.335*r(),j%2])
   }
   for(const j of [-1,1]){
    for(let n=0;n<2;n++){
     const x=744+(16.45+n*6.763)*s,z=698+j*5.75;
     planter(green,x,z,5.666,1.612,true)
    }
   }
   for(let k=0;k<13;k++){
    const x=744+(12.484+3.756*k)*s,d=698-(x-744)*.078;
    green.box(x,1.007,d,.593,2.019,.686,'91553fb');
    green.box(x,2.054,d,.755,.193,.745,'d4c5abs');
    green.box(x,.368,d,.768,.736,.777,'998776s');
    if(k%3===0){
     green.box(x,2.331,d,.348,.448,.352,'ffd58de');
     green.box(x,2.575,d,.489,.09,.456,'31403dm');
     campGlow.push([x,2.335,d,2.056,.771])
    }
    blockStrip(x,d,.746,.733);
    if(k===12)continue;
    const n=(j,h)=>[x+j*s*3.756,h,d-j*s*.292];
    for(const h of [.391,.46,1.369,1.657])green.rod(n(0,h),n(1,h),.037,black,4);
    green.poly([n(0,.019),n(1,.019),n(1,.372),n(0,.372)],'927e69s');
    for(let j=1;j<16;j++){
     green.rod(n(j/16,.403),n(j/16,1.772),.026,black,4);
     if(j%3===0)siteBlock(n(j/16,0),.844)
    }
   }
   for(const k of [5.96,11.32])blockStrip(744+k*s,698,2.162,2.86)
  }
  for(let z=607;z<=664;z+=9.73){
   for(const s of [-1,1]){
    const p=offset(z,s*(19.5+5.624*r()));
    southPlanting.push([p[0],p[2],.91+.586*r(),z%2<1?1:0])
   }
  }
  for(const [x,z] of [[796,582],[803,596],[802,609],[797,619],[794,628],[761,581],[760,589],[784,620],[769,626],[779,635]]){
   southPlanting.push([x,z,.93+.198*r(),x%3])
  }
  curbs.build('承唐路 · 人行道与路缘',outdoor,254,worldMat,false);
  green.build('南门花池 · 砖柱与灯',outdoor,224);
 }
 // Abstract, anonymous bronze studies by the teaching district. These do
 // not purport to show any particular alumnus or an exact monument count.
 {
  const b=new Batch(),stone='88827as',coat='4b5345m',head='776849m';
  for(const [i,z]of [427,443.4,459.8,476.2].entries()){
   const x=745.09+.134*(z-408.29)-6.744;
   const pt=siteAt(x,z,PI/2+.133);
   for(const [h,w,d,c]of [[.128,3.308,.216,'bbb7a7s'],[.306,2.79,.175,'b3ae9fs'],
          [.491,1.91,.218,'6e675ds'],[1.315,1.569,1.463,stone],[2.092,1.693,.14,'bcb7a3s']]){
    b.box(x,h,z,w,d,w*.818,c)
   }
   b.box(x+.821,1.285,z,.052,.875,.623,'554338m');
   for(let j=0;j<7;j++)b.box(x+.855,1.514-.065*j,z,.016,.023,j>0?.419:.339,'bdab7am');
   const torso=[[2.15,.456,.305,.027],[2.477,.575,.329,.022],[2.636,.598,.297,-.027],
       [2.766,.355,.256,-.013],[2.815,.161,.174,.013],[2.964,.149,.136,.031]];
   const skull=[[2.913,.103,.118,.117],[3.061,.202,.201,.065],[3.283,.226,.261,.032],
       [3.484,.206,.23,.037],[3.583,.14,.159,.023],[3.617,.017,.023,.012]];
   for(const [arr,col]of [[torso,coat],[skull,head]])for(let j=1;j<arr.length;j++){
    const P=(k,a)=>pt(sin(TAU*a/12)*arr[k][1],arr[k][0],arr[k][3]+cos(TAU*a/12)*arr[k][2]);
    for(let a=0;a<12;a++)b.poly([P(j-1,a),P(j,a),P(j,a+1),P(j-1,a+1)],col)
   }
   for(const s of [-1,1]){
    b.poly([pt(s*.202,2.885,.107),pt(s*.391,2.692,.215),pt(0,2.275,.38)],'908360m');
    b.rod(pt(s*.202,3.13,0),pt(s*.217,3.23,-.004),.058,head,7);
    b.rod(pt(s*.024,3.286,.286),pt(s*.139,3.303,.224),.025,coat,5);
    b.rod(pt(s*1.155,.012,.987),pt(s*1.155,.337,.987),.12,'595948m',10);
    b.rod(pt(s*1.155,.332,.987),pt(s*1.155,.356,.987),.112,lit,10)
   }
   b.rod(pt(0,3.308,.263),pt(0,3.164,.352),.034,head,6,.055);
   if(i%2)b.rod(pt(0,3.468,.023),pt(0,3.659,-.029),.243,coat,11,.098);
   for(const u of [-1,1])for(let k=-3;k<=3;k++)shrubBeds.push([x+.562*k,z+2.067*u,.296+.05*abs(k),3,.057]);
   blockStrip(x,z,3.547,4.168);contact(x,z,3.1,3.117)
  }
  b.build('承唐路 · 校友纪念景观',outdoor,149)
 }
 // Landscaped spine of the teaching blocks. A separate planted edge
 // leaves the centre of the footpath and each crossing free.
 {
  const spine=plan.spine,paving=new Batch(),bed=new Batch(),r=seeded(4862);
  const frame=z=>{
   const k=max(1,spine.findIndex(a=>a[1]>z)),[a,b]=spine[k-1],[x,d]=spine[k];
   return footprint(mix(a,x,(z-b)/(d-b)),z,-Math.atan2(d-b,x-a))
  };
  const breaks=[-19,65.7,99.1,111.6,212.7,228,260.2,361,385.2];
  const verge=(q,y,d)=>q.point(0,y,d);
  for(let z=-62;z<394;z+=.79){
   const a=frame(z),b=frame(z+.79);
   if(breaks.some(v=>abs(z-v)<4.7))continue;
   const strip=(l,w,h,c)=>paving.poly([verge(a,h,l),verge(a,h,l+w),verge(b,h,l+w),verge(b,h,l)],c);
   strip(-2.217,4.434,.031,z%4<1?'bfac92s':'c5b6a0s');
   paving.poly([a.point(0,.04,-2.21),a.point(0,.04,2.21),a.point(.026,.04,2.21),a.point(.026,.04,-2.21)],'897a6bs');
   for(let s of [-1,1]){
    strip(2.14*s,.276*s,.053,'dbcbb4s');
    strip(2.437*s,1.934*s,.049,'778048f');
    strip(4.44*s,.218*s,.061,'b1ada1s');
    strip(1.105*s,.052*s,.049,'d0bd98s')
   }
  }
  for(let z=-62;z<395;z+=10.678){
   const a=frame(z);
   if(breaks.some(v=>abs(z-v)<9.4))continue;
   for(const s of [-1,1]){
    const b=a.point,u=3.464*s,d=3.877;
    const top=(f,t,y,col)=>bed.poly([b(-d,y,f),b(d,y,f),b(d,y,t),b(-d,y,t)],col);
    top(u-.827,u+.827,.259,'54432df');
    for(const du of [-.831,.831]){
     bed.poly([b(-d,.011,u+du),b(-d,.283,u+du),b(d,.283,u+du),b(d,.011,u+du)],'8d8376s');
     top(u+du-.093,u+du+.093,.287,'ddcbb2s')
    }
    for(const dx of [d,-d])bed.poly([b(dx,.011,u-.936),b(dx,.283,u-.936),b(dx,.283,u+.936),b(dx,.011,u+.936)],'928576s');
    for(let k=-5;k<=5;k++){
     const [x,,z]=b(k*.676,.271,u+.41*r()-.205);
     shrubBeds.push([x,z,.375+.135*r(),k===-3||k===4?4:3,.24])
    }
   }
  }
  paving.build('教学区 · 中轴线铺地',outdoor,578,worldMat,false);
  bed.build('教学区 · 中轴花池',outdoor,403);
  const direction=(x,z,yaw,a,b,reverse=null)=>{
   const panel=new Batch(),pt=siteAt(x,z,yaw);
   panel.rod([0,.034,0],[0,3.696,0],.073,metal,8);
   panel.rod([0,0,0],[0,.368,0],.132,black,10);
   panel.box(0,2.98,0,3.111,1.219,.142,'123643m');
   const opposite=t=>t.replace(/[←→↑]/g,ch=>({'←':'→','→':'←','↑':'↓'})[ch]);
   for(const s of [-1,1]){
    const [map,c]=cc(512,200);
    c.textAlign='center';c.textBaseline='middle';c.font='bold 57px "PingFang SC","Microsoft YaHei",sans-serif';
    const labels=s>0?[a,b]:reverse||[opposite(a),opposite(b)];
    for(const [i,line]of labels.entries()){
     c.fillStyle=i?'#195148':'#21475f';c.fillRect(0,i*100,512,100);
     c.strokeStyle='#cebb91';c.lineWidth=1.6;c.strokeRect(4,4+i*100,504,92);
     c.fillStyle='#ffedc3';c.fillText(line,256,52+i*100,474)
    }
    decal(map,3.094,1.208,...pt(0,2.98,.081*s),yaw+(s>0?0:PI),outdoor,89,false)
   }
   panel.box(0,3.613,0,3.19,.038,.166,brass);
   installSite(panel,'校园导向牌',x,z,yaw,106);siteBlock(pt(0,0,0),.769)
  };
  direction(491.17,123.663,east,'←　三号教学楼','二号教学楼　→');
  direction(490.87,67.217,0,'←　秋华路','第三教学楼　↑');
  direction(506.12,93.31,PI,'二号教学楼　↑','飞机展区　←');
  direction(581.58,110.11,east,'←　第三教学楼','中轴线　↑');
  direction(692.61,95.23,east,'←　图书馆广场','机车博物园　→');
  direction(713.47,176.38,PI+.132,'←　第五教学楼','南门　↑');
  direction(731.07,319.45,PI+.132,'竢实扬华墙　↑','机车博物园　↑');
  direction(739.34,393.35,PI+.132,'←　第七教学楼','南门　↑',['图书馆广场　↑','第三教学楼　↖']);
  direction(748.351,468.26,PI+.132,'←　博物园正门','承唐路　↑',['第七教学楼　→','竢实扬华墙　↑']);
  direction(738.82,546.35,0,'博物园正门　↑','第七教学楼　↑',['博物园正门　↓','南门　↑']);
  direction(760.37,591.75,0,'←　博物园正门','←　返回中轴线')
 }
 // Teaching district, the aircraft collection and the railway museum.
 // Coordinates are shared with the source Blender assembly.
 {
  const f=third.point,r=third.yaw;
  const glazing=material(passGeo,noiseCode+`
    varying vec3 wp;varying vec2 st;
    void main(){
     vec3 v=normalize(cameraPosition-wp),n=vec3(-.9913,0.,.13162);
     vec3 ray=reflect(-v,n);
     float cloud=fb(ray.zy*vec2(8.,27.)+.006*wp.y);
     float silhouette=smoothstep(.047,.179,ray.y+.15*(fb(ray.xz*34.)-.6));
     float edge=pow(1.-abs(dot(v,n)),2.);
     vec3 reflected=mix(vec3(.07,.156,.171)+.067*cloud,skyColor(ray)*.987+.056*cloud,silhouette);
     float blur=mix(.15,.8,smoothstep(2.,39.,distance(wp,cameraPosition)));
     gl_FragColor=vec4(reflected,blur+.167*edge);
    }`,{transparent:true,depthWrite:false});
  const glass=track(new T.Mesh(new T.PlaneGeometry(33.61,17.968),glazing),outdoor,...f(0,13.461,.523),378,false);
  glass.rotation.y=r;glass.renderOrder=1;
  decal(plate('3 号 教 学 楼','',null,'#fff5dd',6.161),5.818,.959,...f(39.38,21.193,45.19),r,outdoor,172);
  decal(plate('第三教学楼','SCHOOL BUILDING  03','#25434a','#fff6e4',4.49),2.826,.739,...f(-3.978,3.383,1.091),r,outdoor,61);
  // A small original blue shield, rather than a raster logo.
  const [em,c]=cc(334,419);
  c.beginPath();c.moveTo(12,74);c.lineTo(167,14);c.lineTo(322,74);c.bezierCurveTo(329,266,291,341,167,402);c.bezierCurveTo(43,341,5,266,12,74);c.fillStyle='#144468';c.fill();
  c.lineWidth=13;c.strokeStyle='#d1e1e4';c.stroke();c.lineWidth=5;c.strokeStyle='#1d91ba';c.stroke();
  c.fillStyle='#bcd3dc';c.textAlign='center';c.font='bold 96px Georgia';c.fillText('03',167,174);
  c.font='44px Georgia';c.fillText('1896',167,300);c.fillRect(57,207,220,7);
  decal(em,2.775,3.357,...f(-37.73,18.893,39.732),r-PI/2,outdoor,224);
  const plaza=new Batch();
  // Four broad flights and a tiled sunken court. The surface is actually
  // lowered. Each riser is backed by a vertical piece of stone.
  for(let i=0;i<11;i++){
   const a=13.64-i*.463,b=15.92-i*.463,h=-(i+1)*1.57/11;
   for(const s of [-1,1]){
    plaza.box(0,h-.078,23.13+s*(b-.228),a*2,.156,.475,'b6aca2s');
    plaza.box(s*(a-.228),h-.078,23.13,.475,.156,2*b-.936,'ada49as');
    plaza.box(0,h+.006,23.13+s*(b-.377),a*2,.012,.048,i%3?'d9cdbds':'8c8378s');
    plaza.box(s*(a-.377),h+.006,23.13,.048,.011,2*b-.937,'c4b8a4s')
   }
  }
  plaza.box(0,-1.671,23.13,17.237,.207,21.97,'9d958bs');
  for(let j=-4;j<=4;j++)plaza.box(2.04*j,-1.558,23.13,.064,.012,21.53,'716e69s');
  for(let j=-5;j<=5;j++)plaza.box(0,-1.558,23.13+j*2.04,16.977,.012,.066,'716e69s');
  for(let s of [-1,1]){
   for(let u of [5.022,11.385]){
    for(let d of [1,-1]){
     const a=23.13+d*10.84,b=23.13+d*16.39;
     plaza.rod([s*u,-.573,a],[s*u,1.126,b],.047,'aeafa7m');
     for(let t=0;t<1.002;t+=.25){
      const y=mix(-.573,1.126,t),w=mix(a,b,t);
      plaza.rod([s*u,y,w],[s*u,y-1.172,w],.035,'b8b7afm',6);
      siteBlock(f(s*u,0,w),.665)
     }
    }
   }
   for(const d of [11.521,20.12,28.67,37.21]){
    const u=s*15.01;
    plaza.box(u,.213,d,1.585,.465,7.79,'7d7774s');
    plaza.box(u,.479,d,1.668,.143,7.907,'dad1bcs');
    plaza.box(u,.566,d,1.286,.063,7.396,'493932s');
    for(let n=-6;n<=6;n++){
     const [x,,z]=f(u,.611,d+n*.548);
     shrubBeds.push([x,z,.319+streetSeed()*.116,n%4?3:4,.574]);
     lockAt(x,z,1.18)
    }
   }
   for(let d of [6.41,14.38,22.35,30.32,38.29]){
    plaza.box(s*13.98,.735,d,.417,1.47,.598,black);
    plaza.box(s*13.98,1.247,d,.456,.222,.614,lit);
    campGlow.push([...f(s*13.98,1.23,d),1.82,.847])
   }
   // Atrium directory, stair landing and framed notice display.
   plaza.box(s*5.602,1.791,-4.57,2.393,2.581,.267,'343f47m');
   decal(plate(s<0?'图文公告':'教室　→',s<0?'CAMPUS':'LECTURE HALL','#224955','#fff2ce',3.62),2.178,.611,...f(s*5.602,2.588,-4.414),r,outdoor,46);
   for(let i=0;i<4;i++){
    plaza.box(s*5.602+i%2*.966-.483,i>1?1.04:1.823,-4.408,.91,.684,.044,i===1?'bca373s':'dbd4c8s');
    for(let j=0;j<5;j++)plaza.box(s*5.602+i%2*.966-.483,(i>1?1.211:1.994)-j*.077,-4.377,.571+.127*streetSeed(),.023,.021,j?'887e71s':'884735s')
   }
   siteBlock(f(s*5.602,0,-4.57),1.51)
  }
  plaza.box(0,2.451,-43.832,27,4.12,.156,'a98464w');
  for(let k=-4;k<=4;k++){
   const u=k*2.688;
   plaza.box(u,2.282,-43.701,2.577,3.316,.133,k%2?'6d4531w':'4e6674g');
   plaza.box(u,3.365,-43.578,2.671,.206,.083,'303843m')
  }
  // Benches and low greenery leave an unobstructed sight line down
  // the centre of the atrium, including the lowest row of vents.
  const fronds=seeded(82736);
  for(const s of [-1,1]){
   decal(plate('教  室','',null,'#fff0cf',3.23),1.179,.384,...f(10.752*s,3.371,-43.395),r,outdoor,65);
   for(const d of [-15.37,-30.6]){
    const u=s*(d<-20?7.86:8.61);
    for(const x of [-.34,.34])for(const t of [-1.45,1.45]){
     plaza.box(u+x,.88,d+t,.127,.501,.207,'464946m')
    }
    for(let i=0;i<7;i++)plaza.box(u-.391+i*.131,1.122,d,.113,.114,3.614,'955736w');
    for(let j=-3;j<=3;j++)siteBlock(f(u,0,d+j*.554),1.093);
    for(const t of [-1,1]){
     const v=d+t*2.43;
     const at=(h,x=0,w=0)=>[u+x,h,v+w];
     plaza.rod(at(.636),at(1.268),.318,'b19778s',12,.447);
     plaza.rod(at(1.231),at(1.302),.473,'ddd0b9s',12);
     plaza.rod(at(1.298),at(1.309),.376,'3b332ft',12);
     siteBlock(f(u,0,v),1.01);
     for(let i=0;i<36;i++){
      const a=i*2.3999,q=.39+.35*fronds(),y=.441+fronds()*.811;
      const p=(h,n,w=0)=>at(1.298+y*h,n*q*cos(a)+sin(a)*w,n*q*sin(a)-cos(a)*w);
      const leaf=i%4===0?'607542f':i%3?'395736f':'597445f';
      for(const k of [-1,1])plaza.poly([p(.022,.15),p(.723,.371,.105*k),p(.931,.733,.086*k),p(.811,1),p(.997,.59)],leaf)
     }
    }
   }
   for(const d of [-12.14,-25.9,-34.46]){
    plaza.box(s*12.37,2.753,d,.443,1.462,.971,'314452m');
    decal(plate('03','','#374655','#e0e9db',1.14),.744,.813,...f(s*12.116,2.949,d),r-s*PI/2,outdoor,48)
   }
  }
  installSite(plaza,'三教 · 下沉广场与中庭',third.x,third.z,r,224);
 }
 {
  const pad=new Batch();
  for(const [x,z,yaw]of plan.planes.slice(1)){
   place('Aero',x,z,yaw,.212,1,278);
   pad.rod([x,.009,z],[x,.165,z],10.056,'877f76s',64,9.99);
   pad.rod([x,.165,z],[x,.209,z],9.973,'b6b1a6s',64);
   pad.rod([x,.21,z],[x,.22,z],9.64,'9b988bs',64);
   pad.rod([x,.222,z],[x,.234,z],9.537,'c1b7a9s',64);
   for(let k=0;k<36;k++){
    const a=TAU*k/36,b=a+TAU/36;
    const edge=(a,y,d=9.76)=>[x+cos(a)*d,y,z+sin(a)*d];
    pad.rod(edge(a,.113),edge(a,.817),.032,black);
    pad.rod(edge(a,.759),edge(b,.759),.019,metal,4);
    if(k%3===1)pad.rod(edge(a,.818),edge(a,.88),.063,lit);
    if(k%2===0)pad.rod(edge(a,.239,1),edge(a,.239,9.37),.015,'887f72s',4)
   }
   const facing=east-.955;
   const pt=siteAt(x,z,facing);
   pad.rod(pt(0,0,10.376),pt(0,1.188,10.376),.088,metal);
   const face=new Batch();face.box(0,1.208,10.371,2.714,.886,.172,black);
   face.box(0,1.671,10.377,2.799,.049,.239,brass);
   installSite(face,'航空展牌',x,z,facing,82);
   decal(plate('飞机展区','LOCOMOTIVE PARK','#23414b','#fff0c8',3.403),2.616,.796,...pt(0,1.208,10.465),facing,outdoor,67);
   siteBlock(pt(0,0,10.37),1.13);
   contact(x,z,12.8,12.6,.52)
  }
  pad.build('机车博物园 · 飞机展示台',outdoor,246)
 }
 // Two preserved airframes behind the low glass fence on the south
 // side of Three. Local +u is the direction of both noses.
 {
  const f=airCourt,b=new Batch(),fine=new Batch(),rail=new Batch(),glass=new Batch(),r=seeded(51023);
  const red='da192dm',cream='eeeae0m',silver='b5bec0m',wine='902234m',navy='203543g',iron='26363cm',steel='869295m';
  const jet=1.941,center=.12;
  // Station rings are perpendicular to the fuselage. Match the paint
  // boundaries on adjoining rings so the ribbons wrap around both sides.
  function skin(rows,z,paint,n=32){
   const at=([x,y,ry,rz],j)=>[x,y+ry*sin(TAU*j/n),z+rz*cos(TAU*j/n)];
   for(let i=1;i<rows.length;i++){
    const l=rows[i-1],a=rows[i];
    for(let j=0;j<n;j++){
     const v=sin(TAU*(j+.5)/n);
     b.poly([at(l,j),at(a,j),at(a,j+1),at(l,j+1)],paint(i,v,j))
    }
   }
  }
  // Closed, tapered flying surface. The narrow leading strip wraps the tip.
  function foil(xa,xb,za,ya,xc,xd,zc,yc,h,body,edge){
   const p=(q,t,v)=>[mix(mix(xa,xb,q),mix(xc,xd,q),t),mix(ya,yc,t)+v*h*(1-.63*t),mix(za,zc,t)];
   for(const s of [-1,1]){
    for(const [a,q,col] of [[0,.848,body],[.848,1,edge]])
     b.poly([p(a,0,s),p(q,0,s),p(q,1,s),p(a,1,s)],col);
    const k=s===1?1:0;
    b.poly([p(k,0,1),p(k,1,1),p(k,1,-1),p(k,0,-1)],k?edge:silver);
    fine.rod(p(.263,.52,s*1.043),p(.263,.996,s*1.05),.011,steel,4);
    fine.rod(p(.084,.523,s*1.043),p(.554,.523,s*1.043),.009,steel,4)
   }
   b.poly([p(0,1,1),p(1,1,1),p(1,1,-1),p(0,1,-1)],edge)
  }
  function tail(profile,z,thickness,color){
   for(const s of [-1,1])b.poly(profile.map(([x,y])=>[x,y,z+s*thickness]),color);
   for(let i=0;i<profile.length;i++){
    const v=profile[i],w=profile[(i+1)%profile.length];
    b.poly([[...v,z-thickness],[...v,z+thickness],[...w,z+thickness],[...w,z-thickness]],color)
   }
  }
  function gear(x,z,rad,dx,y){
   const h=rad+.163;
   b.box(x,.093,z,rad*3.63,.142,rad*2.32,'929389s');
   b.rod([x,h,z-.098],[x,h,z+.098],rad,'22282a',18);
   for(const s of [-1,1]){
    const a=z+s*.102;
    fine.rod([x,h,a],[x,h,a+s*.029],rad*.586,steel,14);
    fine.rod([x,h,a+s*.031],[x,h,a+s*.047],rad*.327,iron,10);
    b.rod([x,h,a+s*.061],[x+dx,y,a+s*.122],.046,silver,7);
    fine.rod([x+dx*.26,h*.73+y*.27,a+s*.069],[x+dx*.58,y*.56+h*.44,a+s*.09],.062,steel,7)
   }
   b.rod([x,h,z-.172],[x,h,z+.172],.037,iron,8)
  }
  // Early jet, annular red intake, swept main planes and a raised tail.
  const stations=[
   [.583,1.751,.363,.36],[.777,1.751,.422,.409],[1.395,1.76,.469,.447],[3.681,1.768,.581,.529],
   [6.623,1.814,.753,.743],[8.945,1.904,.869,.804],[9.89,jet,.86,.793],[10.69,jet,.834,.754],
   [11.92,jet,.786,.713],[12.552,jet,.753,.692],[12.636,jet,.714,.659],[12.645,jet,.662,.606],
   [12.438,jet,.595,.547],[11.973,jet,.535,.483],[11.964,jet,.001,.001]];
  skin(stations,center,(i,v)=>{
   if(i===1)return steel;
   if(i>13)return '141d23';
   if(i>=12)return i===12?'634043m':'263039m';
   if(i===11)return silver;
   if(i>=7)return v<-.56&&i<10?silver:red;
   if(i===6&&v<.554&&v>-.381)return red;
   if(v<-.39)return 'c4cac6m';
   return v<-.048?red:cream
  });
  b.rod([.6,1.751,center],[.574,1.751,center],.327,'151b20',26);
  b.rod([.573,1.751,center],[.548,1.751,center],.259,'313b40m',22);
  b.rod([12.321,jet-.57,center],[12.321,jet+.559,center],.039,silver,5);
  // Narrow windshield, higher bubble and canopy hoops.
  const canopy=[[7.86,2.538,.032,.058],[8.48,2.593,.319,.337],[9.12,2.633,.527,.438],
    [9.72,2.657,.568,.443],[10.16,2.668,.426,.397],[10.641,2.681,.054,.091]];
  skin(canopy,center,(i,v)=>v<-.03?red:i===1?'b9c3c5m':navy,24);
  for(const i of [1,3,4]){
   const [x,y,h,w]=canopy[i],a=j=>[x,y+(h+.014)*sin(j*PI/12),center+(w+.008)*cos(j*PI/12)];
   for(let j=0;j<12;j++)fine.rod(a(j),a(j+1),.023,i===3?red:silver,5)
  }
  tail([[.828,1.796],[4.542,2.013],[1.858,3.987],[.113,4.048]],center,.083,cream);
  for(const s of [-1,1]){
   const z=center+.096*s;
   b.poly([[.107,4.061,z],[1.897,4.006,z],[1.814,3.828,z],[.185,3.873,z]],red);
   b.poly([[1.897,4.006,z],[4.489,2.119,z],[4.067,2.157,z],[1.814,3.828,z]],red);
   fine.rod([.741,3.835,z],[1.186,2.301,z],.013,steel,4);
   // The small bar-and-star emblem is painted on each side of the fin.
   const x=1.637,y=2.882;
   for(const t of [-1,1])b.box(x+t*.536,y,z,.591,.207,.017,red);
   for(const [rad,col,k]of [[.364,'eeb447m',.017],[.289,'ce2226m',.023]]){
    const p=j=>[x+rad*sin(j*PI/5)*(j%2?.444:1),y+rad*cos(j*PI/5)*(j%2?.444:1),z+s*k];
    for(let j=0;j<10;j++)b.poly([[x,y,z+s*k],p(j),p(j+1)],col)
   }
   foil(3.86,9.59,center+s*.431,1.776,1.623,3.076,center+s*5.073,1.567,.132,cream,red);
   foil(.346,2.534,center+.053*s,3.316,-.72,.193,center+2.172*s,3.433,.069,cream,red);
   for(const a of [.47,.653]){
    const v=center+s*(.431+4.642*a),back=mix(3.86,1.623,a),front=mix(9.59,3.076,a),h=1.906-.287*a;
    fine.box((back+front)*.5,h+.05,v,front-back,.138,.026,cream)
   }
   // Follow the curvature of the nose instead of floating a flat number over it.
   const p=(u,v)=>{
    const x=10.033+(s>0?u:1-u)*1.936;
    const j=stations.findIndex(a=>a[0]>=x),a=stations[j-1],k=stations[j],t=(x-a[0])/(k[0]-a[0]);
    const y=(.5-v)*.696+.073,h=mix(a[2],k[2],t),w=mix(a[3],k[3],t);
    return [x,jet+y,center+s*(w*Math.sqrt(1-sq(y/h))+.013)]
   };
   function stroke(x,y,w,h){
    const n=Math.ceil(h*10);
    for(let i=0;i<n;i++){
     const a=y+i*h/n,k=y+(i+1)*h/n;
     b.poly([p(x,a),p(x+w,a),p(x+w,k),p(x,k)],'fdf8e9')
    }
   }
   for(const v of [0,.43,.864])stroke(.025,v,.282,.131);
   stroke(.025,0,.073,.53);stroke(.234,.513,.073,.425);stroke(.025,.756,.073,.121);
   stroke(.464,0,.074,.994);stroke(.402,.034,.077,.113);
   for(const u of [.685,.903])stroke(u,.013,.074,.969);
   for(const v of [.003,.861])stroke(.691,v,.274,.134);
   gear(5.829,center+s*1.718,.32,.423,1.768);
   b.rod([5.91,.61,center+s*1.644],[6.249,1.678,center+s*.529],.048,steel,6)
  }
  gear(10.44,center,.226,-.28,1.346);
  b.box(6.375,.452,center,1.542,.882,1.179,'757771s');
  b.box(6.375,.989,center,1.914,.25,1.286,'a9a8a1s');
  // Smaller white propeller plane, behind the jet on the same grass bed.
  const z0=-.293;
  skin([[-12.79,1.372,.059,.048],[-12.22,1.377,.198,.157],[-9.91,1.357,.297,.295],
    [-8.54,1.328,.41,.447],[-7.542,1.331,.502,.586],[-5.426,1.374,.523,.61],
    [-4.281,1.422,.439,.514],[-3.812,1.421,.338,.398],[-3.74,1.42,.023,.03]],
    z0,(i,v)=>v<-.615?silver:v<.041||i===7&&v>.6?wine:cream,24);
  skin([[-9.725,1.578,.056,.122],[-8.345,1.671,.415,.469],[-7.453,1.764,.542,.559],
    [-6.087,1.791,.571,.556],[-5.146,1.813,.068,.414]],z0,(i,v)=>v>.921||v<.043||i===1?cream:navy,24);
  tail([[-12.459,1.31],[-11.036,1.371],[-12.156,3.048],[-12.994,3.113]],z0,.059,wine);
  for(const s of [-1,1]){
   const d=z0+s*.072;
   b.poly([[-12.935,3.02,d],[-12.688,3.009,d],[-12.171,1.612,d],[-12.384,1.56,d]],cream);
   foil(-8.256,-6.139,z0+.283*s,1.115,-8.225,-7.213,z0+5.19*s,1.464,.086,cream,wine);
   foil(-12.714,-11.069,z0+.12*s,1.519,-12.859,-12.147,z0+1.714*s,1.59,.049,cream,wine);
   // Cabin pillars, waist trim and the two sprung main legs.
   for(const [x,y,w,l,t] of [[-7.503,1.757,.561,.537,.096],[-6.082,1.787,.555,.569,.019]]){
    const p=j=>[x-j*t/6,y+l*sin(j*PI/12),z0+s*(w+.015)*cos(j*PI/12)];
    for(let k=0;k<6;k++)b.rod(p(k),p(k+1),.045,cream,6)
   }
   for(const x of [-7.903,-6.936,-6.559,-5.76])fine.rod([x,1.35,z0+s*.611],[x,1.368,z0+s*.619],.026,silver,5);
   b.rod([-5.349,1.449,z0+s*.613],[-7.516,1.419,z0+s*.599],.017,red,4);
   gear(-7.549,z0+s*1.211,.228,.054,1.109);
   b.rod([-7.547,.385,z0+s*1.211],[-7.234,1.027,z0+.438*s],.068,cream,7);
   const p=(v,k,x)=>[-3.652+x,1.416+s*(v*.879-k*.476),z0+s*(v*.476+k*.879)];
   b.poly([p(.16,-.053,0),p(.599,-.079,.017),p(1.091,.019,.049),p(1.078,.1,.036),p(.479,.061,0)],iron);
   fine.poly([p(.97,-.009,.055),p(1.09,.018,.055),p(1.08,.101,.055),p(.97,.087,.055)],'ebc064m')
  }
  b.rod([-3.835,1.421,z0],[-3.581,1.421,z0],.2,wine,16,.187);
  b.rod([-3.593,1.421,z0],[-3.247,1.421,z0],.191,silver,16,.027);
  gear(-4.512,z0,.199,-.166,1.113);
  // Thin panes are transparent and do not write depth over the aircraft.
  for(const s of [-1,1]){
   for(const across of [true,false]){
    const width=across?airHalf:airDepth,n=across?19:9;
    const pt=(u,y)=>across?[u,y,s*airDepth]:[s*airHalf,y,u];
    const world=(u,y)=>f.point(...pt(u,y));
    const mid=pt(0,.08);
    rail.box(...mid,across?2*width:.141,.141,across?.141:2*width,'a8a69as');
    rail.rod(pt(-width,1.163),pt(width,1.163),.034,'96a3a2m',6);
    rail.rod(pt(-width,.177),pt(width,.177),.019,steel,4);
    if(across)rail.rod(pt(width,.152),pt(width,1.161),.039,iron,6);
    for(let j=0;j<n;j++){
     const u=width*(j*2/n-1),v=width*((j+1)*2/n-1);
     if(across||j)rail.rod(pt(u,.152),pt(u,1.161),.039,iron,6);
     for(const y of [.237,1.061])fine.rod(pt(u-.073,y),pt(u+.073,y),.021,silver,5);
     glass.poly([world(u+.017,.177),world(v-.017,.177),world(v-.017,1.143),world(u+.017,1.143)],'b2c4bf')
    }
   }
  }
  const glassMat=material(passGeo,noiseCode+`
   varying vec3 wp;varying vec2 st;
   void main(){
    vec3 v=normalize(cameraPosition-wp);
    vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
    float g=pow(1.-abs(dot(v,n)),3.);
    vec3 ray=reflect(-v,n);
    vec3 c=mix(vec3(.166,.326,.286),skyColor(ray),smoothstep(-.08,.23,ray.y+.078*fb(ray.xz*16.)));
    gl_FragColor=vec4(c,.103+g*.154);
   }`,{transparent:true,depthWrite:false,side:T.DoubleSide});
  glass.build('二三教 · 玻璃围栏',outdoor,118,glassMat,false);
  installSite(rail,'二三教 · 展区栏杆',f.x,f.z,f.yaw,166);
  installSite(b,'二三教 · 红白喷气机与螺旋桨飞机',f.x,f.z,f.yaw,276);
  installSite(fine,'二三教 · 座舱、轮毂和蒙皮',f.x,f.z,f.yaw,78);
  for(const [x,z,sz]of [[6.6,.13,5.41],[-7.44,-.26,4.59]])contact(...f.plan(x,z),sz,1.72,.72)
 }
 // Bicycle bays sit against the brick return of Three. The centre of the
 // carriageway is left free all the way to the original classroom path.
 {
  const f=airCourt,r=seeded(73017),lane=new Batch(),door=new Batch(),steel='89999fm',paint='e0e2dbs';
  for(const d of [-11.363,-11.572,-15.569,-15.778])lane.box(0,.012,d,59.5,.014,.089,paint);
  for(let k=-19;k<=19;k++)lane.box(k*1.464,.066,-11.049,1.455,.142,.2,'8b8d8cs');
  for(const s of [-1,1]){
   for(let j=-9;j<=9;j++)lane.box(j*1.608,.031,s*(airDepth+1.814),1.599,.079,.126,'aaa698s');
   for(let j=-5;j<=5;j++)lane.box(s*(airHalf+1.763),.031,j*1.618,.125,.078,1.609,'aaa698s')
  }
  // Lids and slots are flush to the asphalt, including the broken white rim.
  for(const x of [13.3,-16.4]){
   lane.rod([x,.009,-13.526],[x,.021,-13.526],.406,'aa904dm',30);
   lane.rod([x,.022,-13.526],[x,.029,-13.526],.365,'656b69m',30);
   for(let j=-2;j<=2;j++)lane.box(x,.032,-13.526+j*.098,.439,.009,.013,steel)
  }
  for(const x of [-19.15,-5.137,8.5,21.933]){
   lane.box(x,.017,-10.86,.82,.016,.265,black);
   for(let j=-6;j<=6;j++)lane.box(x+j*.063,.031,-10.86,.022,.023,.273,steel)
  }
  // The cantilever shades the side doors, without moving the main entrance.
  const mid=-3.18;
  door.box(mid,3.28,-17.443,10.962,6.56,1.164,'283841m');
  for(let i=-6;i<=6;i++){
   const x=mid+i*.83;
   door.box(x,2.433,-16.842,.779,3.763,.051,'2c4553g');
   door.box(x,5.428,-16.842,.779,2.094,.051,'486674g');
   door.box(x-.416,3.421,-16.784,.036,6.059,.074,steel);
   if(abs(i)<4)door.box(x+.285,1.741,-16.782,.032,.696,.078,steel)
  }
  for(const h of [.739,3.677,4.402,6.541])door.box(mid,h,-16.746,10.938,.081,.125,steel);
  for(let j=0;j<4;j++){
   const d=-16.09-j*.219;
   door.box(mid,.073+j*.144,d,10.899,.148+j*.288,.227,'908885s');
   door.box(mid,.135+j*.144,d+.111,10.899,.023,.055,'c9c6bcs')
  }
  door.box(mid,4.398,-15.607,11.468,.174,2.743,'435562m');
  for(let j=-8;j<=8;j++){
   const x=mid+j*.699;
   door.box(x,4.316,-15.564,.084,.24,2.799,'63727cm');
   door.box(x,4.492,-15.563,.61,.024,2.52,'57717ag');
   if(j%2===0)door.rod([x,4.422,-14.307],[x,6.482,-16.865],.027,steel,5)
  }
  for(const s of [-1,1]){
   const x=mid+s*5.201;
   door.rod([x,0,-15.959],[x,3.508,-15.959],.068,steel,7);
   door.rod([x,3.491,-15.959],[x,4.311,-14.494],.066,steel,7);
   for(let k=0;k<4;k++)door.box(x,.583+k*.149,-15.966-.226*k,.05,.978,.05,steel);
   for(const h of [.478,.767,1.036])door.rod([x,h,-15.912],[x,h+.522,-16.744],.034,steel,6)
  }
  installSite(door,'三教南侧 · 雨篷与台阶',f.x,f.z,f.yaw,135);
  installSite(lane,'二三教 · 白线与路缘',f.x,f.z,f.yaw,133);
  for(const [i,paint]of ['149ed2m','e4af27m'].entries()){
   const g=parts.Bike.clone(),rgba=g.attributes.rgba.array;
   for(let j=0;j<rgba.length;j+=4)if((rgba[j]===220&&rgba[j+1]===168)||(rgba[j]===104&&rgba[j+1]===119))rgba.set(tint(paint),j);
   const positions=[];
   for(const [a,n]of i?[[2.877,7],[17.024,5]]:[[9.337,8],[-13.442,4]]){
    for(let j=0;j<n;j++){
     const [x,z]=f.plan(a+j*.881,-16.412-.116*r()),yaw=f.yaw+.791+r()*.187;
     positions.push([x,z,yaw,.004,.908+.052*r()]);
     for(const t of [-.426,.349])lockAt(x+cos(yaw)*t,z-sin(yaw)*t,.756);
     contact(x,z,.728,.688,.68)
    }
   }
   grouped(i?'三教 · 黄车':'三教 · 蓝车',positions,82,59,g)
  }
 }
 // Only the return of Two visible above the aeroplanes carries the tall
 // lettering and light roof. Anchor it to the existing surveyed corner.
 {
  const second=outlineByName['2号教学楼'];
  const [end,start]=second.p.slice(12,14);
  const f=footprint(...start,PI-Math.atan2(end[1]-start[1],end[0]-start[0]));
  const surround=new Batch(),top=second.h,stone='e1dbcds',steel='494e51m';
  surround.box(-2.062,top-4.207,.175,4.121,9.046,.391,'994e38b');
  surround.box(-15.42,top+.122,.175,22.571,.424,.413,stone);
  for(let i=0;i<6;i++){
   const u=-4.18-i*3.78;
   surround.box(u,top-3.821,.226,.194,7.684,.267,stone);
   surround.rod([u,top,-.227],[u,top+1.453,-.227],.05,steel,6);
   surround.rod([u,top+.029,-.236],[u-1.936,top+1.453,-.235],.038,steel,5)
  }
  surround.box(-15.444,top+1.535,-3.055,23.653,.136,7.126,'505a60m');
  surround.box(-15.444,top+1.502,.503,23.653,.191,.089,'788488m');
  const [cv,c]=cc(240,1200);
  c.fillStyle='#fff4dd';c.font='bold 192px '+song;c.textAlign='center';
  for(const [j,t]of [...'2号教学楼'].entries())c.fillText(t,120,j*225+196,199);
  decal(cv,1.475,7.365,...f.point(-2.064,top-3.916,.411),f.yaw,outdoor,174);
  installSite(surround,'二教 · 临展区楼号与屋檐',f.x,f.z,f.yaw,201)
 }
 // Seven faces the park entrance, not the station doors. The camera on
 // the cross street sees the larger blue plaque on its left.
 {
  const g=parkGate,b=new Batch(),iron='20262bm',terra='ad5037b',cap='baa992s';
  const label=(cv,x,y,z,w,h)=>decal(cv,w,h,...g.point(x,y,z),g.yaw,outdoor,73,false);
  for(const [x,w] of [[-4.3,2.24],[3.96,1.56]]){
   b.box(x,1.288,0,w,2.576,1.04,terra);
   b.box(x,2.57,0,w+.047,.097,1.121,'806f60s');
   b.box(x,2.67,0,w+.156,.132,1.182,cap);
   b.box(x,2.484,.513,w-.012,.103,.028,'8d4329b');
   for(const s of [-1,1])b.box(x+s*(w*.5-.195),1.249,.508,.328,2.498,.072,terra);
  }
  for(const dx of [-.83,.83])b.box(-4.3+dx,3.24,.097,.077,1.14,.094,'465040m');
  b.box(-4.3,3.294,.142,1.923,.878,.076,'393333m');
  label(plate('科学家精神教育基地','精神引领　　　　强国有我','#483e3b','#f7eadc',2.21),-4.3,3.294,.184,1.907,.856);
  b.box(3.96,1.683,.562,1.01,.791,.082,'134261m');
  label(plate('机车陈列','交大磁浮　·　自由号','#124669','#edeee4',1.46),3.96,1.683,.606,1,.785);
  const [cv,c]=cc(720,498);
  const blue=c.createLinearGradient(0,0,620,498);
  blue.addColorStop(0,'#087db1');blue.addColorStop(1,'#00527e');
  c.fillStyle=blue;c.fillRect(0,0,720,498);
  c.shadowColor='#032d48';c.shadowBlur=6;c.shadowOffsetY=6;
  c.fillStyle='#f0eee4';c.fillRect(154,52,68,99);c.fillRect(216,80,91,71);c.fillRect(273,61,24,28);
  c.fillStyle='#342d32';c.fillRect(159,57,58,84);c.fillRect(211,85,91,56);
  c.fillStyle='#dae5ea';for(let x of [166,192])c.fillRect(x,65,18,24);
  for(let x of [185,237,285]){circle(c,'#f5e7da',x,144,23);circle(c,'#ac322c',x,144,18);circle(c,'#342b32',x,144,12)}
  c.fillStyle='#eff1e8';c.font='bold 35px '+song;c.fillText('唐胥路',335,94);
  c.font='bold 53px '+song;c.fillText('龙号机车',335,150);
  for(let x=69;x<=650;x+=34)c.fillRect(x,196,12,43);
  for(let y of [190,237])c.fillRect(55,y,610,7);
  c.textAlign='center';c.font='bold 54px sans-serif';c.fillText('西南交通大学',360,313);
  c.font='bold 16px Georgia';c.fillText('SOUTHWEST JIAOTONG UNIVERSITY',360,338);
  c.font='bold 71px sans-serif';c.fillText('机 车 博 物 园',360,417);
  c.font='bold 21px Georgia';c.fillText('L O C O M O T I V E   P A R K',360,451);
  for(const x of [23,697])for(const y of [21,477])circle(c,'#abb9bb',x,y,7);
  b.box(-4.3,1.636,.566,1.647,1.143,.071,'105979m');
  label(cv,-4.3,1.636,.604,1.64,1.135);
  for(const side of [-1,1]){
   const p=(t,y)=>{const [u,d]=gateLeaf(side,t);return [u,y,d]};
   const arch=t=>2.18+.416*(1-cos(PI*t/3.12))*.5;
   for(const y of [.112,.4,1.3,1.507])b.rod(p(0,y),p(3.12,y),.036,iron,5);
   for(const y of [.244,1.412,2.031])b.rod(p(0,y),[side*3.211,y,.025],.054,iron);
   for(let j=0;j<=16;j++){
    const t=j*.195,y=arch(t),edge=j===0||j===16;
    b.rod(p(t,.098),p(t,y+.069),edge?.048:.023,iron,5);
    b.rod(p(t,y+.048),p(t,y+.217),.058,iron,4,.002);
    if(!j)continue;
    for(const dy of [0,-.234])b.rod(p(t-.195,arch(t-.195)+dy),p(t,y+dy),.028,iron,4);
    const ring=(a,r)=>p(t-.0975+cos(a)*r,arch(t-.0975)-.118+sin(a)*r);
    for(let k=0;k<8;k++){
     const a=k*PI/4,f=a+PI/4;
     b.poly([ring(a,.082),ring(f,.082),ring(f,.062),ring(a,.062)],iron)
    }
    if(j%2)for(const h of [.835,1.841])b.rod(p(t,h-.11),p(t,h+.11),.046,iron,5,.03);
   }
   const [x,z]=g.plan(side*6.63,1.73);
   shrubBeds.push([x,z,1.211,0,0]);siteBlock([x,0,z],.786);contact(x,z,4.57,4.14);
   for(let u=5.57;u<8.82;u+=.56)shrubBeds.push([...g.plan(side*u,-.71),.398,3,-.093]);
  }
  installSite(b,'机车博物园 · 七教对面红砖门柱与铁门',g.x,g.z,g.yaw,166);
  const walls=new Batch();
  for(const line of plan.parkFence)for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,d]=line[i],L=Math.hypot(u-x,d-z),pt=siteAt(x,z,-Math.atan2(d-z,u-x));
   const count=Math.ceil(L/4.24);
   for(let j=1;j<=count;j++){
    const t=j*L/count;
    walls.box(...pt(t,.892,0),.401,1.784,.401,terra);
    walls.box(...pt(t,1.805,0),.476,.078,.476,cap)
   }
   for(const s of [-.146,.146])walls.poly([pt(0,0,s),pt(L,0,s),pt(L,.397,s),pt(0,.397,s)],terra);
   walls.poly([pt(0,.397,-.16),pt(L,.397,-.16),pt(L,.397,.16),pt(0,.397,.16)],cap);
   for(const y of [.459,1.456])walls.rod(pt(0,y,0),pt(L,y,0),.036,'cbc3afm',4);
   for(let t=.16;t<L;t+=.176)walls.poly([pt(t-.016,.39,0),pt(t+.016,.39,0),
    pt(t+.016,1.527,0),pt(t,1.636,0),pt(t-.016,1.527,0)],'ded7c3m')
  }
  walls.build('机车博物园 · 通透矮墙',outdoor,192);
  const paving=new Batch(),v=seeded(8734),stone=['bcb5a7s','c7b6a2s','a9a59es','d0c9bcs','9a938bs','b3a497s'];
  // Shared irregular joints, inset for mortar. The apron ends at the curb.
  const fillRow=(a,q)=>{
   for(let i=0;i<a.length-1;i++){
    const joint=[a[i],a[i+1],q[i+1],q[i]],cut=v()<.33;
    if(v()<.5)joint.push(joint.shift());
    for(const poly of cut?[joint.slice(0,3),[joint[0],joint[2],joint[3]]]:[joint]){
     const x=poly.reduce((sum,p)=>sum+p[0],0)/poly.length,z=poly.reduce((sum,p)=>sum+p[2],0)/poly.length;
     paving.poly(poly.map(([u,y,d])=>[u*.947+x*.053,y,d*.947+z*.053]),stone[Math.floor(v()*stone.length)])
    }
   }
  };
  const row=j=>Array.from({length:14},(_,i)=>[(i-6.5)*.491+(i&&i<13?v()*.213-.107:0),.018,
   (j-13)*.459+(j&&j<26?v()*.199-.1:0)]);
  let a=row(0);
  for(let j=1;j<=26;j++){
   const q=row(j);fillRow(a,q);a=q
  }
  // Connect the gate apron to the first row of the station forecourt.
  const trail=parkWalk.slice(4,-2).map(p=>g.local(...p));
  const section=trail.map(([x,z],i)=>{
   const [u,d]=trail[i+1]||trail[i],[w,h]=trail[i-1]||trail[i];
   const l=Math.hypot(u-w,d-h);
   return [x,z,(h-d)/l,(u-w)/l]
  });
  for(let i=1;i<section.length;i++){
   const prev=section[i-1],next=section[i],n=Math.ceil(Math.hypot(next[0]-prev[0],next[1]-prev[1])/.585);
   for(let k=i===1?0:1;k<=n;k++){
    const q=Array.from({length:7},(_,j)=>{
     const t=(k+(k&&k<n?.36*v()-.18:0))/n,off=(j-3)*.545+(j&&j<6?.233*v()-.116:0);
     const [x,z,dx,dz]=prev.map((p,m)=>p+(next[m]-p)*t);
     return [x+dx*off,.016,z+dz*off]
    });
    if(k)fillRow(a,q);
    a=q
   }
  }
  for(let j=0;j<8;j++)paving.box(0,.014,11.12+(j-3.5)*.964,3.53,.012,.452,'ebe3ces');
  installSite(paving,'博物园 · 石板门径和过街线',g.x,g.z,g.yaw,89);
  const [x,z]=g.plan(-4,-8),guide=new Batch();
  guide.box(0,.646,0,.084,1.292,.087,iron);guide.box(0,1.396,0,2.065,.643,.099,'214940m');
  installSite(guide,'博物园 · 站房导向',x,z,g.yaw,66);
  decal(plate('站房与月台　↑','交大磁浮　·　自由号','#214940','#f6ecd0',3.24),2.046,.629,
   ...siteAt(x,z,g.yaw)(0,1.396,.054),g.yaw,outdoor,54,false);
  siteBlock([x,0,z],.693);
 }
 {
  const h=hall.point,rot=hall.yaw,v=seeded(213948);
  for(const [id,r]of [['RailHall',318],['ParkCourt',168],['WPTrain',61]])
   place(id,hall.x,hall.z,rot,0,1,r);
  place('Sidings',railYard.x,railYard.z,railYard.yaw,0,1,168);
  const sign=(sheet,w,l,u,y,d,turn=0,range=57)=>decal(sheet,w,l,...h(u,y,d),rot+turn,outdoor,range);
  sign(plate('机 车 博 物 园','',null,'#f8deb1',5.28,true),2.705,.581,0,3.702,11.161,0,107);
  sign(plate('韶山 1 型    ·    0818   →','','#27413c','#ffefd2',6.61),3.409,.57,0,3.774,.573);
  sign(plate('詹 天 佑','',null,'#dfbd76',4.1,true),1.13,.31,6.21,1.136,14.192);
  sign(plate('自 由 号','',null,'#e5eaf1',4.1,true),.67,.167,-7.012,1.697,6.06,PI/2,24);
  sign(plate('WPTrain','',null,'#32445b',4.63),.665,.144,-6.974,1.199,6.06,PI/2,24);
  sign(plate('自由号','WPTrain',null,'#343f4a',2.96),1.33,.49,-2.402,3.884,6.06,PI/2,35);
  const ids=['JS 8328','DF4 7019','SS1 0818','CFC-01','WPTrain','詹天佑'],
   titles=['建设型蒸汽机车','东风 4 型内燃机车','韶山 1 型电力机车','交大磁浮列车','自由号','京张铁路'],
   notes=[['煤水车与机车相连','连杆带动四对动轮'],['柴油机带动发电机','牵引电机驱动车轮'],['车顶受电弓从接触网取电','两端各设一个司机室'],['车厢下方是悬浮装置','沿专用导向梁运行'],['白色流线型车身','陈列于站房内'],['詹天佑主持修建','青龙桥站的人字形线路']];
  // Original vector elevations for the red and white exhibition panels.
  // Reuse the same drawings on the tilted trackside enamel signs.
  const cards=titles.map((title,i)=>{
   const [cv,c]=cc(600,342);
   c.fillStyle='#efe6d2';c.fillRect(0,0,600,342);c.fillStyle='#993627';c.fillRect(0,0,600,73);
   c.fillStyle='#fff0d5';c.font='bold 32px '+song;c.fillText(title,29,47,351);
   c.font='bold 23px Georgia,'+song;c.textAlign='right';c.fillText(ids[i],569,47);c.textAlign='left';
   c.fillStyle='#dccfb9';for(let y=91;y<228;y+=15)c.fillRect(34,y,530,1);
   c.fillStyle='#63564b';c.fillRect(44,217,508,3);
   const col=['#292c2c','#2c5146','#667365','#24629c','#faf9ec','#84523a'][i];
   c.fillStyle=col;
   if(i===0){
    c.fillRect(67,143,146,49);c.fillRect(222,114,73,78);c.fillRect(293,144,210,48);
    c.fillRect(456,118,22,40);c.fillRect(449,113,35,9);c.fillRect(215,108,86,8);
    c.fillStyle='#e7cfab';c.fillRect(243,124,35,27);
    for(let j=0;j<8;j++)circle(c,j>2?'#9d3b2e':'#3c3835',91+54*j,202,15);
    c.fillStyle='#ddd0b8';c.fillRect(252,199,228,4)
   }else if(i===5){
    c.strokeStyle=col;c.lineWidth=9;c.beginPath();c.moveTo(72,207);c.lineTo(476,154);c.lineTo(233,154);c.lineTo(117,102);c.stroke();
    for(const p of [[72,207],[476,154],[117,102]])circle(c,'#b54232',...p,9)
   }else{
    c.beginPath();c.roundRect(66,124,461,72,i===4?32:12);c.fill();
    c.fillStyle='#28343a';for(let j=0;j<9;j++)c.fillRect(87+j*47,133,38,25);
    c.fillStyle=i===3?'#f4eee2':'#d2b375';c.fillRect(68,162,456,9);
    c.fillStyle='#56504a';c.fillRect(85,196,421,8);
    if(i<3)for(let j of [120,153,186,409,442,475])circle(c,'#493d33',j,205,11);
    if(i===2){c.strokeStyle='#4d4943';c.lineWidth=3;c.beginPath();c.moveTo(162,124);c.lineTo(204,107);c.lineTo(162,89);c.stroke()}
   }
   c.fillStyle='#742a21';c.fillRect(32,245,5,61);
   c.font='23px '+song;c.fillStyle='#403635';notes[i].forEach((s,j)=>c.fillText(s,54,266+j*33));
   return cv
  });
  for(const [x,w,i] of [[-12,7.8,0],[10.38,6.18,3]])
   for(let j=0;j<3;j++)sign(cards[i+j],w/3-.24,1.316,x+w*(j-1)/3,1.741,12.416,0,46);
  for(const [u,i] of [[-5.37,0],[4.23,1]]){
   const [sheet,c]=cc(320,504);c.fillStyle='#8a2a25';c.fillRect(0,0,320,504);
   c.fillStyle='#ffead0';c.textAlign='center';c.font='bold 39px '+song;
   c.fillText(i?'机车陈列':'铁路记忆',160,72);
   c.font='18px Georgia';c.fillText(i?'LOCOMOTIVES':'THE RAILWAY',160,113);
   c.drawImage(cards[i?2:5],12,149,296,169);c.drawImage(cards[i?0:3],12,323,296,169);
   sign(sheet,1.25,1.962,u,1.767,17.22)
  }
  for(const [i,[kind,x,z]]of plan.exhibits.entries()){
   const [,,turn,y]=plan.park[kind],theta=rot+turn,at=siteAt(x,z,theta);
   place(kind,x,z,theta,y,1,246);
   const badge=(sheet,w,l,p,q,r,angle)=>decal(sheet,w,l,...at(p,y+q,r),theta+angle,outdoor,64);
   const number=plate(i===3?'交大磁浮   CFC-01':ids[i],'',i===3?'#214985':'#962924','#f2eddb',i===3?6.99:4.52);
   badge(number,[1.19,1.32,1.32,2.422][i],[.3,.286,.286,.321][i],[6.47,9.463,8.963,9.117][i],[2.1,1.54,1.54,2.066][i],0,PI/2);
   for(const s of [-1,1]){
    const a=s===1?0:PI;
    if(!i){
     badge(number,1.42,.35,-4.53,2.118,s*1.612,a);
     badge(plate('JS   8328','',null,'#deddd1',5.88),1.75,.41,-10.72,2.26,s*1.53,a)
    }else if(i===3)badge(plate('交 大 磁 浮     CFC-01','',null,'#a82226',7.75,true),5.77,.693,-.49,1.803,s*1.658,a);
    else badge(number,1.98,.35,0,1.65,1.719*s,a)
   }
   const [cx,,cz]=at(i===0?-4.058:0,0,0);
   land.save();land.translate(cx,cz);land.rotate(-theta);
   contact(0,0,i===0?11.8:10.48,2.96,.67);land.restore()
  }
  const fixtures=new Batch();
  for(const [i,x,d,y,turn]of [[0,24.65,37.1,.109,-PI/2],[1,19.09,17.2,.109,-PI/2],[2,11.46,-.88,.42,-PI/2],[3,-16.84,24.673,0,1.075]]){
   const pos=siteAt(x,d,turn);
   for(const s of [-1,1]){
    fixtures.rod(pos(s*.444,y,0),pos(s*.444,y+.771,0),.044,'b43828m');
    fixtures.rod(pos(s*.444,y+.771,0),pos(s*.444,y+1.004,-.396),.048,'b43828m');
    fixtures.rod(pos(s*.444,y+.036,-.403),pos(s*.444,y+.036,.232),.04,'a83424m')
   }
   const a=-.721;
   fixtures.poly([[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>pos(s*.728,y+1.18+t*.33,-.286-t*.29)),'aa271fm');
   const [u,,w]=pos(0,0,-.252);
   sign(cards[i],1.329,.771,u,y+1.209,w,turn,34).rotateX(a);
   siteBlock(h(x,0,d),.96)
  }
  installSite(fixtures,'博物园 · 机车斜展牌',hall.x,hall.z,rot,99);
  const near=new Batch();
  // The switch bed widens from the grass shoulders towards the two frogs.
  const {tracks,switches}=plan.yard;
  const links=switches.map(([x,i,j,l])=>[x,x+l,(tracks[i]+tracks[j])/2]);
  for(const [a,b,d]of links)area(land,region(railYard,(a+b)/2,d,b-a,3.36),'#8c867b');
  for(const d of tracks){
   area(land,region(railYard,-8.6,d,77.53,3.509),'#868174');
   for(let j=0;j<1904;j++){
    const x=-46.917+76.891*v(),z=d+v()*5.535-2.764;
    const along=abs(z-d)<1.814||links.some(([a,b,w])=>x>a&&x<b&&abs(z-w)<1.08);
    if(along){
     const a=[x-.14,.012,z-.088],b=[x+.123,.017,z-.058],c=[x+.042,.018,z+.127],p=[x,.026+v()*.077,z];
     near.poly([a,p,b],j%3?'726b62s':'989281s');near.poly([b,p,c],'aaa494s');near.poly([c,p,a],'615e53s')
    }else{
     const t=.058+.126*v(),c=['a6a45af','858b4af','687643f'][j%3];
     near.poly([[x-.039,.011,z],[x+.035,.01,z],[x-.085,t,z+.027]],c);
     near.poly([[x,.01,z-.051],[x,.016,z+.042],[x+.094,t,z-.063]],c);
     if(j%8===1)near.poly([[x+.04,t-.03,z-.065],[x+.122,t-.03,z-.063],[x+.081,t+.04,z-.063]],'e6c768f')
    }
   }
  }
  const ballast=near.build('机车博物园 · 道砟',outdoor,92,worldMat,false);
  ballast.position.set(railYard.x,0,railYard.z);ballast.rotation.y=railYard.yaw;
  records.at(-1).x=railYard.x;records.at(-1).z=railYard.z;
  const tiles=new Batch();
  // Stagger the cut stone joints on the approach. The raised platform has
  // alternating pairs of pavers, with the white nosing left exposed.
  for(let j=0;j<13;j++){
   const z=21.761+j*.742;
   for(let i=0;i<12;i++){
    const x=-7.181+i*1.176+.588*(j%2);
    if(x< -4&&x> -7&&z<24.66)continue;
    tiles.poly([[x,.021,z],[x+1.14,.021,z],[x+1.14,.021,z+.709],[x,.021,z+.709]],tone('beafa0s',.91+.14*v()))
   }
  }
  for(let j=0;j<7;j++)for(let i=0;i<51;i++){
   const z=-3.28+i*.457,x=9.60+.457*j;
   for(let k=0;k<2;k++){
    const a=x+.228*k*((i+j)%2),b=z+.228*k*((i+j+1)%2),w=(i+j)%2?.217:.443,l=.66-w;
    tiles.poly([[a,.43,b],[a+w,.43,b],[a+w,.43,b+l],[a,.43,b+l]],tone('bc9e7as',.85+.23*v()))
   }
  }
  const trail=tiles.build('机车博物园 · 站台与石径',outdoor,92,worldMat,false);
  trail.position.set(hall.x,0,hall.z);trail.rotation.y=rot;
  records.at(-1).x=hall.x;records.at(-1).z=hall.z;
  // Mature trees use the existing instanced campus canopy and bark.
  for(const [u,d,sz,elev] of [[-15.11,20.37,1.19,1.259],[10.78,20.37,1.288,1.259],[-15,27.31,1.26,0],
    [-24.76,28.4,1.37,0],[-25.94,19.28,1.053,0],[-25.497,11.2,1.27,0],[-24.8,5.76,1.291,0],
    [-22.9,.84,1.132,0],[10.62,26.6,1.293,0],[-12,-11.5,1.341,0],[6.7,-12.1,1.08,0]]){
   const [x,z]=hall.plan(u,d);
   shrubBeds.push([x,z,sz,0,elev]);siteBlock([x,0,z],.782);contact(x,z,3.66,4.99)
  }
  for(let j=0;j<18;j++){
   const [x,z]=hall.plan(-47+4.404*j,-21.769-v()*1.672);
   if(Math.hypot(x-plan.planes[1][0],z-plan.planes[1][1])<12.4)continue;
   shrubBeds.push([x,z,.908+v()*.615,j%3===1?2:0,0]);siteBlock([x,0,z],.713)
  }
  for(const [a,b,z,y,scale]of [[-17.45,-6.79,20.39,1.092,.469],[4.743,13.534,20.39,1.092,.469],
    [-14.34,-12.47,27.1,-.11,.491],[-12.44,-8.11,27.1,-.084,.217],[-24.95,-18.45,30.69,-.126,.492]]){
   for(let i=a;i<b;i+=.46)for(const s of [-1,1]){
    const [x,w]=hall.plan(i,z+s*.326);
    shrubBeds.push([x,w,scale+v()*.074,3,y])
   }
  }
  for(const [x,z]of [[-7.138,22.07],[5.26,22.07],[-22,9.26],[12.32,6.8]]){
   campGlow.push([...h(x,3.61,z),2.537,.845]);siteBlock(h(x,0,z),.641)
  }
  for(let i=0;i<6;i++)for(const d of [0,3.95,8.18])campGlow.push([...h(-18.031+4.096*i,3.492,d),1.035,.48]);
  campGlow.push([...cab.point(0,3.412,1.763),1.912,.67])
 }
 // The SS1 mesh includes the inner face of the door in its final, open pose.
 // Swing the outer panel inward about the right jamb, then hand off to that face.
 const railDoor=new T.Group();
 let doorFraction=0;
 {
  railDoor.position.set(...cab.point(.76,plan.park.SS1[3]+2.255,1.566));
  railDoor.rotation.y=cab.yaw;outdoor.add(railDoor);
  const panel=new Batch();
  panel.box(-.76,0,0,1.49,2.276,.072,'829589m');
  panel.box(-.76,-.112,.043,1.49,.216,.017,'eadfc6m');
  panel.box(-.76,.536,.043,1.024,.889,.044,'2c3939m');
  panel.box(-.76,.536,.068,.893,.766,.018,'374a55m');
  for(const y of [-.82,-.695,-.57])panel.box(-.76,y,.048,.846,.048,.024,'536f68m');
  panel.box(-1.26,-.182,.066,.119,.287,.04,'3a483em');
  panel.box(-1.155,-.131,.104,.272,.046,.063,brass);
  panel.rod([-1.26,-.251,.088],[-1.26,-.251,.094],.037,brass,12);
  panel.build('韶山 1 型 · 车门',railDoor)
 }
 function animateCab(dt){
  const open=atCab();
  doorFraction=reduced?+open:clamp(doorFraction+dt*(open?1:-1)/.8);
  railDoor.rotation.y=cab.yaw-PI*.5*doorFraction*doorFraction*(3-2*doorFraction);
  railDoor.visible=doorFraction<1&&sq(player.x-cab.x)+sq(player.z-cab.z)<sq(155)
 }
