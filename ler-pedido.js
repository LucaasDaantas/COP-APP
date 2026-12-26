/* Vendaliado no celular — 🔍 Ler pedido do cliente (igual ao "🔍 Ler chat" da extensão)
   1) Mensagem colada  2) Texto copiado de foto/print (Texto ao Vivo do iPhone)  3) Foto lida pela IA (Gemini, chave só no celular)
   A) várias opções quando o item bate com mais de um produto  B) lembra a escolha para a próxima vez */
(function () {
  'use strict';
  const API = () => window.COP_api;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const LEARN_KEY = 'copc_learned';
  const AI_KEY = 'copc_ai_key';
  let lpToastT;
  function toast(msg, isErr) {
    const box = $('m-lp');
    if (!box || box.hidden) { API().toast(msg, isErr); return; }
    const t = $('m-lp-toast'); t.textContent = msg; t.className = 'm-lp-toast' + (isErr ? ' is-err' : ''); t.hidden = false;
    clearTimeout(lpToastT); lpToastT = setTimeout(() => { t.hidden = true; }, 4000);
  }
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  /* ---------- quantidade + descrição (mesmas regras da extensão) ---------- */
  const WORD_NUMBERS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, 'três': 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100 };
  const WORD_NUM_RE = new RegExp(`^(${Object.keys(WORD_NUMBERS).join('|')})\\s+(.+)$`, 'i');
  function isLeadingTechSpec(str) {
    const s = String(str || '').trim();
    if (!s) return false;
    if (/^\d+\s*\/\s*\d+\b/.test(s)) return true;
    if (/^\d+[.,]\d+/.test(s)) return true;
    if (/^\d+(?:[.,]\d+)?\s*[x×]\s*\d+/i.test(s)) return true;
    return /^\d+(?:[.,]\d+)?\s*(?:v|vac|vdc|va|kva|w|kw|a|ma|ah|mah|mp|k|gb|tb|mb|ghz|mhz|khz|hz|awg|mm|cm|pol|polegadas?|["']|db|dbi|rpm|kg|g|ml|l|cat\d)\b/i.test(s);
  }
  function sanitizeItem(rawDesc, rawQty = 1) {
    let qty = Math.max(1, parseInt(rawQty, 10) || 1);
    let desc = String(rawDesc || '').replace(/\s+/g, ' ').replace(/^[\-\*•▪►➤✅☑️🔹🔸➡️👉]+\s*/u, '').trim();
    if (!desc) return null;
    const mOrd = desc.match(/^\d{1,3}\s*[°ºª]\s*(?:[-–—.):\/]\s*)?(.+)$/);
    if (mOrd && /[a-zA-ZÀ-ÿ]/.test(mOrd[1])) desc = mOrd[1].trim();
    const mItem = desc.match(/^(?:itens|item|n[°ºª.]?|#)\s*\d{1,3}\s*(?:[-–—.):\/]\s*|\s+)(.+)$/i);
    if (mItem && /[a-zA-ZÀ-ÿ]/.test(mItem[1])) desc = mItem[1].trim();
    const mDouble = desc.match(/^\d{1,3}\s*(?:\.|[)]|[-–—])\s*(.+)$/);
    if (mDouble) {
      const rest = mDouble[1].trim();
      const restStartsWithQty = (!isLeadingTechSpec(rest) && /^\d{1,4}(?:\s*(?:[x×]|un\.?|und\.?|p[cç]s?\.?)(?=\s|[-–—.):\/]|$)|\s+[a-zA-ZÀ-ÿ])/i.test(rest)) || WORD_NUM_RE.test(rest);
      if (restStartsWithQty) desc = rest;
    }
    if (!isLeadingTechSpec(desc)) {
      const mUnitPhrase = desc.match(/^(\d{1,4})\s+((?:metros?|mts?\.?|caixas?|cxs?\.?|rolos?|pacotes?|pcts?\.?|kits?|pares?|barras?|tubos?|bobinas?)\s+(?:de\s+|da\s+|do\s+|dos\s+|das\s+)?[a-zA-ZÀ-ÿ].+)$/i);
      const mSuffixed = !mUnitPhrase ? desc.match(/^(\d{1,4})\s*(?:(?:[x×]|un\.?|und\.?|unid\.?|unidades?|p[cç]s?\.?|pe[cç]as?)(?=\s|[-–—.):\/])|\.|[-–—)])\s*(.+)$/i) : null;
      const mNumSpace = !mUnitPhrase && !mSuffixed ? desc.match(/^(\d{1,4})\s+(.+)$/) : null;
      const mLead = mUnitPhrase || mSuffixed || mNumSpace;
      if (mLead) {
        const n = parseInt(mLead[1], 10);
        const rest = (mLead[2] || '').replace(/^[-–—.):\/\s]+/, '').trim();
        if (n > 0 && n <= 9999 && /[a-zA-ZÀ-ÿ]/.test(rest) && (qty <= 1 || qty === n)) { qty = n; desc = rest; }
      } else {
        const mWord = desc.match(WORD_NUM_RE);
        if (mWord) {
          const wNum = WORD_NUMBERS[mWord[1].toLowerCase()];
          const rest = (mWord[2] || '').trim();
          if (wNum && /[a-zA-ZÀ-ÿ]/.test(rest) && (qty <= 1 || qty === wNum)) { qty = wNum; desc = rest; }
        }
      }
    }
    if (qty <= 1) {
      const mEnd =
        desc.match(/^(.+?)\s*(?:[-–—,|/]\s*)?\(?\b(?:qtde?|qtd|quant(?:idade)?)\b\.?\s*[:=]?\s*(\d{1,4})\s*(?:[x×]|un\.?|und\.?|p[cç]s?\.?|cx\.?|rolos?)?\s*\)?$/i) ||
        desc.match(/^(.+?)\s*\(\s*(?:[x×]\s*(\d{1,4})|(\d{1,4})\s*(?:[x×]|un\.?|und\.?|p[cç]s?\.?)?)\s*\)$/i) ||
        desc.match(/^(.+?)\s*(?:[-–—,|]\s*|\s+)(\d{1,4})\s*(?:un\.?|und\.?|unid\.?|p[cç]s?\.?|pe[cç]as?|cx\.?|rolos?)$/i) ||
        desc.match(/^(.+?)\s+[x×]\s*(\d{1,4})$/i);
      if (mEnd) {
        const left = mEnd[1].replace(/[-–—,|/\s]+$/, '').trim();
        const n = parseInt(mEnd[2] || mEnd[3], 10);
        if (n > 0 && n <= 9999 && /[a-zA-ZÀ-ÿ]/.test(left)) { qty = n; desc = left; }
      }
    }
    desc = desc.replace(/\s+/g, ' ').trim();
    return desc ? { qty: Math.max(1, qty), desc } : null;
  }

  const NOISE_RE = /^(oi+|ol[áa]+|bom\s*dia|boa\s*tarde|boa\s*noite|tudo\s*bem\??|blz|beleza|ok+|okay|obrigad[oa]|valeu+|vlw|show|perfeito|fechado|certo|combinado|sim|n[ãa]o|pode\s*sim|t[áa]\s*bom|t[áa]\s*certo|joia|top|massa|legal|entendi|aguardo|manda|envia|passa\s*a[ií])[\s!.?👍🙏🤝]*$/i;
  const ASK_RE = /^(me\s+)?(manda|passa|faz|faça|preciso|gostaria|quero|qual|quanto|tem|teria|voc[eê]s?\s+tem|cota[çc][aã]o|or[çc]amento|segue|pre[çc]o)\b[^0-9]*[:?]?$/i;

  // Texto colado (mensagem do WhatsApp ou texto copiado de foto) → itens
  function parseText(text) {
    const out = [];
    String(text || '')
      .replace(/\r/g, '')
      .split(/\n|;|\s+[•·]\s+/)
      .forEach((raw) => {
        let line = raw
          .replace(/^\s*\[\d{1,2}:\d{2}(?:,\s*[\d/]+)?\]\s*[^:]{1,40}:\s*/, '') // "[08:12, 21/12/2026] Fulano: "
          .replace(/^\s*\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}\s*-\s*[^:]{1,40}:\s*/, '') // "21/12/2026 08:12 - Fulano: "
          .replace(/\s+\d{1,2}:\d{2}\s*$/, '')
          .trim();
        if (!line || !/[a-zA-ZÀ-ÿ]/.test(line)) return;
        if (NOISE_RE.test(line) || ASK_RE.test(line)) return;
        if (line.length > 160) return;
        const it = sanitizeItem(line, 1);
        if (it && it.desc.length >= 2) out.push(it);
      });
    return out;
  }

  /* ---------- achar na Tabela PE ---------- */
  const STOP = new Set(['de', 'da', 'do', 'das', 'dos', 'com', 'c', 'p', 'para', 'pra', 'e', 'a', 'o', 'em', 'un', 'und', 'unid', 'unidade', 'unidades', 'pc', 'pcs', 'peca', 'pecas', 'x', 'cx', 'kit', 'intelbras', 'mais', 'tipo', 'modelo', 'cor']);
  const compact = (s) => norm(s).replace(/[^a-z0-9]/g, '');
  function tokens(desc) {
    return norm(desc).replace(/[^a-z0-9/.,]+/g, ' ').split(' ').map((t) => t.replace(/^[.,]+|[.,]+$/g, '')).filter((t) => t && !STOP.has(t));
  }
  function productIndex(p) {
    if (!p._ix) p._ix = { s: ' ' + norm(p.resumo + ' ' + (p.descricao || '')).replace(/[^a-z0-9/.,]+/g, ' ') + ' ', c: compact(p.resumo), n: ' ' + norm(p.resumo).replace(/[^a-z0-9/.,]+/g, ' ') + ' ' };
    return p._ix;
  }
  function findCandidates(desc, limit = 6) {
    const products = API().getProducts();
    if (!products.length) return [];
    const toks = tokens(desc);
    if (!toks.length) return [];
    const cdesc = compact(desc);
    const exact = products.find((p) => toks.includes(String(p.codigo).toLowerCase()));
    // pares "vhd 1220" também valem grudados ("vhd1220")
    const pairs = [];
    for (let i = 0; i < toks.length - 1; i++) if (/[a-z]/.test(toks[i]) && /\d/.test(toks[i + 1])) pairs.push(toks[i] + toks[i + 1]);
    const scored = [];
    for (const p of products) {
      const ix = productIndex(p);
      let sc = 0, hitDigits = 0, needDigits = 0;
      for (const t of toks) {
        const w = /\d/.test(t) ? 3 : t.length <= 2 ? 0.5 : 1;
        if (/\d/.test(t)) needDigits++;
        const isNum = /^\d+$/.test(t);
        const hit = ix.s.includes(' ' + t + ' ') ? 1
          : isNum ? (new RegExp('(^|[^0-9])' + t + '([^0-9]|$)').test(ix.s) ? 0.8 : 0) // número só vale inteiro (1104 ≠ 4581104)
          : ix.s.includes(t) ? 0.6 : ix.c.includes(t) ? 0.5 : 0;
        if (hit && /\d/.test(t)) hitDigits++;
        sc += w * hit;
        if (hit && ix.n.includes(' ' + t + ' ')) sc += w * 0.5; // está no nome do produto (vale mais que só na descrição)
      }
      for (const pr of pairs) if (ix.c.includes(pr)) sc += 3;
      if (cdesc.length >= 6 && ix.c.includes(cdesc)) sc += 4;
      if (needDigits && !hitDigits) sc *= 0.35; // pediu um modelo/medida e o produto não tem
      if (sc > 0) scored.push({ p, sc });
    }
    scored.sort((a, b) => b.sc - a.sc || (a.p.resumo.length - b.p.resumo.length));
    const list = scored.slice(0, limit).map((x) => ({ codigo: x.p.codigo, sc: x.sc }));
    if (exact) return [{ codigo: exact.codigo, sc: 99 }, ...list.filter((x) => x.codigo !== exact.codigo)].slice(0, limit);
    return list;
  }
  const learnKey = (desc) => norm(desc).replace(/[^a-z0-9]+/g, ' ').trim();
  function getLearned() { return lsGet(LEARN_KEY, {}); }

  function buildRows(items) {
    const learned = getLearned();
    const byCod = (c) => API().byCod(c);
    return items.map((it, i) => {
      const cands = findCandidates(it.desc);
      const lk = learnKey(it.desc);
      let chosen = '', how = '';
      if (learned[lk] && byCod(learned[lk])) {
        chosen = learned[lk]; how = 'learned';
        if (!cands.some((c) => c.codigo === chosen)) cands.unshift({ codigo: chosen, sc: 99 });
      } else if (cands.length) {
        const a = cands[0].sc, b = cands[1] ? cands[1].sc : 0;
        if (a >= 99 || (a >= 3 && a >= b * 1.35)) { chosen = cands[0].codigo; how = 'auto'; }
        else how = 'many';
      } else how = 'none';
      return { id: 'r' + Date.now().toString(36) + i, qty: it.qty, desc: it.desc, cands, chosen, how, on: true, q: '' };
    });
  }

  /* ---------- tela ---------- */
  const ROWS_KEY = 'copc_lp_rows';
  let rows = lsGet(ROWS_KEY, []);
  function saveRows() { lsSet(ROWS_KEY, rows); refreshReopen(); }
  function pending() { return rows.filter((r) => !r.launched); }
  function refreshReopen() {
    const b = $('m-lp-reopen'); if (!b) return;
    const n = pending().length;
    b.hidden = !n;
    b.innerHTML = n ? `<span class="m-ro-ic" aria-hidden="true">📋</span><span class="m-ro-tx"><b>Pedido do cliente</b><small>${n} ite${n === 1 ? 'm' : 'ns'} para lançar</small></span><span class="m-ro-go">Abrir</span>` : '';
  }
  function lpInfo(r) { return { id: r.id, qty: Math.max(1, parseInt(r.qty, 10) || 1), desc: r.desc, pos: rows.indexOf(r) + 1, total: rows.length }; }
  // próximo item ainda não lançado, depois do atual (dá a volta)
  function nextAfter(id) {
    const i = rows.findIndex((r) => r.id === id);
    for (let k = 1; k <= rows.length; k++) { const r = rows[(i + k) % rows.length]; if (r && !r.launched && r.id !== id) return lpInfo(r); }
    return null;
  }
  function launched(id, cod, tier) {
    const r = rows.find((x) => x.id === id); if (!r) return null;
    r.launched = { cod: cod || '', tier: tier || '' };
    if (cod) { const learned = getLearned(); learned[learnKey(r.desc)] = cod; lsSet(LEARN_KEY, learned); r.chosen = cod; } // B) lembra
    const nx = nextAfter(id);
    if (!nx) rows = [];
    saveRows();
    return nx;
  }
  function startBusca(r) { close(); API().startLp(lpInfo(r)); }
  let photos = []; // dataURLs (já recortadas/giradas)
  let origs = [];  // fotos como vieram (para ↺ Voltar ao original)
  let edits = [];  // { rot, box } de cada foto recortada
  let cropQueue = []; // fotos novas que abrem o recorte sozinhas, uma depois da outra
  let busy = false;
  let mode = 'msg';

  // preço escolhido para o pedido; no PP+0,01, quem não tem essa opção vai com PSD
  let tier = '';
  const curTier = () => tier || API().currentTier();
  function tierFor(cod) { const t = API().tierPrices(cod); if (!t) return ''; const w = curTier(); return t.prices[w] > 0 ? w : t.prices.psd > 0 ? 'psd' : t.prices.pscf > 0 ? 'pscf' : t.prices.b2b > 0 ? 'b2b' : ''; }
  function tierLabel() { return API().tierName(curTier()); }
  function priceOf(cod) { const t = tierFor(cod); return t ? API().tierPrices(cod).prices[t] : 0; }
  function tierSeg() {
    const ch = pending().filter((r) => r.on && r.chosen); const n = ch.filter((r) => { const t = API().tierPrices(r.chosen); return t && t.prices.ppplus > 0; }).length;
    return `<div class="m-tseg m-lp-tseg">${[['ppplus', n ? `${n} de ${ch.length}` : 'nenhum tem'], ['psd', 'revenda'], ['pscf', 'consumidor']].map(([t, h]) => `<button type="button" data-lpt="${t}" class="t-${t}${curTier() === t ? ' on' : ''}" ${t === 'ppplus' && !n && curTier() !== t ? 'disabled' : ''}>${API().tierName(t)}<small>${h}</small></button>`).join('')}</div>${curTier() === 'ppplus' && n < ch.length ? `<div class="kgm-hint-xs">${ch.length - n} sem PP+0,01: ${ch.length - n === 1 ? 'vai' : 'vão'} com PSD.</div>` : ''}`;
  }

  // escolher o produto: opções com foto, nome e preço (toque escolhe); busca ali mesmo
  const pickUi = {}; // { id da linha: { open: trocando, all: mostrar todas, q: busca } } só enquanto a tela está aberta
  const FIRST = 3;
  function optInner(p) {
    const A = API(); const f = A.foto(p.codigo); const pr = priceOf(p.codigo);
    return `${f ? `<img src="${f}" alt="">` : '<span class="m-lp-nof">sem foto</span>'}<span class="m-lp-oi"><b>${esc(p.resumo)}</b><small>Cód. ${esc(p.codigo)}</small><strong class="tx-${tierFor(p.codigo)}">${pr ? `${esc(A.tierName(tierFor(p.codigo)))} ${esc(A.brl(pr))}` : 'sem preço'}</strong></span>`;
  }
  function optsHtml(r) {
    const ui = pickUi[r.id] || {}; const q = String(ui.q || '').trim();
    const list = (q ? findCandidates(q, 8) : r.cands).map((c) => API().byCod(c.codigo)).filter(Boolean);
    if (!list.length) return q ? '<div class="m-lp-chosen">Nada com esse nome na Tabela.</div>' : '';
    const show = q || ui.all ? list : list.slice(0, FIRST);
    return show.map((p) => `<button type="button" class="m-lp-pick${p.codigo === r.chosen ? ' is-on' : ''}" data-pick="${r.id}" data-cod="${esc(p.codigo)}">${optInner(p)}</button>`).join('') +
      (show.length < list.length ? `<button type="button" class="m-lp-more" data-more="${r.id}">Ver mais ${list.length - show.length} opç${list.length - show.length === 1 ? 'ão' : 'ões'}</button>` : '');
  }

  function rowHtml(r) {
    const A = API();
    if (r.launched) {
      const lp = r.launched.cod ? A.byCod(r.launched.cod) : null;
      return `<div class="m-lp-row is-done" data-row="${r.id}"><div class="m-lp-desc"><b>${r.qty}×</b> “${esc(r.desc)}” <span class="m-lp-badge is-ok">✅ lançado</span><div class="m-lp-chosen">${lp ? esc(lp.resumo) + ' · ' + esc(r.launched.tier ? API().tierName(r.launched.tier) : '') : '✏️ sem preço (digite no Orç.)'}</div></div></div>`;
    }
    const p = r.chosen ? A.byCod(r.chosen) : null;
    const ui = pickUi[r.id] || {};
    const badge = r.how === 'learned' && r.chosen ? '<span class="m-lp-badge is-learned">🧠 lembrado</span>'
      : r.how === 'many' && !r.chosen ? `<span class="m-lp-badge is-many">⚠️ escolha o produto</span>`
      : r.how === 'none' && !r.chosen ? '<span class="m-lp-badge is-none">❌ não achei na Tabela PE</span>'
      : r.how === 'picked' && r.chosen ? '<span class="m-lp-badge is-ok">👆 escolhido</span>'
      : r.chosen ? '<span class="m-lp-badge is-ok">✅ achado</span>' : '';
    return `<div class="m-lp-row${r.on ? '' : ' is-off'}" data-row="${r.id}">
      <div class="m-lp-top">
        <label class="m-lp-check"><input type="checkbox" data-on="${r.id}"${r.on ? ' checked' : ''}></label>
        <input class="m-lp-qty" data-qty="${r.id}" type="text" inputmode="numeric" value="${r.qty}" aria-label="Quantidade">
        <div class="m-lp-desc">“${esc(r.desc)}” ${badge}</div>
      </div>
      ${!r.on ? '<div class="m-lp-chosen">Fora do orçamento.</div>'
        : p && !ui.open ? `<div class="m-lp-pick is-on t-${tierFor(p.codigo)}">${optInner(p)}<button type="button" class="m-lp-swap" data-swap="${r.id}"><span>🔄</span>Trocar</button></div>`
        : `<div class="m-lp-opts" data-opts="${r.id}">${optsHtml(r)}</div>
          <input class="kgm-input m-lp-q" data-q="${r.id}" type="search" enterkeyhint="search" placeholder="🔎 Procurar outro (nome ou código)" value="${esc(ui.q || '')}">
          ${p ? '' : '<div class="m-lp-chosen is-manual">✏️ Se não escolher, vai para o Orç. <b>sem preço</b>, com o nome que o cliente escreveu.</div>'}
          <button type="button" class="kgm-link m-lp-tobusca" data-busca="${r.id}">Abrir na aba Busca</button>`}
    </div>`;
  }

  function renderRows() {
    const box = $('m-lp-rows');
    if (!box) return;
    if (!rows.length) { box.innerHTML = ''; $('m-lp-foot').hidden = true; reading = true; renderEntry(); $('m-lp-copy-miss').hidden = true; $('m-lp-oneby').hidden = true; $('m-lp-clear').hidden = true; return; }
    const open = pending();
    const n = open.filter((r) => r.on).length;
    const nManual = open.filter((r) => r.on && !r.chosen).length;
    const many = open.filter((r) => !r.chosen && r.cands.length).length;
    const none = open.filter((r) => !r.chosen && !r.cands.length).length;
    const done = rows.length - open.length;
    box.innerHTML = `<div class="m-lp-sum">📋 ${rows.length} ite${rows.length === 1 ? 'm' : 'ns'} no pedido${done ? ` · ✅ ${done} lançado${done === 1 ? '' : 's'}` : ''} · 🎯 ${open.length - many - none} achados${many ? ` · ⚠️ ${many} para escolher` : ''}${none ? ` · ❌ ${none} não achados` : ''}</div>` + (open.length ? tierSeg() : '') + rows.map(rowHtml).join('');
    $('m-lp-oneby').hidden = !open.length;
    $('m-lp-clear').hidden = false;
    $('m-lp-foot').hidden = !open.length;
    renderEntry();
    $('m-lp-add').disabled = !n;
    $('m-lp-add').textContent = `➕ Adicionar ${n} ite${n === 1 ? 'm' : 'ns'} ao Orç. (${tierLabel()})${nManual ? ` · ${nManual} sem preço` : ''}`;
    $('m-lp-copy-miss').hidden = !(many + none);
  }

  // com a lista já lida, a parte de colar/foto fica recolhida num botão: a lista aparece logo no topo
  let reading = true;
  function renderEntry() {
    const min = !reading && rows.length > 0;
    $('m-lp').classList.toggle('is-list', min);
    $('m-lp-again').hidden = !min;
  }
  // iPhone: ao abrir o teclado, o Safari empurra a página e o topo (✕ Fechar) sumia. A janela segue a parte visível da tela.
  let pageY = 0;
  function fit() {
    const box = $('m-lp'); const v = window.visualViewport;
    if (box.hidden || !v) return;
    const kb = window.innerHeight - v.height > 120; // teclado aberto
    box.style.top = kb ? v.offsetTop + 'px' : ''; box.style.height = kb ? v.height + 'px' : ''; box.style.bottom = kb ? 'auto' : '';
  }

  // depois de escolher, o cartão encolhe: se ele ficou acima da parte visível, volta para ele
  function keepInView(id) {
    const sc = $('m-lp-scroll'); const el = sc.querySelector(`[data-row="${id}"]`); if (!el) return;
    const d = el.getBoundingClientRect().top - sc.getBoundingClientRect().top;
    if (d < 0) sc.scrollTop += d - 10;
  }

  function setMode(m) {
    mode = m;
    $('m-lp-tab-msg').classList.toggle('active', m === 'msg');
    $('m-lp-tab-photo').classList.toggle('active', m === 'photo');
    $('m-lp-msg').hidden = m !== 'msg';
    $('m-lp-photo').hidden = m !== 'photo';
    renderPhotoBox();
  }

  function renderPhotoBox() {
    const key = lsGet(AI_KEY, '');
    $('m-lp-photo-thumbs').innerHTML = photos.map((d, i) => `<div class="m-lp-thumb${edits[i] ? ' is-cut' : ''}"><img src="${d}" alt="" data-crop="${i}" title="Recortar ou girar">${edits[i] ? '<span class="m-lp-cut">✂️</span>' : ''}<button type="button" data-rmphoto="${i}" title="Tirar">✕</button></div>`).join('') +
      (photos.length ? '<div class="m-lp-thumb-hint">Toque na foto para ✂️ recortar ou 🔄 girar.</div>' : '');
    $('m-lp-photo-read').hidden = !photos.length;
    $('m-lp-photo-read').disabled = busy;
    $('m-lp-photo-read').textContent = busy ? '⏳ Lendo com a IA…' : `🤖 Ler ${photos.length > 1 ? `as ${photos.length} fotos` : 'a foto'} com a IA`;
    $('m-lp-nokey').hidden = !!key;
  }

  function open() {
    if (!API().getProducts().length) { toast('Importe a Tabela PE primeiro (📂 Importar em ⚙️ Ajustes).', true); return; }
    pageY = window.scrollY;
    $('m-lp').hidden = false;
    document.body.classList.add('m-lp-open');
    reading = !rows.length;
    setMode(mode);
    renderRows();
    $('m-lp-scroll').scrollTop = 0; fit();
  }
  function close() {
    if ($('m-lp').hidden) return;
    if (document.activeElement && $('m-lp').contains(document.activeElement)) document.activeElement.blur();
    $('m-lp').hidden = true; document.body.classList.remove('m-lp-open'); window.scrollTo(0, pageY);
  }

  // 📥 proposta enviada (tem "Cód." e preço): vai para a comparação com o preço de hoje
  function asProposal(res) {
    const R = window.COP_reabrir; if (!R || !res || !res.items || !res.items.length) return false;
    const priced = res.items.filter((it) => it.codigo && it.oldUnit > 0).length;
    if (priced < Math.max(1, Math.ceil(res.items.length / 2))) return false;
    close(); R.openWith(res); return true;
  }
  function readTyped() {
    if (asProposal(window.COP_reabrir && window.COP_reabrir.parseText($('m-lp-text').value))) { $('m-lp-text').value = ''; return; }
    const items = parseText($('m-lp-text').value);
    if (!items.length) { toast('Não achei produtos nesse texto. Cole a mensagem com a lista do cliente.', true); return; }
    rows = buildRows(items); saveRows();
    reading = false; $('m-lp-text').blur(); renderRows();
    $('m-lp-scroll').scrollTop = 0;
  }

  function resizeToDataUrl(file, maxSide = 2000) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, maxSide / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
        const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); };
      img.src = url;
    });
  }

  /* ---------- ✂️ recortar / 🔄 girar a foto antes da IA ---------- */
  let crop = null; // { i, rot, box:{x,y,w,h} (0..1 da foto girada), base }
  function loadImg(src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); }
  async function rotatedUrl(src, rot) {
    if (!rot) return src;
    const im = await loadImg(src);
    const cv = document.createElement('canvas');
    const side = rot % 180 !== 0;
    cv.width = side ? im.height : im.width; cv.height = side ? im.width : im.height;
    const g = cv.getContext('2d');
    g.translate(cv.width / 2, cv.height / 2); g.rotate(rot * Math.PI / 180); g.drawImage(im, -im.width / 2, -im.height / 2);
    return cv.toDataURL('image/jpeg', 0.9);
  }
  function cropEl() {
    let el = $('m-crop');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'm-crop'; el.className = 'm-crop'; el.hidden = true;
    el.innerHTML = `<div class="m-crop-top"><strong>✂️ Recortar foto <span id="m-crop-n"></span></strong><span>Arraste os cantos (ou o meio) para deixar só a lista de produtos.</span></div>
      <div class="m-crop-stage" id="m-crop-stage"><div class="m-crop-wrap" id="m-crop-wrap"><img id="m-crop-img" alt="" draggable="false"><div class="m-crop-box" id="m-crop-box"><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div></div></div>
      <div class="m-crop-bar"><button type="button" data-c="rot">🔄 Girar</button><button type="button" data-c="reset">↺ Original</button><button type="button" data-c="cancel">Cancelar</button><button type="button" data-c="ok" class="is-ok">✂️ Recortar</button></div>`;
    document.body.appendChild(el);
    el.querySelector('.m-crop-bar').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) cropAction(b.dataset.c); });
    const box = el.querySelector('#m-crop-box');
    let drag = null;
    box.addEventListener('pointerdown', (e) => {
      if (!crop) return;
      e.preventDefault();
      const wrap = $('m-crop-wrap').getBoundingClientRect();
      drag = { h: e.target.dataset.h || 'move', x0: e.clientX, y0: e.clientY, b0: { ...crop.box }, W: wrap.width, H: wrap.height };
      box.setPointerCapture(e.pointerId);
    });
    box.addEventListener('pointermove', (e) => {
      if (!drag || !crop) return;
      const dx = (e.clientX - drag.x0) / drag.W, dy = (e.clientY - drag.y0) / drag.H, b = { ...drag.b0 }, MIN = 0.08;
      const cl = (v, a, z) => Math.max(a, Math.min(z, v));
      if (drag.h === 'move') { b.x = cl(b.x + dx, 0, 1 - b.w); b.y = cl(b.y + dy, 0, 1 - b.h); }
      else {
        let x1 = b.x, y1 = b.y, x2 = b.x + b.w, y2 = b.y + b.h;
        if (drag.h.includes('w')) x1 = cl(x1 + dx, 0, x2 - MIN);
        if (drag.h.includes('e')) x2 = cl(x2 + dx, x1 + MIN, 1);
        if (drag.h.includes('n')) y1 = cl(y1 + dy, 0, y2 - MIN);
        if (drag.h.includes('s')) y2 = cl(y2 + dy, y1 + MIN, 1);
        b.x = x1; b.y = y1; b.w = x2 - x1; b.h = y2 - y1;
      }
      crop.box = b; drawBox();
    });
    const end = () => { drag = null; };
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
    window.addEventListener('resize', () => { if (crop) fitCrop(); });
    return el;
  }
  function drawBox() {
    const b = crop.box, box = $('m-crop-box');
    box.style.left = (b.x * 100) + '%'; box.style.top = (b.y * 100) + '%'; box.style.width = (b.w * 100) + '%'; box.style.height = (b.h * 100) + '%';
  }
  function fitCrop() {
    const st = $('m-crop-stage').getBoundingClientRect(), im = crop.base;
    const s = Math.min(st.width / im.width, st.height / im.height);
    const w = $('m-crop-wrap'); w.style.width = Math.floor(im.width * s) + 'px'; w.style.height = Math.floor(im.height * s) + 'px';
    drawBox();
  }
  async function showBase() {
    const url = await rotatedUrl(origs[crop.i], crop.rot);
    crop.base = await loadImg(url);
    $('m-crop-img').src = url;
    fitCrop();
  }
  async function openCrop(i) {
    if (!origs[i]) return;
    const el = cropEl();
    const ed = edits[i];
    crop = { i, rot: ed ? ed.rot : 0, box: ed ? { ...ed.box } : { x: 0, y: 0, w: 1, h: 1 }, base: null };
    $('m-crop-n').textContent = photos.length > 1 ? `· ${i + 1} de ${photos.length}` : '';
    el.hidden = false;
    document.body.classList.add('m-crop-open');
    await showBase();
  }
  function closeCrop() {
    const el = $('m-crop');
    if (el) el.hidden = true;
    document.body.classList.remove('m-crop-open');
    crop = null;
    renderPhotoBox();
    if (cropQueue.length) setTimeout(() => openCrop(cropQueue.shift()), 150);
  }
  async function cropAction(c) {
    if (!crop) return;
    if (c === 'cancel') { closeCrop(); return; }
    if (c === 'rot') { crop.rot = (crop.rot + 90) % 360; crop.box = { x: 0, y: 0, w: 1, h: 1 }; await showBase(); return; }
    if (c === 'reset') { crop.rot = 0; crop.box = { x: 0, y: 0, w: 1, h: 1 }; await showBase(); return; }
    if (c === 'ok') {
      const { i, rot, box } = crop, im = crop.base;
      const full = box.x < 0.005 && box.y < 0.005 && box.w > 0.99 && box.h > 0.99;
      if (!rot && full) { photos[i] = origs[i]; edits[i] = null; }
      else {
        const sx = Math.round(box.x * im.width), sy = Math.round(box.y * im.height), sw = Math.max(1, Math.round(box.w * im.width)), sh = Math.max(1, Math.round(box.h * im.height));
        const cv = document.createElement('canvas'); cv.width = sw; cv.height = sh;
        const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, sw, sh); g.drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh);
        photos[i] = cv.toDataURL('image/jpeg', 0.9);
        edits[i] = { rot, box: { ...box } };
      }
      closeCrop();
    }
  }

  /* ---------- IA (Gemini), mesmo pedido que a extensão faz ---------- */
  async function callGemini(key, images) {
    const n = images.length;
    const systemInstruction = `Você é um assistente comercial de uma distribuidora de segurança eletrônica, CFTV, redes, controle de acesso e energia Intelbras.
Sua única tarefa é ler ${n > 1 ? `as ${n} imagens enviadas` : 'a imagem enviada'} por um cliente (print de conversa, foto de papel, lista ou tabela de orçamento) e extrair TODOS os produtos solicitados em uma lista única.
Responda APENAS com um JSON válido no formato:
{"tipo":"pedido","empresa":"","solicitante":"","items":[{"qty":1,"desc":"descrição limpa do produto ou modelo","codigo":"","unit":0}]}

Regras:
0. Se a imagem for uma COTAÇÃO/PROPOSTA já montada (linhas com "Cód" e preço), use "tipo":"proposta", preencha "empresa" (o nome depois de "Empresa:", ou de "Cliente:" se não houver "Empresa:", sem o código entre parênteses), "solicitante" (o nome depois de "Solicitante:", se houver), "codigo" (número depois de "Cód") e "unit" (preço UNITÁRIO, não o subtotal, número com ponto decimal). Se for pedido do cliente, "tipo":"pedido" e deixe codigo "" e unit 0.
1. Ignore saudações ("Oi", "Bom dia", "Obrigado", "Beleza"), cabeçalhos/rodapés de documento, horários (ex: "11:17"), valores totais, serviços de mão de obra (a menos que pareça produto) e nomes de contato.
2. NUNCA confunda numeração/índice de lista ("1.", "2.", "3)", "1°", "2º", "Item 3") ou coluna "Item"/"Seq" de tabela com quantidade ("qty"). Ex.: em "2° 43 detector de fumaça", a quantidade é 43 (não 2) e desc é "detector de fumaça"; em "1. 10 curva 3/4", qty é 10 e desc é "curva 3/4".
3. Extraia a quantidade inteira real em "qty" (se não houver quantidade informada, use 1). Converta quantidades por extenso em número inteiro ("uma" -> 1, "duas" -> 2, "três" -> 3, "dez" -> 10).
4. Devolva "desc" LIMPO, sem repetir a numeração do item nem a quantidade no início ou no final da descrição.
5. Preserve fielmente códigos, modelos e medidas/especificações técnicas (ex: "3/4", "12V", "0,70", "2x1,5mm", "CIE 1060", "VHD-1220", "NOBREAK XNB 600VA 220V", "FONTE 5A 12V"). Nunca trate essas medidas ou códigos de modelo como quantidade.
6. Se houver mais de 1 imagem, junte os itens de todas as imagens na ordem em que aparecem (sem duplicar itens repetidos por sobreposição de print).
7. Se não houver nenhum produto legível, retorne {"items":[]}.`;
    const userPrompt = n > 1
      ? `Extraia todos os produtos e quantidades reais solicitados nestas ${n} imagens em uma única lista JSON {"items":[{"qty":1,"desc":"..."}]}. Não confunda numeração/índice de lista com quantidade.`
      : 'Extraia todos os produtos e quantidades reais solicitados nesta imagem e retorne somente o JSON {"items":[{"qty":1,"desc":"..."}]}. Não confunda numeração/índice de lista com quantidade.';
    const parts = [{ text: userPrompt }].concat(images.map((d) => ({ inlineData: { mimeType: (d.match(/^data:([^;]+);/) || [0, 'image/jpeg'])[1], data: d.replace(/^data:[^;]+;base64,/, '') } })));
    const models = ['gemini-2.5-flash', 'gemini-3.8-flash', 'gemini-3-flash-preview', 'gemini-2.5-flash-lite'];
    let lastErr = '';
    for (const m of models) {
      const generationConfig = { temperature: 0.25, maxOutputTokens: n > 1 ? 6144 : 4096, responseMimeType: 'application/json' };
      if (/^gemini-2\.5-/.test(m)) generationConfig.thinkingConfig = { thinkingBudget: 0 };
      let r;
      try {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig, system_instruction: { parts: [{ text: systemInstruction }] } })
        });
      } catch (e) { throw new Error('Sem internet para falar com a IA.'); }
      const body = await r.text();
      if (r.ok) {
        let data; try { data = JSON.parse(body); } catch (e) { data = null; }
        const txt = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts || []).map((p) => p.text || '').join('');
        return txt;
      }
      if (r.status === 400 && /API key not valid|API_KEY_INVALID/i.test(body)) throw new Error('A chave da IA não é válida. Confira em ⚙️ Configurações.');
      if (r.status === 401 || r.status === 403) throw new Error('A IA recusou a chave (sem permissão). Confira em ⚙️ Configurações.');
      if (r.status === 429) { lastErr = 'A IA está no limite de uso agora. Tente de novo em 1 minuto.'; continue; }
      lastErr = `A IA respondeu erro ${r.status}.`;
    }
    throw new Error(lastErr || 'Não consegui falar com a IA.');
  }
  function parseAiJson(raw) {
    const cleaned = String(raw || '').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const tryParse = (s) => { try { const o = JSON.parse(s); if (o && !Array.isArray(o)) parseAiJson.meta = { tipo: o.tipo || '', empresa: o.empresa || '', solicitante: o.solicitante || '' }; return Array.isArray(o && o.items) ? o.items : Array.isArray(o) ? o : null; } catch (e) { return null; } };
    let arr = tryParse(cleaned);
    if (!arr) { const m = cleaned.match(/\{[\s\S]*\}/); if (m) arr = tryParse(m[0]); }
    if (!arr) { const m = cleaned.match(/\[[\s\S]*\]/); if (m) arr = tryParse(m[0]); }
    return arr || [];
  }

  async function readPhotos() {
    const key = String(lsGet(AI_KEY, '') || '').trim();
    if (!key) { toast('Coloque a chave da IA em ⚙️ Configurações primeiro.', true); return; }
    if (!photos.length || busy) return;
    busy = true; renderPhotoBox();
    try {
      const raw = await callGemini(key, photos);
      parseAiJson.meta = null;
      const all = parseAiJson(raw); const meta = parseAiJson.meta || {};
      const prop = { client: { company: meta.empresa || '', requester: meta.solicitante || '' }, items: all.map((x) => ({ codigo: String(x && x.codigo || '').replace(/\D/g, ''), name: x && (x.desc || x.nome) || '', qty: Math.max(1, parseInt(x && (x.qty ?? x.qtd), 10) || 1), oldUnit: Number(x && x.unit) || 0 })) };
      if ((meta.tipo === 'proposta' || prop.items.every((x) => x.codigo && x.oldUnit > 0)) && asProposal(prop)) { photos = []; origs = []; edits = []; return; }
      const items = all.map((it) => sanitizeItem(it && (it.desc || it.name || it.produto), it && (it.qty ?? it.qtd ?? it.quantidade ?? 1))).filter(Boolean);
      if (!items.length) toast('A IA não achou produtos legíveis. Tente uma foto mais nítida ou só a parte da lista.', true);
      else { rows = buildRows(items); saveRows(); reading = false; toast(`✅ ${items.length} itens encontrados na foto`); }
    } catch (e) {
      toast('❌ ' + (e.message || 'Erro ao ler a foto.'), true);
    } finally {
      busy = false; renderPhotoBox(); renderRows();
      if (rows.length) $('m-lp-scroll').scrollTop = 0;
    }
  }

  function addToQuote() {
    const learned = getLearned();
    let n = 0;
    let manual = 0;
    rows.forEach((r) => {
      if (!r.on || r.launched) return;
      if (!r.chosen) { API().addManual(r.desc, Math.max(1, parseInt(r.qty, 10) || 1)); manual++; n++; return; }
      API().addLine(r.chosen, Math.max(1, parseInt(r.qty, 10) || 1), tierFor(r.chosen) || undefined);
      if (r.how === 'picked' || r.how === 'learned') learned[learnKey(r.desc)] = r.chosen; // B) lembra o que você escolheu
      n++;
    });
    lsSet(LEARN_KEY, learned);
    rows = []; saveRows(); $('m-lp-text').value = ''; photos = []; origs = []; edits = [];
    close();
    API().openTab('quote');
    toast(`✅ ${n} ite${n === 1 ? 'm' : 'ns'} do pedido no Orç.${manual ? ` · ✏️ ${manual} sem preço: digite o valor` : ''}`);
  }

  function init() {
    const root = $('m-lp');
    if (!root) return;
    document.querySelectorAll('[data-lp-open]').forEach((b) => { b.onclick = open; });
    $('m-lp-close').onclick = close;
    $('m-lp-again').onclick = () => { reading = true; renderEntry(); $('m-lp-scroll').scrollTop = 0; };
    if (window.visualViewport) ['resize', 'scroll'].forEach((ev) => window.visualViewport.addEventListener(ev, fit));
    root.addEventListener('focusout', () => setTimeout(() => { if (!root.hidden && !root.contains(document.activeElement)) window.scrollTo(0, pageY); fit(); }, 80));
    $('m-lp-tab-msg').onclick = () => setMode('msg');
    $('m-lp-tab-photo').onclick = () => setMode('photo');
    $('m-lp-paste').onclick = async () => {
      try { const t = await navigator.clipboard.readText(); if (t) { $('m-lp-text').value = t; readTyped(); } else toast('Nada copiado ainda. Segure a mensagem no WhatsApp e toque em Copiar.', true); }
      catch (e) { $('m-lp-text').focus(); toast('Toque na caixa, segure e escolha Colar.'); }
    };
    $('m-lp-read').onclick = readTyped;
    $('m-lp-photo-pick').onclick = () => $('m-lp-photo-file').click();
    $('m-lp-photo-file').addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []).slice(0, 6); e.target.value = '';
      const first = photos.length;
      for (const f of files) { if (photos.length >= 6) break; try { const d = await resizeToDataUrl(f); photos.push(d); origs.push(d); edits.push(null); } catch (_) {} }
      renderPhotoBox();
      // B) o recorte abre sozinho em cada foto nova
      cropQueue = [];
      for (let i = first; i < photos.length; i++) cropQueue.push(i);
      if (cropQueue.length) openCrop(cropQueue.shift());
    });
    $('m-lp-photo-read').onclick = readPhotos;
    $('m-lp-goto-settings').onclick = () => { close(); API().openSettings(); };
    $('m-lp-add').onclick = addToQuote;
    $('m-lp-copy-miss').onclick = async () => {
      const miss = rows.filter((r) => !r.chosen);
      if (!miss.length) return;
      const txt = 'Itens que não achei na tabela:\n' + miss.map((r) => `${r.qty}x ${r.desc}`).join('\n');
      try { await navigator.clipboard.writeText(txt); toast('📋 Lista dos não identificados copiada'); } catch (e) { toast(txt); }
    };
    root.addEventListener('click', (e) => {
      const rm = e.target.closest('[data-rmphoto]');
      if (rm) { const k = Number(rm.dataset.rmphoto); photos.splice(k, 1); origs.splice(k, 1); edits.splice(k, 1); renderPhotoBox(); return; }
      const ci = e.target.closest('[data-crop]');
      if (ci) { cropQueue = []; openCrop(Number(ci.dataset.crop)); }
    });
    root.addEventListener('change', (e) => {
      const t = e.target;
      const byId = (id) => rows.find((x) => x.id === id);
      if (t.dataset.on !== undefined) { const r = byId(t.dataset.on); r.on = t.checked; saveRows(); renderRows(); }
      else if (t.dataset.qty !== undefined) { const r = byId(t.dataset.qty); r.qty = Math.max(1, parseInt(t.value, 10) || 1); saveRows(); }
    });
    root.addEventListener('click', (e) => {
      const pk = e.target.closest('[data-pick]');
      if (pk) { const r = rows.find((x) => x.id === pk.dataset.pick); r.chosen = pk.dataset.cod; r.on = true; r.how = 'picked'; delete pickUi[r.id]; saveRows(); renderRows(); keepInView(r.id); return; }
      const tb = e.target.closest('[data-lpt]'); if (tb) { tier = tb.dataset.lpt; renderRows(); return; }
      const sw = e.target.closest('[data-swap]');
      if (sw) { pickUi[sw.dataset.swap] = { open: true, all: true }; renderRows(); return; }
      const mo = e.target.closest('[data-more]');
      if (mo) { const id = mo.dataset.more; pickUi[id] = { ...(pickUi[id] || {}), all: true }; root.querySelector(`[data-opts="${id}"]`).innerHTML = optsHtml(rows.find((x) => x.id === id)); return; }
      const bb = e.target.closest('[data-busca]');
      if (bb) { const r = rows.find((x) => x.id === bb.dataset.busca); if (r) startBusca(r); }
    });
    // busca dentro do item: troca só as opções, sem perder o teclado
    root.addEventListener('input', (e) => {
      const id = e.target.dataset.q; if (id === undefined) return;
      pickUi[id] = { ...(pickUi[id] || {}), q: e.target.value };
      root.querySelector(`[data-opts="${id}"]`).innerHTML = optsHtml(rows.find((x) => x.id === id));
    });
    $('m-lp-oneby').onclick = () => { const r = pending()[0]; if (r) startBusca(r); };
    $('m-lp-clear').onclick = () => { rows = []; saveRows(); renderRows(); toast('🗑️ Lista do pedido limpa'); };
    refreshReopen();
  }

  window.COP_lerPedido = { parseText, sanitizeItem, findCandidates, init, open: () => open(), next: nextAfter, launched };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
