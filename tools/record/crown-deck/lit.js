const {open}=require('./lib');(async()=>{for(const [n,W,H,ph] of [['p',390,844,1],['d',1440,900,0]].filter(x=>!process.argv[2]||x[0]==process.argv[2])){const o=await open({W,H,phone:ph,scale:ph?1.5:1,cur:false});await o.sleep(2300);await o.p.waitForTimeout(1500);
console.log(n,'lit',await o.p.evaluate(()=>document.documentElement.className));
await o.scroll(2.44*H,2600);await o.sleep(1200);const s=k=>o.p.screenshot({path:`L-${n}${k}.png`});await s(0);
if(!ph){for(const [i,x,y] of [[1,1130,380],[2,880,420],[3,560,620],[4,330,560]]){await o.move(x,y,400);await o.sleep(900);await s(i)}await o.click();await o.sleep(1300);await s(5);await o.p.keyboard.press('Escape');await o.sleep(900);await o.move(700,500,300);await o.click();await o.sleep(1200);await s(6)}
else{await o.sleep(2500);await s(1);await o.tap(190,430);await o.sleep(1300);await s(2);await o.p.evaluate(()=>document.querySelector('.bd .putback').click());await o.sleep(900);await o.p.evaluate(()=>document.querySelectorAll('.back')[2].click());await o.sleep(1300);await s(3)}
await o.close()}})()
