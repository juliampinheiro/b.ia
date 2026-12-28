// Avatar em SVG (rosto + gola da camisa). Fica guardado como texto curto: pele.cabelo.cor.detalhes.camisa
import {KITS,NOKIT} from '../data/kits.js';
export const SKIN=['#fbe0cf','#f3c9a9','#e5b088','#cf9466','#b1764a','#8d5a37','#6b4129','#472b1d'];
export const HAIRC=['#17130f','#3b2417','#6a4327','#a36a3a','#c4552b','#e2b65a','#9a9a9a','#f1efe9','#e07aa6','#3f7fc0'];
export const HAIRS=14,EXTRAS=5; // detalhes somados: 1 óculos, 2 barba, 4 brincos, 8 sardas, 16 boné
const LIM=[SKIN.length,HAIRS,HAIRC.length,1<<EXTRAS,2];
// Vem do banco e pode ter sido escrito por outra pessoa: só aceita números dentro dos limites.
export function parseAv(s){if(!/^\d{1,2}(\.\d{1,2}){4}$/.test(s||''))return null;const v=s.split('.').map(Number);return v.every((n,i)=>n<LIM[i])?v:null}
export const team=c=>Object.hasOwn(KITS,c||'')?c:'';
const cir=l=>l.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
const CAP='<path d="M36 52C32 24 46 15 61 15s28 9 23 37c-2-9-5-14-9-17-9 3-21 3-30 0-4 3-7 8-9 17z"/>';
const PART='<path d="M36 56C31 26 44 16 60 16s29 10 24 40c-3-12-10-21-24-26-14 5-21 14-24 26z"/>';
const CURL=[[40,36,9],[45,26,10],[55,20,10],[66,20,10],[76,26,10],[81,37,9]];
// black power: bola grande com a borda crespa
const AFRO='<circle cx="60" cy="43" r="40"/>'+cir(Array.from({length:22},(_,i)=>{const a=i*Math.PI/11;return [+(60+39*Math.cos(a)).toFixed(1),+(43+39*Math.sin(a)).toFixed(1),4.2]}));
// boné nas cores da camisa: o cabelo aparece só abaixo da aba; coque some e black power vira volume dos lados
const HAT=([a,b])=>`<path d="M34 38C32 17 45 9 60 9s28 8 26 29z" fill="${a}"/><path d="M60 9c-9 5-13 15-13 27M60 9c9 5 13 15 13 27" fill="none" stroke="#20252b" stroke-opacity=".22" stroke-width="1.3"/><circle cx="60" cy="9" r="2.6" fill="${b}"/><path d="M31 41c-1-5 3-8 8-9 13-3 29-3 42 0 5 1 9 4 8 9-17-5-41-5-58 0z" fill="${b}"/><path d="M34 38C32 17 45 9 60 9s28 8 26 29M31 41c-1-5 3-8 8-9 13-3 29-3 42 0 5 1 9 4 8 9-17-5-41-5-58 0z" fill="none" stroke="#20252b" stroke-opacity=".3" stroke-width="1.2"/>`;
const HATBACK={7:'<path d="M36 40h48v50H36z"/>'+cir([[34,50,12],[31,64,12],[33,79,12],[86,50,12],[89,64,12],[87,79,12],[42,92,11],[78,92,11]]),11:'<path d="M82 42c17-5 22 11 17 25-3 10 1 15-5 21-10-4-12-14-9-23 2-9 2-16-3-23z"/>',9:'<circle cx="31" cy="54" r="20"/><circle cx="89" cy="54" r="20"/><circle cx="37" cy="72" r="13"/><circle cx="83" cy="72" r="13"/>',10:''};
// cada penteado: [atrás do rosto, na frente do rosto]
const H=[
 ['',''],
 ['','<path d="M37 44C34 25 46 18 60 18s26 7 23 26c-3-8-7-12-12-14-7 1-15 1-22 0-5 2-9 6-12 14z" opacity=".72"/>'],
 ['',CAP],
 ['','<path d="M36 50c-6-20 4-34 18-33 6-7 30-4 31 13 2 6 1 13-1 20-2-8-4-12-8-15-10 1-19-1-26-6-3 7-11 9-14 21z"/>'],
 ['<path d="M33 50C30 24 44 14 60 14s30 10 27 36l1 26c-8 6-14 6-18 4H50c-6 2-12 1-18-4z"/>',PART],
 ['<path d="M32 50C28 22 44 13 60 13s32 9 28 37l4 52c-10 5-18 4-24 0H52c-8 4-16 5-24 0z"/>',PART],
 ['<path d="M32 50C28 22 44 13 60 13s32 9 28 37l4 52c-10 5-18 4-24 0H52c-8 4-16 5-24 0z"/>','<path d="M36 54C31 25 44 16 60 16s29 9 24 38c-1-6-2-9-4-12-12 3-28 3-40 0-2 3-3 6-4 12z"/>'],
 [`<path d="M36 40h48v50H36z"/>${cir([[36,38,12],[32,52,12],[31,66,12],[34,80,12],[84,38,12],[88,52,12],[89,66,12],[86,80,12],[44,24,13],[60,18,13],[76,24,13],[42,92,11],[78,92,11]])}`,cir([[42,35,7],[48,29,8],[57,26,8],[66,26,8],[74,30,8],[79,37,6]])],
 ['',cir(CURL)+cir([[50,29,7],[61,28,7],[71,30,7]])],
 [AFRO,'<path d="M36 50C33 26 46 19 60 19s27 7 24 31c-3-11-9-17-24-17s-21 6-24 17z"/>'],
 ['<circle cx="60" cy="11" r="11"/>',CAP],
 ['<path d="M78 22c20-2 27 14 21 34-3 12 1 20-5 28-10-4-12-16-9-28 2-12 0-20-7-34z"/>',CAP],
 [`<path d="M35 50C30 24 44 14 60 14s30 10 25 36z"/>${cir([[35,62,7],[33,73,7],[32,84,7],[32,95,6],[85,62,7],[87,73,7],[88,84,7],[88,95,6]])}`,PART],
 ['<path d="M60 9C36 9 27 30 30 54c1 18-4 30-10 40 16 14 64 14 80 0-6-10-11-22-10-40C93 30 84 9 60 9z"/>','']
];
const SCARF='<path fill-rule="evenodd" d="M60 11C38 11 30 30 32 52c1 18 10 34 28 36 18-2 27-18 28-36 2-22-6-41-28-41zM60 27c13 0 20 9 20 24 0 14-8 26-20 26S40 65 40 51c0-15 7-24 20-24z"/>';
const dark=(h,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const BODY='M10 124c0-24 18-31 38-36h24c20 5 38 12 38 36z';
export function shirt([a,b,p],neck=''){return `<clipPath id="k"><path d="${BODY}"/></clipPath><g clip-path="url(#k)"><path d="${BODY}" fill="${a}"/>${p=='v'?[16,34,52,70,88].map(x=>`<path d="M${x} 80h9v44H${x}z" fill="${b}"/>`).join(''):''}${p=='m'?`<path d="M4 124V84h22l5 40zM116 124V84H94l-5 40z" fill="${b}"/>`:''}<path d="${BODY}" fill="none" stroke="#20252b" stroke-opacity=".3" stroke-width="2.5"/>${neck?`<path d="M47 84c1 11 7 17 13 17s12-6 13-17z" fill="${neck}"/>`:''}<path d="M47 85c1 11 7 17 13 17s12-6 13-17" fill="none" stroke="${b}" stroke-width="4"/></g>`}
export function avatarSVG(v,tm){
  const [s,h,c,x,k]=v,sk=SKIN[s],hc=HAIRC[c],sh=dark(sk,.84),kit=(KITS[team(tm)]||NOKIT)[k]||NOKIT[0],ln=s>5?'#160d09':'#2b1a13',scarf=h==13,hat=x&16,cut=hat?' clip-path="url(#h)"':'';
  const brow=scarf||!h||c>5?dark(sk,.45):dark(hc,.8);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240"><rect width="120" height="120" fill="#c5d0c1"/>${hat?'<clipPath id="h"><path d="M0 34h120v90H0z"/></clipPath>':''}<g fill="${hc}"${cut}>${hat&&h in HATBACK?HATBACK[h]:H[h][0]}</g><path d="M50 68h20v22c0 7-4 11-10 11s-10-4-10-11z" fill="${sh}"/>${shirt(kit,sh)}${h==5||h==6||h==12?`<g fill="${hc}"><path d="M30 84c4 8 4 14 1 21l9-2c3-6 2-13-1-20zM90 84c-4 8-4 14-1 21l-9-2c-3-6-2-13 1-20z"/></g>`:''}
  ${scarf?'':`<circle cx="37" cy="54" r="5.500" fill="${sk}"/><circle cx="83" cy="54" r="5.500" fill="${sk}"/>`}<path d="M37 48c0-16 9-25 23-25s23 9 23 25c0 18-9 31-23 31S37 66 37 48z" fill="${sk}"/>
  ${x&2?`<path d="M38 55c1 17 9 28 22 28s21-11 22-28c-3 6-6 9-10 9-7-3-17-3-24 0-4 0-7-3-10-9z" fill="${scarf?'#3b2417':hc}"/>`:''}
  ${x&8?`<g fill="${dark(sk,.62)}">${cir([[44,59,.9],[48,61,.9],[45,63,.9],[72,61,.9],[76,59,.9],[75,63,.9]])}</g>`:''}
  <g fill="#fff"><ellipse cx="51" cy="51" rx="4.600" ry="4"/><ellipse cx="69" cy="51" rx="4.600" ry="4"/></g><g fill="${ln}"><circle cx="51" cy="51" r="2.800"/><circle cx="69" cy="51" r="2.800"/></g><g fill="#fff"><circle cx="52" cy="50" r=".9"/><circle cx="70" cy="50" r=".9"/></g>
  <g fill="none" stroke-linecap="round"><path d="M45 43.500q6-3 11 0M64 43.500q6-3 11 0" stroke="${brow}" stroke-width="2.200"/><path d="M59 55q-2 4 2 4" stroke="${dark(sk,.68)}" stroke-width="1.800"/></g><path d="M52 66q8 8 16 0z" fill="#fff" stroke="${s>5?'#5e1f1c':'#9c3b34'}" stroke-width="1.800" stroke-linejoin="round"/>
  <g fill="${hc}"${cut}>${H[h][1]}${scarf?SCARF:''}</g>${hat?HAT(kit):''}
  ${x&4&&!scarf?'<circle cx="36" cy="61" r="2.400" fill="#f3c33c"/><circle cx="84" cy="61" r="2.400" fill="#f3c33c"/>':''}
  ${x&1?'<g fill="#ffffff33" stroke="#20252b" stroke-width="2"><circle cx="50.500" cy="51" r="7.500"/><circle cx="69.500" cy="51" r="7.500"/><path d="M58 50q2-1.500 4 0M43 50l-5-1.500M77 50l5-1.500" fill="none"/></g>':''}</svg>`.replace(/(\d*\.\d)00/g,'$1')}
const cache=new Map();
export function avatarURL(v,tm){const k=v.join('.')+(tm||'');if(!cache.has(k)){if(cache.size>400)cache.clear();cache.set(k,'data:image/svg+xml,'+encodeURIComponent(avatarSVG(v,tm)))}return cache.get(k)}
export const shirtURL=(tm,k)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="6 78 108 46">${shirt((KITS[team(tm)]||NOKIT)[k]||NOKIT[0])}</svg>`);
