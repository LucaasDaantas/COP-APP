/* Vendaliado no celular · 📲 Levar meus dados (⚙️ Ajustes): do ícone antigo para o novo.
   No iPhone cada ícone da Tela de Início guarda os próprios dados. O app antigo salva tudo em um arquivo trancado por um código;
   o app novo abre o arquivo com esse código. Nada passa por servidor. O app antigo não é alterado. */
(() => {
  const A = window.COP_api, card = document.getElementById('m-dados');
  if (!A || !card) return;
  const MARCA = 'VENDALIADO-DADOS-1', LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sem I, L, O, 0 e 1, que se confundem
  // Só valem para o momento em que foram gravados: erro da nuvem, envio em andamento e leitura de pedido aberta
  const FICAM = ['copc_cloud_err', 'copc_share_wait', 'copc_vr_fila', 'copc_lp_rows'];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const json = (t, d) => { try { const v = JSON.parse(t); return v == null ? d : v; } catch (e) { return d; } };
  const num = (n) => Number(n || 0).toLocaleString('pt-BR');
  const plural = (n, um, varios) => `${num(n)} ${n === 1 ? um : varios}`;

  // ---------- Banco do aplicativo (o mesmo do app.js) ----------
  const banco = () => new Promise((ok, erro) => { const r = indexedDB.open('cop_cotacao', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('fotos'); }; r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
  const leLoja = (db, loja) => new Promise((ok, erro) => { const o = {}, r = db.transaction(loja).objectStore(loja).openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return ok(o); o[c.key] = c.value; c.continue(); }; r.onerror = () => erro(r.error); });
  const gravaLojas = (db, dados) => new Promise((ok, erro) => { // tudo ou nada
    const t = db.transaction(['kv', 'fotos'], 'readwrite');
    for (const loja of ['kv', 'fotos']) for (const [k, v] of Object.entries(dados[loja] || {})) t.objectStore(loja).put(v, k);
    t.oncomplete = () => ok(); t.onerror = t.onabort = () => erro(t.error || new Error('sem espaço'));
  });

  // ---------- Juntar os dados ----------
  async function junta() {
    const ls = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('copc_') && !FICAM.includes(k)) ls[k] = localStorage.getItem(k); }
    const db = await banco(), kv = await leLoja(db, 'kv'), todas = await leLoja(db, 'fotos'); db.close();
    // Ligado ao computador, as fotos do B2B voltam pela nuvem: vão só as colocadas à mão. Sem ligação, vão todas.
    const nuvem = json(ls.copc_cloud, null), ligado = !!(nuvem && nuvem.dev), daMao = json(ls.copc_manual_photos, []);
    const fotos = ligado ? Object.fromEntries(daMao.filter((c) => todas[c]).map((c) => [c, todas[c]])) : todas;
    if (ligado) ls.copc_cloud = JSON.stringify({ dev: nuvem.dev, pairedAt: nuvem.pairedAt }); // o novo baixa tudo desde o começo
    return { v: 1, em: new Date().toISOString(), ls, kv, fotos };
  }
  function resumo(d) {
    const l = d.ls, itens = json(l.copc_items, []).length, env = json(l.copc_sent, []).length, kits = json(l.copc_kits, []).length;
    const cli = (json(l.copc_natal, {}).clients || []).length, pe = Array.isArray(d.kv.pe) ? d.kv.pe.length : 0, fotos = Object.keys(d.fotos).length, nuvem = json(l.copc_cloud, null);
    return [
      env && `🕘 ${plural(env, 'cotação enviada', 'cotações enviadas')}`,
      itens && `🧾 Orçamento aberto com ${plural(itens, 'produto', 'produtos')}`,
      pe && `📊 Tabela PE com ${plural(pe, 'item', 'itens')}`,
      cli && `👥 ${plural(cli, 'cliente', 'clientes')} da lista de fim de ano`,
      kits && `⭐ ${plural(kits, 'kit salvo', 'kits salvos')}`,
      fotos && `📷 ${nuvem ? plural(fotos, 'foto colocada à mão', 'fotos colocadas à mão') : plural(fotos, 'foto', 'fotos')}`,
      nuvem && '☁️ Ligação com o computador (as fotos do B2B baixam de novo)',
      json(l.copc_ai_key, '') && '🤖 Chave da IA',
      '⚙️ Ajustes e preferências'
    ].filter(Boolean);
  }

  // ---------- Trancar e abrir com o código ----------
  const limpa = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const novoCodigo = () => { let c = ''; while (c.length < 8) { const n = crypto.getRandomValues(new Uint8Array(1))[0]; if (n < 248) c += LETRAS[n % 31]; } return c; };
  const mostraCodigo = (c) => c.slice(0, 4) + '-' + c.slice(4);
  async function chave(codigo, sal) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(limpa(codigo)), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: 300000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  const b64 = (blob) => new Promise((ok, erro) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => erro(r.error); r.readAsDataURL(blob); });
  const deB64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  async function tranca(dados, codigo) {
    const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chave(codigo, sal), new TextEncoder().encode(JSON.stringify(dados)));
    return MARCA + '\n' + await b64(new Blob([sal, iv, c]));
  }
  async function abre(texto, codigo) {
    const b = deB64(texto.slice(MARCA.length).trim());
    const p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(16, 28) }, await chave(codigo, b.slice(0, 16)), b.slice(28));
    const d = JSON.parse(new TextDecoder().decode(p));
    if (!d || d.v !== 1 || !d.ls || !d.kv || !d.fotos) throw new Error('formato');
    return d;
  }

  // ---------- Colocar os dados neste aplicativo ----------
  async function coloca(d) {
    const antes = {}, novo = {};
    for (const [k, v] of Object.entries(d.ls)) if (k.startsWith('copc_') && !FICAM.includes(k) && typeof v === 'string') novo[k] = v;
    // Cotações já enviadas por este aplicativo continuam: entram junto com as que vieram
    const veio = json(novo.copc_sent, []), daqui = json(localStorage.getItem('copc_sent'), []);
    novo.copc_sent = JSON.stringify([...veio, ...daqui.filter((x) => !veio.some((y) => y.id === x.id))].sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 40));
    // Orçamento aberto aqui não se perde quando o arquivo não traz nenhum
    if (!json(novo.copc_items, []).length && json(localStorage.getItem('copc_items'), []).length) { delete novo.copc_items; delete novo.copc_quote; }
    if (!json(novo.copc_cloud, null)) delete novo.copc_cloud;
    try {
      for (const [k, v] of Object.entries(novo)) { antes[k] = localStorage.getItem(k); localStorage.setItem(k, v); }
      const db = await banco(); await gravaLojas(db, d); db.close();
    } catch (e) { // não coube: volta tudo como estava
      for (const [k, v] of Object.entries(antes)) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (_) {} }
      throw e;
    }
  }

  // ---------- Tela ----------
  const corpo = card.querySelector('[data-dados]'), arquivo = document.getElementById('m-file-dados');
  const lista = (d) => `<ul class="m-dd-l">${resumo(d).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  let pronto = null, texto = ''; // {file, codigo} já trancado / arquivo escolhido
  function inicio() {
    pronto = null; texto = '';
    corpo.innerHTML = `<div class="kgm-hint-xs">Cada ícone da Tela de Início guarda os próprios dados. Para trocar de ícone sem perder nada: guarde aqui, no app antigo, e traga no app novo. O antigo continua como está.</div>
      <button type="button" class="kgm-btn-primary" data-dd="guarda">📤 Guardar os dados deste app</button>
      <button type="button" class="kgm-btn-secondary" data-dd="traz">📥 Trazer dados do outro app</button>`;
  }
  async function guarda() {
    corpo.innerHTML = '<div class="kgm-hint-xs" role="status">⏳ Juntando os seus dados…</div>';
    try {
      const d = await junta(), codigo = novoCodigo();
      const nome = `vendaliado-dados-${new Date().toLocaleDateString('sv-SE')}.txt`; // .txt: o iPhone aceita salvar em Arquivos
      pronto = { file: new File([await tranca(d, codigo)], nome, { type: 'text/plain' }), codigo };
      corpo.innerHTML = `${lista(d)}
        <div class="m-dd-cod"><small>Código para abrir no app novo</small><b>${mostraCodigo(codigo)}</b><button type="button" class="kgm-link" data-dd="copia">📋 Copiar</button></div>
        <button type="button" class="kgm-btn-primary" data-dd="salva">📤 Salvar o arquivo</button>
        <div class="kgm-hint-xs">Escolha <b>Salvar em Arquivos</b>. Anote o código: sem ele o arquivo não abre, e ele some quando você sair daqui.</div>
        <button type="button" class="kgm-link" data-dd="volta">← Voltar</button>`;
    } catch (e) { inicio(); A.toast('❌ Não consegui juntar os dados. Feche o app, abra de novo e tente outra vez.', true); }
  }
  async function salva() {
    const f = pronto.file;
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f] }); A.toast('✅ Agora abra o app novo e toque em 📥 Trazer dados'); }
      catch (e) { if (e.name !== 'AbortError') A.toast('❌ O iPhone não abriu o compartilhamento. Tente de novo.', true); }
      return;
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  arquivo.addEventListener('change', async () => {
    const f = arquivo.files[0]; arquivo.value = ''; if (!f) return;
    texto = await f.text().catch(() => '');
    if (!texto.startsWith(MARCA)) { texto = ''; A.toast('❌ Este não é o arquivo de dados do Vendaliado', true); return; }
    corpo.innerHTML = `<label class="kgm-mini-field"><span>Código que apareceu no app antigo</span></label>
      <div class="m-cloud-row"><input id="m-dd-cod" class="kgm-input" type="text" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="12" placeholder="ABCD-2345" aria-label="Código"><button type="button" class="kgm-btn-primary" data-dd="abre">Abrir</button></div>
      <button type="button" class="kgm-link" data-dd="volta">← Voltar</button>`;
    document.getElementById('m-dd-cod').focus();
  });
  let aberto = null;
  async function abrir(botao) {
    const c = limpa(document.getElementById('m-dd-cod').value);
    if (c.length !== 8) { A.toast('Digite as 8 letras e números do código', true); return; }
    botao.disabled = true;
    try { aberto = await abre(texto, c); }
    catch (e) { botao.disabled = false; A.toast('❌ O código não confere com este arquivo', true); return; }
    const temAqui = A.getProducts().length || A.items().length || json(localStorage.getItem('copc_sent'), []).length;
    corpo.innerHTML = `<div class="kgm-hint-xs">Guardado em ${new Date(aberto.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}:</div>${lista(aberto)}
      ${temAqui ? '<div class="m-dd-av">⚠️ Este app já tem dados. O que veio no arquivo entra no lugar; as cotações enviadas dos dois ficam juntas.</div>' : ''}
      <button type="button" class="kgm-btn-primary" data-dd="coloca">📥 Colocar neste app</button>
      <button type="button" class="kgm-link" data-dd="volta">← Voltar</button>`;
  }
  async function colocar(botao) {
    botao.disabled = true; botao.textContent = '⏳ Colocando…';
    try { await coloca(aberto); }
    catch (e) { botao.disabled = false; botao.textContent = '📥 Colocar neste app'; A.toast('❌ Não coube neste celular. Nada foi mudado. Libere espaço e tente de novo.', true); return; }
    sessionStorage.setItem('copc_dados_ok', '1'); location.reload();
  }
  card.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dd]'); if (!b) return;
    const o = b.dataset.dd;
    if (o === 'guarda') guarda();
    else if (o === 'salva') salva();
    else if (o === 'copia') navigator.clipboard.writeText(mostraCodigo(pronto.codigo)).then(() => A.toast('📋 Código copiado'), () => A.toast('Não consegui copiar. Anote o código.', true));
    else if (o === 'traz') arquivo.click();
    else if (o === 'abre') abrir(b);
    else if (o === 'coloca') colocar(b);
    else { aberto = null; inicio(); }
  });
  card.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'm-dd-cod') card.querySelector('[data-dd=abre]').click(); });
  inicio();

  // App recém-instalado, ainda vazio: atalho na Busca
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-dados-ir]')) return;
    A.openTab('settings'); card.scrollIntoView({ block: 'center' });
  });
  try { if (sessionStorage.getItem('copc_dados_ok')) { sessionStorage.removeItem('copc_dados_ok'); setTimeout(() => A.toast('✅ Seus dados já estão neste app'), 3600); } } catch (e) {}
})();
