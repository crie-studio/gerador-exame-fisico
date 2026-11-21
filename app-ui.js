/* Gerador de Exame Físico — interface e eventos */

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const curId = () => S.flow[S.cur];
const fineMouse = () => window.matchMedia && matchMedia('(pointer: fine)').matches;
const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- preferências ---------- */
function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem('gef-prefs') || '{}');
    if (p.style === 'abbr' || p.style === 'full') S.style = p.style;
    if (MODES.some(m => m.id === p.mode)) S.mode = p.mode;
  } catch (e) { /* sem armazenamento */ }
}
function savePrefs() {
  try { localStorage.setItem('gef-prefs', JSON.stringify({ style: S.style, mode: S.mode })); } catch (e) { /* ok */ }
}

/* ---------- navegação ---------- */
function setMode(id) {
  S.mode = id;
  S.flow = MODES.find(m => m.id === id).s.slice();
  S.cur = 0; S.ed = null;
  S.flow.forEach(initSec);
  savePrefs(); renderAll();
}
function newExam() {
  S.vals = {}; S.status = {}; S.les = {}; S.ed = null;
  closeModal(); setMode(S.mode); toast('Novo exame iniciado');
}
function go(i) {
  if (i < 0 || i >= S.flow.length) return;
  S.cur = i; S.ed = null; initSec(curId());
  renderAll(); scrollPanel();
  if (SEC[curId()].vitals && fineMouse()) { const f = $('#vt-pas'); if (f) f.focus({ preventScroll: true }); }
}
function advance() { if (S.cur >= S.flow.length - 1) finalize(false); else go(S.cur + 1); }
function next() { S.status[curId()] = 'done'; S.ed = null; advance(); }
function normal() { resetSec(curId()); next(); }
function skip() { S.status[curId()] = 'skip'; S.ed = null; advance(); }
function addSection(id) {
  const k = ORDER.indexOf(id);
  let pos = S.flow.findIndex(s => ORDER.indexOf(s) > k);
  if (pos < 0) pos = S.flow.length;
  S.flow.splice(pos, 0, id); S.moreOpen = false;
  initSec(id); go(pos);
}
function choose(sid, g, oid) {
  const v = S.vals[sid];
  if (g.m) {
    let arr = v[g.id] || [];
    const o = opt(g, oid);
    if (arr.includes(oid)) arr = arr.filter(x => x !== oid);
    else if (o.ex) arr = [oid];
    else arr = arr.filter(x => !opt(g, x).ex).concat(oid);
    v[g.id] = arr;
  } else v[g.id] = v[g.id] === oid ? null : oid;
}

/* ---------- finalizar e copiar ---------- */
function finalize(fillNormal) {
  if (fillNormal) pendingIds().forEach(p => { initSec(p); S.status[p] = 'done'; });
  else if (S.status[curId()] !== 'skip') S.status[curId()] = 'done';
  S.ed = null;
  const text = fullText();
  renderAll();
  openModal(text);
  copyText(text);
}
function copyText(text) {
  const badge = $('#m-status');
  const done = ok => {
    badge.textContent = ok ? 'Copiado' : 'Copie manualmente';
    badge.className = 'badge ' + (ok ? 'ok' : 'warn');
    toast(ok ? 'Texto copiado para a área de transferência' : 'Não foi possível copiar sozinho. O texto está selecionado: use Ctrl+C.');
  };
  if (!text) { badge.textContent = 'Vazio'; badge.className = 'badge warn'; toast('Nenhuma seção confirmada ainda'); return; }
  const fallback = () => {
    const ta = $('#final'); ta.focus(); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    done(ok);
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), fallback);
    else fallback();
  } catch (e) { fallback(); }
}
function openModal(text) {
  $('#final').value = text;
  const pend = pendingIds();
  $('#m-note').textContent = pend.length
    ? `Ficaram de fora ${pend.length === 1 ? 'a seção pendente' : 'as ' + pend.length + ' seções pendentes'}: ${pend.map(p => SEC[p].t).join(', ')}.`
    : 'Você pode ajustar o texto aqui antes de copiar de novo.';
  $('#m-fill').hidden = !pend.length;
  $('#modal').hidden = false;
}
function closeModal() { $('#modal').hidden = true; }

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2800);
}
function scrollPanel() {
  const p = $('#panel'), r = p.getBoundingClientRect();
  if (r.top < 0) p.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
}

/* ---------- render ---------- */
function renderAll() { renderTop(); renderSteps(); renderPanel(); renderPreview(); }
function update() {
  const a = document.activeElement;
  const fk = a && a.dataset ? a.dataset.k : null;
  renderSteps(); renderPanel(); renderPreview();
  if (fk) { const el = $('#panel').querySelector(`[data-k="${fk}"]`); if (el) el.focus({ preventScroll: true }); }
}
function seg(items, key, cur) {
  return items.map(([id, l]) => `<button class="seg-b" data-${key}="${id}" aria-pressed="${id === cur}">${l}</button>`).join('');
}
function renderTop() {
  $('#modes').innerHTML = seg(MODES.map(m => [m.id, m.l]), 'mode', S.mode);
  $('#sex').innerHTML = seg([['m', 'Masc.'], ['f', 'Fem.']], 'sex', S.sex);
  $('#style').innerHTML = seg([['abbr', 'Abreviado'], ['full', 'Por extenso']], 'style', S.style);
}
function renderSteps() {
  const items = S.flow.map((id, i) => {
    const st = S.status[id], ed = st === 'done' && isEdited(id);
    const cls = ['step', i === S.cur ? 'cur' : '', st === 'skip' ? 'skip' : '', st === 'done' ? (ed ? 'edited' : 'ok') : ''].join(' ');
    const lbl = st === 'skip' ? 'pulado' : st === 'done' ? (SEC[id].vitals ? 'feito' : ed ? 'editado' : 'padrão') : '';
    return `<button class="${cls}" data-go="${i}" ${i === S.cur ? 'aria-current="step"' : ''}><span class="n">${i + 1}</span><span class="nm">${esc(SEC[id].t)}</span>${lbl ? `<span class="st">${lbl}</span>` : ''}</button>`;
  }).join('');
  const rest = ORDER.filter(id => !S.flow.includes(id));
  $('#steps').innerHTML = `<div class="steps-list">${items}</div>` + (rest.length
    ? `<details class="more"${S.moreOpen ? ' open' : ''}><summary>Adicionar seção</summary><div class="more-list">${rest.map(id => `<button class="mini" data-add="${id}">+ ${esc(SEC[id].t)}</button>`).join('')}</div></details>` : '');
}
function renderPreview() {
  const id = curId();
  const lines = S.flow.map((sid, i) => {
    const st = S.status[sid];
    if (st === 'skip' || (st !== 'done' && sid !== id)) return '';
    const t = secText(sid);
    return t ? `<div class="pv-line${sid === id ? ' cur' : ''}" data-go="${i}">${esc(t)}</div>` : '';
  }).join('');
  $('#pv').innerHTML = lines || '<p class="pv-empty">O texto aparece aqui conforme você avança.</p>';
  const done = S.flow.filter(s => S.status[s] === 'done').length;
  $('#pv-meta').textContent = `${done} de ${S.flow.length} seções confirmadas`;
}

function renderPanel() {
  const id = curId(), sec = SEC[id];
  initSec(id);
  const v = S.vals[id], last = S.cur === S.flow.length - 1;
  let h = `<div class="sec-head"><p class="eyebrow">Seção ${S.cur + 1} de ${S.flow.length}</p><h2>${esc(sec.t)}</h2>`;
  if (sec.vitals) h += '<p class="note">Nada é preenchido automaticamente aqui. Campos em branco ficam fora do texto.</p>';
  h += '</div><div class="groups">' + sec.g.filter(g => vis(id, g)).map(g => groupHTML(id, g)).join('') + '</div>';
  h += `<div class="free"><label for="free-${id}">Achados adicionais</label><input id="free-${id}" data-free="${id}" type="text" autocomplete="off" placeholder="Texto livre, entra no fim desta seção" value="${esc(v.__free)}"></div>`;
  h += `<div class="actions"><button class="btn ghost" data-act="prev" ${S.cur === 0 ? 'disabled' : ''}>← Anterior</button><span class="grow"></span>
    <button class="btn" data-act="skip" title="Omitir esta seção do texto">Pular <kbd>S</kbd></button>
    <button class="btn" data-act="normal" title="Restaurar o padrão normal e avançar">Normal <kbd>N</kbd></button>
    <button class="btn primary" data-act="next">${last ? 'Finalizar e copiar' : 'Próximo'} <kbd>Enter</kbd></button></div>`;
  $('#panel').innerHTML = h;
}

function chipCls(g, o, v) {
  const on = Array.isArray(v) ? v.includes(o.id) : v === o.id;
  const d = defVal(g);
  const isDef = Array.isArray(d) ? d.includes(o.id) : d === o.id;
  let c = isDef ? 'is-def' : '';
  if (on) c += g.d === undefined && !g.m ? ' on' : isDef ? ' on nl' : ' on alt';
  return [c, on];
}
function chipsHTML(g, v) {
  return `<div class="chips">${g.o.map(o => {
    const [c, on] = chipCls(g, o, v);
    return `<button class="chip ${c}" data-g="${g.id}" data-o="${o.id}" data-k="${g.id}:${o.id}" aria-pressed="${on}">${esc(o.l)}</button>`;
  }).join('')}</div>`;
}
function groupHTML(id, g) {
  const v = S.vals[id][g.id];
  if (g.k === 'map') return `<div class="grp grp-map">${mapHTML(id)}</div>`;
  let body;
  if (g.k === 'tri') body = triHTML(g, v);
  else if (g.k === 'gcs') body = gcsHTML(g, v);
  else if (g.k === 'vitals') body = vitalsHTML(v);
  else if (g.k === 'grid') body = gridHTML(g, v);
  else if (g.k === 'num') body = `<span class="vi"><input id="n-${id}-${g.id}" data-num="${g.id}" type="text" inputmode="decimal" autocomplete="off" value="${esc(v)}"><em>${esc(g.u || '')}</em></span>`;
  else body = chipsHTML(g, v);
  const lbl = g.k === 'vitals' ? '' : `<div class="grp-l">${esc(g.l)}${g.m && g.k !== 'grid' ? ' <span class="hint">vários</span>' : ''}</div>`;
  return `<div class="grp${g.x || g.if ? ' dep' : ''}${g.k === 'vitals' ? ' wide' : ''}">${lbl}<div class="grp-b">${body}</div></div>`;
}
function triHTML(g, v) {
  return `<div class="chips">${g.o.map(o => {
    const st = v[o.id];
    const c = st === 'pos' ? 'on alt' : st === 'neg' ? 'on nl' : '';
    const sym = st === 'pos' ? '+' : st === 'neg' ? '−' : '';
    return `<button class="chip tri ${c}" data-tri="${g.id}" data-o="${o.id}" data-k="${g.id}:${o.id}" aria-label="${esc(o.l)}: ${st === 'pos' ? 'positivo' : st === 'neg' ? 'negativo' : 'não avaliado'}">${esc(o.l)}${sym ? ` <b>${sym}</b>` : ''}</button>`;
  }).join('')}</div><p class="tip">1º clique negativo · 2º positivo · 3º remove</p>`;
}
function gcsHTML(g, v) {
  const { n, t } = gcsTotal(v);
  const rows = [['o', 'Ocular'], ['v', 'Verbal'], ['m', 'Motora']].map(([k, l]) => `<div class="gcs-row"><span class="gcs-k">${l}</span><div class="chips">${GCS[k].map(([val, desc]) => {
    const on = String(v[k]) === String(val);
    const c = on ? (String(val) === String(g.d[k]) ? 'on nl' : 'on alt') : '';
    return `<button class="chip gcs ${c}" data-gcs="${g.id}" data-c="${k}" data-o="${val}" data-k="${g.id}:${k}${val}"><b>${val}</b> ${desc}</button>`;
  }).join('')}</div></div>`).join('');
  return `<div class="gcs"><div class="gcs-total${n < 15 || t ? ' low' : ''}"><span>${n}${t ? 'T' : ''}</span><small>O${v.o} V${v.v} M${v.m}</small></div><div class="gcs-rows">${rows}</div></div>`;
}
function vitalsHTML(v) {
  v = v || {};
  const f = VITALS.map(([k, l, u]) => `<label class="vf" for="vt-${k}"><span>${l}</span><span class="vi"><input id="vt-${k}" data-vt="${k}" type="text" inputmode="decimal" autocomplete="off" value="${esc(v[k] || '')}"><em>${u}</em></span></label>`).join('');
  return `<div class="vitals">${f}</div><p class="calc" id="calc">${calcHTML(v)}</p>`;
}
function calcHTML(v) {
  const num = k => parseFloat(String(v[k] || '').replace(',', '.'));
  const pas = num('pas'), pad = num('pad'), fc = num('fc'), out = [];
  if (pas && pad) out.push(`PAM <b>${Math.round((pas + 2 * pad) / 3)}</b> mmHg`);
  if (pas && fc) {
    const si = fc / pas;
    out.push(`Índice de choque <b class="${si >= 1 ? 'flag' : ''}">${si.toFixed(2).replace('.', ',')}</b>`);
  }
  return out.length ? out.join(' · ') + ' <span class="muted">só para consulta, não entra no texto</span>'
    : 'PAM e índice de choque aparecem aqui ao preencher PA e FC.';
}
function gridHTML(g, v) {
  return `<div class="grid9-wrap"><div class="grid9">${g.o.map(o => `<button class="cell${v.includes(o.id) ? ' on' : ''}" data-g="${g.id}" data-o="${o.id}" data-k="${g.id}:${o.id}" aria-pressed="${v.includes(o.id)}">${esc(o.l)}</button>`).join('')}</div><div class="grid9-side"><span>D</span><span>E</span></div></div>`;
}
