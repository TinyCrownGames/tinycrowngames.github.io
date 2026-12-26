const {open}=require('./lib');const {spawn}=require('child_process');
const OUT='/home/user/TinyCrownGames.github.io/prototypes/crown-deck/';
(async()=>{for(const [n,W,H,phone] of [['phone',390,844,1],['desktop',1440,900,0]].filter(x=>!process.argv[2]||x[0]==process.argv[2])){
const file=(process.env.DEST||OUT)+`crown-deck-${n}.mp4`;
const ff=spawn('/usr/local/bin/ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','slow','-pix_fmt','yuv420p','-crf',process.env.CRF||'24','-movflags','+faststart','-r','30',file],{stdio:['pipe',2,2]});
const sink=async p=>{const f=await p.screenshot({type:'jpeg',quality:96});if(!ff.stdin.write(f))await new Promise(r=>ff.stdin.once('drain',r))};
const o=await open({W,H,phone,sink});const {p,sleep,box,mark}=o;
const type=async(sel,t,per=1)=>{await p.focus(sel);for(let i=0;i<t.length;i+=per){await p.keyboard.type(t.slice(i,i+per));await o.frame()}};
await p.waitForTimeout(1200);mark('intro');await sleep(3050);
for(const j of ['.j1','.j2','.j3']){if(phone)await o.tap(...await box(j));else{await o.move(...await box(j),j=='.j1'?450:300);await sleep(90);await o.click()}mark(j);if(j!='.j3')await sleep(phone?640:420)}
if(!phone){await sleep(500);await o.move(1360,620,500);await sleep(3400)}else await sleep(4800);
mark('hand');await sleep(phone?500:200);
if(phone){
 const ring=async(cx,cy,rx,ry,ms,turns)=>{const at=t=>[cx+rx*Math.sin(t*turns*6.2832),cy-ry*(1-Math.cos(t*turns*6.2832))*.9+ry*.4];await o.down(...at(0));await o.frame();await o.touch(cx+12,at(0)[1]);await o.over(ms,t=>o.touch(...at(t)));await o.up()};
 mark('close-ball');await ring(195,470,95,130,3900,1);await sleep(650);
 mark('close-back');await o.drag([[310,480],[190,484]],340);await sleep(550);await ring(195,470,85,130,3900,1);await sleep(350);await o.drag([[100,480],[230,476]],340);await sleep(500);
 mark('spin');await o.down(80,500);await o.frame();for(const x of [130,200,270,335]){await o.touch(x,500-x/8);await o.frame()}await o.up();await sleep(1550);
 mark('hold');const[lx,ly]=await box('#logo svg');await o.down(lx,ly);await sleep(1050);await o.up();await sleep(2750);
 mark('open');await o.tap(180,420);await sleep(950);await o.press('[data-about]');mark('about');await sleep(1150);
 await p.evaluate(()=>document.querySelector('#ab-shots').style.scrollSnapType='none');
 for(const [a,b,ms] of [[0,560,800],[560,740,500]]){const e=t=>1-(1-t)**3;await o.down(320,500);await o.over(ms,async t=>{const k=e(Math.min(1,t*1.3));await p.evaluate(x=>document.querySelector('#ab-shots').scrollLeft=x,a+(b-a)*e(t));await p.evaluate(([x,y])=>{const d=document.querySelector('#__cur');d.style.opacity=1;d.style.translate=x+'px '+y+'px'},[320-230*k,500])});await o.up();await sleep(420)}
 await o.press('#ab-close');mark('close');await sleep(850);
 mark('help');await o.press('.table [data-help]');await sleep(800);await o.press('.qa details:nth-child(2) summary');await sleep(800);
 const top=await p.evaluate(()=>{const s=document.querySelector('.sheet');return document.querySelector('#report').offsetTop-20});await o.over(600,t=>p.evaluate(y=>document.querySelector('.sheet').scrollTop=y,top*(t*t*(3-2*t))));
 await sleep(200);await o.press('.chips label:nth-child(1)');await sleep(250);await type('[name=model]','Pixel 8',1);await type('[name=what]','The left flipper stays up after I pause the game.',3);await sleep(600);
 await p.evaluate(()=>document.activeElement.blur());{await o.over(350,t=>p.evaluate(y=>document.querySelector('.sheet').scrollTop=y,top*(1-t)));await o.press('#help-close')}
 await sleep(650);
}else{
 const ring=async(cx,cy,rx,ry,ms)=>{await o.over(ms,async t=>{const a=t*6.2832*1.15-1.57;o.mx=cx+rx*Math.cos(a);o.my=cy+ry*Math.sin(a);await p.mouse.move(o.mx,o.my)})};
 mark('close-back');await o.move(1075,400,550);await ring(1075,550,125,150,4300);
 mark('close-ball');await o.move(720,300,500);await ring(720,490,150,190,4500);
 mark('ball');await sleep(100);await o.move(585,215,250);await sleep(80);await o.click();await o.move(170,430,600);await sleep(700);
 mark('rain');await o.move(...await box('#logo svg'),450);for(let i=0;i<5;i++){await o.click();await sleep(150)}await o.move(330,130,400);await sleep(1100);
 mark('open');await o.move(690,430,500);await o.click();await sleep(850);await o.move(...await box('[data-about]'),450);await sleep(200);await o.click();mark('about');await sleep(1000);await o.move(900,620,500);await sleep(200);
 await o.press('#ab-close');mark('close');await sleep(1000);
 mark('help');await o.press('.table [data-help]');await sleep(650);await o.press('.qa details:nth-child(2) summary');await sleep(650);
 const top=await p.evaluate(()=>document.querySelector('.sheet').scrollHeight);await o.over(500,t=>p.evaluate(y=>document.querySelector('.sheet').scrollTop=y,(top-860)*(t*t*(3-2*t))));
 await o.press('.chips label:nth-child(1)');await o.press('[name=model]');await type('[name=model]','Pixel 8',1);await o.press('[name=what]');await type('[name=what]','The left flipper stays up after I pause the game.',3);await o.move(...await box('.send'),350);await sleep(550);
 await p.keyboard.press('Escape');await sleep(600);
}
mark('end');await o.scroll(await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight),1300);
if(!phone){const b=await box('.mega');await o.move(b[0]-60,b[1],450);await sleep(1000)}else await sleep(1500);
mark('fin');ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(n,o.n/30,'s');require('fs').writeFileSync(`marks-${n}.json`,JSON.stringify(o.marks));await o.close()}})()
