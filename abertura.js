/* Abertura do Vendaliado: um movimento só, desenhado em canvas a partir do tempo t (0 a 4 s).
   Pontos de luz azuis (de um lado) e laranja (do outro) correm, se ligam e desenham o contorno do V, que se enche de cor.
   O encontro solta as linhas; elas voltam com o nome para dentro do V; o impacto lança a câmera, que atravessa o V e chega no app.
   São dois relógios: "t" (o que entra) e "z" (o que sai). Sem toque eles andam juntos. No toque, a saída começa na hora enquanto a entrada
   continua de onde estava: por isso não há pulo, em qualquer momento. */
(() => {
function criaAbertura(tela, nome, fundoApp, pe = () => 0) {
  const c = tela.getContext('2d'), AZUL = '#0284c7', LARANJA = '#fb923c', TAU = Math.PI * 2;
  let W = 0, H = 0, K = 1, X = 0, Y = 0, R = 0;
  const lim = (x) => x < 0 ? 0 : x > 1 ? 1 : x, faixa = (t, a, b) => lim((t - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p;
  const sai = (p) => p >= 1 ? 1 : 1 - Math.pow(2, -9 * p), suave = (p) => p * p * (3 - 2 * p);
  const T = { junta: .84, volta: 1.98, bate: 2.6, voa: 2.68, app: 3.42, fim: 4 };

  // brilhos prontos: gradiente desenhado uma vez, depois só esticado
  const brilho = (rgb) => { const g = document.createElement('canvas'); g.width = g.height = 128; const x = g.getContext('2d'), d = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    [[0, .85], [.18, .5], [.42, .19], [.7, .05], [1, 0]].forEach(([p, a]) => d.addColorStop(p, `rgba(${rgb},${a})`)); x.fillStyle = d; x.fillRect(0, 0, 128, 128); return g; };
  const luzA = brilho('2,132,199'), luzL = brilho('251,146,60'), luzB = brilho('190,232,255');
  const luz = (g, x, y, r, a) => { if (a <= .004) return; c.globalAlpha = lim(a); c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };

  function mede() {
    const r = tela.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.5);
    W = r.width; H = r.height; tela.width = Math.round(W * d); tela.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0);
    K = Math.min(1.2, W / 340, H / 520); X = W / 2; Y = H * .41; R = Math.hypot(W, H);
  }
  const quadro = (m, r) => { // quadrado de cantos redondos, em volta do V
    const p = new Path2D(), x = X - m, y = Y - m, l = m * 2; r = Math.min(r, m);
    p.moveTo(X, y); p.arcTo(x + l, y, x + l, y + l, r); p.arcTo(x + l, y + l, x, y + l, r); p.arcTo(x, y + l, x, y, r); p.arcTo(x, y, x + l, y, r); p.closePath(); return p;
  };
  const degrade = (paradas, alfa) => { const g = c.createLinearGradient(0, 0, 0, H); paradas.forEach(([cor, p]) => g.addColorStop(p, cor)); c.globalAlpha = alfa; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1; };

  // ---------- As duas pessoas ----------
  // Medidas do logo (caixa de 64). Contorno: a cápsula do corpo e o círculo da cabeça, como uma linha só de pontos.
  const PE = [32, 55.75], pessoas = [-1, 1].map((lado) => {
    const o = lado < 0 ? [12, 27] : [52, 27], cab = lado < 0 ? [13, 12] : [51, 12], ang = Math.atan2(PE[1] - o[1], PE[0] - o[0]);
    const corpo = [], cabeca = [];
    for (let i = 0; i <= 16; i++) { const a = ang - Math.PI / 2 + Math.PI * i / 16; corpo.push([PE[0] + 6.5 * Math.cos(a), PE[1] + 6.5 * Math.sin(a)]); }
    for (let i = 0; i <= 16; i++) { const a = ang + Math.PI / 2 + Math.PI * i / 16; corpo.push([o[0] + 6.5 * Math.cos(a), o[1] + 6.5 * Math.sin(a)]); }
    corpo.push(corpo[0]);
    for (let i = 0; i <= 32; i++) { const a = Math.PI / 2 + lado * TAU * i / 32; cabeca.push([cab[0] + 8 * Math.cos(a), cab[1] + 8 * Math.sin(a)]); }
    return { lado, o, cab, corpo, cabeca, cor: lado < 0 ? AZUL : LARANJA, rgb: lado < 0 ? '56,178,240' : '251,146,60', claro: lado < 0 ? '220,243,255' : '255,234,212' };
  });
  const ponto = (l, p) => { // ponto a uma fração p do comprimento da linha
    if (!l.som) { l.som = [0]; for (let i = 1; i < l.length; i++) l.som.push(l.som[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); }
    const d = lim(p) * l.som[l.length - 1]; let i = 1; while (i < l.length - 1 && l.som[i] < d) i++;
    const q = (d - l.som[i - 1]) / (l.som[i] - l.som[i - 1] || 1); return [mix(l[i - 1][0], l[i][0], q), mix(l[i - 1][1], l[i][1], q)];
  };
  const traco = (l, a, b) => { c.beginPath(); const n = 40; for (let i = 0; i <= n; i++) { const q = ponto(l, mix(a, b, i / n)); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } };
  const cheio = (g, quica) => { c.strokeStyle = c.fillStyle = g.cor; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(g.o[0], g.o[1]); c.lineTo(PE[0], PE[1]); c.stroke(); c.beginPath(); c.arc(g.cab[0], g.cab[1] - quica, 8, 0, TAU); c.fill(); };

  function simbolo(t, z, esc, px, py) {
    const b = z - T.bate, quica = b > 0 && b < .5 ? Math.exp(-7 * b) * Math.sin(b * 17) * 4 : 0;
    c.save(); c.translate(px, py); c.scale(esc, esc); c.translate(-32, -20);
    pessoas.forEach((g, i) => {
      const des = suave(faixa(t, .26 + i * .05, .86 + i * .05)), enche = suave(faixa(t, .62 + i * .05, 1.16 + i * .05));
      // cor sobe do pé para a cabeça, com uma linha de luz na frente
      if (enche > 0) { const y = mix(64, 2, enche); c.save(); if (enche < 1) { c.beginPath(); c.rect(0, y, 64, 64); c.clip(); } cheio(g, quica); c.restore(); }
      const some = 1 - suave(faixa(t, 1.0, 1.5));
      if (des > 0 && some > 0) {
        c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalCompositeOperation = 'lighter';
        [[2.6, .12], [1.2, .28], [.55, 1]].forEach(([w, a], k) => { c.lineWidth = w; c.strokeStyle = `rgba(${k === 2 ? g.claro : g.rgb},${a * some})`; traco(g.corpo, 0, des); c.stroke(); traco(g.cabeca, 0, des); c.stroke(); });
        c.restore();
        if (des < 1) for (const l of [g.corpo, g.cabeca]) { const q = ponto(l, des); luz(luzB, q[0], q[1], 7, .95); }
      }
    });
    c.restore();
  }

  // ---------- Pontos de luz: correm pelas curvas, se ligam e viram o contorno ----------
  const acaso = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  function pontos(t, esc, px, py) {
    if (t > 1.05) return;
    const N = 15; c.save(); c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
    for (const g of pessoas) {
      const alvo = (i) => { const l = i % 3 === 2 ? g.cabeca : g.corpo, q = ponto(l, (i * .618) % 1); return [px + (q[0] - 32) * esc, py + (q[1] - 20) * esc]; };
      const onde = (i, u) => {
        const p = faixa(u, acaso(i + 40) * .2 - .1, .5 + acaso(i + 9) * .22), e = 1 - Math.pow(1 - p, 2.6), a = alvo(i);
        const x0 = X + g.lado * W * (.36 + .3 * acaso(i)), y0 = H * (.08 + .8 * acaso(i + 70)), xm = X + g.lado * W * .2, ym = mix(y0, a[1], .8) + (acaso(i + 3) - .5) * 80 * K, f = 1 - e;
        return [f * f * x0 + 2 * f * e * xm + e * e * a[0], f * f * y0 + 2 * f * e * ym + e * e * a[1], e];
      };
      const agora = [], vida = lim(t / .16) * (1 - suave(faixa(t, .6, 1)));
      for (let i = 0; i < N; i++) agora.push(onde(i, t));
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const d = Math.hypot(agora[i][0] - agora[j][0], agora[i][1] - agora[j][1]), a = 1 - d / (78 * K); if (a > 0) { c.lineWidth = .8; c.strokeStyle = `rgba(${g.rgb},${a * .5 * vida})`; c.beginPath(); c.moveTo(agora[i][0], agora[i][1]); c.lineTo(agora[j][0], agora[j][1]); c.stroke(); } }
      agora.forEach(([x, y], i) => { // rastro curto e o ponto
        for (let k = 1; k <= 5; k++) { const p = onde(i, t - k * .018), q = onde(i, t - (k - 1) * .018); c.lineWidth = 2 - k * .3; c.strokeStyle = `rgba(${g.rgb},${(.6 - k * .1) * vida})`; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
        luz(g.lado < 0 ? luzA : luzL, x, y, 11 * K, vida * .8); c.fillStyle = `rgba(${g.claro},${vida})`; c.beginPath(); c.arc(x, y, (1.1 + acaso(i + 5) * .8) * K, 0, TAU); c.fill();
      });
    }
    c.restore();
  }

  // ---------- As linhas, com a luz correndo ----------
  function linha(m, r, rgb, claro, alfa, giro, cauda) {
    if (alfa <= .01 || m < 3) return;
    const p = quadro(m, r), total = 8 * m - (8 - TAU) * Math.min(r, m);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    [[11, .035], [5, .08], [1.1, .55]].forEach(([w, a]) => { c.lineWidth = w; c.strokeStyle = `rgba(${rgb},${a * alfa})`; c.stroke(p); });
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { // cometa: pedaços cada vez mais curtos com a mesma ponta
      const q = 1 - i / 9, l = total * cauda * q; c.setLineDash([l, total - l]); c.lineDashOffset = -(giro * total - l);
      c.lineWidth = 1.2 + i * .14; c.strokeStyle = `rgba(${i > 5 ? claro : rgb},${.17 * alfa})`; c.stroke(p);
      if (i > 5) { c.lineWidth = 7; c.strokeStyle = `rgba(${rgb},${.08 * alfa})`; c.stroke(p); }
    }
    c.restore();
  }

  const deriva2 = (p) => p * 6 * K;

  function desenha(t, z = t, corte = 9) {
    c.clearRect(0, 0, W, H);
    const abre = faixa(z, T.app, 3.84), base = 1 - suave(abre);
    // fundo de saída, escuro, e o fundo do app por cima, que nasce no impacto
    const onda = faixa(z, T.bate, 3.25), v = Math.pow(faixa(z, T.voa, 3.98), 1.55);
    if (base > 0) {
      if (onda < 1) { c.globalAlpha = onda > 0 ? 1 : base; c.fillStyle = '#0a1218'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
      if (onda > 0) { c.save(); degrade(fundoApp(), base * suave(onda)); c.restore(); }
    }
    const recolhe = (d) => Math.pow(faixa(z, T.volta + d, T.bate + d * .35), 2.7); // devagar e cada vez mais rápido
    const some = faixa(z, T.bate, 3.1);
    // luz ambiente das duas cores, que segue as pessoas e respira
    const vem = sai(faixa(t, 0, .9)), ar = 1 + .05 * Math.sin(t * 2.6), forca = lim(t / .5) * (1 - some) * .62;
    luz(luzA, X - mix(W * .5, 46 * K, vem), Y + 18 * K, 170 * K * ar, forca); luz(luzL, X + mix(W * .5, 52 * K, vem), Y + 26 * K, 150 * K * ar, forca * .5);

    const u = t - T.junta, passo = Math.max(0, u);
    // linhas: saem do encontro, seguem abrindo devagar e voltam
    if (u > 0 && corte > T.junta && z < T.bate + .1) {
      const deriva = passo * 5.5 * K, giro = .12 + passo * .30 + Math.pow(recolhe(0), 1.2) * .55;
      [[0, 24, '56,178,240', '214,241,255', giro, .30], [.075, 50, '251,146,60', '255,232,208', .62 - giro * .86, .26]].forEach(([d, vao, rgb, claro, g, cauda], i) => {
        const o = sai(faixa(t, T.junta + d, T.junta + d + 1.15)), f = 1 - recolhe(i * .05), m = (44 * K * sai(faixa(t, T.junta + d, T.junta + .6)) + (vao * K + deriva * (1 + i * .5)) * o) * f;
        linha(m, m * .52, rgb, claro, lim(u * 6) * lim((m - 12 * K) / (22 * K)), ((g % 1) + 1) % 1, cauda);
      });
    }
    // medida fina, pontilhada, girando do lado de fora
    if (u > .1 && corte > T.junta && z < T.bate) { const f = 1 - recolhe(.09), m = (mix(60, 122, sai(faixa(t, T.junta + .12, T.junta + 1.35))) * K + deriva2(passo)) * f, a = lim((u - .1) * 3) * lim((m - 30 * K) / (50 * K)) * .34;
      if (a > .01) { c.save(); c.setLineDash([1.2, 7]); c.lineDashOffset = -passo * 16; c.lineWidth = 1.6; c.strokeStyle = `rgba(150,205,235,${a})`; c.stroke(quadro(m, m * .52)); c.restore(); } }
    // clarão curto nos dois encontros
    const c1 = u > 0 ? Math.exp(-7 * u) : 0, b = z - T.bate, c2 = b > 0 ? Math.exp(-6 * b) : 0;
    luz(luzB, X, Y + 8 * K, 120 * K * (1 + passo * 1.4), c1 * .55); luz(luzB, X, Y, 90 * K + R * .5 * sai(lim(b / .8)), c2 * .7);
    if (b > 0 && b < .8) { const o = sai(b / .8), a = Math.pow(1 - b / .8, 2); [[34, .022], [18, .04], [7, .08], [1.2, .5]].forEach(([w, f]) => { c.lineWidth = w; c.strokeStyle = `rgba(120,205,250,${f * a})`; c.beginPath(); c.arc(X, Y, 30 * K + R * .55 * o, 0, TAU); c.stroke(); }); }

    // nome, frase e versão: abrem a partir do V e são puxados de volta para ele
    const entra = (a) => sai(faixa(t, a, a + .8)), puxa = (d) => Math.pow(faixa(z, 2.02 + d, 2.56 + d), 2.6);
    const texto = (y, a, abaixo, de, foge, fn) => { const e = entra(a), p = puxa(.04); if (e <= 0 || p >= 1 || corte < a + .06) return; const s = mix(.86, 1, e) * mix(1, .16, p);
      c.save(); c.globalAlpha = lim(e * 1.25) * Math.pow(1 - p, foge); c.translate(X, mix(mix(y - de * K, y, e), Y + abaixo * .16 * K, p)); c.scale(s, s); fn(e); c.restore(); };
    const yN = Y + 138 * K;
    texto(yN, .9, 0, 60, 1.1, (e) => { const l = 214 * K, z = l / 5081.5; c.scale(z, z); c.translate(-11 - 5081.5 / 2, 377); const meio = 11 + 5081.5 / 2, larg = 3900 * e; // a cor se revela do meio para as pontas, com a borda macia
      nome.forEach(([cor, p]) => { if (e >= .97) c.fillStyle = cor; else { const g = c.createLinearGradient(meio - larg, 0, meio + larg, 0), sem = cor === '#fff' ? 'rgba(255,255,255,0)' : cor + '00'; [[0, sem], [.32, cor], [.68, cor], [1, sem]].forEach(([q, k]) => g.addColorStop(q, k)); c.fillStyle = g; } c.fill(p); }); });
    texto(yN + 34 * K, 1.12, 34, 12, 1.8, () => { c.fillStyle = '#b3c3cf'; c.font = `600 ${14.5 * K}px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Da conversa ao pedido!', 0, 0); });
    const eV = suave(faixa(t, 1, 1.5)) * (1 - suave(faixa(z, 2.0, 2.4)));
    if (eV > 0) { const y = H - 34 - pe(); c.save(); c.globalAlpha = eV; c.textBaseline = 'middle'; c.font = '700 11px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif'; c.textAlign = 'right'; c.fillStyle = '#6f8290'; c.fillText('v1.0', X - 10, y);
      c.beginPath(); const q = new Path2D(); q.roundRect ? q.roundRect(X, y - 9, 44, 18, 9) : q.rect(X, y - 9, 44, 18); c.fillStyle = 'rgba(250,204,21,.16)'; c.fill(q); c.strokeStyle = 'rgba(250,204,21,.45)'; c.lineWidth = 1; c.stroke(q); c.fillStyle = '#fde047'; c.font = '900 9.5px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif'; c.textAlign = 'center'; c.fillText('BETA', X + 22, y + .5); c.restore(); }

    // o V: assenta, recebe o impacto, comprime e a câmera passa pelo meio dele
    const aperto = b > 0 ? .2 * Math.exp(-5.5 * b) * Math.sin(Math.min(b * 13, Math.PI)) : 0, antes = .06 * recolhe(0);
    const s0 = 1.14 * K, s = s0 * (1 + .03 * suave(faixa(t, .9, 1.9)) - antes * (b > 0 ? Math.exp(-9 * b) : 1) - aperto) * Math.exp(3.35 * v);
    const yP = mix(Y - 13.1 * s0, H * .5, suave(lim(v * 1.5))) + (v > 0 ? 0 : 13.1 * (s0 - s));
    // profundidade: molduras finas de luz passam pela câmera durante a travessia
    if (v > 0 && v < 1) { c.save(); c.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 7; j++) { const m = 15 * K * Math.exp(4.6 * v - j * .52 + .2), a = lim((m - 10 * K) / (50 * K)) * (1 - suave(lim((m - W * .45) / (W * .5)))) * (1 - suave(faixa(z, 3.4, 3.7))) * .42; if (a > .01) { const Yq = mix(Y, H * .5, suave(lim(v * 1.5))), p = new Path2D(), r = m * .5; p.moveTo(X, Yq - m); p.arcTo(X + m, Yq - m, X + m, Yq + m, r); p.arcTo(X + m, Yq + m, X - m, Yq + m, r); p.arcTo(X - m, Yq + m, X - m, Yq - m, r); p.arcTo(X - m, Yq - m, X + m, Yq - m, r); p.closePath();
        const cor = j % 2 ? '251,146,60' : '90,195,245'; c.lineWidth = 5; c.strokeStyle = `rgba(${cor},${a * .16})`; c.stroke(p); c.lineWidth = 1.1; c.strokeStyle = `rgba(${cor},${a})`; c.stroke(p); } }
      c.restore(); }
    pontos(t, s, X, yP); simbolo(t, z, s, X, yP);
    return { app: mix(.9, 1, 1 - Math.pow(1 - faixa(z, T.app - .1, T.fim), 3)) };
  }

  // ---------- Relógio ----------
  // 5,5 s: o tempo a mais fica no nome, desacelerando e retomando sem tranco. toca(): começa a saída já. segura: espera o app carregar.
  function relogio(longa = true) {
    const r = { t: 0, z: 0, corte: 9, segura: false, pediu: false };
    const ritmo = (x) => longa ? .92 - .7 * Math.exp(-Math.pow((x - 1.72) / .3, 2)) : 1;
    r.toca = () => {
      if (r.segura) { r.pediu = true; return; } // ainda carregando: sai assim que puder
      if (r.corte < 9 || r.z >= T.bate) return;
      r.corte = r.t; r.z = Math.max(r.z, T.volta);
    };
    r.anda = (d) => {
      if (r.pediu && !r.segura) { r.pediu = false; r.toca(); }
      if (r.corte < 9) { // a entrada corre o que falta para o V estar pronto no impacto
        const falta = Math.max(.04, (T.bate - r.z) / 1.55); r.t += d * (r.z < T.bate ? Math.max(1, (1.24 - r.t) / falta) : 1); r.z += d * (r.z < T.bate ? 1.55 : 1.25);
      } else if (r.segura && r.z >= 1.9) r.t += d * .5;
      else { const k = d * ritmo(r.z); r.t += k; r.z += k; }
      r.z = Math.min(r.z, T.fim); return r.z >= T.fim;
    };
    r.pinta = () => desenha(r.t, r.z, r.corte);
    return r;
  }
  return { mede, desenha, relogio, fim: T.fim };
}

  // ---------- No aplicativo ----------
  // O nome é o icons/nome.svg, em linhas, para a primeira imagem não depender de outro arquivo.
  const NOME = [
    ['#fff', 'M224.5 0 11 -543.5H153.5L309.2 -116.2H256L412 -543.5H554.8L340.8 0ZM848.8 12Q764.8 12 701.6 -26Q638.5 -64 603.5 -128.8Q568.5 -193.5 568.5 -273Q568.5 -354.8 604.4 -418.4Q640.2 -482 701.4 -518.8Q762.5 -555.5 839.2 -555.5Q902.5 -555.5 951.4 -534.8Q1000.2 -514 1034.1 -477.1Q1068 -440.2 1085.8 -392.5Q1103.5 -344.8 1103.5 -290Q1103.5 -275.5 1102.1 -260.8Q1100.8 -246 1097.2 -234.5H677.2V-334.5H1022.8L960.5 -288Q970.2 -334 956.6 -370Q943 -406 912.4 -427Q881.8 -448 839.2 -448Q797.5 -448 765.9 -427.2Q734.2 -406.5 717.8 -367.1Q701.2 -327.8 704.8 -272Q700.5 -221.5 718.1 -183.4Q735.8 -145.2 770.1 -124.1Q804.5 -103 850.2 -103Q895 -103 926.4 -122Q957.8 -141 976 -172.5L1082 -121.2Q1066 -82.2 1031.9 -52.1Q997.8 -22 951.1 -5Q904.5 12 848.8 12ZM1168.5 0V-543.5H1292.2V-436.5L1282 -455.5Q1301.2 -505.2 1344.5 -530.4Q1387.8 -555.5 1445.5 -555.5Q1506.2 -555.5 1552.5 -529.5Q1598.8 -503.5 1624.9 -457.2Q1651 -411 1651 -350V0H1519.8V-319Q1519.8 -355.2 1506 -381Q1492.2 -406.8 1467.4 -421.1Q1442.6 -435.5 1410.3 -435.5Q1378 -435.5 1352.8 -421.1Q1327.5 -406.8 1313.6 -380.9Q1299.8 -355 1299.8 -319V0ZM1980.8 12Q1902 12 1839.8 -25.6Q1777.5 -63.2 1741.5 -127.9Q1705.5 -192.5 1705.5 -271.8Q1705.5 -352 1741.9 -416.1Q1778.2 -480.2 1840.4 -517.9Q1902.5 -555.5 1980 -555.5Q2042.2 -555.5 2090.6 -531.1Q2139 -506.8 2167 -463.2L2146.8 -435.5V-757H2278V0H2154.2V-105L2167.8 -79Q2139.8 -34.5 2089.9 -11.2Q2040 12 1980.8 12ZM1995.2 -108Q2039.5 -108 2073.6 -129Q2107.8 -150 2127.2 -187.1Q2146.8 -224.2 2146.8 -271.8Q2146.8 -319.2 2127.2 -356.4Q2107.8 -393.5 2073.6 -414.5Q2039.5 -435.5 1995.2 -435.5Q1951.2 -435.5 1916.1 -414.1Q1881 -392.8 1861.4 -356.1Q1841.8 -319.5 1841.8 -271.8Q1841.8 -224.2 1861.4 -187.1Q1881 -150 1916 -129Q1951 -108 1995.2 -108ZM2531 12Q2474 12 2431.8 -7.1Q2389.5 -26.2 2366.5 -61.4Q2343.5 -96.5 2343.5 -144.2Q2343.5 -189.2 2363.8 -224.5Q2384 -259.8 2426.1 -283.8Q2468.2 -307.8 2531.8 -317.8L2709.5 -346.8V-247.2L2556.5 -220.5Q2518 -213.5 2498.9 -195.9Q2479.8 -178.2 2479.8 -148.8Q2479.8 -121 2501.1 -104.2Q2522.5 -87.5 2554.8 -87.5Q2596.2 -87.5 2627.5 -105.4Q2658.8 -123.2 2676.1 -153.9Q2693.5 -184.5 2693.5 -221.5V-362Q2693.5 -397.2 2666.4 -420.5Q2639.2 -443.8 2593.8 -443.8Q2551.5 -443.8 2519.4 -421.1Q2487.2 -398.5 2472.2 -361.8L2365.2 -413.8Q2381 -456.8 2415.4 -488.5Q2449.8 -520.2 2497 -537.9Q2544.2 -555.5 2599 -555.5Q2665.5 -555.5 2716.6 -531Q2767.8 -506.5 2796.2 -463Q2824.8 -419.5 2824.8 -362V0H2701V-92.8L2729.2 -94.5Q2707.8 -60 2678.6 -36.2Q2649.5 -12.5 2612.6 -0.2Q2575.8 12 2531 12ZM2911.5 0V-757H3042.8V0ZM3521 12Q3464 12 3421.8 -7.1Q3379.5 -26.2 3356.5 -61.4Q3333.5 -96.5 3333.5 -144.2Q3333.5 -189.2 3353.8 -224.5Q3374 -259.8 3416.1 -283.8Q3458.2 -307.8 3521.8 -317.8L3699.5 -346.8V-247.2L3546.5 -220.5Q3508 -213.5 3488.9 -195.9Q3469.8 -178.2 3469.8 -148.8Q3469.8 -121 3491.1 -104.2Q3512.5 -87.5 3544.8 -87.5Q3586.2 -87.5 3617.5 -105.4Q3648.8 -123.2 3666.1 -153.9Q3683.5 -184.5 3683.5 -221.5V-362Q3683.5 -397.2 3656.4 -420.5Q3629.2 -443.8 3583.8 -443.8Q3541.5 -443.8 3509.4 -421.1Q3477.2 -398.5 3462.2 -361.8L3355.2 -413.8Q3371 -456.8 3405.4 -488.5Q3439.8 -520.2 3487 -537.9Q3534.2 -555.5 3589 -555.5Q3655.5 -555.5 3706.6 -531Q3757.8 -506.5 3786.2 -463Q3814.8 -419.5 3814.8 -362V0H3691V-92.8L3719.2 -94.5Q3697.8 -60 3668.6 -36.2Q3639.5 -12.5 3602.6 -0.2Q3565.8 12 3521 12ZM4154.8 12Q4076 12 4013.8 -25.6Q3951.5 -63.2 3915.5 -127.9Q3879.5 -192.5 3879.5 -271.8Q3879.5 -352 3915.9 -416.1Q3952.2 -480.2 4014.4 -517.9Q4076.5 -555.5 4154 -555.5Q4216.2 -555.5 4264.6 -531.1Q4313 -506.8 4341 -463.2L4320.8 -435.5V-757H4452V0H4328.2V-105L4341.8 -79Q4313.8 -34.5 4263.9 -11.2Q4214 12 4154.8 12ZM4169.2 -108Q4213.5 -108 4247.6 -129Q4281.8 -150 4301.2 -187.1Q4320.8 -224.2 4320.8 -271.8Q4320.8 -319.2 4301.2 -356.4Q4281.8 -393.5 4247.6 -414.5Q4213.5 -435.5 4169.2 -435.5Q4125.2 -435.5 4090.1 -414.1Q4055 -392.8 4035.4 -356.1Q4015.8 -319.5 4015.8 -271.8Q4015.8 -224.2 4035.4 -187.1Q4055 -150 4090 -129Q4125 -108 4169.2 -108ZM4805.5 12Q4725.8 12 4660.4 -24.9Q4595 -61.8 4556.2 -126Q4517.5 -190.2 4517.5 -272Q4517.5 -354.2 4556.1 -418Q4594.8 -481.8 4660 -518.6Q4725.2 -555.5 4805.5 -555.5Q4885.8 -555.5 4950.6 -518.8Q5015.5 -482 5054 -418.2Q5092.5 -354.5 5092.5 -272Q5092.5 -190 5053.6 -125.8Q5014.8 -61.5 4949.9 -24.8Q4885 12 4805.5 12ZM4805.5 -108Q4849.8 -108 4883.5 -129Q4917.2 -150 4936.8 -187.2Q4956.2 -224.5 4956.2 -272Q4956.2 -319.5 4936.8 -356.1Q4917.2 -392.8 4883.5 -414.1Q4849.8 -435.5 4805.5 -435.5Q4761.2 -435.5 4727.1 -414.1Q4693 -392.8 4673.4 -356.1Q4653.8 -319.5 4653.8 -272Q4653.8 -224.5 4673.4 -187.2Q4693 -150 4727.1 -129Q4761.2 -108 4805.5 -108Z'],
    ['#fb923c', 'M3133.5 0V-543.5H3264.8V0Z'],
    ['#fb923c', 'M3126.9 -675.0a72.2 72.2 0 1 0 144.4 0a72.2 72.2 0 1 0 -144.4 0Z']
  ];
  const tela = document.getElementById('m-splash'), raiz = () => document.getElementById('kgm-wa-root');
  const depois = []; let acabou = false, abertura = null, rel = null, parada = false;
  function fim() {
    if (acabou) return; acabou = true;
    if (raiz()) raiz().style.cssText = '';
    tela.remove(); removeEventListener('resize', mede);
    depois.forEach((f) => f());
  }
  // app.js avisa quando os dados estão prontos; aoFim espera a abertura sair da tela
  let pronto = false;
  window.VDAbertura = { pronto() { pronto = true; if (rel) rel.segura = false; }, aoFim(f) { acabou ? f() : depois.push(f); } };
  function mede() { if (abertura) { abertura.mede(); if (parada) abertura.desenha(1.9); } }

  // Fundo para onde a abertura clareia: o mesmo da Aparência escolhida, com a cor lisa do cabeçalho e o degradê abaixo dele
  let paradas = null;
  function fundoApp() {
    if (paradas) return paradas;
    const deg = window.VDFundo ? window.VDFundo() : '', topo = document.querySelector('.kgm-wa-topbar'), h = topo ? Math.min(.5, topo.offsetHeight / innerHeight) : 0;
    const cores = [...deg.matchAll(/(#[0-9a-f]{6}) (\d+)%?/gi)].map((m) => [m[1], h + (1 - h) * m[2] / 100]);
    return paradas = cores.length ? [[cores[0][0], 0], ...cores] : [['#111b21', 0], ['#111b21', 1]];
  }

  try {
    const pe = document.createElement('i'); pe.style.cssText = 'position:absolute;visibility:hidden;height:env(safe-area-inset-bottom,0px)'; tela.append(pe);
    const area = pe.offsetHeight; pe.remove();
    abertura = criaAbertura(tela.querySelector('canvas'), NOME.map(([cor, d]) => [cor, new Path2D(d)]), fundoApp, () => area);
    abertura.mede(); addEventListener('resize', mede);
    setTimeout(() => window.VDAbertura.pronto(), 6000); // garantia para nunca travar
    setTimeout(fim, 12000);
    parada = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (parada) { // "Reduzir movimento" ligado no celular: nome parado e some suave
      abertura.desenha(1.9);
      const t0 = Date.now(); let saindo = false;
      const sai = () => { if (saindo) return; saindo = true; tela.classList.add('hide'); setTimeout(fim, 400); };
      tela.addEventListener('click', () => { if (pronto) sai(); });
      const olha = setInterval(() => { if (pronto && Date.now() - t0 > 1500) { clearInterval(olha); sai(); } }, 100);
    } else {
      rel = abertura.relogio(); rel.segura = true;
      tela.addEventListener('pointerdown', () => rel.toca());
      let antes = 0;
      const passo = (agora) => {
        if (acabou) return;
        try {
          const acaba = rel.anda(antes ? Math.min(agora - antes, 50) / 1000 : 0); antes = agora;
          const { app } = rel.pinta();
          if (app < 1 && rel.z >= 2.6 && raiz()) raiz().style.cssText = `position:fixed;inset:0;overflow:hidden;transform:scale(${app.toFixed(4)})`; // o app chega de longe
          if (acaba) return fim();
        } catch (e) { return fim(); }
        requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    }
  } catch (e) { fim(); }
})();
