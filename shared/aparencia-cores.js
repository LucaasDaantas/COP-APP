/* Vendaliado · 🎨 Aparência: opções, regras de cor e o cartão de escolha. O mesmo arquivo serve à extensão e ao aplicativo.
   O CSS continua escrito nas cores do Clássico; aqui ele é recolorido por regra, então tela nova já entra na aparência escolhida.
   Verde, vermelho e amarelo com significado (estoque, PSD, PSCF, PP+0,01, avisos) não mudam. */
(() => {
  const CORES = [['Azul', '#38bdf8'], ['Laranja', '#fb923c'], ['Roxo', '#a78bfa'], ['Rosa', '#f472b6'], ['Turquesa', '#22d3ee'], ['Prata', '#cbd5e1']];
  const OPCOES = [
    ['azul', 'Azul', 'Combina com o logo', '#0c2238', '#0284c7', '#fb923c'],
    ['grafite', 'Grafite', 'Neutro, com pouca cor', '#25282c', '#9aa1a9', '#fb923c'],
    ['cores', 'Azul com cores', 'Cada painel tem a sua cor', '#0c2238', '#34d399', '#a78bfa'],
    ['classico', 'Clássico', 'As cores de antes', '#182229', '#00a884', '#fb923c'],
    ['mescla', 'Mesclada', 'Você escolhe duas cores', '#14181d', '', '']
  ];
  const PRETO = '#0b0d10', TINTA = '#10141a', LARANJA = '#fb923c';
  let op = 'azul', duas = ['#38bdf8', '#fb923c']; // escolha em uso nas contas abaixo

  // Escolha guardada → escolha válida. "opcoes" são as que aquela tela oferece.
  function valida(g, opcoes) {
    const v = g && typeof g === 'object' ? g : {}, d = v.duas;
    return {
      op: opcoes.includes(v.op) ? v.op : 'azul',
      duas: Array.isArray(d) && d.length === 2 && d[0] !== d[1] && d.every((x) => CORES.some((c) => c[1] === x)) ? d : ['#38bdf8', '#fb923c']
    };
  }

  // ---------- Contas de cor ----------
  const rgbDe = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const hexDe = (c) => '#' + c.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
  const paraHls = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m;
    if (!d) return [0, l, 0];
    const h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, l, l > .5 ? d / (2 - M - m) : d / (M + m)];
  };
  const deHls = (h, l, s) => {
    const a = s * Math.min(l, 1 - l);
    const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
    return [f(0), f(8), f(4)];
  };

  // Seletores em que o verde ou o amarelo querem dizer alguma coisa
  const VERDE_FICA = /is-ok|\.ok\b|-ok\b|ok-|okline|\.in\b|kpi-green|psd|ambos|\.down|is-done|is-hit|minus|copied|copy-feedback|ag-liq|item-com|t-est|m-est|q-stock|fresh|is-out|\.credito|is-wa\b|phone-btn|is-more|toast|cloud|kb-st|rule-psd|liquid|sq-saved|today-done/;
  const AMARELO_FICA = /warn|due|low|-pp|\.pp|ppplus|tier-A|\.a\b|bday|\.up|floor|zero|empty|less|unbound|dirty|no-client|disabled|plus|discount|is-disc|early|retry|m-beta|cop-beta|\.b2b-ref|existing/;

  // Uma cor do Clássico → a mesma cor na aparência escolhida
  function troca([r, g, b], alfa, prop, sel) {
    const [h, l, s] = paraHls(r, g, b);
    const cinza = op === 'grafite', M = op === 'mescla' ? paraHls(...rgbDe(duas[0])) : null;
    const texto = prop === 'color', fundoCheio = /^background/.test(prop) && alfa === 1;
    const clara = () => rgbDe(duas[0]).map((x) => Math.round(x * .72 + 255 * .28)); // cor 1 mais clara, para ler no escuro
    const comTinta = M && / cheio$/.test(sel); // fundo e letra na mesma regra: cor 1 com letra escura
    const botao = comTinta ? rgbDe(duas[0]) : M ? deHls(M[0], .34, Math.min(.75, M[2])) : [2, 119, 180];
    const igual = [r, g, b];
    if (/m-splash/.test(sel)) return igual; // a abertura do app já é da marca
    if (prop === '--side' && op === 'cores') return igual; // cada painel com a sua cor
    if (prop === '--side' || prop === '--pa') return cinza ? [100, 112, 124] : M ? rgbDe(duas[0]) : [2, 132, 199];
    if (/kgm-ag-/.test(sel) && !/neg/.test(sel) && (h < 14 || h > 345) && s >= .36) return troca([251, 146, 60], alfa, prop, 'x'); // o vermelho do AGENC é enfeite, não aviso
    const destaque = (L) => {
      if (cinza && (alfa < .6 || /border|shadow|outline/.test(prop)) && !/active|\.on\b|focus|primary/.test(sel)) return deHls(215, .6, .09);
      if (cinza && texto && !/active|\.on\b|link|total|value|price/.test(sel)) return deHls(212, Math.max(.82, L), .14);
      if (M && texto) return L > .8 ? deHls(M[0], .88, M[2] * .8) : clara();
      if (M && /^--/.test(prop) && L > .5) return clara();
      if (M) return deHls(M[0], Math.min(.9, Math.max(.6, L)), M[2] * .85);
      return deHls(200, Math.min(.9, L), .95);
    };

    if (texto && comTinta) return rgbDe(TINTA);
    const neutro = s < .36 || l > .93 || (l < .24 && s < .6 && !(h > 20 && h < 175) && !(h > 330 || h < 20));
    if (neutro) {
      if (l > .93) return igual;
      if (texto && l < .24) return AMARELO_FICA.test(sel) || / verde$/.test(sel) ? igual : [255, 255, 255];
      if (l < .36) return deHls(cinza ? 215 : 212, l * .98 + (cinza ? .012 : .006), cinza ? .07 : M ? .16 : .4);
      const L = texto && l < .72 ? Math.max(.7, l + .07) : l + (l < .6 ? .05 : .01);
      return deHls(212, Math.min(.93, L), cinza ? .08 : M ? .12 : .22);
    }
    if (h >= 66 && h < 186) { // verdes
      if (VERDE_FICA.test(sel) || /psd/.test(prop)) return igual;
      if (l < .24) return texto ? [255, 255, 255] : deHls(212, l + .02, cinza ? .1 : .5);
      if (fundoCheio && l < .42) return botao;
      return destaque(texto ? Math.max(.6, l + .075) : l < .42 ? .394 : l + .075);
    }
    if (h >= 186 && h < 250) { // azuis
      if (l < .24) return deHls(210, l, cinza ? .12 : .6);
      if (fundoCheio && l > .44 && l < .65) return botao;
      return cinza || M ? destaque(l) : igual;
    }
    if (h >= 250 && h < 330) return destaque(l * .86); // roxos
    if (h >= 16 && h < 33 && l > .2) return AMARELO_FICA.test(sel) ? igual : fundoCheio && l < .65 ? botao : destaque(l); // laranjas
    if (h >= 33 && h < 66) return AMARELO_FICA.test(sel) || /pp/.test(prop) || l < .2 ? igual : deHls(27, l, .96); // amarelos
    return igual; // vermelhos
  }

  // ---------- Recolorir o CSS ----------
  const COR = /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b|(rgba?\(\s*)?(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(\s*,\s*([\d.]+))?/gi;
  const declaracoes = (txt, sel) => txt.replace(/(^|;)(\s*)([\w-]+)(\s*:)([^;]*)/g, (m, ini, esp, prop, dp, val) => ini + esp + prop + dp + val.replace(COR, (t, hex, fn, r, g, b, resto, alfa) => {
    if (!hex && !fn && !/^--/.test(prop)) return t; // três números soltos só são cor dentro de variável
    if (!hex) return (fn || '') + troca([+r, +g, +b], alfa === undefined ? 1 : +alfa, prop, sel).join(', ') + (resto || '');
    const x = hex.length === 3 ? [...hex].map((q) => q + q).join('') : hex, a = x.slice(6);
    return hexDe(troca(rgbDe('#' + x), a ? parseInt(a, 16) / 255 : 1, prop, sel)) + a;
  }));
  const AMARELO = /#f59e0b|#fbbf24|#facc15|#fde047|#f0b429/i;
  const regras = (css) => css.replace(/([^{}]+)\{([^{}]*)\}/g, (m, sel, corpo) => {
    const aviso = AMARELO.test(corpo) && /[^-]color\s*:\s*#[01]/.test(' ' + corpo) ? ' warn' : ''; // amarelo com letra escura é aviso
    const cheio = /background(-color)?\s*:\s*#00a884/i.test(corpo) && /(^|[;\s])color\s*:/.test(corpo) ? (VERDE_FICA.test(sel) ? ' verde' : ' cheio') : '';
    return `${sel}{${declaracoes(corpo, sel + aviso + cheio)}}`;
  });

  // CSS original + escolha → CSS recolorido
  function recolore(css, escolha) {
    ({ op, duas } = escolha);
    return regras(css.replace(/\/\*[\s\S]*?\*\//g, ''));
  }

  // Fundo: a cor começa no alto e desce até um preto suave
  function degrade(cor, forca) {
    const tom = (k) => hexDe(rgbDe(cor).map((x, i) => x * k * forca + [12, 16, 21][i] * (1 - k * forca)));
    return `linear-gradient(180deg, ${tom(.42)} 0, ${tom(.25)} 26%, ${tom(.1)} 58%, ${PRETO} 92%)`;
  }
  function fundo(escolha) {
    if (escolha.op === 'grafite') return degrade('#8b939c', .85);
    if (escolha.op === 'mescla') return degrade(escolha.duas[0], { '#22d3ee': .62, '#cbd5e1': .5 }[escolha.duas[0]] || .72);
    return degrade('#0284c7', 1);
  }

  // Cartão "🎨 Aparência" de ⚙️. aoTrocar recebe a escolha nova.
  function cartao({ opcoes, escolha, nota, aoTrocar }) {
    let atual = escolha;
    const el = document.createElement('div'); el.id = 'ap-card'; el.className = 'kgm-card';
    const bolas = (i, nome) => `<div class="ap-duas" role="radiogroup" aria-label="${nome}"><em>${nome}</em>${CORES.map(([n, c]) => `<button type="button" class="ap-cor" role="radio" data-i="${i}" data-c="${c}"><b style="background:${c}"></b>${n}</button>`).join('')}</div>`;
    el.innerHTML = `<button type="button" class="ap-abre" aria-expanded="false" aria-controls="ap-lista">🎨 Aparência<span></span><i aria-hidden="true">›</i></button>
      <div id="ap-lista" hidden><div class="ap-ops" role="radiogroup" aria-label="Aparência">${OPCOES.filter((o) => opcoes.includes(o[0])).map(([id, nome, sub, f, c1, c2]) => `<button type="button" class="ap-op" role="radio" data-op="${id}"><b class="ap-mini" style="background:${f}"><u style="background:${c1}"></u><u style="background:${c2}"></u></b><span>${nome}<small>${sub}</small></span><i aria-hidden="true">✓</i></button>`).join('')}</div>
      <div class="ap-mescla" hidden>${bolas(0, 'Cor 1: botões e destaques')}${bolas(1, 'Cor 2: detalhes')}</div>
      <p>${nota}</p></div>`;
    const abre = el.querySelector('.ap-abre'), lista = el.querySelector('#ap-lista');
    el.mostra = (nova) => {
      atual = nova;
      abre.querySelector('span').textContent = OPCOES.find((o) => o[0] === atual.op)[1];
      el.querySelectorAll('.ap-op').forEach((b) => b.setAttribute('aria-checked', b.dataset.op === atual.op));
      el.querySelectorAll('.ap-cor').forEach((b) => b.setAttribute('aria-checked', atual.duas[+b.dataset.i] === b.dataset.c));
      el.querySelectorAll('[data-op=mescla] u').forEach((u, i) => { u.style.background = atual.duas[i]; });
      el.querySelector('.ap-mescla').hidden = atual.op !== 'mescla';
    };
    abre.onclick = () => { lista.hidden = !lista.hidden; abre.setAttribute('aria-expanded', !lista.hidden); };
    lista.onclick = (e) => {
      const cor = e.target.closest('.ap-cor'), o = e.target.closest('.ap-op');
      if (!cor && !o) return;
      const nova = { ...atual };
      if (o) nova.op = o.dataset.op;
      else { // a cor que já está na outra posição troca de lugar
        const i = +cor.dataset.i, d = [...atual.duas];
        if (d[1 - i] === cor.dataset.c) d[1 - i] = d[i];
        d[i] = cor.dataset.c; nova.duas = d;
      }
      el.mostra(nova); aoTrocar(nova);
    };
    el.mostra(escolha);
    return el;
  }

  window.VDCores = { PRETO, TINTA, LARANJA, valida, recolore, degrade, fundo, cartao };
})();
