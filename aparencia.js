/* Vendaliado · 🎨 Aparência no aplicativo (⚙️ Ajustes): lê as folhas de estilo, recolore com shared/aparencia-cores.js e põe um <style> depois delas.
   Não mexe na mensagem nem na imagem que o cliente recebe. A escolha fica só neste celular (copc_aparencia). */
(() => {
  const KEY = 'copc_aparencia', OPCOES = ['azul', 'grafite', 'classico', 'mescla'], V = window.VDCores;
  let escolha;
  try { escolha = V.valida(JSON.parse(localStorage.getItem(KEY)), OPCOES); } catch (e) { escolha = V.valida(null, OPCOES); }
  const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify(escolha)); } catch (e) { /* vale só até fechar o app */ } };

  // ---------- Fundo e ajustes de cada opção ----------
  // O cabeçalho tem a cor lisa do alto (é dela que o iOS tira a cor da barra de status) e, abaixo dele, a cor desce até um preto suave.
  // O degradê fica numa camada fixa própria: background-attachment: fixed falha ao rolar no iPhone.
  const doAlto = () => (V.fundo(escolha).match(/#[0-9a-f]{6}\b|rgba?\([^)]*\)/i) || [V.PRETO])[0];
  function fundo() {
    const deg = V.fundo(escolha);
    return `:root { --ap-alto: 100vh; }
@supports (height: 100lvh) { :root { --ap-alto: 100lvh; } }
html { background: ${V.PRETO} !important; }
body { background: transparent !important; }
body::before { content: ""; position: fixed; z-index: -1; top: 0; left: 0; right: 0; height: var(--ap-alto); background: ${deg} 0 var(--m-top, 96px) / 100% calc(100% - var(--m-top, 96px)) no-repeat ${doAlto()}; pointer-events: none; }
#kgm-wa-panel { background: transparent !important; border-top: 0 !important; }
#kgm-wa-panel .kgm-wa-topbar { background: ${doAlto()} !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; box-shadow: none !important; }
#kgm-wa-panel .m-tabbar { background: rgba(11, 13, 16, .95) !important; }
.kgm-card { background-color: rgba(255, 255, 255, .055) !important; }
`;
  }
  const ENVIAR = '#m-dock-send, #m-send, #m-lp-add, .m-vr-send';
  // Azul e Grafite: laranja só na ação principal
  const ajustesPadrao = () => `:root { --m-green: #0277b4 !important; }
#kgm-wa-panel .m-tabbar .kgm-wa-tab.active, .m-qc .kgm-qty-btn { color: #38bdf8 !important; }
.m-tabbar .kgm-mini-pill { color: #1c1004 !important; }
.kgm-pe-mini-btn.is-accent, .m-nt-chip.on, .kgm-btn-primary, .kgm-btn-sm-primary { color: #fff !important; }
:is(${ENVIAR}):not(#x) { background: ${V.LARANJA} !important; color: #1c1004 !important; border-color: ${V.LARANJA} !important; box-shadow: none !important; }
`;
  // Mesclada: cor 1 lisa nos botões e destaques, cor 2 só nos detalhes. Sem degradê entre as duas.
  const ajustesMescla = ([a, b]) => `:root { --m-green: ${a} !important; }
.m-ver, .kgm-mini-pill { color: #e9edef; }
:is(${ENVIAR}, .m-add-sheet, .kgm-btn-primary, .kgm-btn-sm-primary, .m-nt-chip.on, .kgm-pe-mini-btn.is-accent):not(#x) { background: ${a} !important; color: ${V.TINTA} !important; border-color: ${a} !important; box-shadow: none !important; text-shadow: none !important; }
#kgm-wa-panel .m-tabbar .kgm-wa-tab .kgm-mini-pill { background: ${b} !important; color: ${V.TINTA} !important; }
#kgm-wa-panel .m-tabbar .kgm-wa-tab.active, .m-qc .kgm-qty-btn { color: ${a} !important; }
input[type=checkbox], input[type=radio] { accent-color: ${a} !important; }
#kgm-wa-panel .kgm-wa-topbar { border-bottom: 2px solid ${b} !important; }
`;

  // ---------- Aplicar ----------
  // A barra de status só muda de cor depois da abertura, que é escura
  let naAbertura = !!window.VDAbertura;
  const pintaBarra = () => { if (barra && !naAbertura) barra.content = escolha.op === 'classico' ? corBarra : doAlto(); };
  if (window.VDAbertura) window.VDAbertura.aoFim(() => { naAbertura = false; pintaBarra(); });
  window.VDFundo = () => escolha.op === 'classico' ? '' : V.fundo(escolha); // a abertura termina nesta cor
  const estilo = document.createElement('style'); estilo.id = 'ap-cores';
  document.head.append(estilo);
  const barra = document.querySelector('meta[name=theme-color]'), corBarra = barra && barra.content;
  const links = [...document.querySelectorAll('link[rel=stylesheet]:not([data-ap-fixo])')];
  let originais = null;
  async function aplica() {
    if (escolha.op !== 'classico' && !originais) {
      try { originais = (await Promise.all(links.map(async (l) => { const r = await fetch(l.href); if (!r.ok) throw new Error(r.status); return r.text(); }))).join('\n'); }
      catch (e) { return; } // sem os estilos à mão, o app abre no Clássico
    }
    estilo.textContent = escolha.op === 'classico' ? '' : V.recolore(originais, escolha) + (escolha.op === 'mescla' ? ajustesMescla(escolha.duas) : ajustesPadrao()) + fundo();
    pintaBarra();
  }

  document.querySelector('#m-pane-settings .kgm-row-between').after(V.cartao({
    opcoes: OPCOES, escolha,
    nota: 'Vale para este celular. Troca na hora e fica salvo. A imagem e a mensagem do cliente não mudam.',
    aoTrocar: (nova) => { escolha = nova; guarda(); aplica(); }
  }));
  aplica();
})();
