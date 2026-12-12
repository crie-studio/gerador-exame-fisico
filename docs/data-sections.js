/* Gerador de Exame Físico — seções e modos
   Opção: [id, rótulo do botão, texto por extenso, texto abreviado?, exclusiva?]
   Tokens no texto: {o} -> o/a conforme o sexo do paciente
                    { em :grupo} -> " em " + itens escolhidos no grupo (some se vazio)
   Grupo: m:1 múltipla escolha · d: padrão normal · if:[grupo, 'id|id' ou '*'] · x:1 só referência
          k: 'tri' (sinais +/-), 'gcs', 'vitals', 'num', 'grid', 'map' (boneco) · pfx:1 vai no título */

const G = {};

G.traq = { id: 'traq', l: 'Traqueia', d: 'c', o: [
  ['c', 'Centrada', 'traqueia centrada'],
  ['dd', 'Desviada p/ D', 'traqueia desviada para a direita'],
  ['de', 'Desviada p/ E', 'traqueia desviada para a esquerda']] };

G.jug = { id: 'jug', l: 'Jugulares', d: 'n', o: [
  ['n', 'Sem TJP', 'sem turgência jugular patológica', 'sem TJP'],
  ['s', 'TJP presente', 'turgência jugular patológica a 45°', 'TJP a 45°']] };

G.exp = { id: 'exp', l: 'Expansibilidade', d: 'n', o: [
  ['n', 'Preservada', 'expansibilidade preservada e simétrica'],
  ['rd', 'Reduzida D', 'expansibilidade reduzida à direita'],
  ['re', 'Reduzida E', 'expansibilidade reduzida à esquerda'],
  ['rb', 'Reduzida bilateral', 'expansibilidade reduzida bilateralmente']] };

G.mv = { id: 'mv', l: 'Murmúrio vesicular', d: 'n', o: [
  ['n', 'Presente bilateral', 'murmúrio vesicular presente e simétrico bilateralmente', 'MV+ bilateralmente'],
  ['dd', 'Diminuído D', 'murmúrio vesicular diminuído em hemitórax direito', 'MV diminuído em HTD'],
  ['de', 'Diminuído E', 'murmúrio vesicular diminuído em hemitórax esquerdo', 'MV diminuído em HTE'],
  ['ad', 'Abolido D', 'murmúrio vesicular abolido em hemitórax direito', 'MV abolido em HTD'],
  ['ae', 'Abolido E', 'murmúrio vesicular abolido em hemitórax esquerdo', 'MV abolido em HTE'],
  ['dg', 'Diminuído global', 'murmúrio vesicular diminuído globalmente', 'MV diminuído globalmente']] };

G.perc = { id: 'perc', l: 'Percussão', o: [
  ['cl', 'Claro pulmonar', 'som claro pulmonar à percussão'],
  ['md', 'Macicez D', 'macicez à percussão em base direita'],
  ['me', 'Macicez E', 'macicez à percussão em base esquerda'],
  ['hd', 'Hipertimpanismo D', 'hipertimpanismo em hemitórax direito'],
  ['he', 'Hipertimpanismo E', 'hipertimpanismo em hemitórax esquerdo']] };

G.gcs = { id: 'gcs', k: 'gcs', l: 'Escala de Glasgow', d: { o: 4, v: 5, m: 6 } };

G.pup = { id: 'pup', l: 'Pupilas', d: 'ifr', o: [
  ['ifr', 'Isocóricas e fotorreagentes', 'pupilas isocóricas e fotorreagentes', 'PIFR'],
  ['ad', 'Anisocoria D > E', 'pupilas anisocóricas (D > E)', 'anisocoria D > E'],
  ['ae', 'Anisocoria E > D', 'pupilas anisocóricas (E > D)', 'anisocoria E > D'],
  ['mid', 'Midríase bilateral', 'pupilas midriáticas e não fotorreagentes'],
  ['mio', 'Mióticas', 'pupilas mióticas']] };

G.def = { id: 'def', l: 'Déficit focal', d: 'sem', o: [
  ['sem', 'Sem déficits', 'sem déficits motores ou sensitivos focais', 'sem déficits focais'],
  ['hd', 'Hemiparesia D', 'hemiparesia à direita'],
  ['he', 'Hemiparesia E', 'hemiparesia à esquerda'],
  ['pp', 'Paraparesia', 'paraparesia'],
  ['pl', 'Paraplegia', 'paraplegia'],
  ['tp', 'Tetraparesia', 'tetraparesia']] };

const SECTIONS = [
{ id: 'geral', t: 'Ectoscopia', p: ['Ectoscopia:', 'Ectoscopia:'], g: [
  { id: 'eg', l: 'Estado geral', d: 'beg', o: [
    ['beg', 'BEG', 'bom estado geral', 'BEG'], ['reg', 'REG', 'regular estado geral', 'REG'],
    ['meg', 'MEG', 'mau estado geral', 'MEG'], ['gr', 'Grave', 'estado geral grave']] },
  { id: 'cons', l: 'Consciência', d: 'lote', o: [
    ['lote', 'LOTE', 'lúcid{o} e orientad{o} em tempo e espaço', 'LOTE'], ['des', 'Desorientado', 'desorientad{o}'],
    ['conf', 'Confuso', 'confus{o}'], ['son', 'Sonolento', 'sonolent{o}'], ['tor', 'Torporoso', 'torporos{o}'],
    ['com', 'Comatoso', 'comatos{o}'], ['sed', 'Sedado', 'sedad{o}'], ['agi', 'Agitado', 'agitad{o}']] },
  { id: 'cor', l: 'Coloração', d: 'c', o: [
    ['c', 'Corado', 'corad{o}'], ['1', 'Hipocorado +', 'hipocorad{o} (+/4+)'], ['2', '++', 'hipocorad{o} (++/4+)'],
    ['3', '+++', 'hipocorad{o} (+++/4+)'], ['4', '++++', 'hipocorad{o} (++++/4+)']] },
  { id: 'hid', l: 'Hidratação', d: 'h', o: [
    ['h', 'Hidratado', 'hidratad{o}'], ['1', 'Desidratado +', 'desidratad{o} (+/4+)'], ['2', '++', 'desidratad{o} (++/4+)'],
    ['3', '+++', 'desidratad{o} (+++/4+)'], ['4', '++++', 'desidratad{o} (++++/4+)']] },
  { id: 'ict', l: 'Icterícia', d: 'a', o: [
    ['a', 'Anictérico', 'anictéric{o}'], ['1', 'Ictérico +', 'ictéric{o} (+/4+)'], ['2', '++', 'ictéric{o} (++/4+)'],
    ['3', '+++', 'ictéric{o} (+++/4+)'], ['4', '++++', 'ictéric{o} (++++/4+)']] },
  { id: 'cia', l: 'Cianose', d: 'a', o: [
    ['a', 'Acianótico', 'acianótic{o}'], ['c', 'Cianose central', 'com cianose central'],
    ['p', 'Cianose periférica', 'com cianose de extremidades']] },
  { id: 'tem', l: 'Temperatura', d: 'a', o: [
    ['a', 'Afebril', 'afebril'], ['f', 'Febril', 'febril'], ['h', 'Hipotérmico', 'hipotérmic{o}']] },
  { id: 'resp', l: 'Respiração', d: 'aa', o: [
    ['aa', 'Eupneico em AA', 'eupneic{o} em ar ambiente', 'eupneic{o} em AA'],
    ['o2', 'Eupneico com O₂', 'eupneic{o} com O₂ suplementar'], ['taq', 'Taquipneico', 'taquipneic{o}'],
    ['dis', 'Dispneico', 'dispneic{o}'], ['vm', 'VM via TOT', 'em ventilação mecânica por tubo orotraqueal', 'em VM via TOT']] },
  { id: 'perf', l: 'Perfusão', d: 'n', o: [
    ['n', 'TEC < 3 s', 'perfusão periférica preservada (TEC < 3 s)', 'TEC < 3 s'],
    ['l', 'TEC > 3 s', 'perfusão periférica lentificada (TEC > 3 s)', 'TEC > 3 s']] },
  { id: 'out', l: 'Outros', m: 1, o: [
    ['dor', 'Fácies de dor', 'fácies de dor'], ['tox', 'Fácies toxêmica', 'fácies toxêmica'],
    ['ans', 'Ansioso', 'ansios{o}'], ['ema', 'Emagrecido', 'emagrecid{o}'], ['obe', 'Obeso', 'obes{o}'],
    ['ana', 'Anasarca', 'com edema generalizado (anasarca)']] }
] },

{ id: 'sv', t: 'Sinais vitais', p: ['Sinais vitais:', 'SSVV:'], vitals: 1, g: [
  { id: 'v', k: 'vitals' },
  { id: 'o2', l: 'SpO₂ medida em', x: 1, d: 'aa', o: [
    ['aa', 'Ar ambiente', 'em ar ambiente', 'em AA'], ['cn', 'Cateter nasal', 'em cateter nasal de O₂', 'em CN de O₂'],
    ['ma', 'Máscara', 'em máscara de O₂'], ['vm', 'Ventilação mecânica', 'em ventilação mecânica', 'em VM']] }
] },

{ id: 'x', t: 'X · Hemorragia exsanguinante', p: ['X:', 'X:'], g: [
  { id: 'hem', l: 'Hemorragia externa', d: 'sem', o: [
    ['sem', 'Ausente', 'sem hemorragia externa exsanguinante'],
    ['comp', 'Controlada com compressão', 'hemorragia externa exsanguinante{ em :xloc}, controlada com compressão direta'],
    ['torn', 'Controlada com torniquete', 'hemorragia externa exsanguinante{ em :xloc}, controlada com torniquete'],
    ['at', 'Ativa', 'hemorragia externa exsanguinante ativa{ em :xloc}']] },
  { id: 'xloc', l: 'Local', m: 1, x: 1, if: ['hem', 'comp|torn|at'], o: [
    ['msd', 'MSD', 'membro superior direito', 'MSD'], ['mse', 'MSE', 'membro superior esquerdo', 'MSE'],
    ['mid', 'MID', 'membro inferior direito', 'MID'], ['mie', 'MIE', 'membro inferior esquerdo', 'MIE'],
    ['cer', 'Cervical', 'região cervical'], ['axd', 'Axilar D', 'região axilar direita'], ['axe', 'Axilar E', 'região axilar esquerda'],
    ['ind', 'Inguinal D', 'região inguinal direita'], ['ine', 'Inguinal E', 'região inguinal esquerda'], ['cc', 'Couro cabeludo', 'couro cabeludo']] }
] },

{ id: 'a', t: 'A · Via aérea', p: ['A:', 'A:'], g: [
  { id: 'via', l: 'Via aérea', d: 'p', o: [
    ['p', 'Pérvia', 'via aérea pérvia, fala sem dificuldade'], ['r', 'Com ruídos', 'via aérea com ruídos (roncos/gorgolejo)'],
    ['c', 'Comprometida', 'via aérea comprometida'], ['iot', 'IOT', 'via aérea definitiva (intubação orotraqueal)', 'IOT (via aérea definitiva)'],
    ['cri', 'Cricotireoidostomia', 'via aérea cirúrgica (cricotireoidostomia)']] },
  { id: 'ach', l: 'Achados', m: 1, o: [
    ['san', 'Sangue em cavidade oral', 'sangue em cavidade oral'], ['ce', 'Corpo estranho', 'corpo estranho em cavidade oral'],
    ['fac', 'Trauma de face', 'trauma de face'], ['que', 'Queimadura de VA', 'sinais de queimadura de via aérea (vibrissas chamuscadas, fuligem)'],
    ['rou', 'Rouquidão', 'rouquidão'], ['est', 'Estridor', 'estridor']] },
  { id: 'col', l: 'Coluna cervical', o: [
    ['col', 'Colar em posição', 'colar cervical em posição'], ['rmc', 'Restrição de movimento', 'com restrição de movimento da coluna cervical'],
    ['sem', 'Sem colar', 'sem colar cervical']] }
] },

{ id: 'b', t: 'B · Ventilação', p: ['B:', 'B:'], g: [
  G.traq, G.exp, G.mv, G.perc,
  { id: 'ext', l: 'Parede torácica', m: 1, d: ['sem'], o: [
    ['sem', 'Sem enfisema', 'sem enfisema subcutâneo', null, 1], ['enf', 'Enfisema subcutâneo', 'enfisema subcutâneo'],
    ['cre', 'Crepitação costal', 'crepitação de arcos costais'], ['dor', 'Dor costal', 'dor à palpação de arcos costais'],
    ['asp', 'Ferida aspirativa', 'ferida torácica aspirativa'], ['ins', 'Tórax instável', 'tórax instável (movimento paradoxal)']] }
] },

{ id: 'c', t: 'C · Circulação', p: ['C:', 'C:'], g: [
  { id: 'pele', l: 'Pele / TEC', d: 'n', o: [
    ['n', 'TEC < 2 s', 'pele quente, tempo de enchimento capilar < 2 s', 'TEC < 2 s'],
    ['l', 'TEC > 2 s', 'tempo de enchimento capilar > 2 s', 'TEC > 2 s'],
    ['f', 'Fria e pegajosa', 'pele fria, pálida e pegajosa']] },
  { id: 'pul', l: 'Pulsos', d: 'n', o: [
    ['n', 'Cheios e simétricos', 'pulsos radiais cheios e simétricos'], ['f', 'Finos', 'pulsos finos e rápidos'],
    ['a', 'Radial ausente', 'pulsos radiais ausentes, carotídeos presentes']] },
  G.jug,
  { id: 'pel', l: 'Pelve', d: 'e', o: [
    ['e', 'Estável', 'pelve estável'], ['i', 'Instável', 'pelve instável à compressão'], ['c', 'Cinta pélvica', 'cinta pélvica em posição']] },
  { id: 'fast', l: 'FAST', o: [
    ['n', 'Negativo', 'FAST negativo'], ['p', 'Positivo', 'FAST positivo{ em :fl}'], ['i', 'Indeterminado', 'FAST indeterminado']] },
  { id: 'fl', l: 'Janela positiva', m: 1, x: 1, if: ['fast', 'p'], o: [
    ['hr', 'Hepatorrenal', 'espaço hepatorrenal'], ['er', 'Esplenorrenal', 'espaço esplenorrenal'],
    ['pv', 'Pelve', 'pelve'], ['pc', 'Pericárdio', 'saco pericárdico']] }
] },

{ id: 'd', t: 'D · Neurológico', p: ['D:', 'D:'], g: [G.gcs, G.pup, G.def] },

{ id: 'e', t: 'E · Exposição', p: ['E:', 'E:'], g: [
  { id: 'map', k: 'map', l: 'Lesões', none: 'sem outras lesões aparentes à exposição' },
  { id: 'dor', l: 'Dorso (log-roll)', d: 'n', o: [
    ['n', 'Sem dor ou degraus', 'dorso sem degraus ou dor à palpação de processos espinhosos (log-roll)', 'log-roll sem degraus ou dor em processos espinhosos'],
    ['d', 'Dor em coluna', 'dor à palpação de processos espinhosos{ em :cl}'], ['g', 'Degrau palpável', 'degrau palpável{ em :cl}'],
    ['na', 'Não avaliado', 'dorso não avaliado']] },
  { id: 'cl', l: 'Segmento', m: 1, x: 1, if: ['dor', 'd|g'], o: [
    ['c', 'Cervical', 'coluna cervical'], ['t', 'Torácica', 'coluna torácica'], ['l', 'Lombar', 'coluna lombar'], ['s', 'Sacral', 'região sacral']] },
  { id: 'tr', l: 'Toque retal', o: [
    ['n', 'Sem alterações', 'toque retal com tônus esfincteriano preservado, sem sangue em dedo de luva', 'TR com tônus preservado, sem sangue em dedo de luva'],
    ['s', 'Sangue em luva', 'toque retal com sangue em dedo de luva'], ['t', 'Tônus reduzido', 'toque retal com tônus esfincteriano reduzido'],
    ['p', 'Próstata elevada', 'próstata elevada ao toque retal']] },
  { id: 'gen', l: 'Períneo / genitália', m: 1, o: [
    ['sem', 'Sem uretrorragia', 'sem sangue em meato uretral', null, 1], ['ur', 'Uretrorragia', 'sangue em meato uretral'],
    ['hp', 'Hematoma perineal', 'hematoma perineal'], ['he', 'Hematoma escrotal', 'hematoma escrotal']] }
] },

{ id: 'cp', t: 'Cabeça e pescoço', p: ['Cabeça e pescoço:', 'CP:'], g: [
  { id: 'cra', l: 'Crânio e face', d: 'n', o: [
    ['n', 'Sem deformidades', 'crânio e face sem deformidades'], ['af', 'Afundamento', 'com afundamento de calota craniana'],
    ['in', 'Instabilidade de face', 'com instabilidade de face à palpação']] },
  { id: 'bas', l: 'Sinais de trauma', m: 1, o: [
    ['bat', 'Battle', 'sinal de Battle'], ['gua', 'Guaxinim', 'equimose periorbitária bilateral (sinal do guaxinim)'],
    ['oto', 'Otorragia', 'otorragia'], ['otl', 'Otoliquorreia', 'otoliquorreia'], ['rin', 'Rinorragia', 'rinorragia'], ['ril', 'Rinoliquorreia', 'rinoliquorreia']] },
  { id: 'oro', l: 'Orofaringe', o: [
    ['n', 'Sem alterações', 'orofaringe sem alterações'], ['h', 'Hiperemiada', 'orofaringe hiperemiada'], ['s', 'Mucosa seca', 'mucosa oral seca']] },
  { id: 'lin', l: 'Linfonodos', d: 'n', o: [
    ['n', 'Sem linfonodomegalias', 'sem linfonodomegalias cervicais palpáveis', 'sem linfonodomegalias'],
    ['s', 'Linfonodomegalia', 'linfonodomegalia cervical palpável']] },
  { id: 'tir', l: 'Tireoide', d: 'n', o: [
    ['n', 'Sem alterações', 'tireoide de volume normal, sem nódulos palpáveis', 'tireoide sem alterações'],
    ['b', 'Bócio', 'bócio difuso'], ['nod', 'Nódulo', 'nódulo tireoidiano palpável']] },
  G.traq, G.jug
] },

{ id: 'ar', t: 'Aparelho respiratório', p: ['Aparelho respiratório:', 'AR:'], g: [
  { id: 'tor', l: 'Tórax', d: 's', o: [
    ['s', 'Simétrico', 'tórax simétrico'], ['a', 'Assimétrico', 'tórax assimétrico'], ['i', 'Instável', 'tórax instável (movimento paradoxal)']] },
  G.exp, G.mv,
  { id: 'ra', l: 'Ruídos adventícios', m: 1, d: ['sem'], suf: '{ em :ral}', o: [
    ['sem', 'Sem RA', 'sem ruídos adventícios', 'sem RA', 1], ['cre', 'Crepitantes', 'estertores crepitantes', 'crepitantes'],
    ['sub', 'Subcrepitantes', 'estertores subcrepitantes', 'subcrepitantes'], ['sib', 'Sibilos', 'sibilos'],
    ['ron', 'Roncos', 'roncos'], ['atr', 'Atrito pleural', 'atrito pleural']] },
  { id: 'ral', l: 'Localização', m: 1, x: 1, if: ['ra', '*'], o: [
    ['b', 'Bases', 'bases'], ['bd', 'Base D', 'base direita'], ['be', 'Base E', 'base esquerda'],
    ['tm', 'Terços médios', 'terços médios'], ['ap', 'Ápices', 'ápices'], ['dif', 'Difusos', 'todo o tórax']] },
  { id: 'esf', l: 'Esforço', m: 1, o: [
    ['tir', 'Tiragem', 'tiragem intercostal'], ['mus', 'Musculatura acessória', 'uso de musculatura acessória'],
    ['ban', 'BAN', 'batimento de asa de nariz'], ['par', 'Respiração paradoxal', 'respiração paradoxal']] },
  G.perc
] },

{ id: 'acv', t: 'Aparelho cardiovascular', p: ['Aparelho cardiovascular:', 'ACV:'], g: [
  { id: 'rit', l: 'Ritmo', d: 'r2', o: [
    ['r2', 'RCR em 2T', 'ritmo cardíaco regular em 2 tempos', 'RCR em 2T'], ['ir', 'Irregular', 'ritmo cardíaco irregular', 'RCI'],
    ['r3', 'RCR em 3T', 'ritmo cardíaco regular em 3 tempos', 'RCR em 3T']] },
  { id: 'bul', l: 'Bulhas', d: 'n', o: [
    ['n', 'Normofonéticas', 'bulhas normofonéticas', 'BNF'], ['h', 'Hipofonéticas', 'bulhas hipofonéticas', 'BHF'],
    ['a', 'Abafadas', 'bulhas abafadas']] },
  { id: 'sop', l: 'Sopros', d: 'n', o: [
    ['n', 'Sem sopros', 'sem sopros'], ['s', 'Sistólico', 'sopro sistólico'], ['d', 'Diastólico', 'sopro diastólico']] }
] },

{ id: 'abd', t: 'Abdome', p: ['Abdome:', 'ABD:'], g: [
  { id: 'for', l: 'Forma', d: 'p', o: [
    ['p', 'Plano', 'plano'], ['g', 'Globoso', 'globoso'], ['e', 'Escavado', 'escavado'], ['d', 'Distendido', 'distendido'], ['a', 'Em avental', 'em avental']] },
  { id: 'cic', l: 'Cicatrizes / estomas', m: 1, o: [
    ['med', 'Laparotomia mediana', 'cicatriz de laparotomia mediana'], ['pf', 'Pfannenstiel', 'cicatriz de Pfannenstiel'],
    ['mcb', 'McBurney', 'cicatriz de McBurney'], ['koc', 'Subcostal', 'cicatriz subcostal (Kocher)'],
    ['vl', 'Videolaparoscopia', 'cicatrizes de portais de videolaparoscopia'], ['ost', 'Ostomia', 'ostomia']] },
  { id: 'ins', l: 'Inspeção', m: 1, o: [
    ['cin', 'Sinal do cinto', 'equimose em faixa (sinal do cinto de segurança)'], ['cul', 'Cullen', 'sinal de Cullen'],
    ['gt', 'Grey Turner', 'sinal de Grey Turner'], ['cc', 'Circulação colateral', 'circulação colateral'],
    ['aba', 'Abaulamento', 'abaulamento de parede abdominal']] },
  { id: 'rha', l: 'Ruídos hidroaéreos', d: 'p', o: [
    ['p', 'Presentes', 'ruídos hidroaéreos presentes', 'RHA+'], ['au', 'Aumentados', 'ruídos hidroaéreos aumentados', 'RHA aumentados'],
    ['di', 'Diminuídos', 'ruídos hidroaéreos diminuídos', 'RHA diminuídos'], ['as', 'Ausentes', 'ruídos hidroaéreos ausentes', 'RHA ausentes'],
    ['me', 'Metálicos', 'ruídos hidroaéreos de timbre metálico', 'RHA metálicos']] },
  { id: 'per', l: 'Percussão', d: 't', o: [
    ['t', 'Timpânico', 'timpânico à percussão'], ['h', 'Hipertimpânico', 'hipertimpânico à percussão'],
    ['m', 'Maciço', 'maciço à percussão'], ['mm', 'Macicez móvel', 'macicez móvel de decúbito'],
    ['jo', 'Sinal de Jobert', 'perda da macicez hepática (sinal de Jobert)']] },
  { id: 'ton', l: 'Tônus', d: 'f', o: [
    ['f', 'Flácido', 'flácido'], ['dv', 'Defesa voluntária', 'com defesa voluntária'],
    ['di', 'Defesa involuntária', 'com defesa involuntária'], ['t', 'Em tábua', 'rígido, em tábua']] },
  { id: 'dor', l: 'Dor à palpação', d: 'i', o: [
    ['i', 'Indolor', 'indolor à palpação superficial e profunda', 'indolor à palpação'],
    ['dif', 'Dor difusa', 'doloroso à palpação difusamente'], ['loc', 'Dor localizada', 'doloroso à palpação{ em :dl}']] },
  { id: 'dl', l: 'Local da dor', k: 'grid', m: 1, x: 1, if: ['dor', 'loc'], o: [
    ['hcd', 'HCD', 'hipocôndrio direito', 'HCD'], ['epi', 'Epigástrio', 'epigástrio'], ['hce', 'HCE', 'hipocôndrio esquerdo', 'HCE'],
    ['fd', 'Flanco D', 'flanco direito', 'FD'], ['mes', 'Mesogástrio', 'mesogástrio'], ['fe', 'Flanco E', 'flanco esquerdo', 'FE'],
    ['fid', 'FID', 'fossa ilíaca direita', 'FID'], ['hip', 'Hipogástrio', 'hipogástrio'], ['fie', 'FIE', 'fossa ilíaca esquerda', 'FIE']] },
  { id: 'mas', l: 'Massas e vísceras', d: 'n', o: [
    ['n', 'Sem massas', 'sem massas palpáveis ou visceromegalias'], ['m', 'Massa palpável', 'massa palpável'],
    ['h', 'Hepatomegalia', 'hepatomegalia'], ['e', 'Esplenomegalia', 'esplenomegalia']] },
  { id: 'sin', l: 'Sinais e manobras', k: 'tri', d: { db: 'neg' }, o: [
    ['db', 'Descompressão brusca', null, 'descompressão brusca', 'DB'], ['blu', 'Blumberg', 'de Blumberg'],
    ['rov', 'Rovsing', 'de Rovsing'], ['mur', 'Murphy', 'de Murphy'], ['gio', 'Giordano', 'de Giordano'],
    ['pso', 'Psoas', 'do psoas'], ['obt', 'Obturador', 'do obturador'], ['dun', 'Dunphy', 'de Dunphy']] }
] },

{ id: 'her', t: 'Hérnias e região inguinal', p: ['Regiões inguinais e parede abdominal:', 'Hérnias:'], g: [
  { id: 'ach', l: 'Achado', m: 1, d: ['sem'], o: [
    ['sem', 'Sem hérnias', 'sem abaulamentos ou hérnias palpáveis, inclusive à manobra de Valsalva', 'sem hérnias, inclusive à manobra de Valsalva', 1],
    ['id', 'Inguinal D', 'abaulamento em região inguinal direita'], ['ie', 'Inguinal E', 'abaulamento em região inguinal esquerda'],
    ['fd', 'Femoral D', 'abaulamento em região femoral direita'], ['fe', 'Femoral E', 'abaulamento em região femoral esquerda'],
    ['umb', 'Umbilical', 'hérnia umbilical'], ['epi', 'Epigástrica', 'hérnia epigástrica'],
    ['inc', 'Incisional', 'hérnia incisional'], ['dia', 'Diástase dos retos', 'diástase dos músculos retos abdominais']] },
  { id: 'car', l: 'Características', m: 1, if: ['ach', '*'], o: [
    ['red', 'Redutível', 'redutível'], ['irr', 'Irredutível', 'irredutível (encarcerada)'],
    ['est', 'Sinais de estrangulamento', 'com sinais de estrangulamento'], ['val', 'Aumenta ao Valsalva', 'com aumento à manobra de Valsalva'],
    ['tos', 'Impulso à tosse', 'com impulso à tosse'], ['dol', 'Dolorosa', 'dolorosa à palpação']] },
  { id: 'anel', l: 'Anel herniário', k: 'num', u: 'cm', if: ['ach', '*'], tpl: 'anel herniário de aproximadamente {v}' }
] },

{ id: 'tr', t: 'Toque retal', p: ['Toque retal:', 'TR:'], g: [
  { id: 'ins', l: 'Inspeção', m: 1, d: ['n'], o: [
    ['n', 'Sem alterações', 'inspeção anal sem alterações', null, 1], ['hem', 'Hemorroidas externas', 'mamilos hemorroidários externos'],
    ['pli', 'Plicoma', 'plicoma anal'], ['fis', 'Fissura', 'fissura anal'], ['fst', 'Orifício fistuloso', 'orifício fistuloso externo'],
    ['abs', 'Abscesso', 'abaulamento hiperemiado e doloroso em região perianal'], ['pro', 'Prolapso', 'prolapso mucoso']] },
  { id: 'ton', l: 'Tônus', d: 'p', o: [
    ['p', 'Preservado', 'tônus esfincteriano preservado'], ['r', 'Reduzido', 'tônus esfincteriano reduzido'], ['h', 'Hipertonia', 'hipertonia esfincteriana']] },
  { id: 'amp', l: 'Ampola retal', d: 'f', o: [
    ['f', 'Com fezes', 'ampola retal com fezes'], ['v', 'Vazia', 'ampola retal vazia'],
    ['fe', 'Fecaloma', 'fecaloma em ampola retal'], ['m', 'Massa', 'massa palpável em reto']] },
  { id: 'luv', l: 'Dedo de luva', d: 'h', o: [
    ['h', 'Fezes habituais', 'dedo de luva com fezes de aspecto habitual'], ['s', 'Sem sangue', 'dedo de luva sem sangue'],
    ['sv', 'Sangue vivo', 'sangue vivo em dedo de luva'], ['me', 'Melena', 'melena em dedo de luva']] },
  { id: 'pros', l: 'Próstata', o: [
    ['n', 'Normal', 'próstata de volume normal, fibroelástica e indolor'], ['a', 'Aumentada', 'próstata aumentada de volume'],
    ['e', 'Endurecida', 'próstata endurecida, com nodulações']] }
] },

{ id: 'fo', t: 'Ferida operatória e drenos', p: ['Ferida operatória:', 'FO:'], g: [
  { id: 'inc', l: 'Incisão', pfx: 1, o: [
    ['med', 'Laparotomia mediana', 'laparotomia mediana'], ['pf', 'Pfannenstiel', 'Pfannenstiel'],
    ['vl', 'Videolaparoscopia', 'portais de videolaparoscopia'], ['sc', 'Subcostal', 'subcostal'],
    ['ing', 'Inguinotomia', 'inguinotomia'], ['mcb', 'McBurney', 'McBurney']] },
  { id: 'asp', l: 'Aspecto', m: 1, d: ['ls'], o: [
    ['ls', 'Limpa e seca', 'limpa e seca, sem sinais flogísticos', null, 1], ['hip', 'Hiperemia', 'hiperemia perincisional'],
    ['ede', 'Edema', 'edema perincisional'], ['end', 'Endurecimento', 'endurecimento perincisional'],
    ['ser', 'Secreção serosa', 'saída de secreção serosa'], ['seh', 'Secreção sero-hemática', 'saída de secreção sero-hemática'],
    ['pur', 'Secreção purulenta', 'saída de secreção purulenta'], ['dei', 'Deiscência', 'deiscência de sutura'], ['evi', 'Evisceração', 'evisceração']] },
  { id: 'dre', l: 'Dreno', o: [
    ['ser', 'Seroso', 'dreno com débito seroso{ de :drv}'], ['seh', 'Sero-hemático', 'dreno com débito sero-hemático{ de :drv}'],
    ['hem', 'Hemático', 'dreno com débito hemático{ de :drv}'], ['bil', 'Bilioso', 'dreno com débito bilioso{ de :drv}'],
    ['ent', 'Entérico', 'dreno com débito entérico{ de :drv}'], ['pur', 'Purulento', 'dreno com débito purulento{ de :drv}'],
    ['sem', 'Sem débito', 'dreno sem débito']] },
  { id: 'drv', l: 'Débito do dreno', k: 'num', u: 'mL/24h', x: 1, if: ['dre', 'ser|seh|hem|bil|ent|pur'] },
  { id: 'ost', l: 'Estoma', o: [
    ['f', 'Corado e funcionante', 'estoma corado e funcionante'], ['s', 'Sem débito', 'estoma sem débito'],
    ['i', 'Sinais de isquemia', 'estoma com sinais de isquemia']] }
] },

{ id: 'ext', t: 'Extremidades', p: ['Extremidades:', 'Extremidades:'], g: [
  { id: 'ede', l: 'Edema', d: 'n', o: [
    ['n', 'Sem edemas', 'sem edemas'], ['1', 'Edema +', 'edema de membros inferiores (+/4+), com cacifo'],
    ['2', '++', 'edema de membros inferiores (++/4+), com cacifo'], ['3', '+++', 'edema de membros inferiores (+++/4+), com cacifo'],
    ['4', '++++', 'edema de membros inferiores (++++/4+), com cacifo']] },
  { id: 'pan', l: 'Panturrilhas', d: 'l', o: [
    ['l', 'Livres', 'panturrilhas livres'], ['d', 'Empastamento D', 'empastamento de panturrilha direita'],
    ['e', 'Empastamento E', 'empastamento de panturrilha esquerda']] },
  { id: 'pul', l: 'Pulsos', d: 'n', o: [
    ['n', 'Palpáveis e simétricos', 'pulsos periféricos palpáveis e simétricos'], ['d', 'Diminuídos', 'pulsos periféricos diminuídos'],
    ['a', 'Assimétricos', 'pulsos periféricos assimétricos'], ['x', 'Distais ausentes', 'pulsos distais ausentes']] },
  { id: 'tem', l: 'Temperatura', o: [
    ['n', 'Aquecidas', 'extremidades aquecidas e bem perfundidas'], ['f', 'Frias', 'extremidades frias'], ['l', 'Livedo', 'livedo reticular']] }
] },

{ id: 'neuro', t: 'Neurológico', p: ['Neurológico:', 'Neuro:'], g: [
  G.gcs, G.pup, G.def,
  { id: 'men', l: 'Sinais meníngeos', o: [
    ['n', 'Ausentes', 'sem sinais de irritação meníngea'], ['r', 'Rigidez de nuca', 'rigidez de nuca']] }
] },

{ id: 'les', t: 'Lesões (boneco)', p: ['Lesões:', 'Lesões:'], g: [
  { id: 'map', k: 'map', l: 'Lesões', none: 'sem lesões aparentes em superfície corporal' }
] }
];

const MODES = [
  { id: 'completo', l: 'Completo', s: ['geral', 'sv', 'cp', 'ar', 'acv', 'abd', 'ext', 'neuro', 'les'] },
  { id: 'trauma', l: 'Trauma XABCDE', s: ['sv', 'x', 'a', 'b', 'c', 'd', 'e', 'abd'] },
  { id: 'abdome', l: 'Abdome agudo', s: ['geral', 'sv', 'ar', 'acv', 'abd', 'her', 'tr'] },
  { id: 'posop', l: 'Pós-operatório', s: ['geral', 'sv', 'ar', 'acv', 'abd', 'fo', 'ext'] }
];

const ORDER = ['geral', 'sv', 'x', 'a', 'b', 'c', 'd', 'e', 'cp', 'ar', 'acv', 'abd', 'her', 'tr', 'fo', 'ext', 'neuro', 'les'];

const VITALS = [
  ['pas', 'PA sistólica', 'mmHg'], ['pad', 'PA diastólica', 'mmHg'], ['fc', 'FC', 'bpm'], ['fr', 'FR', 'irpm'],
  ['sat', 'SpO₂', '%'], ['tax', 'Temperatura', '°C'], ['hgt', 'Glicemia capilar', 'mg/dL'], ['eva', 'Dor (EVA)', '/10']
];

const GCS = {
  o: [[4, 'Espontânea'], [3, 'Ao som'], [2, 'À pressão'], [1, 'Ausente']],
  v: [[5, 'Orientado'], [4, 'Confuso'], [3, 'Palavras'], [2, 'Sons'], [1, 'Ausente'], ['T', 'Intubado']],
  m: [[6, 'Obedece'], [5, 'Localiza'], [4, 'Flexão normal'], [3, 'Flexão anormal'], [2, 'Extensão'], [1, 'Ausente']]
};
