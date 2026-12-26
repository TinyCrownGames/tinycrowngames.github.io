// virtual clock harness: every frame is stepped, so frames are sharp and evenly timed
const {chromium}=require('/opt/node22/lib/node_modules/playwright');const DT=1000/30;
const vclock=`(()=>{if(window.__step)return;let vt=0,id=0,q=new Map();const st=new Map(),done=new WeakSet();performance.now=()=>vt;
window.requestAnimationFrame=f=>{q.set(++id,f);return id};window.cancelAnimationFrame=i=>q.delete(i);
let tq=[];window.setTimeout=(f,ms=0,...a)=>{const i=++id;tq.push({i,at:vt+ms,f:()=>f(...a)});return i};window.clearTimeout=i=>{tq=tq.filter(x=>x.i!==i)};
let seed=7;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const seen=()=>{for(const a of document.getAnimations())if(!st.has(a)&&!done.has(a)&&a.playState!=='paused'){a.pause();a.currentTime=0;st.set(a,vt)}};
window.__step=dt=>{seen();vt+=dt;dispatchEvent(new Event('scroll'));
for(let x;x=tq.filter(x=>x.at<=vt).sort((a,b)=>a.at-b.at)[0];){tq=tq.filter(q=>q!==x);x.f()}
const c=[...q.values()];q.clear();c.forEach(f=>f(vt));
for(const [a,s] of st){const end=a.effect?a.effect.getComputedTiming().endTime:0;if(a.playState==='idle'||vt-s>=end){if(a.playState!=='idle')a.finish();st.delete(a);done.add(a)}else a.currentTime=vt-s}
seen()}})()`;
const cursor=`(()=>{const go=()=>{const d=document.createElement('div');d.id='__cur';d.style.cssText='position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 0 0 2px rgba(13,13,12,.55);z-index:99999;pointer-events:none;opacity:0';document.body.append(d);
const put=e=>{d.style.translate=e.clientX+'px '+e.clientY+'px';d.style.opacity=1};const T=matchMedia('(pointer:coarse)').matches;
addEventListener('pointermove',e=>{if(e.clientX+e.clientY>4)put(e)},true);
addEventListener('pointerdown',e=>{put(e);d.animate([{scale:1},{scale:.6,offset:.3},{scale:1.2,offset:.6},{scale:1}],{duration:420})},true);
const hide=()=>{if(T){d.animate([{opacity:1},{opacity:1,offset:.5},{opacity:0}],{duration:450});d.style.opacity=0}};addEventListener('pointerup',hide,true);addEventListener('pointercancel',hide,true)};
document.body?go():addEventListener('DOMContentLoaded',go)})()`;
exports.DT=DT;
exports.open=async({W,H,phone,scale,cur=true,reduce,sink})=>{
 const s=await require('./server')();const url=`http://localhost:${s.address().port}/prototypes/crown-deck/`;const b=await chromium.launch();
 const c=await b.newContext({viewport:{width:W,height:H},isMobile:!!phone,hasTouch:!!phone,deviceScaleFactor:scale||(phone?2:1),reducedMotion:reduce?'reduce':'no-preference'});
 if(!reduce)await c.addInitScript(vclock);if(cur&&!reduce)await c.addInitScript(cursor);const p=await c.newPage();
 p.on('console',x=>console.log('CON',x.type(),x.text()));p.on('pageerror',x=>console.log('ERR',x.message,x.stack.split('\n')[1]));p.on('request',r=>{if(!/^(http:..localhost|data:)/.test(r.url()))console.log('EXT',r.url())});p.on('response',r=>r.status()>399&&console.log(r.status(),r.url()));
 await p.goto(url,{waitUntil:'networkidle'});await p.waitForTimeout(500);
 const o={p,url,W,H,phone,n:0,mx:W*.8,my:H*.75,marks:[]};const cdp=await c.newCDPSession(p);
 const e=t=>t<.5?4*t*t*t:1-4*(1-t)**3,q=t=>t<.5?2*t*t:1-2*(1-t)**2;
 o.frame=async()=>{await p.evaluate(d=>__step(d),DT);o.n++;if(sink)await sink(p,o)};
 o.over=async(ms,fn)=>{const k=Math.max(1,Math.round(ms/DT));for(let i=1;i<=k;i++){if(fn)await fn(i/k);await o.frame()}};
 o.sleep=ms=>o.over(ms);o.mark=x=>{o.marks.push([x,+(o.n/30).toFixed(2)]);console.log(x,(o.n/30).toFixed(2))};
 o.scroll=async(to,ms)=>{const a=await p.evaluate(()=>scrollY);await o.over(ms,t=>p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),a+(to-a)*q(t)))};
 o.box=(sel,i=0)=>p.evaluate(([s,i])=>{const r=document.querySelectorAll(s)[i].getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},[sel,i]);
 o.move=async(x,y,ms,lin)=>{const a=o.mx,b2=o.my,f=lin||e;await o.over(ms,t=>p.mouse.move(a+(x-a)*f(t),b2+(y-b2)*f(t)));o.mx=x;o.my=y};
 o.click=async()=>{await p.mouse.down();await o.frame();await o.frame();await p.mouse.up()};
 const tp=(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t=='touchEnd'?[]:[{x,y}]});
 o.tap=async(x,y)=>{await tp('touchStart',x,y);await o.frame();await tp('touchEnd')};
 o.touch=(x,y)=>tp('touchMove',x,y);o.down=(x,y)=>tp('touchStart',x,y);o.up=()=>tp('touchEnd');
 o.drag=async(pts,ms,end=true)=>{await tp('touchStart',...pts[0]);await o.frame();for(let i=1;i<pts.length;i++){const[a,b2]=pts[i-1],[x,y]=pts[i];await o.over(Array.isArray(ms)?ms[i-1]:ms,t=>{const k=q(t);return tp('touchMove',a+(x-a)*k,b2+(y-b2)*k)})}if(end)await tp('touchEnd')};
 o.press=async s=>phone?o.tap(...await o.box(s)):(await o.move(...await o.box(s),450),await o.sleep(100),await o.click());
 o.close=async()=>{await b.close();s.close()};o.b=b;return o};
