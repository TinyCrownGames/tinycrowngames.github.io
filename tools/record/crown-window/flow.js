// visitor script shared by both recorders. sleep(ms) and scroll(to screens, ms) come from the recorder.
exports.cursor=`(()=>{const go=()=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 0 0 2px rgba(13,13,12,.55);z-index:99999;pointer-events:none;opacity:0';document.body.append(d);
let x=0,y=0;const put=()=>d.style.translate=x+'px '+y+'px';
const mv=e=>{x=e.clientX;y=e.clientY;put();d.style.opacity=1};if(!matchMedia('(pointer:coarse)').matches)addEventListener('mousemove',e=>{if(e.clientX+e.clientY>4)mv(e)},true);
addEventListener('pointerdown',e=>{mv(e);d.animate([{scale:1},{scale:.6,offset:.3},{scale:1.25,offset:.6},{scale:1}],{duration:420});
if(e.pointerType==='touch'){d.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:650});d.style.opacity=0}},true)};
document.body?go():addEventListener('DOMContentLoaded',go)})()`;
exports.run=async(p,{phone,W,H,sleep,scroll,move,tap,click})=>{
 const box=s=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},s);
 await sleep(phone?3300:3150);
 for(const j of ['.j1','.j2','.j3']){const b=await box(j);if(phone)await tap(...b);else{await move(...b,j=='.j1'?500:330);await sleep(130);await click()}if(j!='.j3')await sleep(phone?800:480)}
 // payoff: the page opens by itself
 if(phone)await sleep(1480+3050+700);else{await sleep(900);await move(W*.94,H*.45,450);await sleep(130+3050+350)}
 if(phone){await scroll(2.86,300);await sleep(800);await scroll(3.15,300);await sleep(850)}
 else{const b=await box('.btns .btn');await move(...b,500);await sleep(500);await move(W*.94,H*.45,400)}
 await scroll(5.12,phone?3000:3100);await sleep(400);
 await scroll(6.35,1300);await sleep(phone?1700:450);
 if(!phone){const b=await box('.big');await move(b[0]-60,b[1],450);await sleep(1000)}
};
