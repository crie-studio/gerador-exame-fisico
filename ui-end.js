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

/* ---------- menu de trocas ---------- */
function menuGroup(id, g) {
  const v = S.vals[id][g.id];
  if (g.k === 'tri') {
    return `<div class="mn-list">${g.o.map(o => {
      const st = v[o.id];
      return `<button class="mn-it sev-${sevTri(id, g, o, st)}${st ? ' on' : ''}" data-mtri="${g.id}|${o.id}"><span>${esc(o.l)}</span><em>${st === 'pos' ? 'positivo' : st === 'neg' ? 'negativo' : 'não avaliado'}</em></button>`;
    }).join('')}</div><p class="mn-tip">Toque: negativo, depois positivo, depois limpa.</p>`;
  }
  if (g.k === 'gcs') {
    const { n, t } = gcsTotal(v);
    return `<div class="mn-gtot sev-${sevGcsTotal(n, t)}"><span class="mn-gtl">Glasgow</span><b>${n}${t ? 'T' : ''}</b><span>O${v.o} V${v.v} M${v.m}</span></div>
      <div class="mn-gcs">${[['o', 'Abertura ocular'], ['v', 'Resposta verbal'], ['m', 'Resposta motora']].map(([k, l]) => {
        const cur = GCS[k].find(([val]) => String(val) === String(v[k]));
        return `<div class="mn-gr"><p class="mn-gl"><span>${l}</span><em>${cur ? esc(cur[1]) : ''}</em></p><div>${GCS[k].map(([val, desc]) =>
          `<button class="mn-num sev-${sevGcs(k, val)}${String(v[k]) === String(val) ? ' on' : ''}" data-mgcs="${g.id}|${k}|${val}" aria-label="${val}: ${desc}"><b>${val}</b><small>${desc}</small></button>`).join('')}</div></div>`;
      }).join('')}</div>`;
  }
  if (!g.o || g.k === 'num') return '';
  return `<div class="mn-list">${g.o.map(o => {
    const on = Array.isArray(v) ? v.includes(o.id) : v === o.id;
    return `<button class="mn-it sev-${sevOpt(id, g, o)}${on ? ' on' : ''}" data-mopt="${g.id}|${o.id}" role="${g.m ? 'menuitemcheckbox' : 'menuitemradio'}" aria-checked="${on}"><span>${esc(o.l)}</span><span class="mn-ck">${on ? '✓' : ''}</span></button>`;
  }).join('')}</div>`;
}
function menuHTML() {
  const [id, k, gid, i] = S.menu.key.split('|');
  let head = '', body = '', acts = [];
  if (k === 'g') {
    const g = grp(id, gid);
    head = `${g.l} · ${secName(id)}`;
    body = menuGroup(id, g) + kids(id, g).map(c => `<p class="mn-sub">${esc(c.l)}</p>${menuGroup(id, c)}`).join('');
    acts = [['mn-open', g.k === 'map' ? 'Marcar lesões no boneco' : 'Abrir a seção'], ['mn-drop', 'Tirar do texto']];
  } else if (k === 'vit') { head = 'Sinais vitais'; acts = [['mn-open', 'Ajustar sinais vitais'], ['mn-drop', 'Tirar do texto']]; }
  else if (k === 'les') { head = `Lesão ${+i + 1} · ${secName(id)}`; acts = [['mn-les', 'Editar lesão'], ['mn-ldel', 'Remover lesão']]; }
  else { head = `Texto livre · ${secName(id)}`; acts = [['mn-open', 'Editar na seção'], ['mn-fdel', 'Apagar']]; }
  const wide = k === 'g' && grp(id, gid).k === 'gcs';
  return `<div class="menu${wide ? ' wide' : ''}" id="menu" role="dialog" aria-label="${esc(head)}"><div class="mn-head"><span>${esc(head)}</span><button class="x" data-mn="close" aria-label="Fechar">×</button></div>
    ${body}<div class="mn-acts">${acts.map(([a, l]) => `<button class="mn-act" data-mn="${a}">${l}</button>`).join('')}</div></div>`;
}
function placeMenu() {
  const m = $('#menu'), box = $('#outtxt');
  if (!m || !box) return;
  const tok = box.querySelector(`[data-tok="${CSS.escape(S.menu.key)}"]`);
  if (!tok) { S.menu = null; m.remove(); return; }
  const b = box.getBoundingClientRect(), rs = tok.getClientRects(), r = rs[rs.length - 1] || tok.getBoundingClientRect();
  const w = m.offsetWidth;
  m.style.left = Math.max(8, Math.min(r.left - b.left, b.width - w - 8)) + 'px';
  m.style.top = (r.bottom - b.top + 6) + 'px';
  const mr = m.getBoundingClientRect();
  if (mr.bottom > innerHeight) window.scrollBy(0, mr.bottom - innerHeight + 12);
}
/* Aplica a troca, redesenha, copia o texto novo. keep = menu continua aberto (múltipla escolha, Glasgow, sinais). */
function afterEdit(keep) {
  if (!keep) S.menu = null;
  render();
  copyText(S.outText, keep); /* com o menu aberto, só o selo "Copiado" avisa */
}
function menuAction(d) {
  const [id, k, gid, i] = S.menu.key.split('|');
  if (d.mn === 'close') { S.menu = null; return render(); }
  if (d.mopt) {
    const [g2, oid] = d.mopt.split('|'), g = grp(id, g2);
    if (g.m) pick(id, g, oid); else S.vals[id][g2] = oid;
    markAsked(id, g2);
    const parent = grp(id, gid);
    return afterEdit(!!g.m || g2 !== gid || kids(id, parent).length > 0);
  }
  if (d.mtri) {
    const [g2, oid] = d.mtri.split('|'), o = S.vals[id][g2], st = o[oid], nx = !st ? 'neg' : st === 'neg' ? 'pos' : null;
    if (nx) o[oid] = nx; else delete o[oid];
    return afterEdit(true);
  }
  if (d.mgcs) { const [g2, kk, val] = d.mgcs.split('|'); S.vals[id][g2][kk] = val === 'T' ? 'T' : +val; return afterEdit(true); }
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
