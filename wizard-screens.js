/* Gerador de Exame Físico — boneco, lesão passo a passo e tela final */

function shapeSVG(r, sel, has) {
  const a = `class="rg${sel ? ' sel' : ''}${has ? ' has' : ''}" data-r="${r.id}"`;
  const title = `<title>${esc(regLabel(r))}</title>`, sh = r.sh;
  if (sh[0] === 'e') return `<ellipse ${a} cx="${sh[1]}" cy="${sh[2]}" rx="${sh[3]}" ry="${sh[4]}">${title}</ellipse>`;
  if (sh[0] === 'r') return `<rect ${a} x="${sh[1]}" y="${sh[2]}" width="${sh[3]}" height="${sh[4]}" rx="${sh[5] || 0}">${title}</rect>`;
  return `<path ${a} d="${sh[1]}">${title}</path>`;
}
function fig(vw, id) {
  const les = S.les[id];
  const shapes = REGIONS.filter(r => r.v === vw).map(r => shapeSVG(r, false, les.some(l => l.reg === r.id))).join('');
  const marks = les.map((l, i) => ({ l, i })).filter(o => REG[o.l.reg].v === vw).map(({ l, i }) =>
    `<g class="mk sev-${sevLesion(l)}" data-edit="${i}"><circle cx="${l.x}" cy="${l.y}" r="7"></circle><text x="${l.x}" y="${l.y + 2.8}">${i + 1}</text></g>`).join('');
  const [lt, rt] = vw === 'a' ? ['D', 'E'] : ['E', 'D'];
  return `<figure class="fig"><figcaption>${vw === 'a' ? 'Frente' : 'Costas'}</figcaption>
    <svg class="body" viewBox="0 0 160 392" role="group" aria-label="Boneco, vista ${vw === 'a' ? 'anterior' : 'posterior'}">
    <text class="side" x="6" y="15">${lt}</text><text class="side" x="154" y="15" text-anchor="end">${rt}</text>${shapes}${marks}</svg></figure>`;
}
function regionSelect(id) {
  return `<label class="sel-l" for="rsel-${id}">Ou escolha a região na lista</label><select id="rsel-${id}" data-rsel="1"><option value="">Selecionar região…</option>${
    ['a', 'p'].map(vw => `<optgroup label="${vw === 'a' ? 'Frente' : 'Costas'}">${REGIONS.filter(r => r.v === vw)
      .map(r => `<option value="${r.id}">${esc(regLabel(r))}</option>`).join('')}</optgroup>`).join('')}</select>`;
}
/* ---------- lesão, uma etapa por tela ---------- */
function lesSteps(ed) {
  const r = REG[ed.reg], T = ed.type ? LT[ed.type] : null, s = [];
  if (r.side === 'auto' || r.sub.length) s.push('where');
  s.push('type');
  if (T) { if (!T.nosize) s.push('size'); T.at.filter(k => attrOn(k, r)).forEach(k => s.push(k)); }
  return s;
}
function lesionView() {
  const ed = S.ed, k = S.scr.k, r = REG[ed.reg], T = ed.type ? LT[ed.type] : null;
  const steps = lesSteps(ed), n = steps.indexOf(k) + 1;
  const titles = { where: 'Onde exatamente?', type: 'Qual o tipo de lesão?', size: ed.multi ? 'Tamanho da maior' : T && T.diam ? 'Diâmetro' : 'Tamanho' };
  let extra = `<p class="qc-prev">${esc(T ? lesText(ed) : cap(placeText(r, ed.sub, ed.side)))}</p>`;
  if (k === 'where' && r.side === 'auto') extra += `<div class="qc-ctl"><span>Lado</span>${segCtl('lside', [['D', 'Direito'], ['M', 'Linha média'], ['E', 'Esquerdo']], ed.side || 'M', 'Lado')}</div>`;
  if (k === 'size' && !T.nomulti) extra += `<div class="qc-ctl"><span>Quantidade</span>${segCtl('lmulti', [['0', 'Única'], ['1', 'Múltiplas']], ed.multi ? '1' : '0', 'Quantidade')}</div>`;
  const num = ed.idx >= 0 ? ed.idx + 1 : S.les[ed.sec].length + 1;
  const card = qcard(String(num), ed.idx >= 0 ? `Editando lesão ${num}` : `Lesão ${num}`, titles[k] || ATTR[k].l, `Etapa ${n} de ${steps.length}`, extra);
  let body = '';
  if (k === 'where') {
    body = primaryTile('data-lsub=""', 'Região toda', cap(placeText(r, null, ed.side)), '') +
      optTiles(r.sub.map((s, i) => ({ attrs: `data-lsub="${i}"`, label: subLabel(s), on: ed.sub === s })));
  } else if (k === 'type') {
    body = optTiles(LESION_TYPES.map(t => ({ attrs: `data-ltype="${t.id}"`, label: t.l, on: ed.type === t.id, sev: sevLesType(t.id) })));
  } else if (k === 'size') {
    const custom = st => `<div class="tile vtile size-in" style="${st}"><span class="vt-l">Outro tamanho</span><span class="vt-in"><input id="ed-size" data-lsize="1" type="text" inputmode="decimal" autocomplete="off" placeholder="4x2" value="${esc(SIZE_TILES.includes(ed.size) ? '' : ed.size)}"><em>cm</em><button class="ok" data-act="lszok" data-enter>OK</button></span></div>`;
    body = primaryTile('data-lsz=""', 'Opcional', 'Não medir', 'O tamanho fica fora do texto') +
      optTiles(SIZE_TILES.map(s => ({ attrs: `data-lsz="${s}"`, label: s + ' cm', on: ed.size === s })).concat([{ html: custom }]));
  } else {
    const A = ATTR[k], v = ed.at[k];
    if (A.m) {
      const arr = v || [];
      body = primaryTile('data-act="lnone"', 'Opcional', 'Nenhum', 'Nada entra no texto', !arr.length) +
        optTiles(A.o.map(o => ({ attrs: `data-lat="${o.id}"`, label: o.l, on: arr.includes(o.id), cls: 'multi', sev: sevAttr(k, o.id) }))) +
        contTile(arr.length ? 'Continuar' : 'Marque um ou mais itens', arr.length > 0, arr.length > 0);
    } else {
      body = primaryTile('data-act="lnone"', 'Opcional', 'Pular', 'Não descrever') +
        optTiles(A.o.map(o => ({ attrs: `data-lpick="${o.id}"`, label: o.l, on: v === o.id, sev: sevAttr(k, o.id) })));
    }
  }
  const acc = accel([T ? ['lsave', 'Salvar lesão', 'S'] : null, ['lcancel', 'Cancelar lesão']]);
  return `<div class="bento">${card}${body}</div>${acc}`;
}
