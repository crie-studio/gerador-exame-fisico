/* Gerador de Exame Físico — sinais vitais com valor padrão e ajuste rápido
   − / + (segurar acelera), barra deslizante, rodinha do mouse (Shift = passo maior) e setas do teclado.
   off: começa como "não aferido" (toque para aferir). */

const VCFG = {
  pas: { def: 120, min: 50, max: 250, step: 5, big: 20 },
  pad: { def: 80, min: 30, max: 150, step: 5, big: 10 },
  fc: { def: 80, min: 20, max: 220, step: 1, big: 10 },
  fr: { def: 16, min: 4, max: 60, step: 1, big: 4 },
  sat: { def: 98, min: 50, max: 100, step: 1, big: 5 },
  tax: { def: 36.5, min: 32, max: 42, step: 0.1, big: 0.5, dec: 1 },
  hgt: { def: 100, min: 20, max: 600, step: 1, big: 20, off: 1 },
  eva: { def: 0, min: 0, max: 10, step: 1, big: 2, off: 1 }
};
const O2_SHORT = { aa: 'AA', cn: 'Cateter', ma: 'Máscara', vm: 'VM' };
const VSHORT = { pas: 'PAS', pad: 'PAD', fc: 'FC', fr: 'FR', sat: 'SpO₂', tax: 'Tax', hgt: 'HGT', eva: 'Dor' };
const vNum = s => parseFloat(String(s == null ? '' : s).replace(',', '.'));
function vFmt(k, n) {
  const c = VCFG[k];
  n = Math.min(c.max, Math.max(c.min, n));
  return c.dec ? n.toFixed(c.dec).replace('.', ',') : String(Math.round(n));
}
function vitalDefaults() {
  const o = {};
  Object.keys(VCFG).forEach(k => { if (!VCFG[k].off) o[k] = vFmt(k, VCFG[k].def); });
  return o;
}
const vSec = () => S.vals[S.flow[S.scr.s]];
function vState() { const v = vSec(); v.v = v.v || vitalDefaults(); v.v._t = v.v._t || {}; return v.v; }
const bigMult = k => Math.round(VCFG[k].big / VCFG[k].step);

/* ---------- telas ---------- */
function calcHTML(v) {
  const pas = vNum(v.pas), pad = vNum(v.pad), fc = vNum(v.fc), out = [];
  if (pas && pad) out.push(`<span>PAM <b>${Math.round((pas + 2 * pad) / 3)}</b> mmHg</span>`);
  if (pas && fc) { const si = fc / pas; out.push(`<span>Índice de choque <b class="sevtxt-${sevShock(si)}">${si.toFixed(2).replace('.', ',')}</b></span>`); }
  return out.length ? out.join('') + '<small>Só para consulta. Não entra no texto.</small>' : '<small>PAM e índice de choque aparecem aqui com PA e FC.</small>';
}
function vitalTile(k, l, u, vv) {
  const c = VCFG[k];
  if (vv[k] == null || vv[k] === '') {
    return `<button class="tile vtile off" data-von="${k}"><span class="vt-top"><span class="vt-dot"></span><span class="vt-l">${l}</span></span>
      <span class="vt-offl">Não aferido</span><span class="t-sub">Toque para aferir</span></button>`;
  }
  const sv = sevVital(k, vv[k]), n = vNum(vv[k]);
  const o2 = k === 'sat' ? `<div class="vt-o2" role="group" aria-label="SpO₂ medida em">${Object.entries(O2_SHORT).map(([id, t]) =>
    `<button class="vt-chip${(vSec().o2 || 'aa') === id ? ' on' : ''}" data-vo2="${id}">${t}</button>`).join('')}</div>` : '';
  return `<div class="tile vtile on${sv ? ' sev-' + sv : ''}" data-vk="${k}">
    <div class="vt-top"><span class="vt-dot"></span><span class="vt-l">${l}</span><span class="vt-ls">${VSHORT[k]} <small>${u}</small></span><span class="vt-tag"${vv._t[k] ? ' hidden' : ''}>padrão</span>
      <button class="vt-off" data-voff="${k}" aria-label="${l}: não aferido" title="Não aferido">×</button></div>
    <div class="vt-row"><button class="vt-b" data-vstep="${k}" data-dir="-1" aria-label="Diminuir ${l}">−</button>
      <span class="vt-in"><input id="vt-${k}" data-vt="${k}" type="text" inputmode="decimal" autocomplete="off" value="${esc(vv[k])}" aria-label="${l}"><em>${u}</em></span>
      <button class="vt-b" data-vstep="${k}" data-dir="1" aria-label="Aumentar ${l}">+</button></div>
    <input class="vt-range" type="range" data-vr="${k}" min="${c.min}" max="${c.max}" step="${c.step}" value="${isNaN(n) ? c.def : n}" aria-label="${l}, barra de ajuste">${o2}</div>`;
}
function vitalsView() {
  const vv = vState();
  return VITALS.map(([k, l, u]) => vitalTile(k, l, u, vv)).join('') +
    `<div class="tile calc" style="--d:2;--m:2" id="calc">${calcHTML(vv)}</div>` + contTile('Continuar', true, true, 2);
}

/* ---------- ajuste sem redesenhar a tela (não interrompe o botão pressionado) ---------- */
function syncTile(k, from) {
  const vv = vState(), tile = $(`#app .vtile[data-vk="${k}"]`);
  if (!tile) return;
  const inp = tile.querySelector('[data-vt]'), rng = tile.querySelector('[data-vr]');
  if (from !== 'input' && inp) inp.value = vv[k];
  if (from !== 'range' && rng) { const n = vNum(vv[k]); if (!isNaN(n)) rng.value = n; }
  const sv = sevVital(k, vv[k]);
  tile.classList.remove('sev-g', 'sev-y', 'sev-r');
  if (sv) tile.classList.add('sev-' + sv);
  const tag = tile.querySelector('.vt-tag'); if (tag) tag.hidden = !!vv._t[k];
  const c = $('#calc'); if (c) c.innerHTML = calcHTML(vv);
}
function vitalSet(k, val, from) { const vv = vState(); vv[k] = val; vv._t[k] = 1; syncTile(k, from); }
function vitalStep(k, mult) {
  const vv = vState(), c = VCFG[k];
  let n = vNum(vv[k]); if (isNaN(n)) n = c.def;
  vitalSet(k, vFmt(k, n + mult * c.step));
}
function vitalClick(d, e) {
  const vv = vState();
  if (d.vstep) { if (e.detail === 0) vitalStep(d.vstep, +d.dir); return true; } /* clique de mouse/toque já tratado no pointerdown */
  if (d.voff) { delete vv[d.voff]; delete vv._t[d.voff]; render(); return true; }
  if (d.von) { vv[d.von] = vFmt(d.von, VCFG[d.von].def); vv._t[d.von] = 1; render(); const i = $('#vt-' + d.von); if (i) i.focus(); return true; }
  if (d.vo2) { vSec().o2 = d.vo2; render(); return true; }
  return false;
}

let vRep = null;
function stopRep() { if (vRep) { clearTimeout(vRep); vRep = null; } }
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('[data-vstep]');
  if (!b || e.button > 0) return;
  e.preventDefault(); stopRep();
  const k = b.dataset.vstep, dir = +b.dataset.dir;
  let count = 0;
  const tick = () => { vitalStep(k, dir * (count >= 10 ? bigMult(k) : 1)); count++; vRep = setTimeout(tick, count === 1 ? 420 : 80); };
  tick();
});
['pointerup', 'pointercancel', 'blur'].forEach(ev => (ev === 'blur' ? window : document).addEventListener(ev, stopRep));

let wAcc = 0;
document.addEventListener('wheel', e => {
  const tile = e.target.closest && e.target.closest('.vtile.on');
  if (!tile || !fineMouse()) return;
  e.preventDefault();
  const raw = e.deltaY || e.deltaX, dy = e.deltaMode === 1 ? raw * 33 : e.deltaMode === 2 ? raw * 300 : raw;
  wAcc += dy;
  if (Math.abs(wAcc) < 50) return;
  const k = tile.dataset.vk, dir = wAcc > 0 ? -1 : 1;
  wAcc = 0;
  vitalStep(k, dir * (e.shiftKey ? bigMult(k) : 1));
}, { passive: false });

document.addEventListener('focusin', e => { if (e.target.dataset && e.target.dataset.vt) setTimeout(() => e.target.select(), 0); });
