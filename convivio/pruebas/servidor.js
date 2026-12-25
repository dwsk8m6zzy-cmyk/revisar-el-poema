const http=require('http'),fs=require('fs');
const html=require('path').join(__dirname,'..','index.html');
http.createServer((q,r)=>{if(q.url.startsWith('/convivio')){r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(fs.readFileSync(html));}else{r.writeHead(404);r.end('no');}}).listen(8090,()=>console.log('ok 8090'));
