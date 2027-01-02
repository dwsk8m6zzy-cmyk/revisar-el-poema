// La campanita despliega los avisos sin salir de la pantalla. Uso: servidor.js en marcha y node campanita.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let mal=0;const di=(n,ok,x='')=>{if(!ok)mal++;console.log(ok?'bien':'MAL ',n,x);};
await Promise.all([[1112,834],[390,844]].map(async([w,h])=>{
const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();p.setDefaultTimeout(5000);const e=[];p.on('pageerror',x=>e.push(x.message));
await p.route(/jsdelivr|googleapis|gstatic|supabase/,r=>r.abort());
await p.goto('http://localhost:8090/convivio/?demo');await p.waitForTimeout(500);
await p.check('#acepto');await p.click('text=Entrar al Convivio');await p.waitForTimeout(400);await p.click('text=Lámpara');await p.waitForTimeout(400);
if(await p.$('#recSig')) await p.keyboard.press('Escape');
const url=p.url();await p.click('#bell');await p.waitForSelector('#camp .aviso');
di(w+' se despliega en la misma pantalla',p.url()===url&&(await p.textContent('#camp')).includes('Luis quiere saber por qué'));
const r=await p.$eval('#camp',x=>{const r=x.getBoundingClientRect();return[r.left,r.right,r.bottom].map(Math.round);});di(w+' entra en la pantalla',r[0]>=0&&r[1]<=w&&r[2]<=h,String(r));
await p.screenshot({path:`/tmp/camp-${w}.png`});
await p.keyboard.press('Escape');di(w+' se cierra con Escape',!(await p.$('#camp')));
await p.click('#bell');await p.waitForSelector('#camp .aviso');await p.mouse.click(w/2,h-250);di(w+' se cierra tocando afuera',!(await p.$('#camp')));
await p.click('#bell');await p.click('#camp .todos');await p.waitForTimeout(300);di(w+' ver todos',/avisos/.test(p.url())&&!(await p.$('#camp')));
await p.click('#bell');await p.click('#campLeidos');await p.waitForTimeout(300);di(w+' marca todo como leído',!(await p.$('#bell b'))&&!!(await p.$('#camp .aviso.leido')));
await p.click('#camp .aviso');await p.waitForTimeout(400);di(w+' lleva al poema',/\/h\/p2/.test(p.url()));
di(w+' sin errores',!e.length,e.join());}));
await b.close();process.exit(mal?1:0);})();
