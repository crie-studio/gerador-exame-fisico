/* Gerador de Exame Físico — fluxo, navegação e eventos */

Object.assign(S, { scr: { t: 'start' }, hist: [], anim: null, outText: '', copied: null });
const fineMouse = () => window.matchMedia && matchMedia('(pointer: fine)').matches;

function loadPrefs() {
  try { const p = JSON.parse(localStorage.getItem('gef-prefs') || '{}'); if (p.style === 'abbr' || p.style === 'full') S.style = p.style; } catch (e) { /* ok */ }
}
function savePrefs() { try { localStorage.setItem('gef-prefs', JSON.stringify({ style: S.style })); } catch (e) { /* ok */ } }

/* ---------- ordem das perguntas ---------- */
function askable(id, g) {
  if (g.k === 'vitals') return true;
  if (SEC[id].vitals && g.id === 'o2') return false; /* escolhido dentro do bloco da SpO₂ */
  return vis(id, g);
}
const askList = id => SEC[id].g.map((g, i) => (askable(id, g) ? i : -1)).filter(i => i >= 0);
function nextPos(s, g) {
  for (let si = s; si < S.flow.length; si++) {
    const id = S.flow[si]; initSec(id);
    const gs = SEC[id].g;
    for (let gi = si === s ? g + 1 : 0; gi < gs.length; gi++) if (askable(id, gs[gi])) return { s: si, g: gi };
  }
  return null;
}
function markAsked(id, gid) { (S.asked[id] = S.asked[id] || {})[gid] = true; }
function markAll(id) { SEC[id].g.forEach(g => markAsked(id, g.id)); }
function cur() { const { s, g } = S.scr, id = S.flow[s]; return { s, gi: g, id, g: SEC[id].g[g], v: S.vals[id] }; }

/* ---------- navegação ---------- */
function render() {
  renderBar();
  const t = S.scr.t;
  const h = t === 'start' ? startView() : t === 'q' ? questionView() : t === 'les' ? lesionView() : endView();
  const anim = S.anim; S.anim = null;
  $('#app').innerHTML = `<div class="screen${anim ? ' enter ' + anim : ''}">${h}</div>`;
  if (anim) {
    window.scrollTo(0, 0);
    if (fineMouse()) { const f = $('#app input[data-vt], #app input[data-num]'); if (f) f.focus({ preventScroll: true }); }
  }
}
function goTo(scr) { S.hist.push(S.scr); S.scr = scr; S.anim = 'fwd'; render(); }
function back() {
  if (!S.hist.length) return;
  S.scr = S.hist.pop();
  if (S.scr.t !== 'les') S.ed = null;
  S.anim = 'back'; render();
}
function advanceFrom(s, g) {
  const n = nextPos(s, g);
  if (!n || (S.returnToEnd && n.s !== s)) return goEnd(); /* ajuste feito a partir da tela final: volta para ela */
  goTo({ t: 'q', s: n.s, g: n.g });
}
function answer(c) { markAsked(c.id, c.g.id); advanceFrom(c.s, c.gi); }
function goEnd() { S.ed = null; S.outText = fullText(); S.copied = null; goTo({ t: 'end' }); copyText(S.outText); }
function jump(i) {
  S.returnToEnd = S.scr.t === 'end' || (S.returnToEnd && S.scr.t !== 'start');
  S.ed = null;
  const id = S.flow[i]; initSec(id);
  goTo({ t: 'q', s: i, g: SEC[id].g.findIndex(g => askable(id, g)) });
}
function resetExam(mode) {
  S.mode = mode; S.flow = MODES.find(m => m.id === mode).s.slice();
  S.vals = {}; S.asked = {}; S.les = {}; S.ed = null; S.preset = null; S.returnToEnd = false;
  S.flow.forEach(initSec);
}
function applyPreset(pid) {
  const P = PRESETS.find(p => p.id === pid);
  resetExam(P.mode);
  P.s.forEach(id => { if (!S.flow.includes(id)) { const k = ORDER.indexOf(id); let i = S.flow.findIndex(x => ORDER.indexOf(x) > k); S.flow.splice(i < 0 ? S.flow.length : i, 0, id); } initSec(id); markAll(id); });
  Object.entries(P.v).forEach(([sid, gv]) => Object.entries(gv).forEach(([gid, val]) => { S.vals[sid][gid] = JSON.parse(JSON.stringify(val)); }));
  S.preset = P; S.hist = []; S.scr = { t: 'start' };
  goEnd();
}
function startExam(mode) { resetExam(mode); S.hist = []; S.scr = { t: 'start' }; goTo({ t: 'q', s: 0, g: SEC[S.flow[0]].g.findIndex(g => askable(S.flow[0], g)) }); }
function allNormal(mode) { resetExam(mode); S.flow.filter(id => id !== 'tr' && !SEC[id].vitals).forEach(markAll); S.hist = []; S.scr = { t: 'start' }; goEnd(); }
function newExam() { S.vals = {}; S.asked = {}; S.les = {}; S.ed = null; S.preset = null; S.returnToEnd = false; S.hist = []; S.scr = { t: 'start' }; S.anim = 'back'; render(); }
function sectionNormal(c) {
  const gs = SEC[c.id].g;
  for (let i = c.gi; i < gs.length; i++) {
    const g = gs[i];
    if (g.k !== 'vitals' && g.k !== 'map') S.vals[c.id][g.id] = defVal(g);
    markAsked(c.id, g.id);
  }
  advanceFrom(c.s, gs.length - 1);
}
function choose(id, g, oid) {
  const v = S.vals[id];
  if (!g.m) { v[g.id] = v[g.id] === oid ? null : oid; return; }
  let arr = v[g.id] || [];
  if (arr.includes(oid)) arr = arr.filter(x => x !== oid);
  else if (opt(g, oid).ex) arr = [oid];
  else arr = arr.filter(x => !opt(g, x).ex).concat(oid);
  v[g.id] = arr;
}

/* ---------- lesões ---------- */
function svgPoint(svg, e) {
  const m = svg && svg.getScreenCTM();
  if (!m) return { x: 80, y: 100 };
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const p = pt.matrixTransform(m.inverse());
  return { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 };
}
function startLesion(c, rid, x, y) {
  const r = REG[rid];
  let side = r.side;
  if (side === 'auto') { const dx = x - 80; side = Math.abs(dx) < 5 ? null : (r.v === 'a' ? (dx < 0 ? 'D' : 'E') : (dx < 0 ? 'E' : 'D')); }
  S.ed = { sec: c.id, idx: -1, reg: rid, x, y, side, sub: null, type: null, multi: false, size: '', at: {} };
  goTo({ t: 'les', k: lesSteps(S.ed)[0] });
}
function editLesion(c, i) { S.ed = Object.assign({ sec: c.id, idx: i }, JSON.parse(JSON.stringify(S.les[c.id][i]))); goTo({ t: 'les', k: 'type' }); }
function lesNext() {
  const st = lesSteps(S.ed), i = st.indexOf(S.scr.k);
  if (i >= 0 && i < st.length - 1) goTo({ t: 'les', k: st[i + 1] }); else commitLesion();
}
function leaveLesion() {
  while (S.hist.length && S.hist[S.hist.length - 1].t === 'les') S.hist.pop();
  S.scr = S.hist.pop() || { t: 'start' };
  S.ed = null; S.anim = 'back'; render();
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
function copyText(text) {
  if (!text) { toast('Nada para copiar ainda'); return; }
  const done = ok => {
    S.copied = ok;
    const b = $('#cbadge');
    if (b) { b.textContent = ok ? '✓ Copiado' : 'Copie manualmente'; b.className = 'badge ' + (ok ? 'ok' : 'warn'); }
    toast(ok ? 'Texto copiado para a área de transferência' : 'Não deu para copiar sozinho. O texto está selecionado: use Ctrl+C.');
  };
  const fallback = () => {
    const ta = $('#out'); let ok = false;
    if (ta) { ta.focus(); ta.select(); try { ok = document.execCommand('copy'); } catch (e) { ok = false; } }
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

/* ---------- eventos ---------- */
function act(a) {
  const c = S.scr.t === 'q' ? cur() : null;
  switch (a) {
    case 'back': return back();
    case 'finish': return goEnd();
    case 'cont': return S.scr.t === 'les' ? lesNext() : answer(c);
    case 'none': c.v[c.g.id] = []; return answer(c);
    case 'skipq':
      if (S.asked[c.id]) delete S.asked[c.id][c.g.id];
      if (!c.g.m && !c.g.k && !defVal(c.g)) c.v[c.g.id] = null;
      return advanceFrom(c.s, c.gi);
    case 'secnormal': return sectionNormal(c);
    case 'trinormal': case 'gcsnormal': c.v[c.g.id] = Object.assign({}, c.g.d); return answer(c);
    case 'mapdone': return answer(c);
    case 'copy': { const ta = $('#out'); return copyText(ta ? ta.value : S.outText); }
    case 'newexam': return newExam();
    case 'incl': unvisited().filter(id => !SEC[id].vitals).forEach(id => { resetSec(id); markAll(id); }); S.outText = fullText(); render(); return copyText(S.outText);
    case 'lszok': { const i = $('#ed-size'); S.ed.size = i ? i.value.trim() : ''; return lesNext(); }
    case 'lnone': S.ed.at[S.scr.k] = ATTR[S.scr.k] && ATTR[S.scr.k].m ? [] : null; return lesNext();
    case 'lsave': return commitLesion();
    case 'lcancel': return leaveLesion();
  }
}
function qClick(d, e, t) {
  const c = cur();
  if (vitalClick(d, e)) return;
  if (d.pick !== undefined) { c.v[c.g.id] = c.g.m ? [d.pick] : d.pick; return answer(c); }
  if (d.toggle) { choose(c.id, c.g, d.toggle); return render(); }
  if (d.tri) {
    const o = c.v[c.g.id], st = o[d.tri], nx = !st ? 'neg' : st === 'neg' ? 'pos' : null;
    if (nx) o[d.tri] = nx; else delete o[d.tri];
    return render();
  }
  if (d.gcs) { c.v[c.g.id][d.gcs] = d.o === 'T' ? 'T' : +d.o; return render(); }
  if (d.r) { const p = svgPoint(t.ownerSVGElement, e); return startLesion(c, d.r, p.x, p.y); }
  if (d.edit !== undefined) return editLesion(c, +d.edit);
  if (d.del !== undefined) { S.les[c.id].splice(+d.del, 1); toast('Lesão removida'); return render(); }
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
document.addEventListener('click', e => {
  const t = e.target.closest('button, [data-r], .mk');
  if (!t || t.disabled || !t.closest('#app, #bar')) return;
  const d = t.dataset;
  if (d.act) return act(d.act);
  if (d.mode) return startExam(d.mode);
  if (d.allnormal) return allNormal(d.allnormal);
  if (d.preset) return applyPreset(d.preset);
  if (d.sex || d.style) {
    if (d.sex) S.sex = d.sex; else { S.style = d.style; savePrefs(); }
    if (S.scr.t === 'end') { S.outText = fullText(); render(); return copyText(S.outText); }
    return render();
  }
  if (d.jump !== undefined) return jump(+d.jump);
  if (S.scr.t === 'q') return qClick(d, e, t);
  if (S.scr.t === 'les') return lesClick(d);
});
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'out') { S.outText = t.value; return; }
  if (S.scr.t !== 'q') return;
  const c = cur();
  if (d.vt) vitalSet(d.vt, t.value, 'input');
  else if (d.vr) vitalSet(d.vr, vFmt(d.vr, vNum(t.value)), 'range');
  else if (d.num) c.v[d.num] = t.value;
});
document.addEventListener('change', e => {
  const t = e.target;
  if (!t.dataset.rsel || !t.value || S.scr.t !== 'q') return;
  const el = $(`#app [data-r="${t.value}"]`);
  let x = 80, y = 100;
  if (el && el.getBBox) { const b = el.getBBox(); x = Math.round((b.x + b.width / 2) * 10) / 10; y = Math.round((b.y + b.height / 2) * 10) / 10; }
  startLesion(cur(), t.value, x, y);
});
const d0 = e => e.target.dataset || {};
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = e.target.tagName, typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  if (e.key === 'Enter') {
    if (tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'SELECT') return;
    const b = $(typing ? '#app [data-enter]:not([disabled])' : '#app [data-primary]:not([disabled])');
    if (b) { e.preventDefault(); b.click(); }
    return;
  }
  if (d0(e).vt && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault(); vitalStep(d0(e).vt, (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? bigMult(d0(e).vt) : 1)); return;
  }
  if (typing) return;
  if (e.key === 'Escape' || e.key === 'Backspace') { if (S.scr.t !== 'start') { e.preventDefault(); back(); } return; }
  const sel = /^[1-9]$/.test(e.key) ? `[data-hk="${e.key}"]` : ({ n: '[data-act="secnormal"]', f: '[data-act="finish"]', s: '[data-act="lsave"]' })[e.key.toLowerCase()];
  const b = sel && $('#app ' + sel + ', #bar ' + sel);
  if (b && !b.disabled) { e.preventDefault(); b.click(); }
});

loadPrefs();
render();
