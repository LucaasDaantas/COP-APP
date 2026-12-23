/* 📊 Cotação enviada → follow-up no Kanban do computador, passando pela nuvem já trancada.
   Tranca: chave pública do computador (ECDH P-256) + AES-GCM. Só o computador consegue abrir; nem este celular abre depois. */
{
const A=window.COP_api;
const get=(k,d)=>{ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } };
const put=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
let box=get('copc_kb',{});      // {id:{rev,st:'fila'|'nuvem'|'ok'|'venceu'|'apagar',at,body}}
let busy=false, again=false;
const on=()=>get('copc_kb_on',false)===true;
const b64=u=>{ let s=''; for(const c of new Uint8Array(u)) s+=String.fromCharCode(c); return btoa(s); };
async function lock(jwk,obj,aad){
  const S=crypto.subtle, C={name:'ECDH',namedCurve:'P-256'};
  const pub=await S.importKey('jwk',jwk,C,false,[]), me=await S.generateKey(C,true,['deriveBits']);
  const bits=await S.deriveBits({name:'ECDH',public:pub},me.privateKey,256);
  const hk=await S.importKey('raw',bits,'HKDF',false,['deriveKey']);
  const key=await S.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:new TextEncoder().encode('cop-cotacao-v1')},hk,{name:'AES-GCM',length:256},false,['encrypt']);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await S.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(aad)},key,new TextEncoder().encode(JSON.stringify(obj)));
  return JSON.stringify({k:b64(await S.exportKey('raw',me.publicKey)),i:b64(iv),c:b64(ct)});
}
// só o que o Kanban usa: sem foto, sem telefone, sem CPF/CNPJ
function pack(s){ const D=window.KGMCopilotoDefaults, q=s.quote; return { v:1, id:s.id, at:s.at, empresa:q.company||'', solicitante:q.requester||'',
  itens:s.items.map((i,n)=>({c:i.codigo||'',n:i.name,q:i.qty,p:Number(s.units[n])||0})), total:D.parsePriceBRL(s.total)||0,
  desc:Number(q.discount)||0, frete:D.parsePriceBRL(q.shipping)||0, pag:q.payment||'', formas:q.paymentMethods||[] }; }
const save=()=>put('copc_kb',box);
function queue(s){ if(!on()||!A.cloudKey()) return; box[s.id]={rev:s.at,st:'fila',at:new Date().toISOString(),body:pack(s)}; save(); flush(); }
// excluída no celular antes de o computador buscar: sai da nuvem também
function forget(id){ const b=box[id]; if(!b) return; if(b.st==='ok') delete box[id]; else box[id]={rev:b.rev,st:'apagar',at:b.at}; save(); flush(); }
async function flush(){
  if(!A.cloudKey()||!Object.keys(box).length) return; if(busy){ again=true; return; } busy=true;
  try{
    const ask=async items=>{ const r=await A.cloudRpc('cop_cot_enviar',{p_dev:A.cloudKey(),p_items:items},20000); if(!r||!r.ok) throw new Error('nuvem'); return r; };
    const waiting=()=>Object.keys(box).filter(id=>box[id].st!=='ok'&&box[id].st!=='venceu');
    if(!waiting().length) return;
    let r=await ask(waiting().map(id=>({id,rev:box[id].rev,...(box[id].st==='apagar'?{del:1}:{})})));
    const apply=()=>{ for(const id of waiting()){ const b=box[id], got=(r.items||{})[id]; if(b.st==='apagar'){ delete box[id]; continue; }
      if(got&&got.rev===b.rev&&!got.bad) { b.st=got.got?'ok':'nuvem'; if(got.got) delete b.body; } else if(b.st==='nuvem'&&!got) b.st='venceu'; else if(b.st!=='venceu') b.st='fila'; } };   // venceu (7 dias sem o computador buscar): não volta para a nuvem sozinha
    apply();
    const go=Object.entries(box).filter(([,b])=>b.st==='fila'&&b.body);
    if(go.length&&r.key){ const items=[]; for(const [id,b] of go) items.push({id,rev:b.rev,d:await lock(r.key,b.body,id+'|'+b.rev)}); r=await ask(items); apply(); }
    const ids=Object.keys(box).sort((a,b)=>box[a].at<box[b].at?1:-1); ids.slice(80).forEach(id=>{ if(box[id].st==='ok') delete box[id]; });
    save();
  }catch(e){} // sem internet: fica na fila e tenta de novo
  finally{ busy=false; paint(); if(again){ again=false; flush(); } }
}
function label(id){ const b=box[id]; if(!b||b.st==='apagar') return ''; return b.st==='ok'?'<small class="m-kb-st ok">📊 No Kanban do computador</small>':b.st==='venceu'?`<button type="button" class="m-kb-re" data-kbre="${id}">⚠️ O computador não buscou em 7 dias. Mandar de novo</button>`:b.st==='nuvem'?'<small class="m-kb-st">☁️ Esperando o computador buscar</small>':'<small class="m-kb-st">📶 Vai para o Kanban quando tiver internet</small>'; }
function paint(){ document.querySelectorAll('[data-kbst]').forEach(e=>{ e.innerHTML=label(e.dataset.kbst); }); }
const t=document.getElementById('m-kb-on');
if(t){ t.checked=on(); t.onchange=()=>{ put('copc_kb_on',t.checked); if(!t.checked){ Object.keys(box).forEach(id=>{ if(box[id].st!=='ok') box[id]={rev:box[id].rev,st:'apagar',at:box[id].at}; }); save(); flush(); } A.toast(t.checked?'📊 Ligado: as próximas cotações enviadas vão para o Kanban':'Desligado. O que ainda estava na nuvem foi apagado.'); }; }
document.addEventListener('click',e=>{ const r=e.target.closest('[data-kbre]'); if(r&&box[r.dataset.kbre]){ box[r.dataset.kbre].st='fila'; save(); flush(); } });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') flush(); });
window.addEventListener('online',flush); setInterval(flush,60000);
window.COP_kanban={queue,forget,flush,label}; flush();
}
