const {chromium}=require('/opt/node22/lib/node_modules/playwright');(async()=>{const s=await require('./server')();const url=`http://localhost:${s.address().port}/prototypes/crown-deck/`;const b=await chromium.launch();
for(const [from,wait] of [[3.78,120],[2.44,1500]]){const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto(url);await p.waitForTimeout(3500);await p.evaluate(y=>scrollTo(0,y*innerHeight),from);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('.bd .open').focus());await p.waitForTimeout(wait);await p.keyboard.press('Enter');
for(let i=0;i<8;i++){await p.waitForTimeout(250);console.log(from,await p.evaluate(()=>[scrollY/innerHeight,document.querySelector('#stage').className,document.activeElement.className||document.activeElement.tagName,document.querySelector('.bd').className].join(' | ')))}
const t=await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>++n<20?requestAnimationFrame(f):r((performance.now()-t)/20);requestAnimationFrame(f)}));console.log('ms/frame software',t|0);await p.close()}
await b.close();s.close()})()
