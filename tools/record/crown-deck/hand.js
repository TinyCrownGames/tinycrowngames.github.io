// stills through the hand-over by scroll only
const {open}=require('./lib');const {execSync}=require('child_process');
(async()=>{for(const [n,W,H,ph] of [['p',390,844,1],['d',1440,900,0]].filter(x=>!process.argv[2]||x[0]==process.argv[2])){const o=await open({W,H,phone:ph,scale:1,cur:false});await o.sleep(2300);
const ts=(process.argv[3]||'0.2,.4,.55,.65,.75,.85,.95,1.05,1.15,1.25,1.35,1.45,1.55,1.65,1.75,1.85,1.95,2.05,2.15,2.25,2.45').split(',').map(Number);let i=0;
for(const t of ts){await o.p.evaluate(y=>scrollTo({top:y*innerHeight,behavior:'instant'}),t);await o.sleep(450);if(t>2.4)await o.sleep(900);await o.p.screenshot({path:`h/${n}${String(i++).padStart(2,0)}.png`})}
await o.close();execSync(`/usr/local/bin/ffmpeg -v error -y -framerate 1 -i h/${n}%02d.png -vf "scale=${ph?260:480}:-1,tile=${ph?7:4}x${ph?3:6}" -frames:v 1 hand-${n}.png`)}})()
