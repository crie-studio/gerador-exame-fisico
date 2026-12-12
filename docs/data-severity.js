/* Gerador de Exame Físico — cores de apoio à escolha
   g = verde (normal) · y = amarelo (alterado) · r = vermelho (grave) · n = neutro (local, conduta, descrição)
   Regra: opção normal da pergunta = verde; as demais = amarelo; as listas abaixo ajustam.
   Chave: 'seção.grupo.opção' — '*' vale para qualquer seção ou opção. */

const SEV_RED = [
  'geral.eg.meg', 'geral.eg.gr', 'geral.cons.tor', 'geral.cons.com', 'geral.cor.3', 'geral.cor.4', 'geral.hid.3', 'geral.hid.4',
  'geral.cia.c', 'geral.tem.h', 'geral.resp.dis', 'geral.perf.l', 'geral.out.tox',
  'x.hem.torn', 'x.hem.at', 'a.via.c', 'a.ach.ce', 'a.ach.que', 'a.ach.est',
  '*.traq.dd', '*.traq.de', '*.mv.ad', '*.mv.ae', '*.perc.hd', '*.perc.he', 'b.ext.asp', 'b.ext.ins',
  'c.pele.f', 'c.pul.f', 'c.pul.a', 'c.jug.s', 'c.pel.i', 'c.fast.p',
  '*.pup.ad', '*.pup.ae', '*.pup.mid', '*.def.hd', '*.def.he', '*.def.pl', '*.def.tp',
  'e.dor.g', 'e.tr.s', 'e.tr.t', 'e.tr.p', 'e.gen.ur',
  'cp.cra.af', 'cp.bas.otl', 'cp.bas.ril', 'ar.tor.i', 'ar.esf.mus', 'ar.esf.ban', 'ar.esf.par', 'acv.bul.a',
  'abd.ins.cin', 'abd.ins.cul', 'abd.ins.gt', 'abd.rha.as', 'abd.rha.me', 'abd.per.jo', 'abd.ton.di', 'abd.ton.t',
  'her.car.irr', 'her.car.est', 'tr.amp.m', 'tr.luv.me',
  'fo.asp.pur', 'fo.asp.dei', 'fo.asp.evi', 'fo.dre.hem', 'fo.dre.bil', 'fo.dre.ent', 'fo.dre.pur', 'fo.ost.i',
  'ext.pul.x', 'neuro.men.r'
];
const SEV_GREEN = [
  '*.perc.cl', 'c.fast.n', 'e.tr.n', 'cp.oro.n', 'her.car.red', 'tr.luv.s', 'tr.pros.n',
  'fo.dre.ser', 'fo.dre.sem', 'fo.ost.f', 'ext.tem.n', 'neuro.men.n'
];
const SEV_NEUTRAL = [
  'geral.cons.sed', 'geral.resp.vm', 'geral.out.obe', 'geral.out.ans', 'sv.o2.*', 'a.via.iot', 'a.via.cri', 'a.col.*',
  'c.pel.c', 'e.dor.na', 'abd.for.g', 'abd.for.e', 'abd.for.a', 'abd.cic.*', 'her.car.val', 'her.car.tos', 'tr.amp.v', 'fo.inc.*'
];
const SEV_TRI_RED = ['abd.sin.db', 'abd.sin.blu'];

const SEV_MAP = {};
SEV_NEUTRAL.forEach(k => { SEV_MAP[k] = 'n'; });
SEV_GREEN.forEach(k => { SEV_MAP[k] = 'g'; });
SEV_RED.forEach(k => { SEV_MAP[k] = 'r'; });

function sevOpt(sid, g, o) {
  for (const k of [`${sid}.${g.id}.${o.id}`, `*.${g.id}.${o.id}`, `${sid}.${g.id}.*`]) if (SEV_MAP[k]) return SEV_MAP[k];
  if (g.x || g.k === 'grid') return 'n';
  const d = defVal(g);
  if (o.ex || (Array.isArray(d) ? d.includes(o.id) : d === o.id)) return 'g';
  return 'y';
}
function sevTri(sid, g, o, st) {
  if (!st) return 'n';
  if (st === 'neg') return 'g';
  return SEV_TRI_RED.includes(`${sid}.${g.id}.${o.id}`) ? 'r' : 'y';
}

/* Glasgow */
function sevGcs(k, v) {
  if (v === 'T') return 'n';
  const top = { o: 4, v: 5, m: 6 }[k];
  if (+v === top) return 'g';
  if (+v === 1 || (k === 'm' && +v <= 3)) return 'r';
  return 'y';
}
function sevGcsTotal(n, t) { return t ? 'n' : n >= 15 ? 'g' : n >= 9 ? 'y' : 'r'; }

/* Sinais vitais de adulto: [vermelho abaixo de, amarelo abaixo de, verde até, vermelho a partir de] */
const VITAL_RANGES = {
  pas: [90, 100, 159, 180], pad: [50, 60, 89, 110], fc: [50, 60, 100, 121], fr: [10, 12, 20, 30],
  sat: [90, 95, 101, 999], tax: [35, 36, 37.7, 39], hgt: [54, 70, 179, 250], eva: [-1, 0, 3, 7]
};
function sevVital(k, raw) {
  const n = parseFloat(String(raw || '').replace(',', '.'));
  const R = VITAL_RANGES[k];
  if (isNaN(n) || !R) return '';
  if (n < R[0]) return 'r';
  if (n < R[1]) return 'y';
  if (n <= R[2]) return 'g';
  return n < R[3] ? 'y' : 'r';
}
const sevShock = si => si >= 1 ? 'r' : si >= 0.9 ? 'y' : 'g';

/* Lesões */
const SEV_LES_RED = ['fpi', 'fpc', 'fex', 'amp'];
const SEV_ATTR_NEUTRAL = ['bor', 'cor', 'esc', 'cti', 'ani', 'amp', 'eto', 'paf'];
const SEV_ATTR = {
  g: ['san.sem', 'evi.sem', 'sop.nao', 'nv.pp', 'nv.pe', 'con.lim', 'hem.nexp', 'pro.sup', 'qgr.1', 'cas.boa'],
  r: ['san.imp', 'san.pul', 'evi.evi', 'evi.omc', 'sop.asp', 'nv.pa', 'nv.ds', 'nv.dm', 'hem.exp', 'hem.pul',
    'pro.tend', 'pro.oss', 'pro.pen', 'qgr.2p', 'qgr.3', 'qas.cir', 'qas.esc']
};
const sevLesType = id => id === 'cic' ? 'n' : SEV_LES_RED.includes(id) ? 'r' : 'y';
function sevAttr(k, oid) {
  const key = `${k}.${oid}`;
  if (SEV_ATTR.r.includes(key)) return 'r';
  if (SEV_ATTR.g.includes(key)) return 'g';
  return SEV_ATTR_NEUTRAL.includes(k) ? 'n' : 'y';
}
function sevLesion(l) {
  if (sevLesType(l.type) === 'r') return 'r';
  const red = Object.entries(l.at || {}).some(([k, v]) => [].concat(v || []).some(id => sevAttr(k, id) === 'r'));
  return red ? 'r' : sevLesType(l.type);
}
