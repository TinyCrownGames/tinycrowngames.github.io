const {chromium}=require('playwright');(async()=>{const {s,url}=await require('./server')();const b=await chromium.launch();for(const w of [[390,844],[1440,900]]){const p=await b.newPage({viewport:{width:w[0],height:w[1]}});await p.goto(url);await p.waitForTimeout(3500);if(w[0]>1000)await p.screenshot({path:'dbgh.png'});await p.locator('.bd .back').click({position:{x:60,y:100}});await p.waitForTimeout(1200);
await p.evaluate(()=>{document.querySelector('[data-about]').click();document.querySelector('#about').getAnimations({subtree:true}).forEach(a=>a.pause())});
for(const t of [0,250,350,450]){await p.evaluate(t=>document.querySelector('#about').getAnimations({subtree:true}).forEach(a=>a.currentTime=t),t);await p.screenshot({path:`dbg${w[0]}-${t}.png`})}
console.log(await p.evaluate(()=>{const t=document.querySelector('#ab-title');return getComputedStyle(t).transform+JSON.stringify(t.getAnimations()[0].effect.getKeyframes())}))}
await b.close();s.close()})()
