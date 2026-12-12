/* Gerador de Exame Físico — navegação por seção e eventos */

Object.assign(S, { scr: { t: 'start' }, hist: [], anim: null, outText: '', copied: null, more: {}, preset: null, returnToEnd: false, menu: null, manual: false });
const fineMouse = () => window.matchMedia && matchMedia('(pointer: fine)').matches;

function loadPrefs() {
  try { const p = JSON.parse(localStorage.getItem('gef-prefs') || '{}'); if (p.style === 'abbr' || p.style === 'full') S.style = p.style; S.upper = p.upper === true; } catch (e) { /* ok */ }
}
function savePrefs() { try { localStorage.setItem('gef-prefs', JSON.stringify({ style: S.style, upper: !!S.upper })); } catch (e) { /* ok */ } }
function markAsked(id, gid) { (S.asked[id] = S.asked[id] || {})[gid] = true; }
function markAll(id) { SEC[id].g.forEach(g => markAsked(id, g.id)); }
const scrId = () => S.flow[S.scr.s];

/* ---------- telas ---------- */
function screenFor(i) {
  const id = S.flow[i]; initSec(id);
  if (SEC[id].vitals) return { t: 'vit', s: i };
  return { t: isEdited(id) ? 'sec' : 'gate', s: i }; /* seção já alterada abre direto nas alterações */
}
function render() {
  renderBar();
  const t = S.scr.t;
  const h = t === 'start' ? startView() : t === 'gate' ? gateView() : t === 'sec' ? secView() : t === 'vit' ? vitView()
    : t === 'les' ? lesionView() : endView();
  const anim = S.anim; S.anim = null;
  $('#app').innerHTML = `<div class="screen${anim ? ' enter ' + anim : ''}">${h}</div>`;
  if (t === 'end' && S.menu) placeMenu();
  if (anim) {
    window.scrollTo(0, 0);
    if (t === 'vit' && fineMouse()) { const f = $('#app input[data-vt]'); if (f) f.focus({ preventScroll: true }); }
  }
}
function goTo(scr) { S.hist.push(S.scr); S.scr = scr; S.anim = 'fwd'; render(); }
function back() {
  if (!S.hist.length) return;
  S.scr = S.hist.pop();
  if (S.scr.t !== 'les') S.ed = null;
  S.anim = 'back'; render();
}
function nextSection(s) {
  if (S.returnToEnd || s >= S.flow.length - 1) return goEnd(); /* ajuste feito a partir do texto final volta para ele */
  goTo(screenFor(s + 1));
}
function goEnd() { S.ed = null; S.menu = null; S.manual = false; S.outText = fullText(); S.copied = null; goTo({ t: 'end' }); copyText(S.outText); }
function jump(i) {
  S.returnToEnd = S.scr.t === 'end' || (S.returnToEnd && S.scr.t !== 'start');
  S.ed = null;
  goTo(screenFor(i));
}
function resetExam(mode) {
  S.mode = mode; S.flow = MODES.find(m => m.id === mode).s.slice();
  S.vals = {}; S.asked = {}; S.les = {}; S.ed = null; S.more = {}; S.preset = null; S.returnToEnd = false; S.menu = null; S.manual = false;
  S.flow.forEach(initSec);
}
function startExam(mode) { resetExam(mode); S.hist = []; S.scr = { t: 'start' }; goTo(screenFor(0)); }
function allNormal(mode) {
  resetExam(mode);
  S.flow.filter(id => id !== 'tr' && !SEC[id].vitals).forEach(markAll);
  S.hist = []; S.scr = { t: 'start' }; goEnd();
}
function applyPreset(pid) {
  const P = PRESETS.find(p => p.id === pid);
  resetExam(P.mode);
  P.s.forEach(id => {
    if (!S.flow.includes(id)) { const k = ORDER.indexOf(id); const i = S.flow.findIndex(x => ORDER.indexOf(x) > k); S.flow.splice(i < 0 ? S.flow.length : i, 0, id); }
    initSec(id); markAll(id);
  });
  Object.entries(P.v).forEach(([sid, gv]) => Object.entries(gv).forEach(([gid, val]) => { S.vals[sid][gid] = JSON.parse(JSON.stringify(val)); }));
  (P.les || []).forEach(l => {
    const r = REG[l.reg], side = l.side !== undefined ? l.side : (r.side === 'auto' ? null : r.side), c = regionCenter(r, side);
    S.les[l.sec].push({ reg: l.reg, x: c.x, y: c.y, side, sub: l.sub || null, type: l.type, multi: !!l.multi, size: l.size || '', at: JSON.parse(JSON.stringify(l.at || {})) });
  });
  S.preset = P; S.hist = []; S.scr = { t: 'start' };
  goEnd();
}
function newExam() {
  S.vals = {}; S.asked = {}; S.les = {}; S.ed = null; S.more = {}; S.preset = null; S.returnToEnd = false;
  S.hist = []; S.scr = { t: 'start' }; S.anim = 'back'; render();
}

/* ---------- respostas na tela de alterações ---------- */
function pick(id, g, oid) {
  const v = S.vals[id];
  if (g.m) {
    let arr = v[g.id] || [];
    if (arr.includes(oid)) arr = arr.filter(x => x !== oid);
    else if (opt(g, oid).ex) arr = [oid];
    else arr = arr.filter(x => !opt(g, x).ex).concat(oid);
    if (!arr.length && g.d && g.d.length) arr = g.d.slice(); /* tirou tudo: volta ao normal */
    v[g.id] = arr;
    return;
  }
  const d = defVal(g);
  v[g.id] = v[g.id] === oid ? (oid === d ? null : d) : oid; /* tocar de novo desfaz */
}
const findGroup = (id, gid) => SEC[id].g.find(g => g.id === gid);

/* ---------- lesões ---------- */
/* Centro da região no boneco, para o marcador das lesões que vêm prontas nos quadros. */
function regionCenter(r, side) {
  const sh = r.sh, known = { tor: [80, 97], dor: [80, 97], pel: [80, 200], sac: [80, 186] };
  let x, y;
  if (sh[0] === 'e') { x = sh[1]; y = sh[2]; }
  else if (sh[0] === 'r') { x = sh[1] + sh[3] / 2; y = sh[2] + sh[4] / 2; }
  else [x, y] = known[r.id.split('_')[1]] || [80, 100];
  if (r.side === 'auto' && side) x += ((r.v === 'a') === (side === 'D')) ? -10 : 10;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}
function svgPoint(svg, e) {
  const m = svg && svg.getScreenCTM();
  if (!m) return { x: 80, y: 100 };
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const p = pt.matrixTransform(m.inverse());
  return { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 };
}
function startLesion(id, rid, x, y) {
  const r = REG[rid];
  let side = r.side;
  if (side === 'auto') { const dx = x - 80; side = Math.abs(dx) < 5 ? null : (r.v === 'a' ? (dx < 0 ? 'D' : 'E') : (dx < 0 ? 'E' : 'D')); }
  S.ed = { sec: id, idx: -1, reg: rid, x, y, side, sub: null, type: null, multi: false, size: '', at: {} };
  goTo({ t: 'les', k: lesSteps(S.ed)[0] });
}
function editLesion(id, i) { S.ed = Object.assign({ sec: id, idx: i }, JSON.parse(JSON.stringify(S.les[id][i]))); goTo({ t: 'les', k: 'type' }); }
function lesNext() {
  const st = lesSteps(S.ed), i = st.indexOf(S.scr.k);
  if (i >= 0 && i < st.length - 1) goTo({ t: 'les', k: st[i + 1] }); else commitLesion();
}
function leaveLesion() {
  while (S.hist.length && S.hist[S.hist.length - 1].t === 'les') S.hist.pop();
  S.scr = S.hist.pop() || { t: 'start' };
  S.ed = null; S.anim = 'back'; render();
  if (S.scr.t === 'end') copyText(S.outText);
}
function commitLesion() {
  const ed = S.ed;
  if (!ed || !ed.type) return;
  const l = { reg: ed.reg, x: ed.x, y: ed.y, side: ed.side, sub: ed.sub, type: ed.type, multi: !!ed.multi, size: ed.size, at: ed.at };
  if (ed.idx >= 0) S.les[ed.sec][ed.idx] = l; else S.les[ed.sec].push(l);
  toast(ed.idx >= 0 ? 'Lesão atualizada' : `Lesão ${S.les[ed.sec].length} adicionada`);
  leaveLesion();
}

/* ---------- copiar e avisos ---------- */
function copyText(text, quiet) {
  if (!text) { toast('Nada para copiar ainda'); return; }
  const done = ok => {
    S.copied = ok;
    const b = $('#cbadge');
    if (b) { b.textContent = ok ? '✓ Copiado' : 'Copie manualmente'; b.className = 'badge ' + (ok ? 'ok' : 'warn'); }
    if (!quiet || !ok) toast(ok ? 'Texto copiado para a área de transferência' : 'Não deu para copiar sozinho. O texto está selecionado: use Ctrl+C.');
  };
  const fallback = () => {
    let ok = false;
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    done(ok);
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), fallback);
    else fallback();
  } catch (e) { fallback(); }
}
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------- ações ---------- */
function act(a) {
  const s = S.scr.s, id = scrId();
  switch (a) {
    case 'back': return back();
    case 'finish': return goEnd();
    case 'secok': resetSec(id); S.les[id] = []; markAll(id); return nextSection(s);
    case 'secalt': return goTo({ t: 'sec', s });
    case 'secskip': delete S.asked[id]; return nextSection(s);
    case 'secnext': markAll(id); return nextSection(s);
    case 'secreset': resetSec(id); S.les[id] = []; return render();
    case 'more': S.more[id] = !S.more[id]; return render();
    case 'cont':
      if (S.scr.t === 'les') return lesNext();
      if (S.scr.t === 'vit') { markAsked(id, 'v'); return nextSection(s); }
      return;
    case 'copy': { const ta = $('#out'); return copyText(ta ? ta.value : S.outText); }
    case 'newexam': return newExam();
    case 'manual': S.manual = !S.manual; S.menu = null; if (!S.manual) S.outText = fullText(); return render();
    case 'incl': unvisited().filter(x => !SEC[x].vitals).forEach(x => { resetSec(x); markAll(x); }); S.outText = fullText(); render(); return copyText(S.outText);
    case 'lszok': { const i = $('#ed-size'); S.ed.size = i ? i.value.trim() : ''; return lesNext(); }
    case 'lnone': S.ed.at[S.scr.k] = ATTR[S.scr.k] && ATTR[S.scr.k].m ? [] : null; return lesNext();
    case 'lsave': return commitLesion();
    case 'lcancel': return leaveLesion();
  }
}
function secClick(d, e, t) {
  const id = scrId(), v = S.vals[id];
  if (d.g && d.o !== undefined) { pick(id, findGroup(id, d.g), d.o); return render(); }
  if (d.tri) {
    const o = v[d.g2], st = o[d.tri], nx = !st ? 'neg' : st === 'neg' ? 'pos' : null;
    if (nx) o[d.tri] = nx; else delete o[d.tri];
    return render();
  }
  if (d.gcs) { v[d.g2][d.gcs] = d.o === 'T' ? 'T' : +d.o; return render(); }
  if (d.r) { const p = svgPoint(t.ownerSVGElement, e); return startLesion(id, d.r, p.x, p.y); }
  if (d.edit !== undefined) return editLesion(id, +d.edit);
  if (d.del !== undefined) { S.les[id].splice(+d.del, 1); toast('Lesão removida'); return render(); }
}
function lesClick(d) {
  const ed = S.ed, k = S.scr.k;
  if (d.lsub !== undefined) { ed.sub = d.lsub === '' ? null : REG[ed.reg].sub[+d.lsub]; return lesNext(); }
  if (d.lside) { ed.side = d.lside === 'M' ? null : d.lside; return render(); }
  if (d.ltype) { if (ed.type !== d.ltype) { ed.type = d.ltype; ed.at = {}; if (LT[d.ltype].nomulti) ed.multi = false; } return lesNext(); }
  if (d.lmulti !== undefined) { ed.multi = d.lmulti === '1'; return render(); }
  if (d.lsz !== undefined) { ed.size = d.lsz; return lesNext(); }
  if (d.lpick) { ed.at[k] = d.lpick; return lesNext(); }
  if (d.lat) { const arr = ed.at[k] || []; ed.at[k] = arr.includes(d.lat) ? arr.filter(x => x !== d.lat) : arr.concat(d.lat); return render(); }
}

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  if (S.scr.t === 'end' && endClick(e)) return;
  const t = e.target.closest('button, [data-r], .mk');
  if (!t || t.disabled || !t.closest('#app, #bar')) return;
  const d = t.dataset;
  if (S.scr.t === 'vit' && vitalClick(d, e)) return;
  if (d.act) return act(d.act);
  if (d.mode) return startExam(d.mode);
  if (d.allnormal) return allNormal(d.allnormal);
  if (d.preset) return applyPreset(d.preset);
  if (d.sex || d.style || d.upper) {
    if (d.sex) S.sex = d.sex;
    else if (d.style) { S.style = d.style; savePrefs(); }
    else { S.upper = d.upper === '1'; savePrefs(); }
    if (S.scr.t === 'end') { S.manual = false; S.menu = null; render(); return copyText(S.outText); }
    return render();
  }
  if (d.jump !== undefined) return jump(+d.jump);
  if (S.scr.t === 'sec') return secClick(d, e, t);
  if (S.scr.t === 'les') return lesClick(d);
});
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'out') { S.outText = t.value; return; }
  if (S.scr.t === 'vit') {
    if (d.vt) vitalSet(d.vt, t.value, 'input');
    else if (d.vr) vitalSet(d.vr, vFmt(d.vr, vNum(t.value)), 'range');
    return;
  }
  if (S.scr.t !== 'sec') return;
  const v = S.vals[scrId()];
  if (d.free) v.__free = t.value;
  else if (d.num) v[d.num] = t.value;
});
document.addEventListener('change', e => {
  const t = e.target;
  if (!t.dataset.rsel || !t.value || S.scr.t !== 'sec') return;
  const el = $(`#app [data-r="${t.value}"]`);
  let x = 80, y = 100;
  if (el && el.getBBox) { const b = el.getBBox(); x = Math.round((b.x + b.width / 2) * 10) / 10; y = Math.round((b.y + b.height / 2) * 10) / 10; }
  startLesion(scrId(), t.value, x, y);
});
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = e.target.tagName, typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT', td = e.target.dataset || {};
  if (S.scr.t === 'end') {
    if (e.key === 'Escape' && S.menu) { e.preventDefault(); S.menu = null; render(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && td.tok) { e.preventDefault(); e.target.click(); return; }
    if (S.menu && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      const items = [...document.querySelectorAll('#menu .mn-body button, #menu .mn-foot button')];
      const n = items[(items.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
      if (n) { e.preventDefault(); n.focus(); }
      return;
    }
  }
  if (e.key === 'Enter') {
    if (tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'SELECT') return;
    const b = $(typing ? '#app [data-enter]:not([disabled])' : '#app [data-primary]:not([disabled])');
    if (b) { e.preventDefault(); b.click(); }
    return;
  }
  if (td.vt && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault(); vitalStep(td.vt, (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? bigMult(td.vt) : 1)); return;
  }
  if (typing) return;
  if (e.key === 'Escape' || e.key === 'Backspace') { if (S.scr.t !== 'start') { e.preventDefault(); back(); } return; }
  const sel = /^[1-9]$/.test(e.key) ? `[data-hk="${e.key}"]` : ({ n: '[data-act="secok"]', f: '[data-act="finish"]', s: '[data-act="lsave"]' })[e.key.toLowerCase()];
  const b = sel && $('#app ' + sel + ', #bar ' + sel);
  if (b && !b.disabled) { e.preventDefault(); b.click(); }
});

loadPrefs();
render();
