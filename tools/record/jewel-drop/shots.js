const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1480,height:660}});
const fs=require('fs');const R='/home/user/TinyCrownGames.github.io/games/ball-drop/img/';
await p.setContent('<body style="margin:0;display:flex;gap:8px">'+[1,2,3,4].map(i=>`<img height=650 src="data:image/webp;base64,${fs.readFileSync(R+'shot-'+i+'.webp').toString('base64')}">`).join(''));await p.waitForTimeout(500);await p.screenshot({path:'shots.png'});await b.close()})()
