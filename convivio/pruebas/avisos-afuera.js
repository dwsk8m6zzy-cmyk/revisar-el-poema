// Avisos por correo y Telegram, en el modo de prueba. Uso: servidor.js en marcha y node avisos-afuera.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let mal=0;const di=(n,ok,x='')=>{if(!ok)mal++;console.log(ok?'bien':'MAL ',n,x);};
await Promise.all([[1112,834],[390,844]].map(async([w,h])=>{
const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();p.setDefaultTimeout(5000);const e=[];p.on('pageerror',x=>e.push(x.message));
await p.route(/jsdelivr|googleapis|gstatic|supabase/,r=>r.abort());
// Solo en la prueba: la conexión interna, a mano para imitar al servidor.
await p.route('**/convivio/**',async r=>{if(r.request().resourceType()!=='document')return r.continue();const x=await r.fetch();r.fulfill({response:x,body:(await x.text()).replace('let api = null;',"let api = null; Object.defineProperty(window, '__api', { get: () => api });")});});
await p.goto('http://localhost:8090/convivio/?demo');await p.waitForTimeout(500);
await p.check('#acepto');await p.click('text=Entrar al Convivio');await p.waitForTimeout(400);
await p.click('#bell');await p.click('#campAfuera');await p.waitForSelector('#afCorreo');
di(w+' la campanita lleva a elegir',/perfil/.test(p.url())&&!(await p.$('#camp')));
di(w+' empieza apagado',!(await p.isChecked('#afCorreo'))&&!!(await p.$('#afTg')));
await p.waitForTimeout(200);await p.screenshot({path:`/tmp/af-${w}.png`});
await p.check('#afCorreo');await p.click('#afTg');await p.waitForSelector('#afSinTg');
await p.reload();await p.waitForSelector('#afCorreo');di(w+' queda guardado',await p.isChecked('#afCorreo')&&!!(await p.$('#afSinTg')));
await p.click('#afSinTg');await p.waitForSelector('#afTg');await p.uncheck('#afCorreo');
// Como en la aplicación real: el servidor da un enlace y avisa cuando ya está
await p.evaluate(()=>{window.__n=0;__api.afueraTelegram=async()=>'https://t.me/ConvivioBot?start=abc';__api.afuera=async()=>({hay_correo:false,hay_telegram:true,telegram:++window.__n>1});});
await p.click('#afTg');di(w+' da el enlace del bot',(await p.getAttribute('#afAbrir','href'))==='https://t.me/ConvivioBot?start=abc');
await p.waitForSelector('#afSinTg',{timeout:8000});di(w+' se entera de que quedó conectado',true);
await p.evaluate(()=>{__api.afuera=async()=>null;});await p.click('a[href*="/como"]');await p.waitForTimeout(200);await p.click('a[aria-label="Tu perfil"]');await p.waitForTimeout(400);
di(w+' sin la base, no se ofrece',(await p.textContent('#afuera'))==='');
await p.click('#bell');await p.waitForSelector('#camp .aviso');di(w+' ni en la campanita',!(await p.$('#campAfuera')));
di(w+' sin errores',!e.length&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),e.join());}));
await b.close();process.exit(mal?1:0);})().catch((x)=>{console.log('MAL ',x.message);process.exit(1);});
