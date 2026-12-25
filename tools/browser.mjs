// Small CDP client for local model inspection. No listening port or third-party driver.
import {spawn} from 'node:child_process';
import {mkdtempDisposableSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
export const root=dirname(dirname(fileURLToPath(import.meta.url)));
export const wait=ms=>new Promise(res=>setTimeout(res,ms));

function chromePath(){
  const paths=[process.env.CHROME_PATH,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium','/usr/bin/chromium','/usr/bin/google-chrome',
    join(process.env.PROGRAMFILES||'C:/Program Files','Google/Chrome/Application/chrome.exe')];
  const path=paths.find(v=>v&&existsSync(v));
  if(!path)throw Error('Set CHROME_PATH to an installed Chrome or Chromium executable');
  return path
}

export async function inspect(callback,base=root){
  const chrome=chromePath();
  const profile=mkdtempDisposableSync(join(tmpdir(),'xipu-viewer-'));
  const proc=spawn(chrome,['--headless=new','--no-first-run','--no-default-browser-check','--disable-sync',
    '--disable-background-networking','--disable-component-update','--disable-extensions','--no-pings',
    '--host-resolver-rules=MAP * ~NOTFOUND','--disable-default-apps','--disable-breakpad','--deny-permission-prompts',
    '--mute-audio','--remote-debugging-pipe','--user-data-dir='+profile.path,'about:blank'],
    {stdio:['ignore','ignore','ignore','pipe','pipe']});
  let pending=new Map(),n=0,session,buffer='';
  const issues=[],external=[];
  const exit=new Promise(resolve=>proc.once('close',()=>{
    for(const {reject} of pending.values())reject(Error('Chrome closed'));
    profile.remove();resolve()
  }));
  const send=(method,params={},sessionId=session)=>new Promise((resolve,reject)=>{
    const id=++n;
    const timeout=setTimeout(()=>{pending.delete(id);reject(Error('Timeout '+method))},60000);
    pending.set(id,{accept:value=>{clearTimeout(timeout);resolve(value)},reject:e=>{clearTimeout(timeout);reject(e)}});
    proc.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')
  });
  proc.stdio[4].setEncoding('utf8');
  proc.stdio[4].on('data',data=>{
    buffer+=data;
    let end;
    while((end=buffer.indexOf('\0'))!==-1){
      const r=JSON.parse(buffer.slice(0,end));buffer=buffer.slice(end+1);
      if(pending.has(r.id)){
        const q=pending.get(r.id);pending.delete(r.id);
        if(r.error)q.reject(Error(r.error.message));else q.accept(r.result);
        continue
      }
      if(r.method==='Runtime.exceptionThrown')issues.push(r.params.exceptionDetails.exception?.description||r.params.exceptionDetails.text);
      if(r.method==='Runtime.consoleAPICalled'&&r.params.type==='error')issues.push(r.params.args.map(v=>v.value??v.description).join(' '));
      if(r.method==='Log.entryAdded'&&r.params.entry.level==='error')issues.push(r.params.entry.text);
      if(r.method==='Network.requestWillBeSent'&&/^https?:/.test(r.params.request.url))external.push(r.params.request.url);
    }
  });
  const run=async expression=>{
    const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value
  };
  const clean=()=>{
    if(issues.length)throw Error(issues.join('\n').slice(0,3500));
    if(external.length)throw Error('Unexpected network request')
  };
  const until=async(expression,timeout=40000)=>{
    const end=Date.now()+timeout;
    do{
      clean();
      if(await run(expression))return;
      await wait(100)
    }while(Date.now()<end);
    throw Error('Timeout waiting for '+expression)
  };
  const size=(width,height,mobile=false)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
  const mouse=(type,x,y,button='left',buttons=0)=>send('Input.dispatchMouseEvent',{type,x,y,button,buttons,clickCount:1});
  const click=async selector=>{
    const p=await run("(()=>{const el=document.querySelector("+JSON.stringify(selector)+"); if(!el?.offsetWidth)return null;el.scrollIntoView({block:'nearest'});const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
    if(!p)throw Error('Missing element '+selector);
    await mouse('mousePressed',...p,'left',1);await mouse('mouseReleased',...p);await wait(150)
  };
  const key=(code,down=true)=>send('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,key:code.replace(/^Key/,'').toLowerCase()});
  try{
    const {targetId}=await send('Target.createTarget',{url:'about:blank'});
    session=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId;
    for(const tool of ['Page','Runtime','Network','Log'])await send(tool+'.enable');
    await send('Network.setBlockedURLs',{urls:['http://*','https://*']});
    await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await size(1440,900);
    await send('Page.navigate',{url:pathToFileURL(resolve(base,'index.html')).href});
    await wait(500);
    await until("document.readyState==='complete' && typeof createXipuCampus==='function'");
    await callback({run,send,until,size,mouse,click,key,wait,clean});clean()
  }finally{
    const timeout=setTimeout(()=>{if(proc.exitCode===null&&proc.signalCode===null)proc.kill()},3500);
    if(proc.exitCode===null&&proc.signalCode===null)send('Browser.close',{},null).catch(()=>{});
    await exit;clearTimeout(timeout)
  }
}
