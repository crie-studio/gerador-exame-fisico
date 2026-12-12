/* Gerador de Exame Físico — estado e composição do texto */

const SEC = {}; SECTIONS.forEach(s => { SEC[s.id] = s; });
const REG = {}; REGIONS.forEach(r => { REG[r.id] = r; });
const LT = {}; LESION_TYPES.forEach(t => { LT[t.id] = t; });

(function normalize() {
  const seen = new Set();
  SECTIONS.forEach(s => s.g.forEach(g => {
    if (seen.has(g) || !g.o) return;
    seen.add(g);
    g.o = g.k === 'tri'
      ? g.o.map(o => ({ id: o[0], l: o[1], n: o[2], solo: o[3], soloA: o[4] }))
      : g.o.map(o => ({ id: o[0], l: o[1], t: o[2], a: o[3] || o[2], ex: !!o[4] }));
    const base = g.o.find(o => / \+$/.test(o.l || ''));
    if (base) { const w = base.l.replace(/ \+$/, ''); g.o.forEach(o => { if (/^\++$/.test(o.l)) o.l = w + ' ' + o.l; }); }
  }));
  Object.values(ATTR).forEach(a => { a.o = a.o.map(o => ({ id: o[0], l: o[1], t: o[2] })); });
})();

const S = {
  mode: 'completo', flow: [], cur: 0, sex: 'm', style: 'abbr',
  vals: {}, asked: {}, les: {}, ed: null
};

/* ---------- utilidades ---------- */
const grp = (sid, gid) => SEC[sid].g.find(g => g.id === gid);
const opt = (g, id) => g.o.find(o => o.id === id) || { id, l: id, t: '', a: '' };
const tx = o => (S.style === 'abbr' ? o.a : o.t) || '';
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const gend = s => s.replace(/\{o\}/g, S.sex === 'f' ? 'a' : 'o');
const fmtNum = s => String(s).trim().replace(/\./g, ',');
function listPt(arr) {
  arr = arr.filter(Boolean);
  if (arr.length < 2) return arr.join('');
  return arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1];
}
function fmtSize(s) {
  s = String(s).trim().replace(/\s*cm$/i, '').replace(/\s*[x×*]\s*/gi, ' x ').replace(/\./g, ',');
  return s ? s + ' cm' : '';
}

/* ---------- valores padrão ---------- */
function defVal(g) {
  if (g.k === 'tri' || g.k === 'gcs') return Object.assign({}, g.d || {});
  if (g.k === 'vitals') return typeof vitalDefaults === 'function' ? vitalDefaults() : {};
  if (g.k === 'num') return '';
  if (g.k === 'map') return null;
  if (g.m) return (g.d || []).slice();
  return g.d === undefined ? null : g.d;
}
function initSec(id) {
  if (!S.vals[id]) {
    const v = { __free: '' };
    SEC[id].g.forEach(g => { v[g.id] = defVal(g); });
    S.vals[id] = v;
  }
  if (!S.les[id]) S.les[id] = [];
}
function resetSec(id) {
  const keepVitals = S.vals[id] && S.vals[id].v;
  delete S.vals[id];
  initSec(id);
  if (SEC[id].vitals && keepVitals) S.vals[id].v = keepVitals;
}
function isEdited(id) {
  const v = S.vals[id];
  if (!v) return false;
  if ((v.__free || '').trim() || (S.les[id] || []).length) return true;
  return SEC[id].g.some(g => !g.x && g.k !== 'vitals' && g.k !== 'map' &&
    JSON.stringify(v[g.id]) !== JSON.stringify(defVal(g)));
}

/* ---------- visibilidade e referências ---------- */
function hasReal(g, v) {
  if (Array.isArray(v)) return v.some(id => !opt(g, id).ex);
  return !!v;
}
function vis(sid, g) {
  if (!g.if) return true;
  const [gid, cond] = g.if;
  const pg = grp(sid, gid), v = S.vals[sid][gid];
  if (cond === '*') return hasReal(pg, v);
  const set = cond.split('|');
  return Array.isArray(v) ? v.some(id => set.includes(id)) : set.includes(v);
}
function refText(sid, gid) {
  const g = grp(sid, gid), v = S.vals[sid][gid];
  if (!g) return '';
  if (g.k === 'num') return v ? fmtNum(v) + (g.u ? ' ' + g.u : '') : '';
  if (Array.isArray(v)) return listPt(v.map(id => tx(opt(g, id))));
  return v ? tx(opt(g, v)) : '';
}
const fillRefs = (str, sid) => str.replace(/\{([^{}:]*):(\w+)\}/g, (m, pre, gid) => {
  const t = refText(sid, gid);
  return t ? pre + t : '';
});

/* ---------- texto por grupo ---------- */
function triText(g, v) {
  const pos = [], neg = [], sPos = [], sNeg = [];
  g.o.forEach(o => {
    const st = v && v[o.id];
    if (!st) return;
    if (o.solo) (st === 'pos' ? sPos : sNeg).push(`${S.style === 'abbr' ? o.soloA : o.solo} ${st === 'pos' ? 'positiva' : 'negativa'}`);
    else (st === 'pos' ? pos : neg).push(o.n);
  });
  const f = (arr, adj) => !arr.length ? '' :
    arr.length > 1 ? `sinais ${listPt(arr)} ${adj}s` : `sinal ${arr[0]} ${adj}`;
  return [...sPos, f(pos, 'positivo'), ...sNeg, f(neg, 'negativo')].filter(Boolean).join(', ');
}
function gcsTotal(v) {
  const t = v.v === 'T';
  return { n: (+v.o || 0) + (+v.m || 0) + (t ? 0 : (+v.v || 0)), t };
}
function gcsText(v) {
  if (!v || !v.o || !v.v || !v.m) return '';
  const { n, t } = gcsTotal(v);
  return `Glasgow ${n}${t ? 'T' : ''} (O${v.o}V${v.v}M${v.m})`;
}
function gText(sid, g) {
  const v = S.vals[sid][g.id];
  if (g.x) return '';
  if (g.k === 'tri') return triText(g, v);
  if (g.k === 'gcs') return gcsText(v);
  if (g.k === 'vitals') return '';
  if (g.k === 'map') return (S.les[sid] || []).length ? '' : (g.none || '');
  if (g.k === 'num') return v && g.tpl ? g.tpl.replace('{v}', fmtNum(v) + (g.u ? ' ' + g.u : '')) : '';
  let s = '';
  if (Array.isArray(v)) {
    const os = v.map(id => opt(g, id));
    const ex = os.find(o => o.ex);
    s = ex ? tx(ex) : listPt(os.map(tx));
    if (!ex && s && g.suf) s += g.suf;
  } else if (v) s = tx(opt(g, v));
  return gend(fillRefs(s, sid));
}
function vitalsText(sid) {
  const v = S.vals[sid].v || {};
  const n = k => String(v[k] || '').trim();
  const p = [];
  if (n('pas') || n('pad')) p.push(`PA ${n('pas') || '?'} x ${n('pad') || '?'} mmHg`);
  if (n('fc')) p.push(`FC ${n('fc')} bpm`);
  if (n('fr')) p.push(`FR ${n('fr')} irpm`);
  if (n('sat')) {
    const o = S.vals[sid].o2;
    p.push(`SpO₂ ${n('sat')}%` + (o ? ' ' + tx(opt(grp(sid, 'o2'), o)) : ''));
  }
  if (n('tax')) p.push(`Tax ${fmtNum(n('tax'))} °C`);
  if (n('hgt')) p.push(`HGT ${n('hgt')} mg/dL`);
  if (n('eva')) p.push(`dor ${n('eva')}/10 (EVA)`);
  return p.join(', ');
}

/* ---------- lesões ---------- */
function placeText(r, sub, side) {
  if (!sub && !side && r.mid) return r.mid;
  const t = sub || r.t;
  return t.replace(/ ?\{f\}/g, side ? ' ' + (side === 'D' ? 'direita' : 'esquerda') : '')
    .replace(/ ?\{m\}/g, side ? ' ' + (side === 'D' ? 'direito' : 'esquerdo') : '');
}
function attrOn(k, r) { const A = ATTR[k]; return !A.seg || A.seg.includes(r.seg); }
function lesText(l) {
  const T = LT[l.type], r = REG[l.reg];
  if (!T || !r) return '';
  const pre = [], post = [];
  T.at.forEach(k => {
    if (!attrOn(k, r)) return;
    const A = ATTR[k], v = l.at[k];
    if (!v || (Array.isArray(v) && !v.length)) return;
    const t = Array.isArray(v) ? listPt(v.map(id => (A.o.find(o => o.id === id) || {}).t)) : (A.o.find(o => o.id === v) || {}).t;
    if (t) (A.pre ? pre : post).push(t);
  });
  let s = (l.multi ? T.p : T.s) + (pre.length ? ' ' + pre.join(' ') : '');
  if (l.size && !T.nosize) s += (l.multi ? ' medindo até ' : ' de aproximadamente ') + fmtSize(l.size) + (T.diam ? ' de diâmetro' : '');
  s += ' em ' + placeText(r, l.sub, l.side);
  if (post.length) s += ', ' + post.join(', ');
  const x = (T.g === 'f' ? 'a' : 'o') + (l.multi ? 's' : '');
  return (s + '.').replace(/\{x\}/g, x);
}

/* ---------- texto da seção e final ---------- */
/* Texto da seção em trechos: cada trecho sabe de onde veio (pergunta, sinais vitais, lesão, texto livre),
   para o texto final poder ser clicado e trocado. secText junta os trechos. */
function secSegs(id) {
  initSec(id);
  const sec = SEC[id], v = S.vals[id], A = S.asked[id] || {};
  let pre = S.style === 'abbr' ? sec.p[1] : sec.p[0];
  const frags = [];
  if (sec.vitals && A.v) { const t = vitalsText(id); if (t) frags.push({ text: t, k: 'vit' }); }
  sec.g.forEach(g => {
    if (!vis(id, g) || !A[g.id]) return;
    const t = gText(id, g);
    if (!t) return;
    if (g.pfx) pre = pre.replace(/:$/, ` (${t}):`);
    else frags.push({ text: t, k: 'g', g: g.id });
  });
  const free = (v.__free || '').trim().replace(/\.+$/, '');
  if (free) frags.push({ text: frags.length ? cap(free) : free, k: 'free', dot: true });
  const les = S.les[id] || [];
  if (!frags.length && !les.length) return [];
  const out = [];
  if (frags.length) {
    out.push({ text: pre + ' ' });
    frags.forEach((f, i) => { if (i) out.push({ text: f.dot ? '. ' : ', ' }); out.push(f); });
    out.push({ text: '.' });
  } else out.push({ text: pre });
  les.forEach((l, i) => { out.push({ text: '\n- ' }); out.push({ text: lesText(l), k: 'les', i }); });
  return out;
}
const secText = id => secSegs(id).map(x => x.text).join('');
const unvisited = () => S.flow.filter(id => !secText(id));
const up = t => (S.upper ? t.toLocaleUpperCase('pt-BR') : t);
const fullText = () => up(S.flow.map(secText).filter(Boolean).join('\n'));
