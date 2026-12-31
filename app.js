/* Vendaliado no celular — usa o shared/defaults.js da extensão (mesma mensagem e mesma imagem de cotação) */
{
const D = window.KGMCopilotoDefaults;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl = n => D.formatBRL(n);
const norm = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const clean = v => v==null ? '' : String(v).replace(/_x000[dDaA]_/g,' ').replace(/[\r\n\t]+/g,' ').replace(/\s{2,}/g,' ').trim();
const normCod = v => { const s = String(v||'').trim(); return /^\d+\.0+$/.test(s) ? s.replace(/\.0+$/,'') : s; };
const yieldUI = () => new Promise(r => setTimeout(r,0));
let toastT;
function showToast(msg, isErr){ const t=$('kgm-wa-toast'); t.textContent=msg; t.className='kgm-wa-toast show'+(isErr?' err':''); clearTimeout(toastT); toastT=setTimeout(()=>t.className='kgm-wa-toast',3200); }

/* ---------- armazenamento só no celular ---------- */
let db = null;
function openDB(){ return new Promise(res => { try { const r = indexedDB.open('cop_cotacao',1); r.onupgradeneeded=()=>{ r.result.createObjectStore('kv'); r.result.createObjectStore('fotos'); }; r.onsuccess=()=>{db=r.result;res(db)}; r.onerror=()=>res(null); } catch(e){ res(null); } }); }
function idbGet(store,key){ return new Promise(res=>{ if(!db) return res(undefined); try{ const q=db.transaction(store).objectStore(store).get(key); q.onsuccess=()=>res(q.result); q.onerror=()=>res(undefined);}catch(e){res(undefined)} }); }
function idbPut(store,key,val){ return new Promise(res=>{ if(!db) return res(false); try{ const tx=db.transaction(store,'readwrite'); tx.objectStore(store).put(val,key); tx.oncomplete=()=>res(true); tx.onerror=()=>res(false);}catch(e){res(false)} }); }
const ls = { get(k,d){ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} } };

/* ---------- leitor .xlsx (mesma lógica do Dashboard) ---------- */
function decodeXml(str){ if(!str||str.indexOf('&')===-1) return str; return str.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g,(m,c)=>{ if(c==='amp')return'&'; if(c==='lt')return'<'; if(c==='gt')return'>'; if(c==='quot')return'"'; if(c==='apos')return"'"; const n=c[1]==='x'||c[1]==='X'?parseInt(c.slice(2),16):parseInt(c.slice(1),10); return Number.isFinite(n)?String.fromCodePoint(n):m; }); }
function colIdx(ref){ let c=0; for(let i=0;i<ref.length;i++){ const k=ref.charCodeAt(i); if(k>=65&&k<=90)c=c*26+(k-64); else if(k>=97&&k<=122)c=c*26+(k-96); else break; } return c; }
async function zipEntries(file){
  const tl=Math.min(65557,file.size); const tb=await file.slice(file.size-tl).arrayBuffer(); const t=new DataView(tb);
  let e=-1; for(let i=tl-22;i>=0;i--) if(t.getUint32(i,true)===0x06054b50){e=i;break;}
  if(e<0) throw new Error('O arquivo não é um .xlsx válido.');
  const tot=t.getUint16(e+10,true), sz=t.getUint32(e+12,true), off=t.getUint32(e+16,true);
  const cb=await file.slice(off,off+sz).arrayBuffer(); const cd=new DataView(cb); const dec=new TextDecoder(); const m=new Map(); let p=0;
  for(let i=0;i<tot&&p<sz;i++){ if(cd.getUint32(p,true)!==0x02014b50)break; const nl=cd.getUint16(p+28,true), xl=cd.getUint16(p+30,true), cl=cd.getUint16(p+32,true);
    const name=dec.decode(new Uint8Array(cb,p+46,nl)); m.set(name,{name,method:cd.getUint16(p+10,true),compSize:cd.getUint32(p+20,true),uncompSize:cd.getUint32(p+24,true),localOffset:cd.getUint32(p+42,true)}); p+=46+nl+xl+cl; }
  return m;
}
async function entryStream(file,en){
  const lh=new DataView(await file.slice(en.localOffset,en.localOffset+30).arrayBuffer());
  const start=en.localOffset+30+lh.getUint16(26,true)+lh.getUint16(28,true); const s=file.slice(start,start+en.compSize);
  if(en.method===0) return s.stream();
  if(typeof DecompressionStream==='undefined') throw new Error('Atualize o iOS para importar a planilha (precisa do iOS 16.4 ou mais novo).');
  return s.stream().pipeThrough(new DecompressionStream('deflate-raw'));
}
const entryText = async (f,e) => new Response(await entryStream(f,e)).text();
function sharedStrings(x){ const out=[]; let p=0; while(true){ const s=x.indexOf('<si',p); if(s<0)break; const te=x.indexOf('>',s); if(x[te-1]==='/'){out.push('');p=te+1;continue;} const e=x.indexOf('</si>',te); if(e<0)break; const b=x.slice(te+1,e); let acc='',q=0;
  while(true){ const ts=b.indexOf('<t',q); if(ts<0)break; const nc=b[ts+2]; if(nc!=='>'&&nc!==' '&&nc!=='/'){q=ts+2;continue;} const tE=b.indexOf('>',ts); if(b[tE-1]==='/'){q=tE+1;continue;} const tc=b.indexOf('</t>',tE); if(tc<0)break; acc+=b.slice(tE+1,tc); q=tc+4; }
  out.push(decodeXml(acc)); p=e+5; } return out; }
function rowCells(x,ss,num){ const cells=new Map(); let p=0,last=0; while(true){ const cs=x.indexOf('<c ',p); if(cs<0)break; const ce=x.indexOf('>',cs); const open=x.slice(cs,ce); const rM=/\br="([A-Za-z]+)\d+"/.exec(open);
  if(x[ce-1]==='/'){ last=rM?colIdx(rM[1]):last+1; p=ce+1; continue; }
  const end=x.indexOf('</c>',ce); if(end<0)break; const ci=rM?colIdx(rM[1]):last+1; last=ci; const tM=/\bt="([^"]+)"/.exec(open); const ty=tM?tM[1]:''; const inner=x.slice(ce+1,end); let v='';
  if(ty==='inlineStr'){ let q=0; while(true){ const ts=inner.indexOf('<t',q); if(ts<0)break; const te=inner.indexOf('>',ts); if(inner[te-1]==='/'){q=te+1;continue;} const tc=inner.indexOf('</t>',te); if(tc<0)break; v+=inner.slice(te+1,tc); q=tc+4; } v=decodeXml(v); }
  else { const vs=inner.indexOf('<v>'); if(vs>=0){ const ve=inner.indexOf('</v>',vs); const raw=inner.slice(vs+3,ve); v= ty==='s' ? (ss[parseInt(raw,10)]||'') : (ty==='str'?decodeXml(raw):num&&!ty&&raw!==''&&Number.isFinite(+raw)?+raw:raw); } }
  if(v!=='') cells.set(ci,v); p=end+4; } return cells; }
async function streamRows(file,en,ss,onRow,onProg,num){
  const rd=(await entryStream(file,en)).getReader(); const dec=new TextDecoder(); let buf='',read=0,seen=0; const total=Math.max(en.uncompSize||1,1);
  while(true){ const {value,done}=await rd.read(); if(value){read+=value.byteLength; buf+=dec.decode(value,{stream:true});} else if(done) buf+=dec.decode();
    let cur=0; while(true){ const rs=buf.indexOf('<row ',cur); if(rs<0){ buf=done?'':buf.slice(Math.max(cur,buf.length-16)); break; } const te=buf.indexOf('>',rs); if(te<0){buf=buf.slice(rs);break;} if(buf[te-1]==='/'){cur=te+1;continue;}
      const re=buf.indexOf('</row>',te); if(re<0){buf=buf.slice(rs);break;} const rn=parseInt((/\br="(\d+)"/.exec(buf.slice(rs,te))||[0,0])[1],10); const cells=rowCells(buf.slice(te+1,re),ss,num); cur=re+6; seen++;
      if(cells.size) onRow(rn,cells); if(seen%2500===0){ onProg&&onProg(read/total); await yieldUI(); } }
    if(done)break; }
}
const nh = v => norm(clean(v)).replace(/[^a-z0-9]/g,'');
const ALIAS = {'codigo produto':['codigo do produto','cod produto','cod. produto'],'produto/resumo':['produto resumo','resumo','produto'],'descricao do produto':['descricao produto','descricao'],'qtd. multipla':['qtd multipla','quantidade multipla','qtde multipla'],'preco referencia':['preco de referencia','preco ref','preco ref.']};
function normPrecoRef(val){ const s=clean(val); if(!s) return ''; const l=norm(s); if(l.includes('controle')) return 'S/Controle de Venda'; if(l==='psd') return 'PSD'; if(l==='pp') return 'PP'; if(l==='pmp') return 'PMP'; return s; }
function ppPlusOf(p){ return p && p.pp > 0 ? Math.round(p.pp * 100 + 1) / 100 : 0; }
function priceRuleOf(p){
  const ref = normPrecoRef(p && p.precoRef);
  const pp = p && p.pp > 0 ? p.pp : 0;
  const canPPPlus = ref === 'PP' && pp > 0;
  const canPP = (ref === 'PMP' || ref === 'S/Controle de Venda') && pp > 0;
  return { ref, hasRule: !!ref, canPPPlus, canPP, ppPlus: canPPPlus ? ppPlusOf(p) : 0 };
}
function hcol(hm,key){ let c=hm.get(nh(key)); if(c)return c; for(const a of (ALIAS[key]||[])){ c=hm.get(nh(a)); if(c)return c; } return 0; }
function price(v){ if(v==null||v==='')return null; let n; if(typeof v==='number') n=v; else { let t=String(v).replace(/R\$|%|\s/g,''); if(t.includes(','))t=t.replace(/\./g,'').replace(',','.'); n=Number(t);} return Number.isFinite(n)&&n>0?Math.round(n*100)/100:null; }


async function openBook(file){
  const ents=await zipEntries(file); const wb=ents.get('xl/workbook.xml'), rels=ents.get('xl/_rels/workbook.xml.rels');
  if(!wb||!rels) throw new Error('Estrutura do .xlsx não encontrada.');
  const [wbX,relX]=await Promise.all([entryText(file,wb),entryText(file,rels)]);
  const rel=new Map(); for(const m of relX.matchAll(/<Relationship\b[^>]*>/g)){ const id=/\bId="([^"]+)"/.exec(m[0]), tg=/\bTarget="([^"]+)"/.exec(m[0]); if(id&&tg){ let t=tg[1].replace(/^\/+/,''); if(!t.startsWith('xl/'))t='xl/'+t; rel.set(id[1],t);} }
  const sheets=[]; for(const m of wbX.matchAll(/<sheet\b[^>]*>/g)){ const n=/\bname="([^"]+)"/.exec(m[0]), r=/\br:id="([^"]+)"/.exec(m[0]); if(n&&r) sheets.push({name:decodeXml(n[1]),path:rel.get(r[1])||''}); }
  return {ents,sheets};
}
async function importXlsx(file){
  const pg=$('m-prog'); pg.style.display='block'; const bar=pg.firstElementChild; const setP=r=>bar.style.width=Math.round(r*100)+'%';
  setP(.02);
  try{
    const {ents,sheets}=await openBook(file);
    const find=n=>sheets.find(s=>norm(s.name)===norm(n));
    const tab=find('Tabela'); if(!tab||!ents.has(tab.path)) throw new Error('Aba "Tabela" não encontrada nesta planilha.');
    let ss=[]; const se=ents.get('xl/sharedStrings.xml'); if(se) ss=sharedStrings(await entryText(file,se)); setP(.12);
    let mes=''; const ori=find('Orientacoes')||find('Orientações');
    if(ori&&ents.has(ori.path)) await streamRows(file,ents.get(ori.path),ss,(rn,cells)=>{ for(const v of cells.values()){ const c=clean(v); if(/tabela referente ao m[eê]s/i.test(c)) mes=c.replace(/^tabela referente ao m[eê]s de\s*/i,'').trim(); } });
    let hm=null,hr=0; const map=new Map();
    await streamRows(file,ents.get(tab.path),ss,(rn,cells)=>{
      if(!hm){ const m=new Map(); for(const [ci,v] of cells.entries()){ const k=nh(v); if(k&&!m.has(k)) m.set(k,ci);} if(m.has('tabela')&&(hcol(m,'codigo produto')||m.has('ufdestino'))){hm=m;hr=rn;} return; }
      if(rn<=hr) return; const g=k=>{ const c=hcol(hm,k); return c?(cells.get(c)||''):''; };
      if(clean(g('uf destino')).toUpperCase()!=='PE') return;
      const codigo=normCod(clean(g('codigo produto'))); if(!codigo) return;
      const resumo=clean(g('produto/resumo')), desc=clean(g('descricao do produto'));
      const rec={codigo,resumo:resumo||desc,descricao:desc||resumo,familia:clean(g('familia')),pp:price(g('pp')),psd:price(g('psd')),pscf:price(g('pscf')),qm:clean(g('qtd. multipla')),ean:clean(g('ean')).replace(/\D/g,''),precoRef:normPrecoRef(g('preco referencia'))};
      const prev=map.get(codigo); const sc=r=>(r.pp?1:0)+(r.psd?1:0)+(r.pscf?1:0); if(!prev||sc(rec)>=sc(prev)) map.set(codigo,rec);
    }, r=>setP(.15+r*.8));
    if(!hm) throw new Error('Cabeçalho da aba "Tabela" não reconhecido.');
    // códigos trocados: o relatório de estoque às vezes ainda usa o código antigo
    const trocas=[], tr=find('Troca de Codigo')||find('Troca de Código');
    if(tr&&ents.has(tr.path)){ let tm=null,th=0; await streamRows(file,ents.get(tr.path),ss,(rn,cells)=>{
      if(!tm){ const m=new Map(); for(const [ci,v] of cells.entries()){ const k=nh(v); if(k&&!m.has(k)) m.set(k,ci); } if(hcol(m,'codigo produto')&&hcol(m,'codigo antigo')){tm=m;th=rn;} return; }
      if(rn<=th) return; const g=k=>normCod(clean(cells.get(hcol(tm,k))||'')), novo=g('codigo produto'), antigo=g('codigo antigo');
      if(novo&&antigo&&novo!==antigo) trocas.push([novo,antigo]); }); }
    const list=[...map.values()]; if(!list.length) throw new Error('Nenhum produto com UF Destino = PE.');
    const m={mes,n:list.length,quando:new Date().toLocaleDateString('pt-BR'),demo:false,trocas};
    await idbPut('kv','pe',list); await idbPut('kv','meta',m);
    setData(list,m); setP(1); showToast('✅ '+list.length.toLocaleString('pt-BR')+' produtos PE carregados');
  } finally{ setTimeout(()=>pg.style.display='none',800); }
}

/* ---------- estado ---------- */
let products = [], byCod = new Map(), meta = null;
const fotos = new Map();
let fotoRef = new Map();   // código da Tabela PE → id do produto no catálogo B2B (mesma foto, guardada uma vez)
let autoLink = new Map();  // código da Tabela PE → id do catálogo B2B ligado automaticamente por código/modelo exato
let myLinks = ls.get('copc_links', {}) || {}; // 💡 o que você confirmou: código PE → {id, mode:'link' (foto + preço) | 'foto' | 'no'}
function myLinkId(cod, mode){ const m=myLinks[cod]; return m&&m.id&&(!mode||m.mode===mode) ? String(m.id) : ''; }
function getFoto(cod){ const aid = myLinkId(cod) || fotoRef.get(cod) || autoLink.get(cod); return fotos.get(cod) || (aid ? fotos.get('B2B-'+aid) : undefined); }
let cat = new Map();       // 🛒 catálogo do B2B: id → {n,p,m,d,at,novo}
let peList = [];
let b2b = new Map(); let b2bAt = '';   // preço/estoque do B2B vindos do arquivo do Dashboard {p,e,at}
const B2B_OLD_DAYS = 3;
let cloud = ls.get('copc_cloud', null); // ☁️ {dev, at, fotosAt, fotosAfter, pairedAt, checkedAt}
// Preço do B2B: só dos produtos que existem apenas no B2B. Item da Tabela PE usa sempre o preço da Tabela.
function b2bOf(cod){
  if(!String(cod).startsWith('B2B-')) return null;
  const c=cat.get(String(cod).slice(4)); return c&&c.p>0 ? {p:c.p,at:c.at} : null;
}
// Produto do B2B ligado ao item da Tabela PE. O preço dele só serve para orçamentos antigos que já tinham o preço do B2B.
function b2bLinkOf(cod){
  const mine=myLinkId(cod,'link'); if(mine){ const c=cat.get(mine); if(c&&c.p>0) return {p:c.p,at:c.at,i:mine}; }
  const d=b2b.get(cod); if(d&&d.p>0) return d;
  const aid=autoLink.get(cod); if(aid){ const c=cat.get(aid); if(c&&c.p>0) return {p:c.p,at:c.at,i:aid}; }
  return null;
}
function b2bAgeDays(d){ const t=Date.parse(d&&d.at||''); return Number.isFinite(t) ? Math.floor((Date.now()-t)/86400000) : 99; }
function b2bWhen(d){ const t=Date.parse(d&&d.at||''); return Number.isFinite(t) ? new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}) : ''; }
function b2bStockOk(d){ return /em\s*estoque/i.test(d&&d.e||''); }
function b2bStockNo(d){ return /indispon|sem\s*estoque|esgotado/i.test(d&&d.e||''); }
function estLine(cod){ return window.COP_estoque ? window.COP_estoque.line(cod) : ''; } // 📦 estoque.js
let items = ls.get('copc_items', []).filter(i => !/^EX-\d{4}$/.test(i.codigo)); // limpa itens de teste antigos           // {id,codigo,name,qty,tier,manualPrice}
let settings = { ...D.DEFAULT_SETTINGS, ...ls.get('copc_settings', {}) };
const blankQuote = () => ({ company:'', requester:'', discount:0, shipping:0, payment:'', paymentMethods:[], installments:1 });
// orçamento salvo antes dos campos Empresa e Solicitante: o nome antigo do cliente vira a Empresa
function toQuote(o){ const q={ ...blankQuote(), ...o }; if(q.client&&!q.company&&!q.requester) q.company=q.client; delete q.client; return q; }
let quote = toQuote(ls.get('copc_quote', {}));

const PAYMENT_METHOD_OPTIONS = [
  { id: 'pix', group: 'vista', label: 'PIX', installments: 1, needsAnalysis: false },
  { id: 'dinheiro', group: 'vista', label: 'Dinheiro - À vista', installments: 1, needsAnalysis: false },
  { id: 'debito', group: 'vista', label: 'Cartão de Débito', installments: 1, needsAnalysis: false },
  { id: 'rotativo', group: 'vista', label: 'Cartão Rotativo', installments: 1, needsAnalysis: false },
  { id: 'deposito_30', group: 'vista', label: 'Depósito 30 dias', installments: 1, needsAnalysis: true },
  { id: 'carteira_30', group: 'vista', label: 'Carteira 30 dias', installments: 1, needsAnalysis: false },
  { id: 'cc_2x', group: 'cc', label: '2x', installments: 2, needsAnalysis: false },
  { id: 'cc_3x', group: 'cc', label: '3x', installments: 3, needsAnalysis: false },
  { id: 'cc_4x', group: 'cc', label: '4x', installments: 4, needsAnalysis: false },
  { id: 'cc_5x', group: 'cc', label: '5x', installments: 5, needsAnalysis: false },
  { id: 'cc_6x', group: 'cc', label: '6x', installments: 6, needsAnalysis: false },
  { id: 'bol_1x', group: 'boleto', label: '30 dias', installments: 1, needsAnalysis: true },
  { id: 'bol_2x', group: 'boleto', label: '30/60', installments: 2, needsAnalysis: true },
  { id: 'bol_3x', group: 'boleto', label: '30/60/90', installments: 3, needsAnalysis: true },
  { id: 'bol_4x', group: 'boleto', label: '30/60/90/120', installments: 4, needsAnalysis: true },
  { id: 'bol_5x', group: 'boleto', label: '30/60/90/120/150', installments: 5, needsAnalysis: true },
  { id: 'bol_6x', group: 'boleto', label: '30/60/90/120/150/180', installments: 6, needsAnalysis: true }
];
const PAYMENT_METHOD_MAP = Object.fromEntries(PAYMENT_METHOD_OPTIONS.map(o => [o.id, o]));
function formatNaturalListPT(parts){ if(!parts||!parts.length) return ''; if(parts.length===1) return parts[0]; if(parts.length===2) return `${parts[0]} ou ${parts[1]}`; return `${parts.slice(0,-1).join(', ')} ou ${parts[parts.length-1]}`; }
function buildPaymentConditionFromMethods(methodIds){
  const valid = (Array.isArray(methodIds) ? methodIds : []).filter(id => PAYMENT_METHOD_MAP[id]);
  if(!valid.length) return { text: '', installments: 1 };
  const opts = valid.map(id => PAYMENT_METHOD_MAP[id]);
  const immediateParts = [], analysisParts = [];
  opts.filter(o => o.group==='vista' && !o.needsAnalysis).forEach(o => immediateParts.push(o.label));
  const ccOpts = opts.filter(o => o.group==='cc').sort((a,b) => a.installments - b.installments);
  if(ccOpts.length) immediateParts.push(`Cartão de Crédito ${formatNaturalListPT(ccOpts.map(o => o.label))}`);
  const bolOpts = opts.filter(o => o.group==='boleto').sort((a,b) => a.installments - b.installments);
  if(bolOpts.length) analysisParts.push(`Boleto ${formatNaturalListPT(bolOpts.map(o => o.label))}`);
  if(opts.some(o => o.id==='deposito_30')) analysisParts.push('Depósito 30 dias');
  const allParts = [...immediateParts];
  if(analysisParts.length) allParts.push(`${formatNaturalListPT(analysisParts)} (sujeito a análise)`);
  const maxInstallments = opts.reduce((mx, o) => Math.max(mx, o.installments || 1), 1);
  return { text: formatNaturalListPT(allParts), installments: maxInstallments };
}
function renderPaymentPicker(){
  const sel = new Set(Array.isArray(quote.paymentMethods) ? quote.paymentMethods : []);
  document.querySelectorAll('#kgm-q-payment-picker .kgm-pay-chip').forEach(btn => btn.classList.toggle('active', sel.has(btn.dataset.pay)));
  const clr = $('kgm-q-pay-clear');
  if(clr) clr.classList.toggle('kgm-hidden', sel.size === 0);
}
function applyPaymentMethods(nextIds){
  quote.paymentMethods = nextIds;
  const built = buildPaymentConditionFromMethods(nextIds);
  quote.payment = built.text;
  quote.installments = built.installments;
  if($('kgm-q-payment')) $('kgm-q-payment').value = quote.payment;
  renderPaymentPicker();
  save();
  totals();
}

const MODEL_STOP = new Set(['camera','cameras','cam','bullet','dome','speed','intelbras','cftv','hd','full','ip','analogica','multi','hdcvi','hdtvi','ahd','de','da','do','das','dos','para','com','sem','em','no','na','por','branca','branco','preta','preto','cinza','cor','un','und','pc','p','c','s','interno','externo','interna','externa','gravador','digital','video','fonte','chaveada','cabo','conector','switch','roteador','nobreak','central','alarme','sensor','fechadura','porteiro','videoporteiro','interfone','controlador','acesso','modulo','kit']);
function modelTokens(str){
  return norm(str).split(/[^a-z0-9]+/).filter((t) => t && !MODEL_STOP.has(t));
}
// Trava da ligação automática: diz por que o produto do B2B NÃO é o mesmo item da Tabela PE ('' = pode ligar).
// Na dúvida não liga: o item fica sem a foto do B2B até você responder em 💡 Confirmar fotos do B2B.
const LINK_COLORS = {branco:'br',branca:'br',br:'br',white:'br',preto:'pt',preta:'pt',pt:'pt',black:'pt',cinza:'cz',cz:'cz',azul:'az',az:'az',vermelho:'vm',vermelha:'vm',vm:'vm',amarelo:'am',amarela:'am',verde:'vd'};
const LINK_WHY = {tipo:'tipo diferente',cor:'cor diferente',versao:'versão diferente',memoria:'HD ou cartão diferente',remanufaturado:'um é remanufaturado, o outro não',preco:'preço longe do PSD',dono:'já é de outro código',repetido:'dois códigos no mesmo produto'};
let barred = new Map(); // código da Tabela PE → {id, why}: ligações que a trava cortou
const LINK_KINDS = [['bullet','dome'],['interno','externo'],['interna','externa'],['modulo','central']];
function linkClash(p, c){
  const pt = norm(p.resumo), ct = norm(c.n), pw = pt.split(/[^a-z0-9+]+/).filter(Boolean), cw = ct.split(/[^a-z0-9+]+/).filter(Boolean);
  const P = new Set(pw), C = new Set(cw);
  if(LINK_KINDS.some(([a,b]) => (P.has(a)&&!P.has(b)&&C.has(b)&&!C.has(a)) || (P.has(b)&&!P.has(a)&&C.has(a)&&!C.has(b)))) return 'tipo';
  const col = (w) => [...new Set(w.map(x=>LINK_COLORS[x]).filter(Boolean))].sort().join(), pc = col(pw), cc = col(cw);
  if(pc && cc && pc !== cc) return 'cor';
  const gen = (t) => (t.match(/\bg(?:eracao )?(\d)\b/)||[])[1] || '', pg = gen(pt), cg = gen(ct);
  if(pg && cg && pg !== cg) return 'versao';
  const mem = (t) => (t.match(/\b\d+ ?[tg]b\b/)||[''])[0].replace(' ','');
  if(mem(pt) !== mem(ct)) return 'memoria';
  if(P.has('rem') !== C.has('rem')) return 'remanufaturado';
  // o preço do B2B anda colado no PSD; longe disso é outro produto (peça, kit, outro modelo)
  const same = [...new Set(modelTokens(p.resumo))].sort().join(' ') === [...new Set(modelTokens(c.n))].sort().join(' ');
  if(!same && p.psd > 0 && c.p > 0 && (c.p/p.psd < .92 || c.p/p.psd > 1.08)) return 'preco';
  return '';
}
function buildAutoLinks(){
  findAutoLinks();
  // um produto do B2B é de um código só: quem já está ligado de verdade fica com ele
  const owner = new Map(); b2b.forEach((d,cod)=>{ if(d && d.i && d.p > 0) owner.set(String(d.i), cod); });
  Object.keys(myLinks).forEach(cod=>{ const id = myLinkId(cod,'link'); if(id) owner.set(String(id), cod); });
  const pes = new Map(peList.map(p=>[p.codigo,p])), byId = new Map();
  barred = new Map();
  autoLink.forEach((id, cod)=>{ const p = pes.get(cod), c = cat.get(id); if(!p || !c) return; const why = linkClash(p, c) || (owner.has(String(id)) ? 'dono' : ''); if(why){ barred.set(cod, {id:String(id), why}); return; } if(!byId.has(id)) byId.set(id, []); byId.get(id).push(p); });
  autoLink = new Map();
  byId.forEach((ps, id)=>{ const cw = new Set(modelTokens(cat.get(id).n)); const sc = ps.map(p=>{ const w = new Set(modelTokens(p.resumo)); let n = 0; w.forEach(t=>{ n += cw.has(t) ? 1 : -1; }); return n; });
    const best = Math.max(...sc); const win = sc.filter(x=>x===best).length === 1 ? sc.indexOf(best) : -1;
    ps.forEach((p, i)=>{ if(i === win) autoLink.set(p.codigo, id); else barred.set(p.codigo, {id:String(id), why:'repetido'}); }); });
}
function findAutoLinks(){
  autoLink = new Map();
  if(!peList.length || !cat.size) return;
  const byWord = new Map();
  const byExactModel = new Map();
  const catWords = new Map();
  const catModelWords = new Map();
  cat.forEach((c, id)=>{
    if(!c || !(c.p > 0)) return;
    const w = new Set(norm(c.n).split(/[^a-z0-9]+/).filter(Boolean));
    if(!w.size) return;
    catWords.set(id, w);
    w.forEach(tok=>{
      let arr = byWord.get(tok);
      if(!arr){ arr = []; byWord.set(tok, arr); }
      arr.push(id);
    });
    const mt = modelTokens(c.n);
    if(mt.length >= 2 && mt.some(t=>/\d/.test(t))){
      catModelWords.set(id, new Set(mt));
      const key = [...new Set(mt)].sort().join(' ');
      let arr = byExactModel.get(key);
      if(!arr){ arr = []; byExactModel.set(key, arr); }
      arr.push(id);
    }
  });
  for(const p of peList){
    const cur = b2b.get(p.codigo);
    if(cur && cur.p > 0) continue;
    if(myLinks[p.codigo]) continue; // você já respondeu em 💡 Sugestões de foto
    // 1) Código exato da Tabela PE no nome do produto B2B
    const byCodHits = byWord.get(norm(p.codigo));
    if(byCodHits && byCodHits.length === 1){ autoLink.set(p.codigo, byCodHits[0]); continue; }
    // 2) Modelo puro exato (ex.: "VHL 1220 B G2" == "CAMERA BULLET - VHL 1220 B G2")
    const mt = modelTokens(p.resumo);
    if(mt.length < 2 || !mt.some(t=>/\d/.test(t))) continue;
    const exactKey = [...new Set(mt)].sort().join(' ');
    const exactHits = byExactModel.get(exactKey);
    if(exactHits && exactHits.length === 1){ autoLink.set(p.codigo, exactHits[0]); continue; }
    // 3) Todos os tokens do modelo da PE contidos em 1 único produto B2B (ou vice-versa)
    let smallest = null;
    for(const t of mt){
      const arr = byWord.get(t);
      if(!arr){ smallest = null; break; }
      if(!smallest || arr.length < smallest.length) smallest = arr;
    }
    if(smallest){
      let matchedId = '';
      for(const id of smallest){
        const w = catWords.get(id);
        if(mt.every(t=>w.has(t))){
          if(matchedId){ matchedId = ''; break; }
          matchedId = id;
        }
      }
      if(matchedId){ autoLink.set(p.codigo, matchedId); continue; }
    }
    // 4) Fallback: modelo do B2B contido por inteiro no resumo+descricao da PE (ex.: PE tem "3,6mm" extra)
    const peFullSet = new Set(modelTokens(p.resumo + ' ' + p.descricao));
    let subMatch = '';
    for(const [id, mw] of catModelWords.entries()){
      if(mw.size < 2) continue;
      let allIn = true;
      for(const t of mw){ if(!peFullSet.has(t)){ allIn = false; break; } }
      if(allIn){
        if(subMatch){ subMatch = ''; break; }
        subMatch = id;
      }
    }
    if(subMatch) autoLink.set(p.codigo, subMatch);
  }
}
function catProducts(){ const linked=new Set(); b2b.forEach(d=>{ if(d&&d.i) linked.add(String(d.i)); }); autoLink.forEach(id=>linked.add(String(id))); Object.keys(myLinks).forEach(c=>{ const id=myLinkId(c,'link'); if(id) linked.add(id); });
  const out=[]; cat.forEach((c,id)=>{ if(linked.has(String(id))||!(c.p>0)) return; const cod='B2B-'+id;
    out.push({ codigo:cod, resumo:c.n, descricao:c.m||'', familia:c.d||'', pp:0, psd:0, pscf:0, qm:'', cat:true, marca:c.m||'', dept:c.d||'', novo:!!c.novo, _s:norm(c.n+' '+(c.m||'')+' '+(c.d||'')) }); });
  return out; }
function rebuildProducts(){ buildAutoLinks(); products=catProducts().concat(peList); byCod=new Map(products.map(p=>[p.codigo,p])); }
function paintTable(){ $('kgm-pe-status-text').innerHTML = `<b>📊 Tabela PE</b><small>${meta ? esc((meta.mes?meta.mes+' · ':'')+meta.n.toLocaleString('pt-BR')+' itens') : 'ainda não importada · planilha .xlsx da Intelbras'}</small>`; }
function setData(list,m){
  peList=list.map(p=>({...p,_s:norm(p.codigo+' '+p.resumo+' '+p.descricao+' '+p.familia)})); meta=m;
  rebuildProducts();
  paintTable();
  search(); renderQuote(); paintOld();
}
/* ---------- 🟠 sinal na ⚙️: tabela de mês anterior ou estoque com 2 dias ou mais ---------- */
const MESES=['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
// mês da tabela em nº (ano*12+mês). O nome do mês manda; a data serve para o ano (ou para o mês, se não houver nome)
function tableMonth(m){ const re=/(\d{1,2})\/(\d{1,2})\/(\d{4})/, d=re.exec(m.mes||'')||re.exec(m.quando||''); if(!d) return null;
  const dm=+d[2]-1, nm=MESES.findIndex(x=>norm(m.mes||'').includes(x)), mm=nm<0?dm:nm;
  const y=+d[3]+(mm-dm<-6?1:mm-dm>6?-1:0); return y*12+mm; }
function paintOld(){ if(window.COP_relatorios) window.COP_relatorios.paint(); const av=[], n=new Date(), tm=meta?tableMonth(meta):null;
  if(tm!==null&&tm<n.getFullYear()*12+n.getMonth()) av.push(`⚠️ A Tabela PE é de ${MESES[tm%12].replace('marco','março')}. Importe a deste mês.`);
  const e=window.COP_estoque?window.COP_estoque.oldest():''; if(e) av.push(`⚠️ ${e}. Importe um relatório novo.`);
  const el=$('m-velho'); el.hidden=!av.length; el.innerHTML=av.map(t=>`<div>${esc(t)}</div>`).join('');
  const b=document.querySelector('.kgm-wa-tab[data-tab="settings"]'); b.classList.toggle('m-sinal-warn',!!av.length); if(av.length) b.setAttribute('aria-label','Ajustes, com aviso'); else b.removeAttribute('aria-label'); }

/* ---------- busca (mesmo cartão da Tabela PE da extensão) ---------- */
function photoBtn(cod){ const f=getFoto(cod); return `<button type="button" class="m-photo${f?' has':''}" data-photo="${esc(cod)}" title="Escolher foto da galeria">${f?`<img src="${f}" alt="">`:'📷<br>Foto'}</button>`; }
/* 🔍 Ler pedido: item do cliente sendo lançado pela Busca */
let lp=null; // {id,qty,desc,pos,total}
function renderLpBanner(){ const b=$('m-lp-banner'); if(!b)return; const ro=$('m-lp-reopen'); if(ro) ro.style.display=lp?'none':''; if(!lp){ b.hidden=true; b.innerHTML=''; return; }
  b.hidden=false; b.innerHTML=`<div class="m-lp-ban-top"><span>🧾 Item do cliente <b>${lp.pos} de ${lp.total}</b></span><button type="button" class="kgm-link" data-lpb="x" title="Sair do lançamento">✕</button></div>
    <div class="m-lp-ban-desc"><b>${lp.qty}×</b> “${esc(lp.desc)}”</div>
    <div class="m-lp-ban-hint">Toque em <b>➕</b> no produto certo: entra no Orç. com <b>${lp.qty} un.</b> e vai para o próximo item.</div>
    <div class="m-lp-ban-acts"><button type="button" data-lpb="list">📋 Lista do pedido</button><button type="button" data-lpb="skip">Pular ▶</button><button type="button" data-lpb="manual">✏️ Sem preço</button></div>`; }
function startLp(row){ lp=row; openTab('b2bsearch'); $('kgm-b2b-query').value=row.desc; renderLpBanner(); search(); }
function endLp(){ lp=null; renderLpBanner(); search(); }
function search(){
  const q=norm($('kgm-b2b-query').value).trim(); const el=$('m-results');
  if(!products.length){ el.innerHTML=`<div class="kgm-empty">Falta a Tabela PE. Escolha a planilha .xlsx (fica também em <strong>⚙️ Ajustes</strong>).<br><button type="button" class="kgm-btn-primary m-importar" data-importar>📂 Importar Tabela Intelbras PE</button><br><button type="button" class="kgm-link m-dd-ir" data-dados-ir>📲 Já usava o app em outro ícone? Trazer meus dados</button></div>`; return; }
  if(!q){ const v0=!lp&&window.COP_varios?window.COP_varios.render('',[]):null; el.innerHTML=v0&&v0.full?v0.html:(v0?v0.html:''); return; }
  const terms=q.split(/\s+/);
  // primeiro os itens da Tabela PE (com foto antes); depois os que só existem no B2B
  const peFoto=[], peSem=[], soFoto=[], soSem=[];
  for(const p of products){
    if(!terms.every(t=>p._s.includes(t))) continue;
    const f=!!getFoto(p.codigo); (p.cat ? (f?soFoto:soSem) : (f?peFoto:peSem)).push(p);
  }
  const allHits = peFoto.concat(peSem, soFoto, soSem); let hits = allHits.slice(0, 30);
  // ☑️ vários de uma vez (varios.js): barra em cima dos resultados ou a lista de marcar
  const vr = !lp && window.COP_varios ? window.COP_varios.render($('kgm-b2b-query').value.trim(), allHits) : null;
  if(vr && vr.full){ el.innerHTML=vr.html; return; }
  // item do pedido: além da busca exata, mostra os produtos parecidos (mesma regra do Ler pedido)
  if(lp && window.COP_lerPedido){ const ranked=[]; const seen=new Set(); window.COP_lerPedido.findCandidates($('kgm-b2b-query').value,15).forEach(c=>{ const p=byCod.get(c.codigo); if(p&&!seen.has(p.codigo)){ ranked.push(p); seen.add(p.codigo); } }); hits.forEach(h=>{ if(!seen.has(h.codigo)&&ranked.length<30){ ranked.push(h); seen.add(h.codigo); } }); hits=ranked; }
  if(!hits.length){ el.innerHTML=(vr?vr.html:'')+`<div class="kgm-empty">Nada encontrado para "${esc($('kgm-b2b-query').value)}".</div>`; return; }
  el.innerHTML=(vr?vr.html:'')+hits.map(a=>{ const inQ=items.filter(i=>i.codigo===a.codigo).reduce((s,i)=>s+i.qty,0);
    if(a.cat){ const d=b2bOf(a.codigo); const age=b2bAgeDays(d); const old=age>B2B_OLD_DAYS;
      return `<div class="kgm-pe-strip m-cat-strip">
      <div class="kgm-pe-head"><strong>🛒 Só no B2B${a.dept?` · ${esc(a.dept)}`:''}</strong>${a.novo?'<span class="m-cat-new">🆕 novo</span>':''}${inQ?`<span class="kgm-pe-ref">🧾 ${inQ} no Orç.</span>`:''}</div>
      <div class="m-pe-row">${photoBtn(a.codigo)}<div class="m-pe-name">${esc(a.resumo)}${a.marca?`<div class="kgm-hint-xs">${esc(a.marca)} · não está na Tabela PE</div>`:''}</div></div>
      <div class="m-b2b-line${old?' is-old':''}">🛒 B2B <strong>${brl(d?d.p:0)}</strong> · <span class="m-b2b-date">${old?'⚠️ ':''}de ${esc(b2bWhen(d))}${old?` (há ${age} dias)`:''}</span></div>
      ${estLine(a.codigo)}
      ${addBtn(a.codigo)}
      <button type="button" class="kgm-pe-mini-btn m-send-one" data-sendone="${esc(a.codigo)}">📤 Enviar foto + preço</button>
      ${lp?'':`<div class="kt-host kt-busca" data-kt-cod="${esc(a.codigo.replace(/^B2B-/,'b'))}" data-kt-nome="${esc(a.resumo)}"></div>`}
      </div>`; }
    const rule=priceRuleOf(a);
    const rulePill = rule.canPPPlus ? '<span class="m-rule-pill m-rule-pp">⚡ Regra PP · PP+0,01</span>'
      : rule.canPP ? `<span class="m-rule-pill m-rule-free">✅ ${rule.ref==='PMP'?'PMP':'S/ Controle'} · pode PP</span>`
      : rule.hasRule ? `<span class="m-rule-pill m-rule-psd">🔒 Regra ${esc(rule.ref)}</span>` : '';
    const ruleHint = rule.canPPPlus ? `Piso liberado: PP+0,01 (${brl(rule.ppPlus)})`
      : rule.canPP ? `Liberado trabalhar com PP (${brl(a.pp)})`
      : rule.hasRule ? `Somente PSD ou PSCF pela regra`
      : `Reimporte a Tabela PE (.xlsx) p/ ver regra PP+0,01`;
    return `<div class="kgm-pe-strip">
      <div class="kgm-pe-head"><strong>📊 Tabela Intelbras PE · ${esc(a.codigo)}</strong>${rulePill}${inQ?`<span class="kgm-pe-ref">🧾 ${inQ} no Orç.</span>`:''}</div>
      <div class="m-pe-row">${photoBtn(a.codigo)}<div class="m-pe-name">${esc(a.resumo)}<div class="kgm-hint-xs">${esc(ruleHint)}</div></div></div>
      <div class="kgm-pe-price-grid">
        <div class="kgm-pe-cell${rule.canPPPlus||rule.canPP?' m-cell-pp-ok':(rule.hasRule?' m-cell-locked':'')}"><span>${rule.canPPPlus?'⚡ PP+0,01':'PP'}</span><strong class="is-pp">${rule.canPPPlus?brl(rule.ppPlus):(a.pp>0?brl(a.pp):'—')}</strong></div>
        <div class="kgm-pe-cell"><span>PSD</span><strong class="is-psd">${a.psd>0?brl(a.psd):'—'}</strong></div>
        <div class="kgm-pe-cell"><span>PSCF</span><strong class="is-pscf">${a.pscf>0?brl(a.pscf):'—'}</strong></div>
      </div>
      ${estLine(a.codigo)}
      ${addBtn(a.codigo)}
      <button type="button" class="kgm-pe-mini-btn m-send-one" data-sendone="${esc(a.codigo)}">📤 Enviar foto + preço</button>
      ${lp?'':`<div class="kt-host kt-busca" data-kt-cod="${esc(a.codigo.replace(/^B2B-/,'b'))}" data-kt-nome="${esc(a.resumo)}"></div>`}
      </div>`; }).join('')+(vr&&allHits.length>hits.length?`<div class="kgm-empty">Mostrando ${hits.length} de ${allHits.length}. Escreva mais do nome, ou use ☑️ Selecionar vários para ver todos.</div>`:'');
}

/* ---------- orçamento (mesmo cartão de item da aba 🧾 Orç.) ---------- */
function save(){ ls.set('copc_items',items); ls.set('copc_quote',quote); }
// item da Tabela PE lançado antes com o preço do B2B: o valor não muda sozinho, só avisa
function oldB2b(it){ return it.tier==='b2b' && !(it.manualPrice>0) && !!it.codigo && !String(it.codigo).startsWith('B2B-'); }
function unitOf(it){ if(it.manualPrice>0) return it.manualPrice; if(it.tier==='b2b'){ if(oldB2b(it)) return it.lastPrice>0?it.lastPrice:((b2bLinkOf(it.codigo)||{}).p||0); const d=b2bOf(it.codigo); return d?d.p:(it.lastPrice||0); } const p=byCod.get(it.codigo); if(!p) return it.lastPrice||0; if(it.tier==='ppplus') return ppPlusOf(p)||(it.lastPrice||0); return p[it.tier]||0; }
/* % de desconto ou acréscimo só neste produto (igual ao botão % do Orç. da extensão) */
let adjOpen=null; // id do item com a barra do % aberta
const ADJ_PILLS=[-20,-10,-5,0,10,20,30];
function adjOf(it){ return D.clampItemAdjPct(it.adjPct||0); }
function finalOf(it){ const b=unitOf(it); return b>0 ? D.calcAdjustedUnitPrice(b, adjOf(it), 0) : 0; }
function pctLabel(a){ return a>0?`+${String(a).replace('.',',')}%`:a<0?`${String(a).replace('.',',')}%`:'%'; }
function adjStatus(a){ return a>0?`Acréscimo de +${String(a).replace('.',',')}%`:a<0?`Desconto de ${String(Math.abs(a)).replace('.',',')}%`:'Sem ajuste (0%)'; }
function subOf(i){ const it=items[i], el=$('m-s'+i); if(!it||!el) return; const f=finalOf(it); el.textContent=f>0?brl(f*it.qty):'—'; }
function adjColor(a){ return a>0?'#38bdf8':a<0?'#34d399':'#94a3b8'; }
function pricedItems(){ return items.map(it=>({ name:it.name, sku:it.codigo, qty:it.qty, price:finalOf(it) })); }
function msgArgs(){ return { items:pricedItems(), clientCompany:clean(quote.company), requesterName:clean(quote.requester), discountPct:Number(quote.discount)||0, shipping:D.parsePriceBRL(quote.shipping)||0, installments:Number(quote.installments)||1, paymentNote:quote.payment, validityNote:settings.defaultValidity, settings }; }
// botões PP+0,01 / PSD / PSCF do orçamento inteiro
function renderTierSeg(){ const seg=$('m-tier-seg'); const cod=items.filter(i=>i.codigo); const can=cod.filter(i=>{ const p=byCod.get(i.codigo); return p&&!p.cat&&priceRuleOf(p).canPPPlus; });
  const on={ ppplus: can.length>0&&can.every(i=>i.tier==='ppplus'), pscf: items.length>0&&items.every(i=>i.tier==='pscf'), psd: items.length>0&&items.every(i=>i.tier==='psd') };
  seg.innerHTML=[['ppplus','PP+0,01',can.length?`${can.length} de ${items.length}`:'nenhum tem'],['psd','PSD','revenda'],['pscf','PSCF','consumidor']].map(([t,n,h])=>`<button type="button" data-qt="${t}" class="t-${t}${on[t]?' on':''}" ${t==='ppplus'&&!can.length?'disabled':''}>${n}<small>${h}</small></button>`).join(''); }
let tierOpen=null; // id do item com a escolha de preço aberta
function tierChips(it,idx){ const t=tierPrices(it.codigo); if(!t) return ''; return `<div class="m-qc-tiers">${Object.entries(t.prices).map(([k,v])=>`<button type="button" class="t-${k}${it.tier===k&&!(it.manualPrice>0)?' on':''}" data-settier="${idx}" data-t="${k}">${tierName(k)}<b>${brl(v)}</b></button>`).join('')}</div>`; }
function renderQuote(){
  const el=$('kgm-quote-list');
  $('kgm-tab-quote-count').textContent=items.length;
  if(!items.length){ el.innerHTML=`<div class="kgm-empty">Nenhum item ainda.<br/>Busque na aba <strong>🔍 Busca</strong> e toque em <strong>➕ Orç. PSD</strong> ou <strong>➕ Orç. PSCF</strong>.</div>`; }
  else el.innerHTML=items.map((it,idx)=>{ const u=unitOf(it); it.lastPrice=u; const a=adjOf(it); const fin=finalOf(it); const open=adjOpen===it.id; const sign=it.adjSign||(a<0?-1:1);
    const sub=fin>0?fin*it.qty:0; const tierTxt=it.manualPrice>0?'✏️ manual':!it.codigo?'⚠️ digite o preço':(it.tier==='ppplus'?'⚡ PP+0,01':it.tier.toUpperCase());
    return `<div class="kgm-quote-item m-qc${open?' is-adj':''}${it.manualPrice>0||!it.codigo?'':' t-'+it.tier}">
      <div class="m-qc-top">${it.codigo?photoBtn(it.codigo):''}
        <div class="m-qc-info"><div class="kgm-qi-name">${esc(it.name)}</div>
          <div class="m-qc-meta"><span class="kgm-tag">${it.codigo?esc(it.codigo):'✏️ sem código'}</span>${it.codigo&&byCod.get(it.codigo)?`<button type="button" class="m-tier ${it.manualPrice>0?'':it.tier}" data-tieropen="${idx}" title="Trocar o preço deste produto">${tierTxt} ▾</button>`:`<span class="m-tier">${tierTxt}</span>`}</div></div>
        <button type="button" class="kgm-mini-icon kgm-qi-del" data-del="${idx}" title="Remover">✕</button></div>
      ${tierOpen===it.id?tierChips(it,idx):''}
      <div class="m-qc-bar">
        <div class="m-qc-cell"><span class="m-qc-lbl">${measOf(it.codigo)==='m'?'Metros':'Qtd.'}</span><div class="kgm-qty-box"><button type="button" class="kgm-qty-btn kgm-qty-minus" data-dec="${idx}">−</button><input class="kgm-qty-val kgm-qty-input" id="m-q${idx}" data-q="${idx}" type="text" inputmode="numeric" value="${it.qty}" aria-label="Quantidade"><button type="button" class="kgm-qty-btn kgm-qty-plus" data-inc="${idx}">+</button></div></div>
        <div class="m-qc-cell m-qc-pricecell"><span class="m-qc-lbl">Unitário${a&&u>0?` <s>${brl(u)}</s>`:''}</span><div class="m-qc-price"><button type="button" class="kgm-qi-pct-btn${a>0?' has-plus':a<0?' has-minus':''}${open?' is-open':''}" data-adj="${idx}" title="Desconto ou acréscimo (%) apenas neste produto">${pctLabel(a)}</button><input class="kgm-price-inline${(it.tier==='pscf'&&!(it.manualPrice>0))||a>0?' kgm-price-pscf':''}" id="m-u${idx}" data-u="${idx}" type="text" inputmode="decimal" value="${fin>0?fin.toFixed(2).replace('.',','):''}" placeholder="0,00" title="Preço unitário (R$)"></div></div>
      </div>
      ${oldB2b(it)?`<div class="m-qc-old"><span>⚠️ Preço antigo do B2B: ${brl(u)}.${(byCod.get(it.codigo)||{}).psd>0?` PSD da Tabela: <b>${brl(byCod.get(it.codigo).psd)}</b>`:' Este item está sem PSD na Tabela.'}</span>${(byCod.get(it.codigo)||{}).psd>0?`<button type="button" data-oldpsd="${idx}">Usar PSD</button>`:''}</div>`:''}
      <div id="m-w${idx}" class="m-qw" role="status" hidden></div>
      <div class="m-qc-sub"><span>Subtotal</span><strong id="m-s${idx}">${sub>0?brl(sub):'—'}</strong></div>
      ${open?`<div class="kgm-qi-adj-bar">
        <div class="kgm-qi-adj-top"><span>Base: <strong>${brl(u)}</strong></span><button type="button" class="kgm-qi-orig-btn" data-adjorig="${idx}" title="Volta para o preço da tabela, sem % e sem preço digitado">↺ Preço inicial</button></div>
        <div class="kgm-qi-adj-substatus"><span class="kgm-qi-adj-status" style="color:${adjColor(a)};">${adjStatus(a)}</span></div>
        <div class="kgm-qi-adj-pills">${ADJ_PILLS.map(v=>`<button type="button" class="kgm-qi-adj-pill${a===v?' active':''}" data-adjpill="${idx}" data-pct="${v}">${v>0?`+${v}%`:`${v}%`}</button>`).join('')}</div>
        <div class="kgm-qi-adj-custom">
          <div class="kgm-qi-adj-mode"><button type="button" class="kgm-qi-adj-sign${sign<0?' active-minus':''}" data-adjsign="${idx}" data-sign="-1">- Desc.</button><button type="button" class="kgm-qi-adj-sign${sign>0?' active-plus':''}" data-adjsign="${idx}" data-sign="1">+ Acrésc.</button></div>
          <input class="kgm-qi-adj-inp" data-adjinp="${idx}" type="number" inputmode="decimal" min="0" max="300" step="0.5" value="${Math.abs(a)}" aria-label="Percentual do item">
          <span class="kgm-hint-xs">%</span>
          <button type="button" class="kgm-qi-adj-close" data-adjclose="1">Fechar</button>
        </div>
      </div>`:''}
      </div>`; }).join('');
renderTierSeg();
  totals(); save();
}
// 📦 aviso de estoque nos itens, no resumo e ao lado do Enviar (só na tela: não entra na mensagem). Atualiza sem redesenhar, para não perder o que está sendo digitado
function paintStock(){ paintOld(); const c=window.COP_estoque?window.COP_estoque.quoteCheck(items):null;
  items.forEach((_,i)=>{ const el=$('m-w'+i); if(!el) return; const x=c&&c.lines[i]; el.hidden=!x; el.className='m-qw'+(x?' is-'+x.st:''); el.textContent=x?`${{falta:'❌ ',junta:'⚠️ ',duvida:'📦 ',corte:''}[x.st]}${x.msg}`:''; });
  const box=$('m-q-stock'), dk=$('m-dock-w'); const pl=(n,a,b)=>`${n} ${n===1?a:b}`;
  const p=c?[c.falta&&pl(c.falta,'produto com falta','produtos com falta'),c.junta&&pl(c.junta,'só juntando as filiais','só juntando as filiais'),c.duvida&&pl(c.duvida,'para conferir','para conferir'),c.corte&&pl(c.corte,'fora da regra de corte','fora da regra de corte')].filter(Boolean):[];
  box.hidden=!c; if(c){ box.className='m-q-stock '+(c.falta?'is-falta':c.junta||c.old||c.corte?'is-junta':p.length?'is-duvida':'is-ok');
    box.innerHTML=`<b>📦 ${p.length?esc(p.join(' · ')):'Tem estoque para tudo'}</b><small>${c.old?`⚠️ Relatório de ${esc(c.when)}. Confira no sistema antes de fechar.`:`Relatório de ${esc(c.when)}.`} O cliente não vê este aviso.</small>`; }
  dk.hidden=!(c&&(c.falta||c.junta)); if(!dk.hidden){ dk.className='m-dock-w'+(c.falta?' is-falta':''); dk.textContent=c.falta?`❌ Falta estoque em ${c.falta}`:`⚠️ ${c.junta} só juntando filiais`; } }
function totals(){ paintStock(); const a=msgArgs(); const sub=a.items.reduce((s,i)=>s+i.price*i.qty,0); const t=Math.max(0,sub-sub*(a.discountPct/100)+a.shipping); $('kgm-q-total').textContent=brl(t); if($('m-dock-total')){ $('m-dock-total').textContent=brl(t); const n=items.reduce((x,i)=>x+(Number(i.qty)||0),0); $('m-dock-n').textContent=items.length+(items.length===1?' produto':' produtos')+(items.some(i=>measOf(i.codigo)==='m')?'':' · '+n+' un.'); } $('kgm-q-total').classList.toggle('kgm-total-pscf', items.some(i=>i.tier==='pscf')); const instEl=$('kgm-q-inst-preview'); if(instEl){ const n=Math.max(1,Number(quote.installments)||1); instEl.textContent = (t>0 && n>1) ? `Parcelado: ${n}x de ${brl(t/n)}` : ''; } }
// ✂️ cabo por metro: − e + andam no múltiplo do corte (1 nos outros produtos)
function cutOf(cod){ return window.COP_estoque&&cod?window.COP_estoque.cut(cod):null; }
function measOf(cod){ const c=cutOf(cod); return c&&c.unit==='m'?'m':'un'; }
function stepOf(cod){ return measOf(cod)==='m'?(cutOf(cod).step||1):1; }
function stepQty(q,d,s){ return Math.max(1,d>0?Math.floor(q/s)+1:Math.ceil(q/s)-1)*s; }
function addBtn(cod){ return `<button type="button" class="m-add-sheet" data-addsheet="${esc(cod)}">➕ ${lp?`Lançar ${lp.qty} no orçamento`:'Adicionar ao orçamento'}</button>`; }
function addItem(cod,tier){ const p=byCod.get(cod); if(!p)return;
  if(tier==='b2b'){ const d=b2bOf(cod); if(!d){ showToast('⚠️ Sem preço do B2B para este produto.',true); return; }
    const ex=items.find(i=>i.codigo===cod&&i.tier==='b2b'&&!(i.manualPrice>0)); if(ex) ex.qty+=stepOf(cod); else items.push({id:'m'+Date.now(),codigo:cod,name:p.resumo,qty:stepOf(cod),tier:'b2b',manualPrice:0});
    renderQuote(); search(); showToast(`✅ ${ex?`+${stepOf(cod)} · `:''}${p.resumo} (B2B ${brl(d.p)})`); return; }
  if(tier==='ppplus'||tier==='pp'){
    const rule=priceRuleOf(p);
    const val=tier==='ppplus' ? (rule.canPPPlus ? rule.ppPlus : 0) : (rule.canPP ? p.pp : 0);
    if(!(val>0)){ showToast('⚠️ Este produto não permite '+(tier==='ppplus'?'PP+0,01':'PP')+' pela regra da Tabela PE.',true); return; }
    const ex=items.find(i=>i.codigo===cod&&i.tier===tier&&!(i.manualPrice>0)); if(ex) ex.qty+=stepOf(cod); else items.push({id:'m'+Date.now(),codigo:cod,name:p.resumo,qty:stepOf(cod),tier,manualPrice:0});
    renderQuote(); search(); showToast(`✅ ${ex?`+${stepOf(cod)} · `:''}${p.resumo} (${tier==='ppplus'?'PP+0,01':'PP'} ${brl(val)})`); return;
  }
  if(!(p[tier]>0)){ showToast('⚠️ Este produto está sem '+tier.toUpperCase()+' na Tabela PE.',true); return; }
  const ex=items.find(i=>i.codigo===cod&&i.tier===tier&&!(i.manualPrice>0)); if(ex) ex.qty+=stepOf(cod); else items.push({id:'m'+Date.now(),codigo:cod,name:p.resumo,qty:stepOf(cod),tier,manualPrice:0});
  renderQuote(); search(); showToast(`✅ ${ex?`+${stepOf(cod)} · `:''}${p.resumo} (${tier.toUpperCase()} ${brl(p[tier])})`); }

/* ---------- fotos ---------- */
let photoCod=null;
function resizeImage(file){ return new Promise((res,rej)=>{ const img=new Image(); const url=URL.createObjectURL(file); img.onload=()=>{ const s=Math.min(1,1000/Math.max(img.width,img.height)); const cv=document.createElement('canvas'); cv.width=Math.round(img.width*s); cv.height=Math.round(img.height*s); const g=cv.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,cv.width,cv.height); g.drawImage(img,0,0,cv.width,cv.height); URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg',.85)); }; img.onerror=()=>rej(new Error('img')); img.src=url; }); }
$('m-file-photo').addEventListener('change', async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f||!photoCod)return; try{ const d=await resizeImage(f); fotos.set(photoCod,d); await idbPut('fotos',photoCod,d); manualPhotos.add(photoCod); ls.set('copc_manual_photos',[...manualPhotos]); renderPhotoBar(); renderQuote(); search(); showToast('📷 Foto salva para o código '+photoCod); }catch(err){ showToast('❌ Não consegui abrir essa imagem',true); } });

/* ---------- arquivo de fotos do Dashboard (📱 Fotos p/ celular) ---------- */
let manualPhotos = new Set(ls.get('copc_manual_photos', []));
function renderPhotoBar(){ const n=fotos.size; let t = n ? `${n.toLocaleString('pt-BR')} foto${n===1?'':'s'}` : 'nenhuma foto ainda';
  if(cat.size) t+=` · 🛒 ${cat.size.toLocaleString('pt-BR')} no catálogo`;
  if(b2b.size||autoLink.size) t+=` · 🔗 ${(b2b.size+autoLink.size).toLocaleString('pt-BR')} ligados ao B2B`;
  if(cloud&&cloud.dev&&cloud.at) t+=` · ☁️ ${cloudWhen(cloud.at)}`;
  if(typeof cloudErr!=='undefined'&&cloudErr&&cloud&&cloud.dev) t='⚠️ Nuvem com erro (veja ⚙️ Ajustes) · '+t;
  $('m-photo-text').innerHTML = `<b>📷 Fotos e preços do B2B</b><small>${esc(t)}</small>`; }
async function importPhotosFile(file){
  try{
    const data=JSON.parse(await file.text());
    if(!data||data.tipo!=='cop-fotos'||!data.fotos||typeof data.fotos!=='object') throw new Error('Este não é o arquivo de fotos do Vendaliado (COP-fotos).');
    let n=0, kept=0, np=0;
    if(data.dados&&typeof data.dados==='object'){
      const nb=new Map(b2b);
      for(const [code,d] of Object.entries(data.dados)){ if(d&&Number(d.p)>0){ const old=nb.get(code); if(!old||String(old.at||'')<=String(d.at||'')) nb.set(code,{p:Number(d.p),at:String(d.at||data.geradoEm||''),i:String(d.i||'')}); np++; } }
      b2b=nb; b2bAt=String(data.geradoEm||''); await idbPut('kv','b2b',Object.fromEntries(b2b)); await idbPut('kv','b2bAt',b2bAt);
    }
    let nc=0;
    if(data.catalogo&&typeof data.catalogo==='object'){
      const nc0=new Map(); for(const [id,c] of Object.entries(data.catalogo)){ if(c&&Number(c.p)>0){ nc0.set(String(id),{n:String(c.n||''),p:Number(c.p),m:String(c.m||''),d:String(c.d||''),at:String(c.at||data.geradoEm||''),novo:!!c.novo}); nc++; } }
      cat=nc0; await idbPut('kv','cat',Object.fromEntries(cat));
    }
    if(data.fotosB2B&&typeof data.fotosB2B==='object'){ for(const [id,d] of Object.entries(data.fotosB2B)){ if(typeof d==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(d)){ fotos.set('B2B-'+id,d); await idbPut('fotos','B2B-'+id,d); n++; } } }
    if(data.fotosRef&&typeof data.fotosRef==='object'){ for(const [code,id] of Object.entries(data.fotosRef)){ if(!(manualPhotos.has(code)&&fotos.get(code))) fotoRef.set(code,String(id)); } await idbPut('kv','fotoRef',Object.fromEntries(fotoRef)); }
    rebuildProducts();
    for(const [code,d] of Object.entries(data.fotos)){
      if(typeof d!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(d)) continue;
      if(manualPhotos.has(code)&&getFoto(code)){ kept++; continue; }
      fotos.set(code,d); await idbPut('fotos',code,d); n++;
    }
    renderPhotoBar(); renderQuote(); search();
    showToast(data.soDados ? `🔗 ${np.toLocaleString('pt-BR')} itens ligados ao B2B${nc?` · 🛒 ${nc.toLocaleString('pt-BR')} no catálogo`:''}` : `📷 ${n.toLocaleString('pt-BR')} fotos${np?` · ${np.toLocaleString('pt-BR')} itens ligados ao B2B`:''}${nc?` · 🛒 ${nc.toLocaleString('pt-BR')} produtos do catálogo`:''} importados${kept?` · ${kept} suas da galeria mantidas`:''}`);
  }catch(err){ showToast('❌ '+(err.message||'Não consegui ler o arquivo de fotos.'),true); }
}

/* ---------- ☁️ nuvem: preços e fotos que o computador manda sozinho (todo dia às 10h) ---------- */
const CLOUD_URL='https://mobhuejrezwjbpkrxktc.supabase.co';
const CLOUD_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1vYmh1ZWpyZXp3amJwa3J4a3RjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1Njc0ODIsImV4cCI6MjExMzE0MzQ4Mn0.H7UWKTcpiYQs2EDbht_YGIMn_h_omBMVApPWIbc8KFM'; // chave pública do projeto: só chama as funções do COP
let cloudBusy=false;
async function cloudRpc(name, body, ms){ const ctrl=new AbortController(); const tm=setTimeout(()=>ctrl.abort(),ms||30000); try{ let r; try{ r=await fetch(`${CLOUD_URL}/rest/v1/rpc/${name}`,{method:'POST',signal:ctrl.signal,headers:{'Content-Type':'application/json',apikey:CLOUD_KEY,Authorization:'Bearer '+CLOUD_KEY},body:JSON.stringify(body)}); }catch(e){ throw new Error(ctrl.signal.aborted?'a internet está lenta (passou de '+Math.round((ms||30000)/1000)+' s)':'sem internet ou a nuvem não respondeu'); } let t; try{ t=await r.text(); }catch(e){ throw new Error(ctrl.signal.aborted?'a internet está lenta (o download não terminou a tempo)':'o download foi cortado no meio'); } if(!r.ok) throw new Error('a nuvem respondeu erro '+r.status); try{ return t?JSON.parse(t):null; }catch(e){ throw new Error('a resposta da nuvem veio incompleta'); } } finally{ clearTimeout(tm); } }
function cloudWhen(iso){ const t=Date.parse(iso||''); if(!Number.isFinite(t)) return ''; const d=new Date(t), n=new Date(); const hm=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}); const day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(); const diff=Math.round((day(n)-day(d))/86400000); return diff===0?`hoje às ${hm}`:diff===1?`ontem às ${hm}`:`${d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})} às ${hm}`; }
function renderCloud(msg){ const on=!!(cloud&&cloud.dev); const o=$('m-cloud-on'), f=$('m-cloud-off'); if(!o||!f) return; o.hidden=!on; f.hidden=on;
  if(on) $('m-cloud-info').textContent = msg || (cloud.at ? `☁️ Preços de ${cloudWhen(cloud.at)}${cloud.checkedAt?` · conferido ${cloudWhen(cloud.checkedAt)}`:''}` : '☁️ Esperando o computador mandar os preços');
  const st=$('m-cloud-stat'); if(st&&on){ const linked=new Set(); b2b.forEach(d=>{ if(d&&d.i) linked.add(d.i); }); autoLink.forEach(v=>linked.add(v));
    st.innerHTML=`<span>🛒 <b>${cat.size.toLocaleString('pt-BR')}</b> produtos do B2B</span><span>🔗 <b>${b2b.size.toLocaleString('pt-BR')}</b> ligados à Tabela PE</span><span>📷 <b>${fotos.size.toLocaleString('pt-BR')}</b> fotos</span>`; }
  const er=$('m-cloud-err'); if(er){ er.hidden=!(on&&cloudErr); if(on&&cloudErr) er.textContent=`⚠️ ${cloudErr.msg} (${cloudWhen(cloudErr.at)})`; }
  const act=document.querySelector('#m-photo-bar .m-pe-status-act'); if(act) act.textContent = on ? '☁️ Atualizar' : 'Importar fotos';
  renderPhotoBar(); }
async function applyCloudData(data, at){
  const nb=new Map();
  for(const [code,d] of Object.entries(data.dados||{})){ if(d&&Number(d.p)>0) nb.set(code,{p:Number(d.p),at:String(d.at||at),i:String(d.i||'')}); }
  b2b=nb; b2bAt=String(at||''); const ok1=await idbPut('kv','b2b',Object.fromEntries(b2b)); await idbPut('kv','b2bAt',b2bAt);
  const nc=new Map(); for(const [id,c] of Object.entries(data.catalogo||{})){ if(c&&Number(c.p)>0) nc.set(String(id),{n:String(c.n||''),p:Number(c.p),m:String(c.m||''),d:String(c.d||''),at:String(c.at||at),novo:!!c.novo}); }
  cat=nc; const ok2=await idbPut('kv','cat',Object.fromEntries(cat));
  const man=new Set(data.manuais||[]); const fr=new Map();
  b2b.forEach((d,code)=>{ if(d.i && !man.has(code) && !(manualPhotos.has(code)&&fotos.get(code))) fr.set(code,d.i); });
  fotoRef=fr; const ok3=await idbPut('kv','fotoRef',Object.fromEntries(fotoRef));
  rebuildProducts();
  if(!(ok1&&ok2&&ok3)) throw new Error('o iPhone não deixou gravar os preços (pouco espaço livre?)');
}
// force = tocou em Atualizar; sem force, confere no máximo a cada 10 minutos
function setCloudErr(msg){ cloudErr=msg?{msg,at:new Date().toISOString()}:null; ls.set('copc_cloud_err',cloudErr); renderCloud(); }
var cloudErr=ls.get('copc_cloud_err',null);
// force = tocou em Atualizar; sem force, confere no máximo a cada 10 minutos; full = baixa tudo de novo
async function cloudPull(force, full){
  if(!cloud||!cloud.dev||cloudBusy) return;
  if(!force && !cloudErr && Date.now()-(Date.parse(cloud.checkedAt||'')||0) < 10*60000) return;
  cloudBusy=true; let step='preços';
  linksSync(); if(window.COP_estoque) window.COP_estoque.sync();
  try{
    if(force) renderCloud('☁️ Conferindo…');
    if(full){ cloud.at=null; cloud.fotosAt=null; cloud.fotosAfter=''; ls.set('copc_cloud',cloud); }
    // se o celular não tem o catálogo/preços guardados, pede tudo (não confia só na data)
    const since = (cat.size && b2b.size) ? (cloud.at||null) : null;
    const r=await cloudRpc('cop_get',{p_dev:cloud.dev,p_since:since},45000);
    if(!r||!r.ok){ cloud=null; ls.set('copc_cloud',null); renderCloud(); showToast('🔌 O computador desconectou este celular. Conecte de novo em ⚙️.',true); return; }
    let changed=false;
    if(!r.same && r.data){ await applyCloudData(r.data, r.updated_at); cloud.at=r.updated_at; ls.set('copc_cloud',cloud); changed=true; renderQuote(); search(); }
    else if(!r.same && !r.data) throw new Error('o computador ainda não mandou os preços');
    // fotos novas, em pacotes pequenos (aguenta 4G lento); cada pacote guardado já conta
    step='fotos'; let nf=0, bad=0;
    for(let guard=0; guard<400; guard++){
      const list=await cloudRpc('cop_fotos_get',{p_dev:cloud.dev,p_since:cloud.fotosAt||null,p_after:cloud.fotosAfter||'',p_limit:40},45000);
      if(!Array.isArray(list)||!list.length) break;
      for(const it of list){ if(typeof it.d!=='string'||!/^data:image\//.test(it.d)) continue; const key=String(it.k).startsWith('c:')?String(it.k).slice(2):'B2B-'+it.k; if(key===String(it.k).slice(2)&&manualPhotos.has(key)&&fotos.get(key)) continue; fotos.set(key,it.d); if(await idbPut('fotos',key,it.d)) nf++; else bad++; }
      if(bad) throw new Error('o iPhone não deixou gravar as fotos (pouco espaço livre?)');
      const last=list[list.length-1]; cloud.fotosAt=last.at; cloud.fotosAfter=last.k; ls.set('copc_cloud',cloud);
      renderCloud(`☁️ Recebendo fotos… ${nf.toLocaleString('pt-BR')}`);
      if(list.length<40) break;
    }
    cloud.checkedAt=new Date().toISOString(); ls.set('copc_cloud',cloud); setCloudErr(null);
    if(changed||nf){ renderQuote(); search(); if(force||nf||full) showToast(`☁️ Atualizado: preços de ${cloudWhen(cloud.at)}${nf?` · 📷 ${nf.toLocaleString('pt-BR')} fotos novas`:''}`); }
    else if(force) showToast('☁️ Já está com os preços mais novos ('+cloudWhen(cloud.at)+')');
  }catch(e){ const msg=`Não consegui baixar ${step==='fotos'?'as fotos':'os preços'}: ${e.message||e}.`+(step==='fotos'?' Os preços já chegaram; as fotos continuam de onde pararam.':'');
    setCloudErr(msg); showToast('❌ '+msg,true); renderQuote(); search(); }
  finally{ cloudBusy=false; renderCloud(); }
}
// 💡 respostas das sugestões: manda as deste celular e recebe as do computador (vale a mais recente de cada código)
let linksOut = ls.get('copc_links_out', null), linksTimer = 0, linksBusy = false; // ainda não foram para a nuvem
if(!linksOut){ linksOut={...myLinks}; ls.set('copc_links_out',linksOut); } // respostas dadas antes de existir a nuvem
async function linksSync(){
  if(!cloud||!cloud.dev||linksBusy) return;
  linksBusy=true;
  try{
    const sent={...linksOut};
    const r=await cloudRpc('cop_links_sync',{p_key:cloud.dev,p_items:Object.entries(sent).map(([c,v])=>({c,i:v.id||'',m:v.mode,a:v.at}))},20000);
    if(!r||!r.ok) return;
    Object.keys(sent).forEach(c=>{ if(linksOut[c]&&linksOut[c].at===sent[c].at) delete linksOut[c]; }); ls.set('copc_links_out',linksOut);
    let n=0;
    for(const x of r.items||[]){ const c=String(x.c); if(linksOut[c]) continue; const cur=myLinks[c]; // resposta nova daqui, ainda não enviada: fica
      if(x.m==='undo'){ if(cur){ delete myLinks[c]; n++; } }
      else if(!cur||cur.mode!==x.m||String(cur.id||'')!==String(x.i||'')){ myLinks[c]={id:String(x.i||''),mode:x.m,at:x.a}; n++; } }
    if(n){ ls.set('copc_links',myLinks); renderSugInfo(); if(!$('m-sg')){ rebuildProducts(); renderQuote(); search(); } }
  }catch(e){} // sem internet: ficam guardadas e vão na próxima vez
  finally{ linksBusy=false; }
}
async function cloudConnect(){
  const code=String($('m-cloud-code').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length!==8){ showToast('Digite as 8 letras/números do código que aparece no computador',true); return; }
  $('m-cloud-connect').disabled=true;
  try{
    const r=await cloudRpc('cop_pair_claim',{p_code:code});
    if(!r||!r.ok||!r.token){ showToast('❌ Código errado ou vencido. Gere outro no computador (📱 Conectar celular).',true); return; }
    cloud={dev:r.token,pairedAt:new Date().toISOString()}; ls.set('copc_cloud',cloud); linksOut={...myLinks,...linksOut}; ls.set('copc_links_out',linksOut); $('m-cloud-code').value='';
    renderCloud('☁️ Conectado! Puxando preços e fotos…'); showToast('✅ Celular conectado ao computador');
    await cloudPull(true);
  }catch(e){ showToast('❌ Sem conexão com a nuvem. Confira a internet.',true); }
  finally{ $('m-cloud-connect').disabled=false; }
}
$('m-cloud-connect').onclick=cloudConnect;
$('m-cloud-code').addEventListener('keydown',e=>{ if(e.key==='Enter') cloudConnect(); });
$('m-cloud-pull').onclick=()=>cloudPull(true);
$('m-cloud-full').onclick=()=>cloudPull(true,true);
$('m-cloud-off-btn').onclick=()=>{ if(!confirm('Desconectar este celular do computador? Os preços e fotos que já estão aqui continuam.')) return; cloud=null; ls.set('copc_cloud',null); renderCloud(); };
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') cloudPull(false); });
window.COP_cloudPull = cloudPull;

/* ---------- 💡 sugestões de foto: você confirma qual produto do B2B é o item da Tabela PE ---------- */
// modelos que aparecem no nome: "VHL 1220 B" → vhl1220 ; "MH 103A" → mh103a e mh103
function sgCores(s){ const t=norm(s).match(/[a-z0-9]+/g)||[]; const out=[]; const add=w=>{ if(!out.includes(w)) out.push(w); };
  for(let i=0;i<t.length;i++){ const w=t[i]; let c='';
    if(/^[a-z]{1,6}\d{0,2}$/.test(w)&&/^\d{3,5}[a-z]{0,2}$/.test(t[i+1]||'')) c=w+t[i+1]; else if(/^[a-z]{2,6}\d{3,5}[a-z]{0,2}$/.test(w)) c=w;
    if(c){ add(c); add(c.replace(/[a-z]+$/,'')); } }
  return out; }
let sg={ tab:'conf', q:'', max:15, list:[] };
function sgBuild(){ const idx=new Map(); cat.forEach((c,id)=>{ if(c&&c.p>0) sgCores(c.n).forEach(k=>{ if(!idx.has(k)) idx.set(k,[]); idx.get(k).push(String(id)); }); });
  const list=[];
  for(const p of peList){ const mine=myLinks[p.codigo]; const d=b2b.get(p.codigo); if(d&&d.p>0&&!mine) continue; // já ligado pelo computador
    const auto=mine?'':String(autoLink.get(p.codigo)||''); const ids=new Set(); const bar=mine?null:barred.get(p.codigo)||null; if(auto) ids.add(auto); if(bar) ids.add(bar.id); if(mine&&mine.id) ids.add(String(mine.id));
    let cores=sgCores(p.resumo); if(!cores.length) cores=sgCores(p.descricao);
    if(cores.length) (idx.get(cores[0])||idx.get(cores[1])||[]).forEach(id=>ids.add(id));
    const c=[...ids].filter(id=>cat.has(id)); if(!mine&&!auto&&!bar&&!c.some(id=>fotos.has('B2B-'+id))) continue;
    if(c.length||mine) list.push({cod:p.codigo,nome:p.resumo,psd:p.psd,auto,bar,ids:c}); }
  sg.list=list; }
// produtos do B2B que já são de outro item da Tabela: para as variações, só a foto
function sgTaken(cod){ const m=new Set(); b2b.forEach((d,c)=>{ if(c!==cod&&d&&d.p>0&&d.i) m.add(String(d.i)); }); Object.keys(myLinks).forEach(c=>{ if(c!==cod){ const id=myLinkId(c,'link'); if(id) m.add(id); } }); return m; }
function sgTab(x){ return myLinks[x.cod]?'done':x.auto?'auto':x.bar?'bar':'conf'; }
function sgCard(x){ const mine=myLinks[x.cod]; const taken=sgTaken(x.cod);
  const ids=(mine&&mine.id?[String(mine.id)]:x.ids).filter(id=>mine||id===x.auto||(x.bar&&id===x.bar.id)||!taken.has(id)||fotos.has('B2B-'+id)).sort((a,b)=>(b===x.auto)-(a===x.auto)||(x.bar?(b===x.bar.id)-(a===x.bar.id):0)||fotos.has('B2B-'+b)-fotos.has('B2B-'+a)).slice(0,8);
  const opt=id=>{ const c=cat.get(id); if(!c) return ''; const f=fotos.get('B2B-'+id); const tk=taken.has(id);
    return `<div class="m-sg-c">${f?`<img src="${f}" alt="" loading="lazy">`:'<div class="m-sg-nof">sem foto no B2B</div>'}<div class="m-sg-n">${esc(c.n)}</div><div class="m-sg-p">No site: ${brl(c.p)} <small>(só para comparar)</small></div>
      ${id===x.auto?'<div class="m-sg-au">🤖 usado hoje pelo app</div>':''}${!mine&&x.bar&&id===x.bar.id?`<div class="m-sg-au is-tk">🔒 cortado: ${LINK_WHY[x.bar.why]}</div>`:''}${tk&&!(x.bar&&x.bar.why==='dono'&&id===x.bar.id)?'<div class="m-sg-au is-tk">já é de outro item da Tabela</div>':''}
      ${mine?'':`${tk?'':`<button type="button" class="m-sg-ok" data-sgy="${esc(x.cod)}" data-id="${esc(id)}">✅ É este</button>`}${f?`<button type="button" class="m-sg-ft" data-sgf="${esc(x.cod)}" data-id="${esc(id)}">📷 Só a foto</button>`:''}`}</div>`; };
  const st=!mine?'':mine.mode==='no'?'❌ Nenhum destes':mine.mode==='foto'?'📷 Usando só a foto':'✅ Ligado: é o mesmo produto do B2B';
  return `<div class="m-sg-it"><b>${esc(x.nome)}</b><div class="kgm-hint-xs">Tabela PE · ${esc(x.cod)}${x.psd>0?` · PSD ${brl(x.psd)}`:''}</div>${mine&&mine.mode==='no'?'':`<div class="m-sg-cs">${ids.map(opt).join('')}</div>`}
    ${mine?`<div class="m-sg-st"><span>${st}</span><button type="button" class="kgm-link" data-sgu="${esc(x.cod)}">↩ Desfazer</button></div>`:`<button type="button" class="m-sg-no" data-sgn="${esc(x.cod)}">❌ Nenhum destes</button>`}</div>`; }
function sgRender(){ const m=$('m-sg'); if(!m) return; const n={conf:0,auto:0,bar:0,done:0}; sg.list.forEach(x=>n[sgTab(x)]++);
  const q=norm(sg.q).split(/\s+/).filter(Boolean); const l=sg.list.filter(x=>sgTab(x)===sg.tab&&q.every(t=>norm(x.cod+' '+x.nome).includes(t)));
  m.querySelectorAll('[data-sgt]').forEach(b=>{ b.classList.toggle('on',b.dataset.sgt===sg.tab); b.querySelector('i').textContent=n[b.dataset.sgt]; });
  m.querySelector('.m-sg-hint').textContent = sg.tab==='bar'?'O app não liga mais estes sozinho, porque algo não bate. 📷 Só a foto aproveita a imagem. ✅ É este se for mesmo o mesmo produto. O preço é sempre o da Tabela.':sg.tab==='auto'?'O app ligou estes sozinho, pelo modelo. Confirme, ou toque em ❌ para tirar a foto errada.':sg.tab==='done'?'Suas respostas. Toque em ↩ Desfazer para mudar.':'✅ É este: é o mesmo produto. 📷 Só a foto: é parecido e serve só a imagem. O preço é sempre o da Tabela.';
  m.querySelector('.m-sg-list').innerHTML = l.slice(0,sg.max).map(sgCard).join('')+(l.length>sg.max?`<button type="button" class="kgm-btn-secondary" data-sgm="1">Mostrar mais (${l.length-sg.max})</button>`:'') || `<div class="kgm-empty">${!cat.size||!fotos.size?'O catálogo ou as fotos ainda não chegaram. Toque em ⬇️ Baixar tudo de novo.':'Nada para mostrar aqui. 👍'}</div>`; }
function openSug(){ if(!peList.length){ showToast('Importe a Tabela PE primeiro.',true); return; } sg={tab:'conf',q:'',max:15,list:[]}; sgBuild(); $('m-sg')?.remove();
  const m=document.createElement('div'); m.id='m-sg'; m.className='m-sg';
  m.innerHTML=`<div class="m-sg-head"><div class="m-sg-top"><b>💡 Sugestões de foto</b><button type="button" class="kgm-link" data-sgx="1">✕ Fechar</button></div>
    <div class="m-sg-tabs"><button type="button" data-sgt="conf">Confirmar <i></i></button><button type="button" data-sgt="auto">🤖 Automáticas <i></i></button><button type="button" data-sgt="bar">🔒 Barradas <i></i></button><button type="button" data-sgt="done">✔ Feitas <i></i></button></div>
    <input class="kgm-input" id="m-sg-q" type="search" placeholder="Procurar por nome ou código"></div><div class="m-sg-body"><div class="kgm-hint-xs m-sg-hint"></div><div class="m-sg-list"></div></div>`;
  const put=(cod,v)=>{ if(v) myLinks[cod]=v; else delete myLinks[cod]; ls.set('copc_links',myLinks); if(v) autoLink.delete(cod); linksOut[cod]=v||{mode:'undo',at:new Date().toISOString()}; ls.set('copc_links_out',linksOut); clearTimeout(linksTimer); linksTimer=setTimeout(linksSync,4000); };
  m.addEventListener('input',e=>{ if(e.target.id==='m-sg-q'){ sg.q=e.target.value; sg.max=15; sgRender(); } });
  m.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; const d=b.dataset; const at=new Date().toISOString();
    if(d.sgx){ m.remove(); rebuildProducts(); search(); renderQuote(); renderCloud(); renderSugInfo(); return; }
    if(d.sgt){ sg.tab=d.sgt; sg.max=15; sgRender(); m.querySelector('.m-sg-body').scrollTop=0; return; }
    if(d.sgm){ sg.max+=15; sgRender(); return; }
    if(d.sgy) put(d.sgy,{id:d.id,mode:'link',at}); else if(d.sgf) put(d.sgf,{id:d.id,mode:'foto',at}); else if(d.sgn) put(d.sgn,{mode:'no',at});
    else if(d.sgu){ put(d.sgu,null); rebuildProducts(); const x=sg.list.find(i=>i.cod===d.sgu); if(x){ x.auto=String(autoLink.get(d.sgu)||''); x.bar=barred.get(d.sgu)||null; } } else return;
    sgRender(); });
  document.body.appendChild(m); sgRender(); }
function renderSugInfo(){ const el=$('m-sg-info'); if(!el) return; const v=Object.values(myLinks); el.textContent = v.length ? `${v.filter(x=>x.mode!=='no').length} com foto confirmada · ${v.filter(x=>x.mode==='no').length} marcadas como "nenhum destes"` : 'Veja os itens da Tabela que parecem com um produto do B2B e confirme com um toque.'; }
$('m-sg-open').onclick=openSug; renderSugInfo();

/* ---------- envio ---------- */
function dataUrlToFile(d,name){ const [h,b]=d.split(','); const bin=atob(b); const u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i); return new File([u],name,{type:(/:(.*?);/.exec(h)||[0,'image/jpeg'])[1]}); }
let lastText='';
let lastShare=null;
async function share({ files, text, preview }){
  lastShare={files,text};
  try{ if(text) await navigator.clipboard.writeText(text); }catch(e){}
  let why='';
  if(navigator.share){
    try{ const data=text?{text}:{}; if(files.length&&navigator.canShare&&navigator.canShare({files})) data.files=files; await navigator.share(data); showToast(text?'✅ Enviado para o compartilhamento. O texto também ficou copiado.':'✅ Enviado para o compartilhamento.'); return 'sent'; }
    catch(e){ if(e&&e.name==='AbortError') return 'cancel'; why='Este navegador não liberou o compartilhamento nativo.'; }
  } else why='Este navegador não tem o compartilhamento aqui.';
  $('m-share-msg').textContent=why+' No app instalado, este botão abre direto o compartilhamento com '+(files.length?files.length+' imagem(ns) e o texto.':'o texto.')+' Aqui você confere o que iria:';
  $('m-share-imgs').innerHTML=preview.map(src=>`<img src="${src}" alt="">`).join('');
  $('m-share-text').textContent=text; openTab('quote'); $('m-share-box').classList.remove('kgm-hidden');
  $('m-share-dl').hidden=!files.length;
  $('m-share-box').scrollIntoView({behavior:'smooth',block:'start'});
  return 'panel';
}
$('m-share-again').onclick=async()=>{ if(!lastShare)return; const {files,text}=lastShare;
  if(navigator.share){ try{ const data={text}; if(files.length&&navigator.canShare&&navigator.canShare({files})) data.files=files; await navigator.share(data); if(lastShare.snap) quoteSent(lastShare.snap); return; }catch(e){ if(e&&e.name==='AbortError') return; } }
  showToast('Aqui não abre o compartilhamento. Use 🟢 Abrir WhatsApp e ⬇️ Baixar imagem.',true); };
$('m-share-wa').onclick=()=>{ if(!lastShare)return; window.open('https://wa.me/?text='+encodeURIComponent(lastShare.text),'_blank','noopener'); if(lastShare.snap) askSent(lastShare.snap); };
$('m-share-dl').onclick=()=>{ if(!lastShare)return; lastShare.files.forEach((f,i)=>setTimeout(()=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(f); a.download=f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),30000); },i*400)); showToast('⬇️ Imagem baixada: anexe no WhatsApp junto com o texto.'); };
$('m-share-copy').onclick=async()=>{ if(!lastShare)return; try{ await navigator.clipboard.writeText(lastShare.text); showToast('📋 Texto copiado'); if(lastShare.snap) askSent(lastShare.snap,'Texto copiado. Já enviou ao cliente?'); }catch(e){ showToast('Não consegui copiar: selecione o texto acima.',true); } };
function needItems(){ if(!items.length){ showToast('Adicione pelo menos 1 item ao orçamento primeiro.',true); return false; } return true; }
/* ---------- cotação enviada: sai do Orçamento e fica guardada em 🕘 Cotações enviadas ---------- */
const SENT_MAX=40;
let sent=ls.get('copc_sent',[]);            // [{id,at,items,quote,total,units}], a mais nova primeiro
const copyOf=o=>JSON.parse(JSON.stringify(o));
const quoteName=q=>[q&&(q.company||q.client),q&&q.requester].map(clean).filter(Boolean).join(' · ');
function snapshot(){ return copyOf({ items, quote, units:items.map(finalOf), total:$('kgm-q-total').textContent }); }
function sameQuote(s){ return JSON.stringify([s.items.map(i=>[i.codigo,i.name,i.qty]),quoteName(s.quote)])===JSON.stringify([items.map(i=>[i.codigo,i.name,i.qty]),quoteName(quote)]); }
function fillQuoteFields(){ $('m-company').value=quote.company||''; $('m-requester').value=quote.requester||''; $('kgm-q-discount').value=quote.discount||0; $('kgm-q-shipping').value=quote.shipping||0; $('kgm-q-payment').value=quote.payment||''; renderPaymentPicker(); }
function loadQuote(its,q){ items=its; quote=toQuote(q); tierOpen=null; adjOpen=null; fillQuoteFields(); renderQuote(); search(); }
function hasQuote(){ return items.length>0||!!quoteName(quote); }
function sentBar(html,warn){ const b=$('m-sent-bar'); b.hidden=!html; b.classList.toggle('warn',!!warn); b.innerHTML=html?`<span>${html}</span><button type="button" class="m-sent-x" data-sentx="1" aria-label="Fechar aviso">✕</button>`:''; }
function renderSentBtn(){ const b=$('m-sent-open'); b.hidden=!sent.length; b.innerHTML=`🕘 Cotações enviadas <small>(${sent.length})</small>`; }
// reaberta e enviada de novo: atualiza a mesma guardada. Se o cliente mudou, guarda como nova (não apaga a do outro cliente)
function sameClient(a,b){ a=toQuote(a); b=toQuote(b); const eq=k=>{ const x=norm(clean(a[k])), y=norm(clean(b[k])); return x&&y ? x===y : null; }; const c=eq('company'); return c!==null ? c : eq('requester')!==false; }
// grava no celular; sem espaço, tira as mais antigas e, se nem assim couber, avisa em vez de perder calado
function saveSent(){ let ok=false; while(!ok){ try{ localStorage.setItem('copc_sent',JSON.stringify(sent)); ok=true; }catch(e){ if(sent.length<2) break; sent=sent.slice(0,-1); } }
  renderSentBtn(); if(!ok) showToast('⚠️ O celular está sem espaço: não consegui guardar esta cotação.',true); return ok; }
// guarda (ou atualiza) a cotação. wait = ainda sem confirmação; prev = como estava antes, para poder voltar
function keepSent(s,wait){ const old=sent.find(x=>x.id===s.quote.sentId), upd=!!old&&sameClient(old.quote,s.quote), id=upd?old.id:'s'+Date.now();
  s.quote.sentId=id;                        // enviar esta mesma de novo atualiza, não duplica
  if(sameQuote(s)){ quote.sentId=id; save(); }
  const e={ ...copyOf(s), id, at:new Date().toISOString() }, prev=upd?(old.wait?old.prev:old):null; if(wait){ e.wait=1; if(prev) e.prev=prev; }
  sent=[e, ...sent.filter(x=>x.id!==id)].slice(0,SENT_MAX); return { upd:!!prev, ok:saveSent() }; }
// "ainda não enviei": tira a que estava sem confirmação (ou volta a guardada de antes). O Orçamento continua como está
function dropSent(s){ const x=sent.find(y=>y.id===s.quote.sentId); if(!x||!x.wait) return; sent=sent.filter(y=>y!==x); if(x.prev) sent.push(x.prev); sent.sort((a,b)=>a.at<b.at?1:-1); saveSent(); }
function quoteSent(s){ ls.set('copc_share_wait',null); $('m-sent-ask')?.remove();
  const cleared=sameQuote(s), { upd, ok }=keepSent(s,false); if(!ok) return;   // não guardou: não apaga o orçamento
  if(window.COP_kanban) window.COP_kanban.queue(copyOf(sent[0]));   // 📊 vai trancada para o Kanban do computador (se ligado em ⚙️)
  if(cleared) loadQuote([],{});       // se já mexeu em outra coisa, não apaga
  $('m-share-box').classList.add('kgm-hidden');
  const n=quoteName(s.quote); sentBar(`✅ Cotação${n?` de <b>${esc(n)}</b>`:''} ${upd?'enviada. A guardada foi atualizada.':'enviada e guardada.'}${cleared?' O Orçamento já está em branco.':''} <button type="button" class="kgm-link" data-reopen="${sent[0].id}">↩️ Reabrir</button>`);
  openTab('quote'); window.scrollTo(0,0); }
// quando o app não tem como saber se foi enviado, pergunta (e não apaga nada sozinho)
function askSent(s,title){ $('m-sent-ask')?.remove(); if(!sent.some(x=>x.wait&&x.id===s.quote.sentId)) keepSent(s,true); ls.set('copc_share_wait',s); const n=quoteName(s.quote);
  const m=document.createElement('div'); m.id='m-sent-ask'; m.className='m-sheet';
  m.innerHTML=`<div class="m-sheet-box"><div class="m-sent-q"><b>${title||'Você enviou esta cotação?'}</b><span>${n?`🏷️ ${esc(n)} · `:''}${s.items.length} ${s.items.length===1?'produto':'produtos'} · ${esc(s.total)}</span></div>
    <button type="button" class="kgm-btn-primary kgm-btn-lg" data-asky="1">✅ Já enviei, começar em branco</button><button type="button" class="m-sheet-cancel" data-askn="1">Ainda não enviei, manter aqui</button></div>`;
  m.addEventListener('click',e=>{ if(e.target.closest('[data-asky]')) quoteSent(s); else if(e.target.closest('[data-askn]')){ ls.set('copc_share_wait',null); dropSent(s); m.remove(); } });
  document.body.appendChild(m); }
// guarda ANTES de abrir o compartilhamento: se o iPhone fechar o app ou não confirmar o envio, a cotação não se perde
async function sendQuote(args){ const s=snapshot(); keepSent(s,true); ls.set('copc_share_wait',s); const r=await share(args);
  if(r==='sent'){ const x=sent.find(y=>y.id===s.quote.sentId); if(!x||x.wait) quoteSent(s); return; }
  if(r==='cancel'){ if(ls.get('copc_share_wait',null)&&!$('m-sent-ask')) askSent(s); return; }   // o iPhone também responde "cancelado" quando não sabe: pergunta
  ls.set('copc_share_wait',null); $('m-sent-ask')?.remove(); dropSent(s); lastShare.snap=s; }
// o iPhone pode fechar o app enquanto o WhatsApp está aberto: ao voltar, pergunta
function checkShareWait(){ const s=ls.get('copc_share_wait',null); if(s&&s.items&&s.items.length&&sameQuote(s)&&!$('m-sent-ask')) askSent(s); else if(s&&!$('m-sent-ask')) ls.set('copc_share_wait',null); }
function openSentList(){ $('m-sent-list')?.remove(); const m=document.createElement('div'); m.id='m-sent-list'; m.className='m-sheet m-rp-sheet';
  m.innerHTML=`<div class="m-sheet-box"><div class="m-rp-title"><b>🕘 Cotações enviadas</b><button type="button" class="m-rp-x" aria-label="Fechar">✕</button></div>
    <div class="kgm-hint-xs">As últimas ${SENT_MAX}, guardadas só neste celular.</div>
    ${sent.map(s=>`<div class="m-sent-row"><div><b>${esc(quoteName(s.quote)||'Sem nome')}</b><small>${new Date(s.at).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})} · ${s.items.length} ${s.items.length===1?'produto':'produtos'} · ${esc(s.total)}</small>${s.wait?'<small class="m-sent-wait">⏳ Envio não confirmado</small>':''}<span data-kbst="${s.id}">${window.COP_kanban?window.COP_kanban.label(s.id):''}</span></div><button type="button" class="kgm-btn-secondary" data-reopen="${s.id}">↩️ Reabrir</button><button type="button" class="m-sent-del" data-sentdel="${s.id}" aria-label="Excluir cotação guardada">🗑️</button></div>`).join('')}</div>`;
  m.addEventListener('click',e=>{ if(e.target===m||e.target.closest('.m-rp-x')) m.remove(); });
  document.body.appendChild(m); }
// 1º toque pergunta, 2º apaga só a cópia guardada (o Orçamento aberto não muda)
function deleteSent(btn){ if(!btn.dataset.sure){ btn.dataset.sure='1'; btn.classList.add('sure'); btn.textContent='Excluir?'; setTimeout(()=>{ delete btn.dataset.sure; btn.classList.remove('sure'); btn.textContent='🗑️'; },4000); return; }
  const id=btn.dataset.sentdel; sent=sent.filter(x=>x.id!==id); ls.set('copc_sent',sent); renderSentBtn(); if(window.COP_kanban) window.COP_kanban.forget(id);
  if($('m-sent-bar').querySelector(`[data-reopen="${id}"]`)) sentBar('');
  btn.closest('.m-sent-row').remove(); if(!sent.length) $('m-sent-list')?.remove(); }
function reopenSent(btn){ const s=sent.find(x=>x.id===btn.dataset.reopen); if(!s) return;
  if(hasQuote()&&!btn.dataset.sure){ btn.dataset.sure='1'; btn.textContent='Trocar o orçamento atual?'; return; }
  const c=copyOf(s); loadQuote(c.items,{...c.quote,sentId:s.id}); $('m-sent-list')?.remove();
  const ch=items.filter((it,i)=>Math.abs(finalOf(it)-(Number(c.units[i])||0))>0.004).length;
  sentBar(ch?`⚠️ ${ch} ${ch===1?'preço mudou':'preços mudaram'} desde o envio. O orçamento está com o preço de hoje.`:'↩️ Cotação reaberta, com os mesmos preços do envio.',ch>0);
  openTab('quote'); window.scrollTo(0,0); }
$('m-sent-open').onclick=openSentList;
document.addEventListener('click',e=>{ const r=e.target.closest('[data-reopen]'); const x=e.target.closest('[data-sentdel]'); if(r) reopenSent(r); else if(x) deleteSent(x); else if(e.target.closest('[data-sentx]')) sentBar(''); });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'){ paintStock(); setTimeout(checkShareWait,1500); } });
renderSentBtn();
// Empresa e Solicitante são opcionais: se faltar algum, pergunta antes de enviar e segue com ou sem
function askWho(go){ const miss=[['company','🏢 Empresa','Ex: Segurança Total',80],['requester','👤 Solicitante','Ex: João Silva',60]].filter(([k])=>!clean(quote[k]));
  if(!miss.length){ go(); return; }
  $('m-who')?.remove(); const m=document.createElement('div'); m.id='m-who'; m.className='m-sheet';
  m.innerHTML=`<div class="m-sheet-box"><div class="m-sent-q"><b>${miss.length===2?'Quer informar a empresa e o solicitante?':miss[0][0]==='company'?'Quer informar a empresa?':'Quer informar o solicitante?'}</b><span>É opcional. O que ficar vazio não aparece na cotação.</span></div>
    ${miss.map(([k,l,ph,mx])=>`<label class="kgm-mini-field"><span>${l}</span><input class="kgm-input" id="m-who-${k}" data-who="${k}" type="text" autocomplete="off" autocapitalize="words" maxlength="${mx}" placeholder="${ph}"></label>`).join('')}
    <button type="button" class="kgm-btn-primary kgm-btn-lg" data-whogo="1"></button><button type="button" class="m-sheet-cancel" data-whox="1">Voltar ao orçamento</button></div>`;
  const label=()=>{ m.querySelector('[data-whogo]').textContent=[...m.querySelectorAll('[data-who]')].some(i=>clean(i.value))?'📲 Continuar com esses dados':'📲 Continuar sem informar'; };
  m.addEventListener('input',label); label();
  m.addEventListener('click',e=>{ if(e.target===m||e.target.closest('[data-whox]')){ m.remove(); return; }
    if(e.target.closest('[data-whogo]')){ m.querySelectorAll('[data-who]').forEach(i=>{ quote[i.dataset.who]=clean(i.value); }); fillQuoteFields(); save(); m.remove(); go(); } });
  document.body.appendChild(m); }
$('m-send').onclick=()=>{ if(needItems()) askWho(sendText); };
function sendText(){ lastText=D.formatQuoteMessage(msgArgs());
  const codes=[...new Set(items.map(i=>i.codigo))].filter(c=>getFoto(c));
  sendQuote({ files:codes.map((c,i)=>dataUrlToFile(getFoto(c),`${i+1}-${c}.jpg`)), text:lastText, preview:codes.map(c=>getFoto(c)) }); }
$('m-send-img').onclick=()=>{ if(needItems()) askWho(sendImage); };
function sendImage(){ const cv=D.renderQuoteCardCanvas(msgArgs()); const d=cv.toDataURL('image/png');
  lastText=D.applyTemplateVars('Segue sua cotação{nome_virgula}! Qualquer dúvida ou ajuste, é só me avisar.',{contactName:quote.requester,settings});
  sendQuote({ files:[dataUrlToFile(d,'cotacao.png')], text:lastText, preview:[d] }); }
$('m-copy').onclick=()=>{ if(needItems()) askWho(copyQuote); };
async function copyQuote(){ const t=D.formatQuoteMessage(msgArgs()); try{ await navigator.clipboard.writeText(t); showToast('📋 Texto da cotação copiado'); askSent(snapshot(),'Texto copiado. Já enviou ao cliente?'); }catch(e){ $('m-share-msg').textContent='Não deu para copiar automático aqui: segure o texto abaixo e copie.'; $('m-share-imgs').innerHTML=''; $('m-share-text').textContent=t; $('m-share-box').classList.remove('kgm-hidden'); } }
$('m-share-close').onclick=()=>$('m-share-box').classList.add('kgm-hidden');
/* envio de 1 produto (foto + preço), como na extensão */
function qmTxt(v){ const n=Number(String(v||'').replace(',','.')); return Number.isFinite(n)&&n>0 ? String(n).replace('.',',') : clean(v); }
function oneText(p,tier,adj,dePor){ adj=D.clampItemAdjPct(adj||0); const L=[`*${p.resumo}*`]; if(!p.cat) L.push(`Cód.: ${p.codigo}`);
  const fmt=(v)=>{ const f=adj?D.calcAdjustedUnitPrice(v,adj,0):v; return adj&&dePor&&adj<0 ? `~${brl(v)}~ por *${brl(f)}* (${String(adj).replace('.',',')}%)` : brl(f); };
  if(tier==='ambos'){ if(p.psd>0)L.push(`💰 Revenda (PSD): ${fmt(p.psd)}`); if(p.pscf>0)L.push(`💰 Consumidor (PSCF): ${fmt(p.pscf)}`); }
  else if(tier==='b2b'){ const d=b2bOf(p.codigo); L.push(`💰 ${fmt(d?d.p:0)}`); }
  else if(tier==='ppplus'){ L.push(`💰 ${fmt(ppPlusOf(p))}`); }
  else L.push(`💰 ${fmt(p[tier])}`);
  return L.join('\n'); }
function estClient(cod,mode){ return window.COP_estoque?window.COP_estoque.forClient(cod,mode):''; } // 📦 linhas do estoque para o cliente
function sendOne(cod,tier,adj,dePor,est){ const p=byCod.get(cod); if(!p)return; const f=getFoto(cod); lastText=[oneText(p,tier,adj,dePor),estClient(cod,est)].filter(Boolean).join('\n');
  if(!f) showToast('ℹ️ Sem foto salva para este código: vai só o texto. Toque em 📷 Foto para adicionar.');
  share({ files:f?[dataUrlToFile(f,`${cod}.jpg`)]:[], text:lastText, preview:f?[f]:[] }); }
const SEND_PILLS=[-15,-10,-5,0,5,10];
function tierName(t){ return t==='ppplus'?'PP+0,01':t.toUpperCase(); }
/* lança no orçamento já com quantidade e % (mesma janela do 📤) */
function addFromSheet(cod,tier,qty,adj,quiet){ const p=byCod.get(cod); if(!p)return false; const rule=p.cat?{}:priceRuleOf(p);
  const ok = tier==='b2b' ? !!b2bOf(cod) : tier==='ppplus' ? rule.canPPPlus : tier==='pp' ? rule.canPP : !!(p[tier]>0);
  if(!ok){ if(!quiet) showToast('⚠️ Este produto não permite '+tierName(tier)+'.',true); return false; }
  adj=D.clampItemAdjPct(adj||0);
  const ex=items.find(i=>i.codigo===cod&&i.tier===tier&&!(i.manualPrice>0)&&(Number(i.adjPct)||0)===adj);
  if(ex) ex.qty+=qty; else items.push({id:'m'+Date.now()+Math.random().toString(36).slice(2,6),codigo:cod,name:p.resumo,qty,tier,manualPrice:0,adjPct:adj,adjSign:adj<0?-1:1});
  if(!quiet){ renderQuote(); search(); } return true; }
function openSendOne(cod,mode){ const isAdd=mode==='add'; const p=byCod.get(cod); if(!p)return; document.querySelector('.m-sheet')?.remove();
  const rule = !p.cat ? priceRuleOf(p) : { hasRule:false, canPPPlus:false, canPP:false, ref:'', ppPlus:0 };
  const bd=b2bOf(cod);
  const base=[];
  if(rule.canPPPlus) base.push(['ppplus','⚡ Preço PP+0,01',rule.ppPlus,'is-pp']);
  if(rule.canPP) base.push(['pp','⚡ Preço PP (liberado)',p.pp,'is-pp']);
  if(p.psd>0) base.push(['psd','Preço PSD',p.psd,'is-psd']);
  if(p.pscf>0) base.push(['pscf','Preço PSCF',p.pscf,'is-pscf']);
  if(!isAdd&&p.psd>0&&p.pscf>0) base.push(['ambos','PSD + PSCF',0,'']);
  if(bd) base.push(['b2b','Preço B2B',bd.p,'is-b2b']);
  if(!base.length){ showToast('⚠️ Este produto está sem preço na Tabela PE.',true); return; }
  const f=getFoto(cod); const m=document.createElement('div'); m.className='m-sheet m-so-sheet'+(isAdd?' is-add':'');
  const ruleSub = p.cat ? '🛒 Só no B2B' : (rule.hasRule ? `Cód. ${esc(p.codigo)} · Regra: ${esc(rule.ref)}` : `Cód. ${esc(p.codigo)} · reimporte o .xlsx p/ regra PP+0,01`);
  const lpCur=isAdd&&lp?lp:null;
  let adj=0, sign=-1, dePor=!!ls.get('copc_send_depor',false), est=ls.get('copc_send_est','qtd'), qty=lpCur?lpCur.qty:stepOf(cod); // começa em 1; cabo por metro, no múltiplo do corte
  const stp=stepOf(cod), met=measOf(cod)==='m', cutMsg=()=>window.COP_estoque?window.COP_estoque.cutCheck(cod,qty):'';
  const subTxt=v=>`${qty}${met?' m':' ×'} = ${brl(fin(v)*qty)}`;
  const fin=(v)=>adj?D.calcAdjustedUnitPrice(v,adj,0):v;
  const estBox=()=>{ const i=window.COP_estoque&&window.COP_estoque.sendInfo(cod); if(isAdd||!i) return '';
    if(!i.ok) return `<div class="m-so-adj m-so-est"><div class="m-so-adj-top"><span>📦 Estoque para o cliente</span></div><div class="kgm-hint-xs">${esc(i.msg)}</div></div>`;
    const t=estClient(cod,est);
    return `<div class="m-so-adj m-so-est"><div class="m-so-adj-top"><span>📦 Estoque para o cliente</span></div>
      <div class="m-so-seg">${[['qtd','Com quantidade'],['sim','Sem quantidade'],['nao','Não mandar']].map(([k,n])=>`<button type="button" data-se="${k}" aria-pressed="${est===k}">${n}</button>`).join('')}</div>
      ${t?`<div class="m-so-msg">${esc(t)}</div><div class="${i.old?'m-so-old':'kgm-hint-xs'}">${esc(i.msg)}</div>`:''}</div>`; };
  const draw=()=>{ const age=bd?b2bAgeDays(bd):0;
    m.innerHTML=`<div class="m-sheet-box"><div class="m-sheet-head">${f?`<img src="${f}" alt="">`:''}<div><strong>${esc(p.resumo)}</strong><div class="kgm-hint-xs">${ruleSub}${isAdd?'':` · ${f?'com foto':'sem foto (só texto)'}`}</div></div></div>
    ${isAdd?`<div class="m-so-title">➕ Adicionar ao orçamento${lpCur?` · item do cliente ${lpCur.pos||''}`:''}</div>
    <div class="m-so-qty"><span>${met?'Metros':'Quantidade'}</span>
      <div class="m-so-step"><button type="button" data-sq="-1" ${qty<=1?'disabled':''}>−</button><input id="m-so-q" type="text" inputmode="numeric" autocomplete="off" maxlength="5" value="${qty}" aria-label="Quantidade"><button type="button" data-sq="1">+</button></div></div>
    <div class="m-qw is-junta" id="m-so-cut" ${cutMsg()?'':'hidden'}>${esc(cutMsg())}</div>${window.COP_estoque?window.COP_estoque.cutLine(cod):''}`:''}
    <div class="m-so-adj">
      <div class="m-so-adj-top"><span>Desconto / acréscimo${isAdd?'':' no envio'}</span><b style="color:${adjColor(adj)}">${adjStatus(adj)}</b></div>
      <div class="m-so-pills">${SEND_PILLS.map(v=>`<button type="button" class="kgm-qi-adj-pill${adj===v?' active':''}" data-pct="${v}" data-sp="${v}">${v>0?'+'+v:v}%</button>`).join('')}</div>
      <div class="m-so-custom"><div class="kgm-qi-adj-mode"><button type="button" class="kgm-qi-adj-sign${sign<0?' active-minus':''}" data-ss="-1">- Desc.</button><button type="button" class="kgm-qi-adj-sign${sign>0?' active-plus':''}" data-ss="1">+ Acrésc.</button></div>
        <input class="kgm-qi-adj-inp" id="m-so-inp" type="number" inputmode="decimal" min="0" max="300" step="0.5" value="${Math.abs(adj)}" aria-label="Percentual"><span class="kgm-hint-xs">%</span></div>
      ${!isAdd&&adj<0?`<label class="m-so-depor"><input type="checkbox" id="m-so-depor" ${dePor?'checked':''}> Mostrar ao cliente "de R$ X por R$ Y"</label>`:''}
    </div>
    ${estBox()}
    ${isAdd?'<div class="kgm-hint-xs m-so-hint">Toque no preço para lançar:</div>':estBox()?'<div class="kgm-hint-xs m-so-hint">Toque no preço para enviar:</div>':''}
    ${base.map(([t,l,v,c])=>`<button type="button" class="m-sheet-opt ${c}" data-t="${t}">${t==='ambos'?`${l}${adj?` · ${pctLabel(adj)}`:''}`:`${l} · ${adj?`<s>${brl(v)}</s> `:''}${brl(fin(v))}${isAdd?`<small class="m-so-sub" data-sub="${v}" ${qty>1?'':'hidden'}>${subTxt(v)}</small>`:''}`}${t==='b2b'&&age>B2B_OLD_DAYS?` <small>⚠️ de ${esc(b2bWhen(bd))}</small>`:''}</button>`).join('')}
    <button type="button" class="m-sheet-cancel" data-t="x">Cancelar</button></div>`; };
  // atualiza a quantidade sem redesenhar a janela: no iPhone, redesenhar ao sair do campo fazia o toque no preço se perder
  const showQty=(field)=>{ const q=m.querySelector('#m-so-q'); if(field) q.value=qty; m.querySelector('[data-sq="-1"]').disabled=qty<=1; const cw=m.querySelector('#m-so-cut'), cm=cutMsg(); if(cw){ cw.hidden=!cm; cw.textContent=cm; }
    m.querySelectorAll('[data-sub]').forEach(x=>{ x.hidden=qty<=1; x.textContent=subTxt(Number(x.dataset.sub)); }); };
  draw();
  m.addEventListener('focusin',e=>{ if(e.target.id==='m-so-q') e.target.select(); });
  m.addEventListener('input',e=>{ if(e.target.id==='m-so-q'){ qty=Math.max(1,parseInt(e.target.value.replace(/\D/g,''),10)||1); showQty(false); } });
  m.addEventListener('click',e=>{ const sp=e.target.closest('[data-sp]'); if(sp){ adj=Number(sp.dataset.sp); if(adj) sign=adj<0?-1:1; draw(); return; }
    const ss=e.target.closest('[data-ss]'); if(ss){ sign=Number(ss.dataset.ss); adj=D.clampItemAdjPct(sign*Math.abs(adj)); draw(); return; }
    const se=e.target.closest('[data-se]'); if(se){ est=se.dataset.se; ls.set('copc_send_est',est); draw(); return; }
    const sq=e.target.closest('[data-sq]'); if(sq){ const d=Number(sq.dataset.sq); qty=stepQty(qty,d,stp); showQty(true); return; }
    const t=e.target.closest('[data-t]')?.dataset.t; if(e.target===m||t==='x'){ m.remove(); return; }
    if(t&&!isAdd){ m.remove(); sendOne(cod,t,adj,dePor&&adj<0,est); return; }
    if(t&&isAdd){ if(!addFromSheet(cod,t,qty,adj)) return; m.remove();
      const msg=`✅ ${qty}${met?' m de':'×'} ${p.resumo} (${tierName(t)}${adj?` ${pctLabel(adj)}`:''})`;
      if(lpCur){ const nx=window.COP_lerPedido.launched(lpCur.id,cod,t); showToast(msg+(nx?` · próximo: ${nx.pos} de ${nx.total}`:' · pedido concluído')); if(nx) startLp(nx); else { endLp(); openTab('quote'); } }
      else showToast(msg); } });
  m.addEventListener('change',e=>{ if(e.target.id==='m-so-inp'){ const v=Math.max(0,parseFloat(String(e.target.value||'0').replace(',','.'))||0); adj=D.clampItemAdjPct(sign*v); draw(); }
    if(e.target.id==='m-so-q') showQty(true);
    if(e.target.id==='m-so-depor'){ dePor=e.target.checked; ls.set('copc_send_depor',dePor); } });
  document.body.appendChild(m); }
$('m-clear').onclick=()=>{ if(!hasQuote())return; const old=items, oldQuote=quote; loadQuote([],{});
  const t=$('kgm-wa-toast'); t.innerHTML='🗑️ Orçamento limpo · <button type="button" class="kgm-link" id="m-undo">Desfazer</button>'; t.className='kgm-wa-toast show'; clearTimeout(toastT);
  $('m-undo').onclick=()=>{ loadQuote(old,oldQuote); t.className='kgm-wa-toast'; }; toastT=setTimeout(()=>t.className='kgm-wa-toast',6000); };
// preço de um item: PP+0,01 só quando a regra da Tabela PE libera; quem não tem o preço pedido fica como está (ou PSD, no PP+0,01)
function setItemTier(it,to){ if(!it.codigo){ it.tier=to==='pscf'?'pscf':'psd'; return true; } const t=tierPrices(it.codigo); if(!t) return false; if(!(t.prices[to]>0)) return false; it.tier=to; it.manualPrice=0; return true; }
$('m-tier-seg').onclick=(e)=>{ const b=e.target.closest('[data-qt]'); if(!b||!items.length) return; const to=b.dataset.qt; let n=0, rest=0;
  items.forEach(i=>{ if(setItemTier(i,to)) n++; else { rest++; if(to==='ppplus') setItemTier(i,'psd'); } }); tierOpen=null; renderQuote();
  showToast(`🏷️ ${n} ite${n===1?'m':'ns'} em ${tierName(to)}${rest?` · ${rest} sem ${tierName(to)}${to==='ppplus'?' (PSD, se tiver)':' ficaram como estavam'}`:''}`); };

/* ---------- abas e eventos ---------- */
function openTab(tab){ document.querySelectorAll('.kgm-wa-tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab)); document.querySelectorAll('.kgm-wa-pane').forEach(p=>p.classList.remove('active')); $(tab==='settings'?'m-pane-settings':'kgm-pane-'+tab).classList.add('active'); window.scrollTo(0,0); }
document.querySelectorAll('.kgm-wa-tab').forEach(b=>b.onclick=()=> b.dataset.tab==='settings' ? $('m-btn-settings').click() : openTab(b.dataset.tab));
if($('m-dock-send')) $('m-dock-send').onclick=()=>$('m-send').click();
$('m-btn-settings').onclick=()=>{ $('m-set-seller').value=settings.sellerName||''; $('m-set-company').value=settings.companyName||''; $('m-set-pay').value=settings.defaultPayment||''; $('m-set-val').value=settings.defaultValidity||''; $('m-set-aikey').value=ls.get('copc_ai_key',''); openTab('settings'); };
async function fullAppUpdate(){
  const bTop=$('m-btn-refresh-app'), bSet=$('m-btn-app-update');
  if(bTop) bTop.disabled=true;
  if(bSet){ bSet.disabled=true; bSet.textContent='⏳ Atualizando...'; }
  try{
    showToast('🔄 Atualizando dados e versão do aplicativo...');
    if(cloud && cloud.dev) await cloudPull(true);
    if('serviceWorker' in navigator){
      const regs = await navigator.serviceWorker.getRegistrations().catch(()=>[]);
      await Promise.all(regs.map(r=>r.update().catch(()=>{})));
    }
    if('caches' in window){
      const keys = await caches.keys().catch(()=>[]);
      await Promise.all(keys.map(k=>caches.delete(k).catch(()=>{})));
    }
    showToast('✅ Recarregando na versão mais nova...');
    setTimeout(()=>location.reload(), 450);
  }catch(e){
    showToast('❌ Não consegui atualizar agora. Confira a internet.', true);
    if(bTop) bTop.disabled=false;
    if(bSet){ bSet.disabled=false; bSet.textContent='🔄 Atualizar aplicativo e dados'; }
  }
}
if($('m-btn-refresh-app')) $('m-btn-refresh-app').onclick=fullAppUpdate;
if($('m-btn-app-update')) $('m-btn-app-update').onclick=fullAppUpdate;
$('m-settings-back').onclick=()=>openTab('quote');
$('m-set-save').onclick=()=>{ settings={...settings,sellerName:$('m-set-seller').value.trim(),companyName:$('m-set-company').value.trim(),defaultPayment:$('m-set-pay').value.trim(),defaultValidity:$('m-set-val').value.trim()}; ls.set('copc_settings',{sellerName:settings.sellerName,companyName:settings.companyName,defaultPayment:settings.defaultPayment,defaultValidity:settings.defaultValidity}); ls.set('copc_ai_key',$('m-set-aikey').value.trim()); showToast('💾 Configurações salvas'); openTab('quote'); };
$('m-photo-bar').onclick=()=>{ if(cloud&&cloud.dev) cloudPull(true); else $('m-file-rel').click(); };
function quoteTier(){ return items.length&&items.every(i=>i.tier==='pscf') ? 'pscf' : 'psd'; }
function addLine(cod,qty,forceTier){ const p=byCod.get(cod); if(!p)return; let tier=forceTier||(p.cat?'b2b':quoteTier()); if(!forceTier&&!(p[tier]>0)) tier = p.psd>0?'psd':(p.pscf>0?'pscf':tier);
  const ex=items.find(i=>i.codigo===cod&&i.tier===tier&&!(i.manualPrice>0)); if(ex) ex.qty+=qty; else items.push({id:'m'+Date.now()+Math.random().toString(36).slice(2,6),codigo:cod,name:p.resumo,qty,tier,manualPrice:0});
  renderQuote(); search(); }
function addManual(name,qty){ items.push({id:'m'+Date.now()+Math.random().toString(36).slice(2,6),codigo:'',name,qty,tier:quoteTier(),manualPrice:0}); renderQuote(); }
function openSettingsPane(){ $('m-btn-settings').click(); }
function addRaw(it){ items.push({id:'m'+Date.now()+Math.random().toString(36).slice(2,6),codigo:it.codigo||'',name:it.name,qty:Math.max(1,it.qty|0),tier:it.tier||'psd',manualPrice:it.manualPrice>0?it.manualPrice:0}); }
function reopenQuote(list, client, fresh){ if(fresh){ items=[]; delete quote.sentId; quote.company=''; quote.requester=''; } list.forEach(addRaw); if(client&&(client.company||client.requester)){ quote.company=client.company||''; quote.requester=client.requester||''; } fillQuoteFields(); renderQuote(); search(); openTab('quote'); }
function tierPrices(cod){ const p=byCod.get(cod); if(!p) return null; const r=priceRuleOf(p); const d=b2bOf(cod); const o={}; if(r.canPPPlus) o.ppplus=r.ppPlus; else if(r.canPP) o.pp=p.pp; if(p.psd>0) o.psd=p.psd; if(p.pscf>0) o.pscf=p.pscf; if(d) o.b2b=d.p; return {name:p.resumo, prices:o}; }
window.COP_api = { items:()=>items, setItems:l=>{ items=l; renderQuote(); search(); }, catOf:id=>cat.get(id), b2bOf, priceRuleOf, oneText, share, toFile:dataUrlToFile, addFromSheet, search, refresh:()=>{ renderQuote(); search(); }, getProducts:()=>products, foto:getFoto, byCod:c=>byCod.get(c), addLine, addManual, reopenQuote, tierPrices, tierName, startLp, endLp, currentTier:quoteTier, stock:paintStock, brl, toast:showToast, openTab, openSettings:openSettingsPane, cloudKey:()=>(cloud&&cloud.dev)||'', cloudRpc,
  importXlsx, importPhotos:importPhotosFile, openBook, entryText, sharedStrings, streamRows, table:()=>({list:peList,meta}), catNames:()=>Object.fromEntries([...cat].map(([id,c])=>[id,c.n])) };
window.COP_importPhotosFile = importPhotosFile; // usado pela prévia para receber o arquivo do Dashboard
$('kgm-b2b-query').addEventListener('input',()=>{ if(window.COP_varios) window.COP_varios.newQuery(); search(); });
fillQuoteFields();
$('kgm-q-payment').placeholder=settings.defaultPayment||'';
$('kgm-q-payment-picker')?.addEventListener('click', e => {
  const chip = e.target.closest('.kgm-pay-chip');
  if(!chip) return;
  const id = chip.dataset.pay;
  const cur = Array.isArray(quote.paymentMethods) ? [...quote.paymentMethods] : [];
  const idx = cur.indexOf(id);
  if(idx >= 0) cur.splice(idx, 1); else cur.push(id);
  applyPaymentMethods(cur);
});
$('kgm-q-pay-clear')?.addEventListener('click', () => applyPaymentMethods([]));
for(const [id,k] of [['m-company','company'],['m-requester','requester'],['kgm-q-discount','discount'],['kgm-q-shipping','shipping'],['kgm-q-payment','payment']]) $(id).addEventListener('input',()=>{ quote[k]=$(id).value; save(); totals(); });
document.addEventListener('click',e=>{
  const lb=e.target.closest('[data-lpb]'); if(lb){ const k=lb.dataset.lpb; const L=window.COP_lerPedido;
    if(k==='x') endLp(); else if(k==='list'){ endLp(); L&&L.open(); } else if(k==='skip'){ const nx=L&&L.next(lp.id); nx?startLp(nx):(endLp(), L&&L.open()); }
    else if(k==='manual'){ const cur=lp; addManual(cur.desc,cur.qty); const nx=L&&L.launched(cur.id,'',''); showToast(`✏️ “${cur.desc}” no Orç. sem preço`); nx?startLp(nx):(endLp(), openTab('quote')); }
    return; }
  const to=e.target.closest('[data-tieropen]'); if(to){ const it=items[+to.dataset.tieropen]; tierOpen=it&&tierOpen!==it.id?it.id:null; renderQuote(); return; }
  const st=e.target.closest('[data-settier]'); if(st){ const it=items[+st.dataset.settier]; if(it&&setItemTier(it,st.dataset.t)){ tierOpen=null; renderQuote(); search(); showToast('🏷️ '+it.name+': '+tierName(st.dataset.t)); } return; }
  const a=e.target.closest('[data-add]'); if(a){
    if(lp){ const cur=lp, cod=a.dataset.add, tier=a.dataset.tier, p=byCod.get(cod);
      const rule = p ? priceRuleOf(p) : {};
      const ok = tier==='b2b' ? !!b2bOf(cod) : tier==='ppplus' ? rule.canPPPlus : tier==='pp' ? rule.canPP : !!(p&&p[tier]>0);
      if(!ok){ showToast('⚠️ Este produto não permite '+(tier==='ppplus'?'PP+0,01':tier.toUpperCase())+'.',true); return; }
      addLine(cod,cur.qty,tier); const nx=window.COP_lerPedido.launched(cur.id,cod,tier);
      showToast(`✅ ${cur.qty}× ${p.resumo} (${tier==='ppplus'?'PP+0,01':tier.toUpperCase()})`+(nx?` · próximo: ${nx.pos} de ${nx.total}`:' · pedido concluído'));
      if(nx) startLp(nx); else { endLp(); openTab('quote'); }
      return; }
    addItem(a.dataset.add,a.dataset.tier); return; }
  const op=e.target.closest('[data-oldpsd]'); if(op){ const it=items[+op.dataset.oldpsd]; if(it){ it.tier='psd'; renderQuote(); showToast('✅ Agora com o PSD da Tabela'); } return; }
  const as2=e.target.closest('[data-addsheet]'); if(as2){ openSendOne(as2.dataset.addsheet,'add'); return; }
  const so=e.target.closest('[data-sendone]'); if(so){ openSendOne(so.dataset.sendone); return; }
  const f=e.target.closest('[data-photo]'); if(f){ photoCod=f.dataset.photo; $('m-file-photo').click(); return; }
  const ab=e.target.closest('[data-adj]'); if(ab){ const it=items[+ab.dataset.adj]; adjOpen=adjOpen===it.id?null:it.id; renderQuote(); return; }
  const ap=e.target.closest('[data-adjpill]'); if(ap){ const it=items[+ap.dataset.adjpill]; const v=Number(ap.dataset.pct)||0; it.adjPct=v; if(v) it.adjSign=v<0?-1:1; renderQuote(); return; }
  const as=e.target.closest('[data-adjsign]'); if(as){ const it=items[+as.dataset.adjsign]; it.adjSign=Number(as.dataset.sign)<0?-1:1; it.adjPct=D.clampItemAdjPct(it.adjSign*Math.abs(adjOf(it))); renderQuote(); return; }
  const ao=e.target.closest('[data-adjorig]'); if(ao){ const it=items[+ao.dataset.adjorig]; it.adjPct=0; it.manualPrice=0; renderQuote(); showToast('↺ Preço inicial da tabela'); return; }
  if(e.target.closest('[data-adjclose]')){ adjOpen=null; renderQuote(); return; }
  const d=e.target.closest('[data-del]'); if(d){ items.splice(+d.dataset.del,1); renderQuote(); search(); return; }
  const inc=e.target.closest('[data-inc]'); if(inc){ const it=items[+inc.dataset.inc]; it.qty=stepQty(it.qty,1,stepOf(it.codigo)); renderQuote(); return; }
  const dec=e.target.closest('[data-dec]'); if(dec){ const it=items[+dec.dataset.dec]; if(it.qty>1){ it.qty=stepQty(it.qty,-1,stepOf(it.codigo)); renderQuote(); } return; }
});
document.addEventListener('input',e=>{
  const qi=e.target.dataset.q, ui=e.target.dataset.u, ai=e.target.dataset.adjinp;
  if(ai!==undefined){ const it=items[+ai]; const sign=it.adjSign||(adjOf(it)<0?-1:1); const v=Math.max(0,parseFloat(String(e.target.value||'0').replace(',','.'))||0); it.adjPct=D.clampItemAdjPct(sign*v);
    const row=e.target.closest('.kgm-quote-item'); const a=adjOf(it); const fin=finalOf(it);
    const pi=row&&row.querySelector('[data-u]'); if(pi) pi.value=fin>0?fin.toFixed(2).replace('.',','):'';
    const pb=row&&row.querySelector('[data-adj]'); if(pb){ pb.textContent=pctLabel(a); pb.className='kgm-qi-pct-btn is-open'+(a>0?' has-plus':a<0?' has-minus':''); }
    const st=row&&row.querySelector('.kgm-qi-adj-status'); if(st){ st.textContent=adjStatus(a); st.style.color=adjColor(a); }
    row&&row.querySelectorAll('[data-adjpill]').forEach(b=>b.classList.toggle('active',Number(b.dataset.pct)===a));
    subOf(+ai); save(); totals(); return; }
  if(qi!==undefined){ const n=parseInt(e.target.value,10); if(n>0){ items[+qi].qty=n; subOf(+qi); save(); totals(); } }
  if(ui!==undefined){ const it=items[+ui]; const v=D.parsePriceBRL(e.target.value); const p=byCod.get(it.codigo); const tab=it.tier==='b2b'?((b2bOf(it.codigo)||{p:it.lastPrice}).p||0):(p?(it.tier==='ppplus'?(ppPlusOf(p)||0):p[it.tier]):0); it.adjPct=0; it.manualPrice = v>0 && Math.abs(v-tab)>0.004 ? v : 0; subOf(+ui); save(); totals(); }
});
document.addEventListener('change',e=>{ const d=e.target.dataset; if(d.q!==undefined){ const it=items[+d.q]; if(it) e.target.value=it.qty; return; } // sem redesenhar: o toque seguinte (preço, +, enviar) não se perde
  if(d.u!==undefined||d.adjinp!==undefined) renderQuote(); });
document.addEventListener('focusin',e=>{ if(e.target.dataset&&e.target.dataset.q!==undefined) e.target.select(); });
const ro=new ResizeObserver(()=>document.documentElement.style.setProperty('--m-top',document.querySelector('.kgm-wa-topbar').offsetHeight+'px')); ro.observe(document.querySelector('.kgm-wa-topbar'));

/* ---------- início ---------- */
(async()=>{
  renderQuote(); search();
  await openDB();
  try{ if(db){ const r=db.transaction('fotos').objectStore('fotos').openCursor(); await new Promise(res=>{ r.onsuccess=()=>{ const c=r.result; if(c){ fotos.set(c.key,c.value); c.continue(); } else res(); }; r.onerror=res; }); } }catch(e){}
  try{ const bb=await idbGet('kv','b2b'); if(bb&&typeof bb==='object') b2b=new Map(Object.entries(bb)); b2bAt=(await idbGet('kv','b2bAt'))||''; }catch(e){}
  try{ const cc=await idbGet('kv','cat'); if(cc&&typeof cc==='object') cat=new Map(Object.entries(cc)); const fr=await idbGet('kv','fotoRef'); if(fr&&typeof fr==='object') fotoRef=new Map(Object.entries(fr)); }catch(e){}
  rebuildProducts();
  renderPhotoBar();
  const list=await idbGet('kv','pe'), m=await idbGet('kv','meta');
  if(list&&list.length&&m) setData(list,m); else { paintTable(); renderQuote(); search(); }
  renderCloud();

  // Nada de baixar nem perguntar durante a abertura, para ela não engasgar
  const ab = window.VDAbertura || { pronto(){ $('m-splash')?.remove(); }, aoFim(f){ f(); } }; // sem o abertura.js, o app abre direto
  ab.pronto();
  ab.aoFim(() => { cloudPull(false); setTimeout(checkShareWait, 300); });
})();
}
