 // The atlas uses the outdoor meshes in their original transforms. The
 // orthographic pass has its own light, tree proxies and cached shadow map.
 function buildAtlas(){
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,2,7600);
  const blocks=new T.Group(),fine=new T.Group();
  const gridLight=v3(-.43,.87,-.41).normalize();
  const size=min(3072,renderer.capabilities.maxTextureSize);
  const target=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const light=new T.OrthographicCamera(-1120,1120,1120,-1120,10,4200);
  const middle=v3(655,0,0);
  light.position.copy(middle).addScaledVector(gridLight,2100);
  light.lookAt(middle);light.updateMatrixWorld();
  const matrix=new T.Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse);
  const uniforms={sunDir:{value:gridLight},depthMap:{value:target.texture},lightVP:{value:matrix},taps:{value:1/size}};
  const lighting='uniform vec3 sunDir;\n'+shadowCode.slice(0,shadowCode.indexOf('vec3 aerial'))
    .replace('p+n*.036','p+n*.15').replace('.00034-.00037','.000075-.00009');
  const mk=(vert,frag,more={})=>new T.ShaderMaterial({vertexShader:vert,fragmentShader:lighting+frag,uniforms:{...uniforms,...more},side:T.DoubleSide});
  const surfaces=mk(vertexCode,`
   varying vec3 wp,c0;
   varying float ma;
   void main(){
    vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
    float up=abs(n.y);
    vec3 p=c0;
    if(abs(ma-8.)<.1 && up>.7)p=mix(p,vec3(.82,.81,.76),.74);
    if(abs(ma-5.)<.1)p=mix(p,vec3(.30,.43,.48),.49);
    if(abs(ma-4.)<.1)p=mix(p,vec3(.71,.35,.25),.37);
    if(abs(ma-6.)<.1)p=mix(p,vec3(.96,.83,.65),.6);
    float exposure=direct(wp,n);
    vec3 fill=vec3(.67,.735,.80)+vec3(.13)*up;
    vec3 key=vec3(.38,.314,.227)*max(0.,dot(n,sunDir));
    p=p*(fill+key*exposure)+vec3(.065,.063,.052);
    p*=.89+.11*smoothstep(0.,3.3,wp.y);
    gl_FragColor=vec4(min(p,vec3(.995)),1.);
   }`);
  // Use wide strokes to keep the public entrance aprons inside the base.
  const [silhouette,pen]=cc(2048,2048);
  pen.fillStyle='black';pen.fillRect(0,0,2048,2048);
  pen.scale(2048/N,2048/N);pen.translate(bx,bz);pen.lineJoin='round';
  trace(pen,plan.edge);pen.strokeStyle='#fff';pen.lineWidth=44;pen.stroke();pen.fillStyle='#fff';pen.fill();
  pen.fillRect(-50,-44,68,87);
  for(const [outer] of plan.water){trace(pen,outer);pen.lineWidth=11;pen.stroke();pen.fill()}
  const mask=tex(silhouette);mask.flipY=false;
  const [occlusion,oc]=cc(1024,1024);
  oc.filter='blur(8px)';oc.drawImage(silhouette,0,0,1024,1024);
  const shade=tex(occlusion);shade.flipY=false;
  const stage=mk(passGeo,`
   uniform sampler2D cutout,paved,falloff;
   varying vec3 wp;
   float landAt(vec2 uv){
    return texture2D(cutout,uv).r;
   }
   void main(){
    vec2 pos=wp.xz;
    vec2 uv=(pos+vec2(135.,900.))/1800.;
    float inside=landAt(uv);
    if(inside<.47){
     vec2 a=abs(fract(pos/64.-.5)-.5)*64.;
     vec2 g=max(fwidth(pos),vec2(.0001));
     float grid=1.-smoothstep(.0,.75,min(a.x/g.x,a.y/g.y));
     float shadow=texture2D(falloff,uv-vec2(.008,.012)).r;
     vec3 bg=vec3(.898,.924,.911)+.035*exp(-.000001*dot(pos-vec2(560.,20.),pos-vec2(560.,20.)));
     bg-=grid*vec3(.036,.031,.032)+vec3(.23,.22,.194)*shadow;
     if(landAt(uv-vec2(.004,.001))>.48)bg=mix(bg,vec3(.405,.511,.427),.7);
     gl_FragColor=vec4(bg,1.);
     return;
    }
    vec3 col=texture2D(paved,uv).rgb;
    float green=smoothstep(.049,.104,min(col.g-col.b,col.g-col.r+.096));
    vec3 turf=vec3(.619,.751,.568)+(col.g-.52)*vec3(.84,.81,.66);
    vec3 stone=mix(col,vec3(.89,.873,.808),.50);
    vec3 base=mix(stone,turf,green);
    if(col.r>col.g+.16)base=mix(col,vec3(.824,.496,.357),.3);
    if(col.g>col.r+.05 && col.b>col.r+.035)base=mix(col,vec3(.42,.689,.679),.41);
    float s=direct(wp,vec3(0.,1.,0.));
    gl_FragColor=vec4(base*(vec3(.638,.712,.755)+s*vec3(.362,.288,.245)),1.);
   }`,{cutout:{value:mask},falloff:{value:shade},paved:{value:groundTex}});
  const base=new T.Mesh(new T.PlaneGeometry(26000,26000),stage);base.rotation.x=-PI/2;base.position.y=-.016;
  scene.add(base);
  const lake=new T.Mesh(waterMesh.geometry,mk(passGeo,`
   varying vec3 wp;
   uniform sampler2D lakeNoise;
   void main(){
    float r=texture2D(lakeNoise,wp.xz*vec2(.005,.001)).r;
    float sh=direct(wp,vec3(0.,1.,0.));
    gl_FragColor=vec4(vec3(.276,.635,.663)*(.84+.16*sh)+.029*r,1.);
   }`,{lakeNoise:{value:noiseTex}}));
  scene.add(lake);
  scene.add(blocks,fine);
  outdoor.updateMatrixWorld(true);
  for(const {obj,dist} of records){
   if(!obj.isMesh||obj.isInstancedMesh||obj===steps||!obj.geometry.getAttribute('rgba'))continue;
   if(obj===waterMesh||obj.name==='校外远景'||obj.name==='落叶'||obj.name.includes('水草'))continue;
   const node=new T.Mesh(obj.geometry,surfaces);node.name=obj.name;
   node.matrixAutoUpdate=false;node.matrix.copy(obj.matrixWorld);
   (dist>0&&dist<162?fine:blocks).add(node)
  }
  // Sharing a few faceted crowns keeps the overview responsive on integrated GPUs.
  const r=seeded(33508),dummy=new T.Object3D();
  const eligible=trunks.filter(([x,z])=>inRing(x,z,plan.edge)||x<30&&abs(z)<48);
  const treeMeshes=[];
  for(let i=0;i<4;i++){
   const geo=new T.IcosahedronGeometry(1,i===3?0:1),colors=[],pts=geo.getAttribute('position');
   const color=['517e55','759249','33765e','d69b34'][i];
   for(let j=0;j<pts.count;j++)colors.push(...tone(color,.9+pts.getY(j)*.28+r()*.098));
   const instances=new T.InstancedMesh(decorate(geo,colors),surfaces,eligible.length);
   instances.count=0;instances.name='鸟瞰树冠 '+i;blocks.add(instances);treeMeshes.push(instances)
  }
  for(const [x,z,k] of eligible){
   const autumn=abs(z-12)<6&&x<455||abs(z+10)<7&&x<405;
   const i=autumn?3:r()<.09?3:Math.floor(r()*3);
   const shape=treeMeshes[i],m=clamp(k,.44,1.91)*(.91+r()*.27);
   dummy.scale.set(3.13*m,(i===2?5.48:3.56)*m,3.17*m);
   dummy.position.set(x,dummy.scale.y+1.49*m,z);dummy.rotation.y=r()*PI;
   dummy.updateMatrix();shape.setMatrixAt(shape.count++,dummy.matrix)
  }
  for(const g of treeMeshes)g.computeBoundingSphere();
  // A separate pass projects building and canopy shadows onto paths and roofs.
  function bake(){
   const old=renderer.getClearColor(new T.Color());
   scene.overrideMaterial=depthMat;base.visible=lake.visible=fine.visible=false;
   renderer.setRenderTarget(target);renderer.setClearColor(0xffffff);renderer.render(scene,light);
   renderer.setRenderTarget(null);renderer.setClearColor(old);
   scene.overrideMaterial=null;base.visible=lake.visible=true
  }
  bake();
  let width=0,height=0,pivotX=0,pivotY=0,unit=1;
  const orbit={x:644,z:0,yaw:-.214,pitch:.82,zoom:1};
  let fit=null,anim=null,redraw=true;
  function measure(rect){
   const refit=fit&&!anim&&Object.keys(fit).every(k=>abs(orbit[k]-fit[k])<.0001);
   const portrait=rect.h>rect.w*1.18;
   const yaw=portrait?-1.49:-.213, pitch=portrait?1.19:.838, c=cos(yaw),s=sin(yaw);
   const pts=plan.edge.map(([x,z])=>[-s*x+c*z,c*x+s*z]);
   const [x0,y0,x1,y1]=limits(pts),u=(x0+x1)*.5,v=(y0+y1)*.5;
   fit={x:-s*u+c*v,z:u*c+v*s,yaw,pitch,zoom:1};
   if(refit)Object.assign(orbit,fit);
   unit=min(rect.w/(x1-x0+(portrait?82:130)),rect.h/((y1-y0)*sin(pitch)+105));
   pivotX=rect.x+rect.w*.5;pivotY=rect.y+rect.h*.5;
   width=innerWidth;height=innerHeight;redraw=true
  }
  function jump(to,now=false){
   if(now||reduced){Object.assign(orbit,to);anim=null}
   else anim={start:performance.now(),from:{...orbit},to:{...orbit,...to}};
   redraw=true
  }
  function home(now=false){jump(fit,now)}
  function point(x,z,zoom=3.4,now=false){
   jump({x,z,zoom:clamp(zoom,1,18)},now)
  }
  const px=()=>unit*orbit.zoom;
  function fromScreen(x,y){
   const c=cos(orbit.yaw),s=sin(orbit.yaw),right=(x-pivotX)/px(),fwd=(pivotY-y)/px()/sin(orbit.pitch);
   return [orbit.x-s*right+c*fwd,orbit.z+c*right+s*fwd]
  }
  function projectPoint([x,z,h=0]){
   const c=cos(orbit.yaw),s=sin(orbit.yaw),dx=x-orbit.x,dz=z-orbit.z;
   return [pivotX+px()*(c*dz-s*dx),pivotY-px()*((c*dx+s*dz)*sin(orbit.pitch)+h*cos(orbit.pitch))]
  }
  function adjust(dx,dz){
   orbit.x=clamp(orbit.x+dx,-72,1480);orbit.z=clamp(orbit.z+dz,-852,860);
   anim=null;redraw=true
  }
  function zoom(factor,x=pivotX,y=pivotY){
   const before=fromScreen(x,y);
   orbit.zoom=clamp(orbit.zoom*factor,.65,21);
   const after=fromScreen(x,y);adjust(before[0]-after[0],before[1]-after[1])
  }
  function drag(dx,dy,spin){
   if(spin){
    orbit.yaw=lerpAng(orbit.yaw-dx*.006);
    orbit.pitch=clamp(orbit.pitch+dy*.005,.28,1.535)
   }else{
    const [u,v]=fromScreen(pivotX-dx,pivotY-dy);adjust(u-orbit.x,v-orbit.z)
   }
   anim=null;redraw=true
  }
  function pick(x,y){
   for(const [b,s] of related){
    const p=fromScreen(x,y+px()*b.h*cos(orbit.pitch));
    if(inRing(...p,b.p)&&!b.holes.some(h=>inRing(...p,h)))return s
   }
   const [a,b]=fromScreen(x,y);
   return catalog.find(v=>v.featured&&Math.hypot(v.anchor[0]-a,v.anchor[1]-b)*px()<22)
  }
  function draw(){
   if(!redraw)return false;
   if(anim){
    const t=clamp((performance.now()-anim.start)/460),u=t*t*(3-2*t);
    for(const k of ['x','z','pitch','zoom'])orbit[k]=mix(anim.from[k],anim.to[k],u);
    orbit.yaw=anim.from.yaw+lerpAng(anim.to.yaw-anim.from.yaw)*u;
    if(t===1)anim=null
   }
   const scale=px();
   cam.left=-pivotX/scale;cam.right=(width-pivotX)/scale;cam.top=pivotY/scale;cam.bottom=(pivotY-height)/scale;
   const {yaw,pitch,x,z}=orbit;
   cam.position.set(x-3600*cos(pitch)*cos(yaw),3600*sin(pitch),z-3600*cos(pitch)*sin(yaw));
   cam.lookAt(x,0,z);cam.updateProjectionMatrix();
   fine.visible=orbit.zoom>2.2;
   renderer.render(scene,cam);redraw=!!anim;return true
  }
  return {orbit,home,point,zoom,drag,measure,pick,project:projectPoint,fromScreen,px,draw,bake,jump,
   dirty(){redraw=true},treeMeshes,base,blocks}
 }
