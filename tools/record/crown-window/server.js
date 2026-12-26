const h=require('http'),f=require('fs'),p=require('path');const R='/home/user/TinyCrownGames.github.io';
const M={html:'text/html',css:'text/css',js:'text/javascript',woff2:'font/woff2',webp:'image/webp',svg:'image/svg+xml'};
module.exports=()=>new Promise(r=>{const s=h.createServer((q,a)=>{let u=p.join(R,decodeURIComponent(q.url.split(/[?#]/)[0]));if(u.endsWith('/'))u+='index.html';f.readFile(u,(e,d)=>{if(e){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':M[u.split('.').pop()]||'application/octet-stream'});a.end(d)})}).listen(0,()=>r(s))});
