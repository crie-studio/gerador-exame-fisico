/* Gerador de Exame Físico — quadros prontos
   mode: roteiro usado · s: seções que entram no texto (as outras ficam como "não avaliadas")
   v: achados que mudam em relação ao normal, por seção e pergunta · sev: cor do ponto no botão
   Sinais vitais e toque retal nunca entram sozinhos, a menos que o quadro seja do toque retal. */

const PRESETS = [
  { id: 'apendicite', l: 'Apendicite aguda', d: 'Dor em FID, Blumberg e Rovsing positivos', mode: 'abdome', sev: 'y',
    s: ['geral', 'ar', 'acv', 'abd'],
    v: { geral: { out: ['dor'] }, abd: { dor: 'loc', dl: ['fid'], sin: { blu: 'pos', rov: 'pos' } } } },
  { id: 'colecistite', l: 'Colecistite aguda', d: 'Dor em HCD, Murphy positivo', mode: 'abdome', sev: 'y',
    s: ['geral', 'ar', 'acv', 'abd'],
    v: { geral: { out: ['dor'] }, abd: { dor: 'loc', dl: ['hcd'], sin: { db: 'neg', mur: 'pos' } } } },
  { id: 'pancreatite', l: 'Pancreatite aguda', d: 'Dor epigástrica, RHA diminuídos', mode: 'abdome', sev: 'y',
    s: ['geral', 'ar', 'acv', 'abd'],
    v: { geral: { out: ['dor'] }, abd: { rha: 'di', dor: 'loc', dl: ['epi'], sin: { db: 'neg' } } } },
  { id: 'diverticulite', l: 'Diverticulite aguda', d: 'Dor em FIE, sem peritonismo', mode: 'abdome', sev: 'y',
    s: ['geral', 'ar', 'acv', 'abd'],
    v: { geral: { out: ['dor'] }, abd: { dor: 'loc', dl: ['fie'], sin: { db: 'neg' } } } },
  { id: 'obstrucao', l: 'Obstrução intestinal', d: 'Distendido, RHA metálicos, hipertimpânico', mode: 'abdome', sev: 'r',
    s: ['geral', 'ar', 'acv', 'abd'],
    v: { geral: { hid: '1', out: ['dor'] }, abd: { for: 'd', rha: 'me', per: 'h', dor: 'dif', sin: { db: 'neg' } } } },
  { id: 'perfurativo', l: 'Abdome agudo perfurativo', d: 'Abdome em tábua, Jobert, DB positiva', mode: 'abdome', sev: 'r',
    s: ['geral', 'ar', 'acv', 'abd'],
    v: { geral: { eg: 'reg', out: ['dor', 'tox'] }, abd: { rha: 'di', per: 'jo', ton: 't', dor: 'dif', sin: { db: 'pos' } } } },
  { id: 'hernia', l: 'Hérnia inguinal redutível', d: 'Abaulamento inguinal D, impulso à tosse', mode: 'abdome', sev: 'y',
    s: ['geral', 'abd', 'her'],
    v: { her: { ach: ['id'], car: ['red', 'val', 'tos'] } } },
  { id: 'encarcerada', l: 'Hérnia encarcerada', d: 'Inguinal D irredutível e dolorosa', mode: 'abdome', sev: 'r',
    s: ['geral', 'abd', 'her'],
    v: { geral: { out: ['dor'] }, her: { ach: ['id'], car: ['irr', 'dol'] } } },
  { id: 'abscesso', l: 'Abscesso perianal', d: 'Abaulamento hiperemiado e doloroso', mode: 'abdome', sev: 'y',
    s: ['geral', 'tr'],
    v: { geral: { out: ['dor'] }, tr: { ins: ['abs'] } } },
  { id: 'posop', l: 'Pós-op sem intercorrências', d: 'Ferida limpa e seca, exame normal', mode: 'posop', sev: 'g',
    s: ['geral', 'ar', 'acv', 'abd', 'fo', 'ext'], v: {} },
  { id: 'iso', l: 'Infecção de ferida operatória', d: 'Febril, hiperemia e secreção purulenta', mode: 'posop', sev: 'r',
    s: ['geral', 'ar', 'acv', 'abd', 'fo', 'ext'],
    v: { geral: { tem: 'f' }, fo: { asp: ['hip', 'ede', 'pur'] } } },
  { id: 'trauma', l: 'Trauma estável', d: 'XABCDE sem alterações', mode: 'trauma', sev: 'g',
    s: ['x', 'a', 'b', 'c', 'd', 'e'], v: {} }
];
