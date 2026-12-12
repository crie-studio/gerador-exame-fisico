/* Gerador de Exame Físico — tela final com texto clicável
   Cada trecho sublinhado abre um menu com as outras opções daquela pergunta (como um corretor de texto).
   A troca atualiza o texto e copia de novo. "Editar à mão" troca para uma caixa de texto livre. */

const SEV_RANK = { n: 0, g: 1, y: 2, r: 3 };
const maxSev = list => list.reduce((a, b) => (SEV_RANK[b] > SEV_RANK[a] ? b : a), 'g');
const tokKey = (id, sg) => [id, sg.k, sg.g || '', sg.i == null ? '' : sg.i].join('|');

function tokSev(id, sg) {
  if (sg.k === 'free') return 'n';
  if (sg.k === 'les') return sevLesion(S.les[id][sg.i]);
  if (sg.k === 'vit') { const v = S.vals[id].v || {}; return maxSev(VITALS.map(([k]) => sevVital(k, v[k]) || 'g')); }
  const g = grp(id, sg.g), v = S.vals[id][g.id];
  if (g.k === 'tri') return maxSev(g.o.map(o => sevTri(id, g, o, v[o.id])).filter(s => s !== 'n'));
  if (g.k === 'gcs') { const { n, t } = gcsTotal(v); return sevGcsTotal(n, t); }
  if (g.k === 'map') return 'g';
  if (g.k === 'num') return 'n';
  if (Array.isArray(v)) return maxSev(v.map(o => sevOpt(id, g, opt(g, o))));
  return v ? sevOpt(id, g, opt(g, v)) : 'n';
}

function endTextHTML() {
  return S.flow.map(id => {
    const segs = secSegs(id);
    if (!segs.length) return '';
    return `<div class="ol">${segs.map(sg => {
      if (!sg.k) return esc(up(sg.text));
      const key = tokKey(id, sg), open = S.menu && S.menu.key === key;
      return `<span class="tok sev-${tokSev(id, sg)}${open ? ' open' : ''}" role="button" tabindex="0" aria-haspopup="true" aria-expanded="${!!open}" data-tok="${esc(key)}">${esc(up(sg.text))}</span>`;
    }).join('')}</div>`;
  }).join('');
}

/* ---------- menu de trocas ----------
   Escolha única: sugestões com a frase exata que vai para o texto (como um corretor).
   Vários itens, sinais e Glasgow: controles próprios e botão Pronto.
   Em tela estreita (painel lateral) o menu vira uma folha presa ao rodapé. */
const phrase = (id, o) => up(gend(fillRefs(tx(o), id)));
const MENU_NARROW = '(max-width: 560px)';

function sugList(id, g) {
  const v = S.vals[id][g.id], d = defVal(g), multi = !!g.m;
  return `<div class="mn-list" role="${multi ? 'group' : 'radiogroup'}" aria-label="${esc(g.l)}">${g.o.map(o => {
    const on = Array.isArray(v) ? v.includes(o.id) : v === o.id;
    const isDef = Array.isArray(d) ? d.includes(o.id) : d === o.id;
    return `<button class="mn-it sev-${sevOpt(id, g, o)}${on ? ' on' : ''}${multi ? ' ck' : ''}" data-mopt="${g.id}|${o.id}" role="${multi ? 'checkbox' : 'radio'}" aria-checked="${on}">
      <span class="mn-box" aria-hidden="true"></span><span class="mn-txt"><span class="mn-ph">${esc(phrase(id, o) || o.l)}</span>${isDef ? '<span class="mn-tag">normal</span>' : ''}</span></button>`;
  }).join('')}</div>`;
}
function gridPick(id, g) {
  const v = S.vals[id][g.id] || [];
  return `<div class="mn-grid">${g.o.map(o => `<button class="mn-cell${v.includes(o.id) ? ' on' : ''}" data-mopt="${g.id}|${o.id}" aria-pressed="${v.includes(o.id)}">${esc(o.l)}</button>`).join('')}</div>
    <div class="mn-gside"><span>Direita</span><span>Esquerda</span></div>`;
}
function triRows(id, g) {
  const v = S.vals[id][g.id];
  return `<div class="mn-tri">${g.o.map(o => {
    const st = v[o.id] || '', name = o.n ? 'Sinal ' + o.n : cap(o.solo);
    return `<div class="mn-tr"><span class="mn-tl">${esc(name)}</span><div class="mn-seg" role="radiogroup" aria-label="${esc(name)}">${
      [['', '—', 'n'], ['neg', 'Negativo', 'g'], ['pos', 'Positivo', sevTri(id, g, o, 'pos')]].map(([x, l, sv]) =>
        `<button class="sev-${sv}${st === x ? ' on' : ''}" data-mtri="${g.id}|${o.id}|${x}" role="radio" aria-checked="${st === x}">${l}</button>`).join('')}</div></div>`;
  }).join('')}</div>`;
}
function gcsPanel(id, g) {
  const v = S.vals[id][g.id], { n, t } = gcsTotal(v);
  return `<div class="mn-gtot sev-${sevGcsTotal(n, t)}"><b>${n}${t ? 'T' : ''}</b><span>Glasgow<br>O${v.o} V${v.v} M${v.m}</span></div>` +
    [['o', 'Abertura ocular'], ['v', 'Resposta verbal'], ['m', 'Resposta motora']].map(([k, l]) =>
      `<p class="mn-sub">${l}</p><div class="mn-gopts" role="radiogroup" aria-label="${l}">${GCS[k].map(([val, desc]) => {
        const on = String(v[k]) === String(val);
        return `<button class="sev-${sevGcs(k, val)}${on ? ' on' : ''}" data-mgcs="${g.id}|${k}|${val}" role="radio" aria-checked="${on}"><b>${val}</b><span>${desc}</span></button>`;
      }).join('')}</div>`).join('');
}
function menuHTML() {
  const [id, k, gid, i] = S.menu.key.split('|');
  const seg = secSegs(id).find(sg => tokKey(id, sg) === S.menu.key);
  let title, body = '', done = false, acts = [];
  if (k === 'g') {
    const g = grp(id, gid);
    title = g.l;
    if (g.k === 'gcs') { body = gcsPanel(id, g); done = true; }
    else if (g.k === 'tri') { body = triRows(id, g); done = true; }
    else if (g.o && g.k !== 'num' && g.k !== 'map') { body = sugList(id, g); done = !!g.m; }
    const ks = kids(id, g);
    if (ks.length) { body += ks.map(c => `<p class="mn-sub">${esc(c.l)}</p>${c.k === 'grid' ? gridPick(id, c) : c.o ? sugList(id, c) : ''}`).join(''); done = true; }
    acts = [['mn-open', g.k === 'map' ? 'Marcar lesões no boneco' : 'Abrir a seção', g.k === 'map'], ['mn-drop', 'Tirar do texto']];
  } else if (k === 'vit') { title = 'Sinais vitais'; acts = [['mn-open', 'Ajustar sinais vitais', 1], ['mn-drop', 'Tirar do texto']]; }
  else if (k === 'les') { title = `Lesão ${+i + 1}`; acts = [['mn-les', 'Editar lesão', 1], ['mn-ldel', 'Remover lesão']]; }
  else { title = 'Texto livre'; acts = [['mn-open', 'Editar na seção', 1], ['mn-fdel', 'Apagar']]; }
  if (done) acts.push(['close', 'Pronto', 1]);
  return `<div class="menu-scrim" data-mn="close"></div><div class="menu${done ? ' wide' : ''}" id="menu" role="dialog" aria-label="${esc(title)}">
    <div class="mn-head"><div><p class="mn-eb">${esc(secName(id))}</p><p class="mn-title">${esc(title)}</p></div><button class="x" data-mn="close" aria-label="Fechar">×</button></div>
    ${seg && !(k === 'g' && grp(id, gid).k === 'gcs') ? `<p class="mn-cur sev-${tokSev(id, seg)}">${esc(up(seg.text))}</p>` : ''}
    ${body ? `<div class="mn-body">${body}</div>` : ''}
    <div class="mn-foot">${acts.map(([a, l, p]) => `<button class="mn-act${p ? ' pri' : ''}${/drop|del/.test(a) ? ' danger' : ''}" data-mn="${a}">${l}</button>`).join('')}</div></div>`;
}
function placeMenu() {
  const m = $('#menu'), box = $('#outtxt');
  if (!m || !box) return;
  const tok = box.querySelector(`[data-tok="${CSS.escape(S.menu.key)}"]`);
  if (!tok) { S.menu = null; render(); return; }
  if (!matchMedia(MENU_NARROW).matches) {
    const b = box.getBoundingClientRect(), rs = tok.getClientRects(), r = rs[rs.length - 1] || tok.getBoundingClientRect();
    m.style.left = Math.max(8, Math.min(r.left - b.left, b.width - m.offsetWidth - 8)) + 'px';
    m.style.top = (r.bottom - b.top + 6) + 'px';
    const mr = m.getBoundingClientRect();
    if (mr.bottom > innerHeight) window.scrollBy(0, mr.bottom - innerHeight + 12);
  }
  const f = (S.menu.f && m.querySelector(S.menu.f)) || m.querySelector('.mn-body .on') || m.querySelector('.mn-body button') || m.querySelector('.mn-foot .pri') || m.querySelector('.mn-foot button');
  if (f) f.focus({ preventScroll: true });
}
/* Aplica a troca, redesenha, copia o texto novo. keep = menu continua aberto (vários itens, Glasgow, sinais). */
function afterEdit(keep, focusSel) {
  if (!keep) S.menu = null; else S.menu.f = focusSel || null;
  render();
  copyText(S.outText, keep); /* com o menu aberto, só o selo "Copiado" avisa (o aviso cobriria o menu) */
}
function menuAction(d) {
  const [id, k, gid, i] = S.menu.key.split('|');
  if (d.mn === 'close') { S.menu = null; return render(); }
  if (d.mopt) {
    const [g2, oid] = d.mopt.split('|'), g = grp(id, g2);
    if (g.m) pick(id, g, oid); else S.vals[id][g2] = oid;
    markAsked(id, g2);
    return afterEdit(!!g.m || g2 !== gid || kids(id, grp(id, gid)).length > 0, `[data-mopt="${d.mopt}"]`);
  }
  if (d.mtri) {
    const [g2, oid, st] = d.mtri.split('|'), o = S.vals[id][g2];
    if (st) o[oid] = st; else delete o[oid];
    return afterEdit(true, `[data-mtri="${d.mtri}"]`);
  }
  if (d.mgcs) { const [g2, kk, val] = d.mgcs.split('|'); S.vals[id][g2][kk] = val === 'T' ? 'T' : +val; return afterEdit(true, `[data-mgcs="${d.mgcs}"]`); }
  if (d.mn === 'mn-open') { S.menu = null; return jump(S.flow.indexOf(id)); }
  if (d.mn === 'mn-drop') { if (S.asked[id]) delete S.asked[id][k === 'vit' ? 'v' : gid]; return afterEdit(false); }
  if (d.mn === 'mn-fdel') { S.vals[id].__free = ''; return afterEdit(false); }
  if (d.mn === 'mn-ldel') { S.les[id].splice(+i, 1); return afterEdit(false); }
  if (d.mn === 'mn-les') { S.menu = null; return editLesion(id, +i); }
}
/* Cliques da tela final; devolve true quando tratou o clique. */
function endClick(e) {
  const tok = e.target.closest('[data-tok]');
  if (tok) { S.menu = S.menu && S.menu.key === tok.dataset.tok ? null : { key: tok.dataset.tok }; $('#toast').hidden = true; render(); return true; }
  const b = e.target.closest('[data-mn], [data-mopt], [data-mtri], [data-mgcs]');
  if (b && S.menu) { menuAction(b.dataset); return true; }
  if (S.menu && !e.target.closest('#menu')) { S.menu = null; render(); }
  return false;
}

/* ---------- tela final ---------- */
function endView() {
  const miss = unvisited(), vit = miss.filter(id => SEC[id].vitals), rest = miss.filter(id => !SEC[id].vitals);
  if (!S.manual) S.outText = fullText();
  const empty = !S.outText;
  const txt = S.manual
    ? `<textarea id="out" spellcheck="false" aria-label="Texto do exame físico">${esc(S.outText)}</textarea>`
    : `<div class="outtxt" id="outtxt">${endTextHTML()}${S.menu ? menuHTML() : ''}</div>`;
  const hint = S.manual ? 'Editando à mão. Ao voltar para o texto clicável, estas edições se perdem.'
    : 'Toque num trecho sublinhado para trocar por outra opção. O texto é copiado de novo a cada troca.';
  return `<div class="bento endgrid">
    <div class="tile out a-o"><div class="out-head"><div><p class="eyebrow">${S.preset ? 'Quadro pronto · ' + esc(S.preset.l) : 'Descrição pronta'}</p><h1>Exame físico</h1></div>
      <span class="badge ${S.copied === true ? 'ok' : S.copied === false ? 'warn' : ''}" id="cbadge">${S.copied === true ? '✓ Copiado' : S.copied === false ? 'Copie manualmente' : ''}</span></div>
      ${empty ? '<p class="hint">Nenhuma seção foi avaliada ainda. Volte e responda ao menos uma, ou inclua as seções como normais.</p>' : txt}
      <div class="out-foot"><p class="hint">${hint}</p>${empty ? '' : `<button class="lnk" data-act="manual">${S.manual ? 'Voltar ao texto clicável' : 'Editar à mão'}</button>`}</div></div>
    <button class="tile primary a-c" data-act="copy" data-primary><span class="t-eyebrow">Área de transferência</span><span class="t-label">Copiar de novo</span>${kb('Enter')}</button>
    <div class="tile prefs a-s"><div class="pref"><span class="pref-l">Texto</span>${segCtl('style', [['abbr', 'Abreviado'], ['full', 'Por extenso']], S.style, 'Estilo do texto')}</div>
      <div class="pref"><span class="pref-l">Letras</span>${segCtl('upper', [['0', 'Normal'], ['1', 'MAIÚSCULAS']], S.upper ? '1' : '0', 'Letras do texto')}</div>
      <div class="pref"><span class="pref-l">Paciente</span>${segCtl('sex', [['m', 'Masc.'], ['f', 'Fem.']], S.sex, 'Sexo do paciente')}</div></div>
    <button class="tile opt a-n" data-act="newexam"><span class="t-label">Novo exame</span><span class="t-sub">Volta para a escolha do roteiro</span></button>
    ${miss.length ? `<div class="tile miss a-m"><div><p class="eyebrow">Não avaliadas, fora do texto</p><p class="miss-l">${esc(miss.map(m => SEC[m].t).join(' · '))}</p></div>
      <div class="miss-b">${vit.length ? `<button class="btn go" data-jump="${S.flow.indexOf(vit[0])}">Preencher sinais vitais</button>` : ''}${rest.length ? `<button class="btn" data-act="incl">Incluir ${rest.length > 1 ? 'as outras como normais' : 'a outra como normal'}</button>` : ''}</div></div>` : ''}
  </div>`;
}
