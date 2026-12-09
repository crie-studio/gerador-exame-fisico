/* Gerador de Exame Físico — peças de interface, barra e tela inicial */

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
const secName = id => SEC[id].t.replace(/^[XABCDE] · /, '');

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
  const items = list.filter(Boolean);
  return items.length ? `<nav class="accel" aria-label="Atalhos">${items.map(([a, l, k, cls]) =>
    `<button class="acc${cls ? ' ' + cls : ''}" data-act="${a}">${esc(l)}${k ? kb(k) : ''}</button>`).join('')}</nav>` : '';
}
function segCtl(name, items, cur, label) {
  return `<div class="seg" role="group" aria-label="${label}">${items.map(([v, l]) =>
    `<button class="seg-b" data-${name}="${v}" aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`;
}

/* ---------- barra superior ---------- */
function renderBar() {
  const bar = $('#bar'), t = S.scr.t;
  if (t === 'start') { bar.hidden = true; return; }
  bar.hidden = false;
  const curSec = ['gate', 'sec', 'vit'].includes(t) ? S.flow[S.scr.s] : t === 'les' && S.ed ? S.ed.sec : null;
  bar.innerHTML = `<button class="bar-b" data-act="back" aria-label="Voltar">←</button>
    <div class="prog">${S.flow.map((id, i) => {
      const cls = id === curSec ? 'cur' : secText(id) ? 'done' : '';
      return `<button class="pill ${cls}" data-jump="${i}" title="${esc(SEC[id].t)}">${esc(SHORT[id])}</button>`;
    }).join('')}</div>
    <button class="bar-b fin" data-act="finish">Finalizar</button>${nextButton()}`;
}
/* Botão de avançar das telas de alterações e de sinais vitais: no topo, fixo, sempre visível. */
function nextButton() {
  const t = S.scr.t;
  if (t !== 'sec' && t !== 'vit') return '';
  const s = S.scr.s, last = S.returnToEnd || s >= S.flow.length - 1;
  const label = last ? 'Concluir e ver o texto' : (t === 'vit' ? 'Continuar: ' : 'Próximo: ') + secName(S.flow[s + 1]);
  return `<div class="bar-next-wrap"><button class="bar-next" data-act="${t === 'vit' ? 'cont' : 'secnext'}" data-primary data-enter>
    <span>${esc(label)}</span><span class="bar-next-r">${kb('Enter')}<span class="arrow" aria-hidden="true">→</span></span></button></div>`;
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
    <p class="lede">Uma tela por seção: toque em Normal ou abra as alterações. O texto aparece só no final, já copiado.</p></div>
    <div class="bento start">${tiles}
      <div class="tile prefs"><div class="pref"><span class="pref-l">Paciente</span>${segCtl('sex', [['m', 'Masculino'], ['f', 'Feminino']], S.sex, 'Sexo do paciente')}</div>
      <div class="pref"><span class="pref-l">Texto</span>${segCtl('style', [['abbr', 'Abreviado'], ['full', 'Por extenso']], S.style, 'Estilo do texto')}</div></div>
    </div>
    <div class="sec-l"><p class="eyebrow">Quadros prontos</p><p class="hint">Um toque gera o exame típico do quadro. Depois é só ajustar o que for diferente.</p></div>
    <div class="bento presets">${PRESETS.map(p => `<button class="tile opt preset sev-${p.sev}" data-preset="${p.id}">
      <span class="t-label">${esc(p.l)}</span><span class="t-sub">${esc(p.d)}</span></button>`).join('')}</div>`;
}
