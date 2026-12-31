/* 📦 Montar kit e 🧩 Vai junto no 🧾 Orçamento do celular. As contas (shared/kits.js) e a tela (shared/kits-ui.js) são as mesmas da extensão.
   Os kits do vendedor ficam só neste celular (copc_kits), assim como as sugestões que ele não quer mais (copc_kits_never) e os itens dele por produto (copc_kits_mine). */
(() => {
  'use strict';
  const api = window.COP_api, K = window.COPKits;
  const isB = (k) => /^b/.test(k), catId = (k) => k.slice(1);
  const SITE = K.catalog([]); // produtos que só existem no B2B: "b" + código aqui dentro, "B2B-" + código no orçamento
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { api.toast('⚠️ Sem espaço para guardar neste celular.', true); } };
  // Orçamento em PSCF recebe o kit em PSCF; produto sem esse preço entra em PSD
  const tierOf = (p) => { const t = api.currentTier(); return p && p[t] > 0 ? t : 'psd'; };
  const codeOf = (i) => /^B2B-/.test(i.codigo) ? 'b' + i.codigo.slice(4) : i.codigo || (SITE.find((p) => p.n === i.name) || {}).k || '';

  async function products() {
    const rows = api.getProducts().filter((p) => !p.cat).map((p) => ({ code: p.codigo, name: p.resumo, desc: p.descricao, fam: p.familia, price: p[tierOf(p)] }));
    return K.catalog(rows, api.catOf);
  }

  async function change(list, sign) {
    const q = [...api.items()];
    list.forEach((x, n) => {
      const ex = q.find((i) => x.code ? codeOf(i) === x.code : i.name === x.name);
      if (ex) { ex.qty += sign * x.qty; return; }
      if (sign < 0) return;
      const it = { id: `m${Date.now()}${n}`, codigo: x.code, name: x.name, qty: x.qty, tier: 'psd', manualPrice: 0 };
      if (!x.code) it.manualPrice = x.price;
      else if (!isB(x.code)) it.tier = tierOf(api.byCod(x.code));
      else if (api.b2bOf('B2B-' + catId(x.code))) { it.codigo = 'B2B-' + catId(x.code); it.tier = 'b2b'; }
      else { it.codigo = ''; it.manualPrice = x.price; } // ainda sem o catálogo do B2B neste celular: vai o preço de referência
      q.push(it);
    });
    api.setItems(q.filter((i) => i.qty > 0));
  }

  let onQuote = () => {}, onData = () => {}, last = '';
  // Tabela nova, catálogo novo ou troca entre PSD e PSCF: os preços das sugestões mudam
  const stamp = () => `${api.currentTier()}|${api.getProducts().length}`;
  new MutationObserver(() => { const now = stamp(); if (now !== last) { last = now; onData(); } onQuote(); }).observe(document.getElementById('kgm-quote-list'), { childList: true });

  // Os mesmos desenhos de shared/brand.js da extensão
  const TRACOS = {
    mais: '<rect x="9" y="9" width="46" height="46" rx="11"/><path class="d" stroke="#fb923c" d="M32 23V41M23 32H41"/>',
    scripts: '<path d="M18 10H46a9 9 0 0 1 9 9V34a9 9 0 0 1-9 9H33L20 55V43H18a9 9 0 0 1-9-9V19a9 9 0 0 1 9-9Z"/><path class="d" stroke="#fb923c" d="M24 26.500H40"/>',
    camera: '<path d="M16 18H21L25 11H39L43 18H48a8 8 0 0 1 8 8V45a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8Z"/><circle class="d" stroke="none" fill="#fb923c" cx="32" cy="35" r="7.500"/>',
    orc: '<rect x="13" y="8" width="38" height="48" rx="9"/><path class="d" stroke="#fb923c" d="M26 25H38M26 39H38"/>',
    fecha: '<path d="M15 15 49 49M49 15 15 49"/>'
  };
  const icon = (n) => `<svg class="vd-ic" viewBox="0 0 64 64" fill="none" stroke="${n === 'fecha' ? 'currentColor' : '#0284c7'}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRACOS[n]}</svg>`;

  window.COPKitsUI.start({
    icon,
    phone: true, products, change,
    toast: (t) => api.toast(t),
    noTable: '📦 Para montar kit, importe a Tabela Intelbras PE em ⚙️ Ajustes.',
    items: async () => api.items().map((i) => ({ code: codeOf(i), name: i.name, price: i.lastPrice || i.manualPrice || 0, qty: i.qty })),
    barEl: () => document.getElementById('kt-bar'),
    loadKits: async () => read('copc_kits'),
    saveKits: async (l) => write('copc_kits', l),
    onQuote: (f) => { onQuote = f; },
    others: async () => api.getProducts().filter((p) => p.cat).map((p) => ({ k: 'b' + p.codigo.slice(4), n: p.resumo, p: (api.b2bOf(p.codigo) || {}).p || 0, f: '' })),
    loadMine: async () => { const m = read('copc_kits_mine'); return Array.isArray(m) ? {} : m; },
    saveMine: async (m) => write('copc_kits_mine', m),
    loadNever: async () => read('copc_kits_never'),
    saveNever: async (l) => write('copc_kits_never', l),
    onSearch: (f) => { new MutationObserver(f).observe(document.getElementById('m-results'), { childList: true }); f(); }, // 🧩 na Busca
    onData: (f) => { onData = f; last = stamp(); },
    clientPrice: async () => (p) => p.p, // já vem em PSD ou PSCF, conforme o orçamento
    where: 'no orçamento',
    addLabel: `${icon('mais')}Orçamento`,
    inLabel: 'No orçamento',
    photoLabel: 'Enviar ao cliente',
    photo: async (code, twin) => api.foto(isB(code) ? 'B2B-' + catId(code) : code) || (twin && api.foto('B2B-' + twin)) || '',
    offerPhoto: async (blob, text) => {
      const f = new File([blob], 'sugestao.png', { type: 'image/png' }), r = await api.share({ files: [f], text, preview: [URL.createObjectURL(blob)] });
      if (r === 'cancel') throw new Error('cancelado');
    },
    offerLabel: 'Copiar mensagem',
    offerTo: async () => '',
    offer: async (text) => {
      try { await navigator.clipboard.writeText(text); api.toast('📋 Mensagem copiada. Cole na conversa do cliente.'); } catch (e) { api.toast('Não consegui copiar. Segure o texto e toque em Copiar.', true); throw e; }
    }
  });
})();
