// Área "Meu perfil": apelido, seleção, time do peito e avatar com a camisa 1 ou 2.
import {PT} from '../data/i18n-perfil.js';
import {TM} from '../data/teams.js';
import {KITS,PLAYOFF,CLUBS} from '../data/kits.js';
import {SKIN,HAIRC,HAIRS,EXTRAS,parseAv,avatarURL,shirtURL,team} from './avatar.js';

const START=[2,5,1,0,0]; // pele, cabelo, cor, detalhes, camisa
export const teamName=(c,L)=>{c=team(c);const n=c&&(PLAYOFF[c]||TM[c]);return n?n[L=='pt'?0:1]:''};
export function initPerfil(x){
const box=document.getElementById('perfil'),esc=x.esc,g=k=>PT[x.L()][k];
let d=null,dirty=false,busy=false,msg='',sure=false;
const has=p=>!!(p&&(p.nick||p.team||p.club||p.avatar));
const draft=()=>{const p=x.prof()||{};return {nick:p.nick||'',team:team(p.team),club:p.club||'',av:parseAv(p.avatar)||[...START]}};
const sub=()=>[teamName(d.team,x.L()),d.club.trim()].filter(Boolean).map(esc).join(' · ');
const pick=(k,v,on,label,inner,c='')=>`<button type="button" class="pf-o ${c}" data-pf="${k}" data-pv="${v}" aria-pressed="${on}" aria-label="${label}" title="${label}">${inner}</button>`;
const set=(l,h,now='')=>`<div class="pf-g" role="group" aria-label="${l}"><h4>${l}${now?`: <span>${now}</span>`:''}</h4><div class="pf-r">${h}</div></div>`;
function vForm(){const [s,h,c,e,k]=d.av,L=x.L(),w=(i,v)=>{const a=[...d.av];a[i]=v;a[3]&=15;return a} // miniaturas de cabelo sempre sem boné

  const codes=Object.keys(KITS).map(z=>[z,teamName(z,L)]).sort((a,b)=>a[1].localeCompare(b[1],L));
  return `<div class="pf-two"><div class="pf-pv"><img src="${esc(avatarURL(d.av,d.team))}" alt="${g('face')}" width="240" height="240"><div><p>${g('pv')}</p><b id="pfNm">${esc(d.nick.trim()||x.first())}</b><span id="pfSub">${sub()}</span></div></div>
  <form novalidate>
   <div class="gp-box"><h3>${g('you')}</h3>
    <div class="pf-f"><label for="pfNick">${g('nick')}</label><input id="pfNick" maxlength="16" autocomplete="off" placeholder="${g('nickE')}" value="${esc(d.nick)}" aria-describedby="pfNickH"><p class="gp-hint" id="pfNickH">${g('nickH')}</p></div>
    <div class="pf-f"><label for="pfTeam">${g('team')}</label><select id="pfTeam"><option value="">${g('teamE')}</option>${codes.map(([z,n])=>`<option value="${z}" ${z==d.team?'selected':''}>${n}</option>`).join('')}</select></div>
    <div class="pf-f"><label for="pfClub">${g('club')}</label><input id="pfClub" maxlength="30" autocomplete="off" list="pfClubs" placeholder="${g('clubE')}" value="${esc(d.club)}" aria-describedby="pfClubH"><datalist id="pfClubs">${CLUBS.map(z=>`<option value="${z}">`).join('')}</datalist><p class="gp-hint" id="pfClubH">${g('clubH')}</p></div>
    ${d.team?set(g('shirt'),[0,1].map(i=>pick(4,i,k==i,g('s'+(i+1)),`<img src="${esc(shirtURL(d.team,i))}" alt=""><span>${g('s'+(i+1))}</span>`,'pf-sh')).join(''))+`<p class="gp-hint">${g('shirtH')}</p>`:`<p class="gp-hint">${g('shirtN')}</p>`}</div>
   <div class="gp-box"><h3>${g('face')}</h3>
    ${set(g('skin'),SKIN.map((z,i)=>pick(0,i,s==i,g('skinN')(i+1),`<i style="background:${z}"></i>`,'pf-sw')).join(''))}
    ${set(g('hair'),Array.from({length:HAIRS},(_,i)=>pick(1,i,h==i,g('hairs')[i],`<img src="${esc(avatarURL(w(1,i),d.team))}" alt="">`,'pf-ha')).join(''),g('hairs')[h])}
    ${h||e&2?set(h==13?g('colV'):g('col'),HAIRC.map((z,i)=>pick(2,i,c==i,g('cols')[i],`<i style="background:${z}"></i>`,'pf-sw')).join('')):''}
    ${set(g('ext'),Array.from({length:EXTRAS},(_,i)=>pick(3,1<<i,!!(e&1<<i),g('exts')[i],g('exts')[i],'pf-tx')).join(''))}${e&16?`<p class="gp-hint">${g('hatH')}</p>`:''}</div>
   <div class="pf-sv"><div class="gp-act"><button class="btn y" ${busy?'disabled':''}>${busy?g('saving'):g('save')}</button><p class="gp-msg" id="pfMsg" role="status">${msg||(dirty?g('dirty'):'')}</p></div><p class="gp-hint">${g('see')}</p>
    ${has(x.prof())?`<button type="button" class="gp-lk" data-pf="reset">${g(sure?'resetOk':'reset')}</button>`:''}</div>
  </form></div>`}
function render(){
  const f=box.contains(document.activeElement)?document.activeElement:null,fk=f&&(f.id?'#'+f.id:f.dataset.pf?`[data-pf="${f.dataset.pf}"]${f.dataset.pv?`[data-pv="${f.dataset.pv}"]`:''}`:''),st=x.state();
  let h=x.DEMO?`<div class="gp-demo"><div class="wrap"><span>${g('demo')}</span></div></div>`:'';
  if(!x.user())h+=`<div class="wrap gp-in gp-hero"><div><h2>${g('h')}</h2><p class="gp-lead">${g('s')}</p></div><div class="gp-box"><h3>${g('outH')}</h3><p>${g('outP')}</p><div class="gp-act"><button type="button" class="btn y" data-pf="login">${g('outB')}</button></div></div></div>`;
  else if(st!='ok')h+=`<div class="wrap gp-in"><p role="status">${g(st=='err'?'errL':'load')}</p>${st=='err'?`<p class="pf-rt"><button type="button" class="pill" data-pf="retry">${g('retry')}</button></p>`:''}</div>`;
  else{if(!d||!dirty)d=draft();h+=`<div class="wrap pf-in"><h2>${g('h')}</h2><p class="gp-lead">${g('s')}</p>${vForm()}</div>`}
  box.innerHTML=h;if(fk)box.querySelector(fk)?.focus({preventScroll:true})}
const touch=()=>{dirty=true;msg='';sure=false};
box.addEventListener('input',e=>{const k={pfNick:'nick',pfClub:'club'}[e.target.id];if(!k)return;d[k]=e.target.value;touch();
  document.getElementById('pfNm').textContent=d.nick.trim()||x.first();document.getElementById('pfSub').innerHTML=sub();document.getElementById('pfMsg').textContent=g('dirty')});
box.addEventListener('change',e=>{if(e.target.id=='pfTeam'){d.team=e.target.value;touch();render()}});
async function save(row,ok){busy=true;msg='';render();const good=await x.save(row);busy=false;sure=false;if(good)dirty=false;msg=good&&ok=='saved'?'':g(good?ok:'err');x.render();if(good&&ok=='saved')x.saved(g('toJ'))}
const tidy=v=>v.replace(/\s+/g,' ').trim()||null;
box.addEventListener('submit',e=>{e.preventDefault();if(!busy)save({nick:tidy(d.nick),team:d.team||null,club:tidy(d.club),avatar:d.av.join('.')},'saved')});
box.addEventListener('click',e=>{const b=e.target.closest('[data-pf]');if(!b)return;const k=b.dataset.pf,v=+b.dataset.pv;
  if(k=='login'){x.login();return}
  if(k=='retry'){x.retry();return}
  if(k=='reset'){if(!sure){sure=true;render();return}save({nick:null,team:null,club:null,avatar:null},'gone');return}
  if(k=='3')d.av[3]^=v;else d.av[k]=v;touch();render()});
return {render,has:()=>has(x.prof()),submit(){box.querySelector('form')?.requestSubmit()},onLogout(){d=null;dirty=false;msg='';sure=false},editLabel:()=>g(has(x.prof())?'edit':'make')}
}
