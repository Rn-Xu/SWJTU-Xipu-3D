 // A separate perspective pass keeps the handlebars at arm's length.
 // Steering and braking react to real movement in both travel modes.
 let mounted=false,velocity=0,lean=0;
 const boost=()=>held.has('ShiftLeft')||held.has('ShiftRight');
 function dismount(){
  mounted=false;velocity=0;lean=0
 }
 // Use one small shared rear view for the two mirrors. At lower quality
 // throttle this pass independently of input and the front camera.
 let rearTarget,rearEye,rearTick=-9,rearX=0,rearZ=0,rearYaw=0;
 function rearView(){
  if(!mounted||inside)return;
  const age=elapsed-rearTick;
  if(age<(low?.362:.12)||(age<1.5&&Math.hypot(player.x-rearX,player.z-rearZ)<.067&&abs(player.yaw-rearYaw)<.03))return;
  if(!rearTarget){
   rearTarget=new T.WebGLRenderTarget(320,144,{depthBuffer:true,stencilBuffer:false,generateMipmaps:false});
   rearEye=new T.PerspectiveCamera(52,320/144,.109,1420);rearEye.rotation.order='YXZ'
  }
  rearX=player.x;rearZ=player.z;rearYaw=player.yaw;rearTick=elapsed;
  rearEye.position.set(rearX,player.y-.112,rearZ);rearEye.rotation.y=eye.rotation.y+PI;rearEye.rotation.x=.063;
  // Keep the guide arrows on the road ahead only.
  const restore=steps.visible;steps.visible=false;
  renderer.setRenderTarget(rearTarget);renderer.render(outdoor,rearEye);renderer.setRenderTarget(null);steps.visible=restore
 }
 function makeScooter(){
  const cockpit=new T.Scene(),lens=new T.PerspectiveCamera(56,1,.02,3);
  const bars=new T.Group();cockpit.add(bars);
  const b=new Batch(),enamel='174845',bright='d8ae6c',iron='655f52',rubber='182026',chrome='a9b7b3';
  const mat=material(vertexCode,`
   varying vec3 wp,c0;
   void main(){
    vec3 n=normalize(cross(dFdx(wp),dFdy(wp))),view=-normalize(wp);if(dot(n,view)<.0)n=-n;
    vec3 sun=normalize(vec3(-.36,.421,.855));
    float soft=clamp(n.y*.5+.5,.0,1.),edge=pow(1.-abs(dot(view,n)),3.);
    float hi=pow(max(0.,dot(n,normalize(sun+view))),51.);
    vec3 base=c0*mix(vec3(.39,.31,.23),vec3(.89,.987,1.07),soft);
    gl_FragColor=vec4(base+vec3(1.,.711,.39)*(.101*edge+hi*.327),1.);
   }`);
  const pipe=(a,h,r,c,n=10,t=r)=>b.rod(a,h,r,c,n,t);
  pipe([0,-.458,-.606],[0,-.314,-.633],.09,enamel,24,.051);
  pipe([0,-.317,-.635],[0,-.295,-.63],.061,bright,24);
  for(const s of [-1,1]){
   pipe([.017*s,-.287,-.626],[.211*s,-.243,-.609],.02,chrome,12);
   pipe([.21*s,-.243,-.609],[.403*s,-.243,-.578],.017,chrome);
   pipe([.187*s,-.246,-.601],[.252*s,-.246,-.594],.035,rubber,14);
   pipe([.227*s,-.245,-.594],[.236*s,-.245,-.593],.037,bright,16);
   pipe([.254*s,-.244,-.595],[.412*s,-.244,-.574],.027,enamel,16);
   for(let k=0;k<16;k++){
    const x=.256+.0094*k,z=-.596+.00131*k;
    pipe([x*s,-.244,z],[(x+.005)*s,-.244,z+.001],.0279,rubber,12)
   }
   pipe([.404*s,-.244,-.574],[.417*s,-.244,-.572],.03,bright,16);
   b.box(.203*s,-.246,-.567,.025,.017,.006,s>0?'b54530':'799694');
   pipe([.232*s,-.239,-.614],[.279*s,-.225,-.682],.009,iron);
   pipe([.279*s,-.225,-.682],[.405*s,-.228,-.666],.009,chrome,8,.006);
   pipe([.395*s,-.227,-.668],[.411*s,-.227,-.666],.011,chrome,8);
   pipe([.261*s,-.246,-.61],[.289*s,-.159,-.698],.009,chrome);
   pipe([.289*s,-.159,-.698],[.368*s,-.137,-.685],.008,chrome);
   pipe([.375*s,-.137,-.692],[.375*s,-.137,-.672],.069,enamel,28,.063);
   pipe([.375*s,-.137,-.672],[.375*s,-.137,-.669],.062,bright,32,.061);
   pipe([.375*s,-.137,-.669],[.375*s,-.137,-.665],.056,chrome,32);
   const reflection=new T.Mesh(new T.CircleGeometry(.055,36),material(passGeo,`
    varying vec2 st;
    uniform sampler2D behind;uniform float mirrorSide;
    void main(){
     vec2 p=st-.5;
     vec2 uv=vec2(.5-.198*mirrorSide,.515)+vec2(-.427*p.x,.945*p.y)*(1.-.188*dot(p,p));
     vec3 tint=texture2D(behind,uv).rgb;
     gl_FragColor=vec4(mix(tint,vec3(.54,.673,.764),.12)*(1.-.891*dot(p,p)),1.);
    }`,{},{behind:{value:rearTarget.texture},mirrorSide:{value:s}}));
   reflection.position.set(.375*s,-.137,-.66);bars.add(reflection)
  }
  for(const [z,y,r,c] of [[-.654,-.27,.102,rubber],[-.632,-.266,.098,enamel],[-.608,-.262,.093,bright],[-.595,-.259,.088,'192830']]){
   pipe([0,y-.008,z-.023],[0,y,z],r,c,40)
  }
  bars.add(new T.Mesh(b.geometry(),mat));
  const [a,c]=cc(320,320),dial=decal(a,.156,.156,0,-.249,-.568,0,bars);
  dial.rotation.x=-.276;
  let shown='';
  return function drawScooter(){
   const index=Math.floor(clamp(velocity/16)*24),key=index+'-'+boost()+'-'+Math.round(velocity*3.6);
   if(shown!==key){
    shown=key;c.clearRect(0,0,320,320);circle(c,'#102429',160,160,156);
    c.lineWidth=8;c.lineCap='round';
    for(let i=0;i<24;i++){
     const a=.813*PI+i*1.39*PI/23;
     c.beginPath();c.moveTo(160+116*cos(a),160+116*sin(a));c.lineTo(160+131*cos(a),160+131*sin(a));
     c.strokeStyle=i<index?i<19?'#87f6df':'#ffc463':'#345158';c.stroke()
    }
    c.fillStyle='#ffc57d';c.textAlign='center';c.font='bold 24px Georgia';c.fillText('X I P U',160,103);
    c.fillStyle='#e5fff8';c.font='bold 61px system-ui';c.fillText(boost()?'加速':velocity>.25?'骑行':'驻车',160,184);
    c.fillStyle='#7bd0c4';c.font='bold 29px Georgia';c.fillText(Math.round(velocity*3.6)+' km/h',160,236);
    dial.material.map.needsUpdate=true
   }
   lens.aspect=eye.aspect;lens.fov=eye.aspect<1.21?66:56;lens.updateProjectionMatrix();
   bars.position.y=.047-(reduced?0:.013*clamp(velocity/33))-.183*clamp((player.tilt-.04)*1.57,-.321,1.847);
   bars.rotation.z=reduced?0:lean;bars.rotation.y=reduced?0:lean*.35;
   renderer.autoClear=false;renderer.clearDepth();renderer.render(cockpit,lens);renderer.autoClear=true
  }
 }
 let scooterPass;

