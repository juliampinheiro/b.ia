// Área "Meus grupos": criar, convidar e comparar jogos, agenda e cidades.
// Na prévia (x.DEMO) usa pessoas de exemplo; no site oficial fala com as funções de supabase/grupos.sql.
import {GT} from '../data/i18n-grupos.js';
import {CITY} from '../data/teams.js';
import {M as MM} from '../data/matches.js';
import {parseAv,avatarURL} from './avatar.js';
import {teamName} from './perfil.js';

export function initGrupos(x){
const box=document.getElementById('grupos'),M=[...MM].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)||a.n-b.n);
const g=k=>GT[x.L()][k],esc=x.esc;
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},take:k=>{const v=ls.get(k);try{localStorage.removeItem(k)}catch(e){}return v}};
const S={gs:null,cur:null,sel:[],tab:'agenda',city:'',f:'',panel:'',msg:'',err:'',sure:'',draft:'',busy:false,inv:null,img:null};
let seq=0,last=0;

// ----- dados -----
const demo=(()=>{
  const P={a:['Ana Exemplo',[1,34],[1,8,18,64]],c:['Carol Exemplo',[37],[5,12,34]],d:['Duda Exemplo',[1],[18,24,32]],l:['Lívia Exemplo',[64],[3,22,33,34]]};
  const PF={a:{team:'BRA',club:'Corinthians',avatar:'4.7.0.4.0'},c:{nick:'Cacau',team:'BRA',club:'Ferroviária',avatar:'6.9.0.4.1'},d:{team:'ARG',avatar:'2.4.5.1.0'},l:{nick:'Lili',team:'JPN',club:'Bahia',avatar:'1.11.4.8.1'}};
  const mk=(id,owner)=>({id,name:P[id][0],fav:P[id][1],going:P[id][2],owner}),me=owner=>({id:'me',me:true,name:'',fav:[],going:[],owner});
  let gs=null;try{gs=JSON.parse(ls.get('bia-demo-gs'))}catch(e){}
  if(!Array.isArray(gs))gs=x.NOVO?[]:[{id:'g1',name:'Arquibancada das amigas',code:'exemplo',owner:true,members:[me(true),mk('a'),mk('c'),mk('d'),mk('l')]}];
  const save=()=>ls.set('bia-demo-gs',JSON.stringify(gs)),code=()=>Math.random().toString(36).slice(2,12)+'demo',find=c=>gs.find(q=>q.code==c);
  const fail=m=>{throw new Error(m)};
  return {
    my_groups:()=>gs.map(q=>({...q,members:q.members.map(m=>({...m,...PF[m.id]}))})),
    group_invite:({invite})=>invite=='exemplo'?{name:'Arquibancada das amigas',by:'Ana'}:find(invite)?{name:find(invite).name,by:''}:null,
    group_create:({group_name})=>{const q={id:'g'+Date.now(),name:group_name,code:code(),owner:true,members:[me(true)]};gs.push(q);save();return q.id},
    group_join:({invite})=>{let q=find(invite);if(!q&&invite=='exemplo'){q={id:'g1',name:'Arquibancada das amigas',code:'exemplo',owner:false,members:[me(false),mk('a',true),mk('c'),mk('d'),mk('l')]};gs.push(q);save()}return q?q.id:fail('bad_invite')},
    group_remove:({member,gid})=>{const q=gs.find(z=>z.id==gid);if(member=='me')gs=gs.filter(z=>z!=q);else q.members=q.members.filter(m=>m.id!=member);save()},
    group_new_link:({gid})=>{const q=gs.find(z=>z.id==gid);q.code=code();save();return q.code}
  }})();
async function rpc(fn,args={}){
  if(x.DEMO)return demo[fn](args);
  const {gid,member,...rest}=args,a=fn=='group_remove'?{member}:fn=='group_new_link'?{gid}:rest;
  const {data,error}=await x.sb().rpc(fn,a);if(error)throw error;return data}
const errText=e=>{const m=String(e&&e.message||'');console.warn('grupos',m);return GT[x.L()].err[Object.keys(g('err')).find(k=>k!='x'&&m.includes(k))||'x']};
const signed=()=>!!x.user();
async function load(){
  if(!signed()){S.gs=null;render();return}
  const n=++seq;last=Date.now();
  try{const d=await rpc('my_groups');if(n!=seq||!signed())return;S.gs=d||[];S.err='';
    if(!S.gs.some(q=>q.id==S.cur)){S.cur=S.gs[0]?S.gs[0].id:null;S.sel=[]}
    const ids=group()?group().members.map(m=>m.id):[];S.sel=S.sel.filter(i=>ids.includes(i))
  }catch(e){if(n!=seq)return;if(!S.gs)S.err=errText(e)}
  render();x.changed()}
async function run(fn){if(S.busy)return;S.busy=true;S.msg='';render();try{await fn()}catch(e){S.msg=errText(e)}S.busy=false;render()}
const open=id=>{S.cur=id;S.sel=[];S.tab='agenda';S.city='';S.f=''};
const join=code=>run(async()=>{const id=await rpc('group_join',{invite:code});S.inv=null;cleanUrl();open(id);S.panel='';await load();go()});
const create=name=>run(async()=>{const id=await rpc('group_create',{group_name:name});S.draft='';open(id);S.panel='inv';await load();go()});
const cleanUrl=()=>{try{const u=new URL(location.href);u.searchParams.delete('grupo');history.replaceState(null,'',u.pathname+u.search+u.hash)}catch(e){}};
const go=()=>setTimeout(x.show,60);
async function readInvite(code){S.inv={code};
  try{const d=await rpc('group_invite',{invite:code});S.inv=d?{code,...d}:{code,bad:g('err').bad_invite}}catch(e){S.inv={code,bad:errText(e)}}
  render();go()}

// ----- cálculos -----
const group=()=>S.gs&&S.gs.find(q=>q.id==S.cur);
const COL=['#20252b','#a83e1c','#4d6150','#76508c','#1f5f86','#8a5a00','#8c2f55','#2f6b66'];
// Pessoas prontas para a tela: os jogos de quem está usando vêm sempre do que está marcado agora no site.
function people(q){
  const pf=q.members.map(m=>(m.me?x.prof():m)||{}),first=q.members.map((m,i)=>(pf[i].nick||(m.name||'').trim().split(/\s+/)[0]).toLowerCase());
  return q.members.map((m,i)=>{const w=(m.name||'').trim().split(/\s+/).filter(Boolean),dup=first.filter(f=>f==first[i]).length>1&&w.length>1;
    const p=pf[i],nick=(p.nick||'').trim(),a=parseAv(p.avatar),two=nick?nick.slice(0,2):w.length>1&&!x.DEMO?w[0][0]+w[w.length-1][0]:'';
    const nm=m.me?g('you'):nick||w.length?(nick||w[0])+(dup?' '+w[w.length-1][0]+'.':''):g('noname');
    return {id:m.id,me:!!m.me,owner:m.owner,raw:nm,nm:esc(nm),rini:(two||(w[0]||nm).slice(0,2)).toUpperCase(),ini:esc((two||(w[0]||nm).slice(0,2)).toUpperCase()),
      real:esc(m.me?'':w.join(' ')),team:teamName(p.team,x.L()),club:esc(p.club),face:a?avatarURL(a,p.team):'',
      col:COL[i%COL.length],pic:/^https:\/\//.test(m.pic||'')?m.pic:'',go:new Set(m.me?x.going:m.going),fav:new Set(m.me?x.fav:m.fav)}})}
const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+g('and')+a[a.length-1];
const nm=ps=>and(ps.map(p=>p.nm)),low=ps=>and(ps.map(p=>p.me?g('youL'):p.nm));
const goers=(m,ps)=>ps.filter(p=>p.go.has(m.n)),savers=(m,ps)=>ps.filter(p=>p.fav.has(m.n)&&!p.go.has(m.n));
// Jogos marcados por estas pessoas. S.f: go = alguém vai ao estádio, st = só salvos, ninguém vai ainda.
const marked=ps=>M.filter(m=>{const o=goers(m,ps).length,s=savers(m,ps).length;return S.f=='go'?o:S.f=='st'?!o&&s:o||s});
const dd=d=>x.dfmt(d,{day:'2-digit',month:'2-digit'}),wd=d=>x.dfmt(d,{weekday:'short'}).replace(/[.,]/g,'');
const team=c=>x.team(c),vs=m=>m.n==64?x.stage('F'):team(m.a)+' × '+team(m.b);
const gap=(a,b)=>Math.round((new Date(a+'T12:00:00Z')-new Date(b+'T12:00:00Z'))/864e5);
const today=()=>new Date(Date.now()-108e5).toISOString().slice(0,10);
// "Quase juntas": mesma cidade, até 3 dias de diferença, sem encontro já marcado entre os dois jogos.
function near(ps){const out=[],seen=new Set();
  M.forEach(m=>{const o=goers(m,ps);if(!o.length||m.date<today())return;ps.filter(p=>!o.includes(p)).forEach(p=>{
    const k=M.filter(k=>k.city==m.city&&k.n!=m.n&&k.date>=today()&&p.go.has(k.n)&&Math.abs(gap(m.date,k.date))<4).sort((a,b)=>Math.abs(gap(m.date,a.date))-Math.abs(gap(m.date,b.date)))[0];
    if(!k)return;
    const met=q=>M.some(z=>z.city==m.city&&q.go.has(z.n)&&p.go.has(z.n)&&Math.abs(gap(m.date,z.date))<4);
    const oth=o.filter(q=>!met(q));if(oth.length)out.push({p,k,m,o:oth,df:gap(m.date,k.date)})})});
  return out.sort((a,b)=>b.o.length-a.o.length).filter(r=>{const id=r.o.map(q=>[q.id,r.p.id].sort().join()+r.m.city);if(id.every(i=>seen.has(i)))return false;id.forEach(i=>seen.add(i));return true})}

// ----- telas -----
const av=p=>p.face?`<img class="gp-av gp-fc" src="${esc(p.face)}" alt="">`:p.pic?`<img class="gp-av" src="${esc(p.pic)}" alt="" referrerpolicy="no-referrer">`:`<span class="gp-av" style="background:${p.col}" aria-hidden="true">${p.ini}</span>`;
const avs=(ps,k=5)=>`<span class="gp-avs">${ps.slice(0,k).map(av).join('')}${ps.length>k?`<span class="gp-av" style="background:#5e5a53">+${ps.length-k}</span>`:''}</span>`;
const btn=(a,v,label,c='pill',more='')=>`<button type="button" class="${c}" data-gp="${a}" data-gv="${esc(v)}" ${more}>${label}</button>`;
// Cartão de uma pessoa: apelido, nome do Google, seleção e time do peito.
const about=(p,...more)=>[...more,p.team,p.club].filter(Boolean).join(' · ');
const vWho=p=>`<div class="gp-pf">${av(p)}<div><b>${p.me?esc((x.prof()||{}).nick||x.first()):p.nm}</b>${p.real&&p.real!=p.nm?`<small>${p.real}</small>`:''}${p.team?`<p>${g('pfT')} <strong>${p.team}</strong></p>`:''}${p.club?`<p>${g('pfC')} <strong>${p.club}</strong></p>`:''}${p.me?btn('perfil','',g('pfE')):''}</div></div>`;
// Só dá para marcar por você. Vendo os planos de outra pessoa, os botões somem para não parecer que são dela.
const mineOn=()=>!S.sel.length||S.sel.includes((group().members.find(m=>m.me)||{}).id);
// Uma linha por jogo: data e hora, o jogo com quem vai, e os mesmos botões da tabela de jogos.
function card(m,ps){const o=goers(m,ps),s=savers(m,ps),me=x.going.has(m.n),sv=x.fav.has(m.n);
  return `<article class="gp-c" id="gpj${m.n}"><div class="gp-dt"><b>${dd(m.date)}</b><span>${wd(m.date)}, ${m.time}</span></div>
  <div class="gp-inf"><div class="gp-vs">${vs(m)}</div><div class="gp-wh">${x.t('match')} ${m.n} · ${CITY[m.city][0]}, ${CITY[m.city][1]}</div>
  ${o.length?`<div class="gp-who">${avs(o)}<span>${g('goes')(nm(o),o.length)}</span></div>`:''}${s.length?`<div class="gp-who gp-mu">${avs(s)}<span>${g('saved')(nm(s),s.length)}</span></div>`:''}</div>
  ${mineOn()?`<div class="mact">${btn('going',m.n,(me?'<b aria-hidden="true">✓</b>':x.ticket)+g('go'),'goi',`aria-pressed="${me}"`)}${btn('fav',m.n,sv?'★':'☆','star',`aria-pressed="${sv}" aria-label="${g(sv?'svd':'sv')}" title="${g(sv?'svd':'sv')}"`)}</div>`:me&&!o.some(p=>p.me)?`<p class="gp-too">✓ ${g('tooMe')}</p>`:''}</article>`}
const cards=(ms,ps)=>`<div class="gp-cards">${ms.map(m=>card(m,ps)).join('')}</div>`;
const empty=(t,b='')=>`<div class="gp-emp"><p>${t}</p>${b}</div>`;
function vJogos(ps,all){const sel=S.sel.length,any=marked(ps);
  if(S.f&&!any.length)return empty(g('fE')[S.f]);
  if(S.f=='st')return cards(any,sel==1?all:ps);
  if(sel==1)return any.length?`<h3>${g('of')(ps[0].me?g('youL'):ps[0].nm)}</h3>${ps[0].me?'':`<p class="gp-hint gp-ro">${g('only')(ps[0].nm)}</p>`}${cards(any,all)}`:empty(g('noneP')(ps[0].nm));
  const need=sel||2,tg=any.filter(m=>goers(m,ps).length>=need),rest=any.filter(m=>!tg.includes(m));
  return `<h3>${sel?g('same'):g('tog')}</h3>${tg.length?cards(tg,ps):all.length<2?empty(g('none1'),btn('panel','inv',g('invite'),'btn y')):empty(g('none'))}
  ${rest.length?`<h3>${sel?g('restS'):g('rest')}</h3>${cards(rest,ps)}`:''}`}
// Uma linha por jogo, separada por dia. k: tg = juntas neste jogo, go = vai, st = só salvou.
function agenda(ps){const by=new Map();
  marked(ps).forEach(m=>{const o=goers(m,ps);
    const w={m,cells:ps.map(p=>p.go.has(m.n)?(o.length>1?'tg':'go'):p.fav.has(m.n)?'st':'')};by.set(m.date,[...(by.get(m.date)||[]),w])});
  return [...by].map(([d,games])=>({d,games}))}
const KN={tg:'kT',go:'kG',st:'kS'},SY={tg:'✓',go:'✓',st:'★'};
const min=t=>+t.slice(0,2)*60+ +t.slice(3),code=c=>x.code(c),vsC=m=>m.n==64?x.stage('F'):code(m.a)+' × '+code(m.b);
const wdl=d=>x.dfmt(d,{weekday:'long'});
// Quem marcou dois jogos no mesmo dia: avisa se os horários batem (menos de 3 h) ou se é só outra cidade.
const clashes=(games,ps)=>ps.map(p=>{const l=games.map(w=>w.m).filter(m=>p.go.has(m.n));if(l.length<2)return '';
  for(let i=1;i<l.length;i++)if(min(l[i].time)-min(l[i-1].time)<180)return g('clash')(p.nm,vsC(l[i-1]),vsC(l[i]),l[i].time==l[i-1].time);
  return new Set(l.map(m=>m.city)).size>1?g('sameDay')(p.nm,and(l.map(m=>CITY[m.city][0]))):''}).filter(Boolean);
function vAgenda(ps){const days=agenda(ps);if(!days.length)return empty(S.f?g('fE')[S.f]:g('agE'));
  const cell=k=>k?`<i class="gp-ce ${k}"><span aria-hidden="true">${SY[k]}</span><span class="gp-sr">${g(KN[k])}</span></i>`:'';
  return `<div class="gp-shr"><div class="gp-key">${['tg','go','st'].map(k=>`<span><i class="gp-ce ${k}" aria-hidden="true">${SY[k]}</i>${g(KN[k])}</span>`).join('')}</div>${btn('img','',x.waIco+g('imgB'),'btn wa',S.img?'aria-expanded="true"':'')}</div>${vImg()}
  <div class="gp-scr" tabindex="0" role="region" aria-label="${g('tA')}"><table class="gp-ag" style="--n:${ps.length}"><thead><tr><th scope="col">${g('gameC')}</th>${ps.map(p=>`<th scope="col">${av(p)}<small>${p.nm}</small></th>`).join('')}</tr></thead>${days.map(({d,games})=>`<tbody><tr class="gp-dy"><th scope="rowgroup" colspan="${ps.length+1}"><span>${dd(d)} <small>${wdl(d)}${games.length>1?`, ${g('games')(games.length)}`:''}</small></span></th></tr>${games.map(({m,cells})=>`<tr><th scope="row"><b class="gp-tm">${m.time}</b><span class="gp-mt"><b class="gp-lg">${vs(m)}</b><b class="gp-sm" aria-hidden="true">${vsC(m)}</b><small>${CITY[m.city][0]}</small></span></th>${cells.map(k=>`<td>${cell(k)}</td>`).join('')}</tr>`).join('')}${clashes(games,ps).map(t=>`<tr class="gp-cl"><td colspan="${ps.length+1}"><p>${t}</p></td></tr>`).join('')}</tbody>`).join('')}</table></div>`}

// ----- imagem da agenda -----
const canFile=f=>{try{return !!navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches}catch(e){return false}};
const canCopy=()=>!!(navigator.clipboard&&navigator.clipboard.write&&window.ClipboardItem);
const imgText=()=>g('imgT')(group().name,x.SITE);
function vImg(){const i=S.img;if(!i)return '';if(i.wait)return `<div class="gp-box gp-img"><p role="status">${g('imgW')}</p></div>`;
  const wa=`https://wa.me/?text=${encodeURIComponent(imgText())}`;
  return `<div class="gp-box gp-img"><img src="${i.url}" alt="${esc(g('imgA')(group().name))}"><div><h3>${g('imgH')}</h3><p>${g(i.share?'imgP':'imgPc')}</p><div class="gp-act">${i.share?btn('imgshare','',x.waIco+g('wa'),'btn wa'):''}
   ${!i.share&&canCopy()?btn('imgcopy','',g('imgC'),'btn y'):''}<a class="pill gp-dl" href="${i.url}" download="agenda-copa-2027.png">${g('imgD')}</a>${i.share?'':`<a class="btn wa" href="${wa}" target="_blank" rel="noopener">${g('imgO')}</a>`}${btn('imgx','',g('imgX'))}</div><p class="gp-hint">${g('imgN')}</p>${msgLine()}</div></div>`}
function dropImg(){if(S.img&&S.img.url)URL.revokeObjectURL(S.img.url);S.img=null}
async function makeImg(){
  const q=group(),all=people(q),ps=S.sel.length?all.filter(p=>S.sel.includes(p.id)):all,me=S.img={wait:true};render();
  try{await Promise.all(['400 60px Anton','500 24px Archivo','700 24px Archivo','800 24px Archivo'].map(f=>document.fonts.load(f)))}catch(e){}
  await Promise.all(ps.filter(p=>p.face).map(async p=>{const i=new Image();i.src=p.face;try{await i.decode();p.im=i}catch(e){}}));
  const blob=await new Promise(ok=>drawImg(q.name,ps,agenda(ps)).toBlob(ok,'image/png'));
  if(S.img!==me)return;if(!blob){S.img=null;render();return}
  const file=new File([blob],'agenda-copa-2027.png',{type:'image/png'});
  S.img={file,blob,url:URL.createObjectURL(blob),share:canFile(file)};S.msg='';render();box.querySelector('.gp-img')?.scrollIntoView({block:'nearest'})}
function drawImg(name,ps,rows){
  const P=56,D=330,CW=Math.max(104,Math.floor((1080-2*P-D)/ps.length)),W=Math.max(1080,2*P+D+CW*ps.length),RH=84,DH=58,T=330;
  const H=T+rows.reduce((h,w)=>h+DH+w.games.length*RH,0)+210;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  const text=(t,X,Y,font,col,al='left',max)=>{c.font=font;c.fillStyle=col;c.textAlign=al;c.textBaseline='alphabetic';
    if(max&&c.measureText(t).width>max){while(t.length>1&&c.measureText(t+'…').width>max)t=t.slice(0,-1);t+='…'}c.fillText(t,X,Y)};
  const rr=(X,Y,w,h,r)=>{c.beginPath();c.roundRect(X,Y,w,h,r)};
  const mark=(X,Y,w,h,k)=>{rr(X,Y,w,h,12);if(k=='st'){c.setLineDash([7,5]);c.lineWidth=2.5;c.strokeStyle='#8b857b';c.stroke();c.setLineDash([])}else{c.fillStyle=k=='tg'?'#e66a46':'#e8dfcf';c.fill()}
    const mx=X+w/2,my=Y+h/2;
    if(k=='st'){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?5.5:13;c.lineTo(mx+q*Math.cos(a),my+1+q*Math.sin(a))}c.closePath();c.fillStyle='#5e5a53';c.fill()}
    else{c.beginPath();c.moveTo(mx-11,my+1);c.lineTo(mx-3,my+9);c.lineTo(mx+12,my-9);c.lineWidth=5;c.lineCap=c.lineJoin='round';c.strokeStyle='#20252b';c.stroke()}};
  c.fillStyle='#f0eade';c.fillRect(0,0,W,H);
  let z=76;c.font=`400 ${z}px Anton`;const N=name.toLocaleUpperCase();while(z>38&&c.measureText(N).width>W-2*P)c.font=`400 ${--z}px Anton`;
  text(N,P,124,c.font,'#20252b','left',W-2*P);text(g('imgS'),P,172,'500 29px Archivo','#5e5a53');
  // na imagem vai o nome da pessoa: "Você" confundiria quem recebe
  const mine=()=>{const m=(x.user()||{}).user_metadata||{};return (x.prof()||{}).nick||(m.full_name||m.name||'').trim().split(/\s+/)[0]||g('noname')};
  ps.forEach((p,i)=>{const X=P+D+CW*i+CW/2,nome=p.me?mine():p.raw,ini=p.me&&x.DEMO?nome.slice(0,2).toUpperCase():p.rini;c.beginPath();c.arc(X,240,34,0,7);c.fillStyle=p.col;c.fill();if(p.im){c.save();c.clip();c.drawImage(p.im,X-34,206,68,68);c.restore()}else text(ini,X,249,'800 25px Archivo','#fff','center');text(nome,X,304,'700 23px Archivo','#20252b','center',CW-8)});
  let Y=T;
  rows.forEach(({d,games})=>{text(dd(d),P,Y+40,'800 29px Archivo','#20252b');const dw=c.measureText(dd(d)).width;text(wdl(d),P+dw+12,Y+40,'500 25px Archivo','#5e5a53');Y+=DH;
    games.forEach(({m,cells})=>{rr(P-14,Y,W-2*P+28,RH-8,16);c.fillStyle='#fffdf8';c.fill();
      text(m.time,P+6,Y+48,'800 28px Archivo','#a83e1c');text(vsC(m),P+98,Y+35,'800 27px Archivo','#20252b','left',D-104);text(CITY[m.city][0],P+98,Y+62,'500 22px Archivo','#5e5a53','left',D-104);
      cells.forEach((k,j)=>{if(k)mark(P+D+CW*j+6,Y+9,CW-12,RH-26,k)});Y+=RH})});
  let X=P;Y+=18;['tg','go','st'].forEach(k=>{mark(X,Y,64,40,k);const t=g(KN[k]);text(t,X+76,Y+28,'500 24px Archivo','#5e5a53');X+=76+c.measureText(t).width+34});
  c.fillStyle='#e66a46';c.fillRect(0,H-108,W,108);text(g('imgF'),P,H-43,'700 27px Archivo','#20252b');text('suacopanobrasil.com.br',W-P,H-39,'400 40px Anton','#20252b','right');
  return cv}
const LB={RIO:[4,33,'start'],SAO:[-19,8,'end'],BHZ:[-19,0,'end']};
// Mapa clicável: sem cidade escolhida, a lista resume quem passa por cada uma; com uma escolhida, mostra os jogos dela por data.
const nearBox=nr=>nr.length?`<h3>${g('near')}</h3><p class="gp-hint">${g('nearP')}</p><div class="gp-near">${nr.map(r=>`<div>${avs([r.p,...r.o])}<p>${g('nearL')(r.p.nm,CITY[r.m.city][0],dd(r.k.date),r.df,low(r.o),r.m.n)}</p>${btn('see',r.m.n,g('see')(r.m.n))}</div>`).join('')}</div>`:'';
function vCidades(ps){const by={},nr=near(ps),sel=S.city;
  M.forEach(m=>{const o=goers(m,ps);if(!o.length)return;const c=by[m.city]=by[m.city]||{ms:[],who:new Set()};c.ms.push([m,o]);o.forEach(p=>c.who.add(p))});
  const dots=Object.entries(CITY).sort((a,b)=>(a[0]==sel)-(b[0]==sel)).map(([k,c])=>{const [X,Y]=x.pr([c[2],c[3]]),n=by[k]?by[k].who.size:0,l=LB[k]||[-19,5,'end'],on=k==sel;
    return `<g class="gp-pin${n?'':' z'}${on?' on':''}" role="button" tabindex="0" data-gp="city" data-gv="${k}" aria-pressed="${on}" aria-label="${c[0]}: ${n?g('ppl')(n):g('ciNo')}">${n?`<circle class="r" cx="${X}" cy="${Y}" r="${on?17:14}"/><text class="n" x="${X}" y="${Y+5}" text-anchor="middle">${n}</text><text x="${X+l[0]}" y="${Y+l[1]}" text-anchor="${l[2]}">${c[0]}</text>`
    :`<circle cx="${X}" cy="${Y}" r="16" fill="transparent"/><circle class="r" cx="${X}" cy="${Y}" r="${on?8:5}"/><text x="${k=='RIO'?X:X-10}" y="${k=='RIO'?Y+22:Y+5}" text-anchor="${k=='RIO'?'start':'end'}">${c[0]}</text>`}</g>`}).join('');
  const li=Object.entries(by).sort((a,b)=>b[1].who.size-a[1].who.size||b[1].ms.length-a[1].ms.length);
  const one=()=>{const c=by[sel];return `<div class="gp-cth"><div><h3>${CITY[sel][0]}</h3><p>${CITY[sel][1]}</p></div>${btn('city','',g('ciAll'))}</div>${c?`<ol class="gp-ctl">${c.ms.map(([m,o])=>`<li><div class="gp-dt"><b>${dd(m.date)}</b><span>${wd(m.date)}, ${m.time}</span></div><div class="gp-inf"><div class="gp-vs">${vs(m)}</div><div class="gp-who">${avs(o)}<span>${g('goes')(nm(o),o.length)}</span></div></div></li>`).join('')}</ol>`:empty(g('ciE1')(CITY[sel][0]))}${nearBox(nr.filter(r=>r.m.city==sel))}`};
  const all=()=>`<h3>${g('ciH')}</h3><p class="gp-hint">${g('ciP')}</p><div class="gp-cts">${li.map(([k,c])=>btn('city',k,`<span><b>${CITY[k][0]}</b><small>${g('ppl')(c.who.size)}, ${g('games')(c.ms.length)}</small></span>${avs([...c.who],4)}<i aria-hidden="true">›</i>`,'gp-cr')).join('')}</div>`;
  return `<div class="gp-two"><div class="gp-map"><svg viewBox="0 0 440 405" role="group" aria-label="${g('map')}"><path d="${document.getElementById('land').getAttribute('d')}" fill="#ffffff1c" stroke="#ffffff66" stroke-width="1.5"/>${dots}</svg></div><div class="gp-ctp" aria-live="polite">${sel?one():li.length?all():empty(g('ciE'))}</div></div>${sel?'':nearBox(nr)}`}

const link=q=>(x.DEMO?location.origin+'/':x.SITE)+'?grupo='+q.code;
const msgLine=()=>`<p class="gp-msg" role="status">${esc(S.msg)}</p>`;
function vPanel(q){
  if(S.panel=='new')return `<div class="gp-box">${vForm(1)}</div>`;
  if(S.panel=='inv'){const m=g('msg')(q.name,link(q));return `<div class="gp-box"><h3>${g('invH')}</h3><p class="gp-bub" id="gpTxt">${esc(m)}</p><div class="gp-act"><a class="btn wa" href="https://wa.me/?text=${encodeURIComponent(m)}" target="_blank" rel="noopener">${x.waIco}${g('wa')}</a>${btn('copy','',g('copy'))}</div><p class="gp-hint">${g('invN')}</p>${msgLine()}</div>`}
  if(S.panel=='man')return `<div class="gp-box"><h3>${g('mgH')}</h3><ul class="gp-ppl2">${people(q).map(p=>`<li>${av(p)}<span><b>${p.nm}</b>${about(p,p.real!=p.nm&&p.real,p.owner&&g('made'))?`<small>${about(p,p.real!=p.nm&&p.real,p.owner&&g('made'))}</small>`:''}</span>${q.owner&&!p.me?btn('rm',p.id,S.sure==p.id?g('rmOk'):g('rm')):''}</li>`).join('')}</ul><div class="gp-act">${q.owner?btn('link','',g('link')):''}${btn('leave','',S.sure=='leave'?g('leaveOk'):g('leave'))}</div>${msgLine()}</div>`;
  return ''}
const vForm=canc=>`<form data-gpf="new" novalidate><label for="gpName">${g('name')}</label><input id="gpName" maxlength="40" autocomplete="off" placeholder="${g('nameEx')}" value="${esc(S.draft)}"><div class="gp-act"><button class="btn y" ${S.busy?'disabled':''}>${g('create')}</button>${canc?btn('panel','',g('cancel')):''}</div>${msgLine()}</form>`;
function vInvite(){const i=S.inv;
  if(i.bad)return `<div class="wrap gp-in"><div class="gp-box"><p role="status">${i.bad}</p><div class="gp-act">${btn('noinv','',g('jNo'))}</div></div></div>`;
  if(!i.name)return `<div class="wrap gp-in"><p>${g('load')}</p></div>`;
  return `<div class="wrap gp-in gp-hero"><div><h2>${esc(g('jT')(i.by,i.name))}</h2><p class="gp-lead">${g('jP')}</p></div><div class="gp-box"><h3>${g('jSee')}</h3><ul>${g('jSeeL').map(l=>`<li>${l}</li>`).join('')}</ul><h3>${g('jNot')}</h3><ul>${g('jNotL').map(l=>`<li>${l}</li>`).join('')}</ul><div class="gp-act">${btn('join',i.code,signed()?g('jInU'):g('jIn'),'btn y',S.busy?'disabled':'')}${btn('noinv','',g('jNo'))}</div><p class="gp-hint">${g('jQ')}</p>${msgLine()}</div></div>`}
function vGroup(q){const all=people(q),ps=S.sel.length?all.filter(p=>S.sel.includes(p.id)):all,n=S.sel.length,tg=M.filter(m=>goers(m,ps).length>=(n>1?n:2)),nx=n==1?null:tg.find(m=>m.date>=today());
  const say=!n?(all.length<2?g('sayA'):tg.length?g('say0')(g('games')(tg.length)):g('say00')):n==1?g('say1')(ps[0].me?g('youL'):ps[0].nm):tg.length?g('say2')(nm(ps),g('games')(tg.length)):g('sayN')(nm(ps));
  return `<div class="gp-head"><div class="wrap">
   <h3 class="gp-lh" id="gpPick">${g('pick')}${S.gs.length>1?`<small>${g('swap')}</small>`:''}</h3>
   <div class="gp-sw" role="group" aria-labelledby="gpPick">${S.gs.map(z=>{const on=z.id==q.id;return btn('open',z.id,`<span><b>${esc(z.name)}</b><small>${g('ppl')(z.members.length)}${on?` · <em>${g('opened')}</em>`:''}</small></span>`,'gp-sb',`aria-pressed="${on}"`)}).join('')}${btn('panel','new','+ '+g('newG'),'gp-sb gp-add',`aria-expanded="${S.panel=='new'}"`)}</div>
   ${S.panel=='new'?vPanel(q):''}
   <div class="gp-card"><div class="gp-hd"><div><h2>${esc(q.name)}</h2><p>${g('ppl')(all.length)}</p></div><div class="gp-act">${btn('panel','inv',g('invite'),'btn y',`aria-expanded="${S.panel=='inv'}"`)}${btn('panel','man',g('manage'),'pill',`aria-expanded="${S.panel=='man'}"`)}</div></div>
   ${S.panel=='new'?'':vPanel(q)}
   </div></div></div>
  ${nx?`<div class="gp-next"><div class="wrap"><div><p>${g('next')}, ${wd(nx.date)} ${dd(nx.date)} ${g('at')} ${nx.time}</p><b>${vs(nx)}</b><p>${CITY[nx.city][0]}, ${CITY[nx.city][1]}</p></div>${avs(goers(nx,ps))}</div></div>`:''}
  <div class="wrap gp-body"><div class="gp-tabs" role="tablist">${[['agenda','tA'],['cidades','tC'],['jogos','tJ']].map(z=>btn('tab',z[0],g(z[1]),'',`role="tab" aria-selected="${S.tab==z[0]}"`)).join('')}</div><div class="gp-flt">${all.length>1?`<h3>${g('who')}</h3><div class="gp-ppl" role="group" aria-label="${g('who')}">${btn('who','',g('all'),'gp-pb gp-all',`aria-pressed="${!n}"`)}${all.map(p=>btn('who',p.id,av(p)+p.nm,'gp-pb',`aria-pressed="${S.sel.includes(p.id)}"`)).join('')}</div>`:''}<p class="gp-say" aria-live="polite">${say}</p>${n==1?vWho(ps[0]):''}${S.tab=='cidades'?'':`<div class="gflt" role="group" aria-label="${g('fL')}"><b aria-hidden="true">${g('fL')}</b>${['','go','st'].map(k=>btn('flt',k,g('f'+(k||0)),'pill',`aria-pressed="${S.f==k}"`)).join('')}</div>`}</div>${S.tab=='jogos'?vJogos(ps,all):S.tab=='agenda'?vAgenda(ps):vCidades(ps)}</div>`}
function render(){
  const f=box.contains(document.activeElement)?document.activeElement:null,fk=f&&(f.id?'#'+f.id:f.dataset.gp?`[data-gp="${f.dataset.gp}"][data-gv="${CSS.escape(f.dataset.gv)}"]`:''),q=group();
  let h=x.DEMO?`<div class="gp-demo"><div class="wrap"><span>${g('demo')}</span>${S.inv?'':btn('demoinv','',g('demoI'),'gp-lk')}</div></div>`:'';
  if(S.inv)h+=vInvite();
  else if(q)h+=vGroup(q);
  else if(signed()&&S.err)h+=`<div class="wrap gp-in"><div class="gp-box"><p>${esc(S.err)}</p><div class="gp-act">${btn('retry','',g('retry'))}</div></div></div>`;
  else if(signed()&&!S.gs)h+=`<div class="wrap gp-in"><p>${g('load')}</p></div>`;
  else h+=`<div class="wrap gp-in gp-hero"><div><h2>${g('h')}</h2><p class="gp-lead">${g('s')}</p></div><div class="gp-box">${signed()?vForm():`<h3>${g('outH')}</h3><p>${g('outP')}</p><div class="gp-act">${btn('login','',g('outB'),'btn y')}</div>`}</div></div>`;
  box.innerHTML=h;if(fk)box.querySelector(fk)?.focus({preventScroll:true})}

box.addEventListener('input',e=>{if(e.target.id=='gpName')S.draft=e.target.value});
box.addEventListener('submit',e=>{e.preventDefault();const v=S.draft.trim();if(!v){S.msg=g('needName');render();document.getElementById('gpName').focus();return}
  if(signed())create(v)});
// Setas e Enter no mapa: as cidades são desenho, não botões de verdade.
box.addEventListener('keydown',e=>{const c=e.target.closest('g[data-gp]');if(c&&(e.key=='Enter'||e.key==' ')){e.preventDefault();c.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
// Redesenha sem deixar a tela pular: o que foi tocado continua no mesmo lugar.
function keep(b){const s=`[data-gp="${b.dataset.gp}"][data-gv="${CSS.escape(b.dataset.gv)}"]`,at=e=>(e.closest('.gp-map')||e).getBoundingClientRect().top,y=at(b);render();const n=[...box.querySelectorAll(s)].find(e=>e.tagName==b.tagName);if(n)scrollBy({top:at(n)-y,behavior:'instant'})}
box.addEventListener('click',e=>{const b=e.target.closest('[data-gp]');if(!b)return;const a=b.dataset.gp,v=b.dataset.gv,q=group();
  if(a!='rm'&&a!='leave')S.sure='';
  if(['who','tab','open','panel','going','fav','flt'].includes(a))dropImg();
  if(a=='img'){if(S.img&&!S.img.wait){dropImg();render()}else if(!S.img)makeImg();return}
  if(a=='imgx'){dropImg();render();return}
  if(a=='imgshare'){navigator.share({files:[S.img.file],text:imgText()}).catch(e=>{if(e.name!='AbortError'){S.msg=g('imgE');render()}});return}
  if(a=='imgcopy'){const say=k=>{S.msg=g(k);render()};navigator.clipboard.write([new ClipboardItem({'image/png':S.img.blob})]).then(()=>say('imgOk'),()=>say('imgE'));return}
  if(a=='perfil'){x.edit();return}
  if(a=='going'){x.toggleGoing(+v);return}
  if(a=='fav'){x.toggleFav(+v);return}
  if(a=='flt'){S.f=v;keep(b);return}
  if(a=='who'){if(!v)S.sel=[];else S.sel=S.sel.includes(v)?S.sel.filter(i=>i!=v):[...S.sel,v];if(S.sel.length==q.members.length&&S.sel.length<2)S.sel=[];keep(b);return}
  else if(a=='city'){S.city=S.city==v?'':v;keep(b);const p=box.querySelector('.gp-ctp'),y=p.getBoundingClientRect().top;if(y<70||y>innerHeight-220)scrollBy({top:y-innerHeight*(innerWidth>820?.12:.56),behavior:'instant'});return}
  else if(a=='tab')S.tab=v;
  else if(a=='open'){open(v);S.panel='';S.msg=''}
  else if(a=='panel'){S.panel=S.panel==v?'':v;S.msg='';render();if(v=='new')document.getElementById('gpName')?.focus();return}
  else if(a=='see'){S.tab='jogos';S.f='';render();const c=document.getElementById('gpj'+v);if(c){c.scrollIntoView({block:'center'});c.querySelector('button')?.focus({preventScroll:true})}return}
  else if(a=='copy'){const ok=m=>{S.msg=m;render()};(navigator.clipboard?navigator.clipboard.writeText(document.getElementById('gpTxt').textContent):Promise.reject()).then(()=>ok(g('copied')),()=>ok(g('copyNo')));return}
  else if(a=='link'){run(async()=>{await rpc('group_new_link',{gid:q.id});await load();S.msg=g('linked')});return}
  else if(a=='rm'||a=='leave'){const id=a=='rm'?v:q.members.find(m=>m.me).id,k=a=='rm'?v:'leave';if(S.sure!=k){S.sure=k;render();return}
    S.sure='';run(async()=>{await rpc('group_remove',{member:id,gid:q.id});if(a=='leave')S.panel='';await load()});return}
  else if(a=='join'){if(!signed()){ls.set('bia-join',v);x.login();return}join(v);return}
  else if(a=='login'){ls.set('bia-newgrp','1');x.login();return}
  else if(a=='noinv'){S.inv=null;S.msg='';cleanUrl()}
  else if(a=='demoinv'){readInvite('exemplo');return}
  else if(a=='retry'){S.err='';render();load();return}
  render()});
// Atualiza os planos das amigas quando a pessoa volta para a aba
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.gs&&Date.now()-last>3e4)load()});
{let c='';try{c=new URLSearchParams(location.search).get('grupo')||''}catch(e){}if(/^[a-z0-9]{6,40}$/.test(c))readInvite(c)}
return {render,count:()=>S.gs?S.gs.length:0,
  // filtro "Meus grupos" da tabela de jogos: primeiro o grupo, depois quem
  hit(f,m){const q=S.gs&&S.gs.find(z=>z.id==f.g);if(!q)return true;const ps=people(q);if(f.w=='tg')return goers(m,ps).length>1;return ps.some(p=>(!f.w||p.id==f.w)&&(p.go.has(m.n)||p.fav.has(m.n)))},
  whoLine(id,m){const q=S.gs&&S.gs.find(z=>z.id==id);if(!q)return '';const ps=people(q),o=goers(m,ps),s=savers(m,ps);
    return (o.length?`<div class="gp-who">${avs(o)}<span>${g('goes')(nm(o),o.length)}</span></div>`:'')+(s.length?`<div class="gp-who gp-mu">${avs(s)}<span>${g('saved')(nm(s),s.length)}</span></div>`:'')},
  filter(el,f){const q=S.gs&&S.gs.find(z=>z.id==f.g);if(!q)f.g=f.w='';else if(f.w&&f.w!='tg'&&!q.members.some(m=>m.id==f.w))f.w='';
    el.hidden=!(S.gs&&S.gs.length);if(el.hidden){el.innerHTML='';return}
    const b=(k,v,l,on,c='pill')=>`<button type="button" class="${c}" data-gf="${k}" data-gfv="${esc(v)}" aria-pressed="${on}">${l}</button>`;
    el.innerHTML=`<div role="group" aria-labelledby="gfA"><b id="gfA">${g('fMy')}</b>${S.gs.map(z=>b('g',z.id,esc(z.name),z.id==f.g)).join('')}</div>${q?`<div class="gf2" role="group" aria-labelledby="gfB"><b id="gfB">${g('fWho')}</b>${b('w','',g('all'),!f.w)}${b('w','tg',g('tog'),f.w=='tg')}${people(q).map(p=>b('w',p.id,av(p)+p.nm,f.w==p.id,'pill gfp')).join('')}</div>`:''}`},
  needGo:()=>g('needGo'),goLabel:()=>g('go'),
  // depois do login: conclui o que a pessoa tinha pedido (entrar ou criar) e carrega os grupos
  onLogin(){const j=ls.take('bia-join'),n=ls.take('bia-newgrp');if(j){join(j);return}load().then(()=>{if(n){go();setTimeout(()=>document.getElementById('gpName')?.focus({preventScroll:true}),500)}})},
  onLogout(){seq++;dropImg();S.gs=null;S.cur=null;S.sel=[];S.panel='';render()},
  drop(){ls.take('bia-join');ls.take('bia-newgrp')}}
}
