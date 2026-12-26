const {chromium}=require('/opt/node22/lib/node_modules/playwright');const {run,cursor}=require('./flow');
(async()=>{const s=await require('./server')();const url=`http://localhost:${s.address().port}/prototypes/crown-window/`;
const b=await chromium.launch();
for(const [n,W,H,phone] of [['desktop',1440,900,0],['phone',390,844,1]]){
const c=await b.newContext({viewport:{width:W,height:H},isMobile:!!phone,hasTouch:!!phone,deviceScaleFactor:phone?2:1,recordVideo:{dir:'rv-'+n,size:{width:W,height:H}}});
await c.addInitScript(cursor);const p=await c.newPage();await p.goto(url);
let mx=W/2,my=H/2;const sleep=ms=>p.waitForTimeout(ms);const e=t=>t<.5?4*t*t*t:1-4*(1-t)**3;
await run(p,{phone,W,H,sleep,scroll:(to,ms)=>p.evaluate(([to,ms])=>new Promise(r=>{const a=scrollY,z=to*innerHeight,t0=performance.now();(function f(){const t=Math.min(1,(performance.now()-t0)/ms),q=t<.5?2*t*t:1-2*(1-t)**2;scrollTo(0,a+(z-a)*q);t<1?requestAnimationFrame(f):r()})()}),[to,ms]),
move:async(x,y,ms)=>{const n=Math.round(ms/16),a=mx,b=my;for(let i=1;i<=n;i++){const q=e(i/n);await p.mouse.move(a+(x-a)*q,b+(y-b)*q);await sleep(8)}mx=x;my=y},tap:(x,y)=>p.touchscreen.tap(x,y),click:()=>p.mouse.down().then(()=>p.mouse.up())});
await c.close()}
await b.close();s.close()})()
