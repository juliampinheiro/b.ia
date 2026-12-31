import {createClient} from '@supabase/supabase-js';
import {T} from '../data/i18n.js';
import {TM,PCODE,GROUPS,CITY} from '../data/teams.js';
import {M} from '../data/matches.js';
import {UPDATED,RESULTS,FAIRPLAY,RANKING} from '../data/results.js';
import {ID,ICO,JERSEY,HI,YRS} from '../data/history.js';
import {initGrupos} from './grupos.js';
import {initPerfil,teamName} from './perfil.js';
import {parseAv,avatarURL} from './avatar.js';
import {initJornada} from './jornada.js';

function renderHist(){$('#tline').innerHTML=HI.map((h,i)=>{const o=L=='pt'?0:2;return `<li class="${h[1]?'dark':''}"><div class="ill"><svg viewBox="0 0 64 64" aria-hidden="true">${ICO[i]}</svg></div><div class="cd"><b>${h[0]}</b><h4>${h[2+o]}</h4><p>${h[3+o]}</p></div></li>`}).join('')}
function renderIdols(){
  $('#icards').innerHTML=ID.map(p=>{const x=p[L];return `<article class="pl"><div class="jw">${JERSEY(p.n,p.name)}</div><div class="bd">
   <div class="rl">${x.role}</div><h4>${p.name}</h4><p class="bio">${x.bio}</p>
   <dl>${x.s.map(z=>`<div><dt>${z[0]}</dt><dd>${z[1]}</dd></div>`).join('')}</dl>
   <p class="ct">${L=='pt'?'Copas disputadas':'World Cups played'}</p><div class="cups">${YRS.map(y=>`<span class="${p.cups.includes(y)?'on':''}">${y}</span>`).join('')}</div></div></article>`}).join('');
}
let L='pt',view='list',fav=new Set();
const st={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){};if(k=='bia-fav'||k=='bia-lang')queueSync()}};
try{fav=new Set(JSON.parse(st.get('bia-fav')||'[]'))}catch(e){}
// Prévia da Vercel e computador local: o Google não funciona lá, então o login é simulado e os grupos usam pessoas de exemplo.
const DEMO=/\.vercel\.app$|^localhost$|^127\./.test(location.hostname);
let grp=null,per=null,jr=null;
// Na prévia, ?novo=1 começa do zero, para testar como quem entra pela primeira vez.
const NOVO=DEMO&&/[?&]novo=1/.test(location.search);
if(NOVO)try{['bia-demo-user','bia-demo','bia-demo-prof','bia-demo-gs','bia-going','bia-fav','bia-jr'].forEach(k=>localStorage.removeItem(k));fav.clear()}catch(e){}
// "Vou ao estádio": jogos em que a pessoa vai de verdade (a estrela só salva).
const going=new Set(),pendGo=new Set();let goT=0;
try{JSON.parse(st.get('bia-going')||'[]').forEach(n=>going.add(n))}catch(e){}
const needLogin=()=>(!!sb||DEMO)&&!user;
function demoLogin(){user={id:'demo',email:L=='pt'?'conta de exemplo':'sample account',user_metadata:{full_name:L=='pt'?'Conta Exemplo':'Sample Account'}};pfSt='ok';try{pf=JSON.parse(localStorage.getItem('bia-demo-prof'))}catch(e){pf=null}
  try{localStorage.setItem('bia-demo-user','1');if(!NOVO&&!localStorage.getItem('bia-demo')){localStorage.setItem('bia-demo','1');[1,18,34,64].forEach(n=>{going.add(n);fav.add(n)});[30,37].forEach(n=>fav.add(n));localStorage.setItem('bia-fav',JSON.stringify([...fav]));localStorage.setItem('bia-going',JSON.stringify([...going]))}}catch(e){}}
function saveGoing(){st.set('bia-going',JSON.stringify([...going]));if(!sb||!user)return;clearTimeout(goT);goT=setTimeout(pushGoing,700)}
let gotGoing=false; // só grava depois de ler o que já está na conta, para não apagar nada
async function pushGoing(){if(!user||!gotGoing)return;try{const r=await sb.from('profiles').upsert({user_id:user.id,going_matches:[...going]});if(r&&r.error)console.warn('b.IA vou',r.error.message)}catch(e){}}
function toggleGoing(n,back){if(going.has(n)){going.delete(n);pendGo.delete(n);saveGoing();render();return}
  if(needLogin()){try{localStorage.setItem('bia-pend-go',n)}catch(e){}wantFav([n],back);lgMsg(grp.needGo()+(DEMO?' '+t('lgDemo'):''));return}
  going.add(n);if(!gotGoing)pendGo.add(n);saveGoing();if(!fav.has(n))wantFav([n],back);render()}
function toggleFav(n,back){if(fav.has(n)){fav.delete(n);st.set('bia-fav',JSON.stringify([...fav]));if(going.delete(n)){pendGo.delete(n);saveGoing()}}else if(!wantFav([n],back))return;render()}
// Favoritar exige conta: sem login, guarda o pedido, abre o login e aplica na volta.
function wantFav(ns,back,go){if(needLogin()){try{localStorage.setItem('bia-pend',JSON.stringify(ns));localStorage.setItem('bia-back',back||'jogos')}catch(e){}
    if(go)$('#lgGoogle').click();else{openLogin();lgMsg(t('lgNeed')+(DEMO?' '+t('lgDemo'):''))}return false}
  ns.forEach(n=>fav.add(n));st.set('bia-fav',JSON.stringify([...fav]));return true}
function applyPend(){let ns=[],back='';try{const n=+localStorage.getItem('bia-pend-go');localStorage.removeItem('bia-pend-go');if(n){going.add(n);pendGo.add(n)}}catch(e){}
  try{ns=JSON.parse(localStorage.getItem('bia-pend')||'[]');back=localStorage.getItem('bia-back')||'';localStorage.removeItem('bia-pend');localStorage.removeItem('bia-back')}catch(e){}
  if(!ns.length)return;ns.forEach(n=>fav.add(n));st.set('bia-fav',JSON.stringify([...fav]));st.set('bia-going',JSON.stringify([...going]));render();if(back)setTimeout(()=>goTo(back),400)}
const dropPend=()=>{if(!$('#lgS5').hidden)jr?.dismiss();grp?.drop();try{localStorage.removeItem('bia-newprof');localStorage.removeItem('bia-pend-go');localStorage.removeItem('bia-pend');localStorage.removeItem('bia-back')}catch(e){}};
L=st.get('bia-lang')||(navigator.language||'pt').slice(0,2)==='en'&&'en'||'pt';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const t=k=>T[L][k];
const tn=c=>TM[c]?TM[c][L=='pt'?0:1]:c;
const slot=s=>{const p=s[0],x=s.slice(1);if(p=='1')return(L=='pt'?'1º do Grupo ':'Group ')+x+(L=='pt'?'':' winner');if(p=='2')return(L=='pt'?'2º do Grupo ':'Group ')+x+(L=='pt'?'':' runner-up');if(p=='W')return(L=='pt'?'Vencedor do jogo ':'Winner match ')+x;return(L=='pt'?'Perdedor do jogo ':'Loser match ')+x};
const badge=c=>TM[c]?`<span class="code" style="background:${TM[c][2]}">${PCODE[c]||c}</span>`:`<span class="code" style="background:#5b6b8a">${c}</span>`;
const side=c=>TM[c]?`${badge(c)}<span>${tn(c)}</span>`:`<span style="color:var(--mute);font-weight:600;font-size:15px">${slot(c)}</span>`;
const dfmt=(d,o)=>new Date(d+'T12:00:00').toLocaleDateString(L=='pt'?'pt-BR':'en-GB',o||t('dl'));
const isBra=m=>m.a=='BRA'||m.b=='BRA';

// filters
const F={team:$('#fTeam'),num:$('#fNum'),date:$('#fDate'),city:$('#fCity'),grp:$('#fGroup'),stage:$('#fStage')};
function fillSelects(){
  const keep=Object.fromEntries(Object.entries(F).map(([k,e])=>[k,e.value]));
  const teams=Object.keys(TM).sort((a,b)=>tn(a).localeCompare(tn(b),L));
  F.team.innerHTML=`<option value="">${t('all')}</option>`+teams.map(c=>`<option value="${c}">${tn(c)}</option>`).join('');
  const dates=[...new Set(M.map(m=>m.date))].sort();
  F.date.innerHTML=`<option value="">${t('allM')}</option>`+dates.map(d=>`<option value="${d}">${dfmt(d,{weekday:'short',day:'2-digit',month:'2-digit'})}</option>`).join('');
  F.city.innerHTML=`<option value="">${t('all')}</option>`+Object.entries(CITY).map(([k,c])=>`<option value="${k}">${c[0]}</option>`).join('');
  F.grp.innerHTML=`<option value="">${t('allM')}</option>`+Object.keys(GROUPS).map(g=>`<option value="${g}">${t('group')} ${g}</option>`).join('');
  F.stage.innerHTML=`<option value="">${t('all')}</option>`+Object.entries(t('st')).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
  for(const k in keep)F[k].value=keep[k];
}
const GF={g:'',w:''}; // filtro "Meus grupos": g = grupo, w = '' (todo mundo), 'tg' (juntas) ou uma pessoa
const resetF=()=>{Object.values(F).forEach(e=>e.value='');GF.g=GF.w='';MF.j=''};
// Filtro pelas marcações da pessoa. j = tabela de jogos, m = Meus jogos.
// '' = todos, sv = salvos (inclui os do estádio), go = vou ao estádio, st = só salvos (ainda sem estádio)
const MF={j:'',m:''};
const inMF=(k,n)=>!k||(k=='sv'?fav.has(n):k=='go'?going.has(n):fav.has(n)&&!going.has(n));
const mineList=()=>M.filter(m=>fav.has(m.n)&&inMF(MF.m,m.n)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
const fltHTML=(k,keys)=>`<b aria-hidden="true">${t('mfL')[k]}</b>`+keys.map(v=>`<button type="button" class="pill" data-mf="${k}" data-mfv="${v}" aria-pressed="${MF[k]==v}">${t('mf')[v||k]}${k=='m'?` <small>${M.filter(m=>fav.has(m.n)&&inMF(v,m.n)).length}</small>`:''}</button>`).join('');
function filtered(){
  const v=Object.fromEntries(Object.entries(F).map(([k,e])=>[k,e.value]));
  return M.filter(m=>(!v.team||m.a==v.team||m.b==v.team)&&(!v.num||m.n==+v.num)&&(!v.date||m.date==v.date)&&(!v.city||m.city==v.city)&&(!v.grp||m.g==v.grp)&&(!v.stage||m.st==v.stage)&&inMF(MF.j,m.n)&&(!GF.g||grp.hit(GF,m)))
   .sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)||a.n-b.n);
}
const TICKET='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8V6h18v2a4 4 0 000 8v2H3v-2a4 4 0 000-8zM14 6v12" /></svg>';
function card(m,wd,who){
  const c=CITY[m.city];
  return `<article class="m${isBra(m)?' br':''}${m.n==1?' op':''}">
    <div class="num">${t('match')}<b>${m.n}</b></div>
    <div><div class="teams">${side(m.a)}${RESULTS[m.n]?`<span class="score">${RESULTS[m.n][0]} – ${RESULTS[m.n][1]}${RESULTS[m.n].length>2?` <small style="font-size:14px">(${RESULTS[m.n][2]}–${RESULTS[m.n][3]} pen)</small>`:''}</span>`:'<span class="vs">×</span>'}${side(m.b)}</div>
    <div class="meta">${wd?`<span class="dt">${dfmt(m.date,{weekday:'short',day:'2-digit',month:'2-digit'})}</span>`:''}<span>${m.time}</span><span>${c[0]} · ${c[1]}</span>${m.ko?`<span class="tag ko">${t('st')[m.st]}</span>`:`<span class="tag">${t('group')} ${m.g}</span>`}</div>${who||''}</div>
    <div class="mact">${RESULTS[m.n]?'':`<button class="goi" data-going="${m.n}" aria-pressed="${going.has(m.n)}">${going.has(m.n)?'<b aria-hidden="true">✓</b>':TICKET}${grp?grp.goLabel():''}</button>`}<button class="star" data-fav="${m.n}" aria-pressed="${fav.has(m.n)}" aria-label="${t('fav')}" title="${t('fav')}">${fav.has(m.n)?'★':'☆'}</button></div>
  </article>`;
}
function renderList(list){
  if(!list.length){$('#vList').innerHTML=`<div class="empty">${MF.j&&!M.some(m=>inMF(MF.j,m.n))?t('mfE')[MF.j]:t('none')}</div>`;return}
  const by={};list.forEach(m=>(by[m.date]=by[m.date]||[]).push(m));
  let i=0;
  $('#vList').innerHTML=Object.entries(by).map(([d,ms])=>{
    const ad=(++i%4==0)?`<div class="ad lb" style="height:100px;margin:14px 0"><div><b>${t('ad')}</b>${L=='pt'?'anúncio no meio da lista':'in-feed ad'}</div></div>`:'';
    return `<section class="day"><h3>${dfmt(d)}<small>${t('games')(ms.length)}</small></h3>${ms.map(m=>card(m,0,GF.g?grp.whoLine(GF.g,m):'')).join('')}</section>${ad}`}).join('');
}
function renderCal(list){$('#vCal').innerHTML=calHTML(list,1)}
function calHTML(list,main){
  const on=new Set(list.map(m=>m.n));
  const mo=(y,mi,label)=>{
    const first=new Date(y,mi,1).getDay(),days=new Date(y,mi+1,0).getDate();
    let cells=t('wd').map(w=>`<span>${w}</span>`).join('');
    for(let i=0;i<first;i++)cells+='<div class="d off"></div>';
    for(let d=1;d<=days;d++){
      const ds=`${y}-${String(mi+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const ms=M.filter(m=>m.date==ds&&on.has(m.n));
      if(!main){cells+=ms.length?`<div class="d has"><b>${d}</b>${ms.map(m=>`<span class="chipm${isBra(m)?' br':m.ko?' ko':''}" title="${t('match')} ${m.n}">${going.has(m.n)?'✓ ':''}${m.time} ${TM[m.a]?(PCODE[m.a]||m.a):m.a}×${TM[m.b]?(PCODE[m.b]||m.b):m.b}</span>`).join('')}</div>`:`<div class="d"><b>${d}</b></div>`;continue}
      cells+=ms.length?`<button class="d has${F.date.value==ds?' sel':''}" data-day="${ds}"><b>${d}</b>${ms.map(m=>`<span class="n${isBra(m)?' br':m.ko?' ko':''}">${m.ko?t('st')[m.st].split(' ')[0]:m.g} ${m.n}</span>`).join('')}</button>`:`<div class="d"><b>${d}</b></div>`;
    }
    return `<div class="month"><h3>${label}</h3><div class="wk">${cells}</div></div>`;
  };
  const lg=t('legend');
  return `<div class="cal">${mo(2027,5,t('months')[0])}${mo(2027,6,t('months')[1])}</div>
  <div class="legend"><span><span class="n" style="display:inline;padding:1px 6px">A 1</span> ${lg[0]}</span><span><span class="n ko" style="display:inline;padding:1px 6px">R16</span> ${lg[1]}</span><span><span class="n br" style="display:inline;padding:1px 6px">A 1</span> ${lg[2]}</span></div>`;
}
let mview='cal',rview='tab';
function table(g){
  const r=Object.fromEntries(GROUPS[g].map(c=>[c,{c,j:0,v:0,e:0,d:0,gp:0,gc:0,p:0}]));
  M.filter(m=>m.g==g&&RESULTS[m.n]).forEach(m=>{const[x,y]=RESULTS[m.n],A=r[m.a],B=r[m.b];if(!A||!B)return;
    A.j++;B.j++;A.gp+=x;A.gc+=y;B.gp+=y;B.gc+=x;
    if(x>y){A.v++;B.d++;A.p+=3}else if(x<y){B.v++;A.d++;B.p+=3}else{A.e++;B.e++;A.p++;B.p++}});
  return rankFIFA(Object.values(r),M.filter(m=>m.g==g&&RESULTS[m.n]));
}
// Regulamento art. 13.1: pontos > confronto direto (a-c) > confronto direto entre as que seguem empatadas > saldo, gols, conduta, ranking (d-g)
function rankFIFA(rows,games){
  const h2h=ts=>{const S=Object.fromEntries(ts.map(x=>[x.c,{p:0,sg:0,gp:0}]));
    games.forEach(m=>{const A=S[m.a],B=S[m.b];if(!A||!B)return;const[x,y]=RESULTS[m.n];A.gp+=x;B.gp+=y;A.sg+=x-y;B.sg+=y-x;
      if(x>y)A.p+=3;else if(x<y)B.p+=3;else{A.p++;B.p++}});return S};
  const split=(ts,key)=>{const o=[];[...ts].sort((a,b)=>{const ka=key(a),kb=key(b);for(let i=0;i<ka.length;i++)if(kb[i]!=ka[i])return kb[i]-ka[i];return 0})
    .forEach(x=>{const k=key(x).join();const l=o[o.length-1];if(l&&l.k==k)l.ts.push(x);else o.push({k,ts:[x]})});return o.map(z=>z.ts)};
  const rk=c=>RANKING[c]?-RANKING[c]:-999;
  const last=ts=>[...ts].sort((a,b)=>(b.gp-b.gc)-(a.gp-a.gc)||b.gp-a.gp||(FAIRPLAY[b.c]||0)-(FAIRPLAY[a.c]||0)||rk(b.c)-rk(a.c)||tn(a.c).localeCompare(tn(b.c)));
  const tied=(ts,step)=>{if(ts.length<2)return ts;const H=h2h(ts),parts=split(ts,x=>[H[x.c].p,H[x.c].sg,H[x.c].gp]);
    if(parts.length==1)return last(ts);return parts.flatMap(p=>p.length>1&&step<2?tied(p,step+1):last(p))};
  return split(rows,x=>[x.p]).flatMap(p=>tied(p,1));
}
function renderRes(){
  $$('#rtabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.rv==rview));
  $('#rsS').textContent=`${t('rUpd')} ${dfmt(UPDATED,{day:'2-digit',month:'2-digit',year:'numeric'})}. ${t('rNote')}`;
  if(rview=='tab'){const C=t('rCols');
    $('#rbody').innerHTML=`<div class="tbls">${Object.keys(GROUPS).map(g=>`<div class="tb"><h3><button class="gl" data-grp="${g}">${t('group')} ${g}</button></h3><table><thead><tr>${C.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${table(g).map((x,i)=>`<tr class="${i<2&&x.j?'q':''}"><td>${i+1}</td><td><button class="tm" data-team="${x.c}">${badge(x.c)}<span>${tn(x.c)}</span></button></td><td>${x.j}</td><td>${x.v}</td><td>${x.e}</td><td>${x.d}</td><td>${x.gp-x.gc>0?'+':''}${x.gp-x.gc}</td><td class="pts">${x.p}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div>`;return}
  const done=M.filter(m=>RESULTS[m.n]).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
  $('#rbody').innerHTML=done.length?done.map(m=>card(m,1)).join(''):`<div class="empty">${t('rNone')}</div>`;
}
function tick(){const ms=Math.max(0,new Date('2027-06-24T16:00:00-03:00')-new Date());if(!ms){$('.cdw').innerHTML=`<div><b style="font-size:30px">${t('cdL')}</b></div>`;return}$('#cdD').textContent=Math.floor(ms/864e5);$('#cdH').textContent=Math.floor(ms/36e5)%24}
const cleanUrl=()=>{try{const u=new URL(location.href);u.searchParams.delete('jogos');history.replaceState(null,'',u.pathname+u.search+u.hash)}catch(e){}};
const SITE='https://www.suacopanobrasil.com.br/';
const shLine=m=>`• ${dfmt(m.date,{weekday:'short'}).replace(/[.,]/g,'')} ${dfmt(m.date,{day:'2-digit',month:'2-digit'})} · ${m.time} · ${TM[m.a]?tn(m.a):slot(m.a)} × ${TM[m.b]?tn(m.b):slot(m.b)} · ${CITY[m.city][0]}`;
function shareText(list){const top=list.slice(0,12),more=list.length-top.length;
  return `${t('shHead')}\n\n${top.map(shLine).join('\n')}${more>0?'\n'+t('shPlus')(more):''}\n\n${t('shFoot')}\n${SITE}?jogos=${list.map(m=>m.n).join(',')}`}
let shared=(()=>{try{const q=new URLSearchParams(location.search).get('jogos');if(!q)return[];return [...new Set(q.split(',').map(Number))].filter(n=>M.some(m=>m.n==n))}catch(e){return[]}})();
function renderShared(){const box=$('#shared');const todo=shared.filter(n=>!fav.has(n));
  if(!todo.length){box.hidden=true;box.innerHTML='';return}
  const ms=M.filter(m=>todo.includes(m.n)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  box.hidden=false;box.innerHTML=`<div class="shrecv"><div><h3>${t('shRecv')(ms.length)}</h3><p>${!needLogin()?t('shRecvP'):t('shRecvL')}</p></div><div class="shbtns">${!needLogin()?`<button class="btn y" id="shAdd">${t('shAdd')}</button>`:`<button class="btn y" id="shLog">${t('shLog')}</button>`}<button class="pill" id="shNo">${t('shNo')}</button></div><div class="shlist">${ms.map(m=>card(m,1)).join('')}</div></div>`}
const waIco='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.5-.5-1-1.1-1.3-1.7-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.6.6-.9 1.4-.9 2.2.1 1 .5 1.9 1.1 2.7 1.1 1.6 2.5 2.9 4.3 3.6 1.4.6 2 .6 2.7.5.7-.1 1.5-.6 1.7-1.2.2-.5.2-1 .1-1.2l-.3-.2z"/></svg>';
function renderMine(){
  const list=mineList(),mf=$('#mflt');
  mf.hidden=!fav.size;mf.setAttribute('aria-label',t('mfL').m);mf.innerHTML=fltHTML('m',['','go','st']);
  $$('#mytabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.mv==mview));
  renderShared();$('#shbar')?.remove();
  if(!list.length&&fav.size){$('#mstats').innerHTML='';$('#mbody').innerHTML=`<div class="empty">${t('mfE')[MF.m]}</div>`;return}
  if(!list.length){$('#mstats').innerHTML='';$('#mbody').innerHTML=`<div class="mempty"><p>${t('myE')}</p><button class="btn" id="pinBra">${t('myB')}</button></div>`;return}
  const cities=[...new Set(list.map(m=>m.city))],d0=list[0].date,d1=list[list.length-1].date;
  const span=Math.round((new Date(d1)-new Date(d0))/864e5)+1,S=t('mS');
  $('#mstats').innerHTML=[[list.length,S[0]],[cities.length,S[1]],[dfmt(d0,{day:'2-digit',month:'2-digit'}),S[2]],[span,S[3]]].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
  // com filtro ligado o botão some: ele apaga todos os jogos, não só os que estão na tela
  const clr=MF.m?'':`<p style="margin-top:14px"><button class="pill" id="clrMine">${t('myCl')}</button></p>`;
  const shr=`<div class="shr"><a class="btn wa" id="shWa" href="https://wa.me/?text=${encodeURIComponent(shareText(list))}" target="_blank" rel="noopener">${waIco}${t('shWa')}</a><button class="pill" id="shMore">${navigator.share?t('shMore'):t('shCopy')}</button><span class="shmsg" id="shMsg" role="status"></span></div>`;
  $('#mstats').insertAdjacentHTML('afterend',shr.replace('class="shr"','class="shr" id="shbar"'));
  if(mview=='list'){$('#mbody').innerHTML=list.map(m=>card(m,1)).join('')+clr;return}
  if(mview=='cal'){$('#mbody').innerHTML=calHTML(list,0)+(MF.m=='go'?'<br>':`<h3 class="mlh">${t('myLh')}</h3><p class="note">${t('myLp')}</p>`)+list.map(m=>card(m,1)).join('')+clr;return}
  const cnt={},ord={};list.forEach((m,i)=>{cnt[m.city]=(cnt[m.city]||0)+1;(ord[m.city]=ord[m.city]||[]).push(m)});
  const LB={FOR:[-14,-14,'end',-30,14,-1],REC:[14,-8,'start',74,-2,1],SSA:[14,4,'start',90,8,1],BSB:[-14,-8,'end',-30,20,-1],BHZ:[14,-6,'start',118,0,1],RIO:[14,14,'start',122,16,1],SAO:[-14,10,'end',-30,40,-1],POA:[-14,0,'end',-30,24,-1]};
  const P2=k=>pr([CITY[k][2],CITY[k][3]]),K=innerWidth<600?1.8:1;
  let arcs='';for(let i=1;i<list.length;i++){const A=list[i-1].city,B=list[i].city;if(A==B)continue;
    const[x1,y1]=P2(A),[x2,y2]=P2(B),dx=x2-x1,dy=y2-y1,L2=Math.hypot(dx,dy)||1,cx=(x1+x2)/2-dy*.22,cy=(y1+y2)/2+dx*.22;
    const ex=x2,ey=y2;
    arcs+=`<path class="route" d="M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}"/>`}
  const dots=Object.keys(CITY).map(k=>{const[x,y]=P2(k),n=cnt[k]||0;if(!n)return `<circle class="c0" cx="${x}" cy="${y}" r="4"/>`;
    const[dx0,dy0,an,px,py,dir]=LB[k],tx=x+dx0*K,ty=y+dy0*K;
    const bd=ord[k].map((o,j)=>{const bx=x+(px+dir*(j%3)*38)*K,by=y+(py+Math.floor(j/3)*32)*K;return `<rect class="ob" x="${bx-17*K}" y="${by-13*K}" width="${34*K}" height="${28*K}" rx="${8*K}"/><text class="on" x="${bx}" y="${by-1*K}" text-anchor="middle" style="font-size:${11*K}px">${o.n}</text><text class="od" x="${bx}" y="${by+10*K}" text-anchor="middle" style="font-size:${9*K}px">${+o.date.slice(8)}/${+o.date.slice(5,7)}</text>`}).join('');
    return `<circle class="c1" cx="${x}" cy="${y}" r="${8*K}"/><text x="${tx}" y="${ty}" text-anchor="${an}" style="font-size:${12.5*K}px">${CITY[k][0]}</text><text class="cn" x="${tx}" y="${ty+13*K}" text-anchor="${an}" style="font-size:${11*K}px">${t('games')(n)}</text>${bd}`}).join('');
  const by={};list.forEach(m=>(by[m.city]=by[m.city]||[]).push(m));
  $('#mbody').innerHTML=`<div class="mapv"><div class="mmap"><svg viewBox="${K>1?'40 5 730 465':'-30 -10 610 440'}" role="img" aria-label="${t('tMap')}"><path class="land2" d="${$('#land').getAttribute('d')}"/>${arcs}${dots}</svg>
   <div class="mleg"><span><i class="lg1"></i>${t('lgCity')}</span><span><i class="lg2"><b>1</b>24/6</i>${t('lgOrd')}</span><span><i class="lg3"></i>${t('route')}</span></div></div>
   <div class="cityl">${Object.entries(by).map(([k,ms])=>`<h4>${CITY[k][0]}<small>${CITY[k][1]} · ${t('games')(ms.length)}</small></h4>${ms.map(m=>card(m,1)).join('')}`).join('')}${clr}</div></div>`;
}
function renderGrp(){
  $('#vGrp').innerHTML=`<div class="groups">${Object.entries(GROUPS).map(([g,ts])=>`<div class="gcard"><h3>${t('group')} ${g}<button class="pill" data-grp="${g}">${t('games')(6)}</button></h3><ul>${ts.map(c=>`<li><button data-team="${c}">${badge(c)}<span>${tn(c)}${c[0]=='P'?` <small>· ${L=='pt'?'repescagem':'play-off'}</small>`:''}</span></button></li>`).join('')}</ul></div>`).join('')}</div>`;
}
function render(){
  grp?.filter($('#gflt'),GF);
  const list=filtered();
  $('#count').textContent=t('games')(list.length);
  $('#vList').hidden=view!='list';$('#vCal').hidden=view!='cal';$('#vGrp').hidden=view!='grp';
  if(view=='list')renderList(list);if(view=='cal')renderCal(list);if(view=='grp')renderGrp();
  $$('#jogos .tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.v==view));
  $$('.city').forEach(g=>g.classList.toggle('on',g.dataset.city==F.city.value));
  $('#jflt').setAttribute('aria-label',t('mfL').j);$('#jflt').innerHTML=fltHTML('j',['','sv','go']);
  renderMine();renderRes();grp?.render();per?.render();jr?.render();
}
function setView(v){view=v;render();spy()}
// "Minha Copa" tem dois níveis: Meus jogos, Meus grupos e Meu perfil. Só um aparece por vez.
const MY=['meus','grupos','perfil'];let mine='meus';
function showMine(k){mine=MY.includes(k)?k:'meus';MY.forEach(i=>{$('#'+i).hidden=mine!=i});
  $$('#mysub button').forEach(b=>b.setAttribute('aria-selected',b.dataset.my==mine));$$('#navm a').forEach(a=>a.classList.toggle('sel',a.hash=='#'+mine))}
function goTo(id){if(MY.includes(id)){showMine(id);id='minha'}const e=document.getElementById(id);
  if(e)e.scrollIntoView()}
let toT=0;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(toT);toT=setTimeout(()=>{e.classList.remove('on');e.textContent=''},8000)}
function navMenu(on){$('#navm').hidden=!on;$('#navMy').setAttribute('aria-expanded',on)}
let spyT=0;
function spy(){
  const ids=['jogos','classificacao','minha','historia'];let cur='';
  for(const id of ids){const e=document.getElementById(id);if(e&&e.getBoundingClientRect().top<=110)cur=id}
  $$('nav a').forEach(a=>{const h=(a.getAttribute('href')||'').slice(1);a.classList.toggle('on',h==cur);a.toggleAttribute('aria-current',a.classList.contains('on'))});
  $('#navMy').classList.toggle('on',cur=='minha');
  $$('.mnav [data-m]').forEach(b=>{const k=b.dataset.m;b.classList.toggle('on',k=='chat'?false:k==cur)});
  jr?.spy();
  const mx=document.documentElement.scrollHeight-innerHeight;$('#hbar').style.width=(mx>0?Math.min(100,scrollY/mx*100):0)+'%';
}
addEventListener('scroll',()=>{if(spyT)return;spyT=requestAnimationFrame(()=>{spyT=0;spy()})},{passive:true});
addEventListener('resize',()=>{spy();if(mview=='map'&&fav.size){clearTimeout(window.__rz);window.__rz=setTimeout(renderMine,200)}});
function applyLang(){
  document.documentElement.lang=L=='pt'?'pt-BR':'en';
  $$('[data-t]').forEach(e=>{const v=t(e.dataset.t);if(typeof v=='string')e.textContent=v});
  $$('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l==L));
  {const IC={pts:'<b>+3</b>',sg:'<b class="sm">+/−</b>',gol:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 5h-5L8 10z"/></svg>',card:'<i class="cy"></i><i class="cr"></i>',rk:'<b>#</b>'};
  const CD=['<i class="cy"></i>','<i class="cy"></i><i class="cy"></i><i class="cr"></i>','<i class="cr"></i>','<i class="cy"></i><i class="cr"></i>'];
  $('#tbBody').innerHTML=`<p class="tbi">${t('tbI')}</p><div class="tbflow">${t('tbP').map((ph,i)=>`${i?`<div class="tbar"><span>${t('tbNext')}</span></div>`:''}<div class="tph"><div class="tph-h"><span class="tn">${ph[0]}</span><div><b>${ph[1]}</b><small>${ph[2]}</small></div></div><div class="tch">${ph[3].map((c,j)=>`${j?'<span class="tgt">›</span>':''}<div class="tc"><span class="ti ti-${c[0]}">${IC[c[0]]}</span><span>${c[1]}</span></div>`).join('')}</div>${ph[0]=='2'?`<div class="tcards"><span>${t('tbCards')}</span>${t('tbC').map((x,k)=>`<span class="cdx">${CD[k]}${x}</span>`).join('')}</div>`:''}${ph[4]?`<p class="trp">↻ ${ph[4]}</p>`:''}</div>`).join('')}</div><div class="tex"><b>${t('tbExT')}</b><div class="texr"><span>${badge('BRA')} <em>4 pts · SG 0</em></span><span>${badge('NZL')} <em>4 pts · SG +4</em></span><span class="texm">${badge('BRA')} 1–0 ${badge('NZL')}</span></div><p>${t('tbEx')}</p></div><p class="tbf">${t('tbF')}</p>`;}
  $('#steps').innerHTML=t('steps').map(s=>`<div class="step glass"><b>${s[0]}</b><h3>${s[1]}</h3><p>${s[2]}</p></div>`).join('');
  $('#ci').placeholder=t('ph');
  $('#biaTip').textContent=t('tips')[tipI%4];
  $('#kpis').innerHTML=t('kp').map(k=>`<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('');
  $('#log').innerHTML='';say(t('hello'),'b');showSugg();
  renderHist();renderIdols();fillSelects();tick();$('#lgL').innerHTML=t('lgB').map(x=>`<li>${x}</li>`).join('');if(!$('#acct').hidden)acctUI();render();
}

// map
const P=[[-51.6,4.2],[-50.4,1.8],[-50.0,0.0],[-48.5,-1.2],[-46.5,-1.0],[-44.3,-2.5],[-41.8,-2.9],[-38.5,-3.7],[-35.2,-5.2],[-34.8,-7.1],[-34.9,-8.1],[-35.7,-9.7],[-37.0,-11.0],[-38.5,-13.0],[-39.0,-15.0],[-39.2,-17.7],[-40.3,-20.3],[-41.0,-22.0],[-43.2,-23.0],[-45.0,-23.6],[-46.6,-24.0],[-48.5,-25.8],[-48.6,-28.5],[-50.0,-31.0],[-52.0,-32.2],[-53.4,-33.7],[-53.6,-32.6],[-55.5,-31.0],[-57.6,-30.2],[-56.0,-28.2],[-55.0,-27.2],[-54.6,-25.5],[-54.3,-24.0],[-55.5,-22.6],[-57.8,-22.1],[-57.6,-19.0],[-58.2,-17.5],[-60.2,-16.3],[-60.5,-13.8],[-62.5,-13.0],[-65.3,-11.0],[-66.6,-9.9],[-69.0,-11.0],[-72.5,-9.5],[-73.8,-7.4],[-72.9,-5.3],[-70.0,-4.2],[-69.9,-1.0],[-69.4,1.2],[-67.0,2.0],[-66.9,1.2],[-64.0,2.0],[-63.4,3.9],[-62.8,4.0],[-60.7,5.2],[-59.9,4.3],[-59.6,2.7],[-58.0,1.6],[-56.0,1.9],[-54.0,2.2],[-52.5,2.3]];
const pr=([x,y])=>[(x+75)*10,(6-y)*10];
$('#land').setAttribute('d','M'+P.map(p=>pr(p).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z');
const off={REC:[8,4,'start'],FOR:[8,-6,'start'],SSA:[10,6,'start'],RIO:[10,12,'start'],SAO:[-10,14,'end'],BSB:[10,-6,'start'],BHZ:[10,0,'start'],POA:[-10,4,'end']};
$('#cities').innerHTML=Object.entries(CITY).map(([k,c])=>{const[x,y]=pr([c[2],c[3]]),o=off[k];return `<g class="city" data-city="${k}" tabindex="0" role="button" aria-label="${c[0]}"><circle class="ring" cx="${x}" cy="${y}" r="7"/><circle class="dot" cx="${x}" cy="${y}" r="6"/><text x="${x+o[0]}" y="${y+o[1]+4}" text-anchor="${o[2]}">${c[0]}</text></g>`}).join('');
const pickCity=k=>{F.city.value=F.city.value==k?'':k;render();$('#jogos').scrollIntoView()};

// chat (rule-based demo)
const log=$('#log');
function say(txt,who){const d=document.createElement('div');d.className='msg '+who;
  if(who=='u'||!txt.includes('\n')){d.textContent=txt}
  else{txt.split('\n').forEach((l,i)=>{const m=l.match(/^(?:Jogo|Match) (\d+) · (.+?) · (.+) · (.+)$/);
    if(m){const r=document.createElement('div');r.className='rw';[['n',m[1]],['t',m[3]],['w',m[2]+' · '+m[4]]].forEach(([c,v])=>{const e=document.createElement('span');e.className=c;e.textContent=v;r.appendChild(e)});d.appendChild(r)}
    else{const e=document.createElement(i==0?'p':'div');if(i)e.className='ft';e.textContent=l;d.appendChild(e)}})}
  log.appendChild(d);
  requestAnimationFrame(()=>{const u=[...log.querySelectorAll('.msg.u')].pop();log.scrollTop=who=='b'&&u?u.offsetTop-log.offsetTop-8:log.scrollHeight})}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const line=m=>`${t('match')} ${m.n} · ${dfmt(m.date,{day:'2-digit',month:'2-digit'})} ${m.time} · ${TM[m.a]?tn(m.a):slot(m.a)} × ${TM[m.b]?tn(m.b):slot(m.b)} · ${CITY[m.city][0]}, ${CITY[m.city][1]}`;
const ALIAS={BRA:["brasil","brazil","selecao"],USA:["eua","usa","estados unidos","united states"],NED:["holanda","paises baixos","netherlands","holland"],KOR:["coreia do sul","south korea"],PRK:["coreia do norte","north korea"],ENG:["inglaterra","england"],GER:["alemanha","germany"]};
const CAL={RIO:["rio"],SAO:["sp","sampa"],BHZ:["bh","beaga"],POA:["poa"],BSB:["df"]};
const MON={junho:6,june:6,jun:6,julho:7,july:7,jul:7};
const wb=(s,w)=>new RegExp('(^|[^a-z])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-z])').test(s);
function answer(q){
  let s=' '+norm(q)+' ';const P=L=='pt',out=[];
  // dates
  const dates=new Set();
  s=s.replace(/(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*\d{2,4})?/g,(x,d,m)=>{dates.add(`2027-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`);return ' '});
  s=s.replace(/(\d{1,2})\s*(?:de\s*)?(junho|julho|june|july|jun|jul)\b/g,(x,d,m)=>{dates.add(`2027-0${MON[m]}-${String(d).padStart(2,'0')}`);return ' '});
  s=s.replace(/\b(june|july)\s*(\d{1,2})\b/g,(x,m,d)=>{dates.add(`2027-0${MON[m]}-${String(d).padStart(2,'0')}`);return ' '});
  s=s.replace(/\b(19|20)\d\d\b/g,' ').replace(/\d{1,2}\s*(h|:\d\d)/g,' ');
  s=s.replace(/\b3\s*(o|º|rd)?\s*(lugar|place)/g,' terceiro ');
  // numbers
  const nums=[...new Set((s.match(/\b\d{1,2}\b/g)||[]).map(Number).filter(n=>n>=1&&n<=64))];
  // teams, cities, groups
  const teams=Object.keys(TM).filter(c=>[...(ALIAS[c]||[]),...[TM[c][0],TM[c][1]].flatMap(n=>n.split(' / '))].some(n=>wb(s,norm(n))));
  const cities=Object.keys(CITY).filter(k=>[CITY[k][0],CITY[k][1],...(CAL[k]||[])].some(n=>wb(s,norm(n))));
  const groups=[...new Set([...s.matchAll(/\b(?:grupo|group)s?\s+([a-h])\b/g)].map(x=>x[1].toUpperCase()))];
  const wantGroupOf=/grupo|group/.test(s)&&!groups.length;
  const stages=[];
  if(/semi/.test(s))stages.push('SF');if(/quarta|quarter/.test(s))stages.push('QF');if(/oitava|round of 16|r16/.test(s))stages.push('R16');
  if(/terceiro|3o lugar|3º|third|bronze/.test(s))stages.push('3');if(/\bfina(l|is)\b/.test(s)&&!/semi|quarta|quarter|oitava/.test(s))stages.push('F');
  if(/mata.mata|knockout|eliminat/.test(s))stages.push('R16','QF','SF','3','F');
  if(/fase de grupos|group stage/.test(s))stages.push('G');
  const opening=/abertura|abre|opening|primeiro jogo|first match/.test(s);
  const mine=/meus jogos|minha lista|my matches|my games|fixad|favorit/.test(s);
  const pin=/\b(fixa|fixar|pinar|pina|salva|salvar|guardar|adicion|pin|save|add)/.test(s);
  const unpin=/\b(tira|tirar|remove|remover|desfixa|unpin)/.test(s);
  if(/quando (comeca|e a copa|termina)|when (does|is) the cup|datas da copa/.test(s)&&!teams.length){say(P?'A Copa vai de 24 de junho a 25 de julho de 2027. A abertura é Brasil × Nova Zelândia, dia 24/06 às 16:00 no Maracanã, e a final é dia 25/07, também no Maracanã.':'The Cup runs 24 June to 25 July 2027. It opens with Brazil × New Zealand on 24 June at 16:00 at Maracanã, and the final is on 25 July, also at Maracanã.','b');return}
  if(/como funciona|how does it work|quantos passam|regulamento|format/.test(s)){say(P?'São 32 seleções em 8 grupos de 4. Todas jogam contra todas do grupo e as 2 primeiras vão para as oitavas. Daí em diante é mata-mata: quem perde sai, empate vai para prorrogação e pênaltis.':'32 teams in 8 groups of 4. Each plays the others in its group and the top 2 reach the round of 16. From there it is knockout: lose and you are out, draws go to extra time and penalties.','b');return}
  if(wantGroupOf&&teams.length){say(teams.map(tm=>{const g=Object.keys(GROUPS).find(g=>GROUPS[g].includes(tm));return `${tn(tm)}: ${t('group')} ${g} · ${GROUPS[g].map(tn).join(', ')}`}).join('\n'),'b');F.team.value='';F.grp.value=Object.keys(GROUPS).find(g=>GROUPS[g].includes(teams[0]));render();return}
  // build list
  let list=M.slice(),any=false;
  if(nums.length){list=list.filter(m=>nums.includes(m.n));any=true}
  else{
    if(opening){list=list.filter(m=>m.n==1);any=true}
    if(mine&&!pin){list=list.filter(m=>fav.has(m.n));any=true;if(!list.length){say(P?'Você ainda não fixou nenhum jogo. Toque na estrela ☆ de um jogo, ou me diga por exemplo "fixar jogos 22, 33 e 59".':'You have not pinned any matches yet. Tap a match star ☆, or tell me e.g. "pin matches 22, 33 and 59".','b');return}}
    if(teams.length){list=list.filter(m=>teams.length>1&&/\b(x|vs|contra|against|e|and)\b/.test(s)&&teams.length==2?(teams.includes(m.a)&&teams.includes(m.b)):(teams.includes(m.a)||teams.includes(m.b)));any=true}
    if(cities.length){list=list.filter(m=>cities.includes(m.city));any=true}
    if(groups.length){list=list.filter(m=>groups.includes(m.g));any=true}
    if(stages.length){list=list.filter(m=>stages.includes(m.st));any=true}
    if(dates.size){list=list.filter(m=>dates.has(m.date));any=true}
  }
  if(!any){say(t('notFound'),'b');return}
  list.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  if(pin||unpin){if(!unpin&&needLogin()){wantFav(list.map(m=>m.n),'meus');say(t('lgNeed'),'b');return}list.forEach(m=>unpin?fav.delete(m.n):fav.add(m.n));st.set('bia-fav',JSON.stringify([...fav]));
    say((unpin?(P?'Tirei de Meus jogos: ':'Removed from My matches: '):(P?'Fixei em Meus jogos: ':'Pinned to My matches: '))+list.map(m=>m.n).join(', ')+(P?'. Veja na seção Meus jogos, no calendário ou no mapa.':'. See them in My matches, on the calendar or map.'),'b');render();return}
  if(!list.length){say(P?'Não achei jogos com essa combinação. Tente só a seleção, a cidade ou a data.':'No matches for that combination. Try just a team, a city or a date.','b');return}
  const head=[];
  if(groups.length)groups.forEach(g=>head.push(`${t('group')} ${g}: ${GROUPS[g].map(tn).join(', ')}`));
  head.push(P?`Encontrei ${t('games')(list.length)}:`:`I found ${t('games')(list.length)}:`);
  const cs=[...new Set(list.map(m=>m.city))];
  const tail=[];
  if(list.length>1)tail.push((P?'Cidades: ':'Cities: ')+cs.map(k=>`${CITY[k][0]} (${CITY[k][1]})`).join(', ')+'.');
  if(nums.length){const miss=nums.filter(n=>!list.some(m=>m.n==n));if(miss.length)tail.push((P?'Não existe o jogo ':'There is no match ')+miss.join(', ')+'.')}
  say([...head,...list.slice(0,20).map(line),list.length>20?(P?`… e mais ${list.length-20}. Veja tudo na tabela.`:`… and ${list.length-20} more. See the schedule.`):'',...tail].filter(Boolean).join('\n'),'b');
  if(nums.length>1&&!list.every(m=>fav.has(m.n))){const b=document.createElement('button');b.className='pill';b.style.alignSelf='flex-start';b.textContent=P?'★ Fixar estes jogos em Meus jogos':'★ Pin these to My matches';b.onclick=()=>{if(!wantFav(list.map(m=>m.n),'meus')){say(t('lgNeed'),'b');return}b.remove();say(P?'Pronto! Estão em Meus jogos.':'Done! They are in My matches.','b');render()};log.appendChild(b);log.scrollTop=log.scrollHeight}
  // sync table filters
  resetF();
  if(list.length==1)F.num.value=list[0].n;
  else if(nums.length&&list.every(m=>fav.has(m.n))&&list.length==fav.size)MF.j='sv';
  else if(teams.length==1&&!cities.length&&!dates.size)F.team.value=teams[0];
  else if(cities.length==1&&!teams.length)F.city.value=cities[0];
  else if(groups.length==1)F.grp.value=groups[0];
  else if(dates.size==1&&!teams.length)F.date.value=[...dates][0];
  render();
}
let tipI=0,k2='';
function showSugg(){log.querySelectorAll('.sg').forEach(x=>x.remove());const d=document.createElement('div');d.className='sg';
  t('qs').forEach(q=>{const b=document.createElement('button');b.type='button';b.dataset.q=q;b.textContent=q;d.appendChild(b)});
  log.appendChild(d);log.scrollTop=log.scrollHeight}

// events
$$('.lang button').forEach(b=>b.onclick=()=>{L=b.dataset.l;st.set('bia-lang',L);applyLang()});
$$('.tabs button').forEach(b=>b.onclick=()=>setView(b.dataset.v));
$$('[data-go]').forEach(a=>a.addEventListener('click',()=>setView(a.dataset.go)));
spy();
Object.values(F).forEach(e=>e.addEventListener('input',render));
$('#clear').onclick=()=>{resetF();render()};
$('#gflt').onclick=e=>{const b=e.target.closest('[data-gf]');if(!b)return;const [k,v]=[b.dataset.gf,b.dataset.gfv];
  if(k=='g'){GF.g=GF.g==v?'':v;GF.w=''}else GF.w=v;render();$('#gflt').querySelector(`[data-gf=${k}][data-gfv="${CSS.escape(v)}"]`)?.focus({preventScroll:true})};
$('#goBra').onclick=()=>{resetF();F.team.value='BRA';setView('list');$('#jogos').scrollIntoView()};
document.addEventListener('click',e=>{
  if(e.target.closest('#navMy')){navMenu($('#navm').hidden);return}
  navMenu(false);
  const my=e.target.closest('[data-my],a[href="#meus"],a[href="#grupos"],a[href="#perfil"]');if(my){e.preventDefault();const k=my.dataset.my||my.hash.slice(1);if(my.dataset.my)showMine(k);else goTo(k);return}
  const gi=e.target.closest('[data-going]');if(gi){toggleGoing(+gi.dataset.going,gi.closest('section')?.id);return}
  const mb=e.target.closest('[data-mf]');if(mb){const{mf:k,mfv:v}=mb.dataset;MF[k]=v;render();$(`[data-mf="${k}"][data-mfv="${v}"]`)?.focus({preventScroll:true});return}
  const s=e.target.closest('[data-fav]');if(s){toggleFav(+s.dataset.fav,s.closest('section')?.id);return}
  const d=e.target.closest('[data-day]');if(d){F.date.value=d.dataset.day;setView('list');return}
  const g=e.target.closest('[data-grp]');if(g){resetF();F.grp.value=g.dataset.grp;setView('list');$('#jogos').scrollIntoView();return}
  const tm=e.target.closest('[data-team]');if(tm){resetF();F.team.value=tm.dataset.team;setView('list');$('#jogos').scrollIntoView();return}
  const rv=e.target.closest('[data-rv]');if(rv){rview=rv.dataset.rv;renderRes();return}
  const mv=e.target.closest('[data-mv]');if(mv){mview=mv.dataset.mv;renderMine();return}
  if(e.target.closest('#pinBra')){if(wantFav(M.filter(isBra).map(m=>m.n),'meus'))render();return}
  if(e.target.closest('#shLog')){const ns=shared;shared=[];cleanUrl();renderShared();if(wantFav(ns,'meus',1))render();return}
  if(e.target.closest('#shAdd')){if(!wantFav(shared,'meus'))return;shared=[];cleanUrl();mview='list';MF.m='';render();const m=$('#shMsg');if(m)m.textContent=t('shAdded');return}
  if(e.target.closest('#shNo')){shared=[];cleanUrl();renderShared();return}
  if(e.target.closest('#shMore')){const txt=shareText(mineList());
    if(navigator.share){navigator.share({text:txt}).catch(()=>{})}else{(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>{$('#shMsg').textContent=t('shCopied')}).catch(()=>{})}return}
  if(e.target.closest('#clrMine')){fav.clear();going.clear();pendGo.clear();saveGoing();st.set('bia-fav','[]');render();return}
  const c=e.target.closest('.city');if(c)pickCity(c.dataset.city);
  const q=e.target.closest('.sg button');if(q){q.parentNode.remove();say(q.dataset.q,'u');answer(q.dataset.q)}
  if(e.target.closest('#sgb'))showSugg();
  const mn=e.target.closest('[data-m]');if(mn){const k=mn.dataset.m;
    if(k=='chat'){$('#chat').classList.add('open');return}
    $('#chat').classList.remove('open');
    goTo(k)}
});
$('#cities').addEventListener('keydown',e=>{const c=e.target.closest('.city');if(c&&(e.key=='Enter'||e.key==' ')){e.preventDefault();pickCity(c.dataset.city)}});
$('#fab').onclick=()=>{const c=$('#chat');c.classList.toggle('open');if(c.classList.contains('open'))$('#ci').focus()};
$('#xchat').onclick=()=>$('#chat').classList.remove('open');
$('#cf').addEventListener('submit',e=>{e.preventDefault();const v=$('#ci').value.trim();if(!v)return;say(v,'u');$('#ci').value='';answer(v)});

$('#openCard').addEventListener('click',()=>{resetF();F.num.value=1;setView('list')});
setInterval(tick,60000);
$('#home').addEventListener('click',e=>{e.preventDefault();$('#chat').classList.remove('open');history.replaceState(null,'',location.pathname+location.search);scrollTo({top:0})});
let tipPause=false;$('#tipBtn').onclick=()=>{tipPause=!tipPause;$('#tipIco').setAttribute('d',tipPause?'M8 5l11 7-11 7z':'M9 6v12M15 6v12');$('#tipBtn').setAttribute('aria-label',tipPause?'Continuar':'Pausar')};
setInterval(()=>{if(tipPause)return;tipI++;$('#biaTip').textContent=t('tips')[tipI%4]},8000);


// ===== Login com Google e sincronização (Supabase) =====
const SB_URL='https://znsahvufdmqucnnmyrlc.supabase.co',SB_KEY='sb_publishable_xAHxNBk_ORScfiUQWRtQlA_b58iLfH6';
let sb=null,user=null,syncT=0,pulling=false,prof=null;
// Perfil da pessoa (apelido, seleção, time e avatar). pfSt: '' carregando, 'ok' ou 'err'.
let pf=null,pfSt='';
const pfRow=d=>({nick:d.nick||null,team:d.team||null,club:d.club||null,avatar:d.avatar||null});
async function savePerfil(row){
  if(DEMO){try{localStorage.setItem('bia-demo-prof',JSON.stringify(row))}catch(e){}}
  else{const u=user;try{const{error}=await sb.from('profiles').upsert({user_id:u.id,...row});if(error)throw error}catch(e){console.warn('b.IA perfil',e.message);return false}if(!user||user.id!=u.id)return false}
  pf=row;acctUI();return true}
let jrWant='';
function afterLogin(){const has=k=>{try{return !!localStorage.getItem(k)}catch(e){return false}};
  const n=has('bia-newprof');jrWant=n?'perfil':has('bia-join')||has('bia-newgrp')||shared.length||/[?&]grupo=/.test(location.search)?'quieto':'';try{localStorage.removeItem('bia-newprof')}catch(e){}
  grp.onLogin();if(n)setTimeout(()=>goTo('perfil'),60);if(DEMO)jr.afterLogin(jrWant)}
const fromOAuth=/[?&#](code|access_token)=/.test(location.href);
try{if(!DEMO&&/^https?:/.test(location.protocol))sb=createClient(SB_URL,SB_KEY)}catch(e){sb=null}
function queueSync(){if(!sb||!user||pulling)return;clearTimeout(syncT);syncT=setTimeout(push,700)}
async function push(){if(!user)return;try{const r=await sb.from('profiles').upsert({user_id:user.id,lang:L,fav_matches:[...fav],updated_at:new Date().toISOString()});if(r&&r.error)console.warn('b.IA sync',r.error.message)}catch(e){}}
let profErr=false;
const getProf=async()=>{const{data,error}=await sb.from('profiles').select('*').eq('user_id',user.id).maybeSingle();profErr=!!error;if(error)console.warn('b.IA pull',error.message);return data};
let wantSync=false;
async function pull(){if(!user)return;pulling=true;let data=null;try{data=await getProf();gotGoing=!profErr;pfSt=profErr?'err':'ok';if(!profErr)pf=pfRow(data||{});
  if(data){(data.fav_matches||[]).forEach(n=>fav.add(n));if(data.lang)L=data.lang;
    if(Array.isArray(data.going_matches)){going.clear();data.going_matches.forEach(n=>going.add(n));pendGo.forEach(n=>going.add(n))}}
  st.set('bia-going',JSON.stringify([...going]));
  try{localStorage.setItem('bia-fav',JSON.stringify([...fav]));localStorage.setItem('bia-lang',L)}catch(e){}
  }catch(e){if(!pfSt)pfSt='err'}applyLang();pulling=false;await push();if(pendGo.size&&gotGoing){pendGo.clear();await pushGoing()}
  try{prof=data||await getProf()}catch(e){prof=null}
  // pergunta o contato uma vez, só se o banco já tiver os campos novos
  // a jornada vem antes do convite de contato e do aviso de sincronizado, para não empilhar janelas
  const syn=wantSync;wantSync=false;if(pfSt=='ok'&&jr.afterLogin(jrWant))return;if(syn){openLogin();lgMsg(t('lgSynced'))}
  if(prof&&'contact_asked' in prof&&!prof.contact_asked)setTimeout(()=>openContact(),fromOAuth?1200:400)}
// ===== Contato para o grupo (opcional, com consentimento) =====
function openContact(){$('#lgw').hidden=false;lgMsg('');$('#lgS5').hidden=true;$('#lgS1').hidden=true;$('#lgS3').hidden=true;$('#lgS4').hidden=false;lgHead('');$('#lgT').textContent=t('ctT');
  const p=prof||{};$('#ctPhone').value=p.phone||'';$('#ctIg').value=p.instagram?'@'+p.instagram:'';$('#ctOk').checked=!!p.group_optin;$('#ctDel').hidden=!(p.phone||p.instagram);
  setTimeout(()=>$('#ctPhone').focus(),50)}
const normPhone=v=>{let d=v.replace(/\D/g,'');if(!d)return '';if(d.length>=10&&d.length<=11&&!v.trim().startsWith('+'))d='55'+d;return /^[0-9]{12,15}$/.test(d)?'+'+d:null};
const normIg=v=>{const x=v.trim().replace(/^@/,'').toLowerCase();if(!x)return '';return /^[a-z0-9._]{1,30}$/.test(x)?x:null};
async function saveContact(row,okMsg){const m=user.user_metadata||{};
  const{error}=await sb.from('profiles').upsert({user_id:user.id,lang:L,fav_matches:[...fav],name:m.full_name||m.name||null,contact_asked:true,updated_at:new Date().toISOString(),...row});
  if(error){console.warn('b.IA contato',error.message);lgMsg(t('ctNoDb'),1);return false}
  prof={...(prof||{}),...row,contact_asked:true};if(okMsg){lgMsg(okMsg);setTimeout(()=>{$('#lgw').hidden=true},1400)}else $('#lgw').hidden=true;return true}
$('#lgS4').addEventListener('submit',async e=>{e.preventDefault();lgMsg('');
  const ph=normPhone($('#ctPhone').value),ig=normIg($('#ctIg').value),ok=$('#ctOk').checked;
  if(ph===null)return lgMsg(t('ctBadPhone'),1);if(ig===null)return lgMsg(t('ctBadIg'),1);
  if(!ph&&!ig)return lgMsg(t('ctNeedOne'),1);if(!ok)return lgMsg(t('ctNeedOk'),1);
  saveContact({phone:ph,instagram:ig||null,group_optin:true,optin_at:new Date().toISOString()},t('ctSaved'))});
$('#ctSkip').onclick=()=>{if(prof&&prof.contact_asked){$('#lgw').hidden=true;return}saveContact({})};
$('#ctDel').onclick=()=>saveContact({phone:null,instagram:null,group_optin:false,optin_at:null},t('ctDeleted'));
$('#lgEdit').onclick=()=>openContact();
const esc=x=>String(x||'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const firstName=()=>{const m=(user||{}).user_metadata||{};return (m.full_name||m.name||(user||{}).email||'').split(/[ @]/)[0]};
function acctUI(){renderShared();$('#lgOut2').hidden=!user;const b=$('#acct');b.hidden=false;b.classList.toggle('on',!!user);
  if(user){const m=user.user_metadata||{},av=parseAv(pf&&pf.avatar),nm=(pf&&pf.nick)||firstName(),pic=av?avatarURL(av,pf.team):m.avatar_url||m.picture;
    b.innerHTML=(pic?`<img src="${esc(pic)}" alt="" referrerpolicy="no-referrer">`:`<b class="ini">${esc(nm.charAt(0).toUpperCase())}</b>`)+`<span>${esc(nm)}</span>`;b.setAttribute('aria-label',nm)}
  else{b.textContent=t('lgIn');b.removeAttribute('aria-label')}}
function lgMsg(m,err){const e=$('#lgMsg');e.textContent=m||'';e.classList.toggle('err',!!err)}
// Topo da janela: três avatares de exemplo para quem ainda não entrou, ou o rosto da própria pessoa.
function lgHead(k){const hd=$('#lgHd'),im=(u,c='')=>`<img src="${esc(u)}" class="${c}" alt="" referrerpolicy="no-referrer">`;hd.hidden=!k;$('.lg').dataset.k=k||'form';$('#lgWho').hidden=!k;if(!k)return;
  if(k=='in'){hd.innerHTML=[['6.9.0.4.0','BRA'],['3.7.1.0.0','BRA'],['1.11.4.8.0','JPN']].map(a=>im(avatarURL(parseAv(a[0]),a[1]))).join('');$('#lgT').textContent=t('lgT');$('#lgWho').textContent=t('lgP');return}
  const m=user.user_metadata||{},av=parseAv(pf&&pf.avatar),pic=av?avatarURL(av,pf.team):m.avatar_url||m.picture,nm=(pf&&pf.nick)||firstName();
  hd.innerHTML=pic?im(pic,'me'):`<b class="me">${esc(nm.charAt(0).toUpperCase())}</b>`;$('#lgT').textContent=nm;$('#lgWho').textContent=[teamName(pf&&pf.team,L),pf&&pf.club].filter(Boolean).join(' · ')||user.email||''}
function openWelcome(h,p){$('#lgw').hidden=false;lgMsg('');['1','3','4'].forEach(i=>{$('#lgS'+i).hidden=true});$('#lgS5').hidden=false;lgHead('in');$('#lgT').textContent=h;$('#lgWho').textContent=p;setTimeout(()=>$('#lgS5 .btn').focus(),50)}
function openLogin(){$('#lgw').hidden=false;lgMsg('');$('#lgS5').hidden=true;const u=!!user;$('#lgS1').hidden=u;$('#lgS3').hidden=!u;$('#lgS4').hidden=true;lgHead(u?'me':'in');$('#lgEdit').hidden=!(prof&&'contact_asked' in prof);$('#lgProf').textContent=per?per.editLabel():'';$('#lgNf').textContent=fav.size||'';
  if(!u)if(DEMO)lgMsg(t('lgDemo'));else if(!sb)lgMsg(t('lgOff'),1);setTimeout(()=>(u?$('#lgProf'):$('#lgGoogle')).focus(),50)}
$('#acct').onclick=openLogin;
$('#lgProf').onclick=()=>{$('#lgw').hidden=true;goTo('perfil')};
const signOut=async()=>{try{await sb.auth.signOut()}catch(e){}user=null;prof=null;pf=null;pfSt='';per?.onLogout();jr?.onLogout();fav.clear();gotGoing=false;going.clear();pendGo.clear();clearTimeout(goT);grp?.onLogout();try{localStorage.removeItem('bia-demo-user');localStorage.removeItem('bia-demo');localStorage.removeItem('bia-demo-prof');localStorage.removeItem('bia-going');localStorage.removeItem('bia-fav')}catch(e){}acctUI();render()};
$('#lgOut2').onclick=async()=>{await signOut();scrollTo({top:0})};
$$('[data-lgo]').forEach(b=>{b.onclick=()=>{$('#lgw').hidden=true;goTo(b.dataset.lgo)}});
$('#lgOut').onclick=async()=>{await signOut();$('#lgw').hidden=true;$('#acct').focus({preventScroll:true})};
$('#lgOut3').onclick=async()=>{await signOut();openLogin()};
$('#lgx').onclick=()=>{$('#lgw').hidden=true;dropPend()};
$('#lgw').addEventListener('click',e=>{if(e.target.id=='lgw'){$('#lgw').hidden=true;dropPend()}});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#navm').hidden){navMenu(false);$('#navMy').focus()}
  if(e.key=='Escape'&&!$('#lgw').hidden){$('#lgw').hidden=true;dropPend()}});
$('#lgGoogle').onclick=async()=>{if(DEMO){demoLogin();$('#lgw').hidden=true;acctUI();applyPend();render();afterLogin();return}
  if(!sb){lgMsg(t('lgOff'),1);return}lgMsg('');
  const{error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:'select_account'}}});if(error)lgMsg(t('lgErr')+' ('+error.message+')',1)};
{const h=new URLSearchParams((location.hash||'').slice(1)+'&'+(location.search||'').slice(1));const er=h.get('error_description')||h.get('error');
  if(er){setTimeout(()=>{openLogin();lgMsg(t('lgErr')+' ('+er.replace(/\+/g,' ')+')',1)},300);try{history.replaceState(null,'',location.pathname)}catch(e){}}}
grp=initGrupos({L:()=>L,ticket:TICKET,DEMO,SITE,waIco,fav,going,esc,t,dfmt,pr,sb:()=>sb,user:()=>user,toggleFav:n=>toggleFav(n,'grupos'),toggleGoing:n=>toggleGoing(n,'grupos'),
  team:c=>TM[c]?tn(c):slot(c),stage:k=>t('st')[k],code:c=>PCODE[c]||c,login:()=>$('#lgGoogle').click(),show:()=>goTo('grupos'),prof:()=>pf,first:firstName,edit:()=>goTo('perfil'),NOVO,changed:()=>{if(jr)render()}});
per=initPerfil({L:()=>L,DEMO,esc,user:()=>user,prof:()=>pf,state:()=>pfSt,saved:m=>{if(jr.saved())return;goTo('jogos');toast(m)},first:firstName,save:savePerfil,render,retry:()=>{pfSt='';render();pull()},
  login:()=>{try{localStorage.setItem('bia-newprof','1')}catch(e){}$('#lgGoogle').click()}});
jr=initJornada({L:()=>L,DEMO,user:()=>user,fav,first:firstName,hasProf:()=>per.has(),groups:()=>grp.count(),ready:()=>pfSt=='ok',goTo,toast,submitProf:()=>per.submit(),openWelcome,
  closeModal:()=>{$('#lgw').hidden=true},askLogin:(m,n)=>{if(n==2){goTo('jogos');return}try{localStorage.setItem(n==3?'bia-newgrp':'bia-newprof','1')}catch(e){}openLogin();lgMsg(m+(DEMO?' '+t('lgDemo'):''))}});
jr.render();
showMine(location.hash.slice(1));
let ready=false; // evita carregar duas vezes quando a sessão chega pelos dois caminhos
if(sb){sb.auth.getSession().then(({data})=>{user=data.session?data.session.user:null;acctUI();if(user&&!ready){ready=true;applyPend();afterLogin();pull()}}).catch(()=>acctUI());
  sb.auth.onAuthStateChange((ev,ses)=>{const was=user;user=ses?ses.user:null;acctUI();if(user&&!was&&!ready){ready=true;applyPend();wantSync=fromOAuth;afterLogin();pull()}if(!user){prof=null;pf=null;pfSt='';per.onLogout();jr.onLogout();ready=false}})}
else{if(DEMO&&st.get('bia-demo-user'))demoLogin();acctUI();if(user)afterLogin()}

applyLang();
if(shared.length)setTimeout(()=>$("#shared").scrollIntoView(),300);
