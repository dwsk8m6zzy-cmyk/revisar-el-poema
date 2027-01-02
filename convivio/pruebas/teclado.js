// La Hoja: encabezado y barra para escribir fijos; se mueven solo el poema y los comentarios; el teclado no corre nada.
// Chromium no tiene el teclado del iPad: se simula lo que informa (alto visible y corrimiento). Uso: servidor.js en marcha y node teclado.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let mal=0;const di=(n,ok,x='')=>{if(!ok)mal++;console.log(ok?'bien':'MAL ',n,ok?'':x);};
await Promise.all([[1112,834],[834,1112],[390,844],[844,390],[1440,900]].map(async([w,h])=>{
const t=`${w}x${h} `,dos=w>=700&&h>=600;
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true});const p=await ctx.newPage();p.setDefaultTimeout(6000);const e=[];p.on('pageerror',x=>e.push(x.message));
await p.route(/jsdelivr|googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://localhost:8090/convivio/?demo');await p.waitForTimeout(500);
await p.check('#acepto');await p.click('text=Entrar al Convivio');await p.waitForTimeout(400);
await p.click('text=Lámpara');await p.waitForTimeout(500);
await p.evaluate(()=>{const s=document.createElement('style');s.textContent='#hilo article{min-height:400px}#poema{min-height:900px}';document.head.append(s);});
const pos=()=>p.evaluate(()=>{const r=(s)=>document.querySelector(s).getBoundingClientRect();const a=document.querySelector('#app').getBoundingClientRect();return{top:Math.round(a.top),bot:Math.round(a.bottom),h:Math.round(r('header.top').top-a.top),hb:Math.round(r('header.top').bottom),c:Math.round(r('#composer').bottom),ct:Math.round(r('#composer').top),z:[...document.querySelectorAll('.zona,#poemHead,.rollo')].map(x=>x.scrollTop),y:scrollY};});
const a=await pos();di(t+'ocupa la pantalla justa',a.top===0&&a.bot===h&&a.c===h&&a.y===0,JSON.stringify(a));
const quietos=(q)=>q.hb===a.hb&&q.c===a.c&&q.ct===a.ct&&q.y===0;
// Arrastrar con el dedo
const cdp=await ctx.newCDPSession(p);const dedo=async(x,y,dy)=>{const T=(type,yy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:yy===null?[]:[{x,y:yy}]});await T('touchStart',y);for(let i=1;i<=10;i++){await T('touchMove',y+dy*i/10);await p.waitForTimeout(16);}await T('touchEnd',null);await p.waitForTimeout(350);};
await dedo(w/3,a.hb-20,200);await dedo(w/3,a.hb-20,-200);let q=await pos();di(t+'desde el encabezado no se mueve nada',quietos(q)&&q.z.every(n=>n===0),JSON.stringify(q));
const X=await p.evaluate(()=>{const r=(q)=>document.querySelector(q).getBoundingClientRect(),k=r('.composer'),c=r('.rollo'),m=r('#poemHead');return{k:k.left+8,c:c.left+c.width/2,m:m.left+m.width/2}});
await dedo(X.k,a.ct+8,-200);q=await pos();di(t+'desde la barra de abajo tampoco',quietos(q)&&q.z.every(n=>n===0),JSON.stringify(q));
if(dos){await dedo(X.m,a.hb+150,-120);q=await pos();di(t+'el poema se mueve solo',q.z[1]>50&&q.z[2]===0&&quietos(q),JSON.stringify(q));
 await dedo(X.c,a.ct-20,-120);const q2=await pos();di(t+'los comentarios se mueven solos',q2.z[2]>50&&q2.z[1]===q.z[1]&&quietos(q2),JSON.stringify(q2));}
else{await dedo(w/2,(a.hb+a.ct)/2,-100);q=await pos();di(t+'se mueve lo del medio',q.z[0]>50&&quietos(q),JSON.stringify(q));}
// Cambiar de tipo mientras se escribe: conserva lo escrito y el lugar, y suelta el campo antes de redibujar
await p.evaluate(()=>document.querySelector('[data-tipo="pregunta"]').click());await p.fill('#cTexto','un borrador');const z0=(await pos()).z;
await p.evaluate(()=>{window.__b=0;const t=document.querySelector('#cTexto'),f=t.blur;t.blur=function(){window.__b=1;f.call(t);};document.querySelector('[data-tipo="funciona"]').click();});await p.waitForTimeout(150);
di(t+'suelta el campo y conserva borrador y lugar',await p.evaluate(()=>window.__b)===1&&await p.inputValue('#cTexto')==='un borrador'&&JSON.stringify((await pos()).z)===JSON.stringify(z0));
await p.screenshot({path:`/tmp/conv-${w}.png`});
const ve=(o,al)=>p.evaluate(([o,al])=>{const v=visualViewport;Object.defineProperty(v,'offsetTop',{configurable:true,get:()=>o});Object.defineProperty(v,'height',{configurable:true,get:()=>al});v.dispatchEvent(new Event('resize'));},[o,al]);
const al=Math.round(h*0.55);await p.focus('#cTexto');await ve(100,al);q=await pos();di(t+'con teclado: encabezado arriba y barra encima',q.top===100&&q.bot===100+al&&q.h===a.h&&q.c===100+al,JSON.stringify(q));
await p.screenshot({path:`/tmp/tec-${w}.png`});
await p.evaluate(()=>document.activeElement.blur());await ve(100,h);q=await pos();di(t+'si queda corrida, se compensa',q.top===100&&q.c===100+h,JSON.stringify(q));
await ve(0,h);di(t+'vuelve sola',quietos({...(await pos()),ct:a.ct}));
// Salir de la Hoja y volver
await p.click('.brand');await p.waitForTimeout(300);di(t+'las demás pantallas se desplazan enteras',!(await p.evaluate(()=>document.body.classList.contains('hoja')))&&await p.evaluate(()=>getComputedStyle(document.querySelector('header.top')).position)==='sticky');
await p.goBack();await p.waitForTimeout(400);const zv=(await pos()).z;di(t+'al volver, sigue donde estaba',JSON.stringify(zv)===JSON.stringify(z0),JSON.stringify([zv,z0]));
di(t+'sin errores ni desborde',!e.length&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),e.join());}));
await b.close();process.exit(mal?1:0);})().catch((x)=>{console.log('MAL ',x.message);process.exit(1);});
