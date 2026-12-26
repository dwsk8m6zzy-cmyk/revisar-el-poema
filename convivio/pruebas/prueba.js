const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();
const e=[];p.on('pageerror',x=>e.push(x.message));p.on('console',m=>{if(m.type()==='error'&&!/jsdelivr|ERR_|Failed to load/.test(m.text()))e.push('console: '+m.text())});
p.on('dialog',d=>d.accept());
await p.route('https://cdn.jsdelivr.net/**',r=>r.abort());await p.route('https://fonts.googleapis.com/**',r=>r.abort());
const B='http://localhost:8090/convivio';const txt=()=>p.evaluate(()=>document.body.innerText);const sh=n=>p.screenshot({path:require('path').join(require('os').tmpdir(),n+'.png')});
await p.goto(B+'/?demo');await p.waitForTimeout(600);
console.log('1 condiciones:',(await txt()).includes('Antes de entrar'));await sh('d1');
await p.check('#acepto');await p.click('text=Entrar al Convivio');await p.waitForTimeout(500);
let t=await txt();console.log('2 grupo:',t.includes('Grupo de poesía (ejemplo)'),t.includes('Lámpara'));await sh('d2');
await p.click('text=Lámpara');await p.waitForTimeout(500);t=await txt();console.log('3 hoja:',t.includes('la lámpara de tu piel.'),t.includes('Huella v1→v2'));await sh('d3');
// comentar: Funciona sin ancla -> aviso
await p.click('[data-tipo="funciona"]');await p.click('#cEnviar');await p.waitForTimeout(300);console.log('4 pide ancla:',await p.textContent('#toast'));
await p.click('#poema .w[data-v="2"][data-w="5"]');await p.click('#poema .w[data-v="2"][data-w="4"]');
console.log('5 ancla:',await p.textContent('#anclaHint'));
await p.fill('#cTexto','Piel encendida: se ve.');await p.click('#cEnviar');await p.waitForTimeout(500);
t=await txt();console.log('6 comentado:',t.includes('Piel encendida: se ve.'),t.includes('verso 2 · «tu piel.»'));
// responder a pregunta de Luis
const pid=await p.$eval('[data-responder]',x=>x.dataset.responder);
await p.click('article:has-text("gritan") [data-responder]');await p.fill('#rTexto','Quería ruido, pero tenés razón.');await p.click('#rEnviar');await p.waitForTimeout(500);
console.log('7 respuesta:',(await txt()).includes('Quería ruido'));
// ¿Por qué? sobre el Funciona de Lisandro
await p.click('article:has-text("Lisandro") [data-t="por_que"]');await p.waitForTimeout(400);console.log('8 por qué:',(await txt()).includes('Pediste que explique.'));
await p.click('article:has-text("Luis Ferrer") [data-t="coincido"] >> nth=0');await p.waitForTimeout(400);
// Explicar con recurso
await p.click('#poema .vn[data-vn="1"]');await p.click('[data-tipo="explicacion"]');await p.fill('#cRecurso','imagen');await p.fill('#cTexto','El verbo en presente enciende la escena.');await p.click('#cEnviar');await p.waitForTimeout(500);
console.log('9 explicación:',(await txt()).includes('El verbo en presente'));
// Revisar ida y vuelta simulada
await p.click('#abrirRevisar');await p.waitForTimeout(1200);t=await txt();console.log('10 vuelta:',t.includes('Volvió de Revisar el poema'),t.includes('2 marcas'));await sh('d4');
await p.click('#vMarcas');await p.waitForTimeout(500);console.log('11 marcas:',(await txt()).includes('Imagen de luz'));
await p.fill('#vHuella','El amor se mueve, no grita.');await p.click('#vPub');await p.waitForTimeout(600);
t=await txt();console.log('12 versión 3:',t.includes('v3'),t.includes('cuando sale de los cuerpos?'),t.includes('Huella v2→v3'));
// nueva versión manual
await p.click('#nuevaVersion');await p.fill('#nvTexto','Brilla en mi habitación,\nla lámpara de tu piel.\n\n¿Adónde va el amor\ncuando sale de los cuerpos?');await p.fill('#nvHuella','«Adónde» es más corto.');await p.click('#nvPub');await p.waitForTimeout(600);
console.log('13 v4:',(await txt()).includes('¿Adónde va el amor'));
// ver comentario viejo en v1 por chip
await p.click('[data-anc] >> nth=0');await p.waitForTimeout(300);console.log('14 chip lleva a v1:',(await p.textContent('#poema')).includes('Mística'));
await sh('d5');
// río de abajo: invitación a explicar
await p.goto(B+'/h/p2?demo');await p.waitForTimeout(600);t=await txt();console.log('15 invitación:',t.includes('Luis quiere saber por qué'));
await p.click('.invite [data-responder]');await p.fill('#rTexto','Porque el olvido se escucha.');await p.click('#rEnviar');await p.waitForTimeout(500);t=await txt();console.log('16 explicó:',!t.includes('quiere saber por qué'),t.includes('Explicar'));
await sh('d6');
// convites
await p.goto(B+'/g/g1/convites?demo');await p.waitForTimeout(500);await p.check('[data-h] >> nth=1');await p.click('[data-sumar="k1"]');await p.waitForTimeout(400);t=await txt();console.log('17 convite:',t.includes('Ana Ruiz (Jueves 20 h)'));
await p.click('summary:has-text("Proponer")');await p.fill('#kd','Leer en voz alta tres poemas.');await p.selectOption('#km','En vivo por video');await p.fill('#kh','Sábado 11 h');await p.click('text=Publicar el convite');await p.waitForTimeout(400);console.log('18 nuevo convite:',(await txt()).includes('Leer en voz alta tres poemas.'));
await sh('d7');
// personas e invitar
await p.goto(B+'/g/g1/personas?demo');await p.waitForTimeout(500);t=await txt();console.log('19 personas:',t.includes('El río no tiene nombre.'));await sh('d8');
// subir poema
await p.goto(B+'/subir/g1?demo');await p.fill('#st','Prueba');await p.fill('#sx','Uno\ndos\n\ntres');await p.click('text=Publicar');await p.waitForTimeout(600);console.log('20 subido:',(await txt()).includes('tres'));
// perfil + foto
await p.goto(B+'/perfil?demo');await p.fill('#frase','Un verso nuevo');await p.click('text=Guardar');await p.waitForTimeout(300);
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
await p.setInputFiles('#foto',{name:'f.png',mimeType:'image/png',buffer:png});await p.waitForTimeout(800);console.log('21 foto:',await p.$eval('img.av.l',x=>x.src.slice(0,22)).catch(()=>'sin foto'));
// avisos
await p.goto(B+'/avisos?demo');await p.waitForTimeout(400);console.log('22 avisos:',(await txt()).includes('Luis quiere saber por qué'));await sh('d9');
console.log('ancho',await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]),'errors',e);await b.close()})();
