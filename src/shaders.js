 // Shared tiny repeatable noise map supplies stone grain, ripples, clouds and fibres.
 const [no,ng]=cc(256,256),noisePixels=ng.createImageData(256,256);
 for(let i=0;i<noisePixels.data.length;i+=4){
  noisePixels.data[i]=rnd()*255;noisePixels.data[i+1]=rnd()*255;noisePixels.data[i+2]=rnd()*255;noisePixels.data[i+3]=255
 }
 ng.putImageData(noisePixels,0,0);const noiseTex=tex(no,true);
 noiseTex.magFilter=T.LinearFilter;noiseTex.minFilter=T.LinearFilter;noiseTex.generateMipmaps=false;
 const sun=v3(.824,.336,-.506).normalize();
 const shadowSize=renderer.capabilities.maxTextureSize>=2048?2048:1024;
 const sunCam=new T.OrthographicCamera(-54,54,54,-54,.2,220);
 const depthRT=new T.WebGLRenderTarget(shadowSize,shadowSize,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 const depthMat=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
 const shadowClip=new T.Matrix4(),U={seconds:{value:0},frost:{value:0},noiseField:{value:noiseTex},sunDir:{value:sun},depthMap:{value:depthRT.texture},lightVP:{value:shadowClip},taps:{value:1/shadowSize}};
 const noiseCode=`
 uniform sampler2D noiseField;
 uniform vec3 sunDir;
 uniform float seconds,frost;
 float n2(vec2 u){return texture2D(noiseField,(u+.5)/256.).r;}
 float fb(vec2 u){return .57*n2(u)+.263*n2(u*2.067+14.52)+.116*n2(u*4.27-99.)+.051*n2(u*8.84);}
 vec3 skyColor(vec3 dir){
  float h=max(.0,dir.y);
  vec3 bottom=mix(vec3(.985,.691,.51),vec3(.685,.696,.788),smoothstep(.15,1.25,distance(sunDir.xz,dir.xz)));
  vec3 col=mix(bottom,vec3(.291,.432,.628),smoothstep(.0,.54,h));
  col=mix(col,vec3(.068,.156,.318),smoothstep(.39,.99,h));
  float angle=length(dir-sunDir);
  col+=vec3(1.,.54,.17)*(.34*exp(-4.8*angle)+.56*exp(-14.*angle));
  col=mix(col,vec3(.451,.58,.765),frost*.29);
  return col;
 }
 `;
 const skyMat=new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthTest:false,depthWrite:false,
 vertexShader:`varying vec3 ori;void main(){ori=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:noiseCode+`
 varying vec3 ori;
 void main(){
  vec3 dir=normalize(ori); float a=length(dir-sunDir),h=dir.y;
  vec3 c=skyColor(dir);
  vec2 st=dir.xz/max(.065,h+.08);st.x+=seconds*.004;
  float cloud=fb(st*vec2(2.4,4.62))+.127*fb(st*16.);
  float amount=smoothstep(.46,.76,cloud)*smoothstep(.026,.131,h)*(1.-smoothstep(.5,.84,h));
  vec3 light=mix(vec3(.71,.611,.626),vec3(1.,.837,.657),(1.-smoothstep(.39,.64,cloud))*(.48+.52*exp(-a*2.)));
  c=mix(c,light,amount*.68);c+=vec3(1.,.8,.44)*(1.-smoothstep(.021,.024,a))*.93;
  c+=vec3(.98,.582,.34)*exp(-a*24.)*.34;
  if(h<.23){
   vec2 edge=normalize(dir.xz);
   float farH=.047+.113*fb(edge*vec2(5.14,8.68))+.01*fb(edge*87.);
   float midH=.009+.112*fb(edge*9.44+83.)+.013*fb(edge*138.);
   float nearH=.016+.037*fb(edge*34.)+.012*n2(edge*281.);
   float behind=1.-smoothstep(farH-.003,farH,h);
   vec3 fogColor=mix(vec3(.59,.617,.697),vec3(.93,.706,.552),pow(max(.0,dot(dir,sunDir)),4.));
   c=mix(c,mix(fogColor,vec3(.456,.499,.61),.153),behind*.57);
   c=mix(c,mix(fogColor,vec3(.336,.422,.565),.263),1.-smoothstep(midH-.0035,midH,h));
   c=mix(c,mix(fogColor,vec3(.224,.331,.393),.474),1.-smoothstep(nearH-.002,nearH,h));
  }
  float sq=clamp(-h*4.,0.,1.);
  c=mix(c,vec3(.32,.377,.383),sq);
  gl_FragColor=vec4(c,1.);
 }`});
 const dome=new T.Mesh(new T.SphereGeometry(800,38,22),skyMat);dome.renderOrder=-100;outdoor.add(dome);
 const vertexCode=`
 attribute vec4 rgba;
 varying vec3 wp,c0;
 varying float ma;
 void main(){
  vec4 v=vec4(position,1.);
  #ifdef USE_INSTANCING
   v=instanceMatrix*v;
  #endif
  wp=(modelMatrix*v).xyz;
  c0=rgba.rgb;ma=rgba.a*255.;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`;
 const shadowCode=`
 uniform mat4 lightVP;
 uniform sampler2D depthMap;
 uniform float taps;
 float ztest(vec2 p,float d){
  vec4 packedDepth=texture2D(depthMap,p);
  float depth=dot(packedDepth,vec4(1./16777216.,1./65536.,1./256.,1.)*(255./256.));
  return step(d,depth);
 }
 float direct(vec3 p,vec3 n){
  vec4 l=lightVP*vec4(p+n*.036,1.);
  vec3 uv=l.xyz*.5+.5;
  float border=max(abs(uv.x-.5),abs(uv.y-.5));
  if(border>.499||uv.z>=1.||uv.z<=0.)return .76;
  vec2 r=uv.xy/taps-.5,f=fract(r),q=(floor(r)+.5)*taps;
  float d=uv.z-.00034-.00037*(1.-max(.0,dot(n,sunDir)));
  float a=ztest(q,d),b=ztest(q+vec2(taps,0.),d),c=ztest(q+vec2(.0,taps),d),e=ztest(q+taps,d);
  float value=mix(mix(a,b,f.x),mix(c,e,f.x),f.y);
  return mix(value,.76,smoothstep(.388,.5,border));
 }
 vec3 aerial(vec3 color,vec3 ray,float depth){
  vec3 f=mix(vec3(.667,.676,.722),vec3(.988,.774,.596),pow(max(0.,dot(ray,sunDir)),4.));
  f=mix(f,vec3(.496,.59,.738),frost*.38);
  float haze=1.-exp(-depth*(mix(.00272,.00183,smoothstep(0.,.14,ray.y))+.001*frost));
  vec3 graded=clamp((color-.31)*1.077+.306,.0,1.37);
  return mix(graded,f,haze);
 }
 `;
 const bodyCode=noiseCode+shadowCode+`
 varying vec3 wp,c0;
 varying float ma;
 uniform float indoor;
 float lineWidth(float a,float b){return 1.-smoothstep(b*.38,b,abs(a));}
 vec3 skin(vec3 p,vec3 n,vec3 view,float kind,vec3 base,out float shiny,out float emission){
  vec3 col=base;
  shiny=.0;emission=.0;
  vec2 st=abs(n.y)>.72?p.xz:vec2(abs(n.x)>abs(n.z)?p.z:p.x,p.y);
  float px=max(length(dFdx(st)),length(dFdy(st)));
  float fine=(n2(st*177.)-.5)*(1.-smoothstep(.006,.049,px)),soft=fb(st*1.3)-.5;
  if(kind<.5){col*=1.+soft*.17+fine*.056;}
  else if(kind<1.5){
   vec2 v=st*vec2(.91,1.78);vec2 dist=abs(fract(v)-.5);
   float joint=smoothstep(.491,.499,max(dist.x,dist.y));
   col*=1.+soft*.244+fine*.1+(n2(floor(v))-.5)*.061-.12*joint;shiny=.075;
  }else if(kind<2.5){
   shiny=.48;float f=pow(1.-clamp(dot(view,n),.0,1.),3.);
   col*=1.+.051*fine+.086*soft;col+=mix(vec3(.014,.028,.039),vec3(.22,.236,.238),f);
  }else if(kind<3.5){
   float g=st.y*12.+sin(st.x*.9)*.79+soft*.9;
   col*=.954+.059*sin(g*6.4+fb(st*6.)*8.)+fine*.101;shiny=.13;
  }else if(kind<4.5){
   vec2 v=st*vec2(3.8,10.7);
   v.x+=mod(floor(v.y),2.)*.5;
   vec2 ix=floor(v);vec2 joint=abs(fract(v)-.5);
   float mortar=max(smoothstep(.464,.492,joint.x),smoothstep(.415,.486,joint.y));
   col*=.967+.184*(n2(ix)-.5)+soft*.204+fine*.133;
   col=mix(col,vec3(.664,.594,.546),mortar*.49);
  }else if(kind<5.5){
   vec3 r=reflect(-view,n);
   float fade=.34+.63*pow(1.-abs(dot(n,view)),2.);
   float warm=step(.66,base.r);
   vec2 refl=vec2(dot(r,vec3(.711,0.,-.7)),r.y)+.004*(fb(st*2.2)-.5);
   float cloud=fb(refl*vec2(4.17,13.77)+.12);
   float skyline=-.043+.156*fb(vec2(refl.x*27.,31.5))+.033*fb(refl*77.);
   float height=refl.y+.019*p.y;
   float treeLine=smoothstep(skyline-.034,skyline+.032,height);
   vec3 reflectColor=mix(vec3(.087,.157,.167)+.107*cloud,skyColor(r)*.76+.097*cloud,treeLine);
   float skyBand=smoothstep(-.19,.32,r.y+.17);
   float rim=pow(1.-max(0.,dot(n,view)),3.);
   col=mix(base*.253,reflectColor,clamp(.456+.145*skyBand+.394*rim,0.,1.));
   float blinds=sin((st.y+.091*st.x)*45.)*(1.-smoothstep(.013,.078,px));
   float curtain=.5+.5*sin(st.x*12.14+.324*sin(st.x*21.)+st.y*.142);
   float stripe=.756+.183*curtain+.035*blinds;
   float sill=.53+.44*smoothstep(.04,.83,fract(st.y/3.326+.901));
   float litWindow=warm*stripe*sill*(1.-.681*rim);
   col=mix(col,vec3(.947,.639,.309)*stripe*1.14+.15*reflectColor,litWindow);
   col+=vec3(.117,.146,.169)*(.237+soft)+.11*warm;
   shiny=.6;emission=.63+warm*.31;
  }else if(kind<6.5){
   col=base*1.108+vec3(.077,.023,.0);emission=1.;
  }else if(kind<7.5){
   col*=.83+.23*soft+.14*fine;
  }else if(kind<8.5){
   col*=1.+fine*.14+.22*soft;shiny=.22;
  }else if(kind<9.5){
   col*=.92+.18*soft+.048*fine+.125*cos(st.x*48.+sin(3.*st.y));
  }else if(kind<10.5){
   col*=.9+.2*soft+fine*.066;
  }else if(kind<11.5){
   col*=.89+.24*soft+fine*.06;
  }else if(kind>13.5){
   vec2 panel=st*vec2(.819,2.948);
   float seam=max(smoothstep(.493,.5,abs(fract(panel.x)-.5)),smoothstep(.478,.499,abs(fract(panel.y)-.5)));
   col*=1.121+.25*soft+.077*fine+.047*(n2(floor(panel))-.5)-seam*.215;
   shiny=.13;
  }else{col*=.94+.18*soft+.05*fine;}
  return col;
 }
 void main(){
  vec3 view=normalize(cameraPosition-wp);
  float depth=length(cameraPosition-wp);
  vec3 N=normalize(cross(dFdx(wp),dFdy(wp)));if(dot(N,view)<0.)N=-N;
  float shiny=.0,emit=.0;
  vec3 coat=skin(wp,N,view,ma,c0,shiny,emit);
  float nl=max(0.,dot(sunDir,N));
  float sun=(indoor>.5||nl<.01)?0.:direct(wp,N)*nl;
  vec3 ambient=vec3(.502,.579,.687)+N.y*vec3(.172,.163,.17)-.052*N.z;
  vec3 grade=ambient+vec3(.79,.539,.291)*sun*(1.-frost*.64);
  grade+=vec3(.129,.081,.038)*max(.0,-N.x);
  float ground=.67+.33*smoothstep(-.02,1.47,wp.y);
  if(indoor<.5){
   // Diffuse and warm fill at the places where the lamps are visible.
   vec3 q=wp-vec3(244.15,2.56,88.);q.z=abs(q.z)-2.868;
   float bulbs=2.36/(.49+dot(q,q));
   vec3 d=wp-vec3(244.21,3.13,88.);
   d.z=max(0.,abs(d.z)-2.82);
   bulbs+=1.28/(.462+dot(d,d));
   d=wp-vec3(549.4,4.19,27.32);d.z=max(0.,abs(d.z)-6.42);
   bulbs+=2.13/(1.4+dot(d,d));
   d=wp-vec3(51.8,15.3,-2.03);d.z=max(0.,abs(d.z)-9.);
   bulbs+=.414/(.57+dot(d,d));
   grade+=vec3(.811,.401,.139)*min(.996,bulbs);
   if(wp.x>246.77&&wp.x<261.44&&abs(wp.z-88.)<2.855&&wp.y<3.5){
    vec3 foyer=wp-vec3(247.995,3.351,88.);
    foyer.x=mod(foyer.x+1.16,2.32)-1.16;
    grade=vec3(.726,.642,.52)+vec3(.928,.671,.364)*3.27/(1.43+dot(foyer,foyer));
   }
   if(wp.x>35.&&wp.x<77.&&abs(wp.z-114.51)<5.&&wp.y<4.42){
    vec3 awning=wp-vec3(46.,3.45,114.41);
    awning.x=mod(awning.x+2.7,5.4)-2.7;
    grade+=vec3(.85,.532,.251)*4.13/(2.12+dot(awning,awning));
   }
   if(wp.x>551.&&wp.x<602.&&wp.z>0.&&wp.z<45.&&wp.y<22.){
    // In the atrium the light through the panes has the same spacing as
    // the mullions and the repeating heavier trusses in the Blender roof.
    vec2 a=wp.xz-vec2(553.79,25.985);
    vec2 p=vec2(.131617*a.x+.991300*a.y,-.991300*a.x+.131617*a.y);
    if(abs(p.x)<16.34&&p.y<-.64&&p.y> -44.){
     vec2 ray=p+vec2(.163,.414)*(22.33-wp.y);
     float openArea=(1.-smoothstep(12.23,12.86,abs(ray.x)))*smoothstep(-36.9,-36.,ray.y)*(1.-smoothstep(-10.2,-9.72,ray.y));
     vec2 line=abs(mod(ray+vec2(0.,1.17),vec2(2.571,2.34))-vec2(1.2855,1.17));
     float rib=abs(mod(ray.x+5.142,7.713)-3.8565);
     float shadows=smoothstep(.055,.207,min(line.x,line.y))*smoothstep(.115,.315,rib);
     float glass=(.289+.711*shadows)*openArea*max(0.,dot(N,vec3(-.391,.843,.59)));
     float edge=smoothstep(8.63,14.56,abs(p.x))+.38*smoothstep(-17.2,-11.,p.y);
     grade=mix(grade,vec3(.764,.789,.805)+vec3(.118,.087,.033)*N.y,.681);
     grade*=1.-.232*edge;
     grade+=vec3(.658,.454,.266)*glass;
     if(wp.y<.703&&N.y>.87){
      vec2 grout=abs(mod(p+.601,1.202)-.601);
      float tile=smoothstep(.003,.026,min(grout.x,grout.y));
      grade*=.927+.073*tile-.16*smoothstep(11.,13.,abs(p.x));
      vec2 refl=p+view.xz*min(36.,(22.33-wp.y)/max(.15,view.y));
      float pool=(1.-smoothstep(5.,14.,abs(refl.x)))*smoothstep(-40.,-26.,refl.y);
      grade+=vec3(.107,.141,.189)*pool;
     }
    }
   }
   if(wp.x>776.&&wp.x<802.&&abs(wp.z-562.3)<21.){
    vec3 s=wp-vec3(790.2,4.23,562.3);
    vec2 q=vec2(.068*s.x+.99769*s.z,-.99769*s.x+.068*s.z);
    if(abs(q.x)<18.87&&abs(q.y)<9.46){
     vec3 mount=vec3(abs(mod(abs(q.x)-2.729,4.362)-2.181),s.y,min(abs(q.y-5.216),abs(q.y+1.45)));
     grade+=vec3(1.,.587,.245)*(3.84/(1.89+dot(mount,mount))+.132);
     vec3 glow=vec3(q.x,s.y+1.89,q.y+4.1);
     grade+=vec3(1.,.602,.243)*2.051/(2.73+dot(glow,glow));
    }else if(abs(q.y-9.75)<4.32){
     vec3 lamp=vec3(mod(q.x+7.32,7.3)-3.64,s.y+.75,q.y-9.81);
     grade+=vec3(1.,.542,.197)*1.19/(.69+dot(lamp,lamp));
    }
   }
   float wallShade=1.-smoothstep(.23,1.42,mod(wp.y+.57,3.324));
   grade*=1.-.197*wallShade*(1.-smoothstep(238.,272.,abs(249.-wp.x)))*step(.51,wp.y)*step(wp.y,20.)*step(wp.z,135.)*step(44.,wp.z);
  }
  float highlights=shiny*pow(max(0.,dot(normalize(view+sunDir),N)),42.)*sun;
  if(indoor>1.5){
   float sunlight=direct(wp,N)*max(0.,dot(N,sunDir));
   float windowLight=1.-smoothstep(-2.9,3.5,wp.z);
   grade=vec3(.52,.46,.43)+vec3(.25,.26,.32)*windowLight;
   grade*=.89+.16*N.y-.075*N.z;
   grade+=vec3(.94,.56,.24)*sunlight;
   // Pools of warm light on the two pages under the brass reading lamp.
   vec3 lamp=vec3(abs(wp.x)-.61,wp.y-1.39,wp.z+1.87);
   grade+=vec3(.286,.207,.113)*max(.0,dot(N,-normalize(lamp)))/(.18+dot(lamp,lamp));
   ground=.86+.14*smoothstep(.0,.48,wp.y);
   highlights=shiny*sunlight*pow(max(0.,dot(normalize(view+sunDir),N)),28.);
  }else if(indoor>.5){
   float a=0.;
   for(int i=0;i<6;i++){
    vec3 d=wp-vec3(mod(float(i),2.)*4.3-2.15,3.25,floor(float(i)/2.)*3.2-3.);
    a+=1.38/(1.3+dot(d,d));
   }
   grade=vec3(.38,.384,.425)+vec3(.87,.683,.432)*a*.69;
   grade+=vec3(.5,.357,.24)*smoothstep(2.,5.,-wp.x);
   float sunStripe=mod(wp.z-(wp.x+5.05)*.34+13.25,2.66);
   float high=wp.y+(wp.x+5.14)*.345;
   float lightMask=smoothstep(.17,.276,sunStripe)*(1.-smoothstep(2.38,2.54,sunStripe))*smoothstep(1.117,1.276,high)*(1.-smoothstep(3.21,3.456,high));
   lightMask*=.6+.4*smoothstep(.024,.073,abs(sunStripe-1.33));
   lightMask*=smoothstep(.01,.086,abs(high-2.678));
   grade+=vec3(.632,.391,.128)*lightMask*max(0.,dot(N,normalize(vec3(-1.,.422,.41))));
   grade*=.926+.193*N.y;
  }
  vec3 result=mix(coat*grade*ground,coat,emit)+highlights*vec3(1.,.68,.38);
  if(indoor<.5)result=aerial(result,-view,depth);
  gl_FragColor=vec4(result,1.);
 }`;
 const material=(vs,fs,options={},extra={})=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{...U,...extra},side:T.DoubleSide,extensions:{derivatives:true},...options});
 const worldMat=material(vertexCode,bodyCode,{}, {indoor:{value:0}}),insideMat=material(vertexCode,bodyCode,{}, {indoor:{value:1}});
 const passGeo=`varying vec3 wp;varying vec2 st;void main(){
 wp=(modelMatrix*vec4(position,1.)).xyz;st=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`;
 let shadowX=1e5,shadowZ=1e5;
 function nearShadows(){
  if(Math.hypot(shadowX-player.x,shadowZ-player.z)<6.3)return;
  shadowX=player.x;shadowZ=player.z;
  const at=v3(shadowX,3,shadowZ);sunCam.position.copy(at).addScaledVector(sun,96);
  sunCam.lookAt(at);sunCam.updateMatrixWorld();shadowClip.multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse);
  const hidden=[];
  for(const r of records){
   if(r.obj.visible&&(!r.shadow||Math.abs(r.x-shadowX)>175||Math.abs(r.z-shadowZ)>175)){hidden.push(r.obj);r.obj.visible=false}
  }
  // Moving figures have a live contact shadow. Baking them into the
  // cached depth map would leave an old silhouette when they move on.
  for(const p of walkers)if(p.group.visible){p.group.visible=false;hidden.push(p.group)}
  const save=renderer.getClearColor(new T.Color());
  dome.visible=false;
  // A cut-out depth pass keeps the sun visible between leaf sprays.
  const original=[];
  outdoor.traverseVisible(o=>{
   if(!o.isMesh)return;
   original.push([o,o.material]);o.material=o.material===leafMat?leafDepth:depthMat
  });
  renderer.setRenderTarget(depthRT);
  renderer.setClearColor(0xffffff);renderer.render(outdoor,sunCam);renderer.setRenderTarget(null);
  renderer.setClearColor(save);for(const [o,mat] of original)o.material=mat;dome.visible=true;
  for(const obj of hidden)obj.visible=true
 }

