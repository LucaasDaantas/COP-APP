// 📦 Lê o relatório de estoque do sistema da empresa, seja qual for a ordem das colunas.
// Entrada: linhas da planilha (matriz) + produtos da Tabela PE. Não grava nada: devolve o que entendeu para a pessoa conferir.
(function (root) {
  'use strict';
  const norm = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  // 4520004, "4520004.0", "0004520004" e "4.520.004" são o mesmo código
  const code = (v) => String(v == null ? '' : v).trim().replace(/\.0+$/, '').replace(/[.\s-]/g, '').replace(/^0+(?=\d)/, '');
  function num(v) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    let s = String(v == null ? '' : v).replace(/\s|un$/gi, '');
    if (!s) return null;
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }
  // números das filiais no sistema da empresa: 2 Olinda (matriz), 3 Recife. Natal (4) e a 5 não entram no celular
  const NUMBERS = { 2: 'o', 3: 'r', 4: 'x', 5: 'x' };
  const branchOf = (v) => { const s = norm(v); if (/^0*\d$/.test(s)) return NUMBERS[Number(s)] || ''; return /\brecife\b/.test(s) ? 'r' : /\bolinda\b/.test(s) ? 'o' : ''; };

  function csvRows(text) {
    const head = text.split(/\r?\n/).slice(0, 15).join('\n');
    const count = (c) => head.split(c).length;
    const sep = [';', '\t', ','].sort((a, b) => count(b) - count(a))[0];
    const rows = []; let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; }
      else if (c === '"' && !cell) quoted = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  // data e hora em que o relatório foi tirado, quando vem escrita nas primeiras linhas
  function dateIn(rows, now) {
    for (const row of rows.slice(0, 12)) for (const v of row) {
      const m = /(\d{2})\/(\d{2})\/(\d{4})(?:\D{1,12}(\d{1,2}):(\d{2}))?/.exec(String(v == null ? '' : v));
      if (!m) continue;
      const d = new Date(+m[3], m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0));
      if (d.getMonth() === m[2] - 1 && d.getTime() <= (now || Date.now()) + 86400000 && +m[3] > 2020) return { at: d, hour: m[4] != null };
    }
    return null;
  }

  const isAvail = (h) => /\bdisp(on|onivel)?\b|\bdisponivel\b|\bsaldo disp/.test(h);
  const isTotal = (h) => /\b(estoque|est|qt ?est|qtest|qtestger|saldo|quantidade|qtd|qtde)\b/.test(h) && !/\b(min|max|minimo|maximo|reserv|bloq|avari|pedid|transito|valor|vl|custo)/.test(h);
  const isHeld = (h) => /reserv|bloq|avari/.test(h);

  // catalog: { id do B2B: nome }. O código do sistema da empresa é o mesmo id do B2B
  function read(rows, pe, catalog) {
    const byCode = new Map(), byEan = new Map(), byOld = new Map(); catalog = catalog || {};
    pe.forEach((p) => { (p.antigos || []).forEach((a) => byOld.set(code(a), p.codigo)); byCode.set(code(p.codigo), p.codigo); if (p.ean && p.ean.length > 7) byEan.set(p.ean.replace(/^0+/, ''), p.codigo); });
    // cabeçalho: a linha com mais títulos conhecidos
    const known = (h) => /\b(cod|codigo|ean|barra|barras|descricao|produto|filial|loja|unidade|fabric|fabricante|fabrica|referencia|codfab|codprod)\b/.test(h) || isAvail(h) || isTotal(h) || (/[a-z]/.test(h) && !!branchOf(h));
    let hr = -1, best = 1;
    rows.slice(0, 40).forEach((r, i) => { const n = r.filter((c) => typeof c === 'string' && c.length < 40 && known(norm(c))).length; if (n > best) { best = n; hr = i; } });
    if (hr < 0) return { error: 'Não achei a linha dos títulos (código, descrição, estoque) nesta planilha.' };
    const heads = Array.from(rows[hr], (c) => norm(c));
    const body = rows.slice(hr + 1).filter((r) => r.some((c) => c != null && c !== ''));
    // coluna do código: a que mais bate com a Tabela PE, não importa o título
    const hits = (map, fix) => heads.map((_, c) => new Set(body.map((r) => fix(r[c])).filter((k) => map.has(k))).size);
    const pick = (a) => { const m = Math.max(0, ...a); return m > 0 ? { col: a.indexOf(m), n: m } : null; };
    const ean = (v) => String(v == null ? '' : v).replace(/\D/g, '').replace(/^0+/, '');
    const byC = pick(hits(byCode, code)), byE = pick(hits(byEan, ean));
    if (!byC && !byE) return { error: 'Nenhum código desta planilha bate com a Tabela PE. Confira se ela tem o código do fabricante (o da Intelbras, como 4520004).' };
    const codeCol = byC ? byC.col : -1, eanCol = byE ? byE.col : -1;
    const nameCol = heads.findIndex((h, i) => i !== codeCol && i !== eanCol && /descricao|\bproduto\b|\bnome\b/.test(h) && !/cod/.test(h));
    // coluna do código do sistema: só vale se os nomes conferem com os do B2B (senão seria coincidência de número)
    const plain = (t) => norm(t).replace(/ /g, ''); let idCol = -1;
    heads.forEach((h, i) => {
      if (idCol >= 0 || i === codeCol || i === eanCol || nameCol < 0 || !/\bcod(igo|prod)?\b/.test(h) || /fab|barra/.test(h)) return;
      const met = body.filter((r) => Object.hasOwn(catalog, code(r[i])));
      if (met.length > 2 && met.filter((r) => plain(r[nameCol]) === plain(catalog[code(r[i])])).length >= met.length * 0.8) idCol = i;
    });
    const free = (i) => i !== idCol && i !== codeCol && i !== eanCol && i !== nameCol;
    const cols = heads.map((h, i) => ({ h, i, b: /[a-z]/.test(h) ? branchOf(h) : '' })).filter((x) => free(x.i) && x.h);
    const branchCol = cols.find((x) => /\b(filial|loja|codfilial|unidade|empresa)\b/.test(x.h) && !x.b && !isAvail(x.h) && !isTotal(x.h));
    const choose = (list) => {
      const qty = list.find((x) => isAvail(x.h) && !isHeld(x.h));
      if (qty) return { col: qty.i, held: [], avail: true };
      const tot = list.find((x) => isTotal(x.h)) || list.find((x) => x.b);
      return tot ? { col: tot.i, held: list.filter((x) => isHeld(x.h)).map((x) => x.i), avail: false } : null;
    };
    const named = cols.filter((x) => x.b && !isHeld(x.h) || (x.b && isHeld(x.h)));
    let layout, sources;
    if (named.length) { layout = 'colunas'; sources = ['r', 'o'].map((b) => ({ b, q: choose(named.filter((x) => x.b === b)) })).filter((s) => s.q); }
    else { const q = choose(cols); if (!q) return { error: 'Não achei a coluna da quantidade em estoque nesta planilha.' }; layout = branchCol ? 'linhas' : 'unica'; sources = [{ b: '', q }]; }
    if (!sources.length) return { error: 'Não achei a coluna da quantidade em estoque nesta planilha.' };

    const branches = new Map(), unknown = new Map(), codes = new Map(); const old = new Set(); let bad = 0, viaEan = 0;
    let last = '';
    for (const r of body) {
      const c = codeCol >= 0 ? byCode.get(code(r[codeCol])) : undefined;
      const e = c === undefined && eanCol >= 0 ? byEan.get(ean(r[eanCol])) : undefined;
      const cod = c || e;
      const id = idCol >= 0 && Object.hasOwn(catalog, code(r[idCol])) ? `B2B-${code(r[idCol])}` : '';
      if (c && id) codes.set(c, codes.has(c) && codes.get(c) !== id ? '' : id); // o mesmo código em dois produtos: não dá para saber qual
      const raw = codeCol >= 0 ? code(r[codeCol]) : ean(r[eanCol]);
      if (layout === 'linhas' && r[branchCol.i] != null && r[branchCol.i] !== '') last = String(r[branchCol.i]).trim().replace(/\.0+$/, '').toUpperCase();
      if (!raw || (!/\d/.test(raw) && !cod)) continue; // linha de total, título repetido ou rodapé
      for (const s of sources) {
        const n0 = num(r[s.q.col]);
        if (n0 === null) { if (cod) bad++; continue; }
        if (!cod && (layout !== 'linhas' || branchOf(last) !== 'x')) { if (byOld.has(raw)) old.add(byOld.get(raw)); if (!id) unknown.set(raw, { cod: raw, nome: nameCol >= 0 ? String(r[nameCol] || '') : '' }); else if (/^\d{5,}[a-z]{1,3}$/i.test(raw)) old.add(byCode.get(raw.replace(/[a-z]+$/i, ''))); }
        if (!cod && !id) continue;
        const n = Math.max(0, Math.floor(n0 - s.q.held.reduce((t, h) => t + (num(r[h]) || 0), 0)));
        const key = layout === 'colunas' ? s.b : layout === 'linhas' ? last : '';
        if (!branches.has(key)) branches.set(key, new Map());
        const m = branches.get(key); [cod, id].filter(Boolean).forEach((c1) => m.set(c1, (m.get(c1) || 0) + n)); // mesmo produto em dois depósitos: soma
      }
      if (e) viaEan++;
    }
    // em dúvida: o relatório traz o código antigo do produto ou o mesmo código com letras ("4842983PA").
    // Sem certeza de que é a mesma coisa, o produto da Tabela não é dado como sem estoque
    unknown.forEach((_, k) => { const m = /^(\d{5,})[a-z]{1,3}$/i.exec(k); if (m) old.add(byCode.get(m[1])); });
    const doubt = [...old].filter((c) => c && ![...branches.values()].some((m) => m.has(c)));
    if (!branches.size) return { error: 'Achei as colunas, mas nenhuma linha tem quantidade para os produtos da Tabela PE.' };
    const title = (i) => (i >= 0 ? String(rows[hr][i] == null ? '' : rows[hr][i]).trim() : '');
    return {
      layout, viaEan, bad,
      cols: { codigo: title(codeCol >= 0 ? codeCol : eanCol), nome: title(nameCol), filial: branchCol && layout === 'linhas' ? title(branchCol.i) : '', qtd: sources.map((s) => title(s.q.col)) },
      avail: sources.every((s) => s.q.avail), discounted: sources.some((s) => s.q.held.length),
      branches: [...branches].map(([key, m]) => ({ key, guess: ['r', 'o'].includes(key) ? key : branchOf(key), items: Object.fromEntries(m) })),
      codes: Object.fromEntries([...codes].filter(([, id]) => id).map(([c, id]) => [c, id.slice(4)])), // { código da Tabela PE: id do B2B }
      unknown: [...unknown.values()], doubt, date: dateIn(rows.slice(0, hr + 1))
    };
  }
  root.COP_RELATORIO = { read, csvRows, num, code };
})(typeof self !== 'undefined' ? self : globalThis);
