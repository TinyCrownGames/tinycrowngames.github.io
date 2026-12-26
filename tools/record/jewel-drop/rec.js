// Frame-stepped recorder: page clock advances exactly 1/60 s per step, one screenshot every 2 steps (30 fps).
const {chromium}=require('playwright'),{serve,watch}=require('./lib'),{spawn}=require('child_process');
const which=process.argv[2],phone=which==='phone',W=phone?390:1440,H=phone?844:900,OUT=process.argv[3];
const clock=()=>{let now=0,id=1;const raf=new Map(),tm=new Map();window.__now=()=>now;
 performance.now=()=>now;window.requestAnimationFrame=f=>{raf.set(++id,f);return id};window.cancelAnimationFrame=i=>raf.delete(i);
 window.setTimeout=(f,d=0,...a)=>{tm.set(++id,{f:()=>f(...a),t:now+d});return id};window.clearTimeout=i=>tm.delete(i);
 const seen=new WeakSet();
 const adopt=()=>{for(const a of document.getAnimations())if(!seen.has(a)&&a.playState!=='finished'){a.pause();a.currentTime=0;seen.add(a)}};
 window.__step=dt=>{adopt();now+=dt;for(const a of document.getAnimations())if(seen.has(a)&&a.playState==='paused'){const t=(a.currentTime||0)+dt;if(t>=a.effect.getComputedTiming().endTime)a.finish();else a.currentTime=t}
  for(const [i,x] of [...tm])if(x.t<=now){tm.delete(i);x.f()}
  const q=[...raf.values()];raf.clear();q.forEach(f=>f(now));adopt()};
 // visitor marker, recording only
 addEventListener('DOMContentLoaded',()=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;will-change:transform,opacity;background:radial-gradient(circle,rgba(255,255,255,.42) 0 12.5px,rgba(13,13,12,.55) 13px 14.5px,rgba(255,255,255,.7) 15px 16.3px,transparent 17px);z-index:99;pointer-events:none;opacity:0';document.documentElement.append(d);
  let x=0,y=0,o=0,p=0,pt=-9999;window.__dot=(a)=>{if(a.x!=null){x=a.x;y=a.y}if(a.o!=null)o=a.o;if(a.tap)pt=now;const k=Math.min(1,(now-pt)/380),s=k<1?1-.38*Math.sin(Math.PI*k):1;d.style.opacity=o;d.style.transform=`translate(${x}px,${y}px) scale(${s})`}});
};
(async()=>{const {s,url}=await serve(),b=await chromium.launch(),log=[];
const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:phone?2:1,isMobile:phone,hasTouch:phone});const p=await c.newPage();watch(p,log);await p.addInitScript(clock);
await p.goto(url,{waitUntil:'load'});await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
const ff=spawn('/usr/local/bin/ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-preset','slow','-pix_fmt','yuv420p','-crf','20','-movflags','+faststart','-r','30','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',OUT]);ff.stderr.on('data',d=>process.stderr.write(d));
let n=0;const io=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,out=x=>1-(1-x)**4;
const frame=async()=>{await p.evaluate(()=>{__step(1000/60);__step(1000/60);__dot({})});const buf=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));n++};
const wait=async t=>{for(let i=0;i<t*30;i++)await frame()};
let mx=W*.8,my=H*.7,sy=0;const dot=a=>p.evaluate(a=>__dot(a),a);
const mark=l=>console.log((n/30).toFixed(2),l);
// desktop: real mouse move; phone: marker only
const move=async(x,y,t)=>{const x0=mx,y0=my,N=Math.round(t*30);for(let i=1;i<=N;i++){const k=io(i/N);mx=x0+(x-x0)*k;my=y0+(y-y0)*k;if(!phone)await p.mouse.move(mx,my);await dot({x:mx,y:my});await frame()}};
const fade=async(o0,o1,t=.2)=>{const N=Math.round(t*30);for(let i=1;i<=N;i++){await dot({o:o0+(o1-o0)*i/N});await frame()}};
const press=async()=>{await dot({tap:1});if(phone)await p.touchscreen.tap(mx,my);else{await p.mouse.down();await frame();await p.mouse.up()}};
const top=(sel,off)=>p.evaluate(([s,o])=>Math.min(document.documentElement.scrollHeight-innerHeight,document.querySelector(s).getBoundingClientRect().top+scrollY-o),[sel,off]);
const scroll=async(to,t)=>{const from=sy,N=Math.round(t*30);
 if(phone){mx=W*.8;my=H*.8;await dot({x:mx,y:my});}
 for(let i=1;i<=N;i++){sy=from+(to-from)*(phone?1-(1-i/N)**3*(1+0*i):io(i/N));await p.evaluate(y=>window.scrollTo(0,y),sy);
  if(phone){const d=H*.8-(sy-from),q=i/N;my=Math.max(H*.3,d);const o=Math.max(0,Math.min(1,i/3,(my-H*.3)/60));await dot({x:mx,y:my,o})}
  else await dot({x:mx,y:my});
  await frame()}if(phone)await dot({o:0})};
const cb=await p.locator('.crown').boundingBox(),cx=cb.x+cb.width/2,cy=cb.y+cb.height*.66;
if(!phone){await p.mouse.move(mx,my);await dot({x:mx,y:my,o:1})}
await wait(phone?2.35:1.7);
if(phone){mx=cx;my=cy;await dot({x:mx,y:my});await fade(0,1)}else await move(cx,cy,.75);
mark('tap');await press();
if(phone){await wait(.35);await fade(1,0);await wait(2.9)}else{await wait(.5);await move(W*.62,H*.5,.7);await wait(2.2)}
await p.evaluate(()=>0);
mark('scroll 1');await scroll(await top('.card-game',phone?H*.4:H*.27),phone?1.5:1.5);await wait(1.5);
if(phone){mark('shots');await scroll(await top('.card-game',H*.02),1.1);await wait(.8)}
else{const bb=await p.locator('.btn-solid').boundingBox();mark('hover');await move(bb.x+bb.width*.6,bb.y+bb.height*.55,.6);await wait(.6);const b2=await p.locator('.btn-line').boundingBox();await move(b2.x+b2.width*.5,b2.y+b2.height*.55,.35);await wait(.45)}
mark('scroll 2');await scroll(await top('.card-next',H*(phone?.36:.26)),1.5);await wait(1.7);
mark('scroll 3');await scroll(await top('.mega',H*(phone?.56:.55)),1.5);await wait(1.0);
const m=await p.locator('.mega').boundingBox();
if(phone){mx=m.x+m.width*.5;my=m.y+m.height*.6}else await move(m.x+m.width*.62,m.y+m.height*.62,.6);
await wait(1.2);mark('end');
ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(which,n,n/30,'log',log,await p.evaluate(()=>[scrollY,document.documentElement.scrollHeight]));await b.close();s.close()})()
