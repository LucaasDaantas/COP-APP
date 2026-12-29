// 📦 Lê o PDF "Consultar Produtos" impresso do sistema da empresa (texto posicionado, sem IA e sem internet).
// Só aproveita filial, códigos, descrição, marca e quantidade disponível. Vendas e pedidos ficam de fora.
// Confere a leitura com o rodapé do próprio relatório: quantidade de linhas e soma do disponível.
(function (root) {
  'use strict';
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const br = (s) => (/^-?\d{1,3}(\.\d{3})*,\d+$|^-?\d+,\d+$/.test(s) ? Number(s.replace(/\./g, '').replace(',', '.')) : null);
  const HEAD = { filial: 'filial', codigo: 'codigo', fabrica: 'fab', descricao: 'desc', marca: 'marca', 'emb.': 'emb', fisico: 'fis', 'bloq.': 'bloq', 'reserv.': 'res', 'disp.': 'disp', 'qt. pendente': 'pend' };
  const cx = (i) => i.x + i.w / 2;

  // Cabo em caixa, rolo ou bobina: a "Emb." diz os metros de cada um ("CAIXA 305M", "ROLO 100", "BOBINA 1KM")
  function metersOf(emb) {
    const m = /^(?:caixa|rolo|bobina)\s*(\d+)\s*(km|m)?$/.exec(norm(emb));
    const n = m ? Number(m[1]) * (m[2] === 'km' ? 1000 : 1) : 0;
    return n >= 50 ? n : 0;
  }
  // O sistema guarda alguns cabos em metros (18.605 = 61 caixas de 305 m) e outros já em caixas, conforme a marca.
  // Marca em metros: pelo menos metade das quantidades são múltiplos exatos da embalagem. Nela, qtd = caixas inteiras
  // "METRO": quase tudo é vendido por metro mesmo (carretel, incêndio, PP, solar, óptico). Conferido no B2B em 29/12/2026:
  // são vendidos fechados os que trazem o tamanho no nome ("CAIXA 305M", "50MT"), o flex 750V fora do carretel e o cabo de áudio
  const BY_METER = new Set(['8400']); // flex 750V 10MM azul: no B2B, por metro
  function rollOf(r) {
    if (norm(r.emb) !== 'metro' || BY_METER.has(String(r.codigo))) return 0;
    const name = norm(r.desc), size = /(?:^|[\sx-])(\d{2,3})\s*(?:m|mt|mts)(?![a-z0-9²])/.exec(name);
    if (size && Number(size[1]) >= 25) return Number(size[1]);
    return /^cabo flex (atox )?750v/.test(name) && !/carretel/.test(name) || /^cabo de audio polarizado/.test(name) ? 100 : 0;
  }
  function toBoxes(rows) {
    const marks = {}; const keyOf = (r) => norm(r.marca) || `#${r.codigo}`;
    rows.forEach((r) => {
      const m = metersOf(r.emb); if (!m || !(r.disp > 0)) return;
      const k = marks[keyOf(r)] = marks[keyOf(r)] || { all: 0, exact: 0 };
      k.all++; if (r.disp % m === 0) k.exact++;
    });
    rows.forEach((r) => {
      const roll = rollOf(r);
      const m = roll || metersOf(r.emb), k = roll ? { all: 1, exact: 1 } : m && marks[keyOf(r)];
      r.qtd = k && k.exact * 2 >= k.all ? Math.floor(r.disp / m + 0.02) : r.disp; // 4.269 m em caixas de 305 são 14: falta 1 metro no sistema
    });
    return rows;
  }

  // páginas: [[{ x, y, w, s, rot }]] na ordem do PDF
  function parse(pages) {
    let cols = null, descX = 0, foot = null, bad = 0; const rows = [];
    const p1 = pages[0] || []; const first = p1.map((i) => i.s).join(' ');
    // filtro impresso no alto: o valor à direita do título, na mesma linha
    const filter = (label) => { const l = p1.find((i) => norm(i.s).replace(/\s*:$/, '') === label); const v = l && p1.filter((i) => i.x > l.x + 5 && Math.abs(i.y - l.y) < 4).sort((a, b) => a.x - b.x)[0]; return v ? norm(v.s) : ''; };
    // filtros do relatório certo (rotina 286). Com outro filtro, produto ausente não quer dizer sem estoque
    const FILTERS = [['Produto', 'produto'], ['Seção', 'secao'], ['Departamento', 'departamento'], ['Fornecedor', 'fornecedor'], ['Tipo produto', 'tipo produto']];
    const shown = (label) => { const l = p1.find((i) => norm(i.s).replace(/\s*:$/, '') === label); const v = l && p1.filter((i) => i.x > l.x + 5 && Math.abs(i.y - l.y) < 4).sort((a, b) => a.x - b.x)[0]; return v ? v.s.trim() : 'não encontrei'; };
    const filters = FILTERS.filter(([, k]) => !/^tod[oa]s$/.test(filter(k))).map(([n, k]) => `${n}: ${shown(k)}`);
    if (!/maior que 0/.test(filter('estoque'))) filters.push(`Estoque: ${shown('estoque')}`);
    if (filter('analise de estoque disp.') !== 'venda') filters.push(`Análise de estoque disp.: ${shown('analise de estoque disp.')}`);
    const oneBranch = /^todas$/.test(filter('filial')) ? '' : shown('filial');
    pages.forEach((items) => {
      const h = {};
      items.forEach((i) => { const k = HEAD[norm(i.s)]; if (k && !h[k]) h[k] = i; });
      const complete = ['filial', 'codigo', 'fab', 'desc', 'marca', 'emb', 'fis', 'bloq', 'res', 'disp', 'pend'].every((k) => h[k]);
      if (complete) { cols = Object.entries(h).map(([k, i]) => ({ k, x: k === 'filial' ? i.x : cx(i) })); }
      if (!cols) return;
      const at = Object.fromEntries(cols.map((c) => [c.k, c.x]));
      const near = (i) => cols.filter((c) => c.k !== 'desc').reduce((a, c) => (Math.abs(c.x - cx(i)) < Math.abs(a.x - cx(i)) ? c : a)).k;
      if (!descX) { const n = {}; items.forEach((i) => { if (i.x > at.fab && i.x < at.desc) { const x = Math.round(i.x * 2) / 2; n[x] = (n[x] || 0) + 1; } }); descX = Number(Object.keys(n).sort((a, b) => n[b] - n[a])[0]) || at.fab + 30; }
      const f = items.find((i) => /produtos listados/i.test(i.s));
      if (f) {
        const line = items.filter((i) => Math.abs(i.y - f.y) < 3 && br(i.s) !== null);
        const d = line.reduce((a, i) => (!a || Math.abs(cx(i) - at.disp) < Math.abs(cx(a) - at.disp) ? i : a), null);
        foot = { n: Number((/([\d.]+)\s+produtos/i.exec(f.s) || [0, '0'])[1].replace(/\./g, '')), disp: d ? br(d.s) : null };
      }
      const anchors = items.filter((i) => /^\d{1,3}$/.test(i.s.trim()) && !i.rot && cx(i) < (at.filial + at.codigo) / 2 + 2 && (!f || Math.abs(i.y - f.y) > 3) && (!complete || i.y < h.codigo.y - 2));
      anchors.forEach((a) => {
        const line = items.filter((i) => i !== a && !i.rot && Math.abs(i.y - a.y) < 2.5);
        const isDesc = (i) => i.x >= descX - 1 && i.x < at.marca - 28 && br(i.s) === null;
        const cell = (k) => line.filter((i) => !isDesc(i) && near(i) === k).sort((p, q) => p.x - q.x).map((i) => i.s.trim()).join(' ');
        const disp = br(cell('disp')); const codigo = cell('codigo');
        if (!codigo || disp === null) { bad++; return; }
        const desc = items.filter((i) => isDesc(i) && Math.abs(i.y - a.y) < 8).sort((p, q) => q.y - p.y || p.x - q.x).map((i) => i.s.trim()).join(' ');
        const fab = items.filter((i) => !isDesc(i) && !i.rot && near(i) === 'fab' && Math.abs(i.y - a.y) < 8).sort((p, q) => q.y - p.y).map((i) => i.s.trim()).join('');
        rows.push({ filial: a.s.trim(), codigo, fab, desc, marca: cell('marca'), emb: cell('emb'), disp });
      });
    });
    if (!cols) return { error: 'Este PDF não é o relatório "Consultar Produtos". Use esse relatório, ou Excel/CSV.' };
    const sum = Math.round(rows.reduce((t, r) => t + r.disp, 0) * 100) / 100;
    toBoxes(rows); // depois da soma: o rodapé do relatório é em metros
    return {
      rows, bad, foot, sum, ok: !!foot && !bad && foot.n === rows.length && foot.disp !== null && Math.abs(foot.disp - sum) < 0.01,
      filters, oneBranch, complete: !filters.length, // completo: produto ausente = sem estoque, nas filiais que vieram
      stamp: (/\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}/.exec(first) || [''])[0]
    };
  }
  async function readPdf(data, lib, onPage) {
    const doc = await lib.getDocument({ data, isEvalSupported: false }).promise; const pages = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const c = await (await doc.getPage(n)).getTextContent();
      pages.push(c.items.filter((i) => i.str.trim()).map((i) => ({ x: i.transform[4], y: i.transform[5], w: i.transform[1] ? i.height : i.width, s: i.str, rot: !!i.transform[1] })));
      if (onPage) onPage(n, doc.numPages);
    }
    doc.destroy(); return parse(pages);
  }
  // mesma forma das planilhas, para passar pelo mesmo leitor
  const toRows = (r) => [[r.stamp], ['Filial', 'Código', 'Fábrica', 'Descrição', 'Marca', 'Disponível'], ...r.rows.map((x) => [x.filial, x.codigo, x.fab, x.desc, x.marca, x.qtd])];
  root.COP_RELATORIO_PDF = { parse, toBoxes, readPdf, toRows };
})(typeof self !== 'undefined' ? self : globalThis);
