/* 📦 Montar kit e 🧩 Vai junto no 🧾 Orçamento do celular. As contas (shared/kits.js) e a tela (shared/kits-ui.js) são as mesmas da extensão.
   Os kits do vendedor ficam só neste celular (copc_kits), assim como as sugestões que ele não quer mais (copc_kits_never). */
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

  window.COPKitsUI.start({
    phone: true, products, change,
    toast: (t) => api.toast(t),
    noTable: '📦 Para montar kit, importe a Tabela Intelbras PE em ⚙️ Ajustes.',
    items: async () => api.items().map((i) => ({ code: codeOf(i), name: i.name, price: i.lastPrice || i.manualPrice || 0, qty: i.qty })),
    barEl: () => document.getElementById('kt-bar'),
    loadKits: async () => read('copc_kits'),
    saveKits: async (l) => write('copc_kits', l),
    onQuote: (f) => { onQuote = f; },
    loadNever: async () => read('copc_kits_never'),
    saveNever: async (l) => write('copc_kits_never', l),
    onData: (f) => { onData = f; last = stamp(); },
    clientPrice: async () => (p) => p.p, // já vem em PSD ou PSCF, conforme o orçamento
    offerLabel: '📋 Copiar mensagem',
    offerTo: async () => '',
    offer: async (text) => {
      try { await navigator.clipboard.writeText(text); api.toast('📋 Mensagem copiada. Cole na conversa do cliente.'); } catch (e) { api.toast('Não consegui copiar. Segure o texto e toque em Copiar.', true); throw e; }
    }
  });
})();
