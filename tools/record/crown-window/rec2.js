// Same visitor flow, stepped frame by frame on a virtual clock so every frame is sharp and evenly timed.
const {chromium}=require('/opt/node22/lib/node_modules/playwright');const {run,cursor}=require('./flow');const {spawn}=require('child_process');
const FPS=30,DT=1000/FPS;
const vclock=`(()=>{let vt=0,id=0,q=new Map();const st=new Map();performance.now=()=>vt;
window.requestAnimationFrame=f=>{q.set(++id,f);return id};window.cancelAnimationFrame=i=>q.delete(i);
let tq=[];window.setTimeout=(f,ms=0,...a)=>{const i=++id;tq.push({i,at:vt+ms,f:()=>f(...a)});return i};window.clearTimeout=i=>{tq=tq.filter(x=>x.i!==i)};
const seen=()=>{for(const a of document.getAnimations())if(!st.has(a)){a.pause();a.currentTime=0;st.set(a,vt)}};
window.__step=(dt,y)=>{seen();vt+=dt;if(y!=null)scrollTo({top:y,behavior:'instant'});dispatchEvent(new Event('scroll'));
for(let x;x=tq.filter(x=>x.at<=vt).sort((a,b)=>a.at-b.at)[0];){tq=tq.filter(q=>q!==x);x.f()}
const c=[...q.values()];q.clear();c.forEach(f=>f(vt));
for(const [a,s] of st){const end=a.effect?a.effect.getComputedTiming().endTime:0;if(a.playState==='idle'||vt-s>=end){if(a.playState!=='idle')a.finish();st.delete(a)}else a.currentTime=vt-s}
seen()}})()`;
(async()=>{const s=await require('./server')();const url=`http://localhost:${s.address().port}/prototypes/crown-window/`;
const b=await chromium.launch();
for(const [n,W,H,phone] of [['desktop',1440,900,0],['phone',390,844,1]].filter(x=>!process.argv[2]||x[0]==process.argv[2])){
const c=await b.newContext({viewport:{width:W,height:H},isMobile:!!phone,hasTouch:!!phone,deviceScaleFactor:phone?2:1});
await c.addInitScript(vclock);await c.addInitScript(cursor);const p=await c.newPage();
p.on('console',x=>console.log(x.type(),x.text()));p.on('pageerror',x=>console.log('ERR',x.message));p.on('request',r=>{if(!/^(http:..localhost|data:)/.test(r.url()))console.log('EXT',r.url())});
await p.goto(url,{waitUntil:'networkidle'});await p.waitForTimeout(600);
const ff=spawn('/usr/local/bin/ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','slow','-pix_fmt','yuv420p','-crf','20','-movflags','+faststart','-r',FPS,`crown-window-${n}.mp4`],{stdio:['pipe',2,2]});
let y=null,N=0,mx=W/2,my=H/2;const e=t=>t<.5?4*t*t*t:1-4*(1-t)**3,sc=t=>t<.5?2*t*t:1-2*(1-t)**2;
const frame=async()=>{await p.evaluate(([d,y])=>__step(d,y),[DT,y]);const f=await p.screenshot({type:'jpeg',quality:96});N++;if(!ff.stdin.write(f))await new Promise(r=>ff.stdin.once('drain',r))};
const over=async(ms,fn)=>{const k=Math.max(1,Math.round(ms/DT));for(let i=1;i<=k;i++){if(fn)await fn(i/k);await frame()}};
await run(p,{phone,W,H,sleep:ms=>over(ms),scroll:async(to,ms)=>{const a=await p.evaluate(()=>scrollY),z=to*H;await over(ms,t=>{y=a+(z-a)*sc(t)});y=null},
move:async(x,yy,ms)=>{const a=mx,b=my;await over(ms,t=>p.mouse.move(a+(x-a)*e(t),b+(yy-b)*e(t)));mx=x;my=yy},tap:(x,y)=>p.touchscreen.tap(x,y),click:()=>p.mouse.down().then(()=>p.mouse.up())});
ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(n,N,'frames',N/FPS,'s');await c.close()}
await b.close();s.close()})()
