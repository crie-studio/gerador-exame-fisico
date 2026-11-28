/* Gerador de Exame Físico — boneco, regiões e tipos de lesão
   Coordenadas no viewBox 0 0 160 392. Vista anterior: direita do paciente à esquerda da tela.
   Texto de região: {f} -> direita/esquerda, {m} -> direito/esquerdo (somem na linha média). */

const BODY_W = 160;
const REGIONS = [];

function mirrorShape(sh) {
  if (sh[0] === 'e') return ['e', BODY_W - sh[1], sh[2], sh[3], sh[4]];
  return ['r', BODY_W - sh[1] - sh[3], sh[2], sh[3], sh[4], sh[5]];
}
function addCentral(v, id, sh, seg, t, mid, sub, fixed) {
  REGIONS.push({ id: v + '_' + id, v, sh, seg, t, mid: mid || null, sub: sub || [], side: fixed ? null : 'auto' });
}
function addPair(v, id, sh, seg, t, sub) {
  const left = v === 'a' ? 'D' : 'E';
  const right = left === 'D' ? 'E' : 'D';
  REGIONS.push({ id: `${v}_${id}_${left}`, v, sh, seg, t, sub: sub || [], side: left });
  REGIONS.push({ id: `${v}_${id}_${right}`, v, sh: mirrorShape(sh), seg, t, sub: sub || [], side: right });
}

const TORSO_PATH = 'M65 66 H95 Q102 66 102 73 V128 H58 V73 Q58 66 65 66 Z';

/* ---------- Vista anterior ---------- */
addCentral('a', 'cab', ['e', 80, 30, 18, 22], 'cab', 'hemiface {f}', 'face', [
  'região frontal {f}', 'região temporal {f}', 'região parietal {f}', 'região orbitária {f}', 'região nasal',
  'região malar {f}', 'região zigomática {f}', 'lábio superior', 'lábio inferior', 'região mentoniana',
  'região mandibular {f}', 'pavilhão auricular {m}', 'couro cabeludo']);
addCentral('a', 'pes', ['r', 71, 52, 18, 13, 3], 'pesc', 'região cervical anterior {f}', 'região cervical anterior', [
  'região cervical {f} (zona I)', 'região cervical {f} (zona II)', 'região cervical {f} (zona III)',
  'região cervical lateral {f}', 'fossa supraclavicular {f}', 'região submandibular {f}']);
addCentral('a', 'tor', ['p', TORSO_PATH], 'tor', 'face anterior do hemitórax {m}', 'região esternal', [
  'região infraclavicular {f}', 'região clavicular {f}', 'região mamária {f}', 'região inframamária {f}',
  'região axilar {f}', 'região esternal', 'região precordial']);
[
  ['hcd', 'hipocôndrio direito'], ['epi', 'epigástrio'], ['hce', 'hipocôndrio esquerdo'],
  ['fd', 'flanco direito'], ['mes', 'mesogástrio'], ['fe', 'flanco esquerdo'],
  ['fid', 'fossa ilíaca direita'], ['hip', 'hipogástrio'], ['fie', 'fossa ilíaca esquerda']
].forEach(([id, t], i) => {
  const c = i % 3, r = Math.floor(i / 3), w = 44 / 3;
  addCentral('a', id, ['r', 58 + c * w + 0.5, 128.5 + r * 20, w - 1, 19, 2], 'abd', t, null,
    id === 'mes' ? ['região periumbilical', 'cicatriz umbilical'] : [], true);
});
addCentral('a', 'pel', ['p', 'M58 189 H102 L97 212 H63 Z'], 'pel', 'região inguinal {f}', 'região suprapúbica', [
  'região inguinal {f}', 'região suprapúbica', 'região pubiana', 'genitália externa', 'bolsa escrotal', 'períneo']);

/* ---------- Vista posterior ---------- */
addCentral('p', 'cab', ['e', 80, 30, 18, 22], 'cab', 'região occipital {f}', 'região occipital', [
  'região parietal {f}', 'região temporal {f}', 'região retroauricular {f}', 'couro cabeludo']);
addCentral('p', 'nuc', ['r', 71, 52, 18, 13, 3], 'pesc', 'região cervical posterior {f}', 'região cervical posterior (nuca)');
addCentral('p', 'dor', ['p', TORSO_PATH], 'dorso', 'região escapular {f}', 'região interescapular', [
  'região supraescapular {f}', 'região escapular {f}', 'região infraescapular {f}', 'região interescapular', 'região axilar posterior {f}']);
addCentral('p', 'lom', ['r', 58, 128.5, 44, 50, 3], 'dorso', 'região lombar {f}', 'região lombar (linha média)', [
  'região lombar {f}', 'ângulo costovertebral {m}', 'flanco {m}']);
addCentral('p', 'sac', ['p', 'M71 180 H89 L80 197 Z'], 'dorso', 'região sacral', null, ['região sacral', 'região coccígea'], true);
addPair('p', 'glu', ['e', 68, 200, 10, 13], 'pel', 'região glútea {f}', ['região perianal', 'sulco interglúteo']);

/* ---------- Membros (desenhados à esquerda da tela e espelhados) ---------- */
const LIMBS = [
  ['omb', ['e', 48, 76, 10, 10], 'mmss', 'ombro {m}', 'face posterior do ombro {m}',
    ['região deltoidea {f}', 'região clavicular {f}', 'axila {f}'], ['região deltoidea {f}', 'região escapular {f}']],
  ['bra', ['r', 33, 88, 14, 48, 7], 'mmss', 'face anterior do braço {m}', 'face posterior do braço {m}',
    ['face medial do braço {m}', 'face lateral do braço {m}', 'fossa cubital {f}'], ['face medial do braço {m}', 'face lateral do braço {m}', 'cotovelo {m}', 'região olecraniana {f}']],
  ['ant', ['r', 31, 140, 13, 50, 6], 'mmss', 'face anterior do antebraço {m}', 'face posterior do antebraço {m}',
    ['terço proximal do antebraço {m}', 'terço distal do antebraço {m}', 'face volar do punho {m}'], ['terço proximal do antebraço {m}', 'terço distal do antebraço {m}', 'face dorsal do punho {m}']],
  ['mao', ['e', 37, 204, 8, 12], 'mmss', 'palma da mão {f}', 'dorso da mão {f}',
    ['região tenar {f}', 'região hipotenar {f}', 'quirodáctilos da mão {f}', 'polegar {m}'], ['quirodáctilos da mão {f}', 'polegar {m}', 'região metacarpal {f}']],
  ['cox', ['r', 59, 216, 20, 70, 9], 'mmii', 'face anterior da coxa {f}', 'face posterior da coxa {f}',
    ['face medial da coxa {f}', 'face lateral da coxa {f}', 'terço proximal da coxa {f}', 'terço distal da coxa {f}'], ['face medial da coxa {f}', 'face lateral da coxa {f}']],
  ['joe', ['e', 69, 293, 9, 7], 'mmii', 'joelho {m}', 'região poplítea {f}',
    ['região patelar {f}', 'face medial do joelho {m}', 'face lateral do joelho {m}'], []],
  ['per', ['r', 61, 302, 16, 62, 7], 'mmii', 'face anterior da perna {f}', 'face posterior da perna {f}',
    ['região pré-tibial {f}', 'face medial da perna {f}', 'face lateral da perna {f}', 'tornozelo {m}', 'maléolo medial {m}', 'maléolo lateral {m}'],
    ['panturrilha {f}', 'tendão calcâneo {m}', 'tornozelo {m}']],
  ['pe', ['e', 69, 375, 10, 9], 'mmii', 'dorso do pé {m}', 'região calcânea {f}',
    ['pododáctilos do pé {m}', 'hálux {m}'], ['região plantar {f}', 'pododáctilos do pé {m}']]
];
LIMBS.forEach(([id, sh, seg, ta, tp, sa, sp]) => { addPair('a', id, sh, seg, ta, sa); addPair('p', id, sh, seg, tp, sp); });

/* ---------- Características (atributos) ----------
   Opção: [id, rótulo, texto]. {x} concorda com a lesão (o/a/os/as).
   m:1 múltipla · pre:1 vem logo após o nome · seg: só aparece nesses segmentos */
const ATTR = {
  bor: { l: 'Bordas', o: [['reg', 'Regulares', 'de bordas regulares'], ['irr', 'Irregulares', 'de bordas irregulares']] },
  pro: { l: 'Profundidade', o: [['sup', 'Superficial', 'superficial'], ['sc', 'Subcutâneo', 'atingindo tecido subcutâneo'],
    ['mus', 'Muscular', 'atingindo plano muscular'], ['tend', 'Exposição tendínea', 'com exposição tendínea'],
    ['oss', 'Exposição óssea', 'com exposição óssea'], ['pen', 'Penetrante', 'penetrante em cavidade']] },
  san: { l: 'Sangramento', o: [['sem', 'Sem sangramento', 'sem sangramento ativo'], ['dis', 'Discreto', 'com sangramento ativo discreto'],
    ['imp', 'Importante', 'com sangramento ativo importante'], ['pul', 'Pulsátil', 'com sangramento pulsátil']] },
  con: { l: 'Contaminação', o: [['lim', 'Limpo', 'de aspecto limp{x}'], ['cont', 'Contaminado', 'contaminad{x}'],
    ['ce', 'Corpo estranho', 'com corpo estranho'], ['suj', 'Sujidade', 'com sujidade grosseira']] },
  esc: { l: 'Aspecto', m: 1, o: [['lin', 'Linear', 'linear'], ['pla', 'Em placa', 'em placa'], ['cro', 'Com crosta', 'com crosta hemática']] },
  paf: { l: 'Características', m: 1, o: [['inv', 'Bordas invertidas', 'de bordas invertidas'], ['eve', 'Bordas evertidas', 'de bordas evertidas'],
    ['orla', 'Orla de contusão', 'com orla de contusão'], ['tat', 'Zona de tatuagem', 'com zona de tatuagem'], ['esf', 'Esfumaçamento', 'com zona de esfumaçamento']] },
  eto: { l: 'Orifício', o: [['ent', 'Aspecto de entrada', 'com características de orifício de entrada'],
    ['sai', 'Aspecto de saída', 'com características de orifício de saída'], ['ind', 'Indeterminado', 'sem características definidas de entrada ou saída']] },
  evi: { l: 'Cavidade abdominal', seg: ['abd', 'pel', 'dorso'], o: [['sem', 'Sem evisceração', 'sem evisceração'],
    ['omc', 'Omentocele', 'com omentocele'], ['evi', 'Evisceração', 'com evisceração']] },
  sop: { l: 'Tórax', seg: ['tor', 'dorso'], o: [['nao', 'Não aspirativa', 'não aspirativ{x}'], ['asp', 'Aspirativa', 'aspirativ{x} (soprante)']] },
  hem: { l: 'Características', m: 1, o: [['ten', 'Tenso', 'tens{x}'], ['flu', 'Flutuante', 'flutuante'],
    ['nexp', 'Não expansivo', 'não expansiv{x}'], ['exp', 'Expansivo', 'expansiv{x}'], ['pul', 'Pulsátil', 'pulsátil']] },
  cor: { l: 'Coloração', o: [['vio', 'Violácea', 'de coloração violácea'], ['ave', 'Avermelhada', 'de coloração avermelhada'],
    ['ver', 'Esverdeada', 'de coloração esverdeada'], ['ama', 'Amarelada', 'de coloração amarelada']] },
  cnt: { l: 'Achados', m: 1, o: [['ede', 'Edema', 'com edema'], ['dor', 'Dor à palpação', 'com dor à palpação'], ['hip', 'Hiperemia', 'com hiperemia']] },
  fra: { l: 'Achados', m: 1, o: [['sug', 'Sugestiva de fratura', 'sugestiva de fratura'], ['cre', 'Crepitação', 'com crepitação óssea'],
    ['mob', 'Mobilidade anormal', 'com mobilidade anormal'], ['enc', 'Encurtamento', 'com encurtamento do membro'],
    ['rot', 'Rotação', 'com rotação do membro'], ['dor', 'Dor à mobilização', 'com dor à mobilização']] },
  nv: { l: 'Neurovascular distal', m: 1, seg: ['mmss', 'mmii'], o: [['pp', 'Pulso presente', 'pulso distal presente'],
    ['pa', 'Pulso ausente', 'pulso distal ausente'], ['pe', 'Perfusão preservada', 'perfusão distal preservada'],
    ['ds', 'Déficit sensitivo', 'com déficit sensitivo distal'], ['dm', 'Déficit motor', 'com déficit motor distal']] },
  qgr: { l: 'Grau', pre: 1, o: [['1', '1º grau', 'de 1º grau'], ['2s', '2º grau superficial', 'de 2º grau superficial'],
    ['2p', '2º grau profundo', 'de 2º grau profundo'], ['3', '3º grau', 'de 3º grau']] },
  qas: { l: 'Aspecto', m: 1, o: [['fi', 'Flictenas íntegras', 'com flictenas íntegras'], ['fr', 'Flictenas rotas', 'com flictenas rotas'],
    ['ros', 'Leito rosado', 'com leito rosado e úmido'], ['pal', 'Leito pálido', 'com leito pálido'], ['esc', 'Escara', 'com escara'],
    ['cir', 'Circunferencial', 'circunferencial']] },
  amp: { l: 'Extensão', pre: 1, o: [['par', 'Parcial', 'parcial'], ['tot', 'Total', 'total']] },
  ani: { l: 'Agente', o: [['cao', 'Cão', 'provocad{x} por cão'], ['gat', 'Gato', 'provocad{x} por gato'], ['hum', 'Humana', 'provocad{x} por humano']] },
  cti: { l: 'Tipo', pre: 1, o: [['cir', 'Cirúrgica', 'cirúrgica'], ['tra', 'Traumática', 'traumática']] },
  cas: { l: 'Aspecto', o: [['boa', 'Bom aspecto', 'de bom aspecto'], ['hip', 'Hipertrófica', 'hipertrófica'],
    ['que', 'Queloide', 'queloideana'], ['flo', 'Sinais flogísticos', 'com sinais flogísticos']] }
};

/* Tipos: [id, rótulo, singular, plural (múltiplas), gênero, atributos, opções] */
const LESION_TYPES = [
  ['esc', 'Escoriação', 'Escoriação', 'Múltiplas escoriações', 'f', ['esc', 'san']],
  ['fcc', 'Corto-contuso', 'Ferimento corto-contuso', 'Múltiplos ferimentos corto-contusos', 'm', ['bor', 'pro', 'san', 'con']],
  ['hem', 'Hematoma', 'Hematoma', 'Múltiplos hematomas', 'm', ['hem']],
  ['equ', 'Equimose', 'Equimose', 'Múltiplas equimoses', 'f', ['cor']],
  ['cnt', 'Contusão / edema', 'Área de contusão', 'Múltiplas áreas de contusão', 'f', ['cnt']],
  ['flc', 'Lacerocontuso', 'Ferimento lacerocontuso', 'Múltiplos ferimentos lacerocontusos', 'm', ['bor', 'pro', 'san', 'con']],
  ['fin', 'Inciso', 'Ferimento inciso', 'Múltiplos ferimentos incisos', 'm', ['pro', 'san', 'con']],
  ['fpi', 'Perfuroinciso (FAB)', 'Ferimento perfuroinciso', 'Múltiplos ferimentos perfuroincisos', 'm', ['san', 'evi', 'sop']],
  ['fpc', 'Perfurocontuso (PAF)', 'Ferimento perfurocontuso', 'Múltiplos ferimentos perfurocontusos', 'm', ['eto', 'paf', 'san', 'evi', 'sop'], { diam: 1 }],
  ['def', 'Deformidade', 'Deformidade', 'Múltiplas deformidades', 'f', ['fra', 'nv'], { nosize: 1 }],
  ['fex', 'Fratura exposta', 'Fratura exposta', 'Múltiplas fraturas expostas', 'f', ['san', 'con', 'nv']],
  ['que', 'Queimadura', 'Queimadura', 'Múltiplas queimaduras', 'f', ['qgr', 'qas']],
  ['avu', 'Avulsão / desenluvamento', 'Lesão por avulsão (desenluvamento)', 'Múltiplas lesões por avulsão', 'f', ['pro', 'san', 'con']],
  ['mor', 'Mordedura', 'Lesão por mordedura', 'Múltiplas lesões por mordedura', 'f', ['ani', 'pro', 'san']],
  ['amp', 'Amputação traumática', 'Amputação traumática', 'Amputações traumáticas', 'f', ['amp', 'san', 'nv'], { nosize: 1 }],
  ['cic', 'Cicatriz', 'Cicatriz', 'Múltiplas cicatrizes', 'f', ['cti', 'cas']],
  ['dor', 'Dor à palpação', 'Dor à palpação', 'Dor à palpação', 'f', [], { nosize: 1, nomulti: 1 }]
].map(([id, l, s, p, g, at, f]) => Object.assign({ id, l, s, p, g, at }, f || {}));

const SIZE_CHIPS = ['0,5', '1', '2', '3', '5', '10'];
