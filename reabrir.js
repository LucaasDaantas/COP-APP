/* Vendaliado no celular — 📥 Reabrir proposta enviada: lê a imagem (IA) ou o texto copiado dela (Texto ao Vivo do iPhone)
   e monta o orçamento de novo, mostrando o preço da proposta e o preço de hoje para conferir. */
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (s) => { const v = parseFloat(String(s).replace(/\./g, '').replace(',', '.')); return Number.isFinite(v) ? v : 0; };
  const TIER_LBL = { ppplus: 'PP+0,01', pp: 'PP', psd: 'PSD', pscf: 'PSCF', b2b: 'B2B' };
  const api = () => window.COP_api;

  /* ---------- leitura do texto ---------- */
  function parseText(raw) {
    const text = String(raw || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ');
    const plain = text.replace(/[*_]/g, '');
    const field = (label) => ((plain.match(new RegExp(label + '\\s*:\\s*([^\\n•|]+?)(?:\\s{2,}|\\s*[•|]|\\s*Data\\s*:|\\s*Solicitante\\s*:|\\n|$)', 'i')) || [])[1] || '').trim();
    const hello = ((plain.match(/^\s*Ol[áa],\s*([^!\n]+)!/i) || [])[1] || '').trim();
    // "Cliente:" é das propostas de antes dos campos Empresa e Solicitante
    const client = { company: field('Empresa').replace(/\s*\(#\d+\)$/, '') || field('Cliente'), requester: field('Solicitante') || hello };
    const re = /C[óo]d(?:igo)?\.?\s*:?\s*(\d{3,9})/gi;
    const hits = []; let m;
    while ((m = re.exec(text))) hits.push({ cod: m[1], start: m.index, end: re.lastIndex });
    const out = [];
    hits.forEach((h, i) => {
      // pedaço do item: do fim do código anterior até o começo do próximo código
      const from = i ? hits[i - 1].end : 0, to = i + 1 < hits.length ? hits[i + 1].start : text.length;
      let before = text.slice(from, h.start), after = text.slice(h.end, to);
      // o que vem depois do código só até a numeração do próximo item ("\n3. ")
      const nx = after.search(/\n\s*\d{1,3}\s*[.)]\s+\S/); if (nx >= 0) after = after.slice(0, nx);
      const ft = after.search(/TOTAL|Condi[çc][õo]es|Cota[çc][ãa]o v[áa]lida|Atendimento|Forma de pagamento|Frete/i); if (ft >= 0) after = after.slice(0, ft);
      // a linha do item começa na última numeração ("3. NOME") antes do código
      const nums = [...before.matchAll(/(?:^|\n)\s*\d{1,3}\s*[.)]\s+(?=\S)/g)]; if (nums.length) before = before.slice(nums[nums.length - 1].index);
      const chunk = /R\$/.test(after) ? after : before;
      const prices = [...chunk.matchAll(/R\$\s*([\d.]+,\d{2})/g)].map((x) => num(x[1]));
      const qm = chunk.match(/(?:^|[\s(])(\d{1,5})\s*(?:x|un\.?|und\.?|pç|pc)(?=[\s)]|$)/im) || chunk.match(/Qtd\.?\s*:?\s*(\d{1,5})/i) || chunk.match(/\bx\s*(\d{1,5})\b/i);
      let qty = qm ? parseInt(qm[1], 10) : 1;
      let unit = 0;
      if (prices.length >= 2) { // acha o par unitário × qtd = subtotal
        let best = null;
        prices.forEach((a) => prices.forEach((b) => { if (a < b && qty > 0 && Math.abs(a * qty - b) < 0.05) best = a; }));
        if (!best && qm) best = Math.min(...prices);
        if (!best) { const [a, b] = [...prices].sort((x, y) => x - y); const q = Math.round(b / a); if (q > 1 && Math.abs(a * q - b) < 0.05) { best = a; qty = q; } else best = a; }
        unit = best;
      } else if (prices.length === 1) unit = prices[0];
      // nome: última linha com texto antes do código, sem a numeração, sem qtd e preços
      let lines = before.split('\n').map((l) => l.trim()).filter((l) => l && !/^(ITEM|QTD|UNIT|SUBTOTAL)/i.test(l));
      let name = (lines.filter((l) => /[A-Za-zÀ-ú]{3}/.test(l) && !/^R\$/.test(l)).pop() || '');
      name = name.replace(/[*_]/g, '').replace(/^\s*\d{1,3}\s*[.)]\s*/, '').replace(/\s*\(?\s*$/, '').replace(/\s*\d{1,5}\s*x\b.*$/i, '').replace(/\s*R\$.*$/, '').replace(/[*_]/g, '').trim();
      out.push({ codigo: h.cod, name, qty: Math.max(1, qty), oldUnit: unit });
    });
    return { client, items: out };
  }

  /* ---------- leitura da imagem pela IA (chave em ⚙️ Ajustes) ---------- */
  async function readImage(dataUrl) {
    let key = ''; try { key = JSON.parse(localStorage.getItem('copc_ai_key') || '""'); } catch (e) { key = localStorage.getItem('copc_ai_key') || ''; }
    if (!key) throw new Error('Para ler a imagem, coloque a chave da IA em ⚙️ Ajustes. Ou use o Texto ao Vivo (veja a dica).');
    const parts = [{ text: 'Esta imagem é uma cotação/proposta comercial. Extraia a empresa, o solicitante e TODAS as linhas de produto. Responda só JSON: {"empresa":"","solicitante":"","itens":[{"codigo":"4671095","nome":"...","qtd":2,"unit":280.26}]}. "empresa" é o nome depois de "Empresa:" (ou de "Cliente:", se não houver "Empresa:"), sem o código (#123). "solicitante" é o nome depois de "Solicitante:". Deixe "" no que não existir. "codigo" é o número depois de "Cód". "unit" é o preço unitário (não o subtotal), em número com ponto decimal.' },
      { inlineData: { mimeType: (dataUrl.match(/^data:([^;]+);/) || [0, 'image/jpeg'])[1], data: dataUrl.replace(/^data:[^;]+;base64,/, '') } }];
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { temperature: 0.1, responseMimeType: 'application/json', thinkingConfig: { thinkingBudget: 0 } } }) });
    if (!r.ok) throw new Error(r.status === 429 ? 'A IA está no limite agora. Tente em 1 minuto.' : `A IA respondeu erro ${r.status}.`);
    const d = await r.json(); const t = ((d.candidates || [])[0]?.content?.parts || []).map((p) => p.text || '').join('');
    const o = JSON.parse(t.replace(/^```(?:json)?|```$/g, ''));
    return { client: { company: o.empresa || '', requester: o.solicitante || '' }, items: (o.itens || []).map((x) => ({ codigo: String(x.codigo || '').replace(/\D/g, ''), name: x.nome || '', qty: Math.max(1, parseInt(x.qtd, 10) || 1), oldUnit: Number(x.unit) || 0 })) };
  }

  /* ---------- conferência ---------- */
  let rows = [], client = {}, sheet = null;
  function enrich(list) {
    return list.map((it) => {
      const tp = api().tierPrices(it.codigo);
      if (!tp) return { ...it, known: false, use: 'old', on: true };
      // nível de hoje = o que fica mais perto do preço da proposta
      let tier = 'psd', diff = Infinity;
      Object.entries(tp.prices).forEach(([t, v]) => { const dd = Math.abs(v - it.oldUnit); if (dd < diff) { diff = dd; tier = t; } });
      if (!(it.oldUnit > 0)) tier = tp.prices.psd ? 'psd' : Object.keys(tp.prices)[0];
      return { ...it, known: true, tier, now: tp.prices[tier] || 0, prices: tp.prices, pe: tp.name, use: 'now', on: true };
    });
  }
  function render() {
    const brl = api().brl; const n = rows.filter((r) => r.on).length;
    const tot = rows.reduce((s, r) => s + (r.on ? (r.use === 'now' && r.known ? r.now : r.oldUnit) * r.qty : 0), 0);
    const changed = rows.filter((r) => r.known && r.oldUnit > 0 && Math.abs(r.now - r.oldUnit) > 0.004).length;
    sheet.querySelector('.m-rp-body').innerHTML = '<button type="button" class="m-rp-back">← Ler outro pedido ou proposta</button>' + (!rows.length ? `<div class="kgm-empty">Não achei nenhuma linha com "Cód:". Confira se o texto veio da proposta.</div>` : `
      ${client.company ? `<div class="m-rp-client">🏢 Empresa: <b>${esc(client.company)}</b></div>` : ''}
      ${client.requester ? `<div class="m-rp-client">👤 Solicitante: <b>${esc(client.requester)}</b></div>` : ''}
      <div class="m-rp-all"><span>${changed ? `⚠️ ${changed} preço${changed > 1 ? 's' : ''} mudou desde a proposta` : '✅ Preços iguais aos de hoje'}</span>
        <div><button type="button" data-all="now">Hoje em tudo</button><button type="button" data-all="old">Proposta em tudo</button></div></div>
      <div class="m-rp-list">${rows.map((r, i) => { const up = r.known && r.oldUnit > 0 ? r.now - r.oldUnit : 0;
        return `<div class="m-rp-row${r.on ? '' : ' is-off'}">
        <label class="m-rp-chk"><input type="checkbox" data-on="${i}" ${r.on ? 'checked' : ''}></label>
        <div class="m-rp-info"><div class="m-rp-name">${esc(r.pe || r.name || 'Produto')}</div>
          <div class="m-rp-meta"><span class="kgm-tag">${esc(r.codigo)}</span> <b>${r.qty}×</b>${r.known ? '' : ' <span class="m-rp-warn">fora da Tabela PE · entra como manual</span>'}</div>
          <div class="m-rp-prices">
            <button type="button" class="m-rp-p${r.use === 'old' ? ' is-sel' : ''}" data-use="${i}" data-v="old"><small>Proposta</small>${r.oldUnit > 0 ? brl(r.oldUnit) : '—'}</button>
            ${r.known ? `<button type="button" class="m-rp-p is-now t-${r.tier}${r.use === 'now' ? ' is-sel' : ''}" data-use="${i}" data-v="now"><small>Hoje · ${TIER_LBL[r.tier]}</small>${brl(r.now)}${Math.abs(up) > 0.004 ? `<em class="${up > 0 ? 'up' : 'down'}">${up > 0 ? '▲' : '▼'} ${brl(Math.abs(up))}</em>` : '<em class="eq">igual</em>'}</button>` : ''}
          </div>${r.known && Object.keys(r.prices).length > 1 ? `<div class="m-rp-tiers">${Object.keys(r.prices).map((t) => `<button type="button" class="t-${t}${r.tier === t ? ' on' : ''}" data-rpt="${i}" data-t="${t}">${TIER_LBL[t]}</button>`).join('')}</div>` : ''}</div></div>`; }).join('')}</div>
      <label class="m-rp-fresh"><input type="checkbox" id="m-rp-fresh" checked> Começar orçamento novo (apaga o que está no Orçamento)</label>
      <button type="button" class="kgm-btn-primary kgm-btn-lg m-rp-go" ${n ? '' : 'disabled'}>🧾 Montar orçamento · ${n} ${n === 1 ? 'item' : 'itens'} · ${brl(tot)}</button>`);
  }
  function showStep(which) { sheet.querySelector('.m-rp-in').hidden = which !== 'in'; sheet.querySelector('.m-rp-body').hidden = which !== 'list'; }
  function open() {
    if (sheet) sheet.remove();
    sheet = document.createElement('div'); sheet.className = 'm-sheet m-rp-sheet';
    sheet.innerHTML = `<div class="m-sheet-box"><div class="m-la-grab"></div>
      <div class="m-rp-title"><b>📥 Proposta enviada · conferir preços</b><button type="button" class="m-rp-x" aria-label="Fechar">✕</button></div>
      <div class="m-rp-in">
        <div class="m-rp-tip">💡 <b>Sem IA:</b> abra a imagem da proposta em Fotos ou no WhatsApp, <b>segure em cima do texto</b> → <b>Selecionar tudo</b> → <b>Copiar</b> e cole aqui.</div>
        <textarea id="m-rp-text" class="kgm-input" rows="6" placeholder="Cole aqui o texto da proposta (ou a mensagem que você mandou ao cliente)"></textarea>
        <div class="m-rp-btns"><button type="button" class="kgm-btn-primary" id="m-rp-read">📋 Ler texto</button>
          <label class="kgm-btn-secondary m-rp-img">📷 Escolher imagem<input type="file" accept="image/*" id="m-rp-file" hidden></label></div>
        <div class="kgm-hint-xs" id="m-rp-status"></div>
      </div>
      <div class="m-rp-body" hidden></div></div>`;
    document.body.appendChild(sheet);
    const go = (res) => { client = res.client; rows = enrich(res.items); showStep('list'); render(); };
    sheet.addEventListener('click', (e) => {
      if (e.target === sheet || e.target.closest('.m-rp-x')) { sheet.remove(); sheet = null; return; }
      if (e.target.closest('.m-rp-back')) { sheet.remove(); sheet = null; window.COP_lerPedido && window.COP_lerPedido.open(); return; }
      if (e.target.closest('#m-rp-read')) { go(parseText($('m-rp-text').value)); return; }
      const u = e.target.closest('[data-use]'); if (u) { rows[+u.dataset.use].use = u.dataset.v; render(); return; }
      const rt = e.target.closest('[data-rpt]'); if (rt) { const r = rows[+rt.dataset.rpt]; r.tier = rt.dataset.t; r.now = r.prices[r.tier]; r.use = 'now'; render(); return; }
      const al = e.target.closest('[data-all]'); if (al) { rows.forEach((r) => { if (r.known) r.use = al.dataset.all; }); render(); return; }
      if (e.target.closest('.m-rp-go')) {
        const list = rows.filter((r) => r.on).map((r) => r.known
          ? { codigo: r.codigo, name: r.pe, qty: r.qty, tier: r.tier, manualPrice: r.use === 'old' && Math.abs(r.oldUnit - r.now) > 0.004 ? r.oldUnit : 0 }
          : { codigo: r.codigo, name: r.name || ('Cód ' + r.codigo), qty: r.qty, tier: 'psd', manualPrice: r.oldUnit });
        api().reopenQuote(list, client, $('m-rp-fresh').checked); sheet.remove(); sheet = null;
        api().toast(`✅ Orçamento montado com ${list.length} ${list.length === 1 ? 'item' : 'itens'}. Confira e envie.`);
      }
    });
    sheet.addEventListener('change', (e) => {
      const c = e.target.closest('[data-on]'); if (c) { rows[+c.dataset.on].on = c.checked; render(); return; }
      if (e.target.id === 'm-rp-file' && e.target.files[0]) {
        const f = e.target.files[0]; e.target.value = ''; const st = $('m-rp-status'); st.textContent = '⏳ Lendo a imagem...';
        const fr = new FileReader(); fr.onload = async () => { try { go(await readImage(fr.result)); } catch (err) { st.textContent = '⚠️ ' + err.message; } }; fr.readAsDataURL(f);
      }
    });
  }
  // vem do 🔍 Ler pedido ou proposta, já lido
  function openWith(res) { open(); client = res.client || {}; rows = enrich(res.items); showStep('list'); render(); }
  window.COP_reabrir = { parseText, open, openWith };
})();
