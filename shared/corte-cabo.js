// ✂️ Cabo vendido por metro e a norma de corte da empresa (Logística, 17/11/2026), reconhecidos pelo nome do produto.
// Só informa e avisa: quem decide a quantidade é o vendedor. Quem mostra na tela é o content-whatsapp.js.
(function (root) {
  'use strict';
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const rule = (kind, step, keep) => ({ kind, step, keep });
  // bitola em mm², sem confundir com a tensão ("0,6/1KV", "750V") nem com a temperatura ("90C")
  function gauge(n) {
    const m = /(?:^|\s)(?:\d+ ?x ?)?(\d+(?:[.,]\d+)?)(?:mm2?)?(?=\s|$)/.exec(n.replace(/\d+([.,]\d+)?\/1kv|\b\d+ ?(kv|v|c)\b/g, ' '));
    return m ? Number(m[1].replace(',', '.')) : 0;
  }

  // Produto → null (não é cabo por metro) ou { unit, kind, step, keep, noCut, text }
  // step = múltiplo do corte; keep = mínimo que precisa sobrar no estoque; unit 'un' = rolo fechado
  function of(prod) {
    const n = norm(prod && prod.name);
    if (!/^cabo\b/.test(n)) return null;
    const make = (r, unit) => ({ unit, ...r, text: textOf(r, unit) });
    if (/dupla capa/.test(n) && /utp/.test(n)) return make(rule('UTP dupla capa', 10, 100), 'm');
    // com o tamanho no nome é caixa, rolo ou bobina fechada
    if (/\d{2,4} ?(m|mt|mts)(?![a-z0-9])|\d ?km\b|\b(caixa|rolo|bob|bobina)\b/.test(n)) return null;
    if (/^cabo (optico(?! de audio)|drop-fig)/.test(n)) return make(/\basu\b/.test(n) ? rule('Óptico ASU', 10, 1000) : rule('Óptico', 10, 500), 'm');
    if (/^cabo (ci|ctp)\b/.test(n)) return make(rule('CI/CTP', 10, 100), 'm');
    if (/alarme fire|incendio/.test(n)) return make(rule('Incêndio', 10, 50), 'm');
    if (/^cabo solar/.test(n)) return make(rule('Solar', 25, 25), 'm');
    if (/silflex pp|^cabo pp\b/.test(n)) return make(rule('PP', 10, 50), 'm');
    if (/f\/ ?utp/.test(n)) return /cat ?6a/.test(n) ? make({ kind: 'F/UTP CAT6A', noCut: true }, 'm') : make({ kind: 'F/UTP' }, 'm');
    const flex = /^cabo flex (atox )?750v/.test(n);
    if (!flex && !/hepr|cobre nu/.test(n)) return null;
    const big = gauge(n) >= 10;
    // o flex 750V sai em rolo de 100 m; por metro, só o carretel e o 10MM azul (código 8400), como no site
    const byMeter = !flex || /carretel/.test(n) || String(prod.sku) === '8400';
    if (!byMeter && !big) return null;
    return make(big ? rule('Elétrico de 10 mm ou mais', 10, 100) : { ...rule('Elétrico abaixo de 10 mm', 10, 0), reel: true }, byMeter ? 'm' : 'un');
  }

  function textOf(r, unit) {
    if (r.noCut) return 'Vendido por metro, mas não é cortado: só o lance completo.';
    if (!r.step) return 'Vendido por metro. A norma de corte não cita este tipo.';
    const cut = `de ${r.step} em ${r.step} m`;
    if (r.reel) return `Corte ${cut}, só do carretel do mostruário.`;
    return `${unit === 'un' ? 'Rolo fechado de 100 m. Se cortar: ' : 'Corte '}${cut}, e precisam sobrar ${r.keep.toLocaleString('pt-BR')} m.`;
  }

  // Quantidade pedida → aviso, ou '' quando está dentro da norma. branches: [{ name, qty }], qty null = não sei
  function check(r, qty, branches) {
    if (!r || r.unit !== 'm' || !(qty > 0)) return '';
    const known = (branches || []).filter((b) => b.qty !== null && b.qty > 0);
    if (known.some((b) => b.qty === qty)) return ''; // leva o lance completo
    const all = known.map((b) => `${b.qty} m em ${b.name || 'estoque'}`).join(' ou ');
    if (r.noCut) return `✂️ F/UTP CAT6A não é cortado. ${all ? `Só o lance completo: ${all}.` : 'Só o lance completo.'}`;
    if (!r.step) return '';
    if (qty % r.step) {
      const low = Math.floor(qty / r.step) * r.step;
      return `✂️ O corte é de ${r.step} em ${r.step} m. Use ${low ? `${low} ou ` : ''}${low + r.step} m.`;
    }
    const fits = known.filter((b) => b.qty > qty);
    if (!r.keep || !fits.length) return '';
    const good = fits.filter((b) => b.qty - qty >= r.keep);
    if (good.length === fits.length) return '';
    if (good.length) {
      const bad = fits.find((b) => !good.includes(b));
      return `✂️ Corte em ${good[0].name || 'outra filial'}. Em ${bad.name || 'estoque'} sobrariam só ${bad.qty - qty} m, e o mínimo é ${r.keep}.`;
    }
    return `✂️ ${fits.map((b) => {
      const max = Math.floor((b.qty - r.keep) / r.step) * r.step;
      return `Em ${b.name || 'estoque'} sobrariam ${b.qty - qty} m, e o mínimo é ${r.keep}. Venda ${max > 0 ? `até ${max} m ou ` : ''}o lance completo (${b.qty} m).`;
    }).join(' ')}`;
  }

  root.COP_CORTE = { of, check };
})(typeof self !== 'undefined' ? self : globalThis);
