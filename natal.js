/* 🎄 Mensagens de fim de ano: um texto diferente para cada cliente, enviado um a um pelo próprio WhatsApp.
   O app só abre a conversa com o texto pronto; quem toca em enviar é a pessoa. Nada sai deste celular. */
{
const A=window.COP_api, $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='copc_natal';

/* Cada mensagem = saudação + abertura (a) + agradecimento (b) + 2027 e apoio (d) + fecho (c). Dentro do estilo, qualquer parte combina com qualquer outra.
   Todas agradecem a parceria e a dedicação, desejam um 2027 melhor e oferecem apoio (pedido do Lucas, 24/12/2026). Textos sem gênero. */
const STYLES={
 cliente:{ nome:'🤝 Parceria', g:['oi','ola','hora','tudo'],
  a:['O ano está terminando e eu não podia deixar de te agradecer.','2026 foi um ano de muito trabalho, e você fez parte dele.','Antes de fechar o ano, quero te deixar uma mensagem.','Fim de ano é hora de reconhecer quem caminhou com a gente.','Mais um ano de trabalho chega ao fim, e lembrei de você.','Passei para agradecer pelo ano que tivemos.'],
  b:['Agradeço pela parceria e pela dedicação que você coloca nos negócios.','Sua parceria foi muito importante, e é bonito ver a sua dedicação ao que faz.','Valeu pela confiança, pela parceria e pelo empenho em cada negócio que fizemos.','Agradeço pela parceria, por cada negócio e pela dedicação com que você trabalha.','É uma satisfação ter a sua parceria e acompanhar de perto a sua dedicação.','Meu agradecimento pela parceria neste ano e pelo seu esforço no dia a dia dos negócios.'],
  d:['Que 2027 seja um ano ainda melhor, com novos desafios e boas conquistas. Conte sempre com o meu apoio!','Que venha 2027, com novos desafios e muitos negócios. Estarei aqui para apoiar você no que precisar.','Desejo um 2027 melhor em tudo. Nos novos desafios, você pode contar comigo.','2027 vai trazer desafios novos, e quero estar ao seu lado em cada um deles. Que seja um grande ano!','Que os desafios de 2027 virem bons resultados para você. O meu apoio continua garantido.','Tenho certeza de que 2027 pode ser ainda melhor. Para os novos desafios, meu apoio você já tem.'],
  c:['Um Feliz Natal para você e sua família! 🎄','Feliz Natal e boas festas para você e toda a equipe! 🎅','Desejo a você e aos seus um Natal de paz e saúde. ✨','Aproveite o descanso com quem você ama. Feliz Natal! 🎁','Um ótimo Natal para você e todos aí! 🌟'] },
 formal:{ nome:'👔 Formal', g:['ola.','hora.','vai'],
  a:['Encerramos mais um ano de trabalho, e este é um bom momento para agradecer.','Com a chegada do Natal, gostaria de deixar uma mensagem a você e à sua equipe.','Neste fim de ano, faço questão de enviar meus cumprimentos.','Ao concluir 2026, registro aqui o meu reconhecimento.','Aproveito esta data para expressar minha gratidão.'],
  b:['Agradeço a parceria e a dedicação demonstradas em cada negócio.','A sua confiança e o seu compromisso com o trabalho fizeram diferença ao longo do ano.','Foi uma satisfação atender a sua empresa e contar com uma parceria tão séria.','Agradeço a confiança em meu atendimento e o empenho da sua equipe.','A nossa parceria é motivo de satisfação, assim como a sua dedicação aos negócios.'],
  d:['Que 2027 seja um ano melhor, com novos desafios e bons resultados. Conte com o meu apoio.','Para os desafios de 2027, permaneço à disposição para apoiar a sua empresa.','Desejo que 2027 traga crescimento e novos projetos, e reafirmo o meu apoio em cada etapa.','Que os novos desafios de 2027 se transformem em conquistas. O meu apoio está garantido.','Espero seguir ao seu lado em 2027, contribuindo para um ano ainda melhor.'],
  c:['Desejo a você, à sua família e à sua equipe um Feliz Natal.','Receba meus votos de um Natal de paz, saúde e união.','Um Natal feliz e um merecido descanso a todos.','Boas festas a você e a todos que caminham ao seu lado.','Feliz Natal e excelentes festas.'] },
 curta:{ nome:'⚡ Curta', junto:1, g:['oi','ola','hora','tudo'],
  a:['Passando para agradecer.','Uma mensagem rápida de fim de ano.','O ano está acabando e lembrei de você.','Só um recado de Natal.','Não podia fechar o ano sem falar com você.'],
  b:['Valeu pela parceria e pela dedicação nos negócios!','Agradeço pela confiança e pelo empenho neste ano.','Foi muito bom ter a sua parceria em 2026.','Agradeço por cada negócio que fizemos.','Sua parceria e sua dedicação fizeram diferença.'],
  d:['Que 2027 seja ainda melhor, e conte com o meu apoio.','Que venham os desafios de 2027: estou aqui para apoiar.','Nos novos desafios de 2027, pode contar comigo.','Desejo um 2027 melhor, com o meu apoio de sempre.','Em 2027, seguimos juntos nos novos desafios.'],
  c:['Feliz Natal! 🎄','Um ótimo Natal! 🎅','Feliz Natal e boas festas! ✨','Tenha um lindo Natal! 🎁','Bom Natal para você e sua família! 🌟'] },
 fe:{ nome:'🙏 Com fé', g:['oi','ola','hora','tudo'],
  a:['O Natal me faz parar e agradecer pelas pessoas que Deus coloca no caminho.','Mais um ano que Deus nos permitiu viver e trabalhar.','Neste tempo de Natal, quero agradecer a Deus e a você.','Chegamos ao fim de mais um ano, com a graça de Deus.','Celebrar o nascimento de Jesus também é tempo de gratidão.'],
  b:['Agradeço pela parceria e pela dedicação que você coloca nos negócios.','Sua confiança e seu esforço foram uma bênção neste ano de trabalho.','Valeu pela parceria e pela seriedade em cada negócio.','Agradeço pela confiança no meu trabalho e pelo seu empenho.','Ter a sua parceria em 2026 foi motivo de alegria.'],
  d:['Que Deus prepare um 2027 ainda melhor. Nos novos desafios, conte com o meu apoio.','Que Ele abra boas portas em 2027 e dê força para os novos desafios. Estarei aqui para apoiar.','Que 2027 venha com saúde, trabalho e novos desafios vencidos. Pode contar comigo.','Que a mão de Deus guie os seus negócios em 2027. O meu apoio você já tem.','Que em 2027 não falte fé para os novos desafios, nem o meu apoio no que precisar.'],
  c:['Um santo e feliz Natal! 🙏','Feliz Natal, com a bênção de Deus! ✨','Um Natal abençoado para você e sua família. 🎄','Fique com Deus e tenha um lindo Natal. 🌟','Deus abençoe você e os seus. Feliz Natal! 🙌'] },
 anonovo:{ nome:'🎆 Ano Novo', g:['oi','ola','hora','tudo'],
  a:['2026 está indo embora, e eu quis falar com você antes da virada.','Falta pouco para começar um ano novinho.','Fim de ano é hora de agradecer e de fazer planos.','Passei para te desejar uma ótima virada.','Mais um ano na conta, com muito trabalho.'],
  b:['Agradeço pela parceria e pela dedicação nos negócios.','Valeu pela confiança e por cada negócio que fizemos.','Sua parceria e seu empenho fizeram diferença no meu ano.','Agradeço pela confiança no meu trabalho e pela seriedade de sempre.','Foi muito bom ter a sua parceria e ver a sua dedicação.'],
  d:['Que 2027 seja um ano melhor, de novos desafios e boas conquistas. Conte com o meu apoio!','Que os planos para 2027 saiam do papel. Nos novos desafios, pode contar comigo.','Que venham os desafios de 2027: estarei aqui para apoiar você.','Desejo um 2027 de crescimento e bons negócios, com o meu apoio em cada desafio.','2027 pede novos desafios, e quero enfrentar cada um ao seu lado.'],
  c:['Feliz Ano Novo! 🎆','Boa virada para você e sua família! 🥂','Um ótimo Ano Novo para você e toda a equipe! ✨','Feliz Ano Novo para você e todos aí! 🎉','Muita saúde e uma linda virada! 🙌'] }
};
const PARTS=['a','b','d','c'];
const pick=l=>l[Math.floor(Math.random()*l.length)];
const daypart=()=>{ const h=new Date().getHours(); return h>=5&&h<12?'Bom dia':h>=12&&h<18?'Boa tarde':'Boa noite'; };
function greet(k,n){ const d=daypart(), v=n?', '+n:''; return {oi:`Oi${v}!`, ola:`Olá${v}!`, hora:`${d}${v}!`, eai:`E aí${v}!`, tudo:n?`${n}, tudo bem?`:'Oi, tudo bem?', 'ola.':`Olá${v}.`, 'hora.':`${d}${v}.`, vai:n?`${n}, como vai?`:'Olá, como vai?'}[k]; }

const blank=()=>({id:'',n:'',t:'',m:null,text:'',edit:false,ask:false});
let S={v:2,style:'cliente',sign:null,first:false,clients:[],used:{},log:[],cur:blank()};
try{ const o=JSON.parse(localStorage.getItem(KEY)||'null'); if(o&&typeof o==='object') S={...S,v:0,...o,cur:{...blank(),...(o.cur||{})}}; }catch(e){}
if(S.v!==2||!STYLES[S.style]){ // textos novos (24/12): zera só a contagem de frases; clientes e enviados ficam
  S.v=2; S.style='cliente'; S.used={}; S.log=[]; S.cur.m=null; if(!S.cur.ask&&!S.cur.edit) S.cur.text=''; }
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} };
if(S.sign==null){ try{ S.sign=(JSON.parse(localStorage.getItem('copc_settings')||'{}').sellerName)||''; }catch(e){ S.sign=''; } }

const shown=new Set();   // o que já apareceu no 🎲 desta vez, para não voltar logo
const keyOf=m=>[m.s,...PARTS.map(p=>m[p])].join('.');
/* Escolhe a combinação ainda não enviada cujas frases foram menos usadas: as mensagens seguidas saem o mais diferentes possível. */
function draw(){
  const s=S.style, T=STYLES[s], n={}, last=S.cur.m, near=[last&&keyOf(last),S.log[S.log.length-1]].filter(Boolean).map(k=>k.split('.')).filter(k=>k[0]===s);
  S.log.forEach(k=>{ const p=k.split('.'); if(p[0]===s) PARTS.forEach((x,i)=>{ n[x+p[i+1]]=(n[x+p[i+1]]||0)+1; }); });
  const all=PARTS.reduce((l,x)=>l.flatMap(k=>T[x].map((_,i)=>[...k,i])),[[]]);
  const cand=(skipUsed,skipShown)=>{ let best=[],min=1e9;
    for(const q of all){ const k=s+'.'+q.join('.'); if(skipUsed&&S.used[k]||skipShown&&shown.has(k)) continue;
      let v=(S.used[k]||0)*500; PARTS.forEach((x,i)=>{ v+=3*(n[x+q[i]]||0); for(const p of near) if(+p[i+1]===q[i]) v+=60; });
      if(v<min){ min=v; best=[q]; } else if(v===min) best.push(q); }
    return best; };
  let l=cand(true,true); if(!l.length){ shown.clear(); l=cand(true,false); } if(!l.length) l=cand(false,false);
  const q=pick(l), m={s,g:pick(T.g.filter(g=>!last||g!==last.g))}; PARTS.forEach((x,i)=>{ m[x]=q[i]; });
  shown.add(keyOf(m)); return m;
}
const callName=n=>{ n=String(n||'').trim().replace(/\s+/g,' '); return S.first?n.split(' ')[0]:n; };
function compose(m,n){ const T=STYLES[m.s], g=greet(m.g,callName(n)), sig=S.sign.trim();
  const body=T.junto?`${g} ${T.a[m.a]} ${T.b[m.b]} ${T.d[m.d]} ${T.c[m.c]}`:`${g} ${T.a[m.a]}\n\n${T.b[m.b]}\n\n${T.d[m.d]}\n\n${T.c[m.c]}`;
  return body+(sig?`\n\n${sig}`:''); }
const fresh=()=>{ const c=S.cur; c.m=draw(); c.edit=false; c.text=compose(c.m,c.n); };
const recompose=()=>{ const c=S.cur; if(c.m&&!c.edit) c.text=compose(c.m,c.n); };

/* ---------- telefone e leitura da lista ---------- */
function phone(v){ let d=String(v||'').replace(/\D/g,'').replace(/^0+/,''); if(d.length===10||d.length===11) d='55'+d; return (d.length===12||d.length===13)&&d.startsWith('55')||/^\s*\+/.test(String(v))&&d.length>=8&&d.length<=15?d:''; }
const showPhone=t=>{ const m=/^55(\d\d)(\d{4,5})(\d{4})$/.exec(t); return m?`(${m[1]}) ${m[2]}-${m[3]}`:t?'+'+t:''; };
const unq=s=>s.trim().replace(/^"(.*)"$/,'$1').replace(/""/g,'"').trim();
function parseVcf(txt){ return txt.replace(/\r?\n[ \t]/g,'').split(/BEGIN:VCARD/i).slice(1).map(c=>{ const L=c.split(/\r?\n/), un=s=>s.replace(/\\([,;\\])/g,'$1').trim();
  const f=L.find(l=>/^(item\d+\.)?FN[;:]/i.test(l)), o=L.find(l=>/^(item\d+\.)?ORG[;:]/i.test(l)), tel=L.filter(l=>/^(item\d+\.)?TEL[;:]/i.test(l)); const val=l=>l?un(l.slice(l.indexOf(':')+1)).replace(/;+$/,''):'';
  const all=tel.map(l=>({c:/cell|iphone|mobile/i.test(l),p:phone(val(l).replace(/^tel:/i,''))})).filter(x=>x.p); const p=(all.find(x=>x.c)||all[0]||{}).p||'';
  return {n:val(f)||val(o),t:p}; }).filter(x=>x.n||x.t); }
function parseList(txt){
  txt=String(txt||'').replace(/^\uFEFF/,''); if(/BEGIN:VCARD/i.test(txt)) return parseVcf(txt);
  const L=txt.split(/\r?\n/).filter(l=>l.trim()); if(!L.length) return [];
  const sep=[';','\t',','].find(s=>L[0].split(s).length>1); 
  if(sep){ const h=L[0].split(sep).map(x=>unq(x).toLowerCase()); const iN=h.findIndex(x=>/^(nome|cliente|raz[aã]o social|contato|name)\b/.test(x)), iT=h.findIndex(x=>/whats|telefone|celular|fone|phone/.test(x));
    if(iN>=0) return L.slice(1).map(l=>{ const c=l.split(sep).map(unq); return {n:c[iN]||'',t:iT>=0?phone(c[iT]):''}; }).filter(x=>x.n||x.t); }
  return L.map(l=>{ const m=/\+?\(?\d[\d\s().\-]{6,}\d/.exec(l); const t=m?phone(m[0]):''; let n=(m?l.replace(m[0],' '):l).replace(/["\t;|]+/g,' ').replace(/^[\s,\-–•*:]+|[\s,\-–:]+$/g,'').replace(/^\d{1,3}[.)]\s+/,'').replace(/\s+/g,' ').trim(); return {n,t,bad:!!m&&!t}; }).filter(x=>x.n||x.t);
}
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const same=(x,y)=>x.t&&y.t?x.t===y.t:!!norm(x.n)&&norm(x.n)===norm(y.n);
function addAll(rows){ let add=0,dup=0,bad=0; const phones=new Set(S.clients.map(c=>c.t).filter(Boolean)), bare=new Set(S.clients.filter(c=>!c.t).map(c=>norm(c.n)));
  rows.forEach((r,i)=>{ if(r.t?phones.has(r.t):bare.has(norm(r.n))){ dup++; return; } if(r.bad) bad++; r.t?phones.add(r.t):bare.add(norm(r.n)); S.clients.push({id:Date.now().toString(36)+i+Math.random().toString(36).slice(2,5),n:r.n.slice(0,80),t:r.t,at:0}); add++; });
  if(!S.cur.id&&!S.cur.n&&!S.cur.t&&!S.cur.edit) next(); save(); paint();
  A.toast(add?`✅ ${add} cliente${add>1?'s':''} na lista${dup?` · ${dup} já estava${dup>1?'m':''}`:''}${bad?` · ${bad} com número sem DDD`:''}`:dup?'Esses clientes já estão na lista':'Não achei nenhum nome ou telefone',!add&&!dup); return add; }

/* ---------- fila ---------- */
const waiting=()=>S.clients.filter(c=>!c.at);
function load(c){ S.cur={...blank(),id:c?c.id:'',n:c?c.n:'',t:c?c.t:'',m:S.cur.m}; fresh(); }
function next(afterId){ const w=waiting(), i=afterId?S.clients.findIndex(c=>c.id===afterId):-1; load(S.clients.slice(i+1).find(c=>!c.at)||w[0]||null); }
function sent(){ const c=S.cur, k=c.m?keyOf(c.m):''; if(k){ S.used[k]=(S.used[k]||0)+1; S.log.push(k); }
  let r=S.clients.find(x=>x.id===c.id); if(!r&&(c.n||c.t)){ r=S.clients.find(x=>!x.at&&same(x,c)); if(!r){ r={id:Date.now().toString(36),n:c.n,t:c.t}; S.clients.push(r); } }
  if(r){ r.n=c.n; r.t=c.t; r.at=Date.now(); r.k=k; } next(r&&r.id); save(); paint(); A.toast(waiting().length?'✅ Marcada. Próximo cliente pronto':'✅ Marcada como enviada'); }

/* ---------- tela ---------- */
const hm=t=>{ const d=new Date(t), p=n=>String(n).padStart(2,'0'); return `${d.toDateString()===new Date().toDateString()?'hoje':p(d.getDate())+'/'+p(d.getMonth()+1)} ${p(d.getHours())}:${p(d.getMinutes())}`; };
function links(){ const c=S.cur, e=$('m-nt-wa'); e.href=`https://wa.me/${c.t}?text=${encodeURIComponent(c.text)}`; e.classList.toggle('off',!c.text.trim());
  e.textContent=c.t?'🟢 Abrir a conversa no WhatsApp':'🟢 Abrir WhatsApp e escolher o contato';
  const old=S.clients.find(x=>x.at&&x.id!==c.id&&same(x,c)); $('m-nt-old').hidden=!old; if(old) $('m-nt-old').textContent=`⚠️ Este cliente já recebeu (${hm(old.at)})`; }
function paint(){
  const c=S.cur, w=waiting(), done=S.clients.filter(x=>x.at);
  $('m-nt-styles').innerHTML=Object.entries(STYLES).map(([k,v])=>[k,v.nome]).map(([k,l])=>`<button type="button" class="m-nt-chip${S.style===k?' on':''}" aria-pressed="${S.style===k}" data-nt-style="${k}">${l}</button>`).join('');
  if(document.activeElement!==$('m-nt-name')) $('m-nt-name').value=c.n; if(document.activeElement!==$('m-nt-phone')) $('m-nt-phone').value=showPhone(c.t);
  $('m-nt-text').value=c.text; $('m-nt-sign').value=S.sign; $('m-nt-first').checked=S.first;
  $('m-nt-ask').hidden=!c.ask; $('m-nt-acts').hidden=c.ask; $('m-nt-ask-q').textContent=`Enviou para ${c.n||showPhone(c.t)||'o cliente'}?`;
  $('m-nt-skip').hidden=!c.id||w.length<2;
  const today=done.filter(x=>new Date(x.at).toDateString()===new Date().toDateString()).length;
  $('m-nt-count').textContent=S.clients.length?`${done.length} de ${S.clients.length} enviadas${today?` · ${today} hoje`:''}`:'Nenhum cliente na lista';
  $('m-nt-bar').style.width=S.clients.length?100*done.length/S.clients.length+'%':'0';
  const row=x=>`<div class="m-nt-row${x.id===c.id?' cur':''}${x.at?' done':''}"><button type="button" class="m-nt-pick" data-nt-pick="${x.id}"${x.at?' disabled':''}><b>${esc(x.n||showPhone(x.t))}</b><small>${x.at?'✅ Enviada '+hm(x.at):x.t?esc(showPhone(x.t)):'sem número: escolhe no WhatsApp'}</small></button>${x.at?`<button type="button" class="m-nt-x" data-nt-undo="${x.id}" aria-label="Voltar para a fila">↩️</button>`:`<button type="button" class="m-nt-x" data-nt-del="${x.id}" aria-label="Tirar da lista">✕</button>`}</div>`;
  $('m-nt-list').innerHTML=[...w,...done.sort((a,b)=>b.at-a.at)].map(row).join('');
  $('m-nt-again').hidden=!done.length; $('m-nt-wipe').hidden=!S.clients.length; links();
}
$('m-nt-styles').onclick=e=>{ const b=e.target.closest('[data-nt-style]'); if(!b) return; S.style=b.dataset.ntStyle; shown.clear(); S.cur.ask=false; fresh(); save(); paint(); };
$('m-nt-name').oninput=e=>{ const c=S.cur, old=callName(c.n); c.n=e.target.value; if(c.edit){ const nw=callName(c.n); if(old&&nw&&c.text.includes(old)) c.text=c.text.replace(old,()=>nw); } else recompose(); $('m-nt-text').value=c.text; links(); save(); };
$('m-nt-phone').oninput=e=>{ S.cur.t=phone(e.target.value); links(); save(); };
$('m-nt-phone').onblur=e=>{ if(e.target.value.trim()&&!S.cur.t) A.toast('Número incompleto: coloque o DDD',true); };
$('m-nt-text').oninput=e=>{ S.cur.text=e.target.value; S.cur.edit=true; links(); save(); };
$('m-nt-sign').oninput=e=>{ S.sign=e.target.value; recompose(); $('m-nt-text').value=S.cur.text; links(); save(); };
$('m-nt-first').onchange=e=>{ S.first=e.target.checked; recompose(); save(); paint(); };
$('m-nt-new').onclick=()=>{ fresh(); save(); paint(); };
$('m-nt-wa').onclick=e=>{ if(!S.cur.text.trim()){ e.preventDefault(); return; } S.cur.ask=true; save(); setTimeout(paint,400); };
$('m-nt-copy').onclick=async()=>{ try{ await navigator.clipboard.writeText(S.cur.text); }catch(e){ const t=$('m-nt-text'); t.focus(); t.select(); let ok=false; try{ ok=document.execCommand('copy'); }catch(_){} t.blur(); if(!ok){ A.toast('Não deu para copiar: segure o texto e toque em Copiar',true); return; } } S.cur.ask=true; save(); paint(); A.toast('📋 Copiada. Cole na conversa do cliente'); };
$('m-nt-yes').onclick=sent; $('m-nt-no').onclick=()=>{ S.cur.ask=false; save(); paint(); };
$('m-nt-skip').onclick=()=>{ next(S.cur.id); save(); paint(); };
$('m-nt-add').onclick=()=>{ if(addAll(parseList($('m-nt-paste').value))) $('m-nt-paste').value=''; };
$('m-nt-file-btn').onclick=()=>$('m-nt-file').click();
$('m-nt-file').onchange=async e=>{ const f=e.target.files[0]; e.target.value=''; if(f) addAll(parseList(await f.text())); };
$('m-nt-list').onclick=e=>{ const p=e.target.closest('[data-nt-pick]'), d=e.target.closest('[data-nt-del]'), u=e.target.closest('[data-nt-undo]'); if(!p&&!d&&!u) return;
  if(p){ load(S.clients.find(c=>c.id===p.dataset.ntPick)); save(); paint(); $('m-nt-card').scrollIntoView({block:'start',behavior:'smooth'}); return; }
  if(d){ S.clients=S.clients.filter(c=>c.id!==d.dataset.ntDel); if(S.cur.id===d.dataset.ntDel) next(); }
  if(u) S.clients.find(c=>c.id===u.dataset.ntUndo).at=0;
  save(); paint(); };
function twice(b,msg,fn){ const txt=b.textContent; let t=0; b.onclick=()=>{ if(!t){ b.textContent=msg; t=setTimeout(()=>{ t=0; b.textContent=txt; },4000); return; } clearTimeout(t); t=0; b.textContent=txt; fn(); save(); paint(); }; }
twice($('m-nt-again'),'Toque de novo: todos voltam para a fila',()=>{ S.clients.forEach(c=>c.at=0); next(); });
twice($('m-nt-wipe'),'Toque de novo para apagar a lista',()=>{ S.clients=[]; load(null); });
if(!S.cur.text) fresh(); save(); paint();
window.COP_natal={STYLES,parseList,compose,state:()=>S};
}
