export const ID=[
 {n:"10",name:"Marta",cups:[2003,2007,2011,2015,2019,2023],
  pt:{role:"Atacante · a Rainha",bio:"Nascida em Dois Riachos (AL), começou jogando com os meninos da cidade e virou a maior artilheira da história das Copas.",s:[["17","gols em Copas, recorde entre homens e mulheres"],["6×","eleita a melhor jogadora do mundo"]]},
  en:{role:"Forward · the Queen",bio:"Born in Dois Riachos, Alagoas, she started out playing with the local boys and became the all-time top scorer in World Cup history.",s:[["17","World Cup goals, the record for men or women"],["6×","named the world's best player"]]}},
 {n:"8",name:"Formiga",cups:[1995,1999,2003,2007,2011,2015,2019],
  pt:{role:"Volante · a incansável",bio:"Jogou sete Copas seguidas, de 1995 a 2019. Ninguém, entre homens e mulheres, disputou tantas edições.",s:[["7","Copas do Mundo, recorde"],["7","Olimpíadas, de 1996 a 2020"]]},
  en:{role:"Midfielder · the tireless one",bio:"She played seven straight World Cups, from 1995 to 2019. No player, man or woman, has played more.",s:[["7","World Cups, a record"],["7","Olympic Games, 1996 to 2020"]]}},
 {n:"11",name:"Cristiane",cups:[2003,2007,2011,2015,2019],
  pt:{role:"Atacante · a artilheira",bio:"Faro de gol em cinco Copas. Em 2019, aos 34 anos, fez três gols num só jogo contra a Jamaica.",s:[["11","gols em Copas do Mundo"],["3","gols num jogo aos 34 anos"]]},
  en:{role:"Forward · the finisher",bio:"A goal-scorer across five World Cups. In 2019, aged 34, she hit a hat-trick against Jamaica.",s:[["11","World Cup goals"],["3","goals in one game, aged 34"]]}},
 {n:"10",name:"Sissi",cups:[1999],
  pt:{role:"Meia · a pioneira",bio:"Camisa 10 da seleção nos anos 90, foi artilheira da Copa de 1999 e levou o Brasil à sua primeira medalha em Copas.",s:[["7","gols na Copa de 1999, artilheira"],["3º","lugar em 1999, primeira medalha"]]},
  en:{role:"Midfielder · the pioneer",bio:"Brazil's number 10 in the 1990s, she was top scorer at the 1999 World Cup and led Brazil to its first World Cup medal.",s:[["7","goals at the 1999 World Cup, top scorer"],["3rd","place in 1999, a first medal"]]}}];
export const BALL='<circle cx="32" cy="32" r="13"/><path d="M32 25l6 4.4-2.3 7.1h-7.4L26 29.4z"/>';
export const ICO=[
 BALL+'<circle cx="32" cy="32" r="24" stroke="#ff8d8d"/><path d="M15 15l34 34" stroke="#ff8d8d"/>',
 '<path d="M18 8h20l8 8v40H18z"/><path d="M38 8v8h8M24 26h16M24 33h16M24 40h10"/><path d="M38 40l12 12M50 40L38 52" stroke="#ff8d8d"/>',
 '<rect x="18" y="30" width="28" height="22" rx="3"/><path d="M24 30v-8a9 9 0 0 1 17-4"/><path d="M32 38v6M48 12l4-4M52 20h5M44 8V3"/>',
 '<circle cx="24" cy="38" r="11"/><path d="M33 31h20v9H33M24 38h.1M14 18l5 7M24 14v7M34 18l-5 7"/>',
 '<circle cx="32" cy="32" r="20"/><path d="M12 32h40M32 12c-9 11-9 29 0 40M32 12c9 11 9 29 0 40"/>',
 '<path d="M22 6l10 18 10-18"/><circle cx="32" cy="40" r="15" fill="#cd7f32" stroke="#fff"/><path d="M28 36h7l-4 5a4 4 0 1 1-4 3"/>',
 '<path d="M22 6l10 18 10-18"/><circle cx="32" cy="40" r="15" fill="#b8c2c9" stroke="#fff"/><path d="M28 36a4 4 0 0 1 8 1c0 3-8 6-8 9h8"/>',
 '<path d="M32 6l7.6 15.4 17 2.5-12.3 12 2.9 16.9L32 44.8 16.8 52.8l2.9-16.9-12.3-12 17-2.5z" fill="#ffdf00" stroke="#ffdf00"/>',
 '<path d="M20 8h24v12a12 12 0 0 1-24 0z"/><path d="M20 12h-7a7 7 0 0 0 7 9M44 12h7a7 7 0 0 1-7 9M32 32v10M22 56h20l-2-8H24z"/><path d="M29 14h6" stroke="#b8c2c9"/>',
 '<path d="M32 58s-16-17-16-30a16 16 0 0 1 32 0c0 13-16 30-16 30z"/><circle cx="32" cy="28" r="6" fill="#ffdf00" stroke="#ffdf00"/>',
 '<path d="M20 8h24v12a12 12 0 0 1-24 0z" fill="#ffdf00" stroke="#ffdf00"/><path d="M20 12h-7a7 7 0 0 0 7 9M44 12h7a7 7 0 0 1-7 9M32 32v10M22 56h20l-2-8H24z"/>',
 '<ellipse cx="32" cy="40" rx="26" ry="12"/><ellipse cx="32" cy="38" rx="14" ry="5" fill="#0a8a52" stroke="#7fd8a8"/><path d="M6 40V26c8-6 44-6 52 0v14M14 22V12M50 22V12M14 12l-3-3M50 12l3-3"/>'];
export const JERSEY=(n,name)=>`<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M38 12L58 8q2 6 4 0l20 4 26 20-12 18-12-8v76H36V42l-12 8-12-18z" fill="#ffdf00" stroke="#0d1f17" stroke-width="2" stroke-linejoin="round"/><path d="M58 8q2 8 4 0" fill="none" stroke="#0a8a52" stroke-width="4"/><path d="M14 34l10 14M106 34l-10 14" stroke="#0a8a52" stroke-width="5"/><text x="60" y="44" text-anchor="middle" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="900" font-size="13" fill="#0a8a52">${name.toUpperCase()}</text><text x="60" y="94" text-anchor="middle" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="900" font-size="50" fill="#0a8a52">${n}</text></svg>`;
export const HI=[
 ["1941",1,"Proibido por lei","Um decreto-lei de 14 de abril proíbe as mulheres de praticar esportes \"incompatíveis com sua natureza\". O futebol entra na lista.","Banned by law","A decree of 14 April bars women from sports \"incompatible with their nature\". Football is on the list."],
 ["1965",1,"Proibição reforçada","Na ditadura militar, o futebol aparece de forma explícita na lista de esportes vetados para mulheres.","Ban tightened","Under the military dictatorship, football is named outright among the sports banned for women."],
 ["1979",0,"Fim da proibição","O artigo que proibia é revogado. As mulheres podem voltar a jogar oficialmente.","Ban lifted","The banning article is revoked. Women can officially play again."],
 ["1983",0,"Regulamentação","O futebol feminino é regulamentado e passa a ter campeonatos e clubes organizados.","Regulated","Women's football is regulated, with organised clubs and championships."],
 ["1991",0,"Primeira Copa","O Brasil disputa a primeira Copa do Mundo Feminina da história, na China.","First World Cup","Brazil plays the first ever Women's World Cup, in China."],
 ["1999",0,"Bronze no mundo","Terceiro lugar nos Estados Unidos, com Sissi artilheira da Copa.","World Cup bronze","Third place in the United States, with Sissi as joint top scorer."],
 ["2004",0,"Prata olímpica","Medalha de prata em Atenas. A prata se repete em Pequim 2008 e em Paris 2024.","Olympic silver","Silver in Athens, repeated in Beijing 2008 and Paris 2024."],
 ["2006",0,"Marta, a melhor","Marta é eleita a melhor do mundo pela primeira vez. Seriam seis prêmios.","Marta, the best","Marta is named world's best for the first time. She would win six."],
 ["2007",0,"Vice-campeã mundial","O Brasil chega à final da Copa na China, sua melhor campanha até hoje.","World Cup runner-up","Brazil reaches the World Cup final in China, its best run so far."],
 ["2024",0,"A Copa vem para cá","A FIFA escolhe o Brasil como sede da Copa de 2027, a primeira na América do Sul.","The Cup comes home","FIFA picks Brazil to host 2027, the first Women's World Cup in South America."],
 ["2025",0,"Nona Copa América","Com dois gols de Marta na final, o Brasil bate a Colômbia nos pênaltis e chega ao 9º título.","Ninth Copa América","With two Marta goals in the final, Brazil beats Colombia on penalties for its 9th title."],
 ["2027",0,"Copa em casa","De 24 de junho a 25 de julho, oito cidades brasileiras recebem o mundo.","A home World Cup","From 24 June to 25 July, eight Brazilian cities host the world."]];
export const YRS=[1995,1999,2003,2007,2011,2015,2019,2023];
