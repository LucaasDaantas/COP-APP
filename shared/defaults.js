// Configurações padrão v2.0, Motor de Venda Agregada (Cross-sell KGMlan B2B),
// Treinamento humanizado, Orçamento Visual (Canvas PNG / PDF) e utilitários compartilhados.
(function () {
  if (window.KGMCopilotoDefaults) return;

  const LEGACY_DEFAULT_SCRIPT_IDS = [
    "abertura-consultiva",
    "pedir-cnpj",
    "fechamento-pagamento",
    "reserva-estoque",
    "objecao-preco",
    "tecnico-al-vs-cobre",
    "cross-sell-cftv",
    "cross-sell-redes",
    "followup-24h",
    "followup-retomada"
  ];

  const DEFAULT_SCRIPTS = [
    // ATENDIMENTO
    {
      id: "sc-oi",
      category: "Atendimento",
      favorite: true,
      shortcut: "/oi",
      title: "Saudação rápida (Bom dia/tarde)",
      text: "{saudacao}{nome_virgula}! Tudo bem? Como posso te ajudar hoje?"
    },
    {
      id: "sc-ja",
      category: "Atendimento",
      favorite: true,
      shortcut: "/ja",
      title: "Já estou conferindo",
      text: "Perfeito{nome_virgula}! Já estou conferindo aqui no sistema e já te retorno em instantes."
    },
    {
      id: "sc-cnpj",
      category: "Atendimento",
      favorite: true,
      shortcut: "/cnpj",
      title: "Pedir CNPJ",
      text: "Me passa o *CNPJ* da empresa{nome_virgula}, por favor, para eu puxar seu cadastro e condição aqui no sistema."
    },
    {
      id: "sc-cad",
      category: "Atendimento",
      favorite: false,
      shortcut: "/cad",
      title: "Dados p/ novo cadastro",
      text: "Para eu cadastrar sua empresa aqui na {empresa}{nome_virgula}, me envia por favor o *CNPJ*, *e-mail para NF/boleto* e *telefone de contato*."
    },

    // COTAÇÃO
    {
      id: "sc-fechar",
      category: "Cotação",
      favorite: true,
      shortcut: "/fechar",
      title: "Confirmar pedido p/ faturar",
      text: "Show{nome_virgula}! Para eu já liberar o faturamento, só me confirma:\n• Forma de pagamento\n• Retirada na filial ou entrega"
    },
    {
      id: "sc-enviei",
      category: "Cotação",
      favorite: false,
      shortcut: "/enviei",
      title: "Acabei de enviar proposta",
      text: "Prontinho{nome_virgula}, acabei de te enviar a proposta! Dá uma conferida e me diz se precisa ajustar alguma quantidade ou item."
    },
    {
      id: "sc-semest",
      category: "Cotação",
      favorite: false,
      shortcut: "/semest",
      title: "Item sem estoque (alternativa)",
      text: "Oi{nome_virgula}! Esse modelo específico está zerado no meu estoque hoje. Quer que eu te passe o modelo equivalente disponível à pronta entrega?"
    },
    {
      id: "sc-estoque",
      category: "Cotação",
      favorite: false,
      shortcut: "/estoque",
      title: "Disponível p/ reserva hoje",
      text: "Oi{nome_virgula}! Os itens estão disponíveis no meu estoque hoje. Se quiser garantir, me confirma aqui que eu já reservo para você!"
    },
    {
      id: "sc-qtd",
      category: "Cotação",
      favorite: false,
      shortcut: "/qtd",
      title: "Perguntar quantidade p/ separar",
      text: "Posso separar quantas unidades para você{nome_virgula}?"
    },

    // PAGAMENTO
    {
      id: "sc-pix",
      category: "Pagamento",
      favorite: false,
      shortcut: "/pix",
      title: "Pedir comprovante Pix",
      text: "Perfeito{nome_virgula}! Assim que fizer o Pix, me manda o comprovante aqui que eu já libero a separação do seu pedido."
    },
    {
      id: "sc-boleto",
      category: "Pagamento",
      favorite: false,
      shortcut: "/boleto",
      title: "Boleto faturado (análise)",
      text: "Consigo verificar no boleto faturado sim{nome_virgula} (sujeito a análise de crédito). Qual prazo fica melhor para você? (30d, 30/60, 30/60/90...)"
    },
    {
      id: "sc-cartao",
      category: "Pagamento",
      favorite: false,
      shortcut: "/cartao",
      title: "Opções no cartão",
      text: "No cartão eu consigo passar no débito, rotativo ou parcelado em até 6x{nome_virgula}. Como prefere fechar?"
    },
    {
      id: "sc-analise",
      category: "Pagamento",
      favorite: false,
      shortcut: "/analise",
      title: "Enviado p/ análise financeira",
      text: "Já enviei seu pedido para o financeiro analisar a liberação{nome_virgula}. Assim que me derem o ok eu te aviso na hora!"
    },

    // ENTREGA
    {
      id: "sc-retirar",
      category: "Entrega",
      favorite: false,
      shortcut: "/retirar",
      title: "Liberado para retirada",
      text: "Oi{nome_virgula}! Seu pedido já está faturado e liberado para retirada. Quando o portador vier, é só informar o nome da empresa ou nº do pedido!"
    },
    {
      id: "sc-end",
      category: "Entrega",
      favorite: false,
      shortcut: "/end",
      title: "Endereços para retirada",
      text: "Os endereços{empresa_de} para retirada{nome_virgula}:\n• *Matriz:* [escreva aqui o endereço]\n• *Filial:* [escreva aqui o endereço]\nQual fica melhor para você?",
    },
    {
      id: "sc-olinda",
      category: "Entrega",
      favorite: false,
      shortcut: "/olinda",
      title: "Unidade: Matriz Olinda",
      text: "Segue a localização da *Matriz Olinda*{nome_virgula}:\n📍 *Endereço:* Av. Chico Science, 68 — Bultrins, Olinda/PE (CEP 53320-105)\n📞 *Telefone:* (81) 3011-9300\n🕒 *Horário:* Seg a Sex, das 08:00 às 18:00 (sem intervalo de almoço)\n🗺️ *Google Maps:* https://www.google.com.br/maps/place/KGMlan+Distribuidora/@-7.9991669,-34.8537732,17z/data=!3m1!4b1!4m6!3m5!1s0x7ab3d51e1a46b39:0x522bf98379dc7308!8m2!3d-7.9991722!4d-34.8511983!16s%2Fg%2F11c31r71c6\n🚗 *Waze:* https://waze.com/ul?ll=-7.9991722,-34.8511983&navigate=yes"
    },
    {
      id: "sc-recife",
      category: "Entrega",
      favorite: false,
      shortcut: "/recife",
      title: "Unidade: Filial Recife",
      text: "Segue a localização da *Filial Recife*{nome_virgula}:\n📍 *Endereço:* Av. Marechal Mascarenhas de Morais, 841 — Imbiribeira, Recife/PE (CEP 51150-000)\n📞 *Telefone:* (81) 3011-9310\n🕒 *Horário:* Seg a Sex, das 08:00 às 18:00 (sem intervalo de almoço)\n🗺️ *Google Maps:* https://www.google.com/maps/search/?api=1&query=KGMlan+Av+Marechal+Mascarenhas+de+Morais+841+Imbiribeira+Recife+PE\n🚗 *Waze:* https://waze.com/ul?q=Av+Marechal+Mascarenhas+de+Morais+841+Imbiribeira+Recife+PE&navigate=yes"
    },
    {
      id: "sc-natal",
      category: "Entrega",
      favorite: false,
      shortcut: "/natal",
      title: "Unidade: Filial Natal",
      text: "Segue a localização da *Filial Natal*{nome_virgula}:\n📍 *Endereço:* Av. Dão Silveira, 3646 (Lote 151) — Candelária, Natal/RN (CEP 59066-180)\n📞 *Telefone:* (84) 4042-1001\n🕒 *Horário:* Seg a Sex, das 08:00 às 18:00 (sem intervalo de almoço)\n🗺️ *Google Maps:* https://www.google.com/maps/search/?api=1&query=KGMlan+Av+Dao+Silveira+3646+Candelaria+Natal+RN\n🚗 *Waze:* https://waze.com/ul?q=Av+Dao+Silveira+3646+Candelaria+Natal+RN&navigate=yes"
    },
    {
      id: "sc-unidades",
      category: "Entrega",
      favorite: false,
      shortcut: "/unidades",
      title: "Todas as unidades (Olinda, Recife e Natal)",
      text: "Nossas unidades{empresa_de}{nome_virgula} (Seg a Sex, 08:00 às 18:00, sem intervalo de almoço):\n\n• *Matriz Olinda:* Av. Chico Science, 68 — Bultrins, Olinda/PE · (81) 3011-9300\n• *Filial Recife:* Av. Marechal Mascarenhas de Morais, 841 — Imbiribeira, Recife/PE · (81) 3011-9310\n• *Filial Natal:* Av. Dão Silveira, 3646 — Candelária, Natal/RN · (84) 4042-1001\n\nQual fica melhor para você? Me avisa que já te mando o link do Maps e do Waze!"
    },
    {
      id: "sc-entrega",
      category: "Entrega",
      favorite: false,
      shortcut: "/entrega",
      title: "Confirmar endereço de entrega",
      text: "Para eu agendar sua entrega{nome_virgula}, me confirma por favor o *endereço completo*, *horário de recebimento* e *quem vai receber* no local."
    },
    {
      id: "sc-saiu",
      category: "Entrega",
      favorite: false,
      shortcut: "/saiu",
      title: "Pedido faturado / em rota",
      text: "Passando para te avisar{nome_virgula}: seu pedido já foi faturado e está seguindo para entrega!"
    },

    // OBJEÇÕES
    {
      id: "sc-caro",
      category: "Objeções",
      favorite: false,
      shortcut: "/caro",
      title: "Quebra de objeção: 'Tá caro'",
      text: "Entendo{nome_virgula}! Me diz qual valor você precisa chegar ou a quantidade fechada que eu vejo o que consigo melhorar aqui para você, mantendo nota fiscal e garantia oficial Intelbras."
    },
    {
      id: "sc-cobre",
      category: "Objeções",
      favorite: false,
      shortcut: "/cobre",
      title: "Alumínio vs. 100% Cobre",
      text: "Resumindo bem direto{nome_virgula}:\n• *Alumínio Cobreado:* bom custo-benefício para CFTV analógico em distâncias curtas/médias.\n• *100% Cobre:* ideal para rede/IP, PoE ou distâncias maiores.\nQual tipo de câmera e distância você vai usar?"
    },
    {
      id: "sc-garantia",
      category: "Objeções",
      favorite: false,
      shortcut: "/garantia",
      title: "Garantia e nota fiscal",
      text: "Todos os produtos aqui da {empresa} são originais de distribuidora oficial, com nota fiscal e garantia Intelbras{nome_virgula}. Se precisar de suporte, pode contar comigo!"
    },

    // PÓS-VENDA
    {
      id: "sc-nf",
      category: "Pós-venda",
      favorite: false,
      shortcut: "/nf",
      title: "Envio de NF / Boleto",
      text: "Oi{nome_virgula}, segue a nota fiscal do seu pedido! Qualquer dúvida pode me chamar aqui."
    },
    {
      id: "sc-obg",
      category: "Pós-venda",
      favorite: false,
      shortcut: "/obg",
      title: "Agradecimento pós-fechamento",
      text: "Muito obrigado pela confiança{nome_virgula}! Qualquer nova cotação ou dúvida na entrega, pode me chamar direto aqui."
    },
    {
      id: "sc-pos",
      category: "Pós-venda",
      favorite: false,
      shortcut: "/pos",
      title: "Chegou tudo certinho?",
      text: "Oi{nome_virgula}, tudo bem? Passando só para saber se chegou tudo certinho com o seu pedido!"
    }
  ];

  // =========================================================================
  // MOTOR DE VENDA AGREGADA (CROSS-SELL INTELIGENTE POR FAMÍLIA DE PRODUTO)
  // =========================================================================
  const CROSS_SELL_RULES = [
    {
      id: "cabo-cftv",
      label: "Cabo CFTV / 4P / Coaxial",
      keywords: ["cabo 4p", "multi cam", "mc8", "cftv", "coaxial", "aluminio", "alumínio", "300m", "100m", "bipolar"],
      suggestions: [
        "Vídeo Balun (par)",
        "Conectores BNC mola/parafuso",
        "Conectores P4 macho/fêmea",
        "Fonte Colmeia 12V (5A / 10A)",
        "Caixas de passagem (VBOX)",
        "Fita isolante / abraçadeiras"
      ],
      pitchTemplate:
        "Aproveitando que você já vai levar o cabo{nome_virgula}, para não faltar nada na hora da instalação: você já está garantido de *vídeo balun, conectores BNC/P4, fonte colmeia 12V e caixas de passagem*? Se quiser, já incluo tudo no mesmo pedido e você economiza frete e viagem!"
    },
    {
      id: "cameras",
      label: "Câmeras de Segurança (HD / IP)",
      keywords: ["camera", "câmera", "vhd", "vip ", "bullet", "dome", "full color", "im3", "im5", "im7", "mibo"],
      suggestions: [
        "Caixa de passagem / acabamento (VBOX 1100)",
        "Fonte 12V individual ou colmeia / Switch PoE",
        "Cabo 4P CFTV ou Cat5e 100% cobre",
        "Vídeo Balun + Conectores BNC e P4",
        "DVR/NVR e HD Purple dedicado p/ CFTV"
      ],
      pitchTemplate:
        "Show{nome_virgula}! Para fechar a instalação dessas câmeras com acabamento limpo e sem retorno técnico: já tem *caixa de passagem, fonte/PoE, cabeamento e conectores (ou HD/gravador)*? Posso montar o kit completo já no mesmo orçamento!"
    },
    {
      id: "gravador-dvr-nvr",
      label: "Gravadores DVR / NVR",
      keywords: ["dvr", "nvr", "mhdx", "nvd ", "gravador"],
      suggestions: [
        "HD dedicado p/ CFTV (WD Purple / SkyHawk 1TB, 2TB ou 4TB)",
        "Nobreak (evita perder gravação e queimar placa)",
        "Mini Rack / Caixa organizadora",
        "Cabo HDMI / Patch Cord",
        "Câmeras e fontes adicionais"
      ],
      pitchTemplate:
        "Só confirmando para esse gravador{nome_virgula}: você já tem o *HD dedicado para CFTV* (1TB/2TB/4TB) e um *Nobreak* para proteger a placa e não perder gravação em queda de energia? Se precisar, já coto junto com condição especial!"
    },
    {
      id: "cabo-rede-utp",
      label: "Cabos de Rede UTP (Cat5e / Cat6 / Cat6A)",
      keywords: ["cat5", "cat6", "utp", "lan ", "cabo de rede", "furukawa", "sohoplus", "nexans", "siemon"],
      suggestions: [
        "Conectores RJ45 (pacote 50/100un) + capas",
        "Patch Cords certificados",
        "Patch Panel / Keystone / Tomada RJ45",
        "Alicate de crimpagem / testador de cabo",
        "Switch Gigabit / PoE e Rack"
      ],
      pitchTemplate:
        "Aproveitando esse cabeamento de rede{nome_virgula}: já tem *conectores RJ45, capas, patch cords, keystones ou switch* para fechar a infraestrutura toda? Consigo mandar junto no mesmo pedido para agilizar sua obra!"
    },
    {
      id: "fibra-isp",
      label: "Fibra Óptica / Provedor (ISP)",
      keywords: ["fibra", "drop", "olt", "onu", "ont", "splitter", "cto", "pto", "apc", "upc", "sfp", "gbic", "cordao", "cordão"],
      suggestions: [
        "Conectores de Campo Fast (SC/APC ou SC/UPC)",
        "Cordão óptico e adaptadores",
        "Splitter óptico (1x8 / 1x16)",
        "Alça pré-formada / esticador / abraçadeira BAP",
        "Caixa de terminação (CTO / PTO) e bandeja"
      ],
      pitchTemplate:
        "Fala{nome_virgula}! Para complementar esse pedido de fibra, precisa incluir *conectores de campo (APC/UPC), cordões, splitters ou ferragens (esticador/alça/PTO)*? Já mando tudo no mesmo faturamento!"
    },
    {
      id: "acesso-alarme",
      label: "Controle de Acesso / Alarme / Interfone",
      keywords: ["fechadura", "acesso", "biometr", "facial", "alarme", "sensor", "ivp", "amt ", "cerca", "interfone", "videoporteiro", "porteiro"],
      suggestions: [
        "Fonte carregadora / Nobreak 12V + Bateria 12V 7Ah",
        "Botoeira de saída (inox / no-touch)",
        "Tags / Chaveiros RFID",
        "Cabo CCI / Cabo Manga / Cabo Alarme",
        "Sirene e sensores magnéticos/IVP extras"
      ],
      pitchTemplate:
        "Perfeito{nome_virgula}! Para essa instalação ficar redonda mesmo se faltar luz: vai precisar incluir *fonte carregadora com bateria 12V 7Ah, botoeira, tags RFID ou cabo manga/CCI*? Já coloco junto no orçamento!"
    },
    {
      id: "switch-rack-energia",
      label: "Switch / Roteador / Rack / Energia",
      keywords: ["switch", "rack", "roteador", "access point", "ap ", "mikrotik", "ubiquiti", "nobreak", "fonte"],
      suggestions: [
        "Patch Cords (0,5m / 1,5m / 2,5m)",
        "Régua de tomadas PDU p/ Rack",
        "Guia de cabos, bandeja fixa e kit porca gaiola",
        "Nobreak para proteção dos ativos",
        "Módulo SFP / Conversor de mídia"
      ],
      pitchTemplate:
        "Show{nome_virgula}! Para organizar e proteger esse equipamento: precisa já incluir *patch cords, régua PDU, bandeja/guia de cabos ou nobreak*? Consigo fechar um pacote completo no mesmo pedido!"
    }
  ];

  const DEFAULT_SETTINGS = {
    sellerName: "",
    companyName: "",
    defaultPayment: "Pix, Cartão ou Boleto faturado (sujeito a análise)",
    defaultValidity: "Cotação válida hoje ou enquanto durar o estoque.",
    geminiApiKey: "",
    geminiModel: "gemini-2.5-flash",
    skipWeekends: true,
    salesContext:
      "Sou operador de vendas B2B numa distribuidora (cabos, CFTV, segurança eletrônica, redes estruturadas, fibra óptica, telecom, Intelbras e acessórios). Atendo instaladores, integradores, revendedores e provedores de internet (ISPs) pelo WhatsApp.",
    voiceStyleProfile: ""
  };

  function formatBRL(value) {
    const num = Number(value) || 0;
    return num.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function parsePriceBRL(raw, { allowDotThousands = true } = {}) {
    if (typeof raw === "number") {
      return isFinite(raw) && raw > 0 ? raw : 0;
    }
    if (!raw) return 0;
    const rawStr = String(raw).replace(/[^\d,.-]/g, "").trim();
    if (!rawStr || rawStr.startsWith("-")) return 0;
    const cleaned = rawStr.replace(/-/g, "");
    if (!cleaned) return 0;

    if (cleaned.includes(",")) {
      const normalized = cleaned.replace(/\./g, "").replace(",", ".");
      const val = parseFloat(normalized);
      return isFinite(val) && val > 0 ? val : 0;
    }

    // Padrão brasileiro de milhar sem centavos (ex.: "1.200", "12.500", "1.250.000").
    // Não aplica se começar com "0." (ex.: "0.850" = R$ 0,85) nem com 1-2 casas após o ponto (ex.: "1.20" = R$ 1,20).
    if (allowDotThousands && /^[1-9]\d{0,2}(\.\d{3})+$/.test(cleaned)) {
      const val = parseFloat(cleaned.replace(/\./g, ""));
      return isFinite(val) && val > 0 ? val : 0;
    }

    const val = parseFloat(cleaned);
    return isFinite(val) && val > 0 ? val : 0;
  }

  function clampDiscountPct(raw, max = 100) {
    const num = parseFloat(String(raw ?? "").replace(",", "."));
    if (!isFinite(num) || num <= 0) return 0;
    return Math.min(max, num);
  }

  function clampMarkupPct(raw, max = 300) {
    const num = parseFloat(String(raw ?? "").replace(",", "."));
    if (!isFinite(num) || num <= 0) return 0;
    return Math.min(max, num);
  }

  function clampItemAdjPct(raw, min = -90, max = 300) {
    const num = parseFloat(String(raw ?? "").replace(",", "."));
    if (!isFinite(num) || num === 0) return 0;
    return Math.max(min, Math.min(max, num));
  }

  function calcPSCFPrice(psdPrice, markupPct = 30) {
    const base = Math.max(0, Number(psdPrice) || 0);
    if (base <= 0) return 0;
    const pct = clampMarkupPct(markupPct, 300);
    return Math.round(base * (1 + pct / 100) * 100) / 100;
  }

  function calcAdjustedUnitPrice(basePrice, itemAdjPct = 0, orderMarkupPct = 0) {
    const base = Math.max(0, Number(basePrice) || 0);
    if (base <= 0) return 0;
    const adj = clampItemAdjPct(itemAdjPct);
    const markup = clampMarkupPct(orderMarkupPct, 300);
    const val = base * (1 + adj / 100) * (1 + markup / 100);
    return Math.max(0, Math.round(val * 100) / 100);
  }

  function applyMarkupToItems(items, markupPct = 0) {
    const pct = clampMarkupPct(markupPct, 300);
    if (!Array.isArray(items)) return [];
    return items.map((item) => {
      const base = Math.max(0, Number(item.price) || 0);
      const itemAdj = clampItemAdjPct(item.adjPct || 0);
      if (pct <= 0 && itemAdj === 0) return item;
      return {
        ...item,
        price: calcAdjustedUnitPrice(base, itemAdj, pct)
      };
    });
  }

  function getLocalDateISO(offsetDays = 0, baseDate = new Date()) {
    const d = new Date(baseDate.getTime());
    if (offsetDays) d.setDate(d.getDate() + offsetDays);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function getLocalTimeHHMM(baseDate = new Date()) {
    const hh = String(baseDate.getHours()).padStart(2, "0");
    const mm = String(baseDate.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function parseLocalDateTimeMs(dueDate, dueTime = "09:00") {
    if (!dueDate || typeof dueDate !== "string") return NaN;
    const parts = dueDate.split("-").map((n) => parseInt(n, 10));
    if (parts.length !== 3 || parts.some((n) => !isFinite(n))) return NaN;
    const timeStr = /^\d{2}:\d{2}$/.test(String(dueTime || "")) ? String(dueTime) : "09:00";
    const [hh, mm] = timeStr.split(":").map((n) => parseInt(n, 10));
    return new Date(parts[0], parts[1] - 1, parts[2], hh, mm, 0, 0).getTime();
  }

  function isFollowupDueNow(f, nowMs = Date.now()) {
    if (!f || f.status === "fechado" || f.status === "perdido" || !f.dueDate) return false;
    const dueMs = parseLocalDateTimeMs(f.dueDate, f.dueTime || "09:00");
    return isFinite(dueMs) && dueMs <= nowMs;
  }

  function addHoursToLocalDateTime(hours, baseDate = new Date()) {
    const d = new Date(baseDate.getTime() + hours * 3600000);
    return {
      dueDate: getLocalDateISO(0, d),
      dueTime: getLocalTimeHHMM(d)
    };
  }

  const WEEKDAY_SHORT_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  function isWeekendDate(dateObj) {
    const day = dateObj.getDay();
    return day === 0 || day === 6;
  }

  function getBusinessDateISO(businessDaysOffset = 1, { skipWeekends = true, baseDate = new Date() } = {}) {
    if (!skipWeekends) {
      return getLocalDateISO(businessDaysOffset, baseDate);
    }
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 12, 0, 0, 0);
    const steps = Math.max(0, parseInt(businessDaysOffset, 10) || 0);
    if (steps === 0) {
      while (isWeekendDate(d)) {
        d.setDate(d.getDate() + 1);
      }
      return getLocalDateISO(0, d);
    }
    let added = 0;
    while (added < steps) {
      d.setDate(d.getDate() + 1);
      if (!isWeekendDate(d)) {
        added++;
      }
    }
    return getLocalDateISO(0, d);
  }

  function getCalendarDateEnsuringBusinessDayISO(
    calendarDaysOffset = 7,
    { skipWeekends = true, baseDate = new Date() } = {}
  ) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 12, 0, 0, 0);
    d.setDate(d.getDate() + (parseInt(calendarDaysOffset, 10) || 0));
    if (skipWeekends) {
      while (isWeekendDate(d)) {
        d.setDate(d.getDate() + 1);
      }
    }
    return getLocalDateISO(0, d);
  }

  function getNextBusinessDayLabel({ skipWeekends = true, baseDate = new Date() } = {}) {
    if (!skipWeekends) return "Amanhã";
    const day = baseDate.getDay();
    // Sexta (5) ou Sábado (6) -> próximo dia útil é Segunda
    if (day === 5 || day === 6) return "Segunda";
    return "Amanhã";
  }

  function formatFollowupDateWithWeekday(dueDate, dueTime = "", { nowYear = new Date().getFullYear() } = {}) {
    if (!dueDate || typeof dueDate !== "string") return "";
    const parts = dueDate.split("-").map((n) => parseInt(n, 10));
    if (parts.length !== 3 || parts.some((n) => !isFinite(n))) {
      return dueTime ? `${dueDate} às ${dueTime}` : dueDate;
    }
    const [y, m, d] = parts;
    const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
    const wd = WEEKDAY_SHORT_PT[dt.getDay()] || "";
    const dd = String(d).padStart(2, "0");
    const mm = String(m).padStart(2, "0");
    const datePart = y === nowYear ? `${dd}/${mm}` : `${dd}/${mm}/${y}`;
    const label = wd ? `${wd}, ${datePart}` : datePart;
    return dueTime ? `${label} às ${dueTime}` : label;
  }

  function addHoursToBusinessDateTime(
    hours = 2,
    { skipWeekends = true, endOfDayHour = 18, startOfDayTime = "09:00", baseDate = new Date() } = {}
  ) {
    const baseIso = getLocalDateISO(0, baseDate);
    const target = new Date(baseDate.getTime() + hours * 3600000);
    const targetIso = getLocalDateISO(0, target);
    const afterWorkHours =
      targetIso !== baseIso ||
      target.getHours() > endOfDayHour ||
      (target.getHours() === endOfDayHour && target.getMinutes() >= 0);

    if ((skipWeekends && (isWeekendDate(baseDate) || isWeekendDate(target))) || afterWorkHours) {
      return {
        dueDate: getBusinessDateISO(1, { skipWeekends, baseDate }),
        dueTime: startOfDayTime,
        rolledToNextDay: true
      };
    }

    return {
      dueDate: targetIso,
      dueTime: getLocalTimeHHMM(target),
      rolledToNextDay: false
    };
  }

  // =========================================================================
  // EXTRATOR INTELIGENTE DO NOME DO FUNCIONÁRIO (PADRÃO KGM / WINTHOR + GERAL)
  // =========================================================================
  const BR_UF_SET = new Set([
    "ac", "al", "ap", "am", "ba", "ce", "df", "es", "go", "ma", "mt", "ms",
    "mg", "pa", "pb", "pr", "pe", "pi", "rj", "rn", "rs", "ro", "rr", "sc",
    "sp", "se", "to"
  ]);

  const NAME_PREPOSITIONS = new Set(["da", "de", "do", "dos", "das", "e", "del"]);

  const COMPANY_KEYWORD_SET = new Set([
    "engenharia", "seguranca", "sistemas", "sistema", "tech", "telecom",
    "telecomunicacoes", "eletrica", "eletrico", "eletronica", "eletronico",
    "solucoes", "solucao", "servicos", "servico", "comercio", "comercial",
    "informatica", "redes", "rede", "fibra", "cftv", "alarme", "alarmes",
    "monitoramento", "automacao", "instalacoes", "instalacao", "distribuidora",
    "distribuidor", "importadora", "construtora", "incorporadora", "consultoria",
    "tecnologia", "comunicacao", "comunicacoes", "internet", "provedor",
    "provedores", "net", "link", "connect", "seg", "ltda", "me", "eireli",
    "sa", "epp", "ss", "grupo", "casa", "loja", "lojas", "center", "centro",
    "auto", "super", "mega", "digital", "smart", "global", "brasil", "nordeste",
    "industria", "industrial", "equipamentos", "materiais", "material",
    "energia", "solar", "climatizacao", "refrigeracao", "portoes", "vidros",
    "metais", "moveis", "construcao", "ferragens", "tintas", "pecas",
    "acessorios", "oficina", "assistencia", "manutencao", "projetos", "projeto",
    "obras", "condominio", "cond", "edf", "edif", "edificio", "consum",
    "consumidor", "final", "hotel", "pousada", "clinica", "hospital", "escola",
    "colegio", "igreja", "prefeitura", "camara", "empreendimentos",
    "representacoes", "logistica", "transportes", "transporte", "locacao",
    "locacoes", "telecomunicacao", "infotech", "eletro", "matriz", "filial",
    "fabrica", "revenda", "atacado", "varejo", "ecommerce", "intelbras", "furukawa",
    "hikvision", "dahua", "mikrotik", "ubiquiti", "kgm", "kgmlan"
  ]);

  // Palavras de cargo, setor, ramal ou linha de produto que às vezes aparecem no fim do contato
  const ROLE_OR_SECTOR_SET = new Set([
    "nobreak", "nobreaks", "suprimentos", "suprimento", "ramal", "compras",
    "compra", "vendas", "venda", "financeiro", "fiscal", "faturamento",
    "logistica", "estoque", "expedicao", "recepcao", "diretoria", "gerencia",
    "gerente", "comercial", "administrativo", "adm", "suporte", "tecnico",
    "tecnica", "instalador", "ti", "rh", "dp", "cftv", "cameras", "camera",
    "cabos", "cabo", "redes", "rede", "fibra", "alarmes", "alarme", "acesso",
    "controle", "energia", "solar", "automacao", "sac", "posvenda", "orcamento",
    "orcamentos", "cotacao", "cotacoes", "whatsapp", "cel", "tel", "fone",
    "novo", "antigo", "matriz", "filial", "vendedor", "vendedora", "consultor",
    "consultora", "comprador", "compradora", "supervisor", "supervisora",
    "coordenador", "coordenadora", "diretor", "diretora", "socio", "socia"
  ]);

  const BR_COMMON_SURNAMES = new Set([
    "abreu", "accioly", "aguiar", "albuquerque", "alencar", "almeida", "alves",
    "amaral", "amorim", "andrade", "antunes", "arantes", "araujo", "arruda",
    "assis", "avila", "azevedo", "balbino", "bandeira", "baptista", "barbosa",
    "barreto", "barros", "bastos", "batista", "beltrao", "bento", "bernardes",
    "bessa", "bezerra", "bispo", "bittencourt", "boaventura", "borges",
    "botelho", "braga", "brandao", "brito", "buarque", "bueno", "cabral",
    "caetano", "caldas", "calheiros", "camara", "camargo", "campos", "candido",
    "cansancao", "canuto", "capistrano", "cardoso", "carneiro", "carvalho",
    "casagrande", "castro", "cavalcante", "cavalcanti", "cerqueira", "chagas",
    "chaves", "clemente", "coelho", "cordeiro", "correa", "correia", "costa",
    "coutinho", "couto", "cruz", "cunha", "dantas", "dias", "diniz",
    "domingues", "duarte", "dutra", "espindola", "esteves", "fagundes",
    "falcao", "farias", "feijo", "feitosa", "fernandes", "ferraz", "ferreira",
    "ferro", "fialho", "figueiredo", "florencio", "fonseca", "fontes", "franca",
    "franco", "freitas", "furtado", "gadelha", "galdino", "galvao", "gama", "garcia",
    "godoi", "godoy", "goes", "gomes", "goncalves", "gondim", "goulart",
    "guedes", "guerra", "guimaraes", "henriques", "holanda", "jacinto", "juca",
    "justino", "lacerda", "lamenha", "leal", "leitao", "leite", "lemos", "lima",
    "lins", "lira", "lobo", "lopes", "lourenco", "lucena", "lyra", "macedo",
    "machado", "maciel", "madureira", "magalhaes", "maia", "malta", "manso",
    "marcondes", "mariano", "marinho", "marques", "martins", "mascarenhas",
    "mascena", "matos", "mattos", "mazza", "medeiros", "meira", "meireles",
    "mello", "melo", "mendes", "menezes", "mesquita", "milhomem", "miranda",
    "modesto", "moniz", "monteiro", "moraes", "morais", "morato", "moreira",
    "mota", "motta", "moura", "muniz", "nascimento", "neiva", "nepomuceno",
    "neves", "nobre", "nogueira", "noronha", "novaes", "nunes", "olimpio",
    "oliveira", "omena", "pacheco", "paes", "pais", "paiva", "palmeira",
    "paranhos", "parente", "passos", "paulino", "pedreira", "pedrosa",
    "peixoto", "pena", "penha", "penteado", "perdigao", "pereira", "peres",
    "pessanha", "pessoa", "pestana", "picanco", "pimenta", "pimentel",
    "pinheiro", "pinho", "pinto", "pires", "pontes", "portela", "porto",
    "prado", "proenca", "quadros", "queiroz", "quintela", "ramalho", "ramos",
    "rangel", "raposo", "rebelo", "regis", "rego", "reis", "resende", "rezende",
    "ribas", "ribeiro", "rios", "rocha", "rodrigues", "rolim", "romao",
    "romero", "rosa", "rosario", "sa", "sabino", "salazar", "sales", "salgado",
    "salles", "sampaio", "sanches", "santana", "santiago", "santos", "saraiva",
    "sarmento", "seabra", "seixas", "sena", "senna", "serra", "serrano",
    "severino", "silva", "silveira", "simoes", "siqueira", "soares", "sobral",
    "sotero", "sousa", "souto", "souza", "targino", "tavares", "taveira",
    "teixeira", "teles", "tenorio", "teodoro", "toledo", "torquato", "torres",
    "trindade", "uchoa", "urbano", "valadares", "vale", "valente", "valerio",
    "valverde", "varela", "vargas", "vasconcellos", "vasconcelos", "vaz",
    "veiga", "velasco", "veloso", "ventura", "veras", "viana", "vianna",
    "vidal", "vieira", "vilar", "vilela", "vital", "xavier", "xisto", "zanetti"
  ]);

  const BR_COMMON_GIVEN_NAMES = new Set([
    "adriana", "adriano", "alan", "alberto", "alessandra", "alessandro", "alex",
    "alexandre", "alice", "aline", "amanda", "ana", "anderson", "andre",
    "andrea", "andreia", "andressa", "angelica", "angelo", "antonia", "antonio",
    "antonella", "aparecida", "arthur", "artur", "augusto", "beatriz",
    "bernardo", "bia", "bianca", "breno", "bruna", "bruno", "bya", "caio", "camila",
    "carla", "carlos", "carolina", "caroline", "catarina", "caua", "cecilia",
    "celio", "celso", "cesar", "cezar", "christian", "cicero", "cintia",
    "clara", "claudia", "claudio", "clayton", "cleber", "cleiton", "conceicao",
    "cristiana", "cristiane", "cristiano", "cristina", "daiane", "daniel",
    "daniela", "daniele", "danilo", "davi", "david", "dayane", "debora",
    "denis", "denise", "diego", "diogo", "douglas", "edinaldo", "ednaldo",
    "edson", "eduarda", "eduardo", "elaine", "eliana", "eliane", "elias",
    "elisangela", "eloa", "emanuel", "emanuelle", "emanuely", "emerson",
    "emilly", "emily", "enzo", "eric", "erica", "erick", "erika", "estela",
    "evandro", "evelyn", "everton", "ewerton", "fabiana", "fabiano", "fabio",
    "fabricio", "fatima", "felipe", "fernanda", "fernando", "filho", "flavia",
    "flavio", "francisco", "gabriel", "gabriela", "gabrielle", "geovane",
    "geovani", "geraldo", "gilberto", "gilmar", "gilson", "giovana", "giovani",
    "giovanna", "gisele", "gracas", "guilherme", "gustavo", "heitor", "helena",
    "helio", "heloisa", "henrique", "hudson", "hugo", "humberto", "igor",
    "ingrid", "isabel", "isabela", "isabella", "isabelle", "italo", "ivan",
    "jackson", "jaime", "jair", "jairo", "jaqueline", "jayme", "jean", "jeferson", "jefferson",
    "jessica", "joana", "joao", "joaquim", "joel", "jonas", "jonatas",
    "jonathan", "jorge", "jose", "josue", "joyce", "julia", "juliana",
    "juliano", "julio", "junior", "kaio", "kamila", "kamilly", "karen",
    "karina", "karine", "kauan", "kaua", "kelly", "kevin", "kleber", "lara",
    "larissa", "laura", "leandro", "leonardo", "leticia", "livia", "lorena",
    "lourdes", "luan", "luana", "lucas", "lucia", "luciana", "luciano", "lucio",
    "luis", "luisa", "luiz", "luiza", "maicon", "maite", "manoel", "manuel",
    "manuela", "marcela", "marcelo", "marcia", "marcio", "marco", "marcos",
    "marcus", "maria", "mariana", "marina", "mario", "mateus", "matheus",
    "mauricio", "mauro", "mayara", "maycon", "melissa", "michele", "michelle",
    "miguel", "milena", "mirela", "monica", "murilo", "nadia", "natalia",
    "natan", "natanael", "nathan", "nelson", "neto", "nicolas", "nicole",
    "nilton", "orlando", "osvaldo", "otavio", "pablo", "pamela", "paola",
    "patricia", "patrick", "paula", "paulo", "pedro", "poliana", "priscila",
    "rafael", "rafaela", "raimundo", "ramon", "raquel", "raul", "rebeca",
    "regina", "reginaldo", "renan", "renata", "renato", "ricardo", "roberta",
    "roberto", "robson", "rodolfo", "rodrigo", "rogerio", "romulo", "ronaldo",
    "rosana", "rosangela", "rosemary", "ruan", "rubens", "sabrina", "samara",
    "samuel", "sandra", "sandro", "sara", "sarah", "saulo", "sebastiao",
    "sergio", "sheila", "sidnei", "silvana", "silvia", "silvio", "simone",
    "socorro", "sofia", "solange", "sonia", "sophia", "suelen", "sueli",
    "tadeu", "tamires", "tania", "tatiana", "tatiane", "teresa", "tereza",
    "thais", "thales", "thiago", "tiago", "ubiraci", "valdir", "valentina",
    "valeria", "valter", "vanderlei", "vanessa", "vera", "veronica", "vicente",
    "victor", "vinicius", "vitor", "vitoria", "viviane", "wagner", "wallace",
    "walter", "wanderley", "washington", "wellington", "wendel", "wesley",
    "wilder", "william", "willian", "wilson", "yasmin", "yuri"
  ]);

  function stripDiacriticsLower(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function capitalizeNameWord(word) {
    const clean = String(word || "").trim();
    if (!clean) return "";
    return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
  }

  function normalizeContactAliasKey(raw) {
    return String(raw || "")
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();
  }

  function extractAlphaTokens(text) {
    return String(text || "")
      .replace(/[()[\]{}!?*#]+/g, " ")
      .split(/[\s,;|/]+/)
      .map((t) => t.replace(/^[^\p{L}]+|[^\p{L}.]+$/gu, "").trim())
      .filter((t) => /\p{L}/u.test(t));
  }

  function isSingleLetterInitial(token) {
    const lettersOnly = String(token || "").replace(/\./g, "");
    return lettersOnly.length === 1;
  }

  function formatEmployeeGreetingName(rawPerson) {
    let tokens = extractAlphaTokens(rawPerson);
    while (tokens.length > 0 && isSingleLetterInitial(tokens[tokens.length - 1])) {
      tokens.pop();
    }
    while (tokens.length > 1 && isSingleLetterInitial(tokens[0])) {
      tokens.shift();
    }
    tokens = tokens.map((t) => t.replace(/\.+$/g, "")).filter((t) => t.length >= 2);
    // Remove palavras de setor/cargo/produto que venham no fim (ex.: "Pablo Nobreaks", "Bya Santana Ramal Suprimentos")
    while (tokens.length > 1 && ROLE_OR_SECTOR_SET.has(stripDiacriticsLower(tokens[tokens.length - 1]))) {
      tokens.pop();
    }
    if (tokens.length === 0) return "";
    if (tokens.length === 1) return capitalizeNameWord(tokens[0]);

    const t0 = tokens[0];
    const t1 = tokens[1];
    const k1 = stripDiacriticsLower(t1);

    // Se a 2ª palavra é preposição, sobrenome comum ou termo de setor/empresa,
    // usa apenas o primeiro nome na saudação.
    if (
      NAME_PREPOSITIONS.has(k1) ||
      BR_COMMON_SURNAMES.has(k1) ||
      ROLE_OR_SECTOR_SET.has(k1) ||
      COMPANY_KEYWORD_SET.has(k1)
    ) {
      return capitalizeNameWord(t0);
    }

    // Se a 2ª palavra é um prenome brasileiro comum (ex.: "Wallace Matheus", "João Pedro", "Ana Paula"),
    // preserva o nome composto!
    if (BR_COMMON_GIVEN_NAMES.has(k1)) {
      return `${capitalizeNameWord(t0)} ${capitalizeNameWord(t1)}`;
    }

    // Fallback seguro: primeiro nome do funcionário
    return capitalizeNameWord(t0);
  }

  function extractPersonFromCompanyTail(text) {
    const cleaned = String(text || "").trim();
    if (!cleaned) return "";

    // Se houver separador explícito no meio (ex.: "Empresa X - Diogo" ou "Empresa / João Pedro")
    const sepParts = cleaned
      .split(/\s+[-–—|/]\s+/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (sepParts.length > 1) {
      const tail = sepParts[sepParts.length - 1];
      const tailTokens = extractAlphaTokens(tail)
        .map((t) => t.replace(/\.+$/g, ""))
        .filter((t) => t.length >= 2);
      const firstTailKey = tailTokens[0] ? stripDiacriticsLower(tailTokens[0]) : "";
      const tailLooksLikeCompany =
        COMPANY_KEYWORD_SET.has(firstTailKey) ||
        (tailTokens.length >= 3 && !BR_COMMON_GIVEN_NAMES.has(firstTailKey));
      const tailName = tailLooksLikeCompany
        ? extractPersonFromCompanyTail(tail)
        : formatEmployeeGreetingName(tail);
      if (tailName) return tailName;
    }

    let tokens = extractAlphaTokens(cleaned);
    // Remove iniciais de 1 letra no fim (ex.: "Ubiraci J" -> "Ubiraci")
    while (tokens.length > 0 && isSingleLetterInitial(tokens[tokens.length - 1])) {
      tokens.pop();
    }
    // Remove siglas de UF no início (ex.: "AL Racif Diogo" -> "Racif Diogo")
    while (tokens.length > 1 && BR_UF_SET.has(stripDiacriticsLower(tokens[0]))) {
      tokens.shift();
    }
    // Remove palavras de cargo/setor/produto/ramal no final (ex.: "Pablo Nobreaks", "Bya Santana Ramal Suprimentos")
    while (
      tokens.length > 1 &&
      ROLE_OR_SECTOR_SET.has(stripDiacriticsLower(tokens[tokens.length - 1].replace(/\.+$/g, "")))
    ) {
      tokens.pop();
    }
    while (tokens.length > 0 && isSingleLetterInitial(tokens[tokens.length - 1])) {
      tokens.pop();
    }

    if (tokens.length === 0) return "";
    if (tokens.length === 1) {
      const single = tokens[0].replace(/\.+$/g, "");
      return single.length >= 2 ? capitalizeNameWord(single) : "";
    }

    // Se existe palavra-âncora forte de empresa (ex.: "Exa Engenharia Wallace Matheus",
    // "KGM Matriz Bya Santana", "COND. JAYME FIGUEIREDO JAYME"), descarta tudo até ela.
    let lastCompanyIdx = -1;
    for (let i = 0; i < tokens.length - 1; i++) {
      const k = stripDiacriticsLower(tokens[i].replace(/\.+$/g, ""));
      if (COMPANY_KEYWORD_SET.has(k)) {
        lastCompanyIdx = i;
      }
    }
    if (lastCompanyIdx >= 0 && lastCompanyIdx < tokens.length - 1) {
      const tailTokens = tokens
        .slice(lastCompanyIdx + 1)
        .map((t) => t.replace(/\.+$/g, ""))
        .filter((t) => t.length >= 2);
      const firstTailKey = tailTokens[0] ? stripDiacriticsLower(tailTokens[0]) : "";
      if (
        tailTokens.length === 1 ||
        (tailTokens.length === 2 &&
          (BR_COMMON_GIVEN_NAMES.has(firstTailKey) ||
            BR_COMMON_SURNAMES.has(stripDiacriticsLower(tailTokens[1])))) ||
        (tailTokens.length >= 3 &&
          BR_COMMON_GIVEN_NAMES.has(firstTailKey) &&
          !BR_COMMON_GIVEN_NAMES.has(stripDiacriticsLower(tailTokens[tailTokens.length - 1])))
      ) {
        const parsed = formatEmployeeGreetingName(tailTokens.join(" "));
        if (parsed) return parsed;
      }
      tokens = tailTokens;
    }

    // Sem palavra-âncora de empresa explícita (ex.: "Racif Diogo", "Meltech Roberto Gadelha",
    // "Luciano Francisco Da Silva", "Jayme Figueiredo Jayme")
    let cleanTokens = tokens.map((t) => t.replace(/\.+$/g, "")).filter((t) => t.length >= 2);
    if (cleanTokens.length === 0) return "";
    if (cleanTokens.length === 1) return capitalizeNameWord(cleanTokens[0]);

    // 1) Remove cadeia de sobrenomes e preposições no final (ex.: "... Da Silva", "... de Souza Lima", "Bya Santana")
    while (cleanTokens.length >= 2) {
      const lastKey = stripDiacriticsLower(cleanTokens[cleanTokens.length - 1]);
      const penultKey = stripDiacriticsLower(cleanTokens[cleanTokens.length - 2]);
      if (
        (BR_COMMON_SURNAMES.has(lastKey) && !BR_COMMON_GIVEN_NAMES.has(lastKey)) ||
        NAME_PREPOSITIONS.has(lastKey)
      ) {
        // Evita remover se a palavra anterior for apenas termo de empresa/UF (garante sobrar um nome)
        if (
          cleanTokens.length === 2 &&
          (COMPANY_KEYWORD_SET.has(penultKey) || BR_UF_SET.has(penultKey) || NAME_PREPOSITIONS.has(penultKey))
        ) {
          break;
        }
        cleanTokens.pop();
      } else {
        break;
      }
    }

    if (cleanTokens.length === 1) return capitalizeNameWord(cleanTokens[0]);

    const last = cleanTokens[cleanTokens.length - 1];
    const penult = cleanTokens[cleanTokens.length - 2];
    const kLast = stripDiacriticsLower(last);
    const kPenult = stripDiacriticsLower(penult);

    // 2) Se penúltima E última são prenomes conhecidos (ex.: "Wallace Matheus", "Luciano Francisco", "João Pedro")
    if (
      BR_COMMON_GIVEN_NAMES.has(kPenult) &&
      BR_COMMON_GIVEN_NAMES.has(kLast) &&
      !BR_COMMON_SURNAMES.has(kLast)
    ) {
      return `${capitalizeNameWord(penult)} ${capitalizeNameWord(last)}`;
    }

    // 3) Se penúltima é um prenome conhecido e a última NÃO é um prenome conhecido
    //    (ex.: "Meltech Roberto Gadelha", "Racif Diogo Calazans", "Pablo Nobreaks") ->
    //    a última é sobrenome menos comum ou complemento, então o nome do funcionário é a penúltima!
    if (
      BR_COMMON_GIVEN_NAMES.has(kPenult) &&
      !BR_COMMON_GIVEN_NAMES.has(kLast)
    ) {
      return capitalizeNameWord(penult);
    }

    // 4) Caso padrão (ex.: "Racif Diogo" -> "Diogo", "Jayme Figueiredo Jayme" -> "Jayme")
    return capitalizeNameWord(last);
  }

  function extractEmployeeName(contactName, contactAliases = null) {
    if (!contactName) return "";
    const trimmed = String(contactName).trim();
    if (!trimmed) return "";

    // 1. Override manual memorizado pelo usuário tem prioridade absoluta
    if (contactAliases && typeof contactAliases === "object") {
      const aliasKey = normalizeContactAliasKey(trimmed);
      const custom = contactAliases[aliasKey];
      if (typeof custom === "string" && custom.trim()) {
        return custom.trim();
      }
    }

    // 2. Se for número de telefone puro, não retorna nome
    if (/^[\d\s+\-().]+$/.test(trimmed)) return "";

    // Remove emojis/símbolos no início
    const cleaned = trimmed.replace(/^[^\p{L}\d]+/u, "").trim();
    if (!cleaned) return "";

    const isKgmPattern = /^kgm\b/i.test(cleaned);
    // Remove "KGM -" inclusive se repetido ("KGM - KGM Matriz ...")
    let body = isKgmPattern ? cleaned.replace(/^(?:kgm\b[\s\-–—:|/]*)+/i, "").trim() : cleaned;
    if (!body) return "";

    // 3. Verifica se há um ID WinThor (3 a 7 dígitos isolados) separando Empresa e Funcionário
    // Ex.: "B A Da Silva 6379 Bruno Alves", "Pedro Wesley 4132 - Wilder", "Segtron 29724 Ednaldo Justino"
    const idRegex = /(?:^|[\s\-–—|/])(\d{3,7})(?=$|[\s\-–—|/,.:])/g;
    const idMatches = [];
    let match;
    while ((match = idRegex.exec(body)) !== null) {
      const numStart = match.index + match[0].indexOf(match[1]);
      idMatches.push({
        value: match[1],
        start: numStart,
        end: numStart + match[1].length
      });
    }

    if (idMatches.length > 0 && (isKgmPattern || idMatches.some((m) => m.value.length >= 4))) {
      // Procura de trás pra frente um ID que tenha texto alfabético (nome do funcionário) DEPOIS dele
      for (let i = idMatches.length - 1; i >= 0; i--) {
        const afterId = body
          .slice(idMatches[i].end)
          .replace(/^[\s\-–—:|/.,]+/, "")
          .replace(/(?:[\s\-–—:|/]+)\d{3,7}$/, "")
          .trim();
        const afterTokens = extractAlphaTokens(afterId)
          .map((t) => t.replace(/\.+$/g, ""))
          .filter((t) => t.length >= 2 && !BR_UF_SET.has(stripDiacriticsLower(t)));
        if (afterTokens.length > 0) {
          const firstAfterKey = stripDiacriticsLower(afterTokens[0]);
          const afterLooksLikeCompany =
            COMPANY_KEYWORD_SET.has(firstAfterKey) ||
            (afterTokens.length >= 3 && !BR_COMMON_GIVEN_NAMES.has(firstAfterKey));
          const parsedAfter = afterLooksLikeCompany
            ? extractPersonFromCompanyTail(afterId)
            : formatEmployeeGreetingName(afterId);
          if (parsedAfter) return parsedAfter;
        }
      }

      // ID está no final (sem nome depois dele): analisa o que vem ANTES do ID
      // Ex.: "AL Racif Diogo 20960", "Ubiraci J 29797", "Luciano Francisco Da Silva 9149"
      const beforeLastId = body
        .slice(0, idMatches[idMatches.length - 1].start)
        .replace(/[\s\-–—:|/.,]+$/, "")
        .trim();
      if (beforeLastId) {
        const parsedBefore = extractPersonFromCompanyTail(beforeLastId);
        if (parsedBefore) return parsedBefore;
      }
    }

    // 4. Contato no padrão KGM sem ID numérico (ex.: "KGM - Exa Engenharia Wallace Matheus",
    //    "KGM - Meltech Roberto Gadelha", "KGM - INTELBRAS Pablo Nobreaks")
    if (isKgmPattern) {
      return extractPersonFromCompanyTail(body);
    }

    // 5. Contato comum fora do padrão KGM (ex.: "Diogo", "Bruno Alves", "João Pedro")
    return formatEmployeeGreetingName(body);
  }

  function extractFirstName(contactName, contactAliases = null) {
    return extractEmployeeName(contactName, contactAliases);
  }

  // Requisito 09: variáveis dos Scripts (botões clicáveis no editor).
  // source = de onde vem o dado; fallback = o que sai quando o dado não existe.
  const TEMPLATE_VARIABLES = [
    { key: "saudacao", label: "Saudação", source: "Hora do dia (Bom dia / Boa tarde / Boa noite)", fallback: "Sempre tem" },
    { key: "nome_virgula", label: "Nome c/ vírgula", source: "Nome do funcionário (Editar Cliente); se vazio, nome do contato", fallback: "Some (vira \"Oi!\")" },
    { key: "primeiro_nome", label: "Primeiro nome", source: "Nome do funcionário (Editar Cliente); se vazio, nome do contato", fallback: "\"tudo bem\"" },
    { key: "nome_cliente", label: "Nome do cliente", source: "Carteira ou B2B, pelo código do cliente", fallback: "Nome do funcionário/contato" },
    { key: "codigo_cliente", label: "Código do cliente", source: "Código vinculado ao contato (Editar Cliente)", fallback: "Fica vazio" },
    { key: "telefone_cliente", label: "Telefone", source: "Número da conversa", fallback: "Fica vazio" },
    { key: "vendedor", label: "Vendedor", source: "Configurações → seu nome", fallback: "\"seu consultor\"" },
    { key: "empresa", label: "Empresa", source: "Configurações → Empresa/Distribuidora", fallback: "\"nossa distribuidora\"" },
    { key: "segmento", label: "Segmento", source: "Carteira (ramo do cliente)", fallback: "Fica vazio" },
    { key: "cidade", label: "Cidade", source: "Carteira (município do cliente)", fallback: "Fica vazio" },
    { key: "data_atual", label: "Data de hoje", source: "Relógio do computador (dd/mm/aaaa)", fallback: "Sempre tem" },
    { key: "hora_atual", label: "Hora agora", source: "Relógio do computador (hh:mm)", fallback: "Sempre tem" }
  ];

  function formatPhoneForMessage(raw) {
    const d = String(raw || "").replace(/\D/g, "");
    if (!d) return "";
    const local = d.length >= 12 && d.startsWith("55") ? d.slice(2) : d;
    if (local.length === 11) return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
    if (local.length === 10) return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
    return local;
  }

  // Valor de cada variável + quais ficaram sem dado (usado na prévia ao vivo do editor)
  function getTemplateVarValues(
    { contactName = "", settings = DEFAULT_SETTINGS, contactAliases = null, extra = {} } = {}
  ) {
    const ex = extra || {};
    const firstName = extractEmployeeName(contactName, contactAliases);
    const sellerRaw = ((settings && settings.sellerName) || "").trim();
    const company = ((settings && settings.companyName) || "").trim();
    const now = ex.now instanceof Date ? ex.now : new Date();
    const hour = now.getHours();
    const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
    const pad = (n) => String(n).padStart(2, "0");
    const clientName = String(ex.clientName || "").trim();
    const clientCode = String(ex.clientCode || "").replace(/\D/g, "");
    const phone = formatPhoneForMessage(ex.clientPhone);
    const segment = String(ex.segment || "").trim();
    const city = String(ex.city || "").trim();

    const values = {
      saudacao: greeting,
      nome_virgula: firstName ? `, ${firstName}` : "",
      nome: firstName || "tudo bem",
      primeiro_nome: firstName || "tudo bem",
      nome_cliente: clientName || firstName || "",
      codigo_cliente: clientCode,
      telefone_cliente: phone,
      vendedor: sellerRaw || "seu consultor",
      empresa_de: company ? ` da ${company}` : "",
      empresa: company || "nossa distribuidora",
      segmento: segment,
      cidade: city,
      data_atual: `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`,
      hora_atual: `${pad(now.getHours())}:${pad(now.getMinutes())}`
    };
    // Variáveis do COP renomeadas pelo usuário (ex.: {cidade} → {municipio}); o nome antigo continua funcionando
    const renames = ex.renames && typeof ex.renames === "object" ? ex.renames : {};
    const renamedPairs = [];
    Object.keys(renames).forEach((orig) => {
      const nk = String(renames[orig] || "");
      if (/^[a-z0-9_]+$/.test(nk) && Object.prototype.hasOwnProperty.call(values, orig) && !Object.prototype.hasOwnProperty.call(values, nk)) {
        values[nk] = values[orig];
        renamedPairs.push([orig, nk]);
      }
    });
    // Variáveis criadas pelo usuário (texto fixo, ex.: {pix}); não sobrescrevem as do COP
    (Array.isArray(ex.custom) ? ex.custom : []).forEach((cv) => {
      const k = String((cv && cv.key) || "");
      if (/^[a-z0-9_]+$/.test(k) && !Object.prototype.hasOwnProperty.call(values, k)) values[k] = String(cv.value || "");
    });
    const missing = new Set();
    if (!firstName) ["nome_virgula", "nome", "primeiro_nome"].forEach((k) => missing.add(k));
    if (!clientName) missing.add("nome_cliente");
    if (!clientCode) missing.add("codigo_cliente");
    if (!phone) missing.add("telefone_cliente");
    if (!sellerRaw) missing.add("vendedor");
    if (!company) ["empresa", "empresa_de"].forEach((k) => missing.add(k));
    if (!segment) missing.add("segmento");
    if (!city) missing.add("cidade");
    renamedPairs.forEach(([orig, nk]) => {
      if (missing.has(orig)) missing.add(nk);
    });
    return { values, missing };
  }

  function applyTemplateVars(
    template,
    { contactName = "", settings = DEFAULT_SETTINGS, contactAliases = null, extra = {} } = {}
  ) {
    const { values } = getTemplateVarValues({ contactName, settings, contactAliases, extra });
    // Variáveis desconhecidas (ou escondidas pelo usuário) ficam como estão; as conhecidas sempre são trocadas
    return String(template || "").replace(/\{([a-z0-9_]+)\}/g, (m, key) =>
      Object.prototype.hasOwnProperty.call(values, key) ? values[key] : m
    );
  }

  function anonymizeMessageToTemplate(messageText, contactName = "", contactAliases = null) {
    let out = String(messageText || "").trim();
    const firstName = extractEmployeeName(contactName, contactAliases);
    if (firstName && firstName.length >= 3) {
      const escaped = firstName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out = out.replace(new RegExp(`,\\s*${escaped}\\b`, "gi"), "{nome_virgula}");
      out = out.replace(new RegExp(`\\b${escaped}\\b`, "gi"), "{nome}");
    }
    return out;
  }

  // =========================================================================
  // BUSCA INTELIGENTE B2B (SINÔNIMOS DE FÁBRICA + LIMPEZA + APRENDIZADO)
  // =========================================================================
  const DEFAULT_B2B_SYNONYMS = [
    // Cerca elétrica
    { keys: ["central de choque", "central choque", "choque monitorada", "eletrificador de cerca"], terms: ["cerca eletrica", "eletrificador", "elc"] },
    { keys: ["cabo de alta", "cabo alta", "fio de alta", "alta isolacao"], terms: ["cabo alta isolacao", "alta isolacao", "cabo cerca"] },
    { keys: ["rolo de arame", "arame cerca", "fio de aco", "arame"], terms: ["arame aco", "arame inox", "arame"] },
    { keys: ["haste de cerca", "haste cerca", "hastes", "haste"], terms: ["haste", "haste cerca", "haste aluminio"] },
    { keys: ["placa de advertencia", "placas de advertencia", "placa advertencia", "placa perigo"], terms: ["placa advertencia", "placa cerca", "placa"] },
    { keys: ["isolador de cerca", "isoladores", "isolador"], terms: ["isolador", "isolador cerca"] },
    { keys: ["bateria de alarme", "bateria cerca", "bateria 12v", "bateria"], terms: ["bateria 12v", "xb 12al", "bateria"] },
    { keys: ["sirene"], terms: ["sirene", "sir 1000"] },
    // CFTV & Alarme
    { keys: ["caixa de passagem", "caixinha de passagem", "caixinha acabamento", "caixa acabamento"], terms: ["vbox", "caixa passagem"] },
    { keys: ["video balun", "balun", "balum"], terms: ["balun", "video balun"] },
    { keys: ["conector bnc", "bnc"], terms: ["conector bnc", "bnc"] },
    { keys: ["conector p4", "p4"], terms: ["conector p4", "p4"] },
    { keys: ["fonte colmeia", "fonte de camera", "fonte chaveada", "fonte 12v"], terms: ["fonte colmeia", "fonte 12v", "fonte chaveada"] },
    { keys: ["gravador ip", "nvr"], terms: ["nvd", "nvr"] },
    { keys: ["gravador", "aparelho de camera", "dvr"], terms: ["mhdx", "dvr", "gravador"] },
    { keys: ["hd de camera", "hd para dvr", "hd dvr", "hd cftv", "hd 1 tera", "hd 2 tera"], terms: ["hd purple", "skyhawk", "hd"] },
    { keys: ["sensor de presenca", "sensor de movimento", "sensor infravermelho"], terms: ["ivp", "sensor ivp"] },
    { keys: ["sensor magnetico", "sensor de porta", "sensor de janela", "sensor abertura"], terms: ["xas", "sensor magnetico"] },
    { keys: ["central de alarme", "alarme monitorado"], terms: ["amt", "central alarme"] },
    { keys: ["cabo cftv", "cabo 4p", "cabo coaxial"], terms: ["cabo 4p", "cabo coaxial", "multi cam"] },
    { keys: ["cabo de alarme", "cabo manga", "fio de telefone", "cabo cci"], terms: ["cabo cci", "cabo manga", "cabo alarme"] },
    // Redes & Fibra
    { keys: ["conector macho cat 5", "conector macho cat5", "conector de rede", "plug rj45", "conector rj45"], terms: ["rj45", "conector rj45"] },
    { keys: ["cabo azul cat 5", "cabo azul cat5", "cabo de rede cat 5", "cabo de rede cat5", "cabo cat 5"], terms: ["cat5e", "cabo cat5e", "utp cat5e"] },
    { keys: ["cabo de rede cat 6", "cabo de rede cat6", "cabo cat 6"], terms: ["cat6", "cabo cat6", "utp cat6"] },
    { keys: ["cabo de rede", "cabo utp", "cabo lan"], terms: ["cabo utp", "cat5e", "cat6"] },
    { keys: ["cabo pronto de rede", "patch cord"], terms: ["patch cord", "patch"] },
    { keys: ["conector de fibra", "conector fibra", "conector fast"], terms: ["conector campo", "conector fast", "sc apc"] },
    { keys: ["cabo de fibra", "cabo drop", "fibra drop"], terms: ["cabo drop", "drop"] },
    // Controle de Acesso, Interfonia & Energia
    { keys: ["fechadura digital", "fechadura eletronica", "fechadura eletrica", "fechadura eletroima"], terms: ["fechadura", "fx 2000", "fr 101"] },
    { keys: ["interfone com camera", "porteiro com camera", "video porteiro", "videoporteiro"], terms: ["videoporteiro", "ivr", "allo"] },
    { keys: ["porteiro eletronico", "interfone"], terms: ["porteiro", "ipr", "interfone"] },
    { keys: ["botao de saida", "botoeira"], terms: ["botoeira"] },
    { keys: ["controle de portao", "controle cerca", "controle remoto"], terms: ["xac", "controle remoto"] },
    { keys: ["no-break", "no break", "nobreak"], terms: ["nobreak", "snb", "attiv"] }
  ];

  const B2B_SINGULAR_MAP = {
    hastes: "haste",
    placas: "placa",
    conectores: "conector",
    sirenes: "sirene",
    baterias: "bateria",
    fontes: "fonte",
    cameras: "camera",
    sensores: "sensor",
    fechaduras: "fechadura",
    cabos: "cabo",
    baluns: "balun",
    nobreaks: "nobreak",
    switches: "switch",
    racks: "rack",
    controles: "controle",
    botoeiras: "botoeira",
    isoladores: "isolador",
    reles: "rele",
    antenas: "antena",
    roteadores: "roteador",
    caixas: "caixa",
    rolos: "rolo",
    splitters: "splitter"
  };

  function normalizeB2BQueryKey(raw) {
    return String(raw || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^\w\s/-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function cleanB2BOrderTerm(raw) {
    let s = normalizeB2BQueryKey(raw);
    if (!s) return "";
    // Remove prefixos de embalagem/unidade que costumam quebrar buscas literais no B2B
    s = s.replace(
      /^(?:(?:caixa|caixas|cx|rolo|rolos|pacote|pacotes|pct|metro|metros|mts|unidade|unidades|un|und|peca|pecas|pc|pcs|kit|kits|par|pares)\s+(?:de|da|do|dos|das)\s+)+/i,
      ""
    );
    s = s.replace(/\s+/g, " ").trim();
    // Singulariza termos comuns do setor
    const words = s.split(" ").map((w) => B2B_SINGULAR_MAP[w] || w);
    return words.join(" ").trim();
  }

  function parseCustomSynonymsText(text) {
    const map = {};
    String(text || "")
      .split(/\r?\n/)
      .forEach((line) => {
        const cleanLine = line.trim();
        if (!cleanLine || cleanLine.startsWith("#")) return;
        const eqIdx = cleanLine.indexOf("=");
        if (eqIdx <= 0) return;
        const key = normalizeB2BQueryKey(cleanLine.slice(0, eqIdx));
        const val = cleanLine.slice(eqIdx + 1).trim();
        if (key && val) map[key] = val;
      });
    return map;
  }

  function formatCustomSynonymsText(map) {
    if (!map || typeof map !== "object") return "";
    return Object.entries(map)
      .filter(([k, v]) => k && v)
      .map(([k, v]) => `${k} = ${v}`)
      .join("\n");
  }

  const B2B_GENERIC_WORDS = new Set([
    "de", "da", "do", "dos", "das", "para", "com", "sem", "em", "na", "no",
    "cabo", "placa", "caixa", "rolo", "kit", "net", "azul", "preto", "preta",
    "branco", "branca", "cinza", "verde", "vermelho", "externo", "externa",
    "interno", "interna", "mini", "pro", "plus", "max", "full", "hd", "led"
  ]);

  function parseB2BWildcardQuery(rawQuery) {
    const orig = String(rawQuery || "").trim();
    const hasWildcard = /[%*]/.test(orig);
    if (!hasWildcard) return { isWildcard: false, tokens: [], attempts: [], suggestions: [] };

    const tokens = orig
      .split(/[%*\s]+/)
      .map((t) => normalizeB2BQueryKey(t))
      .filter((t) => t.length >= 2);

    const uniqueTokens = Array.from(new Set(tokens));
    if (uniqueTokens.length === 0) {
      return { isWildcard: false, tokens: [], attempts: [], suggestions: [] };
    }

    // Prioriza busca combinada ("elc net") e depois o token mais específico (com número ou não-genérico mais longo)
    const rankedAnchors = [...uniqueTokens].sort((a, b) => {
      const aHasNum = /\d/.test(a) ? 1 : 0;
      const bHasNum = /\d/.test(b) ? 1 : 0;
      if (aHasNum !== bHasNum) return bHasNum - aHasNum;
      const aGen = B2B_GENERIC_WORDS.has(a) ? 1 : 0;
      const bGen = B2B_GENERIC_WORDS.has(b) ? 1 : 0;
      if (aGen !== bGen) return aGen - bGen;
      return b.length - a.length;
    });

    const joined = uniqueTokens.join(" ");
    const attempts = [];
    const seen = new Set();
    const pushAttempt = (s) => {
      if (!s || seen.has(s)) return;
      seen.add(s);
      attempts.push(s);
    };
    pushAttempt(joined);
    rankedAnchors.forEach(pushAttempt);

    return {
      isWildcard: true,
      tokens: uniqueTokens,
      attempts: attempts.slice(0, 4),
      suggestions: attempts.slice(0, 5)
    };
  }

  function filterAndRankB2BProducts(products, rawQuery, { requiredTokens = [], strict = false } = {}) {
    if (!Array.isArray(products) || products.length === 0) return [];
    const normQuery = normalizeB2BQueryKey(rawQuery);
    const tokens =
      Array.isArray(requiredTokens) && requiredTokens.length > 0
        ? requiredTokens.map(normalizeB2BQueryKey).filter((t) => t.length >= 2)
        : normQuery
          .split(/\s+/)
          .filter((t) => t.length >= 2 && !["de", "da", "do", "dos", "das", "para", "com", "em"].includes(t));

    if (tokens.length === 0) return products;

    const scored = [];
    for (const prod of products) {
      const hay = normalizeB2BQueryKey(`${prod.name || ""} ${prod.sku || ""} ${prod.brand || ""}`);
      const skuNorm = normalizeB2BQueryKey(prod.sku || "");
      let matchedCount = 0;
      let orderScore = 0;
      let lastPos = -1;
      let inOrder = true;

      for (const tok of tokens) {
        const pos = hay.indexOf(tok);
        if (pos >= 0) {
          matchedCount += 1;
          if (pos < lastPos) inOrder = false;
          lastPos = pos;
        }
      }

      if (strict && matchedCount < tokens.length) continue;
      if (!strict && matchedCount === 0) continue;

      let score = matchedCount * 120;
      if (matchedCount === tokens.length) score += 500;
      if (inOrder && matchedCount > 1) orderScore = 40;
      if (skuNorm && normQuery && (skuNorm === normQuery || tokens.includes(skuNorm))) score += 900;
      if (prod.stock && /em\s+estoque/i.test(prod.stock)) score += 20;
      if (Number(prod.price) > 0) score += 10;

      scored.push({ prod, score: score + orderScore, matchedCount });
    }

    scored.sort((a, b) => b.score - a.score);

    // Se NÃO está em modo estrito mas há vários itens que casam TODOS os termos, prioriza eles no topo
    return scored.map((x) => x.prod);
  }

  function resolveB2BSearchPlan(rawQuery, customSynonyms = null) {
    const orig = String(rawQuery || "").trim();
    if (!orig) {
      return { primaryQuery: "", fallbacks: [], suggestions: [], translated: false, isWildcard: false, requiredTokens: [] };
    }

    // URL direta do B2B ou código numérico puro: busca literal sem alteração
    if (/^https?:\/\//i.test(orig) || /^\d{4,}$/.test(orig)) {
      return { primaryQuery: orig, fallbacks: [], suggestions: [], translated: false, isWildcard: false, requiredTokens: [] };
    }

    // 0) Padrão curinga estilo WinThor ("%elc%net", "cabo%cat5e%azul", "vhd*1220")
    const wc = parseB2BWildcardQuery(orig);
    if (wc.isWildcard) {
      return {
        primaryQuery: wc.attempts[0],
        fallbacks: wc.attempts.slice(1),
        suggestions: wc.suggestions,
        translated: true,
        usedCustom: false,
        matchedDict: false,
        isWildcard: true,
        requiredTokens: wc.tokens
      };
    }

    const norm = normalizeB2BQueryKey(orig);
    const cleaned = cleanB2BOrderTerm(orig);
    const ordered = [];
    const seen = new Set();
    const pushTerm = (term) => {
      const t = String(term || "").trim();
      const k = normalizeB2BQueryKey(t);
      if (!t || !k || seen.has(k)) return;
      seen.add(k);
      ordered.push(t);
    };

    let usedCustom = false;
    let matchedDict = false;

    // 1) Sinônimos personalizados / aprendidos pelo usuário (prioridade máxima!)
    if (customSynonyms && typeof customSynonyms === "object") {
      const exactVal = customSynonyms[norm] || (cleaned && customSynonyms[cleaned]);
      if (exactVal) {
        String(exactVal)
          .split(/[|,;]/)
          .forEach((t) => pushTerm(t));
        usedCustom = ordered.length > 0;
      } else {
        const entries = Object.entries(customSynonyms)
          .map(([k, v]) => [normalizeB2BQueryKey(k), String(v || "").trim()])
          .filter(([k, v]) => k.length >= 3 && v && (norm.includes(k) || cleaned.includes(k)))
          .sort((a, b) => b[0].length - a[0].length);
        if (entries.length > 0) {
          entries[0][1].split(/[|,;]/).forEach((t) => pushTerm(t));
          usedCustom = ordered.length > 0;
        }
      }
    }

    // 2) Dicionário de fábrica B2B KGMlan (match pela palavra-chave mais longa/específica)
    let bestRule = null;
    let bestKeyLen = 0;
    for (const rule of DEFAULT_B2B_SYNONYMS) {
      for (const kw of rule.keys) {
        const kNorm = normalizeB2BQueryKey(kw);
        if (
          kNorm.length > bestKeyLen &&
          (norm === kNorm || cleaned === kNorm || norm.includes(kNorm) || cleaned.includes(kNorm))
        ) {
          bestRule = rule;
          bestKeyLen = kNorm.length;
        }
      }
    }
    if (bestRule) {
      matchedDict = true;
      bestRule.terms.forEach((t) => pushTerm(t));
    }

    // 3) Termo limpo (sem "caixa de", "rolo de", plurais) e original como alternativas
    if (cleaned && cleaned !== norm) pushTerm(cleaned);
    pushTerm(orig);

    const primaryQuery = ordered[0] || orig;
    const fallbacks = ordered.slice(1, 3);
    const suggestions = ordered.slice(0, 5);
    const translated = normalizeB2BQueryKey(primaryQuery) !== norm;

    return {
      primaryQuery,
      fallbacks,
      suggestions,
      translated,
      usedCustom,
      matchedDict,
      isWildcard: false,
      requiredTokens: []
    };
  }

  const PT_WORD_NUMBERS = {
    um: 1,
    uma: 1,
    dois: 2,
    duas: 2,
    tres: 3,
    "três": 3,
    quatro: 4,
    cinco: 5,
    seis: 6,
    sete: 7,
    oito: 8,
    nove: 9,
    dez: 10,
    onze: 11,
    doze: 12,
    treze: 13,
    catorze: 14,
    quatorze: 14,
    quinze: 15,
    dezesseis: 16,
    dezessete: 17,
    dezoito: 18,
    dezenove: 19,
    vinte: 20,
    trinta: 30,
    quarenta: 40,
    cinquenta: 50,
    sessenta: 60,
    setenta: 70,
    oitenta: 80,
    noventa: 90,
    cem: 100
  };

  const PT_WORD_NUM_RE = new RegExp(
    `^(${Object.keys(PT_WORD_NUMBERS).join("|")})\\s+(.+)$`,
    "i"
  );

  const WORD_NUM_NON_PRODUCT_RE =
    /^(?:or[cç]amento|cota[cç][aã]o|favor|momento|instante|minuto|minutinho|segundo|pouco|pouquinho|ajuda|d[uú]vida|pedido|desconto|descontinho|pre[cç]o|valor|valores|prazo|retorno|detalhe|recado|abra[cç]o|bom|boa|dia|tarde|noite|semana|m[eê]s|cliente|vendedor|amigo|parceiro|pessoal|galera|lista|item|itens|vez|coisa|neg[oó]cio|servi[cç]o|instala[cç][aã]o|visita|proposta|boleto|nota|nf|pix|link|foto|print|pdf|email|e-mail|contato|telefone|n[uú]mero|endere[cç]o|cadastro|cnpj|cpf)\b/i;

  const ORDER_MODEL_PREFIX_RE =
    /(?:^|[\s\/(\[])(?:cie|vhd|vipc?|mhdx|nvd|ss|sa|sf|xnb|xas|xar|elc|epe|ivp|amt|anm|izy|ap|uap|u6|udm|usw|rg|rx|rf|twibi|w4|w5|w6|sga|sg|vth|vto|xpe|tde|tdmi|cip|tip|ti|unifi|cat|poe|hd|ssd|nvme|ac|ax|mp|va|kva|kv|v|a|ah|w|kw|mm|cm|awg)\s*$/i;

  function isLeadingTechnicalSpec(str) {
    const s = String(str || "").trim();
    if (!s) return false;
    // Frações: "3/4", "1/2", "5/8"
    if (/^\d+\s*\/\s*\d+\b/.test(s)) return true;
    // Decimais: "0,70", "1,5", "2.5"
    if (/^\d+[.,]\d+/.test(s)) return true;
    // Bitolas / dimensões: "2x1,5mm", "4x4", "3x2,5"
    if (/^\d+(?:[.,]\d+)?\s*[x×]\s*\d+/i.test(s)) return true;
    // Unidades elétricas / técnicas (não bloqueia metros/mts pois é quantidade comercial de cabo)
    if (
      /^\d+(?:[.,]\d+)?\s*(?:v|vac|vdc|va|kva|w|kw|a|ma|ah|mah|mp|k|gb|tb|mb|ghz|mhz|khz|hz|awg|mm|cm|pol|polegadas?|["']|db|dbi|rpm|btus?|kg|g|ml|l|litros?|ohms?|cat\d)\b/i.test(
        s
      )
    ) {
      return true;
    }
    return false;
  }

  function startsWithOrderQtyCandidate(str) {
    const s = String(str || "").trim();
    if (!s || isLeadingTechnicalSpec(s)) return false;
    if (/^\d{1,4}(?:\s*(?:x|×|un\.?|und\.?|unid\.?|p[cç]s?\.?)(?=\s|[-–—.):\/]|$)|\s+[a-zA-ZÀ-ÿ])/i.test(s)) {
      return true;
    }
    const wm = s.match(PT_WORD_NUM_RE);
    if (wm && !WORD_NUM_NON_PRODUCT_RE.test(wm[2].trim()) && /[a-zA-ZÀ-ÿ]/.test(wm[2])) {
      return true;
    }
    return false;
  }

  function stripListIndexPrefix(str, { isSequentialList = false } = {}) {
    let s = String(str || "").trim();
    if (!s) return "";

    // 1) Ordinais explícitos: "1°", "2º", "3ª" (ex: "2° 43 detector de fumaça" -> "43 detector de fumaça")
    const ordMatch = s.match(/^\d{1,3}\s*[°ºª]\s*(?:[-–—.):\/]\s*)?(.+)$/);
    if (ordMatch && /[a-zA-ZÀ-ÿ]/.test(ordMatch[1])) {
      s = ordMatch[1].trim();
    }

    // 2) Prefixos explícitos de item: "Item 2 -", "Item 1:", "N° 2", "Nº 3 -", "#3"
    const itemMatch = s.match(/^(?:itens|item|n[°ºª.]?|#)\s*\d{1,3}\s*(?:[-–—.):\/]\s*|\s+)(.+)$/i);
    if (itemMatch && /[a-zA-ZÀ-ÿ]/.test(itemMatch[1])) {
      s = itemMatch[1].trim();
    }

    // 3) Numeração com separador seguida de outra quantidade (dígito ou extenso):
    //    "1. 10 curva 3/4", "2) 20 adaptador", "1 - duas baterias"
    const sepDoubleMatch = s.match(/^\d{1,3}\s*(?:\.|[)]|[-–—])\s*(.+)$/);
    if (sepDoubleMatch) {
      const rest = sepDoubleMatch[1].trim();
      if (startsWithOrderQtyCandidate(rest)) {
        s = rest;
      } else if (isSequentialList && /[a-zA-ZÀ-ÿ]/.test(rest)) {
        // 4) Bloco em sequência 1., 2., 3. — remove índice sem virar 2x/3x
        s = rest;
      }
    }

    return s.trim();
  }

  function detectSequentialOrderLines(cleanLines) {
    const indices = [];
    for (let i = 0; i < cleanLines.length; i++) {
      const m = cleanLines[i].match(/^(\d{1,3})\s*(?:\.|[)]|[-–—])\s*(.+)$/);
      if (m && /[a-zA-ZÀ-ÿ]/.test(m[2])) {
        indices.push(parseInt(m[1], 10));
      }
    }
    if (indices.length < 2) return false;
    // Verifica se começa em 1 e segue em sequência estritamente crescente de passo 1 (ex.: 1, 2, 3...)
    if (indices[0] !== 1) return false;
    let consecutive = 1;
    for (let i = 1; i < indices.length; i++) {
      if (indices[i] === indices[i - 1] + 1) {
        consecutive++;
      } else {
        return false;
      }
    }
    return consecutive >= 2;
  }

  function extractOrderQtyAndDesc(rawLine, { isSequentialList = false } = {}) {
    // Remove eventual prefixo de cópia do WhatsApp: "[07:17, 09/12/2026] Nome:" ou horário solto "07:17"
    let line = String(rawLine || "")
      .replace(/^\[?\d{1,2}:\d{2}(?:,\s*\d{1,2}\/\d{1,2}\/\d{2,4})?\]?\s*[^:\n]{1,40}:\s*/i, "")
      .replace(/\s+\d{1,2}:\d{2}$/, "")
      .trim();

    if (!line || /^\d{1,2}:\d{2}$/.test(line)) {
      return { qty: 1, desc: "", foundQty: false };
    }

    // Remove marcadores de lista no início (-, *, •, ▪, ►, emojis de seta/check e eventual °/º solto de item antigo)
    let clean = line.replace(/^[\-\*•▪►➤✅☑️🔹🔸➡️👉°ºª]+\s*/u, "").trim();
    if (!clean) return { qty: 1, desc: "", foundQty: false };

    // Remove numeração / índice de lista antes de extrair a quantidade real
    clean = stripListIndexPrefix(clean, { isSequentialList });
    if (!clean) return { qty: 1, desc: "", foundQty: false };

    let qty = 1;
    let desc = clean;
    let foundQty = false;

    // --- A) QUANTIDADE NO INÍCIO DA LINHA ---
    if (!isLeadingTechnicalSpec(clean)) {
      // A1) Frase de unidade preservada: "300 metros de cabo", "2 caixas de cabo", "5 rolos de arame"
      const mUnitPhrase = clean.match(
        /^(\d{1,4})\s+((?:metros?|mts?\.?|caixas?|cxs?\.?|rolos?|pacotes?|pcts?\.?|kits?|pares?|barras?|tubos?|bobinas?|latas?|baldes?|gal[oõ]es?)\s+(?:de\s+|da\s+|do\s+|dos\s+|das\s+)?[a-zA-ZÀ-ÿ].+)$/i
      );
      if (mUnitPhrase) {
        const n = parseInt(mUnitPhrase[1], 10);
        const rest = mUnitPhrase[2].trim();
        if (n > 0 && n <= 9999 && /[a-zA-ZÀ-ÿ]/.test(rest)) {
          qty = n;
          desc = rest;
          foundQty = true;
        }
      }

      // A2) Quantidade com sufixo/separador: "43x", "43 un", "43 pçs", "40.Hastes", "03 - Caixas", "8) Placas"
      // Exige espaço ou separador após x/un/pc para nunca cortar modelos como "1 xnb 600va", "2 xas 4010", "1 unifi u6"
      if (!foundQty) {
        const mSuffixed = clean.match(
          /^(\d{1,4})\s*(?:(?:[x×]|un\.?|und\.?|unid\.?|unidades?|p[cç]s?\.?|pe[cç]as?)(?=\s|[-–—.):\/])|\.|[-–—)])\s*(.+)$/i
        );
        if (mSuffixed) {
          const n = parseInt(mSuffixed[1], 10);
          const rest = (mSuffixed[2] || "").replace(/^[-–—.):\/\s]+/, "").trim();
          if (n > 0 && n <= 9999 && /[a-zA-ZÀ-ÿ]/.test(rest)) {
            qty = n;
            desc = rest;
            foundQty = true;
          }
        }
      }

      // A3) Número + espaço: "1 central cie 1060", "43 detector de fumaça", "2 arame de cerca 0,70"
      if (!foundQty) {
        const mNumSpace = clean.match(/^(\d{1,4})\s+(.+)$/);
        if (mNumSpace) {
          const n = parseInt(mNumSpace[1], 10);
          const rest = (mNumSpace[2] || "").replace(/^[-–—.):\/\s]+/, "").trim();
          if (n > 0 && n <= 9999 && /[a-zA-ZÀ-ÿ]/.test(rest)) {
            qty = n;
            desc = rest;
            foundQty = true;
          }
        }
      }
    }

    // A4) Quantidade por extenso no início: "uma haste de canto", "dois haste de passagem", "duas fio de aco"
    if (!foundQty) {
      const mWord = clean.match(PT_WORD_NUM_RE);
      if (mWord) {
        const wordKey = mWord[1].toLowerCase();
        const restRaw = (mWord[2] || "").trim();
        if (
          PT_WORD_NUMBERS[wordKey] &&
          restRaw &&
          /[a-zA-ZÀ-ÿ]/.test(restRaw) &&
          !WORD_NUM_NON_PRODUCT_RE.test(restRaw)
        ) {
          qty = PT_WORD_NUMBERS[wordKey];
          // Remove eventual "unidade(s) de" / "un" solto logo após o número por extenso
          const restClean = restRaw
            .replace(/^(?:unidades?|un\.?|und\.?|p[cç]s?\.?|pe[cç]as?)\s+(?:de\s+|da\s+|do\s+)?/i, "")
            .trim();
          desc = restClean || restRaw;
          foundQty = true;
        }
      }
    }

    // --- B) QUANTIDADE NO FINAL DA LINHA (SOMENTE SE NÃO ACHOU NO INÍCIO) ---
    if (!foundQty) {
      // B1) "qtd 43", "qtde: 43 un", "(qtd 43)"
      const mEndQtd = clean.match(
        /^(.+?)\s*(?:[-–—,|/]\s*)?\(?\b(?:qtde?|qtd|quant(?:idade)?)\b\.?\s*[:=]?\s*(\d{1,4})\s*(?:[x×]|un\.?|und\.?|unid\.?|p[cç]s?\.?|pe[cç]as?|cx\.?|rolos?|mts?\.?)?\s*\)?$/i
      );
      if (mEndQtd) {
        const left = mEndQtd[1].replace(/[-–—,|/\s]+$/, "").trim();
        const n = parseInt(mEndQtd[2], 10);
        if (n > 0 && n <= 9999 && /[a-zA-ZÀ-ÿ]/.test(left)) {
          qty = n;
          desc = left;
          foundQty = true;
        }
      }

      // B2) "(43)", "(43 un)", "(3x)", "(x3)"
      if (!foundQty) {
        const mEndParen = clean.match(
          /^(.+?)\s*\(\s*(?:[x×]\s*(\d{1,4})|(\d{1,4})\s*(?:[x×]|un\.?|und\.?|unid\.?|p[cç]s?\.?|pe[cç]as?|cx\.?|rolos?|mts?\.?)?)\s*\)$/i
        );
        if (mEndParen) {
          const left = mEndParen[1].replace(/[-–—,|/\s]+$/, "").trim();
          const n = parseInt(mEndParen[2] || mEndParen[3], 10);
          if (n > 0 && n <= 9999 && /[a-zA-ZÀ-ÿ]/.test(left)) {
            qty = n;
            desc = left;
            foundQty = true;
          }
        }
      }

      // B3) "x43" / "43x" (bloqueando se o texto à esquerda terminar em dígito, ex.: "4x4", "2x1,5")
      if (!foundQty) {
        const mEndX =
          clean.match(/^(.+?)\s+[x×]\s*(\d{1,4})\s*(?:un\.?|und\.?|p[cç]s?\.?)?$/i) ||
          clean.match(/^(.+?)\s+(\d{1,4})\s*[x×]$/i);
        if (mEndX) {
          const left = mEndX[1].replace(/[-–—,|/\s]+$/, "").trim();
          const n = parseInt(mEndX[2], 10);
          if (n > 0 && n <= 9999 && /[a-zA-ZÀ-ÿ]/.test(left) && !/\d$/.test(left)) {
            qty = n;
            desc = left;
            foundQty = true;
          }
        }
      }

      // B4) "- 43 un", "43 un", "- 20 pçs", "- 2un", "- 3 cx"
      if (!foundQty) {
        const mEndUnit = clean.match(
          /^(.+?)\s*(?:[-–—,|]\s*|\s+)(\d{1,4})\s*(?:un\.?|und\.?|unid\.?|unidades?|p[cç]s?\.?|pe[cç]as?|cx\.?|caixas?|rolos?|pcts?\.?|pacotes?|kits?|pares?)$/i
        );
        if (mEndUnit) {
          const left = mEndUnit[1].replace(/[-–—,|/\s]+$/, "").trim();
          const n = parseInt(mEndUnit[2], 10);
          if (n > 0 && n <= 9999 && /[a-zA-ZÀ-ÿ]/.test(left) && !/[.,]$/.test(left)) {
            qty = n;
            desc = left;
            foundQty = true;
          }
        }
      }

      // B5) " - 43" (exige espaço antes e depois do traço e bloqueia siglas de modelos como CIE, VHD, VIPC, SS, XNB, ELC, EPE...)
      if (!foundQty) {
        const mEndDash = clean.match(/^(.+?)\s+[-–—]\s+(\d{1,4})$/);
        if (mEndDash) {
          const left = mEndDash[1].trim();
          const n = parseInt(mEndDash[2], 10);
          if (
            n > 0 &&
            n <= 9999 &&
            /[a-zA-ZÀ-ÿ]/.test(left) &&
            !/[.,]$/.test(left) &&
            !ORDER_MODEL_PREFIX_RE.test(left)
          ) {
            qty = n;
            desc = left;
            foundQty = true;
          }
        }
      }
    }

    desc = String(desc || "").replace(/\s+/g, " ").trim();
    return { qty, desc, foundQty };
  }

  function cleanExtractedOrderItem(rawDesc, fallbackQty = 1) {
    const safeFallbackQty = Math.max(1, parseInt(fallbackQty, 10) || 1);
    const original = String(rawDesc || "").replace(/\s+/g, " ").trim();
    if (!original) {
      return { qty: safeFallbackQty, desc: "" };
    }
    const extracted = extractOrderQtyAndDesc(original, { isSequentialList: false });
    const finalDesc = extracted.desc || original;
    let finalQty = safeFallbackQty;
    if (extracted.foundQty) {
      finalQty = extracted.qty > 1 || safeFallbackQty <= 1 ? extracted.qty : safeFallbackQty;
    }
    return {
      qty: Math.max(1, parseInt(finalQty, 10) || 1),
      desc: finalDesc
    };
  }

  function parseClientOrderList(rawText) {
    const ignoreRe =
      /^(bom dia|boa tarde|boa noite|ol[aá]\b|oi\b|e\s*a[ií]\b|fala\b|tudo bem|tudo certo|quando puder|tira um or[cç]amento|faz um or[cç]amento|faz uma cota[cç][aã]o|pode cotar|segue\b|por favor|obrigad[oa]|valeu|tmj|aguardo|no aguardo|preciso de um or[cç]amento|preciso dessa lista|me passa o valor|me passa os valores)/i;
    const rawLines = String(rawText || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const preCleaned = [];
    rawLines.forEach((rawLine) => {
      const line = rawLine
        .replace(/^\[?\d{1,2}:\d{2}(?:,\s*\d{1,2}\/\d{1,2}\/\d{2,4})?\]?\s*[^:\n]{1,40}:\s*/i, "")
        .replace(/\s+\d{1,2}:\d{2}$/, "")
        .trim();
      if (!line || /^\d{1,2}:\d{2}$/.test(line)) return;
      const clean = line.replace(/^[\-\*•▪►➤✅☑️🔹🔸➡️👉]+\s*/u, "").trim();
      if (!clean || clean.length < 3 || ignoreRe.test(clean)) return;
      preCleaned.push(clean);
    });

    const isSequentialList = detectSequentialOrderLines(preCleaned);
    const parsed = [];

    preCleaned.forEach((cleanLine, idx) => {
      const { qty, desc } = extractOrderQtyAndDesc(cleanLine, { isSequentialList });
      if (desc && desc.length >= 2 && /[a-zA-ZÀ-ÿ]/.test(desc) && !ignoreRe.test(desc)) {
        parsed.push({
          id: "cl_" + Date.now() + "_" + idx + "_" + Math.random().toString(36).slice(2, 5),
          qty,
          desc,
          done: false
        });
      }
    });

    return parsed;
  }

  // Reconhece e reconstrói uma cotação já gerada pela extensão (texto colado ou lido do WhatsApp)
  // Ex.:
  //   1. CERCA ELETRICA S/BATERIA ELC 6012 NET (Cód: 4550014)
  //      1x R$ 334,65 = R$ 334,65
  function parseFormattedQuoteText(rawText) {
    const normalized = String(rawText || "")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/\u00A0/g, " ");
    const lines = normalized
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length < 2) return null;

    const stripWaFormatting = (s) =>
      String(s || "")
        .replace(/^[*_~`]+|[*_~`]+$/g, "")
        .trim();

    const items = [];
    let discountPct = 0;
    let shipping = 0;
    let installments = 1;
    let paymentNote = "";

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Metadados do rodapé da cotação
      const discM = line.match(/Desconto\s*\(\s*([\d.,]+)\s*%\s*\)\s*:/i);
      if (discM) {
        discountPct = clampDiscountPct(discM[1], 90);
        continue;
      }
      const shipM = line.match(/^Frete\s*:\s*\*?R\$\s*([\d.]+,\d{2})\*?/i);
      if (shipM) {
        shipping = parsePriceBRL(shipM[1]);
        continue;
      }
      const instM = line.match(/Ou\s+em\s+\*?(\d{1,2})x\s+de\s+R\$/i);
      if (instM) {
        installments = Math.max(1, parseInt(instM[1], 10) || 1);
        continue;
      }
      const payM = line.match(/Condi[çc][ãa]o\s*:\*?\s*(.+)$/i);
      if (payM) {
        paymentNote = stripWaFormatting(payM[1]);
        continue;
      }

      // Linha de item numerado + linha seguinte com QTDx R$ PREÇO = R$ TOTAL (ou Qtd: N (valor a confirmar))
      if (i + 1 >= lines.length) continue;
      const nextLine = lines[i + 1];

      const priceM = nextLine.match(
        /^(\d{1,5})\s*[x×]\s*R\$\s*([\d.]+,\d{2})\s*=\s*\*?R\$\s*([\d.]+,\d{2})\*?(?:\s+\d{1,2}:\d{2})?$/i
      );
      const tbdM = !priceM
        ? nextLine.match(/^Qtd\s*:\s*\*?(\d{1,5})\*?\s*\(valor\s+a\s+confirmar\)(?:\s+\d{1,2}:\d{2})?$/i)
        : null;

      if (!priceM && !tbdM) continue;

      const cleanHeader = line
        .replace(/^\*?\s*(\d{1,3})\.\s*/, (m) => m)
        .trim();
      const headM = cleanHeader.match(/^\*?\s*(\d{1,3})\.\s*(.+)$/);
      if (!headM) continue;

      let body = headM[2].trim();
      let sku = "";
      const skuM = body.match(/\s*_?\(\s*C[óo]d\s*:\s*([^)]+?)\s*\)_?\s*\*?$/i);
      if (skuM) {
        sku = stripWaFormatting(skuM[1]);
        body = body.slice(0, skuM.index).trim();
      }
      const name = stripWaFormatting(body);
      if (!name || name.length < 2) continue;

      const qty = Math.max(1, parseInt(priceM ? priceM[1] : tbdM[1], 10) || 1);
      const price = priceM ? parsePriceBRL(priceM[2]) : 0;

      items.push({
        id: "item_" + Date.now() + "_" + items.length + "_" + Math.random().toString(36).slice(2, 5),
        name,
        sku,
        price,
        qty,
        imageUrl: "",
        url: "",
        stock: ""
      });
      i += 1; // já consumiu a linha de preço/quantidade
    }

    if (items.length === 0) return null;
    return { items, discountPct, shipping, installments, paymentNote };
  }

  function detectCrossSellOpportunities({ items = [], transcript = "" } = {}) {
    const haystack = [
      ...items.map((i) => `${i.name || ""} ${i.sku || ""}`),
      transcript || ""
    ]
      .join(" ")
      .toLowerCase();

    if (!haystack.trim()) return [];

    const matched = [];
    for (const rule of CROSS_SELL_RULES) {
      const hit = rule.keywords.some((kw) => haystack.includes(kw.toLowerCase()));
      if (hit) matched.push(rule);
    }
    return matched.slice(0, 3);
  }

  function formatQuoteMessage({
    items = [],
    contactName = "",
    contactAliases = null,
    clientCompany = "",
    clientCode = "",
    requesterName = "",
    discountPct = 0,
    shipping = 0,
    installments = 1,
    paymentNote = "",
    validityNote = "",
    includeCrossSell = false,
    settings = DEFAULT_SETTINGS
  }) {
    const firstName = String(requesterName || "").trim() || extractEmployeeName(contactName, contactAliases);
    const comp = String(clientCompany || "").trim();
    const cod = String(clientCode || "").replace(/\D/g, "");
    const greeting = firstName ? `Olá, *${firstName}*! Segue sua cotação:` : "Olá! Segue sua cotação:";
    const safeDiscountPct = clampDiscountPct(discountPct, 100);
    const safeShipping = Math.max(0, Number(shipping) || 0);
    const subtotal = items.reduce(
      (acc, item) => acc + Math.max(0, Number(item.price) || 0) * Math.max(1, Number(item.qty) || 1),
      0
    );
    const discountValue = subtotal * (safeDiscountPct / 100);
    const total = Math.max(0, subtotal - discountValue + safeShipping);

    const lines = [greeting];
    if (comp) {
      lines.push(`🏢 *Empresa:* ${comp}${cod ? ` (#${cod})` : ""}`);
      if (firstName) lines.push(`👤 *Solicitante:* ${firstName}`);
    }
    lines.push("");

    items.forEach((item, idx) => {
      const qty = Math.max(1, Number(item.qty) || 1);
      const unit = Math.max(0, Number(item.price) || 0);
      const lineTotal = qty * unit;
      const skuPart = item.sku ? ` _(Cód: ${item.sku})_` : "";
      lines.push(`*${idx + 1}. ${item.name}*${skuPart}`);
      if (unit > 0) {
        lines.push(`   ${qty}x ${formatBRL(unit)} = *${formatBRL(lineTotal)}*`);
      } else {
        lines.push(`   Qtd: *${qty}* (valor a confirmar)`);
      }
    });

    lines.push("");
    if (discountValue > 0) {
      lines.push(`Subtotal: ${formatBRL(subtotal)}`);
      lines.push(`Desconto (${safeDiscountPct}%): -${formatBRL(discountValue)}`);
    }
    if (safeShipping > 0) {
      lines.push(`Frete: ${formatBRL(safeShipping)}`);
    }
    if (total > 0) {
      lines.push(`💰 *Total: ${formatBRL(total)}*`);
      const inst = Math.max(1, parseInt(installments, 10) || 1);
      if (inst > 1) {
        lines.push(`💳 Ou em *${inst}x de ${formatBRL(total / inst)}*`);
      }
    }

    const pay = (paymentNote || settings.defaultPayment || "").trim();
    const val = (validityNote || settings.defaultValidity || "").trim();

    if (pay) {
      lines.push("");
      lines.push(`📌 *Condição:* ${pay}`);
    }
    if (val) {
      lines.push(`⏳ _${val}_`);
    }

    if (includeCrossSell) {
      const opps = detectCrossSellOpportunities({ items });
      if (opps.length > 0) {
        const topItems = opps[0].suggestions.slice(0, 4).join(", ");
        lines.push("");
        lines.push(
          `💡 *Dica p/ fechar o kit:* se precisar, consigo já incluir *${topItems}* no mesmo pedido!`
        );
      }
    }

    const seller = (settings.sellerName || "").trim();
    const company = (settings.companyName || "").trim();
    lines.push("");
    lines.push("Posso já reservar no estoque para você?");
    if (seller || company) {
      lines.push(`— *${seller || "Consultor"}*${company ? ` | ${company}` : ""}`);
    }

    return lines.join("\n");
  }

  // Gera imagem PNG limpa da cotação via Canvas nativo (para dar Ctrl+V direto no WhatsApp!)
  function renderQuoteCardCanvas({
    items = [],
    contactName = "",
    contactAliases = null,
    clientCompany = "",
    clientCode = "",
    requesterName = "",
    discountPct = 0,
    shipping = 0,
    installments = 1,
    paymentNote = "",
    validityNote = "",
    settings = DEFAULT_SETTINGS
  }) {
    const comp = String(clientCompany || "").trim();
    const cod = String(clientCode || "").replace(/\D/g, "");
    const personName = String(requesterName || "").trim() || extractEmployeeName(contactName, contactAliases);
    const width = 820;
    const rowH = 56;
    const headerH = comp ? 134 : 115;
    const footerH = 190;
    const height = Math.max(380, headerH + 46 + items.length * rowH + footerH);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    // Fundo
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, width, height);

    // Cabeçalho verde degradê
    const grad = ctx.createLinearGradient(0, 0, width, headerH);
    grad.addColorStop(0, "#00a884");
    grad.addColorStop(1, "#047857");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, headerH);

    const company = (settings.companyName || "").trim();
    const seller = (settings.sellerName || "").trim();
    const todayStr = new Date().toLocaleDateString("pt-BR");

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px Segoe UI, Arial, sans-serif";
    ctx.fillText(company ? `COTAÇÃO COMERCIAL — ${company.toUpperCase()}` : "COTAÇÃO COMERCIAL", 32, 46);

    if (comp) {
      const compShort = comp.length > 62 ? comp.slice(0, 62) + "…" : comp;
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px Segoe UI, Arial, sans-serif";
      ctx.fillText(`Empresa: ${compShort}${cod ? `  (#${cod})` : ""}`, 32, 78);

      ctx.fillStyle = "#d1fae5";
      ctx.font = "15px Segoe UI, Arial, sans-serif";
      const subLine = personName
        ? `Solicitante: ${personName}   •   Data: ${todayStr}`
        : `Data: ${todayStr}`;
      ctx.fillText(subLine, 32, 106);
    } else {
      ctx.fillStyle = "#d1fae5";
      ctx.font = "16px Segoe UI, Arial, sans-serif";
      const clientLabel = String(requesterName || "").trim() ? `Solicitante: ${personName}` : personName ? `Cliente: ${personName}` : "Proposta B2B";
      ctx.fillText(`${clientLabel}   •   Data: ${todayStr}`, 32, 82);
    }

    // Cabeçalho da tabela
    let y = headerH + 30;
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 13px Segoe UI, Arial, sans-serif";
    ctx.fillText("ITEM / DESCRIÇÃO", 32, y);
    ctx.fillText("QTD", 520, y);
    ctx.fillText("UNIT.", 590, y);
    ctx.fillText("SUBTOTAL", 700, y);

    y += 12;
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(32, y);
    ctx.lineTo(width - 32, y);
    ctx.stroke();

    // Linhas dos itens
    items.forEach((item, idx) => {
      y += 14;
      if (idx % 2 === 1) {
        ctx.fillStyle = "rgba(255,255,255,0.03)";
        ctx.fillRect(24, y - 10, width - 48, rowH - 4);
      }

      const qty = Number(item.qty) || 1;
      const unit = Number(item.price) || 0;
      const lineTotal = qty * unit;

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 15px Segoe UI, Arial, sans-serif";
      const title = `${idx + 1}. ${String(item.name || "").slice(0, 52)}${String(item.name || "").length > 52 ? "…" : ""
        }`;
      ctx.fillText(title, 32, y + 12);

      if (item.sku) {
        ctx.fillStyle = "#34d399";
        ctx.font = "12px Segoe UI, Arial, sans-serif";
        ctx.fillText(`Cód: ${item.sku}`, 48, y + 32);
      }

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "15px Segoe UI, Arial, sans-serif";
      ctx.fillText(`${qty}x`, 520, y + 18);
      ctx.fillText(unit > 0 ? formatBRL(unit) : "—", 590, y + 18);

      ctx.fillStyle = "#34d399";
      ctx.font = "bold 15px Segoe UI, Arial, sans-serif";
      ctx.fillText(unit > 0 ? formatBRL(lineTotal) : "A confirmar", 700, y + 18);

      y += rowH - 14;
    });

    // Totais
    const safeDiscountPct = clampDiscountPct(discountPct, 100);
    const safeShipping = Math.max(0, Number(shipping) || 0);
    const subtotal = items.reduce(
      (acc, i) => acc + Math.max(0, Number(i.price) || 0) * Math.max(1, Number(i.qty) || 1),
      0
    );
    const discountVal = subtotal * (safeDiscountPct / 100);
    const total = Math.max(0, subtotal - discountVal + safeShipping);

    y += 18;
    ctx.strokeStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(32, y);
    ctx.lineTo(width - 32, y);
    ctx.stroke();

    // Caixa de total
    y += 20;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(32, y, width - 64, 78);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px Segoe UI, Arial, sans-serif";
    const metaLines = [];
    if (discountVal > 0) metaLines.push(`Desconto (${safeDiscountPct}%): -${formatBRL(discountVal)}`);
    if (safeShipping > 0) metaLines.push(`Frete: ${formatBRL(safeShipping)}`);
    const inst = Math.max(1, parseInt(installments, 10) || 1);
    if (inst > 1 && total > 0) metaLines.push(`Parcelado: ${inst}x de ${formatBRL(total / inst)}`);
    if (metaLines.length === 0) metaLines.push("Condições especiais B2B");
    ctx.fillText(metaLines.join("   •   "), 48, y + 32);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "13px Segoe UI, Arial, sans-serif";
    ctx.fillText(
      String(paymentNote || settings.defaultPayment || "").slice(0, 62),
      48,
      y + 58
    );

    ctx.textAlign = "right";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 13px Segoe UI, Arial, sans-serif";
    ctx.fillText("TOTAL DA COTAÇÃO", width - 48, y + 26);

    ctx.fillStyle = "#34d399";
    ctx.font = "bold 30px Segoe UI, Arial, sans-serif";
    ctx.fillText(total > 0 ? formatBRL(total) : "A confirmar", width - 48, y + 60);
    ctx.textAlign = "left";

    // Rodapé
    y += 104;
    ctx.fillStyle = "#94a3b8";
    ctx.font = "13px Segoe UI, Arial, sans-serif";
    ctx.fillText(
      String(validityNote || settings.defaultValidity || "").slice(0, 95),
      32,
      y
    );

    if (seller || company) {
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 14px Segoe UI, Arial, sans-serif";
      ctx.fillText(`Atendimento: ${seller || "Consultor"} | ${company}`, 32, y + 26);
    }

    return canvas;
  }

  function buildPrintableQuoteHtml({
    items = [],
    contactName = "",
    contactAliases = null,
    clientCompany = "",
    clientCode = "",
    requesterName = "",
    discountPct = 0,
    shipping = 0,
    installments = 1,
    paymentNote = "",
    validityNote = "",
    settings = DEFAULT_SETTINGS
  }) {
    const comp = String(clientCompany || "").trim();
    const cod = String(clientCode || "").replace(/\D/g, "");
    const personName = String(requesterName || "").trim() || extractEmployeeName(contactName, contactAliases);
    const safeDiscountPct = clampDiscountPct(discountPct, 100);
    const safeShipping = Math.max(0, Number(shipping) || 0);
    const subtotal = items.reduce(
      (acc, i) => acc + Math.max(0, Number(i.price) || 0) * Math.max(1, Number(i.qty) || 1),
      0
    );
    const discountVal = subtotal * (safeDiscountPct / 100);
    const total = Math.max(0, subtotal - discountVal + safeShipping);
    const inst = Math.max(1, parseInt(installments, 10) || 1);
    const esc = (s) =>
      String(s || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const rowsHtml = items
      .map((item, idx) => {
        const qty = Number(item.qty) || 1;
        const unit = Number(item.price) || 0;
        const imgTag = item.imageUrl
          ? `<img src="${esc(item.imageUrl)}" alt="" style="width:42px;height:42px;object-fit:contain;border-radius:6px;border:1px solid #e2e8f0;background:#fff;" />`
          : "";
        return `
          <tr>
            <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;gap:10px;">
              ${imgTag}
              <div>
                <div style="font-weight:600;color:#0f172a;">${idx + 1}. ${esc(item.name)}</div>
                ${item.sku ? `<div style="font-size:12px;color:#059669;">Cód: ${esc(item.sku)}</div>` : ""}
              </div>
            </td>
            <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:center;">${qty}</td>
            <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;">${unit > 0 ? formatBRL(unit) : "—"}</td>
            <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">${unit > 0 ? formatBRL(qty * unit) : "A confirmar"}</td>
          </tr>
        `;
      })
      .join("");

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<title>Cotação${settings.companyName ? " " + esc(settings.companyName) : ""}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 28px; background: #f8fafc; color: #0f172a; }
  .sheet { max-width: 780px; margin: 0 auto; background: #fff; border-radius: 14px; overflow: hidden; box-shadow: 0 10px 30px rgba(15,23,42,0.1); }
  .top { background: linear-gradient(135deg, #00a884, #047857); color: #fff; padding: 24px 28px; display: flex; justify-content: space-between; align-items: center; }
  .top h1 { margin: 0; font-size: 22px; }
  .top p { margin: 4px 0 0; opacity: 0.9; font-size: 13px; }
  .content { padding: 24px 28px; }
  table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
  th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #64748b; padding: 8px; border-bottom: 2px solid #e2e8f0; }
  .summary { margin-top: 20px; background: #f1f5f9; border-radius: 10px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; }
  .total { font-size: 26px; font-weight: 800; color: #059669; }
  .footer { margin-top: 18px; font-size: 12.5px; color: #475569; line-height: 1.6; }
  .bar { max-width: 780px; margin: 0 auto 14px; display: flex; justify-content: flex-end; gap: 10px; }
  .btn { background: #00a884; color: #fff; border: none; border-radius: 8px; padding: 10px 16px; font-weight: 700; cursor: pointer; }
  @media print { body { background: #fff; padding: 0; } .bar { display: none; } .sheet { box-shadow: none; } }
</style>
</head>
<body>
  <div class="bar">
    <button class="btn" onclick="window.print()">🖨️ Salvar em PDF / Imprimir</button>
  </div>
  <div class="sheet">
    <div class="top">
      <div>
        <h1>COTAÇÃO COMERCIAL${settings.companyName ? " — " + esc(settings.companyName) : ""}</h1>
        ${
          comp
            ? `<p style="font-weight:700;opacity:1;font-size:14px;">Empresa: ${esc(comp)}${cod ? ` (#${esc(cod)})` : ""}</p>
               ${personName ? `<p>Solicitante: ${esc(personName)}</p>` : ""}`
            : `<p>${personName ? `Cliente: ${esc(personName)}` : "Proposta Comercial B2B"}</p>`
        }
      </div>
      <div style="text-align:right;font-size:13px;">
        <div><strong>Data:</strong> ${new Date().toLocaleDateString("pt-BR")}</div>
        ${settings.sellerName ? `<div><strong>Consultor:</strong> ${esc(settings.sellerName)}</div>` : ""}
      </div>
    </div>
    <div class="content">
      <table>
        <thead>
          <tr>
            <th>Produto</th>
            <th style="text-align:center;">Qtd</th>
            <th style="text-align:right;">Unitário</th>
            <th style="text-align:right;">Subtotal</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="summary">
        <div style="font-size:13px;color:#334155;">
          ${discountVal > 0 ? `<div>Desconto (${safeDiscountPct}%): <strong>-${formatBRL(discountVal)}</strong></div>` : ""}
          ${safeShipping > 0 ? `<div>Frete: <strong>${formatBRL(safeShipping)}</strong></div>` : ""}
          ${inst > 1 && total > 0 ? `<div>Parcelamento: <strong>${inst}x de ${formatBRL(total / inst)}</strong></div>` : ""}
          <div><strong>Pagamento:</strong> ${esc(paymentNote || settings.defaultPayment)}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:11px;color:#64748b;font-weight:700;">TOTAL</div>
          <div class="total">${total > 0 ? formatBRL(total) : "A confirmar"}</div>
        </div>
      </div>
      <div class="footer">
        <div>⏳ ${esc(validityNote || settings.defaultValidity)}</div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  function normalizeBRPhone(raw) {
    if (!raw) return "";
    let digits = String(raw).replace(/\D/g, "");
    if (!digits) return "";
    // Remove zero à esquerda do DDD (ex: 011999998888)
    if (digits.startsWith("0") && (digits.length === 11 || digits.length === 12)) {
      digits = digits.slice(1);
    }
    // Se tiver 10 ou 11 dígitos (DDD + número brasileiro), prefixa DDI 55
    if (digits.length === 10 || digits.length === 11) {
      digits = "55" + digits;
    }
    return digits;
  }

  function formatPhoneDisplay(raw) {
    const d = normalizeBRPhone(raw);
    if (!d) return "";
    if (d.startsWith("55") && d.length === 13) {
      return `+55 (${d.slice(2, 4)}) ${d.slice(4, 9)}-${d.slice(9)}`;
    }
    if (d.startsWith("55") && d.length === 12) {
      return `+55 (${d.slice(2, 4)}) ${d.slice(4, 8)}-${d.slice(8)}`;
    }
    return "+" + d;
  }

  function isLikelyPhoneString(str) {
    if (!str) return false;
    const trimmed = String(str).trim();
    const digits = trimmed.replace(/\D/g, "");
    return digits.length >= 10 && /^[\d\s+\-().]+$/.test(trimmed);
  }

  function detectAIProviderFromKey(rawKey) {
    const key = String(rawKey || "").trim();
    if (!key) {
      return {
        id: "none",
        label: "Nenhuma chave configurada",
        shortLabel: "Sem chave",
        valid: false
      };
    }
    if (key.startsWith("AIza")) {
      return {
        id: "gemini_studio",
        label: "Google Gemini (AI Studio)",
        shortLabel: "Gemini · AI Studio",
        valid: true
      };
    }
    if (key.startsWith("AQ.")) {
      return {
        id: "vertex_express",
        label: "Google Gemini (Chave AQ.)",
        shortLabel: "Gemini (AQ.)",
        valid: true
      };
    }
    if (key.startsWith("gsk_")) {
      return {
        id: "groq",
        label: "Groq (Llama 3.3)",
        shortLabel: "Groq · Llama",
        valid: true
      };
    }
    if (key.startsWith("sk-or-")) {
      return {
        id: "openrouter",
        label: "OpenRouter",
        shortLabel: "OpenRouter",
        valid: true
      };
    }
    if (key.startsWith("sk-ant-")) {
      return {
        id: "anthropic",
        label: "Anthropic (Claude)",
        shortLabel: "Claude · Anthropic",
        valid: true
      };
    }
    if (key.startsWith("sk-")) {
      return {
        id: "openai",
        label: "OpenAI (ChatGPT)",
        shortLabel: "OpenAI · ChatGPT",
        valid: true
      };
    }
    return {
      id: "unknown",
      label: "Formato não reconhecido",
      shortLabel: "Formato desconhecido",
      valid: false
    };
  }

  function buildVCard({ name = "", phone = "", company = "", note = "" }) {
    const cleanPhone = normalizeBRPhone(phone);
    const lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${(name || formatPhoneDisplay(cleanPhone) || "Cliente").replace(/\n/g, " ")}`,
      company ? `ORG:${company.replace(/\n/g, " ")}` : "",
      cleanPhone ? `TEL;TYPE=CELL:+${cleanPhone}` : "",
      note ? `NOTE:${note.replace(/\n/g, " ")}` : "",
      "END:VCARD"
    ].filter(Boolean);
    return lines.join("\r\n");
  }

  // 📧 Abrir e-mail novo já preenchido: no Gmail web (conta das Configurações) ou no programa padrão (mailto).
  // Nunca envia sozinho: a pessoa confere e clica em Enviar.
  let emailPrefCache = { gmailWeb: false, gmailAccount: "" };
  const readEmailPref = (s) => ({ gmailWeb: !!(s && s.emailGmailWeb), gmailAccount: String((s && s.emailGmailAccount) || "").trim() });
  try {
    chrome.storage.local.get(["kgm_settings"], (r) => {
      emailPrefCache = readEmailPref(r && r.kgm_settings);
    });
    chrome.storage.onChanged.addListener((ch, area) => {
      if (area === "local" && ch.kgm_settings) emailPrefCache = readEmailPref(ch.kgm_settings.newValue);
    });
  } catch (_) { }
  function buildGmailComposeUrl({ to = "", subject = "", body = "", account = "" } = {}) {
    const q = ["view=cm", "fs=1"];
    if (to) q.push(`to=${encodeURIComponent(to)}`);
    if (subject) q.push(`su=${encodeURIComponent(subject)}`);
    if (body) q.push(`body=${encodeURIComponent(body)}`);
    if (account) q.push(`authuser=${encodeURIComponent(account)}`);
    return `https://mail.google.com/mail/?${q.join("&")}`;
  }
  function openEmailCompose({ to = "", subject = "", body = "" } = {}) {
    if (emailPrefCache.gmailWeb) {
      // Abre o pop-up "Nova mensagem" do Gmail (com a sua assinatura) e o COP preenche (content-gmail.js).
      // Se a extensão não responder, cai na tela de e-mail novo do Gmail.
      const account = emailPrefCache.gmailAccount;
      const fallback = () => window.open(buildGmailComposeUrl({ to, subject, body, account }), "_blank");
      try {
        chrome.runtime
          .sendMessage({ type: "KGM_GMAIL_COMPOSE", payload: { to, subject, body, account } })
          .then((r) => {
            if (!r || !r.ok) fallback();
          })
          .catch(fallback);
      } catch (_) {
        fallback();
      }
      return "gmail";
    }
    const a = document.createElement("a");
    a.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
    return "mailto";
  }

  window.KGMCopilotoDefaults = {
    openEmailCompose,
    buildGmailComposeUrl,
    DEFAULT_SCRIPTS,
    LEGACY_DEFAULT_SCRIPT_IDS,
    CROSS_SELL_RULES,
    DEFAULT_SETTINGS,
    formatBRL,
    parsePriceBRL,
    clampDiscountPct,
    clampMarkupPct,
    clampItemAdjPct,
    calcPSCFPrice,
    calcAdjustedUnitPrice,
    applyMarkupToItems,
    getLocalDateISO,
    getLocalTimeHHMM,
    parseLocalDateTimeMs,
    isFollowupDueNow,
    addHoursToLocalDateTime,
    isWeekendDate,
    getBusinessDateISO,
    getCalendarDateEnsuringBusinessDayISO,
    getNextBusinessDayLabel,
    formatFollowupDateWithWeekday,
    addHoursToBusinessDateTime,
    normalizeContactAliasKey,
    extractEmployeeName,
    extractFirstName,
    applyTemplateVars,
    getTemplateVarValues,
    TEMPLATE_VARIABLES,
    anonymizeMessageToTemplate,
    normalizeB2BQueryKey,
    cleanB2BOrderTerm,
    parseCustomSynonymsText,
    formatCustomSynonymsText,
    parseB2BWildcardQuery,
    filterAndRankB2BProducts,
    resolveB2BSearchPlan,
    parseClientOrderList,
    cleanExtractedOrderItem,
    parseFormattedQuoteText,
    detectCrossSellOpportunities,
    formatQuoteMessage,
    renderQuoteCardCanvas,
    buildPrintableQuoteHtml,
    normalizeBRPhone,
    formatPhoneDisplay,
    isLikelyPhoneString,
    detectAIProviderFromKey,
    buildVCard
  };
})();
