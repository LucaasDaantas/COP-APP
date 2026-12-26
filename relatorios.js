/* Vendaliado no celular · 📂 Importar relatórios (⚙️ Ajustes): um lugar só para a Tabela PE, o estoque e as fotos.
   A pessoa escolhe o arquivo e o app reconhece qual é pelo conteúdo. O estoque é lido com o mesmo leitor do Dashboard
   (shared/estoque-relatorio.js e shared/estoque-pdf.js) e só é gravado depois da conferência. Nenhum arquivo sai do celular. */
(function () {
  'use strict';
  const A = window.COP_api, R = window.COP_RELATORIO;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = (v) => Number(v || 0).toLocaleString('pt-BR');
  const NAMES = { r: 'Recife', o: 'Olinda' }, NATAL = '4', OLD_MS = 3 * 3600000;
  const local = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const input = $('m-file-rel');

  /* ---------- situação de cada relatório no cartão ---------- */
  function paint() {
    const l = window.COP_estoque ? window.COP_estoque.reports() : [];
    $('m-rel-est').innerHTML = `<b>📦 Estoque <i class="m-rel-rot">Rotina 286</i></b>${l.map((x) => `<small>${x.name}: ${esc(x.when)} · ${x.cel ? 'importado aqui' : 'veio do computador'}</small>`).join('') || '<small>ainda sem relatório · PDF, Excel ou CSV</small>'}`;
  }
  const bar = $('m-prog');
  function progress(txt, part) { bar.style.display = txt ? 'block' : 'none'; bar.firstElementChild.style.width = `${Math.round((part || 0) * 100)}%`; $('m-rel-msg').textContent = txt; }

  /* ---------- que arquivo é este? ---------- */
  async function kind(f) {
    const h = new Uint8Array(await f.slice(0, 8).arrayBuffer()), s = String.fromCharCode(...h);
    if (s.startsWith('%PDF')) return { k: 'est', type: 'pdf' };
    if (h[0] === 0xD0 && h[1] === 0xCF) throw new Error('Esta planilha é do Excel antigo (.xls). Abra, salve como .xlsx e escolha de novo.');
    if (s.startsWith('PK')) {
      const book = await A.openBook(f);
      return book.sheets.some((x) => x.name.trim().toLowerCase() === 'tabela') ? { k: 'pe' } : { k: 'est', type: 'xlsx', book };
    }
    if (/\.json$/i.test(f.name)) return { k: 'fotos' };
    if (/\.(csv|txt)$/i.test(f.name)) return { k: 'est', type: 'csv' };
    throw new Error('Não reconheci este arquivo. Use a Tabela PE (.xlsx) ou o relatório de estoque (PDF, .xlsx ou .csv).');
  }

  /* ---------- 📦 leitura do estoque ---------- */
  const loaded = {};
  const script = (src) => (loaded[src] = loaded[src] || new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = src; s.onload = ok;
    s.onerror = () => { delete loaded[src]; s.remove(); no(new Error('O leitor de PDF não carregou. Confira a internet e tente de novo.')); };
    document.head.appendChild(s);
  }));
  async function readPdf(f) {
    await script('shared/pdf.min.js'); await script('shared/pdf.worker.min.js'); // só baixa quando precisa; depois fica guardado
    const p = await window.COP_RELATORIO_PDF.readPdf(new Uint8Array(await f.arrayBuffer()), window.pdfjsLib, (i, t) => progress(`Lendo a página ${i} de ${t}…`, i / t));
    if (p.error) throw new Error(p.error);
    if (!p.ok) throw new Error(`A leitura não bateu com o rodapé do relatório (li ${n(p.rows.length)} linhas e ${n(p.sum)} unidades${p.foot ? `; o rodapé diz ${n(p.foot.n)} e ${n(p.foot.disp)}` : '; não achei o rodapé'}). Nada foi gravado.`);
    return p;
  }
  async function readBook(f, { ents, sheets }) {
    const se = ents.get('xl/sharedStrings.xml'), ss = se ? A.sharedStrings(await A.entryText(f, se)) : [], out = [];
    for (const s of sheets) {
      if (!ents.has(s.path)) continue;
      const rows = [];
      await A.streamRows(f, ents.get(s.path), ss, (rn, cells) => { const r = []; cells.forEach((v, c) => { r[c - 1] = v; }); rows.push(Array.from(r, (v) => (v === undefined ? null : v))); }, null, true);
      out.push(rows);
    }
    return out;
  }
  async function readCsv(f) {
    const buf = await f.arrayBuffer(); let t;
    try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (_) { t = new TextDecoder('windows-1252').decode(buf); }
    return [R.csvRows(t.replace(/^\ufeff/, ''))];
  }
  async function readStock(f, what) {
    const { list, meta } = A.table();
    if (!list.length) throw new Error('Importe antes a Tabela PE: é ela que diz qual produto é cada código do relatório.');
    const old = {}; ((meta && meta.trocas) || []).forEach(([novo, antigo]) => { (old[novo] = old[novo] || []).push(antigo); });
    const pe = list.map((p) => ({ codigo: p.codigo, ean: p.ean || '', antigos: old[p.codigo] || [] }));
    const pdf = what.type === 'pdf' ? await readPdf(f) : null;
    const sheets = pdf ? [window.COP_RELATORIO_PDF.toRows(pdf)] : what.type === 'csv' ? await readCsv(f) : await readBook(f, what.book);
    // de várias abas, vale a que tem mais produtos reconhecidos
    const names = A.catNames(); let best = null, size = 0, why = '';
    sheets.forEach((rows) => { const res = R.read(rows, pe, names); if (res.error) { why = why || res.error; return; } const k = res.branches.reduce((t, b) => t + Object.keys(b.items).length, 0); if (!best || k > size) { best = res; size = k; } });
    if (!best) throw new Error(why || 'A planilha está vazia.');
    const d = best.date, fd = new Date(f.lastModified || Date.now());
    const at = d && (d.hour || fd.toDateString() !== d.at.toDateString()) ? d.at : fd;
    const rep = { name: f.name, res: best, pdf, complete: !!(pdf && pdf.complete), map: best.branches.map((b) => b.guess), at: at.toISOString(), guessAt: !(d && d.hour), trocas: !!(meta && meta.trocas) };
    rep.ask = twice(rep); // "Recife" e "Recife depósito": a pessoa escolhe qual vale
    return rep;
  }

  /* ---------- 📦 conferência antes de gravar ---------- */
  const chosen = (rep) => { const t = {}; rep.res.branches.forEach((b, i) => { const v = rep.map[i]; if (NAMES[v]) (t[v] = t[v] || []).push(b); }); return t; };
  const twice = (rep) => Object.values(chosen(rep)).some((l) => l.length > 1);
  function reviewHtml(rep) {
    const r = rep.res, pdf = rep.pdf, filters = (pdf && pdf.filters) || [], t = chosen(rep), av = [];
    const now = window.COP_estoque.reports();
    const newer = Object.keys(t).filter((b) => now.some((x) => x.b === b && Date.parse(x.at) > Date.parse(rep.at)));
    if (filters.length) av.push(`<b>O relatório veio com outro filtro:</b> ${filters.map(esc).join('; ')}. O que faltar nele aparece como "não veio no relatório". O melhor é tirar de novo.`);
    if (pdf && pdf.oneBranch) av.push(`Este relatório é só da filial <b>${esc(pdf.oneBranch)}</b>. A outra continua com o anterior.`);
    if (newer.length) av.push(`O estoque que já está no app é mais novo (${newer.map((b) => NAMES[b]).join(' e ')}). Se gravar, fica valendo este, mais antigo.`);
    else if (Date.now() - Date.parse(rep.at) > OLD_MS) av.push('Este relatório tem mais de 3 horas.');
    if (!rep.trocas) av.push('A Tabela PE deste celular foi importada antes desta novidade. Importe a planilha de novo uma vez: sem isso, um produto que mudou de código pode aparecer como sem estoque.');
    if (!r.avail && !r.discounted) av.push('Só achei o estoque total. Ele pode incluir peças já reservadas.');
    if (rep.guessAt) av.push('O arquivo não traz a hora do relatório. Usei a do arquivo: corrija se precisar.');
    if (twice(rep)) av.push('Duas filiais estão com o mesmo nome. Deixe cada uma com o seu.');
    const asks = r.branches.map((b, i) => (b.guess && !rep.ask ? '' : `<label class="kgm-mini-field"><span>${r.layout === 'unica' ? 'O arquivo não diz a filial. De qual ela é?' : `A filial "${esc(b.key || 'sem nome')}" (${n(Object.keys(b.items).length)} produtos) é:`}</span>
      <select class="kgm-input" data-rb="${i}"><option value="">Escolha…</option>${[['r', 'Recife'], ['o', 'Olinda'], ['x', 'Outra (não importar)']].map(([v, l]) => `<option value="${v}"${rep.map[i] === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`)).join('');
    const stock = (b) => n(Object.keys(b.items).filter((c) => !c.startsWith('B2B-') && b.items[c] > 0).length);
    const out = r.branches.filter((b, i) => rep.map[i] === 'x').map((b) => (b.key === NATAL ? 'Natal' : `filial ${esc(b.key)}`));
    return `<div class="m-rel-nome">📄 <b>${esc(rep.name)}</b></div>
      ${pdf ? `<div class="m-rel-ok">✅ Conferido com o rodapé do relatório: ${n(pdf.rows.length)} linhas e ${n(pdf.sum)} unidades.</div>` : ''}
      ${av.map((x) => `<div class="m-dd-av">⚠️ ${x}</div>`).join('')}
      ${asks}
      ${twice(rep) ? '' : `<div class="m-rel-ns">${['r', 'o'].filter((b) => t[b]).map((b) => `<div><b>${stock(t[b][0])}</b><span>produtos da Tabela PE com estoque em ${NAMES[b]}</span></div>`).join('')}</div>`}
      <label class="kgm-mini-field"><span>Data e hora do relatório</span><input class="kgm-input" type="datetime-local" data-rat value="${esc(local(new Date(rep.at)))}"></label>
      ${out.length ? `<div class="kgm-hint-xs">Fora do app: ${out.join(' e ')}.</div>` : ''}
      ${r.unknown.length ? `<details class="m-rel-fora"><summary>${n(r.unknown.length)} itens fora da Tabela PE e do B2B</summary>${r.unknown.slice(0, 200).map((x) => `<div>${esc(x.cod)} ${esc(x.nome)}</div>`).join('')}${r.unknown.length > 200 ? `<div>e mais ${n(r.unknown.length - 200)}</div>` : ''}</details>` : ''}`;
  }
  // resolve true se gravou
  function review(rep) {
    return new Promise((done) => {
      $('m-rel')?.remove();
      const m = document.createElement('div'); m.id = 'm-rel'; m.className = 'm-sg m-rel';
      m.innerHTML = '<div class="m-sg-head"><div class="m-sg-top"><b>📦 Conferir o estoque</b><button type="button" class="m-lp-x" data-rx>✕ Cancelar</button></div></div><div class="m-sg-body"></div><div class="m-rel-foot"><button type="button" class="kgm-btn-primary" data-rs>Gravar este estoque</button></div>';
      document.body.appendChild(m);
      const draw = () => { m.querySelector('.m-sg-body').innerHTML = reviewHtml(rep); m.querySelector('[data-rs]').disabled = !rep.map.every(Boolean) || twice(rep) || !Object.keys(chosen(rep)).length; };
      const end = (ok) => { m.remove(); done(ok); };
      m.addEventListener('change', (e) => {
        if (e.target.dataset.rb) { rep.map[+e.target.dataset.rb] = e.target.value; draw(); }
        else if (e.target.matches('[data-rat]') && e.target.value) { rep.at = new Date(Math.min(Date.now(), new Date(e.target.value).getTime())).toISOString(); rep.guessAt = false; draw(); }
      });
      m.addEventListener('click', (e) => {
        if (e.target.closest('[data-rx]')) return end(false);
        if (!e.target.closest('[data-rs]')) return;
        const bank = {};
        Object.entries(chosen(rep)).forEach(([k, [b]]) => { bank[k] = { at: rep.at, items: b.items, ...(rep.complete ? { complete: true, doubt: rep.res.doubt } : {}) }; });
        if (window.COP_estoque.put(bank)) { A.toast(`✅ Estoque de ${Object.keys(bank).map((k) => NAMES[k]).join(' e ')} atualizado`); end(true); }
        else A.toast('❌ O iPhone não deixou gravar (pouco espaço livre?). O estoque anterior continua.', true);
      });
      draw();
    });
  }

  /* ---------- fila: a Tabela PE entra antes do estoque ---------- */
  let busy = false;
  async function add(files) {
    if (busy || !files.length) return;
    busy = true; $('m-rel-add').disabled = true; $('m-rel-err').hidden = true; const errs = [], list = [];
    try {
      progress('Abrindo…', 0.03);
      for (const f of files) { try { list.push({ f, what: await kind(f) }); } catch (e) { errs.push(`${f.name}: ${e.message || e}`); } }
      list.sort((a, b) => ['pe', 'fotos', 'est'].indexOf(a.what.k) - ['pe', 'fotos', 'est'].indexOf(b.what.k));
      for (const { f, what } of list) {
        try {
          if (what.k === 'pe') { progress('Lendo a Tabela PE…', 0.03); await A.importXlsx(f); }
          else if (what.k === 'fotos') await A.importPhotos(f);
          else { progress('Lendo o estoque…', 0.03); const rep = await readStock(f, what); progress(''); await review(rep); }
        } catch (e) { errs.push(`${f.name}: ${e.message || e}`); }
      }
    } finally {
      busy = false; $('m-rel-add').disabled = false; progress('');
      const el = $('m-rel-err'); el.hidden = !errs.length; el.innerHTML = errs.map((t) => `<div>❌ ${esc(t)}</div>`).join('');
      if (errs.length) A.toast('❌ Não consegui importar. Veja o motivo em ⚙️ Ajustes.', true);
      paint();
    }
  }
  input.addEventListener('change', () => { const l = [...input.files]; input.value = ''; add(l); });
  $('m-rel-add').onclick = () => input.click();
  document.addEventListener('click', (e) => { if (e.target.closest('[data-importar]')) input.click(); });
  window.COP_relatorios = { paint, add };
  paint();
})();
