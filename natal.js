/* 🎄 Mensagens de fim de ano: um texto diferente para cada cliente, enviado um a um pelo próprio WhatsApp.
   O app só abre a conversa com o texto pronto; quem toca em enviar é a pessoa. Nada sai deste celular. */
{
const A=window.COP_api, $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='copc_natal';

/* Cada mensagem = saudação + abertura (a) + miolo (b) + fecho (c). Qualquer abertura combina com qualquer miolo e fecho do mesmo estilo.
   Textos sem gênero: servem para homem, mulher ou empresa. */
const STYLES={
 parceria:{ nome:'🤝 Parceria', g:['oi','ola','hora','tudo'],
  a:['Hoje a mensagem não é de orçamento nem de pedido.','Passei aqui só para deixar um abraço de fim de ano.','Antes de o ano acabar, eu queria falar com você.','Dei uma pausa na correria para te escrever.','O ano passou voando e eu não podia deixar de te mandar um recado.'],
  b:['Sua confiança fez diferença no meu trabalho este ano. Agradeço muito por isso.','Foi muito bom atender você em 2026. Cada conversa valeu a pena.','Agradeço pela parceria do dia a dia e por contar comigo quando precisou.','Se o meu ano foi bom, você tem parte nisso. Agradeço de verdade.','Trabalhar com gente como você deixa tudo mais leve. Valeu pela parceria!'],
  c:['Um Feliz Natal para você e sua família! 🎄','Que o seu Natal seja de paz, mesa farta e casa cheia. 🎅','Desejo a você e aos seus um Natal tranquilo e cheio de alegria. ✨','Aproveite o descanso com quem você ama. Feliz Natal! 🎁','Que não falte saúde nem motivo para sorrir neste Natal. Boas festas! 🌟'] },
 amiga:{ nome:'😊 Amiga', g:['oi','eai','tudo','hora'],
  a:['Vim só te dar um abraço, mesmo que seja por aqui.','Hoje é dia de lembrar de quem a gente gosta de ter por perto.','Parei um minutinho para te desejar coisa boa.','Deixa o trabalho para depois, que hoje o assunto é outro.','Mensagem rápida, mas de coração.'],
  b:['Tomara que a mesa esteja boa e a conversa melhor ainda.','Espero que você consiga descansar, rir bastante e esquecer o relógio.','Que a casa fique cheia de gente querida e o celular fique de lado.','Você merece uns dias de sossego depois de um ano tão corrido.','Que venha muita risada, comida boa e zero preocupação.'],
  c:['Feliz Natal para você e toda a turma aí! 🎄','Um Natal daqueles bem gostosos para você e sua família. 🎅','Feliz Natal! E guarda um pedaço de rabanada para mim. 😄','Abraço grande e um ótimo Natal! 🎁','Tudo de bom para você e para os seus neste Natal! ❤️'] },
 formal:{ nome:'👔 Formal', g:['ola.','hora.','vai'],
  a:['Escrevo para registrar meus votos de fim de ano.','Com a chegada do Natal, gostaria de deixar uma mensagem a você e à sua equipe.','Encerramos mais um ano de trabalho, e este é um bom momento para agradecer.','Neste fim de ano, faço questão de enviar meus cumprimentos.','Aproveito esta data para expressar meu reconhecimento.'],
  b:['Agradeço a confiança depositada em meu atendimento ao longo de 2026.','Foi uma satisfação atender a sua empresa durante este ano.','A sua parceria é muito importante, e espero continuar à disposição.','Agradeço a atenção e o respeito presentes em cada contato.','Contar com clientes como você dá sentido ao meu trabalho.'],
  c:['Desejo a você, à sua família e à sua equipe um Feliz Natal.','Receba meus votos de um Natal de paz, saúde e união.','Que o Natal traga serenidade e bons momentos ao lado de quem importa.','Um Natal feliz e um merecido descanso a todos.','Boas festas a você e a todos que caminham ao seu lado.'] },
 curta:{ nome:'⚡ Curta', junto:1, g:['oi','ola','hora','eai'],
  a:['Passando rapidinho.','Só um recado de Natal.','Hoje é só para desejar coisa boa.','Um abraço daqui para você.','Lembrei de você hoje.'],
  b:['Muita paz e saúde aí na sua casa.','Que seja um dia leve e feliz.','Bom descanso com a família.','Muita alegria para você e os seus.','Que a mesa seja farta e a noite, tranquila.'],
  c:['Feliz Natal! 🎄','Um ótimo Natal! 🎅','Feliz Natal e boas festas! ✨','Tenha um lindo Natal! 🎁','Natal abençoado! 🌟'] },
 fe:{ nome:'🙏 Com fé', g:['oi','ola','hora','tudo'],
  a:['Hoje celebramos o nascimento de Jesus, e lembrei de você.','O Natal me faz parar e agradecer pelas pessoas que Deus coloca no caminho.','Queria te deixar uma palavra de fé neste Natal.','Mais um ano que Deus nos permitiu viver e trabalhar.','Neste tempo de Natal, coloquei você e sua família nas minhas orações.'],
  b:['Que a paz do menino Jesus entre na sua casa e fique por lá o ano inteiro.','Que Deus abençoe seu lar, seu trabalho e cada pessoa que você ama.','Que não falte fé nos dias difíceis nem gratidão nos dias bons.','Que o amor de Deus renove suas forças e guie os seus passos.','Que Ele cuide da sua saúde e abra boas portas para você.'],
  c:['Um santo e feliz Natal! 🙏','Feliz Natal, com a bênção de Deus! ✨','Um Natal abençoado para você e sua família. 🎄','Fique com Deus e tenha um lindo Natal. 🌟','Deus te abençoe. Feliz Natal! ❤️'] },
 anonovo:{ nome:'🎆 Ano Novo', g:['oi','ola','hora','tudo'],
  a:['2026 está indo embora, e eu quis te mandar um recado antes da virada.','Falta pouco para começar um ano novinho.','Fim de ano é hora de agradecer e de fazer planos.','Passei para te desejar uma ótima virada.','Mais um ano na conta, e que ano!'],
  b:['Agradeço por ter feito parte do meu 2026.','Que os seus planos saiam do papel e deem muito certo.','Que venham bons negócios, boas notícias e tempo para a família.','Que você comece o ano com saúde, energia e vontade de crescer.','Pode continuar contando comigo no que precisar.'],
  c:['Feliz 2027! 🎆','Um 2027 de muitas conquistas para você e sua família! 🥂','Que 2027 seja o seu melhor ano até aqui. ✨','Feliz Ano Novo para você e todos aí! 🎉','Nos falamos em 2027. Boa virada! 🙌'] }
};
const MIX=['parceria','amiga','formal','curta'];   // "Misturado" deixa fé e Ano Novo para quem escolher
const pick=l=>l[Math.floor(Math.random()*l.length)];
const daypart=()=>{ const h=new Date().getHours(); return h>=5&&h<12?'Bom dia':h>=12&&h<18?'Boa tarde':'Boa noite'; };
function greet(k,n){ const d=daypart(), v=n?', '+n:''; return {oi:`Oi${v}!`, ola:`Olá${v}!`, hora:`${d}${v}!`, eai:`E aí${v}!`, tudo:n?`${n}, tudo bem?`:'Oi, tudo bem?', 'ola.':`Olá${v}.`, 'hora.':`${d}${v}.`, vai:n?`${n}, como vai?`:'Olá, como vai?'}[k]; }

const blank=()=>({id:'',n:'',t:'',m:null,text:'',edit:false,ask:false});
let S={style:'mix',sign:null,first:false,clients:[],used:{},log:[],cur:blank()};
try{ const o=JSON.parse(localStorage.getItem(KEY)||'null'); if(o&&typeof o==='object') S={...S,...o,cur:{...blank(),...(o.cur||{})}}; }catch(e){}
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} };
if(S.sign==null){ try{ S.sign=(JSON.parse(localStorage.getItem('copc_settings')||'{}').sellerName)||''; }catch(e){ S.sign=''; } }

const shown=new Set();   // o que já apareceu no 🎲 desta vez, para não voltar logo
const keyOf=m=>`${m.s}.${m.a}.${m.b}.${m.c}`;
/* Escolhe a combinação ainda não enviada cujas frases foram menos usadas: as mensagens seguidas saem o mais diferentes possível. */
function draw(){
  const list=S.style==='mix'?MIX:[S.style], n={}, last=S.cur.m, sent=S.log[S.log.length-1];
  S.log.forEach(k=>{ const [s,a,b,c]=k.split('.'); n[s]=(n[s]||0)+1; ['a'+a,'b'+b,'c'+c].forEach(p=>n[s+p]=(n[s+p]||0)+1); });
  const cand=(skipUsed,skipShown)=>{ let best=[],min=1e9;
    for(const s of list){ const T=STYLES[s]; T.a.forEach((_,a)=>T.b.forEach((_,b)=>T.c.forEach((_,c)=>{ const k=`${s}.${a}.${b}.${c}`;
      if(skipUsed&&S.used[k]||skipShown&&shown.has(k)) return;
      let v=(S.used[k]||0)*50+(n[s]||0)*.6+3*((n[s+'a'+a]||0)+(n[s+'b'+b]||0)+(n[s+'c'+c]||0));
      for(const r of [last&&keyOf(last),sent]) if(r){ const p=r.split('.'); if(p[0]===s) v+=(list.length>1?4:0)+(+p[1]===a?6:0)+(+p[2]===b?6:0)+(+p[3]===c?6:0); }
      if(v<min-1e-9){ min=v; best=[k]; } else if(v<min+1e-9) best.push(k); }))); }
    return best; };
  let l=cand(true,true); if(!l.length){ shown.clear(); l=cand(true,false); } if(!l.length) l=cand(false,false);
  const [s,a,b,c]=pick(l).split('.'), gs=STYLES[s].g.filter(g=>!last||g!==last.g);
  shown.add(pickKey(s,a,b,c)); return {s,a:+a,b:+b,c:+c,g:pick(gs)};
}
const pickKey=(s,a,b,c)=>`${s}.${a}.${b}.${c}`;
const callName=n=>{ n=String(n||'').trim().replace(/\s+/g,' '); return S.first?n.split(' ')[0]:n; };
function compose(m,n){ const T=STYLES[m.s], g=greet(m.g,callName(n)), sig=S.sign.trim();
  const body=T.junto?`${g} ${T.a[m.a]} ${T.b[m.b]} ${T.c[m.c]}`:`${g} ${T.a[m.a]}\n\n${T.b[m.b]}\n\n${T.c[m.c]}`;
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
  $('m-nt-styles').innerHTML=[['mix','🎲 Misturado'],...Object.entries(STYLES).map(([k,v])=>[k,v.nome])].map(([k,l])=>`<button type="button" class="m-nt-chip${S.style===k?' on':''}" aria-pressed="${S.style===k}" data-nt-style="${k}">${l}</button>`).join('');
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
