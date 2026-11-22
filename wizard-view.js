/* Gerador de Exame Físico — telas do passo a passo (bento) */

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kb = k => `<kbd>${k}</kbd>`;
const SHORT = { geral: 'Ectoscopia', sv: 'Vitais', x: 'X', a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', cp: 'Cabeça/pescoço', ar: 'Respiratório',
  acv: 'Cardio', abd: 'Abdome', her: 'Hérnias', tr: 'Toque retal', fo: 'Ferida op.', ext: 'Extremidades', neuro: 'Neuro', les: 'Lesões' };
const GLYPH = { geral: 'EG', sv: 'SV', x: 'X', a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', cp: 'CP', ar: 'AR', acv: 'ACV', abd: 'ABD',
  her: 'HR', tr: 'TR', fo: 'FO', ext: 'EXT', neuro: 'NEU', les: 'LES' };
const SIZE_TILES = ['0,5', '1', '2', '3', '4', '5', '8', '10', '15', '20'];
const regLabel = r => cap(placeText(r, r.t, r.side === 'auto' ? null : r.side));
const subLabel = s => cap(s.replace(/ ?\{[fm]\}/g, '').replace(/^região /, ''));
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

/* Distribui larguras para que cada linha do bento feche certinho (4 colunas / 2 no celular). */
function spans(n) {
  const out = Array.from({ length: n }, () => ({ d: 1, m: 1 }));
  if (n === 1) out[0].d = 4;
  else if (n === 2) out.forEach(o => { o.d = 2; });
  else {
    const r = n % 4;
    if (r === 1) out[n - 1].d = 4;
    else if (r === 2) { out[n - 1].d = 2; out[n - 2].d = 2; }
    else if (r === 3) out[n - 3].d = 2;
  }
  if (n % 2 === 1) out[n - 1].m = 2;
  return out;
}

/* ---------- peças ---------- */
const LEGEND = '<div class="legend" aria-hidden="true"><span class="lg sev-g">Normal</span><span class="lg sev-y">Alterado</span><span class="lg sev-r">Grave</span></div>';
function qcard(glyph, eyebrow, title, step, extra) {
  return `<div class="qcard"><span class="glyph">${esc(glyph)}</span><div class="qc-main"><p class="qc-eyebrow">${esc(eyebrow)}${step ? ` · ${step}` : ''}</p>
    <h1 class="qc-title">${esc(title)}</h1></div>${LEGEND}${extra ? `<div class="qc-extra">${extra}</div>` : ''}</div>`;
}
function primaryTile(attrs, eyebrow, label, sub, isPrimary = true) {
  return `<button class="tile primary" ${isPrimary ? 'data-primary' : ''} ${attrs}><span class="t-eyebrow">${eyebrow}</span>
    <span class="t-label">${esc(label)}</span>${sub ? `<span class="t-sub">${esc(sub)}</span>` : ''}${isPrimary ? kb('Enter') : ''}</button>`;
}
function optTiles(items) {
  const sp = spans(items.length);
  return items.map((it, i) => {
    const st = `--d:${sp[i].d};--m:${sp[i].m}`;
    if (it.html) return it.html(st);
    const hk = i < 9 ? i + 1 : null;
    return `<button class="tile opt${it.on ? ' on' : ''}${it.cls ? ' ' + it.cls : ''}${it.sev ? ' sev-' + it.sev : ''}" style="${st}" ${hk ? `data-hk="${hk}"` : ''} ${it.primary ? 'data-primary' : ''} ${it.attrs}>
      <span class="t-label">${esc(it.label)}</span>${it.sub ? `<span class="t-sub">${esc(it.sub)}</span>` : ''}${hk ? kb(hk) : ''}</button>`;
  }).join('');
}
function contTile(label, enabled, isPrimary, d = 4, cls = '') {
  return `<button class="tile cont${isPrimary ? ' go' : ''}${cls ? ' ' + cls : ''}" style="--d:${d};--m:2" data-act="cont" data-enter ${isPrimary ? 'data-primary' : ''} ${enabled ? '' : 'disabled'}>
    <span class="t-label">${esc(label)}</span><span class="arrow" aria-hidden="true">→</span></button>`;
}
function accel(list) {
  return `<nav class="accel" aria-label="Atalhos">${list.filter(Boolean).map(([a, l, k, cls]) =>
    `<button class="acc${cls ? ' ' + cls : ''}" data-act="${a}">${esc(l)}${k ? kb(k) : ''}</button>`).join('')}</nav>`;
}
function segCtl(name, items, cur, label) {
  return `<div class="seg" role="group" aria-label="${label}">${items.map(([v, l]) =>
    `<button class="seg-b" data-${name}="${v}" aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`;
}

/* ---------- barra superior ---------- */
function renderBar() {
  const bar = $('#bar');
  if (S.scr.t === 'start') { bar.hidden = true; return; }
  bar.hidden = false;
  const curSec = S.scr.t === 'q' ? S.flow[S.scr.s] : S.scr.t === 'les' && S.ed ? S.ed.sec : null;
  bar.innerHTML = `<button class="bar-b" data-act="back" aria-label="Voltar">←</button>
    <div class="prog">${S.flow.map((id, i) => {
      const cls = id === curSec ? 'cur' : secText(id) ? 'done' : '';
      return `<button class="pill ${cls}" data-jump="${i}" title="${esc(SEC[id].t)}">${esc(SHORT[id])}</button>`;
    }).join('')}</div>
    <button class="bar-b fin" data-act="finish">Finalizar</button>`;
}

/* ---------- início ---------- */
function startView() {
  const seq = m => m.s.map(id => SHORT[id]).join(' · ');
  const tiles = ['trauma', 'completo', 'abdome', 'posop'].map((mid, i) => {
    const m = MODES.find(x => x.id === mid);
    const cls = ['m-hero', 'm-wide', 'm-sq', 'm-sq'][i];
    return `<div class="tile mode ${cls}"><button class="mode-go" data-mode="${m.id}" data-hk="${i + 1}" ${i === 0 ? 'data-primary' : ''}>
      <span class="t-eyebrow">Roteiro ${kb(i + 1)}</span><span class="t-label">${esc(m.l)}</span><span class="t-sub">${esc(seq(m))}</span></button>
      <button class="mode-fast" data-allnormal="${m.id}">Tudo normal, gerar já</button></div>`;
  }).join('');
  return `<div class="hero"><p class="eyebrow">Gerador de Exame Físico</p><h1>Escolha o roteiro e vá tocando nos achados.</h1>
    <p class="lede">Uma tela por vez, com o achado normal sempre em destaque. O texto aparece só no final, já copiado.</p></div>
    <div class="bento start">${tiles}
      <div class="tile prefs"><div class="pref"><span class="pref-l">Paciente</span>${segCtl('sex', [['m', 'Masculino'], ['f', 'Feminino']], S.sex, 'Sexo do paciente')}</div>
      <div class="pref"><span class="pref-l">Texto</span>${segCtl('style', [['abbr', 'Abreviado'], ['full', 'Por extenso']], S.style, 'Estilo do texto')}</div></div>
    </div>
    <div class="sec-l"><p class="eyebrow">Quadros prontos</p><p class="hint">Um toque gera o exame típico do quadro. Depois é só ajustar o que for diferente.</p></div>
    <div class="bento presets">${PRESETS.map(p => `<button class="tile opt preset sev-${p.sev}" data-preset="${p.id}">
      <span class="t-label">${esc(p.l)}</span><span class="t-sub">${esc(p.d)}</span></button>`).join('')}</div>`;
}

/* ---------- perguntas ---------- */
function questionView() {
  const { s, g: gi } = S.scr, id = S.flow[s], sec = SEC[id], g = sec.g[gi];
  initSec(id);
  const v = S.vals[id][g.id], list = askList(id), n = list.indexOf(gi) + 1;
  const note = sec.vitals && g.k === 'vitals' ? '<p class="qc-note">Nada é preenchido sozinho. Campo em branco fica fora do texto.</p>'
    : g.k === 'tri' ? '<p class="qc-note">Toque: negativo, depois positivo, depois limpa.</p>' : '';
  const card = qcard(GLYPH[id], sec.t.replace(/^[XABCDE] · /, ''), g.l, `Pergunta ${n} de ${list.length}`, note);
  const acc = accel([['skipq', 'Pular pergunta'], sec.vitals ? null : ['secnormal', 'Seção toda normal', 'N']]);
  if (g.k === 'map') return mapView(id, g, card, acc);
  const body = g.k === 'vitals' ? vitalsView(id) : g.k === 'gcs' ? gcsView(g, v) : g.k === 'tri' ? triView(id, g, v)
    : g.k === 'grid' ? gridView(g, v) : g.k === 'num' ? numView(g, v) : g.m ? multiView(id, g, v) : singleView(id, g, v);
  return `<div class="bento">${card}${body}</div>${acc}`;
}
function singleView(id, g, v) {
  const d = defVal(g);
  const keep = v != null && v !== d; /* já respondida com alteração: Enter confirma a resposta atual */
  const items = g.o.filter(o => o.id !== d).map(o => ({ attrs: `data-pick="${o.id}"`, label: o.l, on: v === o.id, sev: sevOpt(id, g, o), primary: keep && v === o.id }));
  if (d) {
    const p = opt(g, d), sub = gend(fillRefs(tx(p), id));
    return primaryTile(`data-pick="${p.id}"`, '✓ Normal', p.l, sub.toLowerCase() === p.l.toLowerCase() ? '' : sub, !keep) + optTiles(items);
  }
  return primaryTile('data-act="skipq"', 'Opcional', 'Não descrever', 'Esta pergunta fica fora do texto', !keep) + optTiles(items);
}
function multiView(id, g, v) {
  const arr = v || [], exO = g.o.find(o => o.ex);
  const real = arr.filter(x => !opt(g, x).ex), has = real.length > 0;
  const prim = exO ? primaryTile(`data-pick="${exO.id}"`, '✓ Normal', exO.l, gend(tx(exO)), !has)
    : primaryTile('data-act="none"', g.x ? 'Opcional' : 'Nada a marcar', g.x ? 'Não especificar' : 'Nenhum', g.x ? 'Segue sem detalhar' : 'Nada entra no texto', !has);
  return prim + optTiles(g.o.filter(o => !o.ex).map(o => ({ attrs: `data-toggle="${o.id}"`, label: o.l, on: arr.includes(o.id), cls: 'multi', sev: sevOpt(id, g, o) }))) +
    contTile(has ? 'Continuar com ' + listPt(real.map(x => opt(g, x).l)) : 'Marque um ou mais itens', has, has);
}
function triView(id, g, v) {
  const changed = JSON.stringify(v) !== JSON.stringify(g.d);
  const st = S.style; S.style = 'full'; const normal = cap(triText(g, g.d)); S.style = st;
  return primaryTile('data-act="trinormal"', '✓ Normal', normal, 'Os demais sinais ficam fora do texto', !changed) +
    optTiles(g.o.map(o => {
      const x = v[o.id];
      return { attrs: `data-tri="${o.id}"`, label: o.l, sub: x === 'pos' ? 'Positivo +' : x === 'neg' ? 'Negativo −' : 'Não avaliado', on: !!x, sev: sevTri(id, g, o, x) };
    })) + contTile('Continuar', true, changed);
}
function gcsView(g, v) {
  const { n, t } = gcsTotal(v), changed = JSON.stringify(v) !== JSON.stringify(g.d);
  const rows = [['o', 'Abertura ocular'], ['v', 'Resposta verbal'], ['m', 'Resposta motora']].map(([k, l]) =>
    `<div class="tile rowtile" style="--d:4;--m:2"><span class="rt-l">${l}</span><div class="nums">${GCS[k].map(([val, desc]) =>
      `<button class="num-b sev-${sevGcs(k, val)}${String(v[k]) === String(val) ? ' on' : ''}" data-gcs="${k}" data-o="${val}"><b>${val}</b><span>${desc}</span></button>`).join('')}</div></div>`).join('');
  return primaryTile('data-act="gcsnormal"', '✓ Normal', 'Glasgow 15', 'O4 V5 M6', !changed) + rows +
    contTile(`Continuar com Glasgow ${n}${t ? 'T' : ''} (O${v.o} V${v.v} M${v.m})`, true, changed, 4, 'sev-' + sevGcsTotal(n, t));
}
function calcHTML(v) {
  const num = k => parseFloat(String(v[k] || '').replace(',', '.'));
  const pas = num('pas'), pad = num('pad'), fc = num('fc'), out = [];
  if (pas && pad) out.push(`<span>PAM <b>${Math.round((pas + 2 * pad) / 3)}</b> mmHg</span>`);
  if (pas && fc) { const si = fc / pas; out.push(`<span>Índice de choque <b class="sevtxt-${sevShock(si)}">${si.toFixed(2).replace('.', ',')}</b></span>`); }
  return out.length ? out.join('') + '<small>Só para consulta. Não entra no texto.</small>' : '<small>PAM e índice de choque aparecem aqui ao preencher PA e FC.</small>';
}
function vitalsView(id) {
  const v = S.vals[id].v || {};
  return VITALS.map(([k, l, u]) => `<label class="tile vtile${v[k] ? ' sev-' + sevVital(k, v[k]) : ''}" for="vt-${k}"><span class="vt-l">${l}</span>
      <span class="vt-in"><input id="vt-${k}" data-vt="${k}" type="text" inputmode="decimal" autocomplete="off" placeholder="—" value="${esc(v[k] || '')}"><em>${u}</em></span></label>`).join('') +
    `<div class="tile calc" style="--d:2;--m:2" id="calc">${calcHTML(v)}</div>` + contTile('Continuar', true, true, 2);
}
function numView(g, v) {
  return `<label class="tile vtile" style="--d:2;--m:2" for="n-${g.id}"><span class="vt-l">${esc(g.l)}</span>
    <span class="vt-in"><input id="n-${g.id}" data-num="${g.id}" type="text" inputmode="decimal" autocomplete="off" placeholder="—" value="${esc(v)}"><em>${esc(g.u || '')}</em></span></label>` +
    contTile('Continuar', true, true, 2);
}
function gridView(g, v) {
  return `<div class="tile abd tall" style="--d:2;--m:2"><div class="abd-grid">${g.o.map((o, i) =>
      `<button class="abd-c${v.includes(o.id) ? ' on' : ''}" data-toggle="${o.id}" data-hk="${i + 1}">${esc(o.l)}</button>`).join('')}</div>
    <div class="abd-side"><span>Direita</span><span>Esquerda</span></div></div>` +
    contTile(v.length ? 'Continuar: ' + listPt(v.map(x => opt(g, x).l)) : 'Toque nos quadrantes com dor', v.length > 0, v.length > 0, 2, 'tall');
}
