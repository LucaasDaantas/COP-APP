/* Vendaliado no celular: ☑️ vários produtos da Busca de uma vez.
   Marca os produtos (ou a família inteira), escolhe preço e % uma vez só e manda tudo junto:
   uma foto por produto com as informações, uma por vez com legenda, catálogo ou só texto. Também lança todos no Orçamento. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const A = () => window.COP_api;
  const D = window.KGMCopilotoDefaults;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const isExpo = (p) => /expositor/.test(norm(p.resumo));

  let on = false;            // modo de marcar vários
  let fam = '';              // família escolhida
  let noExpo = true;         // esconde expositores (mostruário de loja)
  let onlyPhoto = false;
  let picked = new Set();    // códigos, na ordem em que foram marcados
  let shownMax = 60;
  let lastKey = '';

  /* ---------- famílias que combinam com a busca ("fechadura digital" → "Fechaduras Digitais") ---------- */
  const stem = (t) => t.slice(0, Math.max(4, t.length - 2));
  function famsFor(q, hits) {
    const terms = norm(q).split(/\s+/).filter((t) => t.length > 1);
    const count = new Map();
    A().getProducts().forEach((p) => { if (p.familia && !p.cat) count.set(p.familia, (count.get(p.familia) || 0) + 1); });
    const byName = [...count.keys()].filter((f) => { const w = norm(f).split(/[^a-z0-9]+/); return terms.length && terms.every((t) => w.some((x) => x.startsWith(stem(t)))); });
    const inHits = new Map();
    hits.forEach((p) => { if (p.familia && !p.cat) inHits.set(p.familia, (inHits.get(p.familia) || 0) + 1); });
    const byHits = [...inHits.entries()].sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    return [...new Set([...byName.sort((a, b) => count.get(b) - count.get(a)), ...byHits])].slice(0, 4).map((f) => ({ f, n: count.get(f) }));
  }
  const price1 = (p) => (p.psd > 0 ? `PSD ${A().brl(p.psd)}` : p.pscf > 0 ? `PSCF ${A().brl(p.pscf)}` : A().b2bOf(p.codigo) ? `B2B ${A().brl(A().b2bOf(p.codigo).p)}` : 'sem preço');

  // quem tem foto vem primeiro (a ordem da Tabela continua dentro de cada grupo)
  const fotoFirst = (l) => [...l.filter((p) => A().foto(p.codigo)), ...l.filter((p) => !A().foto(p.codigo))];
  function base(hits) { return fam ? A().getProducts().filter((p) => !p.cat && p.familia === fam) : hits; }
  function visible(hits) {
    let l = base(hits);
    if (noExpo) l = l.filter((p) => !isExpo(p));
    if (onlyPhoto) l = l.filter((p) => A().foto(p.codigo));
    return fotoFirst(l);
  }
  // um botão só: as famílias (são mais de 70) ficam na lista que ele abre
  const famBtn = () => `<div class="m-vr-fam"><button type="button" class="m-vr-famb${fam ? ' on' : ''}" data-vfams="1">📂 ${fam ? `<b>${esc(fam)}</b>` : 'Famílias'} <span>▾</span></button>${fam ? '<button type="button" class="m-vr-famx" data-vfamx="1" aria-label="Tirar a família">✕</button>' : ''}</div>`;
  function openFams() {
    $('m-vf')?.remove(); const cnt = new Map();
    A().getProducts().forEach((p) => { if (p.cat || !p.familia || (noExpo && isExpo(p))) return; const c = cnt.get(p.familia) || { n: 0, f: 0 }; c.n++; if (A().foto(p.codigo)) c.f++; cnt.set(p.familia, c); });
    const all = [...cnt.keys()].sort((a, b) => a.localeCompare(b, 'pt-BR')); const hit = cur.q ? famsFor(cur.q, cur.hits).map((x) => x.f).filter((f) => cnt.has(f)) : [];
    const it = (f) => `<button type="button" class="m-vf-i${fam === f ? ' on' : ''}" data-vfam="${esc(f)}"><span><b>${esc(f)}</b><small>${cnt.get(f).f ? `📷 ${cnt.get(f).f} com foto` : 'sem fotos ainda'}</small></span><em>${cnt.get(f).n}</em></button>`;
    const list = (q) => { const t = norm(q).split(/\s+/).filter(Boolean); if (t.length) { const r = all.filter((f) => t.every((x) => norm(f).includes(x))); return r.map(it).join('') || '<div class="kgm-empty">Nenhuma família com esse nome.</div>'; }
      return (hit.length ? `<div class="m-vf-t">Combinam com “${esc(cur.q)}”</div>${hit.map(it).join('')}<div class="m-vf-t">Todas (${all.length})</div>` : '') + all.map(it).join(''); };
    const m = document.createElement('div'); m.id = 'm-vf'; m.className = 'm-sg m-vr';
    m.innerHTML = `<div class="m-sg-head"><div class="m-sg-top"><b>📂 Famílias</b><button type="button" class="m-lp-x" data-fx="1">✕ Fechar</button></div><input class="kgm-input" id="m-vf-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="🔎 Procurar família"></div><div class="m-sg-body m-vf-b" id="m-vf-l">${list('')}</div>`;
    document.body.appendChild(m);
    m.addEventListener('input', (e) => { if (e.target.id === 'm-vf-q') { $('m-vf-l').innerHTML = list(e.target.value); $('m-vf-l').scrollTop = 0; } });
    m.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.vfam !== undefined) { fam = b.dataset.vfam; on = true; } m.remove(); redraw(); });
  }
  function bar() { return `<div class="m-vr-bar">${famBtn()}`; }

  /* chamado pela Busca: devolve o HTML da barra (modo normal) ou da lista de marcar */
  let cur = { q: '', hits: [] };
  function render(q, hits) {
    cur = { q, hits };
    const key = q + '|' + fam; if (key !== lastKey) { shownMax = 60; lastKey = key; }
    if (!on) return { html: bar(q, hits) + (!hits.length ? '</div>' : `<button type="button" class="m-vr-start" data-von="1">☑️ Selecionar vários para enviar <small>${hits.length} resultado${hits.length === 1 ? '' : 's'}</small></button></div>`), full: false };
    const l = visible(hits); const all = l.length > 0 && l.every((p) => picked.has(p.codigo));
    const nExpo = base(hits).filter(isExpo).length;
    const rows = l.slice(0, shownMax).map((p) => { const f = A().foto(p.codigo); const s = picked.has(p.codigo);
      return `<button type="button" class="m-vr-row${s ? ' on' : ''}" data-vp="${esc(p.codigo)}" aria-pressed="${s}"><span class="m-vr-ck">${s ? '✓' : ''}</span>${f ? `<img src="${f}" alt="" loading="lazy">` : '<span class="m-lp-nof">sem foto</span>'}<span class="m-lp-oi"><b>${esc(p.resumo)}</b><small>${p.cat ? 'Só no B2B' : 'Cód. ' + esc(p.codigo)}</small><strong>${price1(p)}</strong></span></button>`; }).join('');
    const nf = l.filter((p) => A().foto(p.codigo)).length;
    return { full: true, html: bar(q, hits) + `<div class="m-vr-acts">
        <button type="button" class="m-vr-all" data-vall="${all ? 0 : 1}" ${l.length ? '' : 'disabled'}>${all ? '☐ Desmarcar estes' : `☑️ Selecionar todos (${l.length})`}</button>
        <button type="button" class="m-vr-exit" data-von="0">✕ Sair</button></div>
      <div class="m-vr-filt"><button type="button" data-vfoto="1" class="${onlyPhoto ? 'on' : ''}">📷 Só com foto (${nf})</button>${nExpo ? `<button type="button" data-vexpo="1" class="${noExpo ? 'on' : ''}">${noExpo ? `🙈 ${nExpo} expositor${nExpo === 1 ? '' : 'es'} escondido${nExpo === 1 ? '' : 's'}` : 'Esconder expositores'}</button>` : ''}</div>
      </div>${rows || '<div class="kgm-empty">Nada para marcar com esses filtros.</div>'}${l.length > shownMax ? `<button type="button" class="m-lp-more" data-vmore="1">Ver mais ${l.length - shownMax}</button>` : ''}` };
  }
  function dock() {
    let d = $('m-vr-dock');
    if (!d) { d = document.createElement('div'); d.id = 'm-vr-dock'; d.className = 'm-vr-dock'; $('kgm-pane-b2bsearch').appendChild(d); }
    d.hidden = !on;
    $('kgm-pane-b2bsearch').classList.toggle('is-vr', on);
    const n = picked.size;
    d.innerHTML = `<div><b>${n}</b> marcado${n === 1 ? '' : 's'}${n ? '<button type="button" class="kgm-link" data-vlist="1">Ver</button><button type="button" class="kgm-link" data-vclear="1">Limpar</button>' : '<small>toque nos produtos</small>'}</div><button type="button" class="m-dock-send" data-vsend="1" ${n ? '' : 'disabled'}>Preço e envio ▶</button>`;
  }
  function redraw() { A().search(); dock(); }

  /* ---------- janela: preço, % e formato ---------- */
  const PILLS = [-15, -10, -5, 0, 5, 10];
  const FMT = [['um', '📷 Foto por foto', 'todas num envio só'], ['fila', '👆 Uma por vez', 'foto + texto na legenda'], ['uma', '🧩 1 imagem só', 'todos juntos'], ['cat', '🖼️ Catálogo', '6 por imagem'], ['txt', '📝 Só texto', 'sem imagem']];
  const PART = 30; // imagens por envio
  let st = null, gen = 0, files = [], thumbs = [], part = 0;
  const TN = { ppplus: 'PP+0,01', psd: 'PSD', pscf: 'PSCF', ambos: 'PSD + PSCF', b2b: 'B2B' };
  const ruleOf = (p) => (p.cat ? {} : A().priceRuleOf(p)); // mesma regra da Tabela PE usada no 📤 de um produto
  function val(p, t) { if (t === 'ppplus') { const r = ruleOf(p); return r.canPPPlus ? r.ppPlus : 0; } if (t === 'b2b') { const d = A().b2bOf(p.codigo); return d ? d.p : 0; } return t === 'ambos' ? (p.psd > 0 || p.pscf > 0 ? 1 : 0) : p[t] || 0; }
  // tipo de preço de cada produto: quem não tem o escolhido segue a opção "faltam"
  function tierOf(p) { if (val(p, st.tier) > 0) return st.tier; return (st.miss === 'b2b' || st.miss === 'psd') && val(p, st.miss) > 0 ? st.miss : ''; }
  function list() { return fotoFirst([...picked].map((c) => A().byCod(c)).filter((p) => p && (st.miss !== 'out' || val(p, st.tier) > 0))); }
  const fin = (v) => (st.adj ? D.calcAdjustedUnitPrice(v, st.adj, 0) : v);
  const pctTxt = (a) => `${a > 0 ? '+' : ''}${String(a).replace('.', ',')}%`;
  /* 📦 estoque para o cliente: mesma escolha e mesmo texto do Enviar foto + preço */
  const E = () => window.COP_estoque;
  const estTxt = (p, mode) => (E() && mode && mode !== 'nao' ? E().forClient(p.codigo, mode) : '');
  const estRows = (p) => estTxt(p, st.est).split('\n').filter(Boolean).map((t) => ({ ok: t.startsWith('✅'), t: t.replace(/^\S+\s/, '') }));
  const estOn = (l) => l.some((p) => estTxt(p, st.est));
  const EST_COR = (ok) => (ok ? '#00795f' : '#c0392b');
  const fit = (g, t, w, fs, peso) => { g.font = `${peso} ${fs}px ${FONT}`; const m = g.measureText(t).width; if (m > w) g.font = `${peso} ${Math.floor(fs * w / m)}px ${FONT}`; };
  let eCard = 0, eRow = 0; // altura a mais em cada cartão e em cada linha, para caber o estoque
  function textAll(l) {
    const t = st.title.trim(); const out = t ? [`*${t}*`] : [];
    l.forEach((p) => out.push([capOf(p), estTxt(p, st.est)].filter(Boolean).join('\n')));
    return out.join('\n\n');
  }

  /* imagens: fundo branco, foto, nome, código e preço */
  const loadImg = (src) => new Promise((r) => { if (!src) { r(null); return; } const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => r(i), () => r(i)) : r(i)); i.onerror = () => r(null); i.src = src; });
  function wrap(g, txt, w, max) {
    const ws = String(txt).split(/\s+/); const L = []; let c = '';
    for (const x of ws) { const n = c ? c + ' ' + x : x; if (g.measureText(n).width <= w || !c) c = n; else { L.push(c); c = x; } }
    if (c) L.push(c);
    if (L.length > max) { L.length = max; while (L[max - 1].length > 1 && g.measureText(L[max - 1] + '…').width > w) L[max - 1] = L[max - 1].slice(0, -1); L[max - 1] += '…'; }
    return L;
  }
  const FONT = '-apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  function card(g, p, img, x, y, w, h, big) {
    const pad = big ? 48 : 24; const fs = big ? 46 : 27; const ph = img || !big ? h - (big ? 430 : 262) - eCard : 24;
    g.fillStyle = '#fff'; g.strokeStyle = '#d5dde2'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, w, h, 24); g.fill(); g.stroke();
    if (img) { const s = Math.min((w - pad * 2) / img.width, (ph - pad) / img.height); const iw = img.width * s, ih = img.height * s; g.drawImage(img, x + (w - iw) / 2, y + pad / 2 + (ph - ih) / 2, iw, ih); }
    g.textAlign = 'left'; let ty = y + ph + pad / 2 + fs;
    g.fillStyle = '#111b21'; g.font = `700 ${fs}px ${FONT}`;
    wrap(g, p.resumo, w - pad * 2, 3).forEach((l) => { g.fillText(l, x + pad, ty); ty += fs * 1.22; });
    g.fillStyle = '#66757f'; g.font = `500 ${fs - 5}px ${FONT}`; if (!p.cat) { g.fillText('Cód. ' + p.codigo, x + pad, ty); ty += fs * 1.3; }
    if (eCard) estRows(p).forEach((e) => { fit(g, e.t, w - pad * 2, big ? 38 : 23, 700); g.fillStyle = EST_COR(e.ok); g.fillText(e.t, x + pad, ty); ty += big ? 50 : 31; });
    const by = y + h - pad; const k = tierOf(p); const pf = Math.round(fs * 1.5);
    if (!k) { g.fillStyle = '#66757f'; g.font = `700 ${fs + 3}px ${FONT}`; g.fillText('Sob consulta', x + pad, by); return; }
    if (k === 'ambos') { g.font = `800 ${fs + 2}px ${FONT}`; const r = []; if (p.psd > 0) r.push(['Revenda ', p.psd]); if (p.pscf > 0) r.push(['Consumidor ', p.pscf]);
      r.forEach((e, i) => { g.fillStyle = '#00795f'; g.fillText(e[0] + A().brl(fin(e[1])), x + pad, by - (r.length - 1 - i) * (fs * 1.35)); }); return; }
    const v = val(p, k); g.fillStyle = '#00795f'; g.font = `800 ${pf}px ${FONT}`; const t = A().brl(fin(v)); g.fillText(t, x + pad, by); const tw = g.measureText(t).width;
    if (st.adj < 0 && st.dePor) { g.fillStyle = '#7b8a93'; g.font = `500 ${fs - 4}px ${FONT}`; const o = A().brl(v); const ox = x + pad + tw + 14; const ow = g.measureText(o).width; if (ox + ow <= x + w - 10) { g.fillText(o, ox, by); g.fillRect(ox, by - fs * 0.32, ow, 2.5); } }
  }
  // linha de tabela para quem não tem foto (um cartão vazio ficaria feio para o cliente)
  function row(g, p, x, y, w, h0) {
    const h = h0 - eRow;
    g.fillStyle = '#fff'; g.strokeStyle = '#d5dde2'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, w, h0, 18); g.fill(); g.stroke();
    const k = tierOf(p); g.textAlign = 'right'; const rx = x + w - 24; let pw = 0;
    const lines = !k ? [['Sob consulta', 28]] : k === 'ambos' ? [p.psd > 0 ? ['Revenda ' + A().brl(fin(p.psd)), 27] : null, p.pscf > 0 ? ['Consumidor ' + A().brl(fin(p.pscf)), 27] : null].filter(Boolean) : [[A().brl(fin(val(p, k))), 38]];
    lines.forEach(([t, fs], n) => { g.fillStyle = k ? '#00795f' : '#66757f'; g.font = `800 ${fs}px ${FONT}`; pw = Math.max(pw, g.measureText(t).width); g.fillText(t, rx, y + h / 2 + (k && k !== 'ambos' && st.adj < 0 && st.dePor ? 24 : 12) + (lines.length > 1 ? (n ? 20 : -20) : 0)); });
    if (k && k !== 'ambos' && st.adj < 0 && st.dePor) { const o = A().brl(val(p, k)); g.fillStyle = '#7b8a93'; g.font = `500 23px ${FONT}`; const ow = g.measureText(o).width; g.fillText(o, rx, y + 32); g.fillRect(rx - ow, y + 24, ow, 2.5); }
    g.textAlign = 'left'; g.fillStyle = '#111b21'; g.font = `700 27px ${FONT}`;
    const L = wrap(g, p.resumo, w - pw - 80, 2); let ty = y + h / 2 + (p.cat ? 10 : -6) - (L.length - 1) * 16; L.forEach((l) => { g.fillText(l, x + 24, ty); ty += 32; });
    if (!p.cat) { g.fillStyle = '#66757f'; g.font = `500 22px ${FONT}`; g.fillText('Cód. ' + p.codigo, x + 24, ty); }
    if (eRow) { const es = estRows(p); fit(g, es.map((e) => e.t).join('   '), w - 48, 22, 700); let ex = x + 24; es.forEach((e) => { g.fillStyle = EST_COR(e.ok); g.fillText(e.t, ex, y + h0 - 18); ex += g.measureText(e.t + '   ').width; }); }
  }
  /* 🧩 todos numa imagem só: escolhe o nº de colunas que deixa a imagem mais quadrada (o WhatsApp reduz o lado maior) */
  const WA_SIDE = 1600; // lado maior aproximado de uma foto comum depois de enviada no WhatsApp
  const READ_MIN = 11;  // menor altura de letra (px) ainda legível dando zoom
  let small = false;    // letra ficaria pequena demais
  function planOne(nf, ns, title) {
    const head = title ? 108 : 24; let best = null;
    for (let c = 2; c <= 14; c++) {
      const w = 48 + c * 506 + (c - 1) * 20; const rc = Math.max(1, Math.floor(w / 760));
      const h = head + Math.ceil(nf / c) * (580 + eCard) + Math.ceil(ns / rc) * (132 + eRow) + 10; const side = Math.max(w, h);
      if (!best || side < best.side) best = { c, w, rc, h, side, head };
    }
    return best;
  }
  async function makeOne(all, my) {
    const title = st.title.trim(); const fs = all.filter((p) => A().foto(p.codigo)); const ss = all.filter((p) => !A().foto(p.codigo));
    const L = planOne(fs.length, ss.length, title); small = 22 * Math.min(1, WA_SIDE / L.side) < READ_MIN;
    const k = Math.min(1, Math.sqrt(16e6 / (L.w * L.h)), 4096 / L.side); // limite de tamanho de imagem do iPhone
    const cv = document.createElement('canvas'); cv.width = Math.round(L.w * k); cv.height = Math.round(L.h * k); const g = cv.getContext('2d'); g.scale(k, k);
    g.fillStyle = '#f0f4f6'; g.fillRect(0, 0, L.w, L.h);
    if (title) { g.fillStyle = '#111b21'; g.font = `800 46px ${FONT}`; g.fillText(wrap(g, title, L.w - 56, 1)[0], 28, 72); }
    for (let i = 0; i < fs.length; i++) {
      const im = await loadImg(A().foto(fs[i].codigo)); if (my !== gen) return null;
      const r = Math.floor(i / L.c); const inRow = Math.min(L.c, fs.length - r * L.c); const x0 = (L.w - (inRow * 526 - 20)) / 2;
      card(g, fs[i], im, x0 + (i % L.c) * 526, L.head + r * (580 + eCard), 506, 560 + eCard, false);
    }
    const y0 = L.head + Math.ceil(fs.length / L.c) * (580 + eCard); const rw = (L.w - 48 - (L.rc - 1) * 14) / L.rc;
    ss.forEach((p, i) => row(g, p, 24 + (i % L.rc) * (rw + 14), y0 + Math.floor(i / L.rc) * (132 + eRow), rw, 118 + eRow));
    const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.9)); cv.width = cv.height = 0;
    if (my !== gen) return null; if (!blob) throw new Error('imagem');
    return [new File([blob], 'produtos.jpg', { type: 'image/jpeg' })];
  }
  async function makePages(all, my) {
    const com = estOn(all); eCard = com ? (st.fmt === 'um' ? 100 : 62) : 0; eRow = com ? 34 : 0;
    small = false; if (st.fmt === 'uma') return makeOne(all, my);
    const foto = (p) => A().foto(p.codigo); const one = st.fmt === 'um'; const l = one ? all : all.filter(foto); const semFoto = one ? [] : all.filter((p) => !foto(p));
    const out = []; const title = st.title.trim(); const pages = [];
    for (let i = 0; i < l.length; i += one ? 1 : 6) pages.push({ g: l.slice(i, i + (one ? 1 : 6)) });
    // última página de fotos com espaço sobrando: já recebe linhas dos que não têm foto
    let k0 = 0; const last = pages[pages.length - 1];
    if (last && semFoto.length && last.g.length <= 4) { k0 = last.g.length <= 2 ? 8 : 4; last.r = semFoto.slice(0, k0); }
    for (let i = k0; i < semFoto.length; i += 12) pages.push({ r: semFoto.slice(i, i + 12) });
    for (let n = 0; n < pages.length; n++) {
      const pg = pages[n]; const gs = pg.g || []; const rs = pg.r || []; const imgs = await Promise.all(gs.map((p) => loadImg(foto(p))));
      if (my !== gen) return null;
      const cv = document.createElement('canvas'); const g = cv.getContext('2d'); cv.width = 1080;
      if (one) { const h = (imgs[0] ? 1132 : 480) + eCard; cv.height = h + 48; g.fillStyle = '#f0f4f6'; g.fillRect(0, 0, 1080, cv.height); card(g, gs[0], imgs[0], 24, 24, 1032, h, true); }
      else {
        const rows = Math.ceil(gs.length / 2); const ch = 560 + eCard; const rh = 118 + eRow; const head = title || pages.length > 1 ? 108 : 24;
        cv.height = head + rows * (ch + 20) + rs.length * (rh + 14) + 10; g.fillStyle = '#f0f4f6'; g.fillRect(0, 0, 1080, cv.height);
        if (head > 24) { g.fillStyle = '#111b21'; g.font = `800 42px ${FONT}`; if (title) g.fillText(wrap(g, title, 860, 1)[0], 28, 70); if (pages.length > 1) { g.textAlign = 'right'; g.fillStyle = '#66757f'; g.font = `600 30px ${FONT}`; g.fillText(`${n + 1} de ${pages.length}`, 1052, 68); g.textAlign = 'left'; } }
        gs.forEach((p, k) => card(g, p, imgs[k], k % 2 === 0 && k === gs.length - 1 ? 287 : 24 + (k % 2) * 526, head + Math.floor(k / 2) * (ch + 20), 506, ch, false));
        rs.forEach((p, k) => row(g, p, 24, head + rows * (ch + 20) + k * (rh + 14), 1032, rh));
      }
      const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.88));
      if (my !== gen) return null;
      if (!blob) throw new Error('imagem');
      out.push(new File([blob], one ? `${String(n + 1).padStart(2, '0')}-${gs[0].codigo}.jpg` : `produtos-${n + 1}.jpg`, { type: 'image/jpeg' }));
      cv.width = cv.height = 0; // libera memória no iPhone
    }
    return out;
  }

  function open() {
    $('m-vr')?.remove();
    const l0 = [...picked].map((c) => A().byCod(c)).filter(Boolean); if (!l0.length) return;
    const nf = {}; l0.forEach((p) => { if (p.familia && !p.cat) nf[p.familia] = (nf[p.familia] || 0) + 1; });
    const f = Object.keys(nf).sort((a, b) => nf[b] - nf[a])[0]; const same = f && nf[f] >= l0.length * 0.8;
    const old = st; // fechou e abriu de novo: mantém preço, % e formato já escolhidos
    st = { tier: l0.some((p) => p.psd > 0) ? 'psd' : l0.some((p) => p.pscf > 0) ? 'pscf' : 'b2b', adj: 0, sign: -1, dePor: true, fmt: 'um', miss: 'ask', title: same ? f : '', lista: false, fam: same ? f : '', est: 'qtd' };
    if (old) { const tt = old.title !== old.fam ? old.title : st.title; const tr = l0.some((p) => val(p, old.tier) > 0) ? old.tier : st.tier; st = { ...old, tier: tr, title: tt, fam: st.fam }; }
    try { st.est = JSON.parse(localStorage.getItem('copc_send_est')) || 'qtd'; } catch (_) {} // a mesma escolha do 📤 de um produto
    const m = document.createElement('div'); m.id = 'm-vr'; m.className = 'm-sg m-vr';
    m.innerHTML = `<div class="m-sg-head"><div class="m-sg-top"><b id="m-vr-h"></b><button type="button" class="m-lp-x" data-vx="1">✕ Fechar</button></div></div><div class="m-sg-body" id="m-vr-b"></div><div class="m-vr-foot" id="m-vr-f"></div>`;
    document.body.appendChild(m);
    m.addEventListener('click', onClick); m.addEventListener('change', onChange);
    m.addEventListener('input', (e) => { if (e.target.id === 'm-vr-eq') { ed.q = e.target.value; $('m-vr-el').innerHTML = edList(); } });
    draw(); build();
  }
  /* ---------- itens deste envio: tirar, voltar e adicionar (não mexe na Tabela PE) ---------- */
  let ed = null; // { all: códigos mostrados (os tirados ficam riscados para poder voltar), q }
  function openEdit() { ed = { all: [...picked], q: '' }; $('m-vr-b').scrollTop = 0; drawEdit(); }
  function edRow(p, inn, adding) {
    const f = A().foto(p.codigo);
    const k = tierOf(p); return `<div class="m-vr-row m-vr-er ${k ? 't-' + k : ''}${inn ? '' : adding ? '' : ' is-out'}">${f ? `<img src="${f}" alt="" loading="lazy">` : '<span class="m-lp-nof">sem foto</span>'}<span class="m-lp-oi"><b>${esc(p.resumo)}</b><small>${p.cat ? 'Só no B2B' : 'Cód. ' + esc(p.codigo)}</small><strong class="tx-${k}">${!k ? 'Sob consulta' : k === 'ambos' ? price1(p) : `${TN[k]} ${A().brl(fin(val(p, k)))}`}</strong></span><button type="button" class="${inn ? 'is-del' : 'is-add'}" data-ved="${esc(p.codigo)}">${inn ? '✕ Tirar' : adding ? '➕ Adicionar' : '↩ Voltar'}</button></div>`;
  }
  function edList() {
    const t = norm(ed.q).split(/\s+/).filter(Boolean);
    if (t.length && t.join('').length > 1) {
      const r = A().getProducts().filter((p) => { const h = norm(p.codigo + ' ' + p.resumo + ' ' + (p.familia || '')); return t.every((x) => h.includes(x)); });
      return `<div class="kgm-hint-xs">${r.length ? `${r.length} resultado${r.length === 1 ? '' : 's'}${r.length > 40 ? ' (mostrando 40)' : ''}` : 'Nada encontrado.'}</div>` + r.slice(0, 40).map((p) => edRow(p, picked.has(p.codigo), !picked.has(p.codigo))).join('');
    }
    return ed.all.map((c) => A().byCod(c)).filter(Boolean).map((p) => edRow(p, picked.has(p.codigo), false)).join('');
  }
  function edCount() {
    const n = picked.size; $('m-vr-h').textContent = `Itens do envio: ${n}`; document.querySelector('#m-vr [data-vx]').textContent = n ? '‹ Voltar' : '✕ Fechar';
    $('m-vr-f').innerHTML = `<button type="button" class="m-dock-send" data-vedok="1" ${n ? '' : 'disabled'}>${n ? `✔ Pronto (${n} ${n === 1 ? 'item' : 'itens'})` : 'Deixe pelo menos 1 item'}</button>`;
  }
  function drawEdit() {
    gen++; edCount();
    $('m-vr-b').innerHTML = `<input class="kgm-input m-vr-eq" id="m-vr-eq" type="search" enterkeyhint="search" autocomplete="off" placeholder="➕ Procurar para adicionar (nome ou código)" value="${esc(ed.q)}"><div id="m-vr-el" class="m-vr-el">${edList()}</div>`;
  }
  function endEdit() { ed = null; redraw(); $('m-vr-b').scrollTop = 0; draw(); build(); }

  function close() { ed = null; semOut = []; estOut = []; gen++; freeThumbs(); $('m-vr')?.remove(); }
  function freeThumbs() { thumbs.forEach((u) => URL.revokeObjectURL(u)); thumbs = []; }
  function estBox(l) {
    const w = E() && E().stamp(); if (!w || (!l.length && !estOut.length)) return '';
    const by = { ok: 0, zero: 0, nd: 0 }; l.forEach((p) => { by[E().state(p.codigo)]++; });
    const seg = [['qtd', 'Com quantidade'], ['sim', 'Sem quantidade'], ['nao', 'Não mandar']];
    return `<div class="m-vr-sec"><span>📦 Estoque para o cliente</span><div class="m-so-seg">${seg.map(([k, n]) => `<button type="button" data-vest="${k}" aria-pressed="${st.est === k}">${n}</button>`).join('')}</div>
      <div class="kgm-hint-xs">${by.ok} com estoque${by.zero ? ` · ${by.zero} sem estoque` : ''}${by.nd ? ` · ${by.nd} em dúvida ou fora do relatório (${by.nd === 1 ? 'vai' : 'vão'} sem essa informação)` : ''}</div>
      ${w.old && st.est !== 'nao' ? `<div class="m-so-old">⚠️ Relatório de ${esc(w.txt)}. Confira no sistema antes de enviar.</div>` : `<div class="kgm-hint-xs">Relatório de ${esc(w.txt)}</div>`}
      ${by.zero && by.zero < l.length ? `<div class="m-vr-seg"><button type="button" data-vez="1">Tirar ${by.zero === 1 ? 'o que está' : `os ${by.zero}`} sem estoque</button></div>` : ''}${estOut.length ? `<div class="m-vr-warn">📦 ${estOut.length} sem estoque fora deste envio.<div class="m-vr-seg"><button type="button" data-vezb="1">↩ Colocar de volta</button></div></div>` : ''}</div>`;
  }
  let estOut = []; // tirados pelo botão "Tirar os sem estoque"
  function draw() {
    const l = list(); const allP = [...picked].map((c) => A().byCod(c)).filter(Boolean);
    const no = allP.filter((p) => !(val(p, st.tier) > 0)); const noB2b = no.filter((p) => val(p, 'b2b') > 0).length;
    document.querySelector('#m-vr [data-vx]').textContent = '✕ Fechar';
    $('m-vr-h').textContent = `${l.length} produto${l.length === 1 ? '' : 's'}`;
    const tiers = ['ppplus', 'psd', 'pscf', 'ambos', 'b2b'].map((t) => [t, allP.filter((p) => val(p, t) > 0).length]).filter((x) => x[1]);
    $('m-vr-b').innerHTML = `
      <button type="button" class="m-vr-edit" data-vedit="1"><span>📋 <b>${allP.length} ${allP.length === 1 ? 'item' : 'itens'} neste envio</b></span><em>➕ Adicionar ou tirar ▸</em></button>
      <div class="m-vr-sec"><span>Preço para todos</span><div class="m-vr-seg">${tiers.map(([t, n]) => `<button type="button" data-vt="${t}" class="t-${t} ${st.tier === t ? 'on' : ''}">${TN[t]}${t === 'ppplus' ? `<small>${n} de ${allP.length}</small>` : ''}</button>`).join('')}</div>${allP.some((p) => ruleOf(p).hasRule) ? '' : '<div class="kgm-hint-xs">O PP+0,01 aparece depois de importar de novo a Tabela PE (.xlsx), que traz a regra de cada produto.</div>'}
      ${no.length ? `<div class="m-vr-warn">${st.tier === 'ppplus' ? `${allP.length - no.length} com PP+0,01. ⚠️ ${no.length} não ${no.length === 1 ? 'tem' : 'têm'} essa opção e ${no.length === 1 ? 'vai' : 'vão'} assim:` : `⚠️ ${no.length} sem preço ${TN[st.tier]}. O que fazer com ${no.length === 1 ? 'ele' : 'eles'}?`}<div class="m-vr-seg">${st.tier === 'ppplus' && no.some((p) => p.psd > 0) ? `<button type="button" data-vm="psd" class="${st.miss === 'psd' ? 'on' : ''}">Usar PSD (${no.filter((p) => p.psd > 0).length})</button>` : ''}<button type="button" data-vm="ask" class="${st.miss === 'ask' ? 'on' : ''}">"Sob consulta"</button>${noB2b && st.tier !== 'b2b' ? `<button type="button" data-vm="b2b" class="${st.miss === 'b2b' ? 'on' : ''}">Usar B2B (${noB2b})</button>` : ''}<button type="button" data-vm="out" class="${st.miss === 'out' ? 'on' : ''}">Não mandar</button></div></div>` : ''}</div>
      <div class="m-so-adj"><div class="m-so-adj-top"><span>Desconto / acréscimo em todos</span><b style="color:${st.adj < 0 ? '#34d399' : st.adj > 0 ? '#38bdf8' : '#94a3b8'}">${st.adj ? pctTxt(st.adj) : 'Sem ajuste'}</b></div>
        <div class="m-so-pills">${PILLS.map((v) => `<button type="button" class="kgm-qi-adj-pill${st.adj === v ? ' active' : ''}" data-pct="${v}" data-vpct="${v}">${v > 0 ? '+' + v : v}%</button>`).join('')}</div>
        <div class="m-so-custom"><div class="kgm-qi-adj-mode"><button type="button" class="kgm-qi-adj-sign${st.sign < 0 ? ' active-minus' : ''}" data-vsign="-1">- Desc.</button><button type="button" class="kgm-qi-adj-sign${st.sign > 0 ? ' active-plus' : ''}" data-vsign="1">+ Acrésc.</button></div><input class="kgm-qi-adj-inp" id="m-vr-pct" type="number" inputmode="decimal" min="0" max="300" step="0.5" value="${Math.abs(st.adj)}" aria-label="Percentual"><span class="kgm-hint-xs">%</span></div>
        ${st.adj < 0 ? `<label class="m-so-depor"><input type="checkbox" id="m-vr-depor" ${st.dePor ? 'checked' : ''}> Mostrar o preço antigo riscado</label>` : ''}${st.adj < 0 && st.tier === 'ppplus' ? '<div class="m-vr-warn">⚠️ Com desconto, o preço fica abaixo do piso PP+0,01 da regra.</div>' : ''}</div>
      ${estBox(l)}
      <div class="m-vr-sec"><span>Como mandar</span><div class="m-vr-seg is-fmt">${FMT.map(([k, a, b]) => `<button type="button" data-vf="${k}" class="${st.fmt === k ? 'on' : ''}">${a}<small>${b}</small></button>`).join('')}</div>
        ${st.fmt === 'fila' ? '<div class="kgm-hint-xs">Você escolhe o cliente no WhatsApp a cada produto, e o app já deixa o próximo pronto. O texto também fica copiado.</div>' : ''}${st.fmt === 'um' ? `<div class="kgm-hint-xs">Nome, código${estOn(l) ? ', preço e estoque' : ' e preço'} vão escritos em cada foto.</div>` : ''}
        ${st.fmt === 'um' || st.fmt === 'cat' || st.fmt === 'uma' ? `<label class="m-so-depor"><input type="checkbox" id="m-vr-lista" ${st.lista ? 'checked' : ''}> Mandar junto a lista em texto (nome, código e preço)</label>` : ''}
        ${st.fmt !== 'txt' && nSem() ? `<div class="m-vr-warn">📷 ${nSem() === l.length ? (l.length > 1 ? `Nenhum dos ${l.length} tem foto no app` : 'Este produto está sem foto no app') : `${nSem()} de ${l.length} sem foto`}: ${st.fmt === 'um' ? 'a imagem leva só nome, código e preço' : st.fmt === 'fila' ? 'vai só o texto' : 'entram em tabela, com nome, código e preço'}${nSem() < l.length ? ', por último' : ''}.${nSem() < l.length ? `<div class="m-vr-seg"><button type="button" data-vsf="1">Tirar ${nSem() === 1 ? 'o que está' : `os ${nSem()}`} sem foto</button></div>` : ''}</div>` : ''}${semOut.length ? `<div class="m-vr-warn">📷 ${semOut.length} sem foto fora deste envio.<div class="m-vr-seg"><button type="button" data-vsb="1">↩ Colocar de volta</button></div></div>` : ''}</div>
      <label class="m-vr-sec"><span>Título (opcional)</span><input class="kgm-input" id="m-vr-title" type="text" autocomplete="off" value="${esc(st.title)}" placeholder="Ex.: Fechaduras digitais"></label>
      <div class="m-vr-sec"><span>O que o cliente vai receber</span><div id="m-vr-prev" class="m-vr-prev"></div></div>`;
  }
  let semOut = []; // tirados pelo botão "Tirar os sem foto"
  const nSem = () => list().filter((p) => !A().foto(p.codigo)).length;
  function msg() { return st.fmt === 'txt' || st.lista || !files.length ? textAll(list()) : st.title.trim(); }
  function foot(state) {
    if (st.fmt === 'fila') { const k = list().length; $('m-vr-f').innerHTML = `<button type="button" class="m-vr-orc" data-vorc="1" ${k && st.tier !== 'ambos' ? '' : 'disabled'}>➕ Orçamento</button><button type="button" class="m-dock-send" data-vfila="1" ${k ? '' : 'disabled'}>▶ Começar (${k})</button>`; return; }
    const n = files.length; const parts = Math.ceil(n / PART); const lbl = state === 'wait' ? '⏳ Montando…' : state === 'err' ? '❌ Não deu para montar' : !n ? '📤 Enviar lista' : parts > 1 ? `📤 Enviar parte ${part + 1} de ${parts}` : `📤 Enviar ${n} image${n === 1 ? 'm' : 'ns'}`;
    $('m-vr-f').innerHTML = `<button type="button" class="m-vr-orc" data-vorc="1" ${list().length && st.tier !== 'ambos' ? '' : 'disabled'}>➕ Orçamento</button><button type="button" class="m-dock-send" data-vgo="1" ${state || !list().length ? 'disabled' : ''}>${lbl}</button>`;
  }
  // as imagens ficam prontas antes do toque em Enviar (o iPhone só abre o compartilhamento logo após o toque)
  async function build() {
    const my = ++gen; const l = list(); files = []; part = 0; freeThumbs(); const pv = $('m-vr-prev');
    if (st.fmt === 'fila') { foot(); pv.innerHTML = l.length ? bubble(l[0], '', st.est) + (l.length > 1 ? `<div class="kgm-hint-xs">E assim com os outros ${l.length - 1}, um de cada vez.</div>` : '') : ''; return; }
    if (st.fmt !== 'txt' && l.length) {
      foot('wait'); pv.innerHTML = '<div class="kgm-hint-xs">⏳ Montando as imagens…</div>';
      try { const r = await makePages(l, my); if (!r || my !== gen) return; files = r; } catch (e) { if (my === gen) { foot('err'); pv.innerHTML = '<div class="kgm-hint-xs">Não consegui montar as imagens. Tente com menos produtos ou use 📝 Só texto.</div>'; } return; }
    }
    if (my !== gen || !$('m-vr')) return;
    thumbs = files.map((f) => URL.createObjectURL(f)); const t = msg();
    pv.innerHTML = (small ? `<div class="m-vr-warn">⚠️ Com ${l.length} produtos numa imagem só, as letras ficam pequenas no WhatsApp. Melhor tirar alguns ou dividir em imagens.<div class="m-vr-seg"><button type="button" data-vf="cat">🖼️ Dividir (6 por imagem)</button></div></div>` : '') + (thumbs.length ? `${thumbs.length > 1 ? `<div class="kgm-hint-xs"><b id="m-vr-pos">1</b> de ${thumbs.length} · deslize para o lado</div>` : ''}<div class="m-vr-imgs">${thumbs.map((u, i) => `<figure>${st.fmt === 'um' && l[i] && !A().foto(l[i].codigo) ? '<div class="m-vr-ph">📷 <b>Aqui entra a foto do produto</b><small>Este item está sem foto no app. O cliente recebe só a parte de baixo.</small></div>' : ''}<img src="${u}" alt=""></figure>`).join('')}</div>` : '') + (t ? `<pre class="m-share-text">${esc(t.length > 700 ? t.slice(0, 700) + '…' : t)}</pre>` : '');
    const box = pv.querySelector('.m-vr-imgs'); if (box) box.onscroll = () => { const e = $('m-vr-pos'); if (e) e.textContent = Math.min(thumbs.length, Math.round(box.scrollLeft / (box.scrollWidth / thumbs.length)) + 1); };
    foot();
  }
  /* ---------- 👆 uma por vez: foto + texto na legenda; ao voltar do WhatsApp o próximo já está pronto ---------- */
  const QK = 'copc_vr_fila'; // guardada: o iPhone pode fechar o app enquanto o WhatsApp está aberto
  let fila = null; // { items: [{ c: código, t: texto, s: enviado }], i, ok, at }
  const wa = (t) => esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/~([^~\n]+)~/g, '<s>$1</s>');
  const capOf = (p) => { const k = tierOf(p); return k ? A().oneText(p, k, st.adj, st.dePor && st.adj < 0) : `*${p.resumo}*${p.cat ? '' : `\nCód.: ${p.codigo}`}\n💰 Sob consulta`; };
  const estCap = (p, t, mode) => [t || capOf(p), p && estTxt(p, mode)].filter(Boolean).join('\n');
  const bubble = (p, t, mode) => { const f = A().foto(p.codigo); return `<div class="m-vr-bub">${f ? `<img src="${f}" alt="">` : ''}<div>${wa(estCap(p, t, mode))}</div></div>`; };
  function saveFila() { try { if (fila) localStorage.setItem(QK, JSON.stringify(fila)); else localStorage.removeItem(QK); } catch (_) {} filaBar(); }
  function loadFila() { try { const f = JSON.parse(localStorage.getItem(QK)); if (f && Array.isArray(f.items) && f.i < f.items.length && Date.now() - f.at < 12 * 3600000) fila = f; else localStorage.removeItem(QK); } catch (_) {} filaBar(); }
  function filaBar() {
    let b = $('m-vr-cont'); if (!b) { b = document.createElement('div'); b.id = 'm-vr-cont'; b.className = 'm-vr-cont'; $('m-results').before(b); }
    b.hidden = !fila; if (fila) b.innerHTML = `<button type="button" data-qgo="1">▶ Continuar envio: ${fila.i + 1} de ${fila.items.length}</button><button type="button" data-qend="1" aria-label="Encerrar envio">✕</button>`;
  }
  function openFila() {
    gen++; $('m-vr')?.remove(); const m = document.createElement('div'); m.id = 'm-vr'; m.className = 'm-sg m-vr';
    m.innerHTML = '<div class="m-sg-head"><div class="m-sg-top"><b id="m-vr-h"></b><button type="button" class="m-lp-x" data-qx="1">✕ Fechar</button></div><div class="m-vr-bar2"><i id="m-vr-pg"></i></div></div><div class="m-sg-body" id="m-vr-b"></div><div class="m-vr-foot" id="m-vr-f"></div>';
    document.body.appendChild(m); m.addEventListener('click', filaClick); drawFila();
  }
  function drawFila() {
    const n = fila.items.length; const it = fila.items[fila.i];
    $('m-vr-pg').style.width = `${Math.round(fila.i / n * 100)}%`; $('m-vr-b').scrollTop = 0;
    if (!it) { $('m-vr-h').textContent = 'Envio concluído'; $('m-vr-b').innerHTML = `<div class="m-vr-done">✅<b>${fila.ok} de ${n} enviados</b>${fila.ok < n ? `<small>${n - fila.ok} pulados</small>` : ''}</div>`; $('m-vr-f').innerHTML = '<button type="button" class="m-dock-send" data-qdone="1">✔ Concluir</button>'; return; }
    const p = A().byCod(it.c); const nx = fila.items[fila.i + 1]; const np = nx && A().byCod(nx.c);
    $('m-vr-h').textContent = `Produto ${fila.i + 1} de ${n}`;
    $('m-vr-b').innerHTML = `${p ? bubble(p, it.t, fila.est) : `<div class="m-vr-bub"><div>${wa(it.t)}</div></div>`}${np ? `<div class="kgm-hint-xs">Próximo: ${esc(np.resumo)}</div>` : '<div class="kgm-hint-xs">É o último.</div>'}${p && estTxt(p, fila.est) && E().stamp().old ? `<div class="m-so-old">⚠️ Estoque do relatório de ${esc(E().stamp().txt)}. Confira no sistema antes de enviar.</div>` : ''}`;
    $('m-vr-f').innerHTML = `<button type="button" class="m-vr-orc" data-qback="1" ${fila.i ? '' : 'disabled'} aria-label="Anterior">‹</button><button type="button" class="m-vr-orc" data-qskip="1">Pular</button><button type="button" class="m-dock-send" data-qsend="1">📤 Enviar este</button>`;
  }
  async function filaClick(e) {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.qx) { $('m-vr').remove(); filaBar(); return; }
    if (d.qdone) { fila = null; saveFila(); $('m-vr').remove(); return; }
    if (d.qback) { fila.i--; if (fila.items[fila.i].s) { fila.items[fila.i].s = 0; fila.ok--; } saveFila(); drawFila(); return; }
    if (d.qskip) { fila.i++; saveFila(); drawFila(); return; }
    if (d.qsend) {
      const it = fila.items[fila.i]; const f = A().foto(it.c); const t = estCap(A().byCod(it.c), it.t, fila.est); b.disabled = true;
      const ok = await A().share({ files: f ? [A().toFile(f, `${it.c}.jpg`)] : [], text: t, preview: f ? [f] : [] });
      if (ok === 'panel') { $('m-vr')?.remove(); return; }
      if (ok === 'sent') { it.s = 1; fila.ok++; fila.i++; saveFila(); }
      if ($('m-vr')) drawFila();
    }
  }
  function startFila() { fila = { items: list().map((p) => ({ c: p.codigo, t: capOf(p) })), i: 0, ok: 0, at: Date.now(), est: st.est }; /* o estoque é lido na hora de cada envio */ saveFila(); close(); leave(); openFila(); }

  async function onClick(e) {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.vx) { if (ed && picked.size) endEdit(); else { close(); redraw(); } return; }
    if (d.vsf) { semOut = list().filter((p) => !A().foto(p.codigo)).map((p) => p.codigo); semOut.forEach((c) => picked.delete(c)); redraw(); draw(); build(); return; }
    if (d.vsb) { semOut.forEach((c) => picked.add(c)); semOut = []; redraw(); draw(); build(); return; }
    if (d.vest) { st.est = d.vest; try { localStorage.setItem('copc_send_est', JSON.stringify(st.est)); } catch (_) {} draw(); build(); return; }
    if (d.vez) { const z = list().filter((p) => E().state(p.codigo) === 'zero').map((p) => p.codigo); estOut.push(...z); z.forEach((c) => picked.delete(c)); redraw(); draw(); build(); return; }
    if (d.vezb) { estOut.forEach((c) => picked.add(c)); estOut = []; redraw(); draw(); build(); return; }
    if (d.vedit) { semOut = []; estOut = []; openEdit(); return; }
    if (d.vedok) { endEdit(); return; }
    if (d.ved) { if (picked.has(d.ved)) picked.delete(d.ved); else { picked.add(d.ved); if (!ed.all.includes(d.ved)) ed.all.unshift(d.ved); } $('m-vr-el').innerHTML = edList(); edCount(); return; }
    if (d.vgo) {
      const parts = Math.max(1, Math.ceil(files.length / PART)); const fs = files.slice(part * PART, (part + 1) * PART); const txt = part === 0 ? msg() : '';
      const ok = await A().share({ files: fs, text: txt, preview: thumbs.slice(part * PART, (part + 1) * PART) });
      if (ok === 'sent' && part + 1 < parts) { part++; foot(); return; }
      if (ok === 'sent') { close(); leave(); } else if (ok === 'panel') { const el = $('m-vr'); if (el) el.remove(); gen++; }
      return;
    }
    if (d.vfila) { startFila(); return; }
    if (d.vorc) {
      let n = 0, skip = 0; list().forEach((p) => { const k = tierOf(p); if (!k) { skip++; return; } if (A().addFromSheet(p.codigo, k, 1, st.adj, true)) n++; else skip++; });
      close(); leave(); A().refresh(); A().openTab('quote'); A().toast(`✅ ${n} produto${n === 1 ? '' : 's'} no orçamento${skip ? ` · ${skip} sem preço ficaram de fora` : ''}. Ajuste as quantidades.`, !n); return;
    }
    if (d.vt) { st.tier = d.vt; if (d.vt === 'ppplus') st.miss = 'psd'; else if (st.miss === 'psd') st.miss = 'ask'; if (d.vt === 'b2b' && st.miss === 'b2b') st.miss = 'ask'; } else if (d.vm) st.miss = d.vm; else if (d.vf) st.fmt = d.vf;
    else if (d.vpct !== undefined) { st.adj = Number(d.vpct); if (st.adj) st.sign = st.adj < 0 ? -1 : 1; } else if (d.vsign) { st.sign = Number(d.vsign); st.adj = D.clampItemAdjPct(st.sign * Math.abs(st.adj)); } else return;
    draw(); build();
  }
  function onChange(e) {
    const t = e.target;
    if (t.id === 'm-vr-pct') st.adj = D.clampItemAdjPct(st.sign * Math.max(0, parseFloat(String(t.value || '0').replace(',', '.')) || 0));
    else if (t.id === 'm-vr-depor') st.dePor = t.checked; else if (t.id === 'm-vr-lista') st.lista = t.checked;
    else if (t.id === 'm-vr-title') { st.title = t.value; build(); return; } else return;
    draw(); build();
  }
  function leave() { st = null; on = false; fam = ''; picked = new Set(); redraw(); }

  $('m-results').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.von !== undefined) { if (d.von === '1') { on = true; redraw(); } else leave(); return; }
    if (d.vfams) { openFams(); return; }
    if (d.vfamx) { fam = ''; redraw(); return; }
    if (d.vp !== undefined) { if (picked.has(d.vp)) picked.delete(d.vp); else picked.add(d.vp); const y = window.scrollY; redraw(); window.scrollTo(0, y); return; }
    if (d.vall !== undefined) { visible(cur.hits).forEach((p) => { if (d.vall === '1') picked.add(p.codigo); else picked.delete(p.codigo); }); redraw(); return; }
    if (d.vfoto) { onlyPhoto = !onlyPhoto; redraw(); return; }
    if (d.vexpo) { noExpo = !noExpo; redraw(); return; }
    if (d.vmore) { shownMax += 60; redraw(); }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#m-vr-dock button'); if (!b) return;
    if (b.dataset.vclear) { st = null; picked = new Set(); redraw(); } else if (b.dataset.vsend) open(); else if (b.dataset.vlist) { open(); if (st && $('m-vr')) openEdit(); }
  });
  document.addEventListener('click', (e) => { const b = e.target.closest('#m-vr-cont button'); if (!b) return; if (b.dataset.qgo) openFila(); else { fila = null; saveFila(); } });
  loadFila();
  window.COP_varios = { render, isOn: () => on, newQuery: () => { fam = ''; } };
})();
