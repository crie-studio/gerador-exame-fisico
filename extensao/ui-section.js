/* Gerador de Exame Físico — uma tela por seção
   1) Porteira: "Normal" ou "Tem alteração"  2) Alterações: todas as perguntas da seção numa tela só
   Perguntas raras ficam em "Mais opções" (continuam entrando no texto normal quando têm padrão). */

const MORE_GROUPS = ['geral.ict', 'geral.cia', 'geral.tem', 'geral.perf', 'a.col', '*.perc', 'cp.oro', 'cp.tir',
  'abd.cic', 'abd.per', 'tr.pros', 'neuro.men', 'ext.tem', 'fo.ost'];
const isMore = (id, g) => MORE_GROUPS.includes(`${id}.${g.id}`) || MORE_GROUPS.includes(`*.${g.id}`);
const groupChanged = (id, g) => JSON.stringify(S.vals[id][g.id]) !== JSON.stringify(defVal(g));
const kids = (id, g) => SEC[id].g.filter(c => c.if && c.if[0] === g.id && vis(id, c));
const sevBox = s => `sev-${s}`;

/* Texto que a seção teria se fosse marcada como normal (sem mexer no estado). */
function normalPreview(id) {
  const keep = { v: S.vals[id], a: S.asked[id], l: S.les[id] };
  delete S.vals[id]; S.les[id] = [];
  initSec(id); markAll(id);
  const t = secText(id);
  S.vals[id] = keep.v; S.les[id] = keep.l;
  if (keep.a) S.asked[id] = keep.a; else delete S.asked[id];
  return t.replace(/^[^:]*:\s*/, '');
}

/* ---------- porteira ---------- */
function gateView() {
  const s = S.scr.s, id = S.flow[s];
  const card = qcard(GLYPH[id], `Seção ${s + 1} de ${S.flow.length}`, secName(id), '', '');
  const letter = /^[xabcde]$/.test(id) ? GLYPH[id] + ' normal' : 'Normal';
  return `<div class="bento gate">${card}
    <button class="tile primary" data-act="secok" data-primary><span class="t-eyebrow">✓ Sem alterações</span>
      <span class="t-label">${esc(letter)}</span><span class="t-sub">${esc(cap(normalPreview(id)))}</span>${kb('Enter')}</button>
    <button class="tile gate-alt" data-act="secalt" data-hk="1"><span class="t-eyebrow">Alterado</span>
      <span class="t-label">Tem alteração</span><span class="t-sub">Abre os achados desta seção numa tela só</span>${kb('1')}</button>
  </div>${accel([['secskip', 'Pular seção']])}`;
}

/* ---------- sinais vitais ---------- */
function vitView() {
  const card = qcard('SV', `Seção ${S.scr.s + 1} de ${S.flow.length}`, 'Sinais vitais', '',
    '<p class="qc-note">Valores padrão já preenchidos. Ajuste com − e +, com a barra ou com a rodinha do mouse. Toque em × no que não foi aferido.</p>');
  return `<div class="bento">${card}${vitalsView()}</div>${accel([['secskip', 'Pular sinais vitais']])}`;
}

/* ---------- blocos de cada pergunta ---------- */
function chipsFor(id, g) {
  const v = S.vals[id][g.id];
  return `<div class="chips">${g.o.map(o => {
    const on = Array.isArray(v) ? v.includes(o.id) : v === o.id;
    return `<button class="chip ${sevBox(sevOpt(id, g, o))}${on ? ' on' : ''}" data-g="${g.id}" data-o="${o.id}" aria-pressed="${on}">${esc(o.l)}</button>`;
  }).join('')}</div>`;
}
function triChips(id, g) {
  const v = S.vals[id][g.id];
  return `<div class="chips">${g.o.map(o => {
    const st = v[o.id];
    return `<button class="chip ${sevBox(sevTri(id, g, o, st))}${st ? ' on' : ''}" data-tri="${o.id}" data-g2="${g.id}" aria-label="${esc(o.l)}: ${st === 'pos' ? 'positivo' : st === 'neg' ? 'negativo' : 'não avaliado'}">${esc(o.l)}${st ? ` <b>${st === 'pos' ? '+' : '−'}</b>` : ''}</button>`;
  }).join('')}</div><p class="tip">1º toque negativo · 2º positivo · 3º limpa</p>`;
}
function gcsBlock(id, g) {
  const v = S.vals[id][g.id], { n, t } = gcsTotal(v);
  const rows = [['o', 'Ocular'], ['v', 'Verbal'], ['m', 'Motora']].map(([k, l]) => `<div class="gcs-row"><span class="gcs-k">${l}</span><div class="nums">${GCS[k].map(([val, desc]) =>
    `<button class="num-b sev-${sevGcs(k, val)}${String(v[k]) === String(val) ? ' on' : ''}" data-gcs="${k}" data-g2="${g.id}" data-o="${val}"><b>${val}</b><span>${desc}</span></button>`).join('')}</div></div>`).join('');
  return `<div class="gcs-mini"><div class="gcs-tot sev-${sevGcsTotal(n, t)}"><b>${n}${t ? 'T' : ''}</b><small>O${v.o} V${v.v} M${v.m}</small></div><div class="gcs-rows">${rows}</div></div>`;
}
function gridBlock(id, g) {
  const v = S.vals[id][g.id] || [];
  return `<div class="abd-grid mini">${g.o.map(o => `<button class="abd-c${v.includes(o.id) ? ' on' : ''}" data-g="${g.id}" data-o="${o.id}">${esc(o.l)}</button>`).join('')}</div>
    <div class="abd-side mini"><span>Direita</span><span>Esquerda</span></div>`;
}
function numBlock(id, g) {
  return `<span class="vi-mini"><input id="n-${id}-${g.id}" data-num="${g.id}" type="text" inputmode="decimal" autocomplete="off" placeholder="—" value="${esc(S.vals[id][g.id])}" aria-label="${esc(g.l)}"><em>${esc(g.u || '')}</em></span>`;
}
function blockFor(id, g) {
  if (g.k === 'tri') return triChips(id, g);
  if (g.k === 'gcs') return gcsBlock(id, g);
  if (g.k === 'grid') return gridBlock(id, g);
  if (g.k === 'num') return numBlock(id, g);
  return chipsFor(id, g);
}
function mapCard(id) {
  const les = S.les[id];
  const list = les.length
    ? `<ol class="les-list">${les.map((l, i) => `<li><span class="les-n sev-${sevLesion(l)}">${i + 1}</span><button class="les-txt" data-edit="${i}" title="Editar">${esc(lesText(l))}</button><button class="x" data-del="${i}" aria-label="Remover lesão ${i + 1}">×</button></li>`).join('')}</ol>`
    : '<p class="hint">Nenhuma lesão registrada. Sem lesões, siga em frente.</p>';
  return `<div class="tile gcard mapcard" style="--d:4;--m:2"><div class="gc-head"><span class="gc-l">Lesões</span><span class="hint">toque no boneco onde está a lesão</span></div>
    <div class="map-row"><div class="figs-mini">${fig('a', id)}${fig('p', id)}</div><div class="map-side">${list}${regionSelect(id)}</div></div></div>`;
}
function groupCard(id, g) {
  if (g.k === 'map') return mapCard(id);
  const wide = g.k === 'tri' || g.k === 'gcs';
  const subs = kids(id, g).map(c => `<div class="gc-sub"><span class="gc-sl">${esc(c.l)}</span>${blockFor(id, c)}</div>`).join('');
  return `<div class="tile gcard${groupChanged(id, g) ? ' changed' : ''}" style="--d:${wide ? 4 : 2};--m:2">
    <div class="gc-head"><span class="gc-l">${esc(g.l)}</span>${g.m ? '<span class="hint">vários</span>' : ''}</div>${blockFor(id, g)}${subs}</div>`;
}

/* ---------- tela de alterações da seção ---------- */
function secView() {
  const s = S.scr.s, id = S.flow[s];
  initSec(id);
  const more = !!S.more[id];
  const top = SEC[id].g.filter(g => !g.if && g.k !== 'vitals');
  const hidden = top.filter(g => isMore(id, g) && !groupChanged(id, g));
  const cards = (more ? top : top.filter(g => !hidden.includes(g))).map(g => groupCard(id, g));
  const half = cards.map((c, i) => (c.includes('--d:2;') ? i : -1)).filter(i => i >= 0);
  if (half.length % 2) { const i = half[half.length - 1]; cards[i] = cards[i].replace('--d:2;', '--d:4;'); }
  const last = S.returnToEnd || s >= S.flow.length - 1;
  const card = qcard(GLYPH[id], 'Alterações', secName(id), '',
    '<p class="qc-note">O que você não tocar continua normal. Toque de novo numa alteração para desfazer.</p>');
  const free = `<label class="tile gcard free" style="--d:4;--m:2" for="free-${id}"><span class="gc-l">Outro achado</span>
    <input id="free-${id}" data-free="1" type="text" autocomplete="off" placeholder="Texto livre, entra no fim da seção" value="${esc(S.vals[id].__free)}"></label>`;
  const go = `<button class="tile cont go" style="--d:4;--m:2" data-act="secnext" data-primary data-enter>
    <span class="t-label">${esc(last ? 'Concluir e ver o texto' : 'Próximo: ' + secName(S.flow[s + 1]))}</span><span class="arrow" aria-hidden="true">→</span></button>`;
  const acc = accel([hidden.length || more ? ['more', more ? 'Menos opções' : `Mais opções (${hidden.length})`] : null,
    isEdited(id) ? ['secreset', 'Desfazer alterações'] : null]);
  return `<div class="bento secgrid">${card}${cards.join('')}${free}${go}</div>${acc}`;
}
