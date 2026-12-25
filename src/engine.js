 const atlas=buildAtlas();
 const viewFrustum=new T.Frustum(),worldClip=new T.Matrix4();
 const fixed=records.filter(o=>o.dist&&o.obj.isMesh&&!o.obj.isInstancedMesh&&(o.obj.geometry.index?.count||0)>14000);
 for(const item of fixed){
  const o=item.obj;o.geometry.computeBoundingBox();o.updateMatrixWorld();
  item.bounds=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)
 }
 function frame(dt){
  if(!walking)return atlas.draw();
  elapsed+=dt;control(dt);sight();
  if(!inside){
   U.seconds.value=reduced?0:elapsed;
   glowU.value=canvas3.height;dome.position.copy(eye.position);
   for(const o of records){
    if(!o.dist)continue;
    const d=o.dist*(low&&o.dist>105?.85:1);
    const distanceSq=sq(o.x-player.x)+sq(o.z-player.z);
    o.obj.visible=distanceSq<sq(d);
    if(o.simple&&o.obj.visible){
     const far=distanceSq>sq(o.padding+o.change*(low?.71:1));
     o.obj.geometry=far?o.simple:o.fine
    }
   }
   animateCab(dt);traffic(reduced?0:elapsed);
   driftLeaves.visible=!reduced&&!inAtrium()&&!inHall(player.x,player.z);
   nearShadows();waterReflection();rearView();
   viewFrustum.setFromProjectionMatrix(worldClip.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
   for(const r of fixed)if(r.obj.visible&&!viewFrustum.intersectsBox(r.bounds))r.obj.visible=false;
  }
  traceTrail();renderer.render(here,eye);
  if(mounted&&rearTarget&&!inside)(scooterPass??=makeScooter())();
  adapt+=dt;frames++;
  if(adapt>3.35){
   const fps=frames/adapt,prior=scale;
   if(fps<26)scale=max(.65,scale-.112);else if(fps>51)scale=min(1,scale+.072);
   low=scale<.815;adapt=0;frames=0;if(scale!==prior)resize()
  }
  return true
 }
 function routeCheck(a,b,mode='avenue'){
  const from=landing(a).p,to=landing(b).p;
  const via=search(from,to,mode);
  return !!via.length&&via.every((v,i)=>can(...v)&&clearLine(i?via[i-1]:from,v))&&between(via.at(-1),to)<.28
 }
 const world={
  plan,catalog,stops,named,player,atlas,held,stick,views,landing,frame,
  control,goTo,cycle,visibleRoom,enterInterior,leaveInterior,follow,remaining,halt,rotate,release,
  rideAllowed,routeCheck,can,level,resize,clearLine,
  get walking(){return walking},get inside(){return inside},get mounted(){return mounted},
  get current(){return locationStop},get index(){return viewIndex},get goal(){return goal},
  back(){switchMode(false);scale=1;resize()},
  resume(){if(locationStop)switchMode(true);else goTo(named.west)},
  recover(){shadowX=1e5;atlas.bake();atlas.dirty();if(here===readingRoom)prepareReadingRoom()},
  // Tools can export the real objects without reading a browser profile or a rendered page.
  sources(){
   if(!librarySolids)prepareReadingRoom();
   outdoor.updateMatrixWorld(true);room.updateMatrixWorld(true);readingRoom.updateMatrixWorld(true);
   function backdrop(obj){
    const panel=windowPanels.get(obj);
    if(!panel)return null;
    const n=panel.width,bytes=new Uint8Array(n*n*4),[picture,pen]=cc(n,n);
    renderer.readRenderTargetPixels(panel,0,0,n,n,bytes);
    const pixels=pen.createImageData(n,n);
    for(let i=0;i<n;i++)pixels.data.set(bytes.subarray(i*n*4,(i+1)*n*4),(n-1-i)*n*4);
    pen.putImageData(pixels,0,0);return picture
   }
   return {outdoor,room,readingRoom,records,treeMeshes:atlas.treeMeshes,paving,waterMesh,floor,steps,backdrop}
  }
 };
 resize();sight();
 return world
}
