const {chromium}=require('playwright'),fs=require('fs');
const K=+process.env.K||2.5;
const slow=K=>{if(window.__s)return;window.__s=1;const n=performance.now.bind(performance),st=window.setTimeout.bind(window),ra=window.requestAnimationFrame.bind(window);performance.now=()=>n()/K;window.setTimeout=(f,ms,...a)=>st(f,(ms||0)*K,...a);window.requestAnimationFrame=f=>ra(()=>f(performance.now()))};
const cursor=()=>{if(location.pathname.endsWith('wrap'))return;addEventListener('DOMContentLoaded',()=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:30px;height:30px;margin:-15px;border-radius:50%;background:rgba(255,255,255,.42);border:2px solid rgba(20,20,20,.75);box-shadow:0 0 0 1.5px rgba(255,255,255,.75);z-index:9999;pointer-events:none;opacity:0;transform:translate(-99px,-99px)';document.documentElement.append(d);let touch=matchMedia('(pointer:coarse)').matches||innerWidth<700;
const mv=e=>{d.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;if(!touch)d.style.opacity=1};addEventListener('pointermove',mv,true);
addEventListener('pointerdown',e=>{mv(e);d.style.opacity=1;d.animate([{scale:1},{scale:.65,offset:.35},{scale:1}],{duration:320})},true);
const up=e=>{if(touch)d.animate([{opacity:1},{opacity:0}],{duration:450}).onfinish=()=>d.style.opacity=0};addEventListener('pointerup',up,true)})};
const ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
(async()=>{const {s,url}=await require('./server')();const mode=process.argv[2],ph=mode=='phone';const vp=ph?{width:390,height:844}:{width:1440,height:900};
const b=await chromium.launch();const Z=ph?2:1,size={width:vp.width*Z,height:vp.height*Z};
const c=await b.newContext({viewport:size,recordVideo:{dir:'vid',size}});await c.addInitScript(slow,K);await c.addInitScript(cursor);
const p=await c.newPage();const cdp=await c.newCDPSession(p);await cdp.send('Animation.enable');await cdp.send('Animation.setPlaybackRate',{playbackRate:1/K});const t0=Date.now();const log=[];p.on('console',m=>log.push(m.text()));p.on('pageerror',e=>log.push('ERR '+e.message));p.on('request',r=>{if(!r.url().startsWith('http://localhost'))log.push('EXT '+r.url())});
if(ph){await p.route('**/wrap',q=>q.fulfill({contentType:'text/html',body:`<body style="margin:0;background:#0D0D0C;overflow:hidden"><iframe src="${url}" style="border:0;width:390px;height:844px;transform:scale(2);transform-origin:0 0">`}));await p.goto(url+'wrap')}else await p.goto(url);const F=ph?p.frames()[1]:p.mainFrame();const lead=(Date.now()-t0)/1000;const W=ms=>p.waitForTimeout(ms*K);
let cx=ph?300:1500,cy=ph?600:760;
const T=x=>process.env.DBG&&console.log(((Date.now()-t0)/1000/K).toFixed(2),x);const go=async(x,y,ms)=>{T('go '+x);const sx=cx,sy=cy,t=Date.now();ms*=K;for(;;){const k=Math.min(1,(Date.now()-t)/ms),e=ease(k);cx=sx+(x-sx)*e;cy=sy+(y-sy)*e;await p.mouse.move(cx*Z,cy*Z);if(k==1)break;await W(5)}};
const jump=(x,y)=>{cx=x;cy=y;return p.mouse.move(x*Z,y*Z)};
const box=async q=>{return F.evaluate(q=>{const r=document.querySelector(q).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},q)};
const click=async()=>{T('click');await p.mouse.down();await W(70);await p.mouse.up()};
const swipe=async(x0,y0,x1,y1,ms)=>{await jump(x0,y0);await p.mouse.down();await W(60);await go(x1,y1,ms);await p.mouse.up()};
const wheel=async(d,ms)=>{T('wheel');await F.evaluate(([d,ms])=>new Promise(r=>{document.documentElement.style.scrollBehavior='auto';const s=scrollY,t=performance.now();const f=n=>{const k=Math.min(1,(n-t)/ms),e=k<.5?4*k*k*k:1-(2-2*k)**3/2;scrollTo(0,s+d*e);k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)}),[d,ms])};
await F.waitForFunction(()=>document.documentElement.classList.contains('dealt'),null,{polling:50});await W(400);
if(ph){await W(900);await swipe(300,560,130,566,420);await W(650);await swipe(110,560,290,552,420);await W(800);await jump(180,500);await click();await W(1700);
 let q=await box('[data-about]');await jump(...q);await click();await W(1500);
 await jump(320,480);await p.mouse.down();await Promise.all([go(90,476,520),F.evaluate(()=>{const e=document.querySelector('#ab-shots');e.style.scrollSnapType='none';const t=performance.now();const f=n=>{const k=Math.min(1,(n-t)/800);e.scrollLeft=470*(1-(1-k)**3);k<1?requestAnimationFrame(f):0};requestAnimationFrame(f)})]);await p.mouse.up();await W(900);
 q=await box('#ab-close');await jump(...q);await click();await W(1100);q=await box('.bd .putback');await jump(...q);await click();await W(850);
 await jump(366,520);await click();await W(1400);await jump(200,790);await click();await W(800);
 await wheel(700,1000);await W(1300)}
else{await W(500);await go(1010,470,600);await go(420,480,1000);await go(690,520,650);await W(350);await click();await W(700);await go(...await box('[data-about]'),550);await W(600);await click();await W(1300);await go(700,560,600);await W(600);
 await go(...await box('#ab-close'),600);await click();await W(900);await go(...await box('.bd .putback'),450);await click();await W(500);await go(1030,520,600);await W(200);await click();await W(1400);await go(1330,760,350);await click();await W(700);await wheel(1000,1000);await W(300);await go(900,480,500);await W(900)}
T('end');const end=(Date.now()-t0)/1000;const v=p.video();await c.close();const f=await v.path();fs.writeFileSync(mode+'.json',JSON.stringify({f,lead,end,log}));console.log(mode,f,lead,end,log);await b.close();s.close()})()
