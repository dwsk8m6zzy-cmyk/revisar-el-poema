const {chromium,devices}=require('playwright');const crypto=require('crypto');const fs=require('fs');
const SECRET='secreto-de-prueba-con-mas-de-32-caracteres-xx';
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt=(sub,email)=>{const h=b64({alg:'HS256',typ:'JWT'}),p=b64({sub,email,role:'authenticated',aud:'authenticated',exp:Math.floor(Date.now()/1000)+3600});return h+'.'+p+'.'+crypto.createHmac('sha256',SECRET).update(h+'.'+p).digest('base64url')};
const U={lis:['00000000-0000-0000-0000-00000000000a','lis@x.com'],ana:['00000000-0000-0000-0000-00000000000b','ana@x.com'],otro:['00000000-0000-0000-0000-00000000000c','otro@x.com']};
const UMD=fs.readFileSync(process.env.SUPABASE_UMD || 'supabase.js','utf8');
const B='http://localhost:8090/convivio';const errs=[];
async function persona(b,k){const [id,email]=U[k];const ctx=await b.newContext({...devices['iPhone 13']});
 const user={id,email,aud:'authenticated',role:'authenticated',app_metadata:{provider:'email'},user_metadata:{},created_at:new Date().toISOString()};
 const tok=jwt(id,email);const ses={access_token:tok,refresh_token:'r-'+k,token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,user};
 await ctx.addInitScript(s=>{localStorage.setItem('sb-qhcxzomleozlwpvozsnx-auth-token',s)},JSON.stringify(ses));
 await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'application/javascript',body:UMD}));
 await ctx.route('https://fonts.googleapis.com/**',r=>r.abort());
 await ctx.route('https://qhcxzomleozlwpvozsnx.supabase.co/**',async r=>{const u=new URL(r.request().url());
  if(u.pathname.startsWith('/auth/v1/user'))return r.fulfill({json:user});
  if(u.pathname.startsWith('/auth/v1/'))return r.fulfill({json:{}});
  if(u.pathname.startsWith('/rest/v1/')){const h={...r.request().headers()};delete h.host;delete h.apikey;
    const res=await fetch('http://localhost:3000'+u.pathname.slice(8)+u.search,{method:r.request().method(),headers:h,body:r.request().postData()||undefined});
    const body=await res.text();const hh={};res.headers.forEach((v,k)=>{if(!['content-encoding','transfer-encoding','connection'].includes(k))hh[k]=v});
    if(res.status>=400)errs.push(k+' '+r.request().method()+' '+u.pathname+' '+res.status+' '+body.slice(0,160));
    return r.fulfill({status:res.status,headers:hh,body});}
  return r.fulfill({status:404,body:'{}'});});
 const p=await ctx.newPage();p.on('pageerror',x=>errs.push(k+' pageerror '+x.message));p.on('dialog',d=>d.accept());return p;}
const T=p=>p.evaluate(()=>document.body.innerText);const W=p=>p.waitForTimeout(700);
(async()=>{const b=await chromium.launch();
 const lis=await persona(b,'lis'),ana=await persona(b,'ana'),otro=await persona(b,'otro');
 await lis.goto(B+'/');await W(lis);console.log('1 condiciones:',(await T(lis)).includes('Antes de entrar'));
 await lis.fill('#nombre','Lisandro');await lis.check('#acepto');await lis.click('text=Entrar al Convivio');await W(lis);
 console.log('2 admin ve crear grupo:',(await T(lis)).includes('Crear un grupo'));
 await lis.fill('#gn','Grupo de poesía');await lis.click('text=Crear el grupo');await W(lis);console.log('3 grupo creado:',(await T(lis)).includes('Grupo de poesía'));
 const gid=lis.url().split('/g/')[1].split(/[/?]/)[0];
 await lis.click('text=Quiénes somos');await W(lis);await lis.click('#invitar');await W(lis);
 const link=(await lis.textContent('#invEnlace')).match(/http\S+\/i\/[0-9a-f]+/)[0];console.log('4 enlace:',link.replace(/[0-9a-f]{28}$/,'…'));
 // Ana entra con el enlace
 await ana.goto(link.replace('Copiar',''));await W(ana);await ana.fill('#nombre','Ana Ruiz');await ana.check('#acepto');await ana.click('text=Entrar al Convivio');await ana.waitForTimeout(1500);
 console.log('5 Ana en el grupo:',(await T(ana)).includes('Grupo de poesía'));
 await ana.click('text=Subir un poema');await W(ana);await ana.fill('#st','Lámpara');await ana.fill('#sx','Brilla en mi habitación,\nla lámpara de tu piel.\n\n¿Hacia dónde va el amor\ncuando los cuerpos gritan?');await ana.click('text=Publicar');await ana.waitForTimeout(1200);
 const pid=ana.url().split('/h/')[1].split(/[/?#]/)[0];console.log('6 poema subido:',(await T(ana)).includes('la lámpara de tu piel.'));
 // Lisandro comenta anclado
 await lis.goto(B+'/h/'+pid);await W(lis);await lis.click('#poema .w[data-v="2"][data-w="2"]');await lis.click('[data-tipo="funciona"]');await lis.click('#cEnviar');await W(lis);
 await lis.click('#poema .w[data-v="4"][data-w="3"]');await lis.click('#poema .w[data-v="4"][data-w="4"]');await lis.click('[data-tipo="pregunta"]');await lis.fill('#cTexto','¿Los cuerpos gritan?');await lis.click('#cEnviar');await W(lis);
 console.log('7 comentarios de Lisandro:',(await T(lis)).includes('¿Los cuerpos gritan?'));
 await lis.click('#poema .w[data-v="1"][data-w="1"]');await lis.click('#poema .w[data-v="1"][data-w="2"]');await lis.click('#poema .w[data-v="4"][data-w="4"]');
 console.log('7b ancla en dos versos:',await lis.textContent('#anclaHint'));
 await lis.click('[data-tipo="interesante"]');await lis.fill('#cTexto','Del brillo al grito.');await lis.click('#cEnviar');await W(lis);
 await lis.reload();await W(lis);console.log('7c guardado y releído:',(await T(lis)).includes('versos 1, 4 · «Brilla en» … «gritan?»'));
 // Ana: aviso, ¿Por qué?, respuesta, coincido
 await ana.goto(B+'/avisos');await W(ana);console.log('8 aviso a Ana:',(await T(ana)).includes('Nuevo comentario en «Lámpara»'));
 await ana.goto(B+'/h/'+pid);await W(ana);await ana.click('article:has-text("Funciona") [data-t="por_que"]');await W(ana);console.log('9 por qué:',(await T(ana)).includes('Pediste que explique.'));
 await ana.click('article:has-text("gritan") [data-responder]');await ana.fill('#rTexto','Quería ruido.');await ana.click('#rEnviar');await W(ana);console.log('10 respuesta:',(await T(ana)).includes('Quería ruido.'));
 // Lisandro ve invitación y explica
 await lis.goto(B+'/h/'+pid);await W(lis);console.log('11 invitación a Lisandro:',(await T(lis)).includes('Ana quiere saber por qué'));
 await lis.click('.invite [data-responder]');await lis.fill('#rTexto','La piel se vuelve fuente de luz.');await lis.click('#rEnviar');await W(lis);console.log('12 explicación:',(await T(lis)).includes('fuente de luz'));
 // Ana: nueva versión y vuelta de Revisar
 await ana.goto(B+'/h/'+pid);await W(ana);await ana.click('#nuevaVersion');await ana.fill('#nvTexto','Brilla en mi habitación,\nla lámpara de tu piel.\n\n¿Hacia dónde va el amor\ncuando sale de los cuerpos?');await ana.fill('#nvHuella','Que el amor se mueva, no que grite.');await ana.click('#nvPub');await W(ana);
 console.log('13 versión 2:',(await T(ana)).includes('Huella v1→v2'));
 const vuelta=new URLSearchParams({version:'Brilla en mi habitación,\nla lámpara de tu piel.\n\n¿Adónde va el amor\ncuando sale de los cuerpos?',marcas:JSON.stringify([{verso:2,palabra:'lámpara',tipo:'resaltar amarillo',nota:'imagen'},{verso:4,palabra:'',tipo:'nota',nota:'¿dirección?'}])});
 await ana.goto(B+'/h/'+pid+'#'+vuelta.toString());await W(ana);console.log('14 vuelta:',(await T(ana)).includes('Volvió con cambios o notas'),!ana.url().includes('#'));
 await ana.click('#vMarcas');await W(ana);await ana.fill('#vHuella','«Adónde», más corto.');await ana.click('#vPub');await W(ana);const t=await T(ana);console.log('15 marcas y v3:',t.includes('resaltar amarillo'),t.includes('Huella v2→v3'));
 // comparación entre poemas
 await lis.goto(B+'/g/'+gid);await W(lis);await lis.click('text=Subir un poema');await W(lis);await lis.fill('#st','Agua');await lis.fill('#sx','El agua no pregunta\nadónde se va.');await lis.check('#sext');await lis.fill('#sa','Autor de prueba');await lis.fill('#sf','Libro de prueba');await lis.click('text=Publicar');await lis.waitForTimeout(1200);
 await lis.click('[data-tipo="comparacion"]');await lis.waitForTimeout(1200);await lis.selectOption('#cmpElegir',{index:1});await W(lis);
 await lis.click('#poema .w[data-v="2"][data-w="1"]');await lis.click('.cmpPoema .w[data-v="3"][data-w="1"]');
 await lis.fill('#cTexto','Una pregunta y su negación.');await lis.click('#cEnviar');await W(lis);console.log('15b comparación guardada:',(await T(lis)).includes('↔ «Lámpara»'));
 await ana.goto(B+'/h/'+pid);await W(ana);console.log('15c Ana la ve en Lámpara:',(await T(ana)).includes('Una pregunta y su negación.'));
 await ana.goto(B+'/avisos');await W(ana);console.log('15d aviso a Ana:',(await T(ana)).includes('comparó «Lámpara» con «Agua»'));
 console.log('15e autor externo:',(await T(lis)).includes('Autor de prueba · lo trajo Lisandro'));
 await ana.goto(B+'/h/'+pid);await W(ana);await ana.click('[data-tipo="micropoema"]');await W(ana);
 await ana.click('#poema .w[data-v="1"][data-w="1"]');await ana.click('#poema .w[data-v="2"][data-w="2"]');await ana.click('#cEnviar');await W(ana);await ana.reload();await W(ana);
 console.log('15f micropoema guardado:',await ana.locator('#hilo .micro').count()>0);
 await lis.goto(B+'/g/'+gid+'/convites');await W(lis);await lis.click('summary:has-text("Proponer")');await lis.selectOption('#kp','Extraer micropoemas');await lis.selectOption('#kpo',{index:1});await lis.fill('#kd','Juego.');await lis.click('text=Publicar el convite');await W(lis);
 const tc=await T(lis);console.log('15g convite con foco:',tc.includes('¿Qué poemas hay escondidos'),tc.includes('Ir al poema «'));
 await ana.goto(B+'/h/'+pid);await W(ana);await ana.click('#pidaEditar');await W(ana);await ana.click('[data-pauta="2"]');await ana.uncheck('#paConsejo');await ana.fill('#paNota','¿Cierra bien?');
 await ana.click('#protMarcar');await W(ana);await ana.click('#poema .w[data-v="1"][data-w="1"]');await W(ana);await ana.click('#pidaGuardar');await W(ana);
 await lis.goto(B+'/h/'+pid);await W(lis);let tp=await T(lis);console.log('15h Lisandro ve la pauta:',tp.includes('Lo que pide el autor'),tp.includes('«¿Cierra bien?»'));
 await lis.click('#poema .w[data-v="1"][data-w="1"]');await lis.waitForTimeout(200);console.log('15i no deja marcar:',(await lis.textContent('#toast')).includes('no se toque'));
 await lis.click('#poema .w[data-v="4"][data-w="1"]');await lis.click('[data-tipo="interesante"]');await W(lis);await lis.click('[data-casp="último verso"]');await lis.click('#cEnviar');await W(lis);
 tp=await T(lis);console.log('15j comentario con aspecto:',tp.includes('último verso (1)'));
 // convites
 await lis.goto(B+'/g/'+gid+'/convites');await W(lis);await lis.click('summary:has-text("Proponer")');await lis.fill('#kd','Leemos dos poemas.');await lis.selectOption('#km','En vivo por video');await lis.fill('#kh','Martes 19 h\nJueves 20 h');await lis.click('text=Publicar el convite');await W(lis);
 await ana.goto(B+'/g/'+gid+'/convites');await W(ana);await ana.check('[data-h] >> nth=0');await ana.click('[data-sumar]');await W(ana);console.log('16 convite:',(await T(ana)).includes('Ana Ruiz (Martes 19 h)'));
 // presentación
 await ana.goto(B+'/perfil');await W(ana);await ana.fill('#frase','Escribo de noche.');await ana.click('text=Guardar');await W(ana);
 await lis.goto(B+'/g/'+gid+'/personas');await W(lis);console.log('17 Lisandro ve presentación de Ana:',(await T(lis)).includes('Escribo de noche.'));
 // de afuera
 await otro.goto(B+'/');await W(otro);await otro.fill('#nombre','Otro');await otro.check('#acepto');await otro.click('text=Entrar al Convivio');await W(otro);
 console.log('18 otro sin grupos:',(await T(otro)).includes('Todavía no estás en ningún grupo'),'| sin crear grupo:',!(await T(otro)).includes('Crear un grupo'));
 await otro.goto(B+'/h/'+pid);await W(otro);const to=await T(otro);console.log('19 otro no ve el poema:',!to.includes('lámpara de tu piel'));
 await otro.goto(B+'/g/'+gid);await W(otro);console.log('20 otro no ve el grupo:',!(await T(otro)).includes('Lámpara'));
 console.log('errores:',errs.filter(e=>!e.startsWith('otro')));console.log('errores de otro (esperados):',errs.filter(e=>e.startsWith('otro')).length);
 await b.close()})();
