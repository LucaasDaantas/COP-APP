/* COP Cotação: 📦 estoque do B2B (Recife e Olinda) dos produtos acompanhados.
   O computador lê o B2B devagar, uma vez por dia, e manda pela nuvem. O app só mostra, com a hora da leitura.
   Entram na lista os produtos que mais aparecem nos orçamentos e os marcados com ⭐. */
(function () {
  'use strict';
  const DATA = 'copc_estoque';        // { id do B2B: { r: Recife, o: Olinda, at, q: em quantos orçamentos apareceu } } (null = não leu)
  const MARK = 'copc_estoque_marca';  // { id do B2B: { on, at } } marcado (⭐) ou retirado à mão
  const $ = (id) => document.getElementById(id);
  const A = () => window.COP_api;
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (_) { return {}; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let data = get(DATA), mark = get(MARK), tab = 'all';

  const idOf = (cod) => A().b2bIdOf(cod);
  const watching = (id) => (mark[id] ? mark[id].on : !!data[id]);
  const isNum = (n) => typeof n === 'number' && Number.isFinite(n);
  const day = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
  function when(at) {
    const t = Date.parse(at || ''); if (!Number.isFinite(t)) return { txt: 'sem data', old: true };
    const n = Math.round((day(Date.now()) - day(t)) / 86400000); const h = new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return { txt: n <= 0 ? `hoje ${h}` : n === 1 ? `ontem ${h}` : `${new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} (há ${n} dias)`, old: n >= 1 };
  }
  const pill = (nome, n, dia) => `<span class="m-est-p ${!isNum(n) ? 'is-nd' : n > 0 ? 'is-ok' : 'is-no'}">${nome} <b>${!isNum(n) ? 'não leu' : n > 0 ? `${n.toLocaleString('pt-BR')} un` : 'sem estoque'}</b>${dia ? ` <i>${dia}</i>` : ''}</span>`;
  // as filiais são lidas em horas diferentes: se uma ficou de outro dia, a data aparece nela
  const other = (at, e) => { const t = Date.parse(at || ''); const n = Date.parse(e.at || ''); return Number.isFinite(t) && Number.isFinite(n) && day(t) !== day(n) ? new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : ''; };
  const pills = (e) => `<span class="m-est-ps">${pill('Recife', e.r, other(e.ra, e))}${pill('Olinda', e.o, other(e.oa, e))}</span>`;

  /* linha no cartão da Busca */
  function line(cod) {
    const id = idOf(cod); if (!id) return '';
    const e = data[id]; const on = watching(id);
    if (!on) return `<button type="button" class="m-est-add" data-est="${esc(id)}">☆ Acompanhar o estoque</button>`;
    if (!e) return `<div class="m-est is-wait"><span><b>⭐ Na lista do estoque</b><br>Recife e Olinda aparecem aqui em uns 20 minutos, se o computador estiver ligado com o Chrome aberto.</span><button type="button" class="m-est-st" data-est="${esc(id)}" aria-label="Parar de acompanhar">✕</button></div>`;
    const w = when(e.at);
    return `<div class="m-est${w.old ? ' is-old' : ''}"><div>${pills(e)}<small>📦 Estoque ${w.old ? '⚠️ ' : ''}de ${w.txt}</small></div></div>`;
  }
  function toggle(id) { const on = !watching(id); mark[id] = { on, at: new Date().toISOString() }; put(MARK, mark); clearTimeout(timer); timer = setTimeout(sync, 4000); return on; }

  /* ⭐ vão para o computador pela nuvem; vale a marcação mais recente. Sem internet, ficam aqui e vão na próxima vez */
  let timer = 0, busy = false;
  async function sync() {
    const key = A() && A().cloudKey(); if (!key || busy) return;
    busy = true;
    try {
      const r = await A().cloudRpc('cop_estoque_sync', { p_key: key, p_items: Object.keys(mark).map((id) => ({ i: id, on: !!mark[id].on, a: mark[id].at })) }, 20000);
      if (!r || !r.ok) return;
      let n = 0;
      (r.items || []).forEach((x) => { const id = String(x.i), cur = mark[id]; if (!cur || Date.parse(x.a) > Date.parse(cur.at)) { if (!cur || cur.on !== !!x.on) n++; mark[id] = { on: !!x.on, at: x.a }; } });
      put(MARK, mark);
      if (n) { if ($('m-est')) draw(); else A().search(); }
    } catch (_) {} finally { busy = false; }
  }

  // marcado nas últimas 12 horas e ainda sem as duas filiais
  const waiting = () => Object.keys(mark).some((id) => mark[id].on && Date.now() - Date.parse(mark[id].at) < 12 * 3600000 && !(data[id] && isNum(data[id].r) && isNum(data[id].o)));

  /* 📦 lista em Ajustes */
  function rows() {
    const ids = [...new Set([...Object.keys(data), ...Object.keys(mark)])].filter(watching);
    const prod = new Map(); A().getProducts().forEach((p) => { const id = idOf(p.codigo); if (id && (!prod.has(id) || prod.get(id).cat)) prod.set(id, p); });
    return ids.map((id) => ({ id, e: data[id], p: prod.get(id), star: !!(mark[id] && mark[id].on) })).filter((x) => x.p)
      .sort((a, b) => (b.star - a.star) || (((b.e && b.e.q) || 0) - ((a.e && a.e.q) || 0)));
  }
  const total = (e) => (e ? (e.r || 0) + (e.o || 0) : null);
  const isOut = (x) => x.e && (isNum(x.e.r) || isNum(x.e.o)) && total(x.e) === 0;
  const isOne = (x) => x.e && isNum(x.e.r) && isNum(x.e.o) && (x.e.r > 0) !== (x.e.o > 0);
  function draw() {
    const all = rows(); const sets = { all, out: all.filter(isOut), one: all.filter(isOne) }; const l = sets[tab];
    const last = all.map((x) => x.e && x.e.at).filter(Boolean).sort().pop();
    $('m-est-tabs').innerHTML = [['all', 'Todos'], ['one', 'Só em uma filial'], ['out', 'Sem estoque']].map(([k, n]) => `<button type="button" data-et="${k}" class="${tab === k ? 'on' : ''}">${n} <i>${sets[k].length}</i></button>`).join('');
    $('m-est-b').innerHTML = `<div class="kgm-hint-xs">${last ? `Última leitura: ${when(last).txt}. ` : ''}Entram os produtos que mais aparecem nos seus orçamentos e os que você marcar com ⭐ na Busca.</div><div class="m-est-l">${l.map((x) => { const f = A().foto(x.p.codigo); const w = x.e ? when(x.e.at) : null;
      return `<div class="m-est-r">${f ? `<img src="${f}" alt="" loading="lazy">` : '<span class="m-lp-nof">sem foto</span>'}<div class="m-est-i"><b>${esc(x.p.resumo)}</b><small>${x.star ? '⭐ marcado por você' : `🧾 em ${x.e.q || 1} orçamento${x.e.q > 1 ? 's' : ''}`}${x.p.cat ? '' : ` · Cód. ${esc(x.p.codigo)}`}</small>${x.e ? pills(x.e) + (w.old ? `<small class="m-est-w">⚠️ de ${w.txt}</small>` : '') : '<small class="m-est-w">⏳ Esperando o computador ler o B2B</small>'}</div><button type="button" class="m-est-del" data-est="${esc(x.id)}" aria-label="Tirar da lista">✕</button></div>`; }).join('') || '<div class="kgm-empty">Nenhum produto aqui.</div>'}</div>`;
  }
  function open() {
    $('m-est')?.remove(); tab = 'all';
    const m = document.createElement('div'); m.id = 'm-est'; m.className = 'm-sg';
    m.innerHTML = '<div class="m-sg-head"><div class="m-sg-top"><b>📦 Estoque acompanhado</b><button type="button" class="m-lp-x" data-ex="1">✕ Fechar</button></div><div class="m-sg-tabs" id="m-est-tabs"></div></div><div class="m-sg-body" id="m-est-b"></div>';
    document.body.appendChild(m); draw();
    m.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ex) { m.remove(); A().search(); return; }
      if (b.dataset.et) { tab = b.dataset.et; $('m-est-b').scrollTop = 0; draw(); return; }
      if (b.dataset.est) { toggle(b.dataset.est); draw(); }
    });
  }
  $('m-results').addEventListener('click', (e) => {
    const b = e.target.closest('[data-est]'); if (!b) return;
    const on = toggle(b.dataset.est); A().toast(on ? '⭐ Na lista do estoque' : 'Saiu da lista do estoque'); const y = window.scrollY; A().search(); window.scrollTo(0, y);
  });
  $('m-est-open')?.addEventListener('click', open);
  window.COP_estoque = { line, open, sync, waiting, setData: (d) => { data = d || {}; put(DATA, data); } };
})();
