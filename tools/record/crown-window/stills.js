const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const s=await require('./server')();const url=`http://localhost:${s.address().port}/prototypes/crown-window/`;
const b=await chromium.launch();
for(const [n,w,h,m] of [['d',1440,900],['p',390,844,1],['s',360,640,1],['l',1920,1000]]){
 const c=await b.newContext({viewport:{width:w,height:h},isMobile:!!m,hasTouch:!!m});const p=await c.newPage();
 p.on('console',x=>console.log(n,x.type(),x.text()));p.on('pageerror',x=>console.log(n,'ERR',x.message));
 p.on('request',r=>{if(!r.url().startsWith(url.slice(0,20))&&!r.url().startsWith('data:'))console.log('EXT',r.url())});p.on('response',r=>{if(r.status()>399)console.log(r.status(),r.url())});
 await p.goto(url);await p.waitForTimeout(2300);
 for(const t of [0,.35,.9,1.45,1.8,2.1,2.75,3.6,3.85,4.1,4.55,5.1,5.7,6.35]){await p.evaluate(t=>scrollTo(0,t*innerHeight),t);await p.waitForTimeout(1500);await p.screenshot({path:`st-${n}-${t.toFixed(2)}.png`})}
 console.log(n,await p.evaluate(()=>document.documentElement.scrollWidth));
 await c.close()}
for(const [n,w,h] of [['rd',1440,900],['rp',390,844]]){const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'});const p=await c.newPage();await p.goto(url);await p.waitForTimeout(600);await p.screenshot({path:`st-${n}.png`,fullPage:true});console.log(n,await p.evaluate(()=>document.documentElement.scrollWidth));await c.close()}
await b.close();s.close()})()
