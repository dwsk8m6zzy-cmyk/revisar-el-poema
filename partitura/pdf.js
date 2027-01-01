// Escribe un PDF de trazos y letras (no una foto): se amplía sin perder nitidez, el texto se busca y se puede anotar encima.
// Una hoja es { w, h, ops }, en puntos, con el origen arriba a la izquierda. Módulo puro (sin DOM).

const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
/** Lo necesario de una letra TrueType: qué dibujo toca a cada signo y cuánto avanza. */
export function leerLetra(base) {
  const bytes = b64(base), d = new DataView(bytes.buffer), T = {}, n = d.getUint16(4);
  for (let i = 0; i < n; i++) { const p = 12 + i * 16; T[String.fromCharCode(...bytes.subarray(p, p + 4))] = d.getUint32(p + 8); }
  const em = d.getUint16(T.head + 18), caja = [36, 38, 40, 42].map((k) => d.getInt16(T.head + k)), sube = d.getInt16(T.hhea + 4), baja = d.getInt16(T.hhea + 6), nH = d.getUint16(T.hhea + 34), gid = new Map();
  for (let i = 0; i < d.getUint16(T.cmap + 2); i++) {
    const t = T.cmap + d.getUint32(T.cmap + 8 + i * 8); if (d.getUint16(t) !== 4) continue; const s = d.getUint16(t + 6) / 2;
    for (let k = 0; k < s; k++) {
      const fin = d.getUint16(t + 14 + k * 2), ini = d.getUint16(t + 16 + s * 2 + k * 2), del = d.getUint16(t + 16 + s * 4 + k * 2), pr = t + 16 + s * 6 + k * 2, r = d.getUint16(pr);
      for (let c = ini; c <= fin && c < 0xffff; c++) { const g = r ? d.getUint16(pr + r + (c - ini) * 2) : c; if (g) gid.set(c, r ? (g + del) & 0xffff : (g + del) & 0xffff); }
    }
  }
  return { bytes, em, caja, sube, baja, gid, ancho: (g) => d.getUint16(T.hmtx + Math.min(g, nH - 1) * 4) / em };
}
/** El signo que falta en una letra se escribe con la del poema; si tampoco está, con «?». */
const tramosDe = (L, f, t) => {
  const out = []; for (const s of String(t)) { const c = s.codePointAt(0), k = L[f].gid.has(c) ? f : L.poema.gid.has(c) ? 'poema' : f, g = L[k].gid.get(c) ?? L[k].gid.get(63), u = out.at(-1); if (u?.f === k) u.gs.push([g, c]); else out.push({ f: k, gs: [[g, c]] }); }
  return out;
};
export const medidor = (L) => (t, f, q) => tramosDe(L, f, t).reduce((a, r) => a + r.gs.reduce((x, [g]) => x + L[r.f].ancho(g), 0), 0) * q;

const num = (x) => String(+x.toFixed(2)), hex = (x) => x.toString(16).padStart(4, '0'), color = (c) => [1, 3, 5].map((i) => num(parseInt(c.slice(i, i + 2), 16) / 255)).join(' ');
const uni = (s) => `<FEFF${[...String(s)].flatMap((c) => { const u = c.codePointAt(0); return u > 0xffff ? [0xd800 + ((u - 0x10000) >> 10), 0xdc00 + ((u - 0x10000) & 1023)] : [u]; }).map(hex).join('')}>`;
async function achicar(b) { if (typeof CompressionStream === 'undefined') return null; return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()); }

/** hojas: [{ w, h, ops }]; ops: 'r' rectángulo, 'l' línea por puntos, 'p' figura llena por puntos, 'c' círculo, 't' texto, 'q' recorte (x, y, w, h) hasta el próximo 'Q'. */
export async function escribirPdf(hojas, L, { titulo = '', lengua = 'es' } = {}) {
  const enc = new TextEncoder(), partes = [], lugar = []; let largo = 0; const pon = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); largo += b.length; };
  const obj = (i, x) => { lugar[i] = largo; pon(`${i} 0 obj\n${x}\nendobj\n`); }, corriente = async (i, dic, b) => { const z = await achicar(b); lugar[i] = largo; pon(`${i} 0 obj\n<<${dic}/Length ${(z || b).length}${z ? '/Filter/FlateDecode' : ''}>>\nstream\n`); pon(z || b); pon('\nendstream\nendobj\n'); };
  const F = Object.keys(L), usados = Object.fromEntries(F.map((k) => [k, new Map()])), tintas = new Map(), nF = 4, nH = nF + F.length * 5;
  const dibujo = ({ h, ops }) => {
    let s = ''; const Y = (y) => num(h - y), tinta = (o) => { if (o == null || o >= 1) return ''; const k = num(o); if (!tintas.has(k)) tintas.set(k, `G${tintas.size}`); return `/${tintas.get(k)} gs `; };
    for (const o of ops) {
      if (o.k === 'q') { s += `q ${num(o.x)} ${Y(o.y + o.h)} ${num(o.w)} ${num(o.h)} re W n\n`; continue; } if (o.k === 'Q') { s += 'Q\n'; continue; }
      if (o.k === 't') {
        const an = medidor(L)(o.t, o.f, o.q), x = o.al === 'center' ? o.x - an / 2 : o.al === 'right' ? o.x - an : o.x;
        s += `q ${tinta(o.o)}${color(o.c)} rg BT 1 0 0 1 ${num(x)} ${Y(o.y)} Tm`; for (const r of tramosDe(L, o.f, o.t)) { for (const [g, c] of r.gs) usados[r.f].set(g, c); s += ` /${r.f} ${num(o.q)} Tf <${r.gs.map(([g]) => hex(g)).join('')}> Tj`; } s += ' ET Q\n'; continue;
      }
      s += `q ${tinta(o.o)}`;
      if (o.k === 'l') { s += `${color(o.c)} RG ${num(o.an || 1)} w 1 J 1 j ${o.raya ? `[${o.raya.join(' ')}] 0 d ` : ''}${o.ps.map(([x, y], i) => `${num(x)} ${Y(y)} ${i ? 'l' : 'm'}`).join(' ')} S`; } else if (o.k === 'p') s += `${color(o.c)} rg ${o.ps.map(([x, y], i) => `${num(x)} ${Y(y)} ${i ? 'l' : 'm'}`).join(' ')} h f`; else {
        const q = o.k === 'c' ? o.r : Math.min(o.rx || 0, o.w / 2, o.h / 2), x = o.k === 'c' ? o.x - o.r : o.x, y = o.k === 'c' ? o.y - o.r : o.y, w = o.k === 'c' ? o.r * 2 : o.w, a = o.k === 'c' ? o.r * 2 : o.h, k = q * 0.4477, P = (px, py) => `${num(px)} ${Y(py)}`;
        s += `${o.linea ? `${color(o.linea)} RG ${num(o.an || 1)} w ${o.raya ? `[${o.raya.join(' ')}] 0 d ` : ''}` : ''}${o.c ? `${color(o.c)} rg ` : ''}`;
        s += q ? `${P(x + q, y)} m ${P(x + w - q, y)} l ${P(x + w - k, y)} ${P(x + w, y + k)} ${P(x + w, y + q)} c ${P(x + w, y + a - q)} l ${P(x + w, y + a - k)} ${P(x + w - k, y + a)} ${P(x + w - q, y + a)} c ${P(x + q, y + a)} l ${P(x + k, y + a)} ${P(x, y + a - k)} ${P(x, y + a - q)} c ${P(x, y + q)} l ${P(x, y + k)} ${P(x + k, y)} ${P(x + q, y)} c h` : `${num(x)} ${Y(y + a)} ${num(w)} ${num(a)} re`; s += o.c && o.linea ? ' B' : o.linea ? ' S' : ' f';
      }
      s += ' Q\n';
    }
    return enc.encode(s);
  };
  pon('%PDF-1.7\n'); pon(new Uint8Array([37, 226, 227, 207, 211, 10])); const cuerpos = hojas.map(dibujo);
  obj(1, `<</Type/Catalog/Pages 2 0 R/Lang(${lengua})/ViewerPreferences<</DisplayDocTitle true>>>>`); obj(2, `<</Type/Pages/Count ${hojas.length}/Kids[${hojas.map((_, i) => `${nH + i * 2} 0 R`).join(' ')}]>>`); obj(3, `<</Title ${uni(titulo)}/Creator ${uni('Partitura')}>>`);
  for (const [i, k] of F.entries()) {
    const a = nF + i * 5, { bytes, em, caja, sube, baja, ancho } = L[k], m = (x) => Math.round((x * 1000) / em), us = [...usados[k]].sort((x, y) => x[0] - y[0]), nom = `PARTIT+${k}`;
    obj(a, `<</Type/Font/Subtype/Type0/BaseFont/${nom}/Encoding/Identity-H/DescendantFonts[${a + 1} 0 R]/ToUnicode ${a + 4} 0 R>>`);
    obj(a + 1, `<</Type/Font/Subtype/CIDFontType2/BaseFont/${nom}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ${a + 2} 0 R/CIDToGIDMap/Identity/DW 500/W[${us.map(([g]) => `${g}[${Math.round(ancho(g) * 1000)}]`).join('')}]>>`);
    obj(a + 2, `<</Type/FontDescriptor/FontName/${nom}/Flags 4/FontBBox[${caja.map(m).join(' ')}]/ItalicAngle 0/Ascent ${m(sube)}/Descent ${m(baja)}/CapHeight 700/StemV 80/FontFile2 ${a + 3} 0 R>>`);
    await corriente(a + 3, `/Length1 ${bytes.length}`, bytes);
    const mapa = us.map(([g, c]) => `<${hex(g)}> <${hex(c)}>`), grupos = []; for (let j = 0; j < mapa.length; j += 100) grupos.push(`${Math.min(100, mapa.length - j)} beginbfchar\n${mapa.slice(j, j + 100).join('\n')}\nendbfchar`);
    await corriente(a + 4, '', enc.encode(`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /P def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange\n${grupos.join('\n')}\nendcmap CMapName currentdict /CMap defineresource pop end end`));
  }
  const recursos = `<</Font<<${F.map((k, i) => `/${k} ${nF + i * 5} 0 R`).join('')}>>/ExtGState<<${[...tintas].map(([v, n]) => `/${n}<</ca ${v}/CA ${v}>>`).join('')}>>>>`;
  for (const [i, p] of hojas.entries()) { obj(nH + i * 2, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${num(p.w)} ${num(p.h)}]/Resources${recursos}/Contents ${nH + i * 2 + 1} 0 R>>`); await corriente(nH + i * 2 + 1, '', cuerpos[i]); }
  const x = largo, n = nH + hojas.length * 2; pon(`xref\n0 ${n}\n0000000000 65535 f \n${Array.from({ length: n - 1 }, (_, i) => `${String(lugar[i + 1]).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${n}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF\n`);
  const out = new Uint8Array(largo); let p = 0; for (const b of partes) { out.set(b, p); p += b.length; } return out;
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }, LETRA = { poema: '"Latin Modern Roman", Georgia, serif', texto: 'Outfit, "Latin Modern Roman", sans-serif', fuerte: 'Outfit, "Latin Modern Roman", sans-serif' };
/** La misma hoja, para verla en pantalla. */
export function enSvg({ w, h, ops }, medir, id = 'h') {
  let n = 0, s = '';
  for (const o of ops) {
    const p = `${o.o != null && o.o < 1 ? ` opacity="${num(o.o)}"` : ''}${o.raya ? ` stroke-dasharray="${o.raya.join(' ')}"` : ''}`;
    if (o.k === 'q') { n++; s += `<clipPath id="${id}-${n}"><rect x="${num(o.x)}" y="${num(o.y)}" width="${num(o.w)}" height="${num(o.h)}"/></clipPath><g clip-path="url(#${id}-${n})">`; } else if (o.k === 'Q') s += '</g>';
    else if (o.k === 't') { const an = medir(o.t, o.f, o.q), x = o.al === 'center' ? o.x - an / 2 : o.al === 'right' ? o.x - an : o.x; s += `<text x="${num(x)}" y="${num(o.y)}" fill="${o.c}"${p} style="font:${o.f === 'fuerte' ? 500 : 400} ${num(o.q)}px ${LETRA[o.f].replace(/"/g, "'")};font-kerning:none;fill:${o.c}">${String(o.t).replace(/[&<>"]/g, (c) => ESC[c])}</text>`; } else if (o.k === 'l') s += `<path d="${o.ps.map(([x, y], i) => `${i ? 'L' : 'M'}${num(x)} ${num(y)}`).join('')}" fill="none" stroke="${o.c}" stroke-width="${num(o.an || 1)}" stroke-linejoin="round" stroke-linecap="round"${p}/>`;
    else if (o.k === 'p') s += `<path d="${o.ps.map(([x, y], i) => `${i ? 'L' : 'M'}${num(x)} ${num(y)}`).join('')}Z" fill="${o.c}"${p}/>`;
    else if (o.k === 'c') s += `<circle cx="${num(o.x)}" cy="${num(o.y)}" r="${num(o.r)}" fill="${o.c || 'none'}"${o.linea ? ` stroke="${o.linea}" stroke-width="${num(o.an || 1)}"` : ''}${p}/>`; else s += `<rect x="${num(o.x)}" y="${num(o.y)}" width="${num(o.w)}" height="${num(o.h)}" rx="${num(o.rx || 0)}" fill="${o.c || 'none'}"${o.linea ? ` stroke="${o.linea}" stroke-width="${num(o.an || 1)}"` : ''}${p}/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${num(w)} ${num(h)}" width="${num(w)}" height="${num(h)}">${s}</svg>`;
}
