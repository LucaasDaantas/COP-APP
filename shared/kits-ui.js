/* Vendaliado · Tela do 📦 Montar kit e da faixa 🧩 Vai junto, igual na extensão e no aplicativo.
   COPKitsUI.start(host): host lê e grava a cotação, traz os produtos (Tabela PE) e guarda os kits do vendedor. */
(() => {
  'use strict';
  const K = window.COPKits, J = window.COPJunto;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = (n) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const codeTxt = (k) => String(k).replace(/^b/, '');
  const int = (v, min) => Math.max(min, Math.min(9999, Math.round(Number(String(v).replace(',', '.')) || 0)));

  function start(host) {
    let P = {}, ALL = [];
    let quote = [], kits = [], tab = 'cam', view = 'home', S = {}, box = null, find = null, naming = '', lastAdd = null;
    let meus = {}, X = {}, adding = null, eng = null; // itens que o vendedor pôs em cada produto { código: [{ code, name, price, qty, why }] }; com role = sugestão da extensão que ele editou (ed) ou excluiu (out), produtos só do B2B e a procura aberta { at, q }
    let gone = new Set(), never = new Set(), lastGone = null; // Vai junto: escondidos nesta cotação e para sempre
    // Sugestão ao cliente: abertas, desmarcadas e quantidades por lugar ('' = cotação, ou o código do produto na Busca), já oferecidas e cabo da câmera
    const seen = new Set(), closed = new Set(), asked = new Set(), pick = {}; let wire = 'coax';
    const mark = (at) => pick[at] || (pick[at] = { off: {}, qty: {}, put: new Set() });

    const fresh = (type) => ({ type, inp: K.TYPES[type] ? K.defaults(type) : {}, picks: {}, off: {}, qty: {}, extras: [], id: '', name: '' });
    const cur = () => S[tab] || (S[tab] = fresh(tab));

    // Linhas do kit já com as mudanças do vendedor (trocas, quantidades, desmarcados e itens a mais)
    function lines(s, inQuote) {
      const b = K.TYPES[s.type] ? K.build(s.type, s.inp, s.picks, P) : { rows: [], warns: [], notes: [] };
      const rows = b.rows.map((r0) => { let r = r0;
        const p = P[r.code], sw = r.swapped && r.role !== 'cam' && !(r.role === 'grav' && p.ch);
        // O que já está no orçamento não entra de novo: leva só o que falta
        const has = inQuote ? quote.filter((x) => x.code === r.code).reduce((a, x) => a + x.qty, 0) : 0, own = s.off[r.role] != null || s.qty[r.role];
        if (has && !own && has < r.qty) r = { ...r, qty: r.qty - has }; else if (has && !own) r = { ...r, off: true };
        return { ...r, has, key: r.role, name: p.n, price: p.p, site: p.s, old: p.old, on: s.off[r.role] == null ? !r.off : !s.off[r.role], auto: r.qty, qty: s.qty[r.role] || r.qty, ok: sw ? 0 : r.ok, why: sw ? `Trocado por você, confira se serve. ${r.why}` : r.why };
      });
      s.extras.forEach((x, n) => { const p = P[x.code]; rows.push({ key: 'x' + n, extra: n, code: x.code, label: 'Item seu', name: p ? p.n : x.name, price: p && p.p > 0 ? p.p : x.price || 0, site: p && p.s, old: p && p.old, on: !x.off, qty: x.qty, ok: 1, why: '' }); });
      return { ...b, rows };
    }

    // Produtos da Tabela PE do vendedor: lidos de novo a cada abertura, para valer a Tabela mais nova
    async function load() {
      const list = await host.products(); if (!list.some((p) => !/^b/.test(p.k))) return false;
      P = {}; ALL = list; list.forEach((p) => { P[p.k] = p; p._s = norm(`${codeTxt(p.k)} ${p.n} ${p.f}`); });
      X = {}; (host.others ? await host.others() : []).forEach((p) => { if (P[p.k]) return; p._s = norm(`${codeTxt(p.k)} ${p.n}`); X[p.k] = p; });
      know();
      return true;
    }

    /* ---------- embaixo dos produtos: aviso com Desfazer e faixa Vai junto ---------- */
    const sig = (l) => l.map((x) => `${x.code || x.name}:${x.qty}`).sort().join('|');
    // Foto e descrição de cada acessório. A foto entra depois (host.photo) e fica guardada enquanto a tela está aberta
    const nameOf = (r) => P[r.code].t || P[r.code].n, img = {};
    const pic = (code) => `<span class="kt-f" data-f="${esc(code)}" aria-hidden="true"></span>`;
    const photo = (code) => img[code] || (img[code] = Promise.resolve(host.photo(code, J.FOTO[code])).then((d) => (img[code].d = d || ''), () => { setTimeout(() => delete img[code], 0); return ''; }));
    const paint = (el) => el.querySelectorAll('.kt-f:not([data-ok])').forEach((s) => { s.dataset.ok = 1; photo(s.dataset.f).then((d) => { if (d) { const i = new Image(); i.alt = ''; i.src = d; s.replaceChildren(i); } else s.classList.add('none'); }); });
    const row = (r) => `<div class="kt-j${r.mine ? ' mine' : ''}${r.has ? ' has' : r.on ? '' : ' off'}"><label>${r.has ? '<i class="kt-ok">✓</i>' : `<input type="checkbox" data-kt-on="${r.role}" ${r.on ? 'checked' : ''} aria-label="${esc(nameOf(r))}">`}${pic(r.code)}<span><b>${esc(nameOf(r))}</b><small>Cód. ${esc(codeTxt(r.code))}${r.ok ? '' : ' · <em title="Não achei confirmação no manual. Confira antes de oferecer.">⚠️ confira</em>'}${r.why ? `<br>${esc(r.why)}` : ''}</small></span></label><div class="kt-j-l">${r.has ? `<span>${r.has} un.</span>` : `<div class="kt-j-q"><button type="button" data-kt="less" data-r="${r.role}" aria-label="Menos">−</button><i>${r.qty}</i><button type="button" data-kt="plus" data-r="${r.role}" aria-label="Mais">+</button></div>`}<strong>${brl(P[r.code].p * (r.has || r.qty))}</strong>${r.has ? `<span class="kt-in">✓ ${host.inLabel}</span>` : `<button type="button" class="kt-add" data-kt="add" data-r="${r.role}" aria-label="Pôr ${esc(nameOf(r))} ${host.where}">${host.addLabel}</button>`}</div>${r.mine || r.on || r.has ? '' : `<button type="button" class="kt-x" data-kt="hide" data-r="${r.role}" aria-label="Esconder ${esc(r.label)}">✕</button>`}</div>`;
    const inQ = (code) => quote.filter((x) => x.code === code).reduce((a, x) => a + x.qty, 0);
    // Item dele que só existe no B2B entra na lista de produtos; fora do catálogo de hoje, vale o nome e o preço guardados
    const know = () => Object.values(meus).flat().forEach((x) => { if (x.code && !P[x.code]) P[x.code] = X[x.code] || { k: x.code, n: x.name, p: x.price, f: '', old: 1, _s: norm(x.name) }; });
    // As sugestões da extensão mais os itens dele para este produto (na cotação, para todos os produtos dela)
    function withMine(res, at, q) {
      // Na Busca vale o que ele editou ou excluiu naquele produto; na cotação, só se valer em todos os produtos dela que pedem o item
      const pede = {}, dele = (k, role, f) => (meus[k] || []).find((x) => x.role === role && x[f]);
      const quem = (role) => at ? [{ code: at, qty: 1 }] : q.filter((x) => (pede[x.code] || (pede[x.code] = J.produto({ code: x.code, name: (P[x.code] || {}).n || '' }, [], P, wire).list.map((r) => r.role))).includes(role));
      const mexeu = at || q.some((x) => (meus[x.code] || []).some((i) => i.role));
      const list = !mexeu ? [...res.list] : res.list.map((r) => { const w = quem(r.role); if (!w.length) return r;
        const vivos = w.filter((x) => !dele(x.code, r.role, 'out')); if (!vivos.length) return null;
        const es = vivos.map((x) => dele(x.code, r.role, 'ed')), e = es[0]; if (!e || es.some((x) => !x || x.code !== e.code) || !P[e.code]) return r;
        if (inQ(e.code) && !(at && mark(at).put.has(e.code))) return null;
        const troca = e.code !== r.code; return { ...r, code: e.code, qty: vivos.reduce((a, x, n) => a + es[n].qty * (x.qty || 1), 0), why: e.why, ok: troca ? 1 : r.ok, label: troca ? P[e.code].n : r.label, ed: 1 };
      }).filter(Boolean), here = new Set(list.map((r) => r.code)), base = at ? [at] : [...new Set(q.map((x) => x.code))];
      for (const k of base) for (const x of meus[k] || []) {
        if (x.role || x.out || here.has(x.code) || !P[x.code] || (at ? !mark(at).put.has(x.code) && inQ(x.code) : inQ(x.code))) continue;
        here.add(x.code); list.push({ role: 'm-' + x.code, label: P[x.code].n, code: x.code, qty: x.qty || 1, why: x.why || '', ok: 1, g: J.GRUPOS.length, mine: 1 });
      }
      return { ...res, list };
    }
    const GR = [...J.GRUPOS.map(([, l]) => l), 'Também recomendo'];
    function achados() {
      const w = norm(adding.q).split(/\s+/).filter(Boolean); if (w.join('').length < 2) return '<p>Escreva o nome ou o código. Pode ser qualquer produto da Tabela ou do B2B.</p>';
      const l = [...ALL, ...Object.values(X)].filter((p) => p.p > 0 && p.k !== adding.at && w.every((t) => p._s.includes(t))).slice(0, 8);
      return l.length ? l.map((p) => `<button type="button" class="kt-hit" data-kt="mine-put" data-c="${esc(p.k)}">${pic(p.k)}<span><b>${esc(p.t || p.n)}</b><small>Cód. ${esc(codeTxt(p.k))} · ${brl(p.p)}</small></span><i>+</i></button>`).join('') : '<p>Nenhum produto com esse nome.</p>';
    }
    const procura = (at, titulo) => `<div class="kt-more"><label>${titulo}</label><div><input type="search" data-kt-find placeholder="Nome ou código" autocomplete="off"><button type="button" class="kt-add" data-kt="mine-close">${host.icon('fecha')}Fechar</button></div><div class="kt-hits"></div></div>`;
    const maisItem = (at) => adding && adding.at === at ? procura(at, 'Qual item vai junto com este produto?') : `<button type="button" class="kt-plus" data-kt="mine-open">${host.icon('mais')}Adicionar sugestão</button>`;
    // ⚙️ igual à dos Scripts e do FUP: Adicionar (e ♻️ Excluídos), Editar e Excluir, só para este produto
    const mexe = (at) => eng && eng.at === at ? eng : null, modo = (at) => (mexe(at) || {}).modo;
    const barra = (at) => { const e = mexe(at); if (!e) return ''; const m = e.modo, x = (meus[at] || []).filter((i) => i.out), n = e.s.size;
      const bt = (k, on, t, c = '') => `<button type="button" class="kgm-se-vars-btn ${c}${on ? ' active' : ''}" data-kt="${k}">${t}</button>`;
      return `<div class="kt-bar"><div class="kgm-se-vars-head kgm-fam-head"><span class="kgm-hint-xs">Sugestões:</span><span class="kgm-se-vars-actions">${bt('g-add', m === 'add' || m === 'lixo', '➕ Adicionar')}${bt('g-edit', m === 'edit', m === 'edit' ? '✕ Cancelar' : '✏️ Editar', 'kgm-fam-btn-ren')}${bt('g-del', m === 'del', m === 'del' ? '✕ Cancelar' : '🗑 Excluir', 'kgm-se-vars-btn-del')}</span></div>
        ${m === 'add' || m === 'lixo' ? `<div class="kgm-ed-addmenu"><span class="kgm-hint-xs">Adicionar:</span>${bt('mine-open', adding, '📦 Sugestão')}${bt('g-lixo', m === 'lixo', `♻️ Excluídos${x.length ? ` (${x.length})` : ''}`)}</div>` : ''}
        ${m === 'add' && adding ? maisItem(at) : ''}
        ${m === 'lixo' ? `<div class="kt-more kt-lixo">${x.length ? x.map((i) => `<div><span><b>${esc(P[i.code] ? P[i.code].t || P[i.code].n : i.name)}</b><small>Cód. ${esc(codeTxt(i.code))}</small></span><button type="button" class="kgm-se-vars-btn" data-kt="g-volta" data-c="${esc(i.code)}">♻️ Trazer de volta</button></div>`).join('') : '<p>Nada excluído neste produto.</p>'}</div>` : ''}
        ${m === 'del' ? `<div class="kgm-fam-pick-note del"><span>🗑 Marque na lista o que quer excluir deste produto (pode marcar vários).</span><button type="button" class="kgm-se-vars-btn kgm-se-vars-btn-del kgm-del-go" data-kt="g-tira" ${n ? '' : 'disabled'}>🗑 Excluir marcados (${n})</button></div>` : ''}
        ${m === 'edit' && !e.role ? '<div class="kgm-fam-pick-note">✏️ Clique na lista no item que quer editar.</div>' : ''}</div>`; };
    // Linhas na hora de excluir (marcar) e de editar (escolher)
    const mini = (r) => `${pic(r.code)}<span><b>${esc(nameOf(r))}</b><small>Cód. ${esc(codeTxt(r.code))}</small></span>`;
    const rowX = (r) => `<div class="kt-j kt-jx${eng.s.has(r.role) ? ' sel' : ''}"><label><input type="checkbox" data-kt-out="${esc(r.role)}" ${eng.s.has(r.role) ? 'checked' : ''} aria-label="Excluir ${esc(nameOf(r))}">${mini(r)}</label></div>`;
    const rowE = (r) => eng.role !== r.role ? `<button type="button" class="kt-j kt-je" data-kt="ed-pick" data-r="${esc(r.role)}">${mini(r)}</button>` : `<div class="kt-j kt-ed"><div class="kt-ed-p">${mini({ ...r, code: eng.code })}<button type="button" class="kgm-se-vars-btn" data-kt="ed-troca">🔄 Trocar</button></div>
      ${adding ? procura(eng.at, 'Trocar por qual produto?') : ''}
      <label>Quantidade<input type="number" min="1" max="9999" inputmode="numeric" data-kt-ed="qty"></label><label>Explicação para o cliente<textarea rows="2" maxlength="140" data-kt-ed="why" placeholder="Para que serve (opcional)"></textarea></label>
      <div class="kt-ed-b">${r.ed ? '<button type="button" class="kgm-se-vars-btn" data-kt="ed-orig">↩️ Voltar ao original</button>' : ''}<button type="button" class="kgm-se-vars-btn" data-kt="ed-no">Cancelar</button><button type="button" class="kgm-se-vars-btn kt-salva" data-kt="ed-ok">💾 Salvar</button></div></div>`;
    const showHits = (el) => { if (eng) el.querySelectorAll('[data-kt-ed]').forEach((i) => { const v = String(eng[i.dataset.ktEd]); if (i.value !== v) i.value = v; }); const h = el.querySelector('.kt-hits'), i = el.querySelector('[data-kt-find]'); if (!h || !adding) return; if (i.value !== adding.q) i.value = adding.q; h.innerHTML = achados(); paint(h); };
    function devolve(at, c) { meus[at] = meus[at].filter((x) => !(x.out && x.role && !x.ed && x.code === c)).map((x) => { if (x.out && x.code === c) { const { out, ...y } = x; return y; } return x; }); if (!meus[at].length) delete meus[at]; }
    async function saveMine() { know(); await host.saveMine(meus); await strip(); }
    // Desenha a sugestão em el. at = '' na cotação, ou o código do produto na Busca
    function band(el, res, at, o) {
      const m = mark(at), list = (res = withMine(res, at, quote)).list.filter((r) => !never.has(r.role) && !gone.has(r.role)).map((r) => { const has = m.put.has(r.code) ? inQ(r.code) : 0; return { ...r, has, on: !has && !(m.off[r.role] ?? r.off), qty: m.qty[r.role] || r.qty }; });
      const hidden = res.list.length - list.length, last = lastGone && lastGone.at === at ? lastGone : null, on = list.filter((r) => r.on), done = asked.has(at);
      const sum = brl(on.reduce((a, r) => a + P[r.code].p * r.qty, 0)), first = [...on, ...list.filter((r) => !r.on)].slice(0, 4);
      const gear = at ? `<button type="button" class="kgm-btn-gear${mexe(at) ? ' active' : ''}" data-kt="eng" title="Adicionar, editar ou excluir sugestões deste produto" aria-label="Adicionar, editar ou excluir sugestões deste produto" aria-expanded="${!!mexe(at)}">⚙️</button>` : '';
      const box = !list.length ? (at && !res.list.length && !o.many ? `<div class="kt-strip${(meus[at] || []).some((x) => x.out) ? `"><div class="kt-h"><button type="button" class="kt-strip-h" disabled><b>🧩 ${o.title}</b></button>${gear}</div>${barra(at)}` : ` kt-only">${maisItem(at)}`}</div>` : '') : o.shut ? `<button type="button" class="kt-shut" data-kt="see"><b>🧩 ${o.title}</b><span>${first.map((r) => pic(r.code)).join('')}${list.length > 4 ? `<u>+${list.length - 4}</u>` : ''}</span><i>▾</i></button>` : `<div class="kt-strip"><div class="kt-h"><button type="button" class="kt-strip-h" data-kt="shut"><b>🧩 ${o.title}</b><small>${on.length} de ${list.length}</small><i>▴</i></button>${gear}</div>${at ? barra(at) : ''}
          ${res.alt ? `<div class="kt-wire" role="group" aria-label="Cabo das câmeras"><span>Cabo:</span>${[['coax', 'Coaxial com BNC'], ['utp', 'Rede com balun']].map(([v, l]) => `<button type="button" data-kt="wire" data-v="${v}" aria-pressed="${wire === v}">${l}</button>`).join('')}</div>` : ''}
          ${GR.map((l, g) => { const x = list.filter((r) => r.g === g); return x.length ? `<h5>${g === J.GRUPOS.length ? '⭐ Seus itens' : l}</h5>${x.map(at && modo(at) === 'del' ? rowX : at && modo(at) === 'edit' ? rowE : row).join('')}` : ''; }).join('')}
          <div class="kt-end">${at && modo(at) === 'del' ? `<button type="button" class="kt-ask kt-tira" data-kt="g-tira" ${eng.s.size ? '' : 'disabled'}>🗑 Excluir marcados (${eng.s.size})</button></div></div>` : `${on.length ? `<p><span>${on.length} ${on.length === 1 ? 'item para sugerir' : 'itens para sugerir'}</span><b>${sum}</b></p>` : ''}
          <button type="button" class="kt-ask" data-kt="offer" ${on.length && !(at && modo(at) === 'edit') ? '' : 'disabled'}>${host.icon('scripts')}${done ? 'Sugerir de novo' : 'Sugerir ao cliente'}</button></div></div>`}`;
      const html = `${lastAdd && !at ? `<div class="kt-done"><span>✅ ${esc(lastAdd.text)}</span><button type="button" data-kt="undo">Desfazer</button></div>` : ''}
        ${o.warns.map((w) => `<div class="kt-warn">⚠️ ${esc(w)}</div>`).join('')}
        ${box}
        ${hidden && !(at && !last && list.length) ? `<div class="kt-hid">${last ? `<span>${esc(last.label)} escondido.</span><button type="button" class="kt-link" data-kt="never">Nunca mais sugerir</button>` : `<span>${hidden} ${hidden === 1 ? 'sugestão escondida' : 'sugestões escondidas'}</span>`}<button type="button" class="kt-link" data-kt="back">Mostrar de novo</button></div>` : ''}`;
      const txt = html.trim(); if (el._html !== txt || !el.firstChild) { const foco = el.contains(document.activeElement) && document.activeElement.matches('[data-kt-find]'); el.innerHTML = txt; el._html = txt; paint(el); showHits(el); if (foco) el.querySelector('[data-kt-find]')?.focus({ preventScroll: true }); }
      el._list = list; el._at = at;
    }
    // Câmeras demais para o gravador da cotação
    function short(q) {
      const its = q.map((x) => ({ p: P[x.code], q: x.qty })).filter((x) => x.p), sum = (f) => its.filter(f).reduce((a, x) => a + x.q, 0), g = its.filter((x) => x.p.ch);
      const n = sum((x) => /^Cameras (Analogicas|IP)$/.test(x.p.f)), ch = g.reduce((a, x) => a + x.p.ch * x.q, 0);
      return ch && n > ch ? [`O gravador da cotação tem ${ch} canais e são ${n} câmeras.`] : [];
    }
    async function strip() {
      quote = await host.items();
      const bar = host.barEl();
      if (bar) band(bar, J.cotacao(quote, P, wire), '', { warns: short(quote), shut: !seen.has(''), title: 'Falta para o kit' });
      // Busca: um espaço (data-kt-cod) em cada produto da tela. Um só já vem aberto; em lista, fica uma linha para abrir
      const slots = [...document.querySelectorAll('[data-kt-cod]')];
      slots.forEach((el) => {
        const code = el.dataset.ktCod, f = J.produto({ code, name: el.dataset.ktNome || '' }, quote.filter((x) => !mark(code).put.has(x.code)), P, wire);
        band(el, f, code, { warns: [], many: slots.length > 1, shut: slots.length > 1 ? !seen.has(code) : closed.has(code), title: 'Sugira ao cliente' });
      });
    }
    async function put(list, text, at) { await host.change(list, 1); lastAdd = { list, text, at: at || '', sig: sig(await host.items()) }; await strip(); }
    async function undo() { if (!lastAdd) return; const l = lastAdd.list; lastAdd = null; await host.change(l, -1); await strip(); host.toast('↩ Desfeito'); }
    const asItem = (r) => ({ code: r.code, name: r.name || P[r.code].n, price: r.price != null ? r.price : P[r.code].p, qty: r.qty });

    /* ---------- sugerir ao cliente: imagem com foto e descrição, ou só texto. Escreve, nunca envia ---------- */
    async function offer(list, el, at) {
      // Preço da mensagem = o que o cliente vai ver na cotação (com o acréscimo ou a tabela em uso)
      const price = await host.clientPrice(el), val = (r) => price(P[r.code]) * r.qty, to = await host.offerTo();
      const who = at ? (P[at] ? P[at].n : el.dataset.ktNome || '').split(/ - (?=\D)/)[0].trim() : '';
      const m = document.createElement('div'); m.className = 'kt-back kt-of';
      m.innerHTML = `<div class="kt-box" role="dialog" aria-modal="true" aria-label="Sugerir ao cliente" tabindex="-1"><div class="kt-head"><strong>💬 Sugerir ao cliente</strong><button type="button" class="kt-close" data-x>${host.icon('fecha')}Fechar</button></div><div class="kt-body"><div class="kt-of-t">${to ? `<p>Vai para a conversa de <b>${esc(to)}</b>.</p>` : ''}<div class="kt-seg2" role="group" aria-label="Como mandar"><button type="button" data-m="foto" aria-pressed="true">${host.icon('camera')}Com foto</button><button type="button" data-m="txt" aria-pressed="false">${host.icon('orc')}Só texto</button></div><div class="kt-of-c"><label><input type="checkbox" data-p checked> Preços</label><label><input type="checkbox" data-w checked> Para que serve</label></div><img class="kt-of-i" alt="Imagem que o cliente recebe"><label for="kt-msg">Mensagem, pode mudar o texto</label><textarea id="kt-msg"></textarea></div></div><div class="kt-foot"><button type="button" class="kt-go"></button></div></div>`;
      const ta = m.querySelector('textarea'), go = m.querySelector('.kt-go'), im = m.querySelector('.kt-of-i'), on = (x) => m.querySelector(x).checked;
      let mode = 'foto', cv = null, turn = 0;
      const total = () => brl(list.reduce((a, r) => a + val(r), 0)), ask = 'Já tem algum desses? O que faltar eu incluo no seu orçamento.';
      const groups = () => GR.map((l, g) => [l, list.filter((r) => r.g === g)]).filter(([, x]) => x.length);
      async function form() {
        const pr = on('[data-p]'), wy = on('[data-w]'), my = ++turn;
        m.querySelectorAll('[data-m]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === mode)));
        go.innerHTML = mode === 'foto' ? host.icon('camera') + host.photoLabel : host.icon('scripts') + host.offerLabel; im.hidden = mode !== 'foto'; ta.rows = mode === 'foto' ? 3 : 14;
        const line = (r) => `• ${r.qty}x ${nameOf(r)} (cód. ${codeTxt(r.code)})${pr ? `: ${brl(val(r))}` : ''}${wy && r.why ? `\n   ${r.why}` : ''}`;
        ta.value = mode === 'foto' ? `${who ? `Para o seu ${who} ficar completo, sugiro levar também estes itens.` : 'Para o seu kit ficar completo, sugiro levar também estes itens.'}\n\n${ask}`
          : `${who ? `Para usar com ${who}, o kit completo leva também:` : 'Para o seu kit ficar completo, sugiro também:'}\n\n${groups().map(([l, x]) => `*${l}*\n${x.map(line).join('\n')}`).join('\n\n')}${pr ? `\n\nTotal dos acessórios: ${total()}` : ''}\n\n${ask}`;
        if (mode !== 'foto') return;
        go.disabled = true; const c = await sheet(who, groups(), { pr, wy, val, total: total() }); if (my !== turn) return;
        cv = c; im.src = c.toDataURL('image/png'); go.disabled = false;
      }
      m.addEventListener('change', (e) => { if (e.target.type === 'checkbox') form(); });
      m.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') m.remove(); });
      m.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-m]'); if (b) { mode = b.dataset.m; go.disabled = false; form(); return; }
        if (e.target.closest('[data-x]')) { m.remove(); return; }
        if (e.target !== go || !ta.value.trim()) return;
        const text = ta.value, blob = mode === 'foto' ? await new Promise((ok) => cv.toBlob(ok, 'image/png')) : null;
        m.remove(); // sai da frente antes: a imagem é colada na conversa
        try { await (blob ? host.offerPhoto(blob, text) : host.offer(text)); asked.add(at); } catch (_) { return; }
        strip();
      });
      document.body.append(m); form(); m.querySelector('.kt-box').focus({ preventScroll: true });
    }
    // A imagem do cliente: foto pequena, descrição, código, para que serve e preço, separados por grupo
    async function sheet(who, groups, o) {
      const L = 1080, M = 48, F = 112, X = M + F + 26, R = L - M, font = (g, w, s) => { g.font = `${w} ${s}px "Segoe UI", -apple-system, Roboto, sans-serif`; };
      const pics = {}; await Promise.all(groups.flatMap(([, x]) => x).map(async (r) => { const d = await photo(r.code); if (d) await new Promise((ok) => { const i = new Image(); i.onload = () => { pics[r.code] = i; ok(); }; i.onerror = ok; i.src = d; }); }));
      const c = document.createElement('canvas'), g = c.getContext('2d');
      const wrap = (t, w, max) => { const out = []; let l = ''; for (const p of String(t).split(' ')) { if (l && g.measureText(l + ' ' + p).width > w) { out.push(l); l = p; } else l = l ? l + ' ' + p : p; } out.push(l); if (out.length > max) { out.length = max; out[max - 1] += '…'; } return out; };
      const run = (draw) => { // a primeira passada só mede a altura
        let y = 56; const text = (t, x, w, s, color, align) => { font(g, w, s); g.textAlign = align || 'left'; g.fillStyle = color; if (draw) g.fillText(t, x, y); };
        font(g, 700, 44); const head = wrap(who ? `Complete o seu ${who}` : 'Complete o seu kit', R - M, 2);
        y += 14; head.forEach((t) => { text(t, M, 700, 44, '#0f172a'); y += 52; }); y += 4;
        for (const [l, x] of groups) {
          if (draw) { g.fillStyle = '#e0f2fe'; g.fillRect(M, y - 20, R - M, 50); } y += 15; text(l, M + 18, 700, 27, '#075985'); y += 41;
          x.forEach((r, n) => {
            const top = y; if (n && draw) { g.fillStyle = '#e2e8f0'; g.fillRect(X, top - 12, R - X, 2); }
            font(g, 700, 28); const pw = o.pr ? g.measureText(brl(o.val(r))).width + 30 : 0, nm = wrap(`${r.qty > 1 ? r.qty + 'x ' : ''}${nameOf(r)}`, R - X - pw, 3);
            y = top + 28; if (o.pr) text(brl(o.val(r)), R, 700, 30, '#0f172a', 'right');
            nm.forEach((t) => { text(t, X, 700, 28, '#0f172a'); y += 35; });
            text(`Cód. ${codeTxt(r.code)}`, X, 400, 23, '#475569'); y += 31;
            if (o.wy && r.why) { font(g, 400, 25); wrap(r.why, R - X, 2).forEach((t) => { text(t, X, 400, 25, '#0369a1'); y += 32; }); }
            if (draw) { const i = pics[r.code]; if (i) { const k = Math.min(F / i.width, F / i.height); g.drawImage(i, M + (F - i.width * k) / 2, top + (F - i.height * k) / 2, i.width * k, i.height * k); } else { g.fillStyle = '#f1f5f9'; g.fillRect(M, top, F, F); font(g, 400, 20); g.textAlign = 'center'; g.fillStyle = '#64748b'; g.fillText('sem foto', M + F / 2, top + F / 2 + 7); } }
            y = Math.max(y, top + F) + 24;
          });
          y += 16;
        }
        if (o.pr) { if (draw) { g.fillStyle = '#0f172a'; g.fillRect(M, y - 14, R - M, 76); } y += 34; text('Total dos acessórios', M + 24, 600, 29, '#fff'); text(o.total, R - 24, 700, 33, '#fff', 'right'); y += 58; }
        return y + 10;
      };
      c.width = L; const h = run(false); c.height = h; g.fillStyle = '#fff'; g.fillRect(0, 0, L, h); run(true); return c;
    }

    /* ---------- janela Montar kit: 1 o que o cliente quer, 2 perguntas, 3 padrão, 4 conferir ---------- */
    async function open() {
      if (!await load()) { host.toast(host.noTable); return; }
      quote = await host.items(); kits = await host.loadKits(); naming = ''; find = null;
      if (!box) {
        box = document.createElement('div'); box.className = 'kt-back' + (host.phone ? ' kt-phone' : '');
        box.innerHTML = '<div class="kt-box" role="dialog" aria-modal="true" aria-label="Montar kit" tabindex="-1"><div class="kt-head"><button type="button" class="kt-prev" data-kt="prev" aria-label="Voltar">‹</button><strong></strong><button type="button" class="kt-close" data-kt="close">✕ Fechar</button></div><div class="kt-steps"></div><div class="kt-body"><div class="kt-form"></div><div class="kt-rows"></div></div><div class="kt-foot"></div></div>';
        document.body.append(box);
        box.addEventListener('click', onClick); box.addEventListener('input', onInput); box.addEventListener('change', onChange);
        box.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && e.target.matches('[data-name]')) saveKit(); });
        // Esc vale mesmo com o foco fora da janela, e não chega ao WhatsApp
        document.addEventListener('keydown', (e) => { if (box.hidden || e.key !== 'Escape') return; e.stopPropagation(); e.preventDefault(); if (find) { find = null; body(); } else close(); }, true);
        box.addEventListener('mousedown', (e) => { box._down = e.target === box; });
      }
      box.hidden = false; go('home');
    }
    const close = () => { box.hidden = true; };
    const q = (s) => box.querySelector(s);
    const STEPS = [['home', 'Cliente quer'], ['ask', 'Perguntas'], ['pad', 'Padrão'], ['check', 'Conferir']];
    function go(v) { view = v; find = null; naming = ''; draw(); }
    function draw() {
      const t = K.TYPES[tab], n = STEPS.findIndex(([v]) => v === view), free = tab === 'livre' && view === 'check';
      q('.kt-head strong').textContent = view === 'home' ? '📦 Montar kit' : view === 'meus' ? '⭐ Meus kits' : free ? '⭐ Kit do zero' : `${t.icon} ${t.name}`;
      q('.kt-prev').hidden = view === 'home';
      const st = q('.kt-steps'); st.hidden = view === 'meus' || free;
      st.innerHTML = STEPS.map(([v, l], x) => `<button type="button" data-go="${v}" ${x < n ? '' : 'disabled'} class="${x === n ? 'on' : x < n ? 'ok' : ''}"${x === n ? ' aria-current="step"' : ''}><i>${x < n ? '✓' : x + 1}</i>${l}</button>`).join('');
      form(); body(); q('.kt-body').scrollTop = 0; q('.kt-box').focus({ preventScroll: true });
    }
    const total = (l) => l.reduce((a, r) => a + r.price * r.qty, 0);
    function form() {
      const el = q('.kt-form'), t = K.TYPES[tab]; el.className = 'kt-form kt-v-' + view;
      if (view === 'home') {
        el.innerHTML = `<h3>O que o cliente quer?</h3><div class="kt-grid">${Object.entries(K.TYPES).map(([k, x]) => `<button type="button" data-type="${k}"><i>${x.icon}</i><b>${x.name}</b><span>${x.sub}</span></button>`).join('')}</div>
          <button type="button" class="kt-mine" data-kt="mine"><i>⭐</i><span><b>Meus kits</b><small>${kits.length ? `${kits.length} ${kits.length === 1 ? 'kit salvo' : 'kits salvos'}` : 'Salve os seus modelos e reaproveite'}</small></span><em>›</em></button>`;
      } else if (view === 'ask') {
        const s = cur(), i = K.clean(tab, s.inp);
        el.innerHTML = `<div class="kt-about"><p>${esc(t.about)}</p><p><b>Vem no kit:</b> ${esc(t.sub.charAt(0).toLowerCase() + t.sub.slice(1))}.</p></div>` + K.asked(tab, i).map((f) => `<div class="kt-f"><label${f.opts ? '' : ` for="kt-i-${f.k}"`}>${f.label}</label>${f.opts
          ? `<div class="kt-seg">${K.optsOf(f, i).map(([v, l]) => `<button type="button" data-f="${f.k}" data-v="${v}" class="${i[f.k] === v ? 'on' : ''}" aria-pressed="${i[f.k] === v}">${l}</button>`).join('')}</div>`
          : `<div class="kt-num"><button type="button" data-step="-1" data-k="${f.k}" aria-label="Diminuir">−</button><input id="kt-i-${f.k}" data-in="${f.k}" inputmode="numeric" value="${esc(i[f.k])}" autocomplete="off"><button type="button" data-step="1" data-k="${f.k}" aria-label="Aumentar">+</button>${(f.quick || []).map((v) => `<button type="button" class="kt-quick${Number(i[f.k]) === v ? ' on' : ''}" data-f="${f.k}" data-v="${v}">${v}</button>`).join('')}</div>`}${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</div>`).join('');
      } else if (view === 'pad') {
        const s = cur();
        el.innerHTML = `<h3>Qual padrão?</h3><p class="kt-lead">As mesmas respostas, com produtos diferentes. Toque em um para conferir a lista.</p>` + K.PADS.map(([p, ic, l]) => {
          const on = lines({ ...s, inp: { ...s.inp, pad: p }, picks: {}, off: {}, qty: {}, extras: [] }).rows.filter((r) => r.on), main = on.filter((r) => t.main.includes(r.role));
          return `<button type="button" class="kt-pad${s.inp.pad === p && s.seen ? ' on' : ''}" data-pad="${p}"><span class="kt-pad-h"><b>${ic} ${l}</b><strong>${brl(total(on))}</strong></span><small>${esc(t.pads[p])}</small>${main.map((r) => `<span class="kt-pad-l">${r.qty}× ${esc(r.label)}<i>${esc(r.name)}</i></span>`).join('')}<em>${on.length - main.length > 0 ? `mais ${on.length - main.length} ${on.length - main.length === 1 ? 'item' : 'itens'}` : ''}</em></button>`; }).join('');
      } else if (view === 'check' && t) {
        const s = cur(), pad = K.PADS.find(([p]) => p === K.clean(tab, s.inp).pad);
        el.innerHTML = `${s.id ? `<div class="kt-kname">⭐ <b>${esc(s.name)}</b><button type="button" class="kt-link" data-kt="reset">Voltar ao padrão</button></div>` : ''}<div class="kt-ans"><button type="button" data-go="pad"><b>${pad[1]} ${pad[2]}</b> <u>mudar</u></button><button type="button" data-go="ask"><b>📝 Respostas</b> <u>mudar</u><div>${K.answers(tab, s.inp).map((x) => `<span>${esc(x.label)}: <b>${esc(x.v)}</b></span>`).join('')}</div></button></div>`;
      } else el.innerHTML = '';
    }
    function mine() {
      return `${kits.length ? kits.map((k) => { const l = lines(k).rows.filter((r) => r.on); return `<div class="kt-my"><button type="button" class="kt-my-o" data-kt="open" data-id="${k.id}"><b>${K.TYPES[k.type] ? K.TYPES[k.type].icon : '⭐'} ${esc(k.name)}</b><span>${l.length} ${l.length === 1 ? 'produto' : 'produtos'} · ${brl(total(l))}</span></button><button type="button" class="kt-x" data-kt="del" data-id="${k.id}" aria-label="Excluir ${esc(k.name)}">${k._sure ? 'Excluir?' : '🗑️'}</button></div>`; }).join('') : '<div class="kt-empty">Você ainda não salvou nenhum kit.<br>Monte um, troque pelos modelos que você usa e toque em <b>💾 Salvar kit</b>.</div>'}
        <button type="button" class="kt-wide" data-kt="blank">➕ Criar kit do zero</button>
        ${quote.length ? `<button type="button" class="kt-wide" data-kt="fromq">🧾 Fazer kit com ${quote.length === 1 ? 'o produto' : `os ${quote.length} produtos`} deste orçamento</button>` : ''}`;
    }
    function body() {
      const el = q('.kt-rows'), ft = q('.kt-foot');
      if (view !== 'check') {
        el.innerHTML = view === 'meus' ? mine() : '';
        ft.hidden = view !== 'ask'; ft.innerHTML = view === 'ask' ? '<button type="button" class="kt-go kt-next" data-go="pad">Continuar</button>' : ''; return;
      }
      ft.hidden = false;
      const s = cur(), b = lines(s, true), on = b.rows.filter((r) => r.on), conf = on.filter((r) => !r.ok).length, t = K.TYPES[tab];
      const row = (r) => `<div class="kt-r${r.on ? '' : ' off'}"><input type="checkbox" data-on="${r.key}" ${r.on ? 'checked' : ''} aria-label="Levar ${esc(r.label)}"><div class="kt-r-i"><div class="kt-r-l">${esc(r.label)}${r.ok ? '' : '<em>⚠️ Confirmar</em>'}${r.has ? `<em class="q">Já tem ${r.has} no orçamento</em>` : ''}</div><div class="kt-r-n">${esc(r.name)}</div>${r.why ? `<div class="kt-r-w">${esc(r.why)}</div>` : ''}<div class="kt-r-w">${/^b/.test(r.code || '') ? 'Cód. B2B ' : 'Cód. '}${esc(codeTxt(r.code || '—'))}</div></div>
          <div class="kt-r-c"><div class="kt-qty"><button type="button" data-q="-1" data-key="${r.key}" aria-label="Menos">−</button><input inputmode="numeric" data-qty="${r.key}" value="${r.qty}" aria-label="Quantidade de ${esc(r.label)}"><button type="button" data-q="1" data-key="${r.key}" aria-label="Mais">+</button></div><div class="kt-r-p">${r.price > 0 ? brl(r.price * r.qty) : 'sem preço'}${r.old ? '<small>preço de dez/2026, confira</small>' : r.site ? `<small>no site: ${brl(r.site)}</small>` : ''}</div>${r.extra != null ? `<button type="button" class="kt-sw" data-kt="rm" data-n="${r.extra}">✕ Tirar</button>` : `<button type="button" class="kt-sw" data-kt="swap" data-r="${r.role}">🔄 Trocar</button>`}</div>${find && find.role === r.role && r.role ? finder() : ''}</div>`;
      const opt = b.rows.filter((r) => r.role && /^Opcional/.test(r.why)), base = b.rows.filter((r) => !opt.includes(r));
      el.innerHTML = b.warns.map((w) => `<div class="kt-warn">⚠️ ${esc(w)}</div>`).join('')
        + (conf ? `<div class="kt-conf">${conf} ${conf === 1 ? 'item está marcado' : 'itens estão marcados'} com ⚠️: confira antes de vender.</div>` : '')
        + base.map(row).join('') + (opt.length ? `<h4>Opcionais</h4>${opt.map(row).join('')}` : '')
        + (find && !find.role ? finder() : `<button type="button" class="kt-wide" data-kt="more-item">➕ Colocar outro produto no kit</button>`) + b.notes.map((n) => `<div class="kt-note">${esc(n)}</div>`).join('')
        + (t && t.src ? `<details class="kt-src"><summary>De onde vêm as contas</summary><ul>${t.src.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>` : '');
      foot(on, total(on));
    }
    // Rodapé: os botões ficam no lugar quando só o valor muda, para não perder o toque de quem sai de um campo direto para eles
    function foot(on, sum) {
      const ft = q('.kt-foot');
      if (naming !== '') { if (!ft.querySelector('[data-name]')) ft.innerHTML = `<div class="kt-name"><input data-name placeholder="Nome do kit, ex.: Kit 4 câmeras" maxlength="50" value="${esc(naming === true ? '' : naming)}"><button type="button" class="kt-go" data-kt="save">Salvar</button><button type="button" class="kt-sec" data-kt="noname">Cancelar</button></div>`; return; }
      if (!ft.querySelector('.kt-sum')) ft.innerHTML = '<div class="kt-sum"><span></span><strong></strong></div><button type="button" class="kt-sec" data-kt="name">💾 Salvar kit</button><button type="button" class="kt-go" data-kt="go">Colocar no orçamento</button>';
      ft.querySelector('span').textContent = `${on.length} ${on.length === 1 ? 'produto' : 'produtos'}`; ft.querySelector('strong').textContent = brl(sum);
      ft.querySelectorAll('button').forEach((b) => { b.disabled = !on.length; });
    }
    const keep = (fn) => { const b = q('.kt-body'), y = b.scrollTop; fn(); b.scrollTop = y; };
    function finder() {
      return `<div class="kt-find"><div class="kt-find-h"><input type="search" data-find placeholder="${find.role ? 'Procurar outro modelo' : 'Nome ou código do produto'}" value="${esc(find.q)}" autocomplete="off"><button type="button" class="kt-link" data-kt="nofind">Fechar</button></div>${find.role ? `<label class="kt-all"><input type="checkbox" data-all ${find.all ? 'checked' : ''}> Procurar em toda a Tabela</label>` : ''}<div class="kt-res">${results()}</div></div>`;
    }
    function results() {
      const fam = find.role && !find.all ? P[find.code].f : '', w = norm(find.q).split(/\s+/).filter(Boolean);
      if (!fam && !w.length) return '<div class="kt-note">Digite o nome ou o código.</div>';
      // Itens só do B2B ficam numa família só: mostra os do mesmo tipo pela primeira palavra
      const first = fam === 'Só no B2B' ? P[find.code].n.split(' ')[0] : '';
      const l = ALL.filter((p) => p.p > 0 && p.k !== find.code && (!fam || p.f === fam) && (!first || p.n.startsWith(first)) && w.every((x) => p._s.includes(x)));
      return l.slice(0, 25).map((p) => `<button type="button" data-kt="use" data-c="${p.k}"><span>${esc(p.n)}<small>Cód. ${esc(codeTxt(p.k))}</small></span><b>${brl(p.p)}</b></button>`).join('') + (l.length > 25 ? `<div class="kt-note">Mais ${l.length - 25}. Escreva para afinar.</div>` : l.length ? '' : '<div class="kt-note">Nada encontrado.</div>');
    }

    const setQty = (key, v) => { const s = cur(), n = int(v, 1); if (key[0] === 'x' && s.extras[key.slice(1)]) s.extras[key.slice(1)].qty = n; else s.qty[key] = n; };
    const setInp = (k, v) => { const s = cur(), f = K.TYPES[tab].fields.find((x) => x.k === k); s.inp[k] = f.opts ? v : Math.min(f.max, int(v, f.min)); s.qty = {}; if (f.opts) s.picks = {}; };
    const storeKits = () => host.saveKits(kits.map(({ _sure, ...k }) => k));
    async function saveKit() {
      const s = cur(), name = q('[data-name]').value.trim(); if (!name) { q('[data-name]').focus(); return; }
      const same = kits.find((k) => norm(k.name) === norm(name)), id = same ? same.id : 'k' + Date.now();
      const k = JSON.parse(JSON.stringify({ ...s, id, name })); kits = [k, ...kits.filter((x) => x.id !== id)]; s.id = id; s.name = name; naming = '';
      await storeKits(); form(); body(); host.toast(`⭐ “${name}” ${same ? 'atualizado' : 'salvo em Meus kits'}`);
    }
    async function onClick(e) {
      if (e.target === box) { if (box._down) close(); return; }
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset, s = view === 'meus' || view === 'home' ? null : cur();
      if (d.type) { tab = d.type; go('ask'); return; }
      if (d.go) { go(d.go); return; }
      if (d.pad) { if (s.inp.pad !== d.pad) { s.inp.pad = d.pad; s.picks = {}; s.qty = {}; s.off = {}; } s.seen = 1; go('check'); return; }
      if (d.f) { setInp(d.f, d.v); keep(form); return; }
      if (d.step) { setInp(d.k, Number(s.inp[d.k]) + Number(d.step)); keep(form); return; }
      if (d.q) { setQty(d.key, lines(s, true).rows.find((r) => r.key === d.key).qty + Number(d.q)); keep(body); return; }
      switch (d.kt) {
        case 'close': close(); break;
        case 'prev': go(view === 'meus' || view === 'ask' ? 'home' : tab === 'livre' ? 'meus' : view === 'check' ? 'pad' : 'ask'); break;
        case 'mine': go('meus'); break;
        case 'swap': find = find && find.role === d.r ? null : { role: d.r, code: lines(s, true).rows.find((r) => r.role === d.r).code, q: '', all: false }; keep(body); break;
        case 'more-item': find = { role: '', code: '', q: '', all: true }; keep(body); q('[data-find]').focus(); q('.kt-find').scrollIntoView({ block: 'nearest' }); break;
        case 'nofind': find = null; keep(body); break;
        case 'use': if (find.role) { s.picks[find.role] = d.c; delete s.qty[find.role]; } else { const x = s.extras.find((y) => y.code === d.c); if (x) x.qty++; else s.extras.push({ code: d.c, qty: 1, name: P[d.c].n, price: P[d.c].p }); } find = null; keep(body); break;
        case 'rm': s.extras.splice(Number(d.n), 1); keep(body); break;
        case 'reset': S[tab] = { ...fresh(tab), inp: s.inp, seen: 1 }; draw(); break;
        case 'name': naming = s.name || true; body(); q('[data-name]').focus(); break;
        case 'noname': naming = ''; body(); break;
        case 'save': saveKit(); break;
        case 'blank': S.livre = fresh('livre'); tab = 'livre'; go('check'); find = { role: '', code: '', q: '', all: true }; body(); break;
        case 'fromq': S.livre = fresh('livre'); S.livre.extras = quote.map((x) => ({ code: x.code, name: x.name, price: x.price, qty: x.qty })); tab = 'livre'; go('check'); naming = true; body(); q('[data-name]').focus(); break;
        case 'open': { const k = kits.find((x) => x.id === d.id); tab = k.type; const { _sure, ...c } = k; S[tab] = JSON.parse(JSON.stringify(c)); S[tab].seen = 1; go('check'); break; }
        case 'del': { const k = kits.find((x) => x.id === d.id); if (!k._sure) { k._sure = true; body(); break; } kits = kits.filter((x) => x !== k); await storeKits(); body(); host.toast('🗑️ Kit excluído'); break; }
        case 'go': { const l = lines(s, true).rows.filter((r) => r.on).map(asItem); close(); const nm = s.name || (K.TYPES[tab] ? 'Kit ' + K.TYPES[tab].name : 'Kit'); await put(l, `${nm}: ${l.length} ${l.length === 1 ? 'produto' : 'produtos'} no orçamento`); host.toast(`📦 ${nm} no orçamento`); break; }
      }
    }
    function onInput(e) {
      const d = e.target.dataset;
      if (d.find !== undefined) { find.q = e.target.value; q('.kt-res').innerHTML = results(); }
      if (d.in && e.target.value !== '') setInp(d.in, e.target.value);
      if (d.qty && e.target.value !== '') { setQty(d.qty, e.target.value); const l = lines(cur(), true).rows, on = l.filter((r) => r.on), x = l.find((r) => r.key === d.qty);
        e.target.closest('.kt-r').querySelector('.kt-r-p').firstChild.textContent = x.price > 0 ? brl(x.price * x.qty) : 'sem preço'; foot(on, total(on)); }
      if (d.name !== undefined) naming = e.target.value || true;
    }
    function onChange(e) {
      const d = e.target.dataset, s = view === 'meus' || view === 'home' ? null : cur();
      if (d.in) { e.target.value = s.inp[d.in]; const f = e.target.closest('.kt-f'); f.querySelectorAll('.kt-quick').forEach((x) => x.classList.toggle('on', x.dataset.v === String(s.inp[d.in]))); }
      if (d.on) { if (d.on[0] === 'x' && s.extras[d.on.slice(1)]) s.extras[d.on.slice(1)].off = !e.target.checked; else s.off[d.on] = !e.target.checked; keep(body); }
      if (d.qty) e.target.value = lines(s, true).rows.find((r) => r.key === d.qty).qty;
      if (d.all !== undefined) { find.all = e.target.checked; q('.kt-res').innerHTML = results(); }
    }

    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-kt-open]')) { open(); return; }
      const bar = host.barEl(), el = e.target.closest('[data-kt-cod]') || (bar && bar.contains(e.target) ? bar : null), b = el && e.target.closest('[data-kt]'); if (!b) return;
      const at = el._at || '', role = b.dataset.r, r = (el._list || []).find((x) => x.role === role), on = (el._list || []).filter((x) => x.on);
      switch (b.dataset.kt) {
        case 'undo': undo(); break;
        case 'add': // um por vez. Na Busca o item fica na lista com ✓; na cotação ele sobe para os produtos
          lastGone = null; b.disabled = true; if (at) mark(at).put.add(r.code); host.change([asItem(r)], 1).then(strip); host.toast(`🧾 ${r.label} ${host.where}`); break;
        case 'eng': eng = mexe(at) ? null : { at, modo: '', s: new Set() }; adding = null; strip(); break;
        case 'g-add': case 'g-edit': case 'g-del': case 'g-lixo': { const m = { 'g-add': 'add', 'g-edit': 'edit', 'g-del': 'del', 'g-lixo': 'lixo' }[b.dataset.kt]; adding = null;
          eng = { at, modo: eng.modo === m || (m === 'add' && eng.modo === 'lixo') ? '' : m, s: new Set() }; if (m === 'lixo' && !eng.modo) eng.modo = 'add'; strip(); break; }
        case 'g-tira': { // vale para sempre neste produto, com qualquer cliente. Vai para ♻️ Excluídos
          const n = eng.s.size, l = [...(meus[at] || [])];
          (el._list || []).filter((x) => eng.s.has(x.role)).forEach((x) => { const i = l.findIndex((y) => x.mine ? y.code === x.code && !y.role : y.role === x.role); if (i >= 0) l[i] = { ...l[i], out: 1 }; else l.push({ code: x.code, name: P[x.code].n, price: P[x.code].p, role: x.role, out: 1 }); });
          meus[at] = l; eng = { at, modo: '', s: new Set() }; host.toast(`🗑 ${n} ${n === 1 ? 'item excluído' : 'itens excluídos'}. Para trazer de volta: ⚙️ Adicionar, Excluídos.`); saveMine(); break; }
        case 'g-volta': devolve(at, b.dataset.c); host.toast('♻️ Item de volta às sugestões.'); saveMine(); break;
        case 'ed-pick': adding = null; eng = { ...eng, role, code: r.code, qty: r.qty, why: r.why || '' }; strip().then(() => el.querySelector('.kt-ed')?.scrollIntoView({ block: 'nearest' })); break;
        case 'ed-troca': adding = adding ? null : { at, q: '' }; strip().then(() => el.querySelector('[data-kt-find]')?.focus({ preventScroll: true })); break;
        case 'ed-no': adding = null; eng = { at, modo: 'edit', s: new Set() }; strip(); break;
        case 'ed-orig': meus[at] = meus[at].filter((x) => x.role !== eng.role); if (!meus[at].length) delete meus[at]; delete mark(at).qty[eng.role]; adding = null; eng = { at, modo: '', s: new Set() }; host.toast('↩️ Voltou a sugestão original.'); saveMine(); break;
        case 'ed-ok': { const x = el._list.find((y) => y.role === eng.role), l = [...(meus[at] || [])], i = l.findIndex((y) => x.mine ? y.code === x.code && !y.role : y.role === x.role), p = P[eng.code] || X[eng.code];
          const novo = { code: eng.code, name: p.n, price: p.p, qty: int(eng.qty, 1), why: String(eng.why).trim(), ...(x.mine ? {} : { role: x.role, ed: 1 }) }; if (i >= 0) l[i] = novo; else l.push(novo);
          meus[at] = l; delete mark(at).qty[x.role]; adding = null; eng = { at, modo: '', s: new Set() }; host.toast('✅ Sugestão editada. Vale sempre neste produto.'); saveMine(); break; }
        case 'mine-open': if (adding) { adding = null; strip(); break; } adding = { at, q: '' }; strip().then(() => el.querySelector('[data-kt-find]')?.focus({ preventScroll: true })); break;
        case 'mine-close': adding = null; strip(); break;
        case 'mine-put': { // vale para sempre neste produto, com qualquer cliente
          const c = b.dataset.c, p = P[c] || X[c], l = meus[at] || [];
          const troca = eng && eng.at === at && eng.modo === 'edit', fora = l.find((x) => x.out && x.code === c);
          if (troca && c === eng.code) { adding = null; strip(); break; }
          if (fora && !troca) { devolve(at, c); adding = null; host.toast('♻️ Item de volta às sugestões.'); saveMine(); break; }
          if ((el._list || []).some((x) => x.code === c) || l.some((x) => x.code === c)) { host.toast('Esse item já está na lista.'); break; }
          if (troca) { P[c] = p; eng.code = c; eng.why = ''; adding = null; strip(); break; }
          meus[at] = [...l, { code: c, name: p.n, price: p.p }]; adding = null; host.toast('⭐ Item guardado. Vai aparecer sempre neste produto.'); saveMine(); break; }
        case 'offer': offer(on, el, at); break;
        case 'less': case 'plus': mark(at).qty[role] = int(r.qty + (b.dataset.kt === 'plus' ? 1 : -1), 1); mark(at).off[role] = false; strip(); break;
        case 'wire': wire = b.dataset.v; strip(); break;
        case 'hide': gone.add(role); lastGone = { ...r, at }; strip(); break;
        case 'never': never.add(lastGone.role); host.saveNever([...never]); host.toast(`${lastGone.label} não será mais sugerido`); lastGone = null; strip(); break;
        case 'back': gone.clear(); never.clear(); host.saveNever([]); lastGone = null; strip(); break;
        case 'see': seen.add(at); closed.delete(at); strip(); break;
        case 'shut': seen.delete(at); closed.add(at); strip(); break;
      }
    });
    document.addEventListener('input', (e) => { const c = e.target.dataset && e.target.dataset.ktEd; if (c && eng) { eng[c] = e.target.value; return; } if (!e.target.matches || !e.target.matches('[data-kt-find]') || !adding) return; adding.q = e.target.value; showHits(e.target.closest('.kt-host')); e.target.closest('.kt-more').scrollIntoView({ block: 'nearest' }); });
    document.addEventListener('change', (e) => {
      const fora = eng && e.target.dataset && e.target.dataset.ktOut; if (fora) { eng.s[e.target.checked ? 'add' : 'delete'](fora); strip(); return; }
      const role = e.target.dataset && e.target.dataset.ktOn; if (!role) return;
      const el = e.target.closest('.kt-host'), m = mark(el._at || ''); m.off[role] = !e.target.checked; strip();
    });
    host.onQuote(async () => {
      const now = await host.items(); if (!now.length) { gone.clear(); lastGone = null; }
      // A cotação mudou por outro caminho (item tirado, outra cotação aberta): o Desfazer já não vale
      if (lastAdd && sig(now) !== lastAdd.sig) lastAdd = null;
      strip();
    });
    // Tabela nova, backup importado ou painel que acabou de aparecer
    const reload = async () => { never = new Set(await host.loadNever()); meus = (await host.loadMine()) || {}; await load(); await strip(); };
    host.onData(reload); reload();
    if (host.onSearch) host.onSearch(strip); // resultado novo na Busca
  }
  window.COPKitsUI = { start };
})();
