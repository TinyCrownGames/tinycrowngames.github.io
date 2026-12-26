const {chromium}=require('playwright'),{serve,watch}=require('./lib');(async()=>{const {s,url}=await serve(),b=await chromium.launch(),log=[];
for(const [n,w,h] of [['p',390,844],['d',1440,900]]){
 let c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce',deviceScaleFactor:1});let p=await c.newPage();watch(p,log);await p.goto(url,{waitUntil:'load'});await p.waitForTimeout(400);
 console.log(n,await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,document.fonts.check('800 20px Archivo')]));
 await p.screenshot({path:`rm-${n}.png`,fullPage:true});await c.close();
 c=await b.newContext({viewport:{width:w,height:h}});p=await c.newPage();watch(p,log);await p.goto(url);await p.waitForTimeout(3000);await p.screenshot({path:`h0-${n}.png`});
 await p.click('.crown');for(const t of [400,500,600,3000]){await p.waitForTimeout(t);await p.screenshot({path:`h${t}-${n}.png`})}
 await c.close()}
console.log(log);await b.close();s.close()})()
