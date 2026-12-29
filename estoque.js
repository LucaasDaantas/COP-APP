/* Vendaliado no celular: 📦 estoque de Recife e Olinda, do banco de dados.
   O banco é preenchido pelo relatório de estoque importado no Dashboard. O app só mostra, sempre com a data do relatório.
   Relatório importado no próprio celular (relatorios.js) fica com cel: true e vale até o computador mandar um mais novo.
   { r: { at, items: { código da Tabela PE ou B2B-id: quantidade } }, o: { … } } — cada filial tem a data do seu relatório.
   complete: o relatório traz tudo o que tem estoque; doubt: códigos parecidos, sem certeza. */
(function () {
  'use strict';
  const DATA = 'copc_estoque_banco';
  const NAMES = { r: 'Recife', o: 'Olinda' };
  const PAGE = 60;
  const OLD_H = 3; // mesma regra do aviso no computador: relatório novo a cada 3 horas
  const $ = (id) => document.getElementById(id);
  const A = () => window.COP_api;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let data = {}; try { data = JSON.parse(localStorage.getItem(DATA)) || {}; } catch (_) {}
  let tab = 'ok', query = '', max = PAGE;

  const isNum = (n) => typeof n === 'number' && Number.isFinite(n);
  const day = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
  function when(at) {
    const t = Date.parse(at || ''); if (!Number.isFinite(t)) return { txt: 'sem data', old: true };
    const h = new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const n = Math.round((day(Date.now()) - day(t)) / 86400000), hours = Math.floor((Date.now() - t) / 3600000);
    const ago = n > 1 ? ` (há ${n} dias)` : hours >= OLD_H ? ` (há ${hours} h)` : '';
    return { txt: `${n <= 0 ? 'hoje' : n === 1 ? 'ontem' : new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} ${n > 1 ? '' : h}`.trim() + ago, old: hours >= OLD_H };
  }
  const has = () => !!(data.r || data.o);
  // relatório completo só traz o que tem estoque: quem não está nele tem zero (menos os códigos em dúvida)
  const qty = (b, cod) => { const d = data[b]; if (!d) return null; if (isNum(d.items[cod])) return d.items[cod]; return d.complete && !(d.doubt || []).includes(cod) ? 0 : null; };
  // ✂️ cabo vendido por metro: "m" no lugar de "un" e a norma de corte da empresa (shared/corte-cabo.js, igual ao da extensão)
  const cut = (cod) => { const p = cod && A().byCod(cod); return p ? window.COP_CORTE.of({ name: p.resumo, sku: String(cod).replace(/^B2B-/, '') }) : null; };
  const unit = (cod) => { const c = cut(cod); return c && c.unit === 'm' ? 'm' : 'un'; };
  const cutLine = (cod) => { const c = cut(cod); return c ? `<div class="m-cut"><b>✂️ ${esc(c.kind)}:</b> ${esc(c.text)}</div>` : ''; };
  const cutCheck = (cod, q) => { const c = cut(cod); return c && !inDoubt(cod) ? window.COP_CORTE.check(c, q, ['r', 'o'].map((b) => ({ name: NAMES[b], qty: qty(b, cod) }))) : ''; };
  const pill = (b, cod) => { const n = qty(b, cod); return `<span class="m-est-p ${n === null ? 'is-nd' : n > 0 ? 'is-ok' : 'is-no'}">${NAMES[b]} <b>${n === null ? (data[b] ? 'não veio' : 'sem relatório') : n > 0 ? `${n.toLocaleString('pt-BR')} ${unit(cod)}` : 'sem estoque'}</b></span>`; };
  const pills = (cod) => `<span class="m-est-ps">${pill('r', cod)}${pill('o', cod)}</span>`;
  function stamp() {
    const r = data.r && when(data.r.at), o = data.o && when(data.o.at);
    const txt = r && o && r.txt !== o.txt ? `Recife ${r.txt} · Olinda ${o.txt}` : (r || o).txt;
    return { txt, old: !!((r && r.old) || (o && o.old)) };
  }

  /* linha no cartão da Busca */
  const line = (cod) => stockLine(cod) + cutLine(cod);
  function stockLine(cod) {
    if (!has()) return '';
    if (inDoubt(cod)) return '<div class="m-est is-nd">📦 Estoque em dúvida: o relatório traz este produto com outro código. Confira no sistema.</div>';
    if (qty('r', cod) === null && qty('o', cod) === null) return '<div class="m-est is-nd">📦 Este produto não veio no relatório de estoque</div>';
    const w = stamp();
    return `<div class="m-est${w.old ? ' is-old' : ''}"><div>${pills(cod)}<small>📦 Relatório ${w.old ? '⚠️ ' : ''}de ${w.txt}</small></div></div>`;
  }

  /* 📤 linhas para o cliente no Enviar foto + preço, no mesmo formato da extensão. mode: 'qtd' (com quantidade), 'sim' (só onde tem) ou 'nao'.
     Produto em dúvida ou que não veio no relatório: nada, para não afirmar que falta. */
  const inDoubt = (cod) => ['r', 'o'].some((b) => data[b] && (data[b].doubt || []).includes(cod));
  function forClient(cod, mode) {
    if (mode === 'nao' || !has() || inDoubt(cod)) return '';
    const l = ['r', 'o'].map((b) => [NAMES[b], qty(b, cod)]).filter((x) => x[1] !== null);
    if (!l.length) return '';
    if (!l.some((x) => x[1] > 0)) return `❌ Sem estoque no momento (${l.map((x) => x[0]).join(' e ')})`;
    return [...l.filter((x) => x[1] > 0).map(([n, q]) => `✅ Pronta entrega: ${n}${mode === 'qtd' ? ` ${q.toLocaleString('pt-BR')} ${unit(cod)}` : ''}`),
      ...l.filter((x) => !(x[1] > 0)).map(([n]) => `❌ ${n}: indisponível`)].join('\n');
  }
  // situação de cada produto num envio com vários: 'ok', 'zero' (sem estoque onde foi conferido) ou 'nd' (em dúvida ou fora do relatório)
  function state(cod) { const t = forClient(cod, 'sim'); return !t ? 'nd' : t.startsWith('✅') ? 'ok' : 'zero'; }
  // situação do produto, só para quem envia (o cliente não vê)
  function sendInfo(cod) {
    if (!has()) return { ok: false, msg: 'Ainda não chegou relatório de estoque. Vai só o preço.' };
    if (inDoubt(cod)) return { ok: false, msg: 'Estoque em dúvida: confira no sistema. O cliente não recebe nada sobre estoque.' };
    if (qty('r', cod) === null && qty('o', cod) === null) return { ok: false, msg: 'Este produto não veio no relatório. O cliente não recebe nada sobre estoque.' };
    const w = stamp(); return { ok: true, old: w.old, msg: w.old ? `⚠️ Relatório de ${w.txt}. Confira no sistema antes de enviar.` : `Relatório de ${w.txt}` };
  }

  /* 🧾 Orçamento: a quantidade pedida cabe no estoque? Só para quem monta a cotação; não entra na mensagem nem trava o envio.
     corte: cabe no estoque, mas foge da norma de corte do cabo
     ok: uma filial cobre sozinha · junta: só somando Recife e Olinda · falta: nem somando · duvida: não dá para afirmar */
  const un = (n) => n.toLocaleString('pt-BR');
  function check(cod, q) {
    if (!has() || !cod) return null;
    if (inDoubt(cod)) return { st: 'duvida', msg: 'Estoque em dúvida: o relatório traz este produto com outro código. Confira no sistema.' };
    const r = qty('r', cod), o = qty('o', cod);
    if (r === null && o === null) return { st: 'duvida', msg: 'Este produto não veio no relatório de estoque. Confira no sistema.' };
    if (r >= q || o >= q) return { st: 'ok' };
    if (r === null || o === null) return { st: 'duvida', msg: `${r === null ? 'Olinda' : 'Recife'} tem ${un(r === null ? o : r)} de ${un(q)}. ${r === null ? 'Recife' : 'Olinda'} não veio no relatório: confira no sistema.` };
    const sum = r + o, each = `Recife ${un(r)} · Olinda ${un(o)}`;
    if (sum >= q) return { st: 'junta', msg: `Nenhuma filial tem ${un(q)} sozinha. Só juntando: ${each}` };
    return { st: 'falta', msg: sum ? `${q - sum === 1 ? 'Falta 1' : `Faltam ${un(q - sum)}`}: pedido ${un(q)}, estoque ${un(sum)} (${each})` : 'Sem estoque em Recife e Olinda' };
  }
  function withCut(cod, q, x) {
    const msg = cutCheck(cod, q);
    if (!msg) return x;
    return x.st === 'ok' ? { st: 'corte', msg } : { ...x, msg: `${x.msg}. ${msg}` };
  }
  // items do Orçamento → aviso de cada linha e o resumo. O mesmo produto em duas linhas conta somado.
  function quoteCheck(items) {
    if (!has()) return null;
    const tot = new Map(), n = new Map();
    items.forEach((i) => { if (i.codigo) { tot.set(i.codigo, (tot.get(i.codigo) || 0) + (Number(i.qty) || 0)); n.set(i.codigo, (n.get(i.codigo) || 0) + 1); } });
    if (!tot.size) return null;
    const res = new Map([...tot].map(([c, q]) => [c, withCut(c, q, check(c, q))])), w = stamp(), count = (st) => [...res.values()].filter((x) => x.st === st).length;
    return { lines: items.map((i) => { const x = i.codigo && res.get(i.codigo); if (!x || x.st === 'ok') return null; return n.get(i.codigo) > 1 && !['duvida', 'corte'].includes(x.st) ? { st: x.st, msg: `${x.msg}. Somei as ${n.get(i.codigo)} linhas deste produto.` } : x; }),
      falta: count('falta'), junta: count('junta'), duvida: count('duvida'), corte: count('corte'), when: w.txt, old: w.old };
  }

  /* 📦 lista em Ajustes */
  function sets() {
    const all = A().getProducts().map((p) => ({ p, r: qty('r', p.codigo), o: qty('o', p.codigo) })).filter((x) => x.r !== null || x.o !== null);
    return { ok: all.filter((x) => x.r > 0 || x.o > 0), one: all.filter((x) => x.r !== null && x.o !== null && (x.r > 0) !== (x.o > 0)), out: all.filter((x) => !(x.r > 0) && !(x.o > 0)) };
  }
  function draw() {
    const s = sets(); const terms = norm(query).split(/\s+/).filter(Boolean);
    const l = s[tab].filter((x) => terms.every((t) => norm(`${x.p.codigo} ${x.p.resumo}`).includes(t)));
    $('m-est-tabs').innerHTML = [['ok', 'Com estoque'], ['one', 'Só em uma filial'], ['out', 'Sem estoque']].map(([k, n]) => `<button type="button" data-et="${k}" class="${tab === k ? 'on' : ''}">${n} <i>${s[k].length.toLocaleString('pt-BR')}</i></button>`).join('');
    $('m-est-b').innerHTML = has()
      ? `<div class="kgm-hint-xs">Relatório de ${stamp().txt}. O número vale para essa hora.</div><div class="m-est-l">${l.slice(0, max).map((x) => { const f = A().foto(x.p.codigo);
        return `<div class="m-est-r">${f ? `<img src="${f}" alt="" loading="lazy">` : '<span class="m-lp-nof">sem foto</span>'}<div class="m-est-i"><b>${esc(x.p.resumo)}</b><small>${x.p.cat ? 'Só no B2B' : `Cód. ${esc(x.p.codigo)}`}</small>${pills(x.p.codigo)}</div></div>`; }).join('') || '<div class="kgm-empty">Nenhum produto aqui.</div>'}</div>${l.length > max ? `<button type="button" class="kgm-btn-secondary" data-more="1">Mostrar mais (${(l.length - max).toLocaleString('pt-BR')})</button>` : ''}`
      : '<div class="kgm-empty">Ainda não chegou nenhum relatório. Importe em ⚙️ Ajustes → 📂 Importar relatórios, ou no Dashboard do computador.</div>';
  }
  function open() {
    $('m-est')?.remove(); tab = 'ok'; query = ''; max = PAGE;
    const m = document.createElement('div'); m.id = 'm-est'; m.className = 'm-sg';
    m.innerHTML = '<div class="m-sg-head"><div class="m-sg-top"><b>📦 Banco de estoque</b><button type="button" class="m-lp-x" data-ex="1">✕ Fechar</button></div><input id="m-est-q" class="kgm-input" type="search" autocomplete="off" placeholder="Nome ou código do produto"><div class="m-sg-tabs" id="m-est-tabs"></div></div><div class="m-sg-body" id="m-est-b"></div>';
    document.body.appendChild(m); draw();
    $('m-est-q').addEventListener('input', (e) => { query = e.target.value; max = PAGE; draw(); });
    m.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ex) { m.remove(); A().search(); }
      else if (b.dataset.et) { tab = b.dataset.et; max = PAGE; $('m-est-b').scrollTop = 0; draw(); }
      else if (b.dataset.more) { max += PAGE; draw(); }
    });
  }
  $('m-est-open')?.addEventListener('click', open);
  /* ☁️ confere na nuvem se há relatório novo (sem internet, fica o último, com a data dele) */
  const AT = 'copc_estoque_banco_at';
  let busy = false;
  async function sync() {
    const key = A() && A().cloudKey();
    if (!key || busy) return;
    busy = true;
    try {
      const r = await A().cloudRpc('cop_estoque_get', { p_dev: key, p_since: has() ? localStorage.getItem(AT) : null }, 30000);
      // updated_at vazio: o computador ligado hoje não tem relatório; não mostra o de outro
      if (r && r.ok && key === A().cloudKey() && (r.banco || (!r.updated_at && has()))) {
        const mine = data; data = { ...(r.banco || {}) };
        ['r', 'o'].forEach((b) => { if (mine[b] && mine[b].cel && !(data[b] && Date.parse(data[b].at) >= Date.parse(mine[b].at))) data[b] = mine[b]; });
        try { localStorage.setItem(DATA, JSON.stringify(data)); localStorage.setItem(AT, r.updated_at || ''); } catch (_) {}
        A().stock(); if ($('m-est')) draw(); else { const y = window.scrollY; A().search(); window.scrollTo(0, y); }
      }
    } catch (_) {} finally { busy = false; }
  }
  // 📂 relatório importado neste celular: só entra a filial que veio
  function put(bank) {
    const next = { ...data }; Object.entries(bank).forEach(([b, d]) => { next[b] = { ...d, cel: true }; });
    try { localStorage.setItem(DATA, JSON.stringify(next)); } catch (_) { return false; }
    data = next; A().stock(); A().search(); return true;
  }
  const reports = () => ['r', 'o'].filter((b) => data[b]).map((b) => ({ b, name: NAMES[b], at: data[b].at, when: when(data[b].at).txt, cel: !!data[b].cel }));
  // relatório com 2 dias ou mais (dias do calendário), para o sinal na ⚙️: a filial mais antiga primeiro
  function oldest() {
    const l = ['r', 'o'].filter((b) => data[b] && Number.isFinite(Date.parse(data[b].at || ''))).map((b) => ({ b, t: Date.parse(data[b].at) }))
      .map((x) => ({ ...x, n: Math.round((day(Date.now()) - day(x.t)) / 86400000) })).sort((a, b) => b.n - a.n);
    if (!l.length || l[0].n < 2) return '';
    return `Estoque${l.length > 1 && l[1].n === l[0].n ? '' : ` de ${NAMES[l[0].b]}`} de ${when(data[l[0].b].at).txt}`;
  }
  // dados da leitura antiga pelo B2B
  ['copc_estoque', 'copc_estoque_marca'].forEach((k) => localStorage.removeItem(k));
  window.COP_estoque = { line, open, sync, put, reports, forClient, sendInfo, quoteCheck, cut, cutLine, cutCheck, state, oldest, stamp: () => (has() ? stamp() : null) };
  A().stock(); // o Orçamento pode ter sido desenhado antes deste arquivo carregar
})();
