/* Gerador de Exame Físico — boneco de lesões, eventos e início */

const regLabel = r => cap(placeText(r, r.t, r.side === 'auto' ? null : r.side));
const subLabel = s => cap(s.replace(/ ?\{[fm]\}/g, '').replace(/^região /, ''));
const edRow = (l, b, cls) => `<div class="ed-row ${cls || ''}"><div class="grp-l">${l}</div><div class="chips">${b}</div></div>`;

function shapeSVG(r, sel, has) {
  const a = `class="rg${sel ? ' sel' : ''}${has ? ' has' : ''}" data-r="${r.id}"`;
  const title = `<title>${esc(regLabel(r))}</title>`;
  const sh = r.sh;
  if (sh[0] === 'e') return `<ellipse ${a} cx="${sh[1]}" cy="${sh[2]}" rx="${sh[3]}" ry="${sh[4]}">${title}</ellipse>`;
  if (sh[0] === 'r') return `<rect ${a} x="${sh[1]}" y="${sh[2]}" width="${sh[3]}" height="${sh[4]}" rx="${sh[5] || 0}">${title}</rect>`;
  return `<path ${a} d="${sh[1]}">${title}</path>`;
}

function mapHTML(id) {
  const les = S.les[id];
  const ed = S.ed && S.ed.sec === id ? S.ed : null;
  const fig = vw => {
    const shapes = REGIONS.filter(r => r.v === vw).map(r => shapeSVG(r, ed && ed.reg === r.id, les.some(l => l.reg === r.id))).join('');
    const marks = les.map((l, i) => ({ l, i })).filter(o => REG[o.l.reg].v === vw).map(({ l, i }) =>
      `<g class="mk${ed && ed.idx === i ? ' sel' : ''}" data-edit="${i}"><circle cx="${l.x}" cy="${l.y}" r="6.5"></circle><text x="${l.x}" y="${l.y + 2.6}">${i + 1}</text></g>`).join('');
    const pin = ed && ed.idx < 0 && REG[ed.reg].v === vw ? `<circle class="pin" cx="${ed.x}" cy="${ed.y}" r="4.5"></circle>` : '';
    const [lt, rt] = vw === 'a' ? ['D', 'E'] : ['E', 'D'];
    return `<figure class="fig"><figcaption>${vw === 'a' ? 'Anterior' : 'Posterior'}</figcaption>
      <svg class="body" viewBox="0 0 160 392" data-v="${vw}" role="group" aria-label="Boneco, vista ${vw === 'a' ? 'anterior' : 'posterior'}">
      <text class="side" x="6" y="14">${lt}</text><text class="side" x="154" y="14" text-anchor="end">${rt}</text>${shapes}${marks}${pin}</svg></figure>`;
  };
  return `<div class="map"><div class="figs">${fig('a')}${fig('p')}</div><div class="ed">${ed ? editorHTML(id, ed) : idleHTML(id)}</div></div>`;
}

function regionSelect(id) {
  const groups = ['a', 'p'].map(vw => `<optgroup label="${vw === 'a' ? 'Vista anterior' : 'Vista posterior'}">${REGIONS.filter(r => r.v === vw)
    .map(r => `<option value="${r.id}">${esc(regLabel(r))}</option>`).join('')}</optgroup>`).join('');
  return `<label class="sel-l" for="rsel-${id}">Ou escolha a região na lista</label><select id="rsel-${id}" data-rsel="${id}"><option value="">Selecionar região…</option>${groups}</select>`;
}
function lesListHTML(id) {
  const les = S.les[id];
  if (!les.length) return '<p class="les-empty">Nenhuma lesão registrada. Sem lesões, siga com <b>Normal</b>.</p>';
  return `<ol class="les-list">${les.map((l, i) => `<li><span class="les-n">${i + 1}</span><button class="les-txt" data-edit="${i}" title="Editar lesão">${esc(lesText(l))}</button><button class="x" data-del="${i}" aria-label="Remover lesão ${i + 1}">×</button></li>`).join('')}</ol>`;
}
function idleHTML(id) {
  return `<div class="ed-idle"><p class="ed-hint"><b>Clique no boneco</b> sobre a região da lesão. O lado é definido pelo ponto clicado e pode ser ajustado depois.</p>${regionSelect(id)}</div>${lesListHTML(id)}`;
}
function editorHTML(id, ed) {
  const r = REG[ed.reg], T = ed.type ? LT[ed.type] : null;
  let h = `<div class="ed-card"><div class="ed-head"><div><p class="eyebrow">${ed.idx >= 0 ? 'Editando lesão ' + (ed.idx + 1) : 'Nova lesão'}</p><p class="ed-place">${esc(cap(placeText(r, ed.sub, ed.side)))}</p></div><button class="x" data-ed="close" aria-label="Fechar editor">×</button></div>`;
  if (r.side === 'auto') {
    h += edRow('Lado', [['D', 'Direita'], ['M', 'Linha média'], ['E', 'Esquerda']].map(([s, l]) =>
      `<button class="chip${(ed.side || 'M') === s ? ' on' : ''}" data-side="${s}" data-k="side:${s}">${l}</button>`).join(''));
  }
  if (r.sub.length) {
    h += edRow('Sub-região', r.sub.map((s, i) =>
      `<button class="chip${ed.sub === s ? ' on' : ''}" data-sub="${i}" data-k="sub:${i}">${esc(subLabel(s))}</button>`).join(''));
  }
  h += edRow('Tipo de lesão', LESION_TYPES.map(t =>
    `<button class="chip type${ed.type === t.id ? ' on' : ''}" data-type="${t.id}" data-k="type:${t.id}">${esc(t.l)}</button>`).join(''), 'types');
  if (T) {
    if (!T.nomulti) {
      h += edRow('Quantidade', `<button class="chip${!ed.multi ? ' on' : ''}" data-multi="0" data-k="multi:0">Única</button><button class="chip${ed.multi ? ' on' : ''}" data-multi="1" data-k="multi:1">Múltiplas</button>`);
    }
    if (!T.nosize) {
      h += edRow(ed.multi ? 'Tamanho máximo' : (T.diam ? 'Diâmetro' : 'Tamanho'),
        `<span class="vi size"><input id="ed-size" data-size="1" type="text" inputmode="decimal" autocomplete="off" placeholder="3 ou 4x2" value="${esc(ed.size)}"><em>cm</em></span>` +
        SIZE_CHIPS.map(s => `<button class="chip sm${ed.size === s ? ' on' : ''}" data-sz="${s}" data-k="sz:${s}">${s}</button>`).join(''));
    }
    T.at.filter(k => attrOn(k, r)).forEach(k => {
      const A = ATTR[k], v = ed.at[k];
      h += edRow(A.l + (A.m ? ' <span class="hint">vários</span>' : ''), A.o.map(o => {
        const on = Array.isArray(v) ? v.includes(o.id) : v === o.id;
        return `<button class="chip${on ? ' on' : ''}" data-at="${k}" data-o="${o.id}" data-k="at:${k}:${o.id}">${esc(o.l)}</button>`;
      }).join(''));
    });
    h += `<p class="ed-out" aria-live="polite">${esc(lesText(ed))}</p>`;
  } else {
    h += '<p class="ed-hint">Escolha o tipo de lesão para ver as características.</p>';
  }
  h += `<div class="ed-actions">${ed.idx >= 0 ? `<button class="btn ghost danger" data-del="${ed.idx}">Excluir</button>` : ''}<span class="grow"></span>
    <button class="btn ghost" data-ed="close">Cancelar</button>
    <button class="btn primary" data-ed="save" ${T ? '' : 'disabled'}>${ed.idx >= 0 ? 'Salvar lesão' : 'Adicionar lesão'} <kbd>Enter</kbd></button></div></div>`;
  return h + lesListHTML(id);
}

/* ---------- ações do boneco ---------- */
function svgPoint(svg, e) {
  const m = svg.getScreenCTM();
  if (!m) return { x: 80, y: 100 };
  const pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY;
  const p = pt.matrixTransform(m.inverse());
  return { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 };
}
function openEditor(id, rid, x, y) {
  const r = REG[rid];
  let side = r.side;
  if (side === 'auto') {
    const dx = x - 80;
    side = Math.abs(dx) < 5 ? null : (r.v === 'a' ? (dx < 0 ? 'D' : 'E') : (dx < 0 ? 'E' : 'D'));
  }
  if (S.ed && S.ed.sec === id) Object.assign(S.ed, { reg: rid, x, y, side, sub: null });
  else S.ed = { sec: id, idx: -1, reg: rid, x, y, side, sub: null, type: null, multi: false, size: '', at: {} };
  update();
}
function editLesion(id, i) {
  S.ed = Object.assign({ sec: id, idx: i }, JSON.parse(JSON.stringify(S.les[id][i])));
  update();
}
function commitLesion() {
  const ed = S.ed;
  if (!ed || !ed.type) return;
  const l = { reg: ed.reg, x: ed.x, y: ed.y, side: ed.side, sub: ed.sub, type: ed.type, multi: !!ed.multi, size: ed.size, at: ed.at };
  if (ed.idx >= 0) S.les[ed.sec][ed.idx] = l; else S.les[ed.sec].push(l);
  toast(ed.idx >= 0 ? 'Lesão atualizada' : 'Lesão adicionada');
  S.ed = null; update();
}

/* ---------- eventos ---------- */
$('#panel').addEventListener('click', e => {
  const t = e.target.closest('button, [data-r], .mk');
  if (!t || t.disabled) return;
  const d = t.dataset, id = curId(), v = S.vals[id];
  if (d.act) { ({ prev: () => go(S.cur - 1), next, normal, skip })[d.act](); return; }
  if (d.tri) {
    const st = v[d.tri][d.o], nx = !st ? 'neg' : st === 'neg' ? 'pos' : null;
    if (nx) v[d.tri][d.o] = nx; else delete v[d.tri][d.o];
    return update();
  }
  if (d.gcs) { v[d.gcs][d.c] = d.o === 'T' ? 'T' : +d.o; return update(); }
  if (d.g) { choose(id, grp(id, d.g), d.o); return update(); }
  if (d.r) { const p = svgPoint(t.ownerSVGElement, e); return openEditor(id, d.r, p.x, p.y); }
  if (d.edit !== undefined) return editLesion(id, +d.edit);
  if (d.del !== undefined) { S.les[id].splice(+d.del, 1); S.ed = null; toast('Lesão removida'); return update(); }
  if (d.ed === 'close') { S.ed = null; return update(); }
  if (d.ed === 'save') return commitLesion();
  if (!S.ed) return;
  if (d.side) S.ed.side = d.side === 'M' ? null : d.side;
  else if (d.sub !== undefined) { const s = REG[S.ed.reg].sub[+d.sub]; S.ed.sub = S.ed.sub === s ? null : s; }
  else if (d.type) { if (S.ed.type !== d.type) { S.ed.type = d.type; S.ed.at = {}; if (LT[d.type].nomulti) S.ed.multi = false; } }
  else if (d.multi !== undefined) S.ed.multi = d.multi === '1';
  else if (d.sz) S.ed.size = S.ed.size === d.sz ? '' : d.sz;
  else if (d.at) {
    const A = ATTR[d.at], cur = S.ed.at[d.at];
    if (A.m) { const arr = cur || []; S.ed.at[d.at] = arr.includes(d.o) ? arr.filter(x => x !== d.o) : arr.concat(d.o); }
    else S.ed.at[d.at] = cur === d.o ? null : d.o;
  } else return;
  update();
});

$('#panel').addEventListener('input', e => {
  const t = e.target, d = t.dataset, v = S.vals[curId()];
  if (d.free !== undefined) v.__free = t.value;
  else if (d.vt) { v.v = v.v || {}; v.v[d.vt] = t.value; const c = $('#calc'); if (c) c.innerHTML = calcHTML(v.v); }
  else if (d.num) v[d.num] = t.value;
  else if (d.size && S.ed) { S.ed.size = t.value; const o = $('.ed-out'); if (o) o.textContent = lesText(S.ed); }
  renderPreview(); renderSteps();
});

$('#panel').addEventListener('change', e => {
  const t = e.target;
  if (!t.dataset.rsel || !t.value) return;
  const el = $('#panel').querySelector(`[data-r="${t.value}"]`);
  let x = 80, y = 100;
  if (el && el.getBBox) { const b = el.getBBox(); x = Math.round((b.x + b.width / 2) * 10) / 10; y = Math.round((b.y + b.height / 2) * 10) / 10; }
  openEditor(curId(), t.value, x, y);
});

$('#steps').addEventListener('click', e => {
  const b = e.target.closest('[data-go], [data-add], summary');
  if (!b) return;
  if (b.tagName === 'SUMMARY') { S.moreOpen = !b.parentElement.open; return; }
  if (b.dataset.go) go(+b.dataset.go); else addSection(b.dataset.add);
});
$('#pv').addEventListener('click', e => { const l = e.target.closest('[data-go]'); if (l) go(+l.dataset.go); });

document.querySelector('.top').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.mode) setMode(d.mode);
  else if (d.sex) { S.sex = d.sex; renderAll(); }
  else if (d.style) { S.style = d.style; savePrefs(); renderAll(); }
  else if (b.id === 'new') newExam();
});
$('#finish').addEventListener('click', () => finalize(false));
$('#fillnormal').addEventListener('click', () => finalize(true));
$('#m-copy').addEventListener('click', () => copyText($('#final').value));
$('#m-fill').addEventListener('click', () => finalize(true));
$('#m-new').addEventListener('click', newExam);
$('#m-close').addEventListener('click', closeModal);
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

document.addEventListener('keydown', e => {
  if (!$('#modal').hidden) { if (e.key === 'Escape') closeModal(); return; }
  const tag = e.target.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); finalize(false); return; }
  if (e.key === 'Enter' && !e.shiftKey && !e.altKey) {
    if (tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'SUMMARY') return;
    if (tag === 'BUTTON' && !e.target.classList.contains('chip') && !e.target.classList.contains('cell')) return;
    e.preventDefault();
    if (S.ed && S.ed.type) commitLesion(); else if (!S.ed) next();
    return;
  }
  if (e.key === 'Escape' && S.ed) { S.ed = null; update(); return; }
  if (typing || e.altKey || e.ctrlKey || e.metaKey || S.ed) return;
  const k = e.key.toLowerCase();
  if (k === 'n') { e.preventDefault(); normal(); }
  else if (k === 's') { e.preventDefault(); skip(); }
  else if (e.key === 'ArrowRight') go(S.cur + 1);
  else if (e.key === 'ArrowLeft') go(S.cur - 1);
});

loadPrefs();
setMode(S.mode);
