// El poema y la barra para escribir no quedan corridos al cerrarse el teclado del iPad.
// Chromium no tiene ese teclado: se comprueba que el campo suelta el foco antes de redibujar
// y se simula una pantalla corrida 380 px. Uso: servidor.js en marcha y node teclado.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let mal=0;const di=(n,ok,x='')=>{if(!ok)mal++;console.log(ok?'bien':'MAL ',n,x);};
for(const [w,h] of [[1112,834],[834,1112],[390,844],[1440,900]]){
const p=await b.newPage({viewport:{width:w,height:h}});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.route(/jsdelivr|googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://localhost:8090/convivio/?demo');await p.waitForTimeout(500);
await p.check('#acepto');await p.click('text=Entrar al Convivio');await p.waitForTimeout(400);
await p.click('text=Lámpara');await p.waitForTimeout(500);
if(await p.$('#recSalir, #recSig')) await p.keyboard.press('Escape');
await p.evaluate(()=>{document.querySelectorAll('#hilo article').forEach((a)=>{a.style.minHeight='500px';});});
// Cambiar de tipo mientras se escribe
await p.click('[data-tipo="pregunta"]');await p.fill('#cTexto','un borrador');
await p.evaluate(()=>{window.__b=0;const t=document.querySelector('#cTexto'),f=t.blur;t.blur=function(){window.__b=1;f.call(t);};});
await p.evaluate(()=>document.querySelector('[data-tipo="comparacion"]').click()); /* como en el iPad: el botón no toma el foco */await p.waitForTimeout(200);
di(`${w}x${h} suelta el campo`,await p.evaluate(()=>window.__b)===1);
di(`${w}x${h} conserva el borrador`,await p.inputValue('#cTexto')==='un borrador');
const pos=()=>p.evaluate(()=>{const r=(s)=>document.querySelector(s).getBoundingClientRect();return{c:Math.round(r('#composer').bottom),h:Math.round(r('header.top').top),p:Math.round(r('#poemHead').top)};});
await p.evaluate(()=>{document.querySelectorAll('#hilo article').forEach((a)=>{a.style.minHeight='900px';});window.scrollTo(0,900);});await p.waitForTimeout(100);
const a=await pos();di(`${w}x${h} barra abajo, encabezado arriba`,a.c===h&&a.h===0,JSON.stringify(a));
await p.screenshot({path:`/tmp/conv-${w}.png`});
const falsa=(o)=>p.evaluate((o)=>{const v=visualViewport;Object.defineProperty(v,'offsetTop',{configurable:true,get:()=>o});v.dispatchEvent(new Event('scroll'));},o);
await falsa(380);const c=await pos();di(`${w}x${h} corrida: se compensa`,c.c===h+380&&c.h===380&&(w<900||c.p===a.p+380),JSON.stringify(c));
await falsa(0);const d=await pos();di(`${w}x${h} vuelve sola`,JSON.stringify(d)===JSON.stringify(a));
di(`${w}x${h} sin errores`,!e.length,e.join());await p.close();}
await b.close();process.exit(mal?1:0);})();
