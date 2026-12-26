/* COP-Vendas · Regras do 📦 Montar kit e do 🧩 Vai junto.
   Só contas, sem tela: o mesmo arquivo serve para a extensão e para o aplicativo.
   ok: 1 = conta tirada do manual, da ficha técnica ou da Tabela; ok: 0 = proposta nossa, o vendedor confere. */
(function (root) {
  'use strict';
  const up = Math.ceil;
  const pick = (list, n) => (list.find(([max]) => n <= max) || list[list.length - 1])[1];
  const pl = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const num = (n, d) => n.toLocaleString('pt-BR', { maximumFractionDigits: d || 0 });
  const SN = [['nao', 'Não'], ['sim', 'Sim']];

  /* Cada segmento: sub = o que vem (cartão do passo 1); fields = perguntas do passo 2, com hint = o que a resposta muda;
     pads = os três padrões do passo 3; main = papéis que aparecem no cartão do padrão; src = de onde saem as contas. */
  const TYPES = {
    cam: { icon: '📹', name: 'Câmeras', sub: 'Câmera, gravador, HD, fonte, cabo e conectores', main: ['cam', 'camd', 'grav', 'hd'],
      about: 'Kit completo com gravador. O gravador e o HD ficam no local e as imagens também abrem no celular.',
      fields: [
        { k: 'n', label: 'Quantas câmeras?', def: 4, min: 1, max: 64, quick: [4, 8, 16], hint: 'Define os canais do gravador, a fonte, os conectores e o cabo.' },
        { k: 'lugar', label: 'Onde vão ficar?', def: 'ext', opts: [['ext', 'Fora'], ['int', 'Dentro'], ['mix', 'Fora e dentro']], hint: 'Fora usa câmera bullet, dentro usa dome.' },
        { k: 'nd', label: 'Dessas, quantas dentro?', def: 2, min: 1, max: 64, when: (i) => i.lugar === 'mix' },
        { k: 'tec', label: 'Tipo de câmera', def: 'ana', opts: [['ana', 'Analógica'], ['ip', 'IP']], hint: 'Analógica usa DVR, fonte e cabo coaxial. IP usa NVR e switch PoE, com um cabo de rede só para imagem e energia.' },
        { k: 'res', label: 'Qualidade da imagem', def: '2', opts: (i) => i.tec === 'ip' ? [['2', 'Full HD'], ['5', '4 MP']] : [['2', 'Full HD'], ['5', '5 MP'], ['8', '4K']], hint: 'Mais qualidade pede outro gravador e ocupa mais HD.' },
        { k: 'noite', label: 'Imagem à noite', def: 'ir', opts: [['ir', 'Preto e branco'], ['cor', 'Colorida']], hint: 'Colorida usa a linha Full Color.' },
        { k: 'dias', label: 'Quantos dias de gravação?', def: 15, min: 1, max: 90, quick: [7, 15, 30], hint: 'Define o tamanho do HD.' },
        { k: 'cabo', label: 'Cabo', def: 'coax', opts: [['coax', 'Coaxial'], ['utp', 'Rede + balun']], when: (i) => i.tec === 'ana' },
        { k: 'm', label: 'Metros até cada câmera', def: 25, min: 1, max: 300, hint: 'Conta os rolos sem emenda no meio do caminho.' },
        { k: 'luz', label: 'Continuar gravando sem energia?', def: 'nao', opts: SN, hint: 'Sim coloca um nobreak.' }],
      pads: { eco: 'Câmera da linha de entrada', pop: 'Linha intermediária, alcance maior ou detecção de pessoas', top: 'Melhor câmera da faixa e gravador superior' },
      notes: ['O acesso pelo celular usa a internet do local e o aplicativo do fabricante. Não pede outro produto.'],
      src: ['Manual MHDX 1204/1208: 1 HD e gasto de 56 MB a 1,76 GB por hora por câmera', 'Tabela comparativa dos gravadores: canais e HD máximo', 'Ficha das câmeras: 0,22 A cada'] },
    wifi: { icon: '📷', name: 'Câmera Wi-Fi', sub: 'Câmera sem gravador, cartão de memória e reforço do Wi-Fi', main: ['cam', 'sd', 'ap'],
      about: 'Para quem não quer gravador nem cabo de imagem. Cada câmera grava no próprio cartão e precisa de uma tomada por perto.',
      fields: [
        { k: 'n', label: 'Quantas câmeras?', def: 2, min: 1, max: 32, quick: [1, 2, 4] },
        { k: 'lugar', label: 'Onde vão ficar?', def: 'ext', opts: [['ext', 'Fora'], ['int', 'Dentro']], hint: 'Fora precisa de câmera protegida contra chuva.' },
        { k: 'noite', label: 'Imagem à noite', def: 'ir', opts: [['ir', 'Preto e branco'], ['cor', 'Colorida']], hint: 'Colorida usa a linha Full Color.' },
        { k: 'grava', label: 'Gravar no cartão?', def: 'sim', opts: [['sim', 'Sim'], ['nao', 'Só ao vivo']], hint: 'As câmeras vêm sem cartão.' },
        { k: 'dias', label: 'Quantos dias de gravação?', def: 5, min: 1, max: 30, quick: [3, 5, 10], hint: 'Define o tamanho do cartão, até 256 GB.', when: (i) => i.grava === 'sim' },
        { k: 'sinal', label: 'O Wi-Fi chega bem nas câmeras?', def: 'sim', opts: [['sim', 'Chega'], ['nao', 'Não chega']], hint: 'Se não chega, entra um ponto de Wi-Fi.' }],
      pads: { eco: 'Modelo de entrada', pop: 'Linha intermediária', top: 'Mais recursos, como giro ou detecção inteligente' },
      src: ['Ficha VIPW 1230: cartão até 256 GB não incluso, fonte inclusa, IP67, Wi-Fi 2,4 GHz e sem PoE'] },
    alarme: { icon: '🚨', name: 'Alarme', sub: 'Central, sensores, sirene, bateria e controles', main: ['central', 'xas', 'ivp', 'sir'],
      about: 'Avisa no celular e dispara a sirene. Serve para casa, loja e escritório.',
      fields: [
        { k: 'fio', label: 'Com fio ou sem fio?', def: 'sem', opts: [['sem', 'Sem fio'], ['com', 'Com fio']], hint: 'Sem fio não quebra parede. Com fio usa sensores mais baratos, mas precisa passar cabo.' },
        { k: 'ap', label: 'Portas e janelas', def: 4, min: 0, max: 64, hint: '1 sensor de abertura em cada uma.' },
        { k: 'aco', label: 'Portas de aço (loja)', def: 0, min: 0, max: 20, hint: 'Usa um sensor próprio, mais forte.', when: (i) => i.fio === 'com' },
        { k: 'amb', label: 'Salas e corredores', def: 2, min: 0, max: 64, hint: '1 sensor de presença em cada um.' },
        { k: 'fora', label: 'Áreas externas', def: 0, min: 0, max: 16, hint: 'Quintal e garagem aberta usam sensor próprio para área externa.' },
        { k: 'pet', label: 'Tem animais?', def: 'nao', opts: SN, hint: 'Sim usa sensor PET, que ignora animais pequenos.' },
        { k: 'net', label: 'Como avisa no celular?', def: 'cabo', opts: [['cabo', 'Cabo de rede'], ['wifi', 'Wi-Fi'], ['chip', 'Chip 4G']], hint: 'Wi-Fi e chip mudam a central. O chip continua avisando se a internet cair.' },
        { k: 'sirx', label: 'Sirene do lado de fora?', def: 'sim', opts: [['sim', 'Sim'], ['nao', 'Não']] },
        { k: 'ctl', label: 'Controles remotos', def: 2, min: 0, max: 30, hint: '1 por pessoa que liga e desliga.' }],
      pads: { eco: 'Central de entrada', pop: 'Central maior, com folga para crescer', top: 'Central mais completa e sirene mais forte' },
      src: ['Manual ANM 24 NET: 4 zonas com fio, até 20 sensores sem fio, bateria 12 V 7 Ah não inclusa', 'Manual AMT 8000 LITE e PRO: até 64 sensores, sirene e bateria inclusas, Wi-Fi só na PRO', 'Ficha AMT 2018 E SMART: 16 zonas com fio na placa, bateria não inclusa'] },
    cerca: { icon: '⚡', name: 'Cerca elétrica', sub: 'Central, hastes, fio, sirene, bateria e placas', main: ['central', 'haste', 'fio', 'sir'],
      about: 'Kit para o muro. A quantidade de hastes, fio e placas sai dos metros.',
      fields: [
        { k: 'm', label: 'Metros de muro', def: 40, min: 1, max: 2000, quick: [20, 40, 80], hint: 'Uma haste a cada 3 metros e uma placa a cada 10.' },
        { k: 'fios', label: 'Quantos fios?', def: '4', opts: [['4', '4 fios'], ['6', '6 fios']], hint: 'Muda a haste e a quantidade de fio.' },
        { k: 'cantos', label: 'Cantos do muro', def: 2, min: 0, max: 40, hint: 'Cada canto leva uma haste própria.' },
        { k: 'port', label: 'Portões no caminho', def: 1, min: 0, max: 10, hint: 'Cada portão leva uma haste de cada lado.' },
        { k: 'app', label: 'Controlar pelo celular?', def: 'nao', opts: SN, hint: 'Sim usa a central com Wi-Fi.' },
        { k: 'ctl', label: 'Controles remotos', def: 1, min: 0, max: 20 }],
      pads: { eco: 'Central de entrada, até 1.600 m de fio', pop: 'Central mais forte, até 3.000 m de fio', top: 'Central com Wi-Fi e aplicativo, até 5.000 m de fio' },
      src: ['Manuais ELC 5001, 5002/5003 e 6012 NET: metros de fio, haste a cada 3 m, placa a cada 10 m, bateria 12 V 7 Ah', 'Manual ELC 6012 NET: aterramento com mais de 2 m, cabo de alta isolação até 60 m'] },
    inter: { icon: '📞', name: 'Interfonia', sub: 'Casa ou prédio: porteiro, vídeo, interfones e fechadura', main: ['porteiro', 'central', 'fone', 'fech'],
      about: 'Atende quem chega e abre o portão. Muda bastante entre casa e prédio.',
      fields: [
        { k: 'local', label: 'Onde é?', def: 'casa', opts: [['casa', 'Casa ou loja'], ['predio', 'Prédio']] },
        { k: 'vid', label: 'Como quer atender?', def: 'video', opts: [['audio', 'Só voz'], ['video', 'Com vídeo'], ['cel', 'Pelo celular']], hint: 'Pelo celular usa a linha Wi-Fi, que toca mesmo fora de casa.', when: (i) => i.local === 'casa' },
        { k: 'pt', label: 'Aparelhos dentro da casa', def: 1, min: 1, max: 5, quick: [1, 2, 3], hint: 'O primeiro já vem com o porteiro.', when: (i) => i.local === 'casa' },
        { k: 'mc', label: 'Metros do portão até a casa', def: 20, min: 1, max: 300, when: (i) => i.local === 'casa' },
        { k: 'n', label: 'Quantos apartamentos?', def: 8, min: 1, max: 350, quick: [8, 16, 48], hint: 'Define o tamanho do porteiro ou da central.', when: (i) => i.local === 'predio' },
        { k: 'port', label: 'Tem portaria?', def: 'nao', opts: [['nao', 'Não tem'], ['sim', 'Tem']], hint: 'Com portaria usa uma central. Sem portaria, um porteiro coletivo na entrada.', when: (i) => i.local === 'predio' },
        { k: 'm', label: 'Metros até cada apartamento', def: 30, min: 1, max: 2500, when: (i) => i.local === 'predio' },
        { k: 'abre', label: 'Abrir o portão pelo interfone?', def: 'sim', opts: [['sim', 'Sim'], ['nao', 'Não']], hint: 'Sim coloca a fechadura elétrica.' }],
      pads: { eco: 'Modelo e fechadura de entrada', pop: 'Linha intermediária', top: 'Mais recursos e fechadura superior' },
      src: ['Manual IPR 1010: até 3 extensões, cabo de rede até 50 m, fechadura 12 V 1 A', 'Manual IVR 1010: até 100 m, 1 extensão de vídeo e 3 de áudio', 'Fichas Collective, Comunic e CP: apartamentos e placas'] },
    portao: { icon: '🚪', name: 'Portão automático', sub: 'Motor, cremalheira, controles e sensor de segurança', main: ['motor', 'acion', 'crem', 'cel'],
      about: 'Motor para portão que corre para o lado (deslizante) ou que sobe (basculante).',
      fields: [
        { k: 'tipo', label: 'Como o portão abre?', def: 'des', opts: [['des', 'Corre para o lado'], ['bas', 'Sobe']], hint: 'O que corre usa cremalheira. O que sobe usa acionador.' },
        { k: 'kg', label: 'Peso do portão', def: '300', opts: (i) => i.tipo === 'bas' ? [['300', 'Até 300 kg'], ['400', 'Até 400'], ['500', 'Até 500']] : [['300', 'Até 300 kg'], ['400', 'Até 400'], ['600', 'Até 600'], ['800', 'Até 800']], hint: 'É o que define o motor. Na dúvida, escolha o maior.' },
        { k: 'm', label: 'Largura do portão, em metros', def: 3, min: 1, max: 30, quick: [3, 4, 6], hint: '1 barra de cremalheira por metro.', when: (i) => i.tipo === 'des' },
        { k: 'ac', label: 'Tamanho do acionador', def: '1.4', opts: [['1.25', '1,25 m'], ['1.4', '1,40'], ['1.8', '1,80'], ['2', '2,00'], ['2.25', '2,25']], hint: 'Meça do ponto de giro com o portão fechado até o ponto com ele aberto.', when: (i) => i.tipo === 'bas' },
        { k: 'uso', label: 'Quem usa?', def: 'casa', opts: [['casa', 'Uma casa'], ['cond', 'Prédio ou empresa']], hint: 'Prédio abre mais vezes: usa motor de 60 aberturas por hora, não de 30.' },
        { k: 'volt', label: 'Tomada do local', def: '220', opts: [['220', '220 V'], ['127', '127 V']], hint: 'Os motores rápidos são bivolt.' },
        { k: 'ctl', label: 'Quantos controles?', def: 2, min: 2, max: 200, hint: '2 já vêm com o motor.' },
        { k: 'app', label: 'Abrir pelo celular?', def: 'nao', opts: SN, hint: 'Sim coloca o módulo de aplicativo.' }],
      pads: { eco: 'Motor mais simples para esse peso', pop: 'Motor com mais folga', top: 'Linha FAST: abre em cerca de metade do tempo' },
      src: ['Tabela comparativa dos automatizadores: peso, tempo e aberturas por hora', 'Manuais do deslizante e do basculante: 2 controles inclusos, cremalheira e sensor de segurança à parte, disjuntor de 10 A'] },
    acesso: { icon: '🔐', name: 'Controle de acesso', sub: 'Fechadura digital ou leitor com eletroímã, fonte e botão', main: ['fdig', 'leitor', 'ima', 'fonte'],
      about: 'Para abrir a porta sem chave: com senha, tag ou rosto.',
      fields: [
        { k: 'jeito', label: 'Qual sistema?', def: 'lei', opts: [['dig', 'Fechadura digital'], ['lei', 'Leitor + eletroímã']], hint: 'Fechadura digital é para casa e sala pequena. Leitor com eletroímã é para empresa e condomínio.' },
        { k: 'n', label: 'Quantas portas?', def: 1, min: 1, max: 30, quick: [1, 2, 4] },
        { k: 'porta', label: 'A porta é de quê?', def: 'mad', opts: [['mad', 'Madeira ou metal'], ['vid', 'Vidro']], hint: 'Vidro pede suporte ou fechadura própria.' },
        { k: 'abre', label: 'Abrir com o quê?', def: 'tag', opts: [['tag', 'Senha ou tag'], ['face', 'Rosto']], when: (i) => i.jeito === 'lei' || i.porta === 'mad' },
        { k: 'pes', label: 'Quantas pessoas usam?', def: 10, min: 1, max: 5000, quick: [10, 30, 100], hint: '1 tag por pessoa.', when: (i) => i.jeito === 'lei' }],
      pads: { eco: 'Modelo de entrada', pop: 'Linha intermediária', top: 'Mais recursos e botão sem toque' },
      src: ['Guia FE 20150: 12 V, 0,4 A, só área interna ou coberta, suporte à parte para vidro', 'Ficha SS 3532 MF: 12 V 2 A, 10.000 rostos, fonte não inclusa', 'Ficha SS 1520 W: 3.000 pessoas, até 24 W'] },
    incendio: { icon: '🔥', name: 'Incêndio e emergência', sub: 'Central, detectores, acionadores, luz e placa de saída', main: ['central', 'fum', 'acion', 'luz'],
      about: 'Lista inicial para orçar. A lista final sai do projeto de um responsável técnico, conforme o Corpo de Bombeiros do estado.',
      fields: [
        { k: 'm2', label: 'Área total, em m²', def: 300, min: 10, max: 10000, quick: [100, 300, 600], hint: '1 detector de fumaça cobre até 81 m².' },
        { k: 'and', label: 'Quantos andares?', def: 1, min: 1, max: 30, hint: 'Pelo menos 1 acionador em cada andar.' },
        { k: 'sal', label: 'Salas fechadas', def: 4, min: 1, max: 200, hint: 'Cada sala fechada leva pelo menos 1 detector.' },
        { k: 'coz', label: 'Cozinhas e áreas com vapor', def: 0, min: 0, max: 30, hint: 'Usam detector de temperatura, para a fumaça não disparar à toa.' },
        { k: 'sai', label: 'Portas de saída', def: 2, min: 1, max: 60, hint: '1 placa de saída em cada.' },
        { k: 'luz', label: 'Incluir luz de emergência?', def: 'sim', opts: [['sim', 'Sim'], ['nao', 'Não']] }],
      pads: { eco: 'Convencional: mostra em qual parte do prédio foi', pop: 'Convencional, com sinalizador separado do acionador', top: 'Endereçável: mostra exatamente qual detector disparou' },
      src: ['Manual CIC 06L: 6 laços, até 20 dispositivos em cada', 'NT-19 do Corpo de Bombeiros de Goiás (NBR 17240): 81 m² por detector de fumaça, 36 m² por detector de temperatura, acionador a no máximo 30 m. Confira a regra do seu estado'] },
    rede: { icon: '📶', name: 'Wi-Fi e rede', sub: 'Pontos de Wi-Fi, switch, cabo e conectores', main: ['ap', 'apx', 'switch'],
      about: 'Wi-Fi para casa grande, loja, escritório e pousada, com pontos de rede por cabo.',
      fields: [
        { k: 'm2', label: 'Área interna, em m²', def: 200, min: 0, max: 5000, quick: [100, 200, 400], hint: '1 ponto de Wi-Fi cobre até 200 m². Paredes diminuem o alcance.' },
        { k: 'and', label: 'Quantos andares?', def: 1, min: 1, max: 20, hint: 'Pelo menos 1 ponto por andar.' },
        { k: 'pes', label: 'Aparelhos conectados ao mesmo tempo', def: 40, min: 1, max: 3000, quick: [40, 100, 300], hint: 'Conte celulares, computadores e TVs.' },
        { k: 'ext', label: 'Área externa, em m²', def: 0, min: 0, max: 5000, quick: [0, 300, 600], hint: 'Usa um ponto próprio para chuva, que cobre até 350 m².' },
        { k: 'cab', label: 'Tomadas de rede com cabo', def: 2, min: 0, max: 40, hint: 'Computador, impressora, TV, gravador.' },
        { k: 'm', label: 'Metros até cada ponto', def: 20, min: 1, max: 100 }],
      pads: { eco: 'Wi-Fi 5, até 100 aparelhos por ponto', pop: 'Wi-Fi 6, até 256 aparelhos por ponto', top: 'Wi-Fi 6 mais rápido' },
      src: ['Ficha AP 310: 200 m², 100 aparelhos, injetor incluso', 'Ficha AP 1800 AX: 200 m², 256 aparelhos, PoE 802.3at', 'Ficha AP 3000 AX OUTDOOR: 350 m², 256 aparelhos, IP67'] },
    casa: { icon: '🏠', name: 'Casa inteligente', sub: 'Interruptores, tomadas, ar, TV, cortina e sensores', main: ['i1', 'i2', 'i3', 'hub'],
      about: 'Ligar luz, ar e tomada pelo celular ou por voz.',
      fields: [
        { k: 'i1', label: 'Interruptores de 1 tecla', def: 2, min: 0, max: 60 },
        { k: 'i2', label: 'Interruptores de 2 teclas', def: 2, min: 0, max: 60 },
        { k: 'i3', label: 'Interruptores de 3 teclas', def: 0, min: 0, max: 60 },
        { k: 'neu', label: 'Tem fio neutro na caixa do interruptor?', def: 'sim', opts: [['sim', 'Tem ou vai passar'], ['nao', 'Não tem']], hint: 'O interruptor precisa do neutro para funcionar.' },
        { k: 'tom', label: 'Tomadas', def: 1, min: 0, max: 60 },
        { k: 'ir', label: 'Salas com ar ou TV', def: 1, min: 0, max: 30, hint: '1 controle infravermelho por sala, no lugar do controle remoto.' },
        { k: 'cor', label: 'Cortinas', def: 0, min: 0, max: 30 },
        { k: 'sen', label: 'Sensores de porta', def: 0, min: 0, max: 30, hint: 'Avisam no celular quando a porta abre. Precisam da central.' }],
      pads: { eco: 'Módulo atrás do interruptor que já existe, por Wi-Fi', pop: 'Interruptor novo de toque, por Wi-Fi', top: 'Interruptor novo com central Zigbee, sem pesar no Wi-Fi' },
      src: ['Manual EIZ 1001: precisa de neutro, caixa 4x2 e da central MCA 1002', 'Guia das centrais: até 32 aparelhos'] },
    nobreak: { icon: '🔋', name: 'Nobreak', sub: 'Para internet, computador ou câmeras', main: ['nob'],
      about: 'Mantém ligado quando falta energia. O modelo sai da soma dos watts dos aparelhos.',
      fields: [
        { k: 'uso', label: 'O que vai manter ligado?', def: 'pc', opts: [['net', 'Só o roteador'], ['pc', 'Computador ou caixa'], ['cftv', 'Câmeras']], hint: 'Só o roteador usa um nobreak pequeno, de 12 V.' },
        { k: 'w', label: 'Soma dos aparelhos, em watts', def: 200, min: 10, max: 750, quick: [150, 300, 600], hint: 'Está na etiqueta de cada aparelho. Escolhemos com 20% de folga.', when: (i) => i.uso !== 'net' },
        { k: 'volt', label: 'Tomada do local', def: '220', opts: [['220', '220 V'], ['127', '127 V'], ['bi', 'Bivolt']], when: (i) => i.uso !== 'net' },
        { k: 'n', label: 'Quantos lugares?', def: 1, min: 1, max: 50 },
        { k: 'fil', label: 'Precisa de mais tomadas?', def: 'nao', opts: SN, hint: 'Sim coloca um protetor com 5 tomadas.' }],
      pads: { eco: 'O menor que aguenta', pop: 'Um tamanho acima, para durar mais', top: 'Onda senoidal, para aparelho mais sensível' },
      notes: ['O fabricante não informa os minutos de duração nesta ficha. Não prometa tempo ao cliente sem conferir.'],
      src: ['Ficha ATTIV 600: 600 VA = 300 W, 4 tomadas'] },
    tel: { icon: '☎️', name: 'Telefonia', sub: 'Central PABX, placas e telefones', main: ['central', 'pram', 'plin', 'fone'],
      about: 'Central pequena, até 4 linhas ou 12 ramais, para loja, clínica e escritório.',
      fields: [
        { k: 'lin', label: 'Linhas telefônicas', def: 2, min: 1, max: 4, quick: [1, 2, 3], hint: 'A central vem com 2.' },
        { k: 'ram', label: 'Ramais', def: 4, min: 1, max: 12, quick: [4, 8, 12], hint: 'A central vem com 4. Cada placa soma mais 4.' },
        { k: 'sf', label: 'Desses, quantos sem fio?', def: 0, min: 0, max: 12 },
        { k: 'dis', label: 'Mensagem de atendimento automático?', def: 'nao', opts: SN, hint: 'Aquela de “digite 1 para vendas”.' }],
      pads: { eco: 'Telefones mais simples', pop: 'Telefones de mesa padrão', top: 'Telefones com visor e identificador' },
      src: ['Ficha Modulare+: 2 linhas e 4 ramais, até 4 linhas e 12 ramais, 2 espaços para placas, identificador incluso'] }
  };
  const PADS = [['eco', '💰', 'Econômico'], ['pop', '👍', 'Intermediário'], ['top', '🏆', 'Melhor']];

  const DVR = { 2: [[4, '4581250'], [8, '4581253'], [16, '4900452'], [32, '4900022']], 5: [[4, '4900541'], [8, '4900584'], [16, '4900560'], [32, '4900628']], 8: [[8, '4580862'], [16, '4580649']] };
  const NVR = [[4, '4581062'], [8, '4581013'], [16, '4581218'], [32, '4900044']];
  const FONTE = [[3, '4820077'], [5, '4820076'], [10, '4820079'], [15, '4820081'], [20, '4820080']];
  const HAS_HD = /C\/ ?(HD|SSD)/i;
  // [fora, dentro] por tipo, qualidade e noite, na ordem dos padrões
  const CAMS = {
    ana2ir: { eco: ['4900045', '4900046'], pop: ['4560164', '4560163'], top: ['4560164', '4560163'] },
    ana2cor: { eco: ['4560182', '4560176'], pop: ['4560096', '4560094'], top: ['4301661', '4301659'] },
    ana5: { eco: ['4560107', '4560108'] }, ana8ir: { eco: ['4565150', '4565150'] }, ana8cor: { eco: ['4301374', '4301374'] },
    ip2ir: { eco: ['4570041', '4570042'], pop: ['4570045', '4570046'], top: ['4564068', '4564069'] },
    ip2cor: { eco: ['4570070', '4570071'], pop: ['4900027', '4900014'], top: ['4900872', '4900874'] },
    ip5ir: { eco: ['4570044', '4570043'], pop: ['4570051', '4570052'], top: ['4570017', '4570018'] },
    ip5cor: { eco: ['4570058', '4570056'], pop: ['4570058', '4570056'], top: ['4900867', '4900870'] }
  };
  const HDS = [[1000, 'b7453'], [2000, '4600075'], [4000, '4600076'], [6000, '4600079'], [8000, '4600097'], [14000, '4600134'], [18000, '4600194']];
  const MBPS = { 2: 2, 5: 4, 8: 8 }; // gravação contínua, proposta nossa dentro da faixa do manual

  const optsOf = (f, i) => typeof f.opts === 'function' ? f.opts(i) : f.opts;
  const defaults = (type) => ({ pad: 'pop', ...Object.fromEntries(TYPES[type].fields.map((f) => [f.k, f.def])) });
  const asked = (type, inp) => { const i = { ...defaults(type), ...inp }; return TYPES[type].fields.filter((f) => !f.when || f.when(i)); };
  // Respostas em uma linha, para o topo da conferência
  function answers(type, inp) {
    const i = clean(type, inp);
    return asked(type, i).map((f) => { if (!f.opts) return { label: f.label.replace(/\?$/, ''), v: String(i[f.k]) }; const o = optsOf(f, i).find(([v]) => v === i[f.k]); return { label: f.label.replace(/\?$/, ''), v: o ? o[1] : '' }; });
  }
  function clean(type, inp) {
    const i = { ...defaults(type), ...inp };
    for (const f of TYPES[type].fields) {
      if (f.opts) { const o = optsOf(f, i); if (!o.some(([v]) => v === i[f.k])) i[f.k] = o[o.length - 1][0]; }
      else i[f.k] = Math.min(f.max, Math.max(f.min, Math.round(Number(i[f.k]) || 0)));
    }
    if (!PADS.some(([p]) => p === i.pad)) i.pad = 'pop';
    return i;
  }

  // Rolos de cabo sem emenda: quantas descidas cabem em cada rolo
  function rolls(n, m, roll) { return m > roll ? up((n * m) / roll) : up(n / Math.floor(roll / m)); }

  /* Devolve { rows, warns, notes }. picks = trocas feitas pelo vendedor: { papel: código }. P = produtos por código. */
  function build(type, inp, picks, P) {
    const i = clean(type, inp), rows = [], warns = [], notes = [...(TYPES[type].notes || [])];
    const by = (eco, pop, top) => ({ eco, pop, top })[i.pad];
    const add = (role, label, code, qty, why, ok, off) => {
      const p = P[(picks || {})[role]] || P[code];
      if (!p && qty > 0) warns.push(`${label}: o modelo que usamos (cód. ${code.replace(/^b/, '')}) não está na sua Tabela. Coloque outro em “➕ Colocar outro produto no kit”.`);
      if (p && qty > 0) rows.push({ role, label, code: p.k, qty, why, ok: ok ? 1 : 0, off: !!off, swapped: p.k !== code });
      return p;
    };
    const utp = (n, m, ok) => { const small = n * m <= 100; add('cabo', 'Cabo de rede', small ? 'b10116' : 'b10113', rolls(n, m, small ? 100 : 305), `${n} × ${m} m = ${num(n * m)} m, sem emenda`, ok); };
    ({ cam, wifi, cerca, alarme, inter, portao, acesso, incendio, rede, casa, nobreak, tel })[type]();
    return { rows, warns, notes };

    function cam() {
      const n = i.n, ip = i.tec === 'ip', nd = i.lugar === 'int' ? n : i.lugar === 'mix' ? Math.min(i.nd, n) : 0, nf = n - nd;
      const cor = i.noite === 'cor', key = i.tec + i.res, set = CAMS[key] || CAMS[key + i.noite], duo = set[i.pad] || set.eco;
      const c1 = add('cam', nd ? 'Câmera de fora' : 'Câmera', duo[0], nf, pl(nf, 'câmera pedida', 'câmeras pedidas'), 1);
      const c2 = add('camd', nf ? 'Câmera de dentro' : 'Câmera', duo[1], nd, pl(nd, 'câmera pedida', 'câmeras pedidas'), 1);
      if (!ip && i.res === '5' && !cor) notes.push('Na Tabela, as câmeras de 5 MP são todas da linha colorida.');
      if (!set[i.pad]) notes.push('Só há um modelo desta faixa na Tabela: os três padrões usam a mesma câmera.');
      const mps = [nf && c1, nd && c2].filter(Boolean).map((c) => c.mp === 8 ? 8 : c.mp === 5 ? 5 : ip ? Number(i.res) : 2), mp = Math.max(2, ...mps);
      const line = ip ? NVR : i.pad === 'top' ? DVR[mp === 2 ? 5 : 8] : DVR[mp];
      const g = add('grav', 'Gravador', pick(line, n), 1, '', 1), row = rows[rows.length - 1];
      if (g) row.why = g.ch ? `${g.ch} canais para ${pl(n, 'câmera', 'câmeras')}${g.ch > n && g.ch <= 32 ? `, sobra ${g.ch - n === 1 ? '1 canal' : `${g.ch - n} canais`} para crescer` : ''}` : 'Confira os canais deste modelo';
      if (g && !g.ch) row.ok = 0;
      if (g && g.ch && g.ch < n) warns.push(`O gravador tem ${g.ch} canais e são ${n} câmeras. Troque o gravador ou use dois.`);
      if (g && !ip && mp > 2 && /MHDX 1\d{3}/i.test(g.n)) warns.push('A câmera é de resolução maior que Full HD. Confira se este DVR aceita.');
      if (g && !HAS_HD.test(g.n)) {
        const gb = n * (MBPS[mp] || 2) * 10.8 * i.dias, hd = HDS.find(([t]) => gb <= t) || HDS[HDS.length - 1], tb = (x) => `${num(x / 1000, 1)} TB`;
        add('hd', 'HD', hd[1], 1, `${pl(n, 'câmera', 'câmeras')} por ${pl(i.dias, 'dia', 'dias')} gravando direto: cerca de ${tb(gb)}. Gravando só movimento, dura mais`, 0);
        if (gb > hd[0]) warns.push(`${i.dias} dias pedem cerca de ${tb(gb)}, mais que o maior HD da lista. Diminua os dias, grave só movimento ou use dois gravadores.`);
        else if (hd[0] > 8000) warns.push('Confira se este gravador aceita um HD deste tamanho.');
      }
      if (ip) {
        add('switch', 'Switch PoE', pick([[4, '4760069'], [8, '4301359'], [24, '4760127']], n), up(n / 24), 'Alimenta as câmeras pelo cabo de rede. Confira a potência total', 0);
        add('rj45', 'Conector RJ45', 'b3334', n * 2, '2 por câmera, um em cada ponta', 1);
        utp(n, i.m, 0);
        if (i.m > 100) warns.push('Cabo de rede vai até 100 metros por câmera. Acima disso precisa de outra solução.');
      } else {
        const amps = n * 0.22 * 1.3;
        add('fonte', 'Fonte 12 V', pick(FONTE, amps), amps > 20 ? up(amps / 20) : 1, `${n} × 0,22 A + 30% de folga = ${num(amps, 1)} A${cor || mp > 2 ? '. Confira o gasto desta câmera na ficha' : ''}`, 0);
        if (i.cabo === 'coax') {
          add('bnc', 'Conector BNC', '4568006', up((n * 2) / 10), `2 por câmera = ${n * 2}, pacote com 10`, 1);
          add('p4', 'Conector P4', '4568005', up(n / 10), `1 por câmera = ${n}, pacote com 10`, 1);
          add('cabo', 'Cabo coaxial', 'b6776', rolls(n, i.m, 100), `${n} × ${i.m} m = ${num(n * i.m)} m, rolo de 100 m sem emenda`, 0);
        } else {
          add('balun', 'Balun', '4810039', n, '1 par por câmera. Confira a alimentação', 0);
          utp(n, i.m, 0);
        }
      }
      if (i.luz === 'sim') add('nob', 'Nobreak', '4822202', 1, 'Para o gravador e a fonte. Some os watts e confira quanto tempo dura', 0);
      add('caixa', 'Caixa de proteção', nf ? '4568009' : '4568008', n, 'Opcional, 1 por câmera', 0, true);
      if (n > (ip || mp < 8 ? 32 : 16)) warns.push('Passou do maior gravador desta lista. Divida em dois gravadores.');
    }

    function wifi() {
      const n = i.n, ext = i.lugar === 'ext', cor = i.noite === 'cor';
      const code = ext ? cor ? by('4570036', '4900838', '4900500') : by('4570050', '4570036', '4900500') : cor ? by('4570034', '4570036', '4900838') : by('4570059', '4570036', '4570028');
      add('cam', 'Câmera Wi-Fi', code, n, `${pl(n, 'câmera pedida', 'câmeras pedidas')}${ext && code !== '4570050' ? '. Confira na ficha se aceita chuva' : ''}`, !ext || code === '4570050');
      if (i.grava === 'sim') {
        const gb = 2 * 10.8 * i.dias, sd = [[32, '4300550'], [64, '4300549'], [128, '4300580'], [256, '4300548']], s = sd.find(([t]) => gb <= t) || sd[3];
        add('sd', 'Cartão de memória', s[1], n, `1 por câmera. ${pl(i.dias, 'dia', 'dias')} gravando direto: cerca de ${num(gb)} GB. Só movimento, dura mais`, 0);
        if (gb > 256) warns.push(`${i.dias} dias gravando direto passam do cartão de 256 GB, o maior que a câmera aceita. Grave só movimento ou use o kit com gravador.`);
      }
      if (i.sinal === 'nao') add('ap', 'Ponto de Wi-Fi', ext ? '4750107' : by('4750008', '4750008', '4750178'), 1, 'Leva o sinal até perto das câmeras. Precisa de cabo de rede até o roteador', 0);
      notes.push('A câmera não aceita energia pelo cabo de rede. Precisa de tomada perto.');
      if (n > 8) warns.push('Com muitas câmeras, o Wi-Fi do local pode não aguentar. Compare com o kit com gravador.');
    }

    function cerca() {
      const total = i.m * Number(i.fios), app = i.app === 'sim';
      let cen = app ? 'net' : by('5001', '5002', 'net'); if (cen === '5001' && total > 1600) cen = '5002'; if (cen === '5002' && total > 3000) cen = 'net';
      const max = { 5001: 1600, 5002: 3000, net: 5000 }[cen], topp = i.pad === 'top';
      add('central', 'Central da cerca', { 5001: '4550005', 5002: '4550002', net: '4550014' }[cen], 1, `${i.m} m × ${i.fios} fios = ${num(total)} m de fio (vai até ${num(max)} m)${cen === 'net' ? '. Tem Wi-Fi e aplicativo' : ''}`, 1);
      if (total > max) warns.push('Passou de 5.000 m de fio. Divida em mais de uma central.');
      const h = up(i.m / 3) + 1;
      add('haste', 'Hastes', i.fios === '6' ? '4543560' : '4543559', h + i.port * 2, `Uma a cada 3 metros, mais a última${i.port ? `, mais ${i.port * 2} nos portões` : ''}`, !i.port);
      add('canto', 'Hastes de canto', 'b4037', i.cantos, '1 por canto. Confira se combina com as outras hastes e o número de isoladores', 0);
      add('fio', 'Fio de aço inox', 'b8200', up(total / 370), `${num(total)} m, rolo de 370 m`, 1);
      add('bat', 'Bateria', '4821000', 1, 'A central vem sem bateria. 12 V 7 Ah', 1);
      add('sir', 'Sirene', by('4543544', '4543546', '4543548'), 1, `1 por central, ${by('105', '115', '120')} dB`, 0);
      add('placa', 'Placa de advertência', 'b4031', Math.max(1, up(i.m / 10)), 'Uma a cada 10 metros. Cada lado do muro precisa ter pelo menos uma', 1);
      add('ctl', 'Controle remoto', '4540005', i.ctl, 'Para ligar e desligar. Confira se é o que você usa com esta central', 0);
      add('alta', 'Cabo de alta isolação', 'b1271', 1, 'Liga a central à cerca. Rolo de 50 m, meça a distância', 0);
      add('terra', 'Haste de aterramento', 'b10478', topp ? 3 : 1, 'O manual pede mais de 2 m em local úmido. Confira a quantidade no local', 0);
      if (i.port) notes.push('No portão, a cerca não pode dar choque em quem abre. Confira a passagem do fio no local.');
    }

    function alarme() {
      const sem = i.fio === 'sem', aco = sem ? 0 : i.aco, s = i.ap + i.amb + i.fora + aco, pet = i.pet === 'sim', petw = pet ? '. Confira o peso do animal' : '';
      if (!s) { warns.push('Informe pelo menos uma porta, janela ou ambiente.'); return; }
      if (sem) {
        const small = i.pad === 'eco' && s <= 20 && i.net === 'cabo' && !i.fora, pro = i.net === 'wifi' || i.pad === 'top';
        add('central', 'Central', small ? '4543512' : pro ? '4543589' : '4543590', 1, `${pl(s, 'sensor', 'sensores')} sem fio (vai até ${small ? 20 : 64})${small ? '' : `. Já vem com sirene e bateria${pro ? ' e tem Wi-Fi' : ''}`}`, 1);
        if (s > 64) warns.push('Passou de 64 sensores sem fio. Divida em mais de uma central.');
        add('xas', 'Sensor de abertura', small ? '4540040' : '4541032', i.ap, '1 por porta ou janela', 1);
        add('ivp', 'Sensor de presença', small ? '4541073' : i.pad === 'top' ? '4540056' : '4541034', i.amb, `1 por ambiente, linha PET${petw}`, !pet);
        add('ivx', 'Sensor externo', i.pad === 'top' ? '4540058' : '4541041', i.fora, `1 por área externa${petw}`, !pet);
        add('ctl', 'Controle remoto', small ? '4540005' : '4543513', i.ctl, pl(i.ctl, 'controle pedido', 'controles pedidos'), 1);
        if (small) { add('sir', 'Sirene', '4543544', 1, 'A central não tem sirene. 105 dB', 1); add('bat', 'Bateria', '4821000', 1, 'A central vem sem bateria. 12 V 7 Ah', 1); }
        else if (i.sirx === 'sim') add('sir', 'Sirene de fora', '4543514', 1, 'Sem fio, reforça a sirene da central. Confira se fica protegida da chuva', 0);
        if (i.net === 'chip') add('chip', 'Módulo 4G', '4543584', 1, 'A central aceita este módulo. O chip é do cliente', 1);
        if (!small) add('tec', 'Teclado', '4543515', 1, 'Opcional, para ligar com senha', 1, true);
      } else {
        const z = s, small = i.pad === 'eco' && z <= 4 && i.net === 'cabo', big = z > 16;
        add('central', 'Central', small ? '4543512' : big ? '4542300' : '4543578', 1, `${pl(z, 'sensor', 'sensores')} com fio, 1 por zona (vai até ${small ? 4 : big ? 64 : 16}${big ? ' com expansores' : ''})`, !big);
        if (big) warns.push('Acima de 16 zonas com fio, a central precisa de expansores e de receptor para o controle remoto. Confira com o técnico ou use sem fio.');
        if (z > 64) warns.push('Passou de 64 zonas. Divida em mais de uma central.');
        add('xas', 'Sensor de abertura', '4541037', up(i.ap / 5), `${i.ap} portas e janelas, conjunto com 5`, 1);
        add('xaco', 'Sensor de porta de aço', '4541043', aco, '1 por porta', 1);
        add('ivp', 'Sensor de presença', pet ? by('4541071', '4541071', '4541012') : by('4540019', '4540019', '4541012'), i.amb, `1 por ambiente${pet ? ', linha PET' : ''}${petw}`, !pet);
        add('ivx', 'Sensor externo', '4541076', i.fora, `1 por área externa${petw}`, !pet);
        add('ctl', 'Controle remoto', '4540005', i.ctl, pl(i.ctl, 'controle pedido', 'controles pedidos'), !big);
        add('sir', 'Sirene', by('4543544', '4543546', '4543548'), i.sirx === 'sim' ? 2 : 1, `${i.sirx === 'sim' ? '1 dentro e 1 fora' : '1 dentro'}, ${by('105', '115', '120')} dB. Confira a proteção contra chuva`, 0);
        add('bat', 'Bateria', '4821000', 1, 'A central vem sem bateria. 12 V 7 Ah', !big);
        if (i.net === 'chip') add('chip', 'Módulo 4G', big ? '4000234' : '4543584', 1, 'O chip é do cliente', !big);
        if (i.net === 'wifi') warns.push('As centrais com fio usam cabo de rede. Para Wi-Fi, escolha sem fio.');
        notes.push('O cabo dos sensores não está na Tabela. No manual, vai até 100 m por sensor.');
      }
    }

    function inter() {
      const lock = () => i.abre === 'sim' && add('fech', 'Fechadura elétrica', by('4679040', '4679060', '4679020'), 1, '12 V. Confira o tipo de porta ou portão', 0);
      if (i.local === 'casa') {
        const k = i.pt - 1;
        if (i.vid === 'audio') {
          const c = by('4521020', '4521010', '4520005');
          add('porteiro', 'Porteiro de voz', c, 1, 'Vem com a parte de fora e um aparelho de dentro', 1);
          add('fone', 'Aparelho a mais', c === '4521010' ? '4390521' : '4521810', Math.min(k, 3), c === '4521020' ? `${k} além do que já vem, vai até 3` : `${k} além do que já vem. Confira se serve neste modelo`, c === '4521020');
          if (k > 3) warns.push('Este porteiro aceita até 3 aparelhos a mais.');
          if (i.mc > 50) warns.push('Com cabo de rede vai até 50 metros. Acima disso, duplique o par ou use fio mais grosso.');
        } else if (i.vid === 'video') {
          add('porteiro', 'Videoporteiro', by('4520018', '4520004', '4520054'), 1, 'Vem com a parte de fora e um aparelho com tela', 1);
          if (k) add('tela', 'Segunda tela', '4520819', 1, 'Aceita 1 tela a mais. Confira se serve neste modelo', 0);
          if (k > 1) add('fone', 'Aparelho só de voz', '4521810', k - 1, 'Aceita até 3. Confira se serve neste modelo', 0);
          if (i.mc > 100) warns.push('O cabo vai até 100 metros no videoporteiro.');
        } else {
          add('porteiro', 'Videoporteiro Wi-Fi', by('4300300', '4520046', '4520040'), 1, 'Toca no celular, mesmo fora de casa', 1);
          add('tela', 'Tela a mais', by('4300299', '4520811', '4520041'), k, `${pl(k, 'aparelho', 'aparelhos')} além do que já vem. Confira o limite deste modelo`, 0);
          notes.push('Precisa de Wi-Fi bom perto do portão ou do aparelho de dentro.');
        }
        lock(); utp(1, i.mc, 0);
        return;
      }
      const n = i.n;
      if (i.port === 'nao') {
        const c = add('porteiro', 'Porteiro coletivo', pick([[4, '4500029'], [8, '4500027'], [12, '4500028'], [16, '4500038'], [20, '4500039'], [24, '4500040']], n), 1, '', 1);
        const m = c && /(\d+)i$/.exec(c.n), cap = m ? Number(m[1]) : 0;
        if (c) rows[0].why = cap ? `Para até ${cap} apartamentos` : 'Confira a capacidade deste modelo';
        if (n > 24) warns.push('O porteiro coletivo vai até 24 apartamentos. Acima disso, escolha “Tem portaria”.');
        else if (cap && cap < n) warns.push(`Este porteiro atende ${cap} apartamentos e são ${n}.`);
        add('fone', 'Interfone', '4502101', n, '1 por apartamento', 1);
        add('fonte', i.pad === 'top' ? 'Fonte com bateria' : 'Fonte 12 V 1 A', i.pad === 'top' ? '4820042' : '4301240', 1, `O porteiro não vem com fonte${i.pad === 'top' ? '. Esta segue sem energia' : ''}`, 0);
        lock();
        if (i.abre === 'sim') add('mod', 'Módulo da fechadura', '4500050', 1, 'Aciona a fechadura. Confira a ligação', 0);
        if (i.pad !== 'eco') add('tag', 'Chaveiro de acesso', '4684015', n * (i.pad === 'top' ? 2 : 1), `${i.pad === 'top' ? '2' : '1'} por apartamento`, 0);
        if (i.m > 250) warns.push('O fio vai até 250 metros por apartamento neste modelo.');
        cabo(n);
      } else {
        const need = n + 1, tot = n + 2; // apartamentos + interfone da portaria (+ porteiro da rua)
        const [cen, per, placa] = need <= 16 ? ['4503003', 8, 'p8'] : tot <= 48 ? ['4503001', 8, 'p8'] : tot <= 80 ? ['4500037', 16, '4920439'] : tot <= 112 ? ['4920433', 16, '4920439'] : tot <= 192 ? ['4920519', 32, '4920464'] : ['4503204', 32, '4920464'];
        const ram = cen === '4503003' ? need : tot;
        add('central', 'Central', cen, 1, `${n} apartamentos + portaria + porteiro da rua`, 1);
        add('placa', 'Placa de ramais', placa === 'p8' ? (i.m > 250 ? '4503309' : '4503300') : placa, up(ram / per), `${ram} ramais, ${per} por placa`, 1);
        if (tot > 352) warns.push('Passou de 352 ramais. Precisa de projeto.');
        if (i.m > 250 && placa !== 'p8') warns.push('Acima de 250 metros, confira a placa balanceada para esta central.');
        add('fone', 'Interfone', '4502101', n + 1, '1 por apartamento + 1 na portaria', 0);
        add('porteiro', 'Porteiro da rua', '4501001', 1, 'Ligado em um ramal da central', 1);
        lock(); cabo(n + 2);
      }
      function cabo(k) { add('cabo', 'Cabo CCI', 'b894', rolls(k, i.m, 200), `${k} × ${i.m} m = ${num(k * i.m)} m, 1 par por ramal, rolo de 200 m`, 0); }
    }

    function portao() {
      const v = i.volt === '127' ? 0 : 1, cond = i.uso === 'cond', kg = i.kg, fast = i.pad === 'top';
      if (i.tipo === 'des') {
        const T = { 300: { eco: ['4660301', '4660300'], pop: ['4660350', '4660351'], top: ['4660404'] }, 400: { eco: ['4660041', '4660047'], pop: ['4660350', '4660351'], top: ['4660404'] },
          600: { eco: ['4660500', '4660501'], pop: ['4660800', '4660801'], top: ['4660504'] }, 800: { eco: ['4660800', '4660801'], pop: ['4660800', '4660801'], top: ['4660802'] } }[kg];
        const lv = i.pad === 'eco' && cond && Number(kg) <= 400 ? 'pop' : i.pad, l = T[lv], code = l[v] || l[0];
        const cap = { eco: { 300: 300, 400: 400, 600: 600, 800: 800 }, pop: { 300: 400, 400: 400, 600: 800, 800: 800 }, top: { 300: 400, 400: 400, 600: 600, 800: 800 } }[lv][kg], ny = lv === 'eco' && Number(kg) <= 400;
        const sure = fast || kg === '300' && lv === 'eco';
        add('motor', 'Motor deslizante', code, 1, `Até ${cap} kg, abre em ${fast ? 6 : ny ? 14 : 11} s, ${ny ? 30 : 60} aberturas por hora. ${fast ? 'Bivolt' : sure ? `${i.volt} V` : `Confira se o código é o de ${i.volt} V`}`, sure);
        add('crem', 'Cremalheira', by('4661702', '4661703', '4661701'), i.m, `1 m cada, ${i.m} m de portão. Confira a sobra até o motor`, 0);
      } else {
        const T = { 300: { eco: ['4661301', '4661302'], pop: ['4661401', '4661402'], top: ['4661303'] }, 400: { eco: ['4661401', '4661402'], pop: ['4661501', '4661502'], top: ['4661403'] }, 500: { eco: ['4661501', '4661502'], pop: ['4661501', '4661502'], top: ['4661503'] } }[kg];
        const l = T[i.pad], code = l[v] || l[0], sure = fast || kg === '300' && i.pad === 'eco', cap = i.pad === 'pop' ? { 300: 400, 400: 500, 500: 500 }[kg] : kg;
        add('motor', 'Motor basculante', code, 1, `Até ${cap} kg, abre em cerca de ${fast ? 6 : 14} s com acionador de 1,40 m. ${fast ? 'Bivolt' : sure ? `${i.volt} V` : `Confira se o código é o de ${i.volt} V`}`, sure);
        add('acion', 'Acionador', { 1.25: '4661260', 1.4: '4661410', 1.8: '4661810', 2: '4662010', 2.25: '4662260' }[i.ac], 1, `${i.ac.replace('.', ',')} m. Meça no local e confira se já vem com o motor`, 0);
      }
      add('foto', 'Sensor de segurança', '4541053', 1, 'O manual manda usar: para o portão se alguém estiver passando', 1);
      add('ctl', 'Controle a mais', '4665032', i.ctl - 2, `${i.ctl} pedidos, 2 já vêm com o motor`, 1);
      if (i.app === 'sim') add('cel', 'Abrir pelo celular', by('4660139', '4666100', '4666100'), 1, 'Precisa de Wi-Fi perto do portão. Confira a ligação com este motor', 0);
      add('bot', 'Botoeira sem fio', '4666000', 1, 'Opcional, para abrir por dentro', 0, true);
      notes.push('Precisa de disjuntor de 10 A e aterramento. O portão deve correr leve na mão antes de colocar o motor.');
    }

    function acesso() {
      const n = i.n, vid = i.porta === 'vid';
      if (i.jeito === 'dig') {
        const face = i.abre === 'face' && !vid;
        add('fdig', 'Fechadura digital', vid ? '4670027' : face ? by('4670060', '4670060', '4670057') : by('4301479', '4300371', '4300773'), n, `1 por porta. ${vid ? 'Modelo para vidro' : 'Confira a espessura da porta e se é de sobrepor ou embutir'}`, vid);
        if (vid) notes.push('Só há um modelo para vidro na Tabela: os três padrões usam o mesmo.');
        if (face && i.pad === 'top' && rows[0]?.role === 'fdig') rows[0].ok = 0, rows[0].why = '1 por porta. Confira se este modelo abre com o rosto';
        return;
      }
      const face = i.abre === 'face';
      add('leitor', face ? 'Leitor facial' : 'Leitor de senha e tag', face ? by('4300927', '4900020', '4300792') : by('4682036', '4682038', '4682040'), n, `1 por porta, do lado de fora${face && i.pad !== 'top' ? `. Até ${i.pad === 'eco' ? '3.000' : '10.000'} pessoas` : ''}`, 1);
      if (face && i.pad === 'eco' && i.pes > 3000) warns.push('Este leitor vai até 3.000 pessoas. Suba o padrão.');
      add('ima', 'Eletroímã', by('4671095', '4671094', '4671094'), n, `1 por porta, 150 kgf${i.pad === 'eco' ? '' : ', com sensor que avisa porta aberta'}`, 1);
      if (vid) add('sup', 'Suporte para vidro', '4301105', n, 'O eletroímã precisa dele em porta de vidro', 1);
      if (face) { add('fonte', 'Fonte 12 V 5 A', '4820093', n, 'Leitor 2 A + eletroímã 0,4 A = 2,4 A. A de 2 A não aguenta', i.pad !== 'top'); add('bat', 'Bateria', '4821000', n, 'Para a porta seguir funcionando sem energia. Confira se já vem na fonte', 0); }
      else add('fonte', 'Fonte com bateria', '4820160', n, '12 V 2 A. Eletroímã 0,4 A mais o leitor. Segue funcionando sem energia', 0);
      add('bot', 'Botão de saída', by('4675020', '4685000', '4675012'), n, `1 por porta, do lado de dentro${i.pad === 'top' ? ', sem toque' : ''}`, 1);
      if (!face) add('tag', 'Tag', i.pad === 'eco' ? '4684012' : '4684015', i.pes, `1 por pessoa, ${i.pad === 'eco' ? '125 kHz' : '13,56 MHz'}, igual ao leitor`, i.pad !== 'eco');
      add('mola', 'Mola de porta', '4678110', n, 'Opcional. Até 65 kg, fecha a porta sozinha', 0, true);
      add('emer', 'Botão de emergência', '4301426', n, 'Opcional. Confira se o bombeiro exige', 0, true);
      notes.push('O eletroímã é só para área interna ou coberta.');
    }

    function incendio() {
      const end = i.pad === 'top', fum = Math.max(i.sal, up(i.m2 / 81), i.and), ac = i.and, dev = fum + i.coz + ac, luz = i.luz === 'sim';
      if (end) add('central', 'Central endereçável', dev <= 60 ? '4611060' : dev <= 125 ? '4610100' : '4610101', 1, `${dev} dispositivos. Confira a capacidade na ficha`, 0);
      else add('central', 'Central com bateria', dev <= 120 ? '4610006' : dev <= 240 ? '4610012' : '4610099', 1, dev <= 120 ? `${dev} dispositivos em ${pl(up(dev / 20), 'laço', 'laços')} (vai até 6 laços de 20)` : `${dev} dispositivos. Confira os laços na ficha`, dev <= 120);
      add('fum', 'Detector de fumaça', end ? '4610050' : '4610425', fum, `O maior entre 1 por sala (${i.sal}) e 1 a cada 81 m² (${up(i.m2 / 81)})`, 0);
      add('temp', 'Detector de temperatura', end ? '4610049' : '4610426', i.coz, '1 por cozinha ou área com vapor. Cada um cobre até 36 m²', 0);
      add('acion', i.pad === 'pop' ? 'Acionador manual' : 'Acionador com sirene', by('4610422', '4610421', '4610522'), ac, '1 por andar. De qualquer ponto até ele, no máximo 30 m', 0);
      if (i.pad === 'pop') add('sin', 'Sirene com luz', '4615030', ac, '1 por andar, junto do acionador', 0);
      if (luz) { add('luz', 'Luz de emergência', by('4630013', '4630032', '4630032'), i.sal + i.sai, '1 por sala e 1 por saída, para começar', 0); add('psai', 'Placa de saída', '4632001', i.sai, '1 por porta de saída', 0); }
      warns.push('Esta lista é só para começar a conversa. Precisa de projeto e de responsável técnico (ART).');
      notes.push('O cabo dos laços (0,75 mm²) não está na Tabela.');
    }

    function rede() {
      const cap = i.pad === 'eco' ? 100 : 256, a = i.m2 ? Math.max(i.and, up(i.m2 / 200), up(i.pes / cap)) : 0, x = up(i.ext / 350), t = a + x + i.cab;
      if (!t) { warns.push('Informe a área ou as tomadas de rede.'); return; }
      add('ap', 'Ponto de Wi-Fi', by('4750008', '4750178', '4750149'), a, `Área pede ${up(i.m2 / 200)}, andares pedem ${i.and}, aparelhos pedem ${up(i.pes / cap)}: vale o maior`, i.pad !== 'top');
      add('apx', 'Ponto de Wi-Fi externo', '4750148', x, `${num(i.ext)} m², até 350 m² cada em área aberta`, 1);
      if (i.pad === 'eco') {
        add('switch', 'Switch', pick([[4, '4760119'], [7, '4760126'], [15, '4760114'], [23, '4760115']], t), up(t / 23), `${pl(t, 'ponto', 'pontos')} mais a entrada da internet`, 1);
        add('inj', 'Injetor PoE', '4710010', x, 'Alimenta o ponto externo', 0);
        if (a) notes.push('O ponto de Wi-Fi interno deste padrão já vem com o injetor de energia.');
      } else add('switch', 'Switch PoE', pick([[4, '4760130'], [8, '4760120'], [16, '4760131'], [24, '4760127']], t), up(t / 24), `${pl(t, 'ponto', 'pontos')}. Já alimenta os pontos de Wi-Fi pelo cabo. Confira a potência total`, 0);
      if (i.pad !== 'eco') add('rot', 'Roteador', '4750178', 1, 'Opcional, se o cliente não tiver roteador da operadora', 0, true);
      add('rj45', 'Conector RJ45', 'b3334', t * 2, '2 por ponto, um em cada ponta', 1);
      utp(t, i.m, 0);
    }

    function casa() {
      const lv = i.pad, hub = lv === 'top' || i.sen > 0, tot = i.i1 + i.i2 + i.i3;
      const nm = lv === 'eco' ? 'Módulo' : 'Interruptor', w = lv === 'eco' ? 'Fica atrás do interruptor que já existe' : lv === 'top' ? 'Zigbee, usa a central' : 'Wi-Fi, não precisa de central';
      if (!(tot + i.tom + i.ir + i.cor + i.sen)) { warns.push('Informe pelo menos um interruptor, tomada, sala ou sensor.'); return; }
      add('i1', `${nm} de 1 ${lv === 'eco' ? 'canal' : 'tecla'}`, by('4300400', '4300404', '4300729'), i.i1, w, lv !== 'eco');
      add('i2', `${nm} de 2 ${lv === 'eco' ? 'canais' : 'teclas'}`, by('4300403', '4300412', '4300728'), i.i2, w, lv !== 'eco');
      add('i3', 'Interruptor de 3 teclas', by('4300407', '4300407', '4300732'), i.i3, lv === 'top' ? w : 'Wi-Fi, não precisa de central', 1);
      if (tot && i.neu === 'nao') warns.push('Sem fio neutro na caixa, o interruptor não funciona. Precisa passar o neutro antes.');
      if (hub) add('hub', 'Central de automação', '4690013', up(((lv === 'top' ? tot : 0) + i.sen) / 32) || 1, 'Os aparelhos Zigbee precisam dela. Até 32 por central', 1);
      add('tom', 'Tomada', '4300390', i.tom, 'Wi-Fi, 10 A. Não use para ar-condicionado nem chuveiro', 1);
      add('ir', 'Controle de ar e TV', '4680082', i.ir, '1 por sala, no lugar do controle remoto', 1);
      add('cor', 'Motor de cortina', '4661111', i.cor, '1 por cortina. Confira o tipo de trilho', 0);
      add('sen', 'Sensor de porta', '4540081', i.sen, '1 por porta. Confira se conversa com esta central', 0);
      notes.push('Precisa de Wi-Fi 2,4 GHz chegando em todos os cômodos.');
    }

    function nobreak() {
      if (i.uso === 'net') add('nob', i.pad === 'top' ? 'Nobreak' : 'Nobreak de 12 V', by('4820042', '4820225', '4822202'), i.n, by('Para roteador de 12 V até 1 A. Confira a etiqueta do roteador', 'Para roteador de 12 V até 1,5 A. Confira a etiqueta do roteador', 'Liga o roteador e mais 3 tomadas'), i.pad === 'top');
      else {
        const v = { 127: 0, 220: 1, bi: 2 }[i.volt], T = [[300, ['4822200', '4822201', '4822202'], '600 VA'], [350, ['4822203', '4822204', '4822205'], '700 VA'], [600, ['4822207', '4822208', '4822209'], '1200 VA'], [750, ['4822210', '4822211', '4822212'], '1500 VA']];
        const w = i.w * 1.2; let k = T.findIndex(([m]) => w <= m); if (k < 0) k = 3;
        if (i.pad === 'top') { const S = [[350, '4820060', '700 VA'], [500, '4820083', '1000 VA'], [900, '4820158', '1800 VA']], s = S[Math.min(2, S.findIndex(([m]) => w <= m) + 1 || 2)]; add('nob', 'Nobreak senoidal', s[1], i.n, `${i.w} W + 20% = ${num(w)} W. ${s[2]}, bivolt. Confira os watts na ficha`, 0); }
        else { if (i.pad === 'pop') k = Math.min(3, k < 2 ? 2 : k + 1); add('nob', 'Nobreak', T[k][1][v], i.n, `${i.w} W + 20% = ${num(w)} W. ${T[k][2]} aguenta ${T[k][0]} W`, k === 0 || k === 2); }
        if (w > 750 && i.pad !== 'top') warns.push('Passou de 750 W com a folga. Divida em dois nobreaks ou use o senoidal.');
      }
      if (i.fil === 'sim') add('fil', 'Protetor de tomadas', '4300793', i.n, '5 tomadas, 1 por lugar', 1);
    }

    function tel() {
      const pr = Math.max(0, up((i.ram - 4) / 4)), li = Math.max(0, i.lin - 2), sf = Math.min(i.sf, i.ram), cf = i.ram - sf;
      add('central', 'Central PABX', '4331000', 1, 'Modulare+, vem com 2 linhas e 4 ramais', 1);
      add('pram', 'Placa de 4 ramais', '4400303', pr, `${i.ram} ramais, a central vem com 4`, 1);
      add('plin', 'Placa de 1 linha', '4400305', li, `${i.lin} linhas, a central vem com 2`, 1);
      if (i.dis === 'sim') add('dis', 'Placa de atendimento', '4400306', 1, 'Atendimento automático. Confira se ocupa espaço de placa', 0);
      if (pr + li > 2) warns.push(`São ${pr + li} placas e a central só tem 2 espaços. Diminua linhas ou ramais, ou use uma central maior.`);
      add('fone', 'Telefone de mesa', by('4090401', '4080051', '4000074'), cf, '1 por ramal com fio', 1);
      add('fsf', 'Telefone sem fio', by('4123110', '4123110', '4125120'), sf, '1 por ramal sem fio', 1);
    }
  }

  // Papéis que já estão na cotação (para não sugerir de novo)
  const HAVE = {
    grav: (p) => p.f === 'DVR' || p.f === 'NVR',
    hd: (p) => p.f === 'HD' || /WD\d{2,3}PU|DISCO R[IÍ]G|^HD \d+ ?TB/i.test(p.n) || HAS_HD.test(p.n),
    fonte: (p) => /^FONTE|\bEFM? \d{4}/i.test(p.n), bnc: (p) => /\bBNC\b/i.test(p.n), p4: (p) => /\bP4\b/i.test(p.n),
    cabo: (p) => /^CABO|COAXIAL|\bUTP\b/i.test(p.n), balun: (p) => /BALUN|^VB \d/i.test(p.n), switch: (p) => /SWITCH|^S\d{4}/i.test(p.n), rj45: (p) => /RJ-?45/i.test(p.n),
    bat: (p) => p.f === 'Baterias' || /BATERIA 12/i.test(p.n), sir: (p) => /\bSIR(ENE)? |^XSS/i.test(p.n + ' '), placaadv: (p) => /ADVERT/i.test(p.n),
    xas: (p) => /\bXAS/i.test(p.n), ivp: (p) => /\bIVP/i.test(p.n), ctl: (p) => /\bXAC/i.test(p.n), placa: (p) => /\bRM C[MP]/i.test(p.n), fone: (p) => /TDMI|INTERFONE/i.test(p.n), tag: (p) => /\bTH \d{4}/i.test(p.n)
  };

  /* Vai junto: só sugere o que falta e só para produtos que as regras acima conhecem. list = [{code, name, qty}] */
  function together(list, P) {
    const its = list.map((x) => ({ p: P[x.code] || { k: x.code, n: x.name || '', f: '' }, q: Number(x.qty) || 1 }));
    const have = (r) => its.some((x) => HAVE[r] && HAVE[r](x.p));
    const out = [], warns = [];
    const push = (r) => { if (!have(r.role) && !out.some((o) => o.role === r.role)) out.push(r); };
    const mk = (role, label, code, qty, why, ok) => P[code] && push({ role, label, code, qty, why, ok });
    const cams = (fam) => its.filter((x) => x.p.f === fam && /VHD|VHL|VIP/i.test(x.p.n));
    for (const [fam, tec] of [['Cameras Analogicas', 'ana'], ['Cameras IP', 'ip']]) {
      const c = cams(fam); if (!c.length) continue;
      const n = c.reduce((s, x) => s + x.q, 0), g = its.find((x) => HAVE.grav(x.p));
      const k = build('cam', { n, tec, cabo: have('balun') ? 'utp' : 'coax' }, { cam: c[0].p.k, ...(g ? { grav: g.p.k } : {}) }, P);
      k.rows.filter((r) => !['cam', 'camd', 'caixa'].includes(r.role)).forEach((r) => push({ ...r, why: r.role === 'cabo' ? 'Conta com 25 m por câmera. Ajuste a quantidade' : r.why }));
      if (g && g.p.ch && g.p.ch * g.q < n) warns.push(`O gravador da cotação tem ${g.p.ch * g.q} canais e são ${n} câmeras.`);
    }
    if (its.some((x) => HAVE.grav(x.p) && !HAS_HD.test(x.p.n))) mk('hd', 'HD', '4600075', 1, 'O gravador vem sem HD. O tamanho depende de quantos dias quer gravar', 0);
    for (const { p, q } of its) {
      if (p.f === 'Cercas Eletricas' && /^ELC|ELC \d/i.test(p.n)) { mk('bat', 'Bateria', '4821000', q, 'A central vem sem bateria. 12 V 7 Ah', /6012/.test(p.n) ? 1 : 0); mk('sir', 'Sirene', '4543544', q, '1 por central', 0); mk('placaadv', 'Placa de advertência', 'b4031', 4, 'Uma a cada 10 metros de muro. Ajuste a quantidade', 0); }
      if (p.k === '4543512' || p.k === '4543516') { const b = p.k === '4543516';
        mk('xas', 'Sensor de abertura', b ? '4541032' : '4540040', 1, '1 por porta ou janela', 1); mk('ivp', 'Sensor de presença', b ? '4541034' : '4541073', 1, '1 por ambiente', b ? 1 : 0); mk('ctl', 'Controle remoto', b ? '4543513' : '4540005', 1, 'Para ligar e desligar', 1); mk('sir', 'Sirene', b ? '4543514' : '4543544', q, '1 por central', b ? 1 : 0); if (!b) mk('bat', 'Bateria', '4821000', q, '12 V 7 Ah, para funcionar sem energia', 0); }
      const pl8 = { 4503003: '4503300', 4503001: '4503300', 4500037: '4920439', 4920433: '4920439', 4920519: '4920464', 4503204: '4920464' }[p.k];
      if (pl8) { mk('placa', 'Placa de ramais', pl8, 1, 'A central vem sem placa. Ajuste a quantidade', 1); mk('fone', 'Interfone', '4502101', 1, '1 por apartamento. Ajuste a quantidade', 1); }
      const col = /^Collective (\d+)i$/.exec(p.n);
      if (col) { const n = Number(col[1]) * q; mk('fone', 'Interfone', '4502101', n, '1 por apartamento', 1); mk('fonte', 'Fonte 12 V 1 A', '4301240', q, 'O porteiro não vem com fonte', 0); mk('tag', 'Chaveiro de acesso', '4684015', n, '1 por apartamento', 0); }
    }
    return { list: out, warns };
  }

  /* Produtos que as contas usam e não estão na Tabela PE, pelo código do B2B: nome e preço de dez/2026.
     Se o catálogo do B2B já tiver o produto, valem o nome e o preço dele. */
  const SITE = [
    ['6776', 'CABO COAXIAL RF 0,4/2,5 + 2X26AWG - 100M INTELBRAS', 123.74],
    ['1234', 'CABO COAXIAL RF 0,4/2,5 + 2X26AWG - 100M CONDUTTI', 108],
    ['1228', 'CABO COAXIAL RF 0,4/2,5 + 2X26AWG - 300M CONDUTTI', 345],
    ['10116', 'CABO UTP 4P CAT5E CM AZ RL 100M INTELBRAS', 335],
    ['10113', 'CABO UTP 4P CAT5E CM AZ RL 305M INTELBRAS', 966.85],
    ['3591', 'CABO UTP 4P CAT5E CMX CAIXA 305M PT LAN-K', 869.25],
    ['3334', 'CONECTOR MACHO RJ45 CAT5E INTELBRAS', 0.72],
    ['7453', 'HD 1TB WD11PURZ - WESTERN DIGITAL PURPLE', 850],
    ['8200', 'FIO DE ACO INOX 0,60MM 1,000KG - 370M SUPERFINE', 75.79],
    ['10746', 'FIO DE ACO INOX 0,70MM 1,000KG - 300M SUPERFINE', 79.5],
    ['10747', 'FIO DE ACO INOX 0,90MM 1,000KG - 180M SUPERFINE', 87.35],
    ['4031', 'PLACA ADVERTENCIA P/ CERCA ELETRICA', 2.65],
    ['1271', 'CABO DE ALTA ISOLACAO 5MM (ROLO 50M) BR CONDUTTI', 67.5],
    ['10478', 'HASTE DE ATERRAMENTO BC 1/2X2.000 11MM GALFOGO', 25.25],
    ['10479', 'HASTE DE ATERRAMENTO BC 1/2X1.200 11MM GALFOGO', 15],
    ['4036', 'HASTE ALUM. QUAD. LISA 25X25 C/6 ISOL ALUMIHASTE', 15.35],
    ['11252', 'HASTE ALUM. QUAD. LISA 25X25 C/6 ISOL LIDER', 13.99],
    ['4037', 'HASTE ALUM. QUAD. LISA CANTO 25X25 ISOL ALUMIHASTE', 30.72],
    ['894', 'CABO CCI 50 X 01 (ROLO 200 MTS) MEGATRON', 226],
    ['893', 'CABO CCI 50 X 02 (ROLO 200 MTS) MEGATRON', 454],
    ['2817', 'CABO DE FORCA PARA CFTV SANTANA', 29.95],
    ['10100', 'RACK VERTICAL CFTV LIGHT CCL 4038 INTELBRAS', 143.1]
  ];
  // Alguns nomes da Tabela trazem a descrição inteira: fica só o começo
  function short(name) {
    const n = String(name || '').replace(/\s+/g, ' ').trim(); if (n.length <= 64) return n;
    const m = n.split(/ - (?=GRAV|C[ÂA]M|CAIXA|SPEED|SUPORTE|BALUN|POWER|CONT|TEST|M[ÓO]D|EXT|DIV|CONV)|, |: /)[0];
    return m.length > 8 ? m : n.slice(0, 90);
  }
  /* rows = [{ code, name, desc, fam, price, site }] da Tabela PE; siteOf(id) = { n, p } do catálogo do B2B, se tiver.
     Devolve [{ k: código, n: nome, p: preço, f: família, s: preço no site, ch: canais, mp: resolução, old: preço de referência }]. */
  function catalog(rows, siteOf) {
    const out = [];
    for (const r of rows) {
      const n = short(r.name || r.desc); if (!r.code || !n) continue;
      const o = { k: String(r.code), n, p: Number(r.price) || 0, f: r.fam || '' }, d = `${r.desc || ''} ${r.name || ''}`.toUpperCase();
      if (Number(r.site) > 0 && Math.abs(r.site - o.p) >= 0.01) o.s = Number(r.site);
      if (/^(DVR|NVR)$/.test(o.f) || (!r.fam && /\bI?(MHDX|NVD|NVU) \d/.test(d))) {
        const a = /(?:MHDX|NVD|NVU) \d*?(04|08|16|32|64)(?:\b|-)/.exec(d) || /(\d+) CANAIS/.exec(d); if (a) o.ch = Number(a[1]);
      } else if (o.f === 'Cameras Analogicas' || (!r.fam && /\bVH[DL] \d/.test(d))) o.mp = /4K/.test(d) ? 8 : /5MP/.test(d) ? 5 : /720P/.test(d) ? 1 : /1080P|FULL HD|2MP/.test(d) ? 2 : 0;
      out.push(o);
    }
    for (const [id, n, p] of SITE) { const c = siteOf && siteOf(id), ok = c && Number(c.p) > 0; out.push({ k: 'b' + id, n: ok && c.n ? c.n : n, p: ok ? Number(c.p) : p, f: 'Só no B2B', ...(ok ? {} : { old: 1 }) }); }
    return out;
  }

  root.COPKits = { TYPES, PADS, defaults, clean, asked, optsOf, answers, catalog, build, together };
})(typeof window !== 'undefined' ? window : globalThis);
