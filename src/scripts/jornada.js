// Jornada "Monte a sua Copa": 1 perfil, 2 jogos, 3 grupo.
// Aparece como boas-vindas no primeiro login, como barra guia e como cartão enquanto faltar algum passo.
import {JT} from '../data/i18n-jornada.js';

const KEY='bia-jr',DONE=9;
export function initJornada(x){
const g=k=>JT[x.L()][k],bar=document.getElementById('jrBar'),$=s=>document.querySelector(s);
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return x.user()&&v&&v.u==x.user().id?v.s:0}catch(e){return 0}};
const write=s=>{try{localStorage.setItem(KEY,JSON.stringify({u:x.user().id,s}))}catch(e){}step=s};
let step=0,just=-1; // just: quantos jogos havia ao salvar o perfil; o aviso some quando a pessoa escolhe outro
const dones=()=>[x.hasProf(),x.fav.size>0,x.groups()>0];
const WHERE=['perfil','jogos','grupos'];
const seen=id=>{const e=document.getElementById(id);if(!e||e.hidden)return false;const r=e.getBoundingClientRect();return r.top<innerHeight*.7&&r.bottom>160};

function go(s){write(s);render();if(s<=3)x.goTo(WHERE[s-1])}
function finish(){write(DONE);render();x.goTo('meus');x.toast(g(dones().every(Boolean)?'end':'endP'))}
function main(){
  if(step==1){if(seen('perfil'))x.submitProf();else x.goTo('perfil')}
  else if(step==2)go(3);
  else finish()}

function drawBar(){
  const on=step>=1&&step<=3&&!!x.user();bar.hidden=!on;document.body.classList.toggle('jron',on);if(!on)return;
  const n=x.fav.size,txt=step==1?g('b1'):step==2?(just==n?g('saved')+' ':'')+g('b2'):g(x.groups()?'b3g':'b3');
  const act=step==1?g(seen('perfil')?'go1':'go1b'):step==2?g(n?'go2':'skip'):g(x.groups()?'go3':'skip');
  const h=`<div class="jr-dots" aria-hidden="true">${[1,2,3].map(i=>`<i class="${i<step?'ok':i==step?'on':''}"></i>`).join('')}</div>
   <div class="jr-tx" role="status"><small>${g('of')(step)}${step==2&&n?` · ${g('n')(n)}`:''}</small><b>${txt}</b></div>
   <div class="jr-bt">${step==1?`<button type="button" class="jr-sk" data-jr="skip">${g('skip')}</button>`:''}<button type="button" class="btn ${act==g('skip')?'w':'y'}" data-jr="main">${act}</button></div>
   <button type="button" class="jr-x" data-jr="close" aria-label="${g('close')}">×</button>`;
  if(bar.dataset.h!=h){const f=bar.contains(document.activeElement)&&document.activeElement.dataset.jr;bar.innerHTML=h;bar.dataset.h=h;if(f)bar.querySelector(`[data-jr="${f}"]`)?.focus({preventScroll:true})}}

// Cartão: na página inicial para todo mundo; em Minha Copa só para quem entrou e ainda não terminou.
function drawCards(){
  const u=!!x.user(),d=dones(),left=d.filter(v=>!v).length,wait=u&&!x.ready();
  document.querySelectorAll('[data-jrcard]').forEach(e=>{const home=e.dataset.jrcard=='home',hide=wait||(u&&!left)||(!home&&(!u||!bar.hidden));e.hidden=hide;if(hide)return;
    const nx=d.indexOf(false);
    const h=`<div class="jr-hd"><h3>${g(u?'cardU':'card')}</h3><p>${u?g('left')(left):g('cardP')}</p></div>
     <ol class="jr-st">${g('steps').map((s,i)=>`<li class="${u&&d[i]?'ok':u&&i==nx?'nx':''}"><button type="button" data-jr="to" data-n="${i+1}"><i aria-hidden="true">${u&&d[i]?'✓':i+1}</i><span><b>${s[0]}</b><small>${u&&d[i]?g('okS'):s[1]}</small></span></button></li>`).join('')}</ol>
     <button type="button" class="btn y jr-cta" data-jr="cta">${u?g('cont'):g('start')}</button>${home&&x.DEMO?`<a class="jr-dm" href="?novo=1">${g('demo')}</a>`:''}`;
    if(e.dataset.h!=h){e.innerHTML=h;e.dataset.h=h}})
  const c=$('#ctaMine');if(c)c.textContent=g(u&&!left?'heroOk':'hero')}
function render(){drawBar();drawCards()}

// Sem conta: abre o login e, na volta, começa pelo perfil.
function begin(n){
  if(!x.user()){x.askLogin(n==2?'':g('need'),n);return}
  const d=dones(),s=n||d.indexOf(false)+1;
  if(!s){x.goTo('meus');return}
  just=-1;go(s)}
function welcome(){
  $('#lgS5').innerHTML=`<ol class="jr-wl">${g('steps').map((s,i)=>`<li><i aria-hidden="true">${i+1}</i><span><b>${s[0]}</b><small>${s[1]}</small></span></li>`).join('')}</ol><button type="button" class="btn y lgfull" data-jr="begin">${g('begin')}</button><p class="lgend jr-ce"><button type="button" class="flk" data-jr="later">${g('later')}</button></p>`;
  x.openWelcome(g('hi')(x.first()),g('hiP'))}

document.addEventListener('click',e=>{const b=e.target.closest('[data-jr]');if(!b)return;const k=b.dataset.jr;
  if(k=='main')main();
  else if(k=='skip')go(step+1);
  else if(k=='close'){write(DONE);render();x.toast(g('closed'))}
  else if(k=='to')begin(+b.dataset.n);
  else if(k=='cta')begin(0);
  else if(k=='begin'){x.closeModal();go(1)}
  else if(k=='later'){x.closeModal();dismiss()}});
function dismiss(){if(x.user()&&!step){write(DONE);render()}}

return {render,begin,dismiss,spy(){if(step==1)drawBar()},
  // Depois do login, com o perfil já carregado. want: 'perfil' começa direto; 'quieto' não abre as boas-vindas agora.
  afterLogin(want){step=read();if(x.hasProf()&&step<2&&!want){render();return false}
    if(want=='perfil'&&!x.hasProf()){just=-1;go(1);return true}
    if(!step&&!want&&!x.hasProf()){welcome();render();return true}
    render();return step>0&&step<DONE},
  // Salvou o perfil: dentro da jornada, segue para os jogos.
  saved(){if(step!=1)return false;just=x.fav.size;go(2);return true},
  onLogout(){step=0;just=-1;render()}}
}
