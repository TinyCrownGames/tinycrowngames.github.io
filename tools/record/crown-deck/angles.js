const {chromium}=require('/opt/node22/lib/node_modules/playwright');const {execSync}=require('child_process');
(async()=>{const s=await require('./server')();const u=`http://localhost:${s.address().port}/prototypes/crown-deck/`;const b=await chromium.launch();const p=await b.newPage({viewport:{width:1790,height:1500}});p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log(e.message));
await p.goto(u);await p.setContent(`<base href="${u}"><link rel=stylesheet href="style.css"><body style="background:#0D0D0C;margin:0;display:flex;flex-wrap:wrap;gap:12px;padding:12px;font-family:Archivo"><b style="font-weight:800">.</b>`);await p.addScriptTag({url:u+'light.js'});
const r=await p.evaluate(async()=>{await document.fonts.load('800 20px Archivo');const img=new Image();img.src='/games/ball-drop/img/shot-1.webp';await img.decode();const t=performance.now();
const L=await CardLight.create({cw:384,ch:590,k:1,img,name:54,words:243,soon:{y:420,h:43},tags:false,small:false});const t1=performance.now()-t;if(!L)return 'none';
const A=[[0,0],[-6,2],[-12,0],[-17,-6],[8,0],[15,4],[0,11],[0,-11],[-45,0],[62,0]];
document.body.insertAdjacentHTML('beforeend','<style>canvas{width:290px;border-radius:15px}</style>');
for(const k of ['slot','ball','soon'])for(const [ry,rx] of A){if(k=='soon'&&Math.abs(ry)>8||Math.abs(ry)>40)continue;const c=document.createElement('canvas');document.body.append(c);c.style.width='208px';L.draw(c,k,{r:0,rx,ry,x:0,y:0,s:.9,eye:1500,seed:.3,plate:k=='ball'&&rx?0:0})}
// env preview
const m=L.maps[0],w=m.length/4;const W=Math.sqrt(w*2),c=document.createElement('canvas');c.width=W;c.height=W/2;const g=c.getContext('2d'),d=g.createImageData(W,W/2);for(let i=0;i<w;i++){for(let k=0;k<3;k++)d.data[i*4+k]=255*Math.pow(m[i*4+k]/(1+m[i*4+k]*.6),1/2.2);d.data[i*4+3]=255}g.putImageData(d,0,0);c.style.width='900px';document.body.append(c);
return [L.renderer(),Math.round(t1)]});console.log(r);await p.screenshot({path:'angles.png'});await b.close();s.close()})()
