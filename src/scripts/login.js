// Login com Google começando e terminando no próprio site: a tela do Google mostra
// suacopanobrasil.com.br em vez do endereço do Supabase. O Google devolve um id_token
// no endereço da página e o Supabase troca esse token pela sessão.
// O endereço REDIRECT precisa estar em "URIs de redirecionamento autorizados" no Google Cloud.
const CLIENT_ID='190511229687-1vedtnqa1t018rin4k7klvjo9qc0s1pe.apps.googleusercontent.com';
const REDIRECT='https://www.suacopanobrasil.com.br/';
const KEY='bia-google',MAX=15*60e3;
const rnd=()=>[...crypto.getRandomValues(new Uint8Array(32))].map(b=>b.toString(16).padStart(2,'0')).join('');
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');

// Leva para o Google. Devolve false se este endereço ou navegador não permitir (aí vale o login antigo).
export async function goGoogle(lang){
  if(location.origin+'/'!==REDIRECT)return false;
  let url;
  try{const nonce=rnd(),state=rnd();localStorage.setItem(KEY,JSON.stringify({nonce,state,at:Date.now()}));
    url='https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:CLIENT_ID,redirect_uri:REDIRECT,response_type:'id_token',scope:'openid email profile',nonce:await sha(nonce),state,prompt:'select_account',hl:lang=='pt'?'pt-BR':'en'});
  }catch(e){return false}
  location.assign(url);return true}

// Na volta do Google: tira o token do endereço e confere se o pedido saiu deste navegador.
// null = não é volta do Google; {error:true} = volta inválida ou vencida.
export function takeGoogle(){
  const h=new URLSearchParams(location.hash.slice(1)),token=h.get('id_token');if(!token)return null;
  history.replaceState(null,'',location.pathname+location.search);
  let p=null;try{p=JSON.parse(localStorage.getItem(KEY));localStorage.removeItem(KEY)}catch(e){}
  if(!p||!p.state||p.state!==h.get('state')||Date.now()-p.at>MAX)return{error:true};
  return{token,nonce:p.nonce}}

// Navegador de dentro do Instagram ou do Facebook: guarda o login separado do Safari e do Chrome.
export const inApp=()=>/Instagram|FBAN|FBAV|FB_IAB/.test(navigator.userAgent);
