/* Vendaliado · 🧩 Vai junto: o que sugerir ao CLIENTE junto de cada produto, até fechar o kit. Igual na extensão e no aplicativo.
   ITENS = acessórios. FAMILIAS = o que cada tipo de produto pede. A primeira família que combina vale; na dúvida, o produto fica sem sugestão. */
(function (root) {
  'use strict';
  const K = root.COPKits;
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const GRUPOS = [['usa', 'Para funcionar'], ['inst', 'Para instalar'], ['mais', 'Para ficar completo']];

  /* papel: [nome, código, texto que o cliente lê, conferido (1 = manual, ficha, Tabela ou regra do vendedor), como reconhecer na cotação].
     Só o papel conta para não repetir: quem já tem um nobreak na cotação não recebe outro. */
  const ITENS = {
    fonte: ['Fonte 12 V 2 A', '4820033', 'É ela que liga o equipamento', 0, /^fonte|\befm? ?\d{4}|\bfa 12\d0/],
    fonteb: ['Fonte com bateria', '4820160', 'Continua funcionando se faltar energia', 0, /\bfa 12\d0|fonte carregadora/],
    fnob: ['Mini nobreak 12 V', '4820225', 'A internet não cai quando falta energia', 0, /\befb \d|fonte nobreak/],
    nob: ['Nobreak', '4822202', 'Mantém tudo ligado quando falta energia', 0, /nobreak|\battiv|\bxnb|\bsnb|\bgnb|\bdnb/],
    dps: ['Protetor contra raio (DPS)', 'b7467', 'Protege o equipamento de raio e pico de energia', 0, /\bdps\b|surto/],
    filtro: ['Protetor com 5 tomadas', '4300793', 'Tomadas para ligar tudo, com proteção', 0, /\bepe \d|protetor elet|\bews 305/],
    disj: ['Disjuntor 10 A', 'b8690', 'Proteção elétrica só para o motor', 1, /disjuntor/],
    balun: ['Balun', '4810039', 'Leva a imagem da câmera pelo cabo de rede', 0, /balun|^vb \d/],
    bnc: ['Conector BNC', '4568006', 'Liga o cabo na câmera e no gravador', 1, /\bbnc\b/],
    p4: ['Conector P4', '4568005', 'Liga a energia da câmera', 1, /\bp4\b/],
    vbox: ['Caixa VBOX', '4568009', 'Protege os conectores da chuva e deixa o acabamento limpo', 0, /\bvbox|caixa de passagem/],
    coax: ['Cabo coaxial', 'b6776', 'Rolo de 100 m, sem emenda', 0, /coaxial/],
    utp: ['Cabo de rede', 'b10116', 'Rolo de 100 m, sem emenda', 0, /\butp\b|cat ?\.?[56]e?.*\d+ ?m\b/],
    rj45: ['Conector RJ45', 'b3334', '1 em cada ponta do cabo', 1, /rj-?45/],
    grav: ['Gravador', '4581250', 'Grava as imagens e mostra no celular', 1, /\bi?mhdx|\bi?nvd \d|gravador/],
    hd: ['HD', '4600075', 'Sem ele o gravador não guarda as imagens', 1, /disco rig|^hd \d|\bwd\d{2,3}p|c\/ ?(hd|ssd)/],
    rackc: ['Rack para o gravador', 'b10100', 'Guarda gravador, fonte e cabos, longe de curioso', 0, /\brack|\bccl 4038|\bcoc 4038|caixa (cftv|organizadora)/],
    hdmi: ['Cabo HDMI 2 m', '4141420', 'Liga o gravador na TV', 1, /hdmi \d/],
    sw: ['Switch PoE 4 portas', '4760069', 'Leva internet e energia no mesmo cabo', 0, /switch|^s\d{4}|\bsf \d{3}|\bsg \d{3}/],
    inj: ['Injetor PoE', '4710010', 'Leva energia pelo cabo de rede', 0, /injetor|\bpoe \d/],
    sd: ['Cartão de memória 64 GB', '4300549', 'Grava as imagens na própria câmera', 0, /micro ?sd/],
    fech: ['Fechadura elétrica', '4679040', 'Abre o portão direto do interfone', 0, /^fechadura el|\bfx \d{3,4}|\bfe \d{5}|\bfs ?\d{3,4}|\bifx|fecho elet/],
    rj11: ['Tomada RJ11', 'b975', 'É onde o interfone liga na parede', 1, /rj-?11/],
    tdmi: ['Interfone TDMI 300', '4502101', '1 por apartamento', 1, /\btdmi/],
    cci: ['Cabo CCI 2 pares', 'b893', 'Fio próprio para interfone, rolo de 200 m', 0, /\bcci\b/],
    tag: ['Chaveiro de acesso', '4684015', 'Abre só encostando, 1 por pessoa', 1, /\bth \d{4}|chaveiro|\bxid ?1000/],
    tag125: ['Chaveiro de acesso', '4684012', 'Abre só encostando, 1 por pessoa', 1, /\bth \d{4}|chaveiro/],
    bot: ['Botão de saída', '4675003', 'Abre a porta por dentro', 1, /\bbt ?\d{4}|acionador (de saida|abertura)|botoeira/],
    mola: ['Mola de porta', '4678110', 'A porta fecha sozinha e não fica aberta', 0, /mola hid|\bmh 10\d/],
    ima: ['Eletroímã', '4671094', 'É ele que tranca a porta', 1, /eletroima|\bfe ?\d{5}|\bfs ?\d{3,4}|\bfx \d{3,4}/],
    leit: ['Leitor de senha e tag', '4682038', 'Abre com senha ou chaveiro', 1, /controlador|\bsa 2\d\d|\bss \d{4}|leitor/],
    bat7: ['Bateria 12 V 7 Ah', '4821000', 'Continua protegendo se cortarem a energia', 1, /bcs 12|xb 12|bateria.*12 ?v/],
    sir: ['Sirene', '4543544', 'Faz barulho para espantar e avisar', 0, /\bsir(ene)? |\bxss|1000 - /],
    xasf: ['Sensor de porta (5 un.)', '4541037', '1 por porta ou janela', 1, /\bxas/],
    ivpf: ['Sensor de presença', '4541071', '1 por ambiente, não dispara com animal pequeno', 0, /\bivp/],
    xas4: ['Sensor de porta sem fio', '4540040', '1 por porta ou janela, sem quebrar parede', 1, /\bxas/],
    ivp4: ['Sensor de presença sem fio', '4541073', '1 por ambiente, sem quebrar parede', 1, /\bivp/],
    xas8: ['Sensor de porta sem fio', '4541032', '1 por porta ou janela, sem quebrar parede', 1, /\bxas/],
    ivp8: ['Sensor de presença sem fio', '4540056', '1 por ambiente, sem quebrar parede', 1, /\bivp/],
    ctl: ['Controle remoto', '4540005', 'Liga e desliga sem precisar de senha', 1, /\bxac/],
    ctl8: ['Controle remoto', '4543513', 'Liga e desliga sem precisar de senha', 1, /\bxac/],
    chip: ['Módulo 4G', '4543584', 'Avisa no celular mesmo sem internet no local', 1, /\bxg \d|\bxeg|\bgprs|\bxag/],
    haste: ['Haste da cerca', '4543559', '1 a cada 3 metros de muro', 1, /\bhaste (de )?alum/],
    fio: ['Fio de aço inox', 'b8200', 'Rolo de 370 m, não enferruja', 1, /fio de aco/],
    alta: ['Cabo de alta isolação', 'b1271', 'Liga a central até a cerca, rolo de 50 m', 0, /alta isol/],
    terra: ['Haste de aterramento', 'b10478', 'Sem terra a cerca não dá choque direito', 1, /aterramento/],
    adv: ['Placa de advertência', 'b4031', 'É obrigatória, 1 a cada 10 metros', 1, /advert/],
    supi: ['Suporte articulado', 'b6794', 'Aponta o sensor para o lugar certo', 0, /suporte (simples )?articulado/],
    crem: ['Cremalheira', 'b10809', 'É o trilho que puxa o portão, 1,5 m cada', 1, /cremalh/],
    foto: ['Sensor de segurança', '4541053', 'Para o portão se alguém ou um carro estiver passando', 1, /\biva \d|fotocel/],
    ctlp: ['Controle do portão', '4665032', '1 a mais para a família', 1, /controles? remotos? (para auto|ep|zap|stone|p\/ port)/],
    cel: ['Abrir pelo celular', '4660139', 'Abre o portão pelo aplicativo', 0, /\bmcp 1001|\bst 100/],
    sinal: ['Sinaleira', 'b7445', 'Avisa na calçada que o portão está abrindo. É 12 V', 0, /strobo|sinaleir/],
    trava: ['Trava elétrica', 'b10735', 'Segura o portão mesmo se forçarem', 0, /trava dog/],
    placa: ['Placa auxiliar', '4665023', 'Liga sinaleira e trava no motor', 1, /\bca ?1000/],
    acion: ['Acionador do portão', '4661410', 'É o braço que levanta o portão, 1,40 m', 0, /acionador de portao/],
    fum: ['Detector de fumaça', '4610425', '1 por sala fechada', 1, /detector de fum|\bdf[ce] ?\d/],
    acm: ['Acionador manual', '4610421', '1 por andar, perto da saída', 1, /acionador manual/],
    sav: ['Sirene com luz', '4615030', 'Avisa todo mundo com som e luz', 0, /\bsav \d|sinalizador audio/],
    fume: ['Detector de fumaça', '4613532', '1 por sala fechada', 1, /detector de fum|\bdf[ce] ?\d/],
    acme: ['Acionador manual', '4610521', '1 por andar, perto da saída', 1, /acionador manual/],
    save: ['Sirene com luz', '4610523', 'Avisa todo mundo com som e luz', 1, /\bsav \d|sinalizador audio/],
    luz: ['Luz de emergência', '4630013', 'Acende sozinha quando falta energia', 1, /emerg|\bbla \d|\blea \d/],
    band: ['Bandeja de rack', 'b332', 'Apoia o que não tem parafuso', 0, /bandeja/],
    calha: ['Calha com 4 tomadas', 'b348', 'Tomadas dentro do rack', 1, /calha 1u/],
    guia: ['Guia de cabos', 'b1637', 'Deixa os cabos no lugar', 1, /guia de cabo|organizador/],
    gaiola: ['Parafuso com porca gaiola', 'b369', 'Prende os equipamentos no rack, 4 por equipamento', 0, /porca gaiola/],
    patchp: ['Patch panel 24 portas', 'b6007', 'Organiza os cabos de rede', 0, /patch panel/],
    patch: ['Patch cord 1,5 m', 'b7119', 'Cabo pronto para ligar no rack', 1, /patch cord/],
    rack: ['Rack de parede 5U', 'b5308', 'Guarda e organiza os equipamentos', 0, /\brack\b(?!.*(bandeja|organiz))/],
    key: ['Tomada de rede', 'b3639', 'Acabamento na parede, em vez de cabo solto', 0, /keystone|rj45 femea|femea rj45/],
    esp: ['Espelho 4x2', 'b79', 'Fecha a caixa da parede', 0, /espelho/],
    hub: ['Central de automação', '4690013', 'Os aparelhos Zigbee precisam dela', 1, /\bmca 100|\bica 1001|central (de )?automacao/],
    irc: ['Controle de ar e TV', '4680082', 'Liga o ar e a TV pelo celular', 1, /\bmcr 1001/],
    pram: ['Placa de 4 ramais', '4400303', 'A central vem com 4 ramais, cada placa soma 4', 1, /placa 4 ram/],
    tela: ['Tela de projeção', '1981075', 'Imagem bem melhor que na parede', 0, /tela de proj/],
    supj: ['Suporte do projetor', '1981080', 'Prende o projetor no teto', 0, /girus/],
    hdmi5: ['Cabo HDMI 5 m', '4140003', 'Chega do aparelho até o projetor', 1, /hdmi/],
    som: ['Caixa de som de embutir', 'b6108', 'Uma para cada lado do ambiente', 0, /caixa de som/],
    rbat: ['Bateria reserva', '4160008', 'Troca sem parar de falar', 1, /bateria p\/radio/],
    rbase: ['Base carregadora', '4160009', '1 por rádio', 1, /base carreg/],
    pv: ['Módulo solar', '4300607', 'Gera a energia do sistema', 0, /modulo foto/],
    pwm: ['Controlador de carga', '4841060', 'Protege a bateria', 0, /controlador (de )?carga/],
    mc4: ['Conector MC4', '4848000', 'Liga os módulos', 1, /mc4/]
  };

  /* [quando vale, { usa, inst, mais }]. Cada acessório: 'papel' (1 por produto), ['papel', quantidade por produto], ou
     ['papel', quantidade, { v: 1 por kit em vez de por produto, off: 1 já vem desmarcado, c: código, r: texto, l: nome, ok }]. */
  const V = { v: 1 }, OPC = { v: 1, off: 1 }, sem = (o) => ({ ...V, ...o });
  const FAMILIAS = [
    // Peças de reposição, expositores e licenças não puxam nada
    [/^(bandeja|abracadeira|alca |protetor (totem|leitor)|placa |sc \d|xg |xsd|bateria|central autom)|veicular|\bvipm|\bvhdm|expositor|maleta|licenca|^lic |ativacao|^suporte|modulo ventoinha|placa (fonte|montada|uplink|de fonte|de laco|frontal|display|da fonte|laco)|capacitor|engrenagem|pinhao|^coroa|^eixo|^kit eixo|^kit alavanca|gomos|ventoinha|^gabinete|^base (de|cp)|^cpu |^back |^interl|^lts |^fonte c[mp] |^graxa|^capa |^tampa|^porca|^correia|^caixa plast|^estator|^placa central/, null],
    // Interfonia
    [/xpe ?10(01|13) fit id/, { usa: [['fonte', 1, { r: 'O porteiro não funciona sem ela', ok: 1 }]], inst: ['fech', ['tag', 2], ['cci', 1, OPC]], mais: ['bot', 'mola'] }],
    [/xpe ?10(01|13) fit/, { usa: [['fonte', 1, { r: 'O porteiro não funciona sem ela', ok: 1 }]], inst: ['fech', ['cci', 1, OPC]], mais: ['bot', 'mola'] }],
    [/xpe ?10(01|13) plus id/, { inst: ['fech', ['tag', 2], ['cci', 1, OPC]], mais: ['bot', 'mola', 'dps'] }],
    [/xpe ?10(01|13) (plus|bio)/, { inst: ['fech', ['cci', 1, OPC]], mais: ['bot', 'mola', 'dps'] }],
    [/xpe ?(1001|1013|3\d\d\d)t? ?(plus )?ip|pvip/, { usa: [['sw', 1, V]], inst: ['fech', ['rj45', 2], ['utp', 1, OPC]], mais: [['nob', 1, V], 'bot', 'mola'] }],
    [/^collective (\d+)i/, { usa: [['fonte', 1, { c: '4301240', l: 'Fonte 12 V 1 A', r: 'O porteiro não vem com fonte' }], ['tdmi', (m) => Number(m[1])], ['rj11', (m) => Number(m[1])]], inst: ['fech', ['cci', 1, OPC]], mais: [['tag', (m) => Number(m[1]), { r: '1 por apartamento', ok: 0 }], 'mola'] }],
    [/comunic (16|48)|^comunic 80|^cp (112|192|352)/, { usa: [['ramais', 1], ['tdmi', 8], ['rj11', 8]], inst: [['cci', 1, OPC]], mais: [['xpe', 1, V], ['nob', 1, V], 'dps'] }],
    [/tdmi ?400 ip/, { usa: [['inj', 1]], inst: [['rj45', 2], ['utp', 1, OPC]] }],
    [/tdmi|^ipr 8000 in|1010 ea|^tp 2000/, { usa: ['rj11'], inst: [['cci', 1, OPC]] }, (n) => /tdmi/.test(n)],
    [/\bipr (1010|8010)|porteiro residencial/, { usa: ['fech'], inst: [['cci', 1, OPC]], mais: [['ext', 1], 'mola', 'dps'] }],
    [/\bivr (4|7|1010|1070)|\bmvw|allo wt7|video ?porteiro/, { usa: ['fech'], inst: [['utp', 1, OPC]], mais: ['mola', 'dps', 'fnob12'] }, (n) => !/modulo interno|interface|\btvip/.test(n)],
    [/\btvip/, { usa: [['sw', 1, V]], inst: [['rj45', 2], ['utp', 1, OPC]] }],
    // Fechaduras e controle de acesso
    [/^fechadura (digital|inteligente)|\bmfd ?\d|\bmfr ?\d|^fd ?\d{4}|^fr \d/, { inst: ['mola'] }, (n) => !/\bifx/.test(n)],
    [/\bfx ?\d{3,4}|\bifx|fecho elet/, { usa: [['porta', 1]], inst: ['bot'], mais: ['mola'] }],
    [/eletroima|solenoide|^fe \d{5}|^fs ?\d{3,4}|^fechadura fe/, { usa: ['fonteb', 'bot'], inst: ['leit', ['tag', 5]], mais: ['mola'] }],
    [/facial|\bss (15|35|55)\d\d/, { usa: ['ima', ['fonteb', 1, { c: '4820093', l: 'Fonte 12 V 5 A', r: 'Liga o leitor e o eletroímã juntos', ok: 1 }], 'bot'], mais: ['bat7', 'mola'] }, (n) => !/suporte/.test(n)],
    [/\bsa 202/, { usa: ['ima', 'fonteb', 'bot', ['tag125', 5]], mais: ['mola'] }],
    [/\bsa 2\d\d.* mf|\bss 34\d\d mf/, { usa: ['ima', 'fonteb', 'bot', ['tag', 5]], mais: ['mola'] }],
    [/\bsa 2\d\d|\bss 34\d\d/, { usa: ['ima', 'fonteb', 'bot', ['tag125', 5]], mais: ['mola'] }],
    [/^cap 3100.* mf/, { usa: [['tag', 10]], mais: [['nob', 1, V], 'dps'] }],
    // Câmeras e gravadores: as quantidades saem das contas do Montar kit
    [/interna|\bim ?\d|\bimx|mini/, { usa: ['sd'], mais: ['filtro'] }, (n) => /vipw|wi-?fi/.test(n) && /camera/.test(n) && !/micro ?sd/.test(n)],
    [/^im\d|camera.*\b(im\d|imx|vipw)|\bvipw/, { usa: ['sd'], mais: [['vbox', 1], 'filtro'] }, (n) => !/micro ?sd/.test(n)],
    [/\bvhd ?\d{4} (mini )?sd/, { inst: [['xsd', 1]], mais: [['nob', 1, V], 'dps'] }],
    [/speed dome|mini sd|\bsd\b.*\bir\b|\b52\d\d sd/, { usa: [['gravip', 1, V]], inst: [['xsd', 1]], mais: [['nob', 1, V], 'dps'] }, (n) => !/licenca|\bsf \d|\bvhdm/.test(n)],
    [/\bvh[dlc] ?\d|^camera (bullet|dome) - vh/, 'cam'],
    [/\bvip ?\d{4}|camera ip/, 'camip'],
    [/\bi?mhdx/, 'dvr'], [/\bi?nvd ?\d/, 'nvr'],
    [/\bdcm \d|dashcam/, { usa: ['sd'] }],
    // Alarme, cerca e incêndio
    [/anm 24/, { usa: [['xas4', 2], 'ivp4', 'bat7', 'sir'], mais: ['ctl', 'dps'] }],
    [/amt ?8000 (lite|pro)/, { usa: [['xas8', 2], 'ivp8'], inst: ['ctl8'], mais: ['chip', 'sir8'] }],
    [/amt ?(8000|9000)/, { usa: [['xas8', 2], 'ivp8'], inst: ['ctl8'], mais: [['chip', 1, { c: '4543511', l: 'Módulo de chip', ok: 0 }], ['sir8', 1]] }, (n) => !/9000|receptor/.test(n)],
    [/amt ?(2018 e smart|1000 smart)/, { usa: ['xasf', 'ivpf', 'bat7', 'sir'], inst: ['ctl'], mais: ['chip', 'dps'] }],
    [/amt ?(1016|2008|2018|2118|4010)/, { usa: ['xasf', 'ivpf', 'bat7', 'sir'], inst: ['ctl'], mais: ['dps'] }],
    [/\bivp ?(8000|4101)|\bivp.*(smart|cam)/, { inst: ['supi'] }],
    [/\bivp ?\d/, { inst: ['supi'], mais: ['sir'] }, (n) => !/^lente/.test(n)],
    [/\b(e|x)el ?5\d|\belc ?\d|eletrificador|cerca eletrica/, { usa: [['haste', 10], ['fio', 1], ['alta', 1], 'terra', 'bat7'], inst: [['adv', 4], 'sir'], mais: ['ctl', 'dps'] }],
    [/^haste (de )?alum/, { usa: [['fio', 1, V]], inst: [['adv', 4, V]] }],
    [/concertina \d/, { usa: [['hastec', 10]], inst: [['adv', 4, { c: 'b4072' }]] }],
    [/\bcic ?\d\d ?l|incendio convencional/, { usa: [['fum', 4], ['acm', 1], ['sav', 1]], inst: [['fire', 100]], mais: [['luz', 4], 'dps'] }],
    [/\bcie ?\d{4}/, { usa: [['fume', 4], ['acme', 1], ['save', 1]], inst: [['fire', 100]], mais: [['luz', 4], 'dps'] }],
    // Portão. Regra do Lucas (30 e 31/12/2026): 2 cremalheiras POP de 1,5 m da PPA e sinaleira Solcon
    [/motor dz/, { usa: [['crem', 2], 'foto'], inst: ['disj'], mais: ['dps'] }],
    [/motor bv/, { usa: ['foto'], inst: ['disj'], mais: ['dps'] }],
    [/1600 ?kg/, { usa: [['crem', 2, { c: '4661602', r: 'É o trilho que puxa o portão, 1 m cada' }], 'foto'], inst: ['disj', 'ctlp'], mais: ['cel', 'placa', 'sinal', 'dps'] }],
    [/deslizante|\bd[rcz] ?\d{3,4}/, { usa: [['crem', 2], 'foto'], inst: ['disj', 'ctlp'], mais: ['cel', 'placa', 'sinal', 'trava', 'dps'] }, (n) => !/^acionador|cremalh|\baut\. desl|sensor|modulo app|placa|\bpd ?\d|\bpp ?\d|modem|adaptador|porta(s)? autom/.test(n)],
    [/basculante|\bb[rc] ?\d{3}/, { usa: ['acion', 'foto'], inst: ['disj', 'ctlp'], mais: ['cel', 'placa', 'sinal', 'trava', 'dps'] }, (n) => !/^acionador|\baut\.? basc|sensor|\bbraco|^conjunto/.test(n)],
    [/motor pivo/, { usa: ['foto'], inst: ['disj'], mais: ['dps'] }],
    [/^cancela/, { usa: ['foto'], inst: ['disj'], mais: ['dps'] }],
    [/automatizador de porta\b/, { usa: [['radar', 2]], inst: ['disj'], mais: [['nob', 1, V]] }],
    // Rede, Wi-Fi e telefonia
    [/\bap ?\d{3,4}|access point|\bbspro/, { usa: ['inj'], inst: [['rj45', 2], ['utp', 1, OPC]], mais: [['sw', 1, sem({ l: 'Switch PoE 4 portas', r: 'Com 2 ou mais pontos, liga todos sem injetor' })], ['nob', 1, V]] }, (n) => !/camera|^fone|antena|licenca|protetor/.test(n)],
    [/\bwom\b/, { inst: [['rj45', 2], ['utp', 1, OPC]], mais: ['dps', 'fnob12'] }],
    [/^roteador|^onu |^modem optico|^hg\d|twibi|^wifiber|^ont /, { inst: ['patch'], mais: [['fnob', 1, V], ['filtro', 1, V]] }],
    [/^switch|^s1\d{3}[fg]|^s23|\bsf \d{3,4}|\bsg \d{3}/, { inst: [['patch', 4], ['rj45', 16]], mais: [['rack', 1, V], ['calha', 1, V], ['nob', 1, V]] }, (n) => !/controlador|ftth/.test(n)],
    [/^mini rack|^rack|rack (de )?(piso|parede)|caixa cftv|caixa organizadora/, { inst: ['calha', ['gaiola', 16]], mais: ['band', 'guia', ['nob', 1, V]] }, (n) => !/cftv|4038|conjunto|bandeja|estrutura rpd/.test(n)],
    [/caixa cftv|caixa organizadora|rack.*4038/, { mais: [['filtro', 1, V], ['nob', 1, V]] }],
    [/^patch panel/, { inst: [['patch', 24], 'guia', ['gaiola', 4]] }],
    [/^cabo u?\/?u?utp|^cabo .*cat ?\.?[56]/, { usa: [['rj45', 20, V]], inst: [['key', 4, V], ['esp', 4, V]] }],
    [/^cabo coaxial/, { usa: [['bnc', 1, V], ['p4', 1, V]] }, (n) => !/rg ?-?(6|59|11)\b/.test(n)],
    [/^conector.*keystone|femea.*keystone/, { inst: ['esp'], mais: ['patch'] }],
    [/telefone (com|sem) fio|^telefone (tc|pleno|ts)|\btc ?[2-6]0\b/, { usa: ['rj11'] }, (n) => !/^kit|headset|\bip\b/.test(n)],
    [/^telefone ip|\bv3501|\btip \d/, { inst: [['patch', 1]] }, (n) => !/sem fio/.test(n)],
    [/^4331000$/, { usa: [['pram', 1], ['fonec', 4], ['rj11', 4]], mais: [['nob', 1, V], 'dps'] }],
    // Casa inteligente, som, imagem, energia
    [/\be[zit]z ?\d{4}|zigbee/, { usa: [['hub', 1, V]], mais: [['irc', 1, V]] }, (n) => !/minicontrol/.test(n)],
    [/\be[it]w ?\d{4}|\bews 10\d\d/, { mais: [['irc', 1, V]] }],
    [/^projetor/, { inst: ['hdmi5', 'supj'], mais: ['tela', 'filtro'] }],
    [/^amplificador/, { usa: [['som', 2]], mais: ['filtro'] }],
    [/radio com.*rpd ?8|rpd ?8 (uhf|vhf)/, { inst: ['rbase'], mais: ['rbat'] }, (n) => !/bateria|base|cabo|conversor/.test(n)],
    [/city/, { inst: [['ped', 1, { c: '4820101' }]], mais: ['dps'] }, (n) => /estacao de recarga/.test(n)],
    [/business.*22/, { inst: [['ped', 1, { c: '4820102' }]], mais: ['dps'] }, (n) => /estacao de recarga/.test(n)],
    [/business.*7,4/, { inst: [['ped', 1, { c: '4820108' }]], mais: ['dps'] }, (n) => /estacao de recarga/.test(n)],
    [/modulo fotovoltaico/, { usa: ['pwm', ['mc4', 1]] }],
    [/controlador (de )?carga pwm/, { usa: ['pv', ['mc4', 1]] }]
  ];
  Object.assign(ITENS, {
    ramais: ['Placa de ramais', '4503300', 'A central vem sem placa, os interfones ligam nela', 1, /\brm c[mp]/],
    xpe: ['Porteiro da rua', '4501001', 'Quem chega chama direto no apartamento', 1, /\bxpe/],
    ext: ['Aparelho a mais', '4521810', 'Atende também do quarto ou da cozinha', 1, /1010 ea|8000 in/],
    fnob12: ['Mini nobreak 12 V', '4820225', 'Continua funcionando se faltar energia', 0, /\befb \d|fonte nobreak|nobreak|\battiv/],
    porta: ['Porteiro com interfone', '4521020', 'Atende e abre sem sair de casa', 0, /\bipr|\bivr|\bxpe|porteiro|\bmvw|allo/],
    gravip: ['Gravador IP', '4581062', 'Grava as imagens e mostra no celular', 0, /\bi?nvd \d|\bi?mhdx|gravador/],
    xsd: ['Suporte de parede', '4563804', 'Prende a câmera do jeito certo. Confira o modelo', 0, /\bxsd/],
    sir8: ['Sirene sem fio', '4543514', 'Reforça o barulho do lado de fora', 0, /\bxss|\bsir/],
    hastec: ['Haste para concertina', 'b4066', '1 a cada 3 metros de muro', 0, /haste.*concertina/],
    fire: ['Cabo para incêndio (metro)', 'b3451', 'Cabo vermelho próprio, vendido por metro', 0, /cabo alarme fire/],
    radar: ['Sensor de presença da porta', '4663004', 'Abre quando a pessoa chega, 1 de cada lado', 0, /\brp 100/],
    fonec: ['Telefone de mesa', '4080051', '1 por ramal', 1, /^telefone/],
    ped: ['Pedestal', '4820101', 'Para instalar no chão, longe da parede', 1, /pedestal/]
  });
  const RAMAIS = { 4503003: '4503300', 4503001: '4503300', 4000160: '4503300', 4000161: '4503300', 4500037: '4920439', 4920433: '4920439', 4920519: '4920464', 4503204: '4920464' };
  // Contas do Montar kit que viram sugestão de câmera e gravador: papel da conta → [papel daqui, grupo]
  const CAM = { fonte: ['fonte', 'usa'], bnc: ['bnc', 'usa'], p4: ['p4', 'usa'], balun: ['balun', 'usa'], switch: ['sw', 'usa'], rj45: ['rj45', 'usa'], cabo: ['cabo', 'inst'], grav: ['grav', 'mais'], hd: ['hd', 'mais'] };
  const cache = new Map();

  function regra(p) {
    const id = p.k + '|' + p.n; if (cache.has(id)) return cache.get(id);
    const n = norm(p.n).replace(/\s+/g, ' ').replace(/^(sca|svip \/ sca) - /, '').trim(); let r = null;
    if (!/^(Softwares|Cabos Opticos|Passivos|Drones)/.test(p.f || '')) for (const [re, kit, ok] of FAMILIAS) { const m = re.exec(re.source === '^4331000$' ? p.k : n); if (m && (!ok || ok(n))) { r = kit && { kit, m }; break; } }
    cache.set(id, r); return r;
  }

  /* its = [{ p: produto, q }]; quote = produtos da cotação (para não repetir); cabo = 'coax' ou 'utp' nas câmeras analógicas.
     Devolve { list: [{ role, label, code, qty, why, ok, g }], alt: tem escolha entre BNC e balun }. */
  function montar(its, quote, P, cabo) {
    const out = new Map(); let alt = false;
    const tem = (role, code) => { const t = ITENS[role] && ITENS[role][4]; return t && quote.some((x) => !(role === 'fonte' && x.k === '4820033' && code !== x.k) && (t.test(norm(x.n)) || (role === 'nob' && x.f.startsWith('Nobreak')) || (role === 'hd' && x.f === 'HD') || (role === 'fonte' && x.f === 'Fontes Corporativas'))); };
    const por = (role, g, qty, fixo, o = {}) => {
      const it = ITENS[role], code = o.c || it[1]; if (!P[code] || tem(role, code)) return;
      if (role === 'mola' || role === 'bot') fixo = 1; // são por porta: porteiro e fechadura juntos pedem uma só
      const gi = GRUPOS.findIndex(([x]) => x === g), a = out.get(role);
      if (a) { a.qty = fixo ? Math.max(a.qty, qty) : a.qty + qty; if (gi < a.g) a.g = gi; return; }
      out.set(role, { role, label: o.l || it[0], code, qty, why: o.r || it[2], ok: o.ok != null ? o.ok : it[3], g: gi, off: !!o.off });
    };
    const cams = { cam: [], camip: [] };
    for (const { p, q } of its) {
      const r = regra(p); if (!r) continue;
      if (typeof r.kit === 'string') { if (cams[r.kit]) cams[r.kit].push({ p, q }); else gravador(p, q, r.kit); continue; }
      for (const [g] of GRUPOS) for (const e of r.kit[g] || []) {
        const [role, n, o] = Array.isArray(e) ? e : [e, 1]; let opt = o || {};
        if (role === 'ramais') opt = { ...opt, c: RAMAIS[p.k] || '4503300' };
        por(role, g, (typeof n === 'function' ? n(r.m) : n) * (opt.v ? 1 : q), opt.v, opt);
      }
    }
    for (const [k, l] of Object.entries(cams)) if (l.length) {
      const n = l.reduce((a, x) => a + x.q, 0), ip = k === 'camip', dome = l.every((x) => /\bD\b/.test(x.p.n)); if (!ip) alt = true;
      const pr = P[l[0].p.k] ? { cam: l[0].p.k } : {};
      const b = K.build('cam', { n, tec: ip ? 'ip' : 'ana', cabo, res: l[0].p.mp === 8 ? '8' : l[0].p.mp === 5 ? '5' : '2' }, pr, P);
      for (const x of b.rows) { const t = CAM[x.role]; if (!t) continue;
        const role = t[0] === 'cabo' ? (!ip && cabo === 'coax' ? 'coax' : 'utp') : t[0], c = { c: x.code };
        if (x.role === 'fonte') Object.assign(c, { l: 'Fonte 12 V', r: n > 1 ? `Uma só liga as ${n} câmeras, com folga` : 'Liga a câmera, com folga para mais uma ou duas', ok: 1 });
        if (x.role === 'grav') { const ch = P[x.code].ch; Object.assign(c, { r: `${ch ? ch + ' canais, g' : 'G'}rava as imagens e mostra no celular`, ok: ip ? 0 : 1 }); }
        if (x.role === 'bnc') c.r = 'Liga o cabo na câmera e no gravador, pacote com 10'; if (x.role === 'p4') c.r = 'Liga a energia da câmera, pacote com 10';
        if (x.role === 'switch') Object.assign(c, { l: `Switch PoE ${n <= 4 ? '4' : n <= 8 ? '8' : '24'} portas` });
        if (x.role === 'hd' && quote.some((y) => ITENS.hd[4].test(norm(y.n)))) continue;
        por(role, t[1], x.qty, 1, c); }
      por('vbox', 'inst', n, 0, dome ? { c: '4568008', l: 'Caixa VBOX', r: 'Esconde os conectores e deixa o acabamento limpo' } : {});
      por('rackc', 'mais', 1, 1); por('nob', 'mais', 1, 1);
    }
    function gravador(p, q, k) {
      const ch = p.ch || Number((/(?:mhdx|nvd) ?\d*?(04|08|16|32|64)\b/.exec(norm(p.n)) || [])[1]) || 4, ip = k === 'nvr';
      if (!/c\/ ?(hd|ssd)|chd \d/.test(norm(p.n))) por('hd', 'usa', q, 0, { c: ch <= 4 ? 'b7453' : ch <= 16 ? '4600075' : '4600076', r: 'O gravador vem sem HD, e sem ele não guarda as imagens' });
      if (!ip) { alt = true; por('fonte', 'usa', q, 0, { c: ch <= 8 ? '4820077' : ch <= 16 ? '4820076' : '4820079', l: 'Fonte 12 V das câmeras', r: `Uma só liga até ${ch} câmeras`, ok: 0 });
        if (cabo === 'coax') { por('bnc', 'usa', Math.ceil(ch * 2 / 10) * q, 0, { r: '2 por câmera, pacote com 10' }); por('p4', 'usa', Math.ceil(ch / 10) * q, 0, { r: '1 por câmera, pacote com 10' }); } else por('balun', 'usa', ch * q, 0, { r: '1 par por câmera, usando cabo de rede' });
      } else if (!/\d-?p\b|\bpe\b/.test(norm(p.n))) por('sw', 'usa', q, 0, { c: ch <= 4 ? '4760069' : ch <= 8 ? '4301359' : '4760127', l: `Switch PoE ${ch <= 4 ? 4 : ch <= 8 ? 8 : 24} portas`, r: 'Liga as câmeras com um cabo só' });
      por('hdmi', 'inst', q, 0); por('rackc', 'mais', 1, 1); por('nob', 'mais', 1, 1); por('filtro', 'mais', 1, 1);
    }
    return { list: [...out.values()].sort((a, b) => a.g - b.g), alt };
  }

  const ficha = (x, P) => P[x.code] || { k: x.code, n: x.name || '', f: '' };
  // Um produto da Busca: o que oferecer junto, na quantidade que já está na cotação (ou 1)
  function produto(it, quote, P, cabo) {
    const q = quote.filter((x) => x.code === it.code).reduce((a, x) => a + (Number(x.qty) || 1), 0) || 1, p = ficha(it, P);
    return { ...montar([{ p, q }], quote.filter((x) => x.code !== it.code).map((x) => ficha(x, P)), P, cabo), qty: q };
  }
  // A cotação inteira: o que falta para o kit do cliente fechar
  const cotacao = (quote, P, cabo) => montar(quote.map((x) => ({ p: ficha(x, P), q: Number(x.qty) || 1 })), quote.map((x) => ficha(x, P)), P, cabo);

  // Item da Tabela sem ligação com o B2B, mas com o MESMO produto lá: de onde vem a foto (código do B2B)
  const FOTO = { 4760069: '5503', 4600076: '6422' };
  root.COPJunto = { GRUPOS, ITENS, FOTO, produto, cotacao, regra };
})(typeof window !== 'undefined' ? window : globalThis);
