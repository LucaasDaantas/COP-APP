/* COP-Vendas · Tela do 📦 Montar kit, igual na extensão e no aplicativo.
   COPKitsUI.start(host): host lê e grava a cotação, traz os produtos (Tabela PE) e guarda os kits do vendedor. */
(() => {
  'use strict';
  const K = window.COPKits;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = (n) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const codeTxt = (k) => String(k).replace(/^b/, '');
  const int = (v, min) => Math.max(min, Math.min(9999, Math.round(Number(String(v).replace(',', '.')) || 0)));

  function start(host) {
    let P = {}, ALL = [];
    let quote = [], kits = [], tab = 'cam', view = 'home', S = {}, box = null, find = null, naming = '', lastAdd = null;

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
      return true;
    }

    /* ---------- aviso com Desfazer, logo abaixo dos produtos ---------- */
    const sig = (l) => l.map((x) => `${x.code || x.name}:${x.qty}`).sort().join('|');
    function bar() {
      const el = host.barEl(); if (!el) return;
      el.innerHTML = lastAdd ? `<div class="kt-done"><span>✅ ${esc(lastAdd.text)}</span><button type="button" data-kt="undo">Desfazer</button></div>` : '';
    }
    async function put(list, text) { await host.change(list, 1); lastAdd = { list, text, sig: sig(await host.items()) }; bar(); }
    async function undo() { if (!lastAdd) return; const l = lastAdd.list; lastAdd = null; bar(); await host.change(l, -1); host.toast('↩ Desfeito'); }
    const asItem = (r) => ({ code: r.code, name: r.name || P[r.code].n, price: r.price != null ? r.price : P[r.code].p, qty: r.qty });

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
      const el = host.barEl(); if (el && el.contains(e.target) && e.target.closest('[data-kt="undo"]')) undo();
    });
    // A cotação mudou por outro caminho (item tirado, outra cotação aberta): o Desfazer já não vale
    host.onQuote(async () => { if (lastAdd && sig(await host.items()) !== lastAdd.sig) { lastAdd = null; bar(); } });
  }
  window.COPKitsUI = { start };
})();
