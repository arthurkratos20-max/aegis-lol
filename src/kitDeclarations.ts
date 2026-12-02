import type {SkillKey} from './contracts.ts';

export type KitSlot='P'|SkillKey;
export interface KitDeclaration {
 champion:string;
 patchScope:string;
 source:string;
 abilities:Record<KitSlot,{name:string;role:string;damageModel:'pending'|'partial'|'implemented';notes:string}>;
}

/**
 * Catalog declaration only. Names and gameplay summaries do not imply that
 * the damage engine simulates the ability. Every slot starts pending until
 * a patch-matched formula and its state transitions have tests.
 */
const declare=(champion:string,source:string,abilities:KitDeclaration['abilities']):KitDeclaration=>({
 champion,patchScope:'16.23.1 — declaration; mechanics must be revalidated against current live patch',
 source,abilities
});

export const kitDeclarations:Record<string,KitDeclaration>={
 Gragas:declare('Gragas','https://www.leagueoflegends.com/en-us/champions/gragas/',{
  P:{name:'Happy Hour',role:'passiva: cura periodica ao conjurar habilidade',damageModel:'partial',notes:'Cura de 5,5% da vida maxima e cooldown estatico 12/10/8/6s nos niveis 1/6/11/16 implementados; efeitos de mapa nao incluidos.'},
  Q:{name:'Barrel Roll',role:'barril arremessado, recast/detonacao e dano/slow que escalam com fermentacao',damageModel:'partial',notes:'Dano minimo e maximo do Summoner\'s Rift no patch 26.23 implementados; variante manual de 1s (125%) e maximo (150%) disponiveis; temporizador automatico, slow, area e reducao contra tropas ainda nao simulados.'},
  W:{name:'Drunken Rage',role:'canalizacao defensiva e proximo ataque fortalecido com dano magico',damageModel:'partial',notes:'Canalizacao de 0,75s, reducao de dano por 2,5s e bonus magico no proximo ataque com 7% da vida maxima do alvo implementados; area, estruturas e limite contra monstros pendentes.'},
  E:{name:'Body Slam',role:'avanco, colisao em area, dano magico, controle e reducao de recarga ao acertar',damageModel:'partial',notes:'Dano, atordoamento de 1s e reducao de 40% do cooldown em acerto confirmado implementados; dash, geometria e dano em area pendentes.'},
  R:{name:'Explosive Cask',role:'projetil em area que causa dano magico e deslocamento',damageModel:'partial',notes:'Dano-base e escalamento AP implementados; trajetoria, area, knockback e colisao com terreno pendentes.'}
 }),
 Graves:declare('Graves','https://www.leagueoflegends.com/en-us/news/game-updates/league-of-legends-patch-26-19-notes/',{
  P:{name:'New Destiny',role:'ataques de espingarda com multiplos projeteis, municao e recarga',damageModel:'partial',notes:'Ataque basico usa primeiro projetil conservador de 75-110% do AD total conforme nivel; acertos de pellets adicionais, critico, distancia, municao e recarga ainda nao integrados ao DPS.'},
  Q:{name:'End of the Line',role:'projetil explosivo com impacto inicial e detonacao apos 1s ou colisao com terreno',damageModel:'partial',notes:'Impacto inicial (65% DdA adicional) e detonacao (55-115% DdA adicional por rank) com tabelas atuais do Summoner\'s Rift implementados. Trajetoria, colisao com terreno, area e combinacao temporal dos impactos pendentes.'},
  W:{name:'Smoke Screen',role:'nuvem que reduz visao; impacto inicial causa dano magico e slow',damageModel:'partial',notes:'Dano magico do impacto inicial implementado. Nuvem de 4s, slow e bloqueio de visao pendentes.'},
  E:{name:'Quickdraw',role:'dash que recarrega um cartucho e concede stacks de armadura e resistencia magica',damageModel:'partial',notes:'Ativacao concede stack de True Grit por 4s; armadura por stack 4/7/10/13/16 (patch 25.21+) e MR igual a 50% da armadura bonus aplicadas. Recarga de municao, stacks extras por direcao e reducao de cooldown por pellets pendentes.'},
  R:{name:'Collateral Damage',role:'projetil que causa dano ao primeiro alvo e explode em cone, recuando Graves',damageModel:'partial',notes:'Impacto direto e explosao em cone implementados como impactos separados com valores do Summoner\'s Rift. Recuo, trajetoria, area e selecao de alvos pendentes.'}
 }),
 Gwen:declare('Gwen','https://wiki.leagueoflegends.com/en-us/Gwen',{
  P:{name:'A Thousand Cuts',role:'dano magico adicional em ataques/habilidades e cura contra campeoes',damageModel:'partial',notes:'Dano magico por vida maxima do alvo implementado em ataques basicos e R; centro do Q, limite contra monstros e cura pos-mitigacao ainda pendentes.'},
  Q:{name:'Snip Snip!',role:'cortes repetidos e corte final verdadeiro no centro',damageModel:'partial',notes:'Dano minimo e maximo agregado implementado; variante manual de seis cortes no centro divide o dano em 50% magico e 50% verdadeiro. Procs da passiva por corte, stacks dinamicos e geometria ainda pendentes.'},
  W:{name:'Hallowed Mist',role:'zona defensiva que concede resistencias e impede ataques/habilidades externas',damageModel:'partial',notes:'Ativacao concede 4s de 22/24/26/28/30 + 7% AP de armadura e resistencia magica bonus; protecao contra alvos fora da nevoa nao simulada.'},
  E:{name:'Skip n Slash',role:'dash que fortalece ataques com dano magico adicional',damageModel:'partial',notes:'Ativacao concede 4s de velocidade de ataque adicional e os ataques aplicam 15 + 20% AP de dano magico, alem da passiva; dash e reembolso de cooldown pendentes.'},
  R:{name:'Needlework',role:'agulhas em sequencia; recasts habilitados por ataques/habilidades',damageModel:'partial',notes:'Primeira agulha e dano agregado de 3/5 agulhas nos recasts implementados em variantes manuais; desbloqueio por ataques, slow e passiva pendentes.'}
 }),
 Hecarim:declare('Hecarim','https://wiki.leagueoflegends.com/en-us/Hecarim',{
  P:{name:'Warpath',role:'converte velocidade de movimento adicional em dano de ataque',damageModel:'partial',notes:'Conversao de 12-24% da velocidade de movimento bonus em DdA conforme nivel implementada; interacoes com fontes especiais de velocidade nao modeladas.'},
  Q:{name:'Rampage',role:'dano fisico em area com stacks que amplificam dano e reduzem recarga',damageModel:'partial',notes:'Impacto-base e amplificacao por ate tres stacks (3% + 3% por 100 DdA adicional por stack, patch 26.03), com reducao de 0,75s de recarga por stack implementados; area e reducao de dano contra tropas pendentes. Os stacks agora expiram individualmente, com intervalo de 1s entre eles.'},
  W:{name:'Spirit of Dread',role:'dano magico periodico em area e cura baseada no dano sofrido pelos inimigos',damageModel:'partial',notes:'Dano agregado ou quatro ticks temporais individuais, resistencias bonus e cura de 25% do dano causado pelo proprio Hecarim durante 4s implementados; area e cura do dano de aliados pendentes.'},
  E:{name:'Devastating Charge',role:'velocidade crescente e proximo ataque com dano fisico e knockback',damageModel:'partial',notes:'Variantes de dano minimo e maximo por distancia implementadas; velocidade crescente, knockback e escolha automatica pela distancia percorrida pendentes.'},
  R:{name:'Onslaught of Shadows',role:'investida com cavaleiros espectrais, dano magico e medo ao final',damageModel:'partial',notes:'Dano dos cavaleiros espectrais implementado; trajetoria, multiplos alvos e fear dependem da geometria e distancia.'}
 }),
 Heimerdinger:declare('Heimerdinger','https://www.leagueoflegends.com/en-us/champions/heimerdinger/',{
  P:{name:'Hextech Affinity',role:'velocidade de movimento perto de torres aliadas e torretas proprias',damageModel:'partial',notes:'Bonus de 20% de velocidade de movimento aplicado quando o estado heimer-turret-nearby e explicitamente ativado; deteccao automatica de proximidade pendente.'},
  Q:{name:'H-28G Evolution Turret',role:'instala torreta com disparos basicos e raio carregado',damageModel:'partial',notes:'Dano de um disparo basico isolado implementado. Pet persistente, alvo prioritario, cargas, recarga, cadencia e laser em ciclos pendentes.'},
  W:{name:'Hextech Micro-Rockets',role:'salva de foguetes com distribuicao e convergencia',damageModel:'partial',notes:'Dano do primeiro foguete e salva completa de cinco foguetes contra um campeao (90/135/180/225/270 + 103% AP) implementados como cenarios isolados. Distribuicao, convergencia, multiplos alvos e recargas pendentes.'},
  E:{name:'CH-2 Electron Storm Grenade',role:'granada em area com dano, stun no centro e slow na borda',damageModel:'partial',notes:'Dano 60/100/140/180/220 + 60% AP implementado; area central, stun, slow e recarga de raios pendentes.'},
  R:{name:'UPGRADE!!!',role:'fortalece a proxima habilidade basica: torreta, foguetes ou granada',damageModel:'partial',notes:'Variantes R+E e R+W implementadas; R+W modela as quatro ondas (20 foguetes) contra um campeao. R+Q, ricochetes, limites por campeao e geometria pendentes.'}
 }),
 Illaoi:declare('Illaoi','https://wiki.leagueoflegends.com/en-us/Illaoi',{
  P:{name:'Prophet of an Elder God',role:'gera tentaculos que atacam periodicamente e curam Illaoi',damageModel:'partial',notes:'Formula de um golpe de tentaculo por nivel, AD e AP esta disponivel via Q; geracao periodica, quantidade, alvos e cura por acerto ainda nao simulados.'},
  Q:{name:'Tentacle Smash',role:'passiva amplifica tentaculos; ativa golpeia em linha/area',damageModel:'partial',notes:'Um golpe de tentaculo por nivel + 110% AD total + 40% AP, amplificado em 10-30% pelo rank de Q. Multiplos tentaculos e cura passiva nao simulados.'},
  W:{name:'Harsh Lesson',role:'ataque fortalecido com avanco e comando para tentaculos golpearem',damageModel:'partial',notes:'Bonus fisico baseado na vida maxima do alvo, com escala por rank e AD total, implementado. Dano minimo, limite contra nao campeoes, ataque basico e golpes de tentaculo pendentes.'},
  E:{name:'Test of Spirit',role:'projetil que extrai espirito; dano ao espirito e parcialmente replicado no campeao',damageModel:'partial',notes:'Vinculo de 7s e eco de 25-45% (+8% por 100 AD) do dano pre-mitigacao, limitado pela vida restante do espirito; a vida do espirito e reduzida pelo dano apos mitigacao pelas resistencias. Implementado; vessel, lentidao e tentaculos autonomos pendentes.'},
  R:{name:'Leap of Faith',role:'dano fisico em area e invocacao de tentaculos por campeao atingido',damageModel:'partial',notes:'Impacto fisico inicial e razao de DdA adicional implementados. Area, numero de campeoes atingidos, tentaculos invocados e ataques subsequentes pendentes.'}
 }),
 // Urgot - patch 16.23.1 - Summoner's Rift
 // Fonte: wiki.leagueoflegends.com/en-us/Urgot e leagueoflegends.fandom.com/wiki/Urgot/LoL
 // Imagens enviadas pelo usuario em 27/11/2026; confirmadas por dodge.gg (patch 16.23).
 // Implementacao: adapters, nativeOptions, kitCombat (Echoing Flames + Disdain combo) concluidos.
 Urgot:declare('Urgot','https://wiki.leagueoflegends.com/en-us/Urgot',{
  P:{name:'Echoing Flames',role:'passiva: 6 pernas com shotgun disparam em cone de 60 graus ao atacar, dano fisico por nivel e vida maxima do alvo',damageModel:'partial',notes:'AD 40-100% por nivel (linear) + HP max alvo 2-6% por nivel (linear) implementados via adapter EchoingFlamesDamage (16.23.1). Estado: 6 cooldowns independentes em KitState.urgotLegCooldownExpiry[]. Cooldown por perna: 30s (lv1) / 20s (lv6) / 10s (lv9) / 5s (lv13) / 2.5s (lv15). Motor: primeira perna disponivel dispara por ataque; sem geometria de arco de 60 graus. Limite contra monstros (100-360 por nivel) nao implementado.'},
  Q:{name:'Corrosive Charge',role:'projetil de area que explode apos 0,3s causando dano fisico e slow',damageModel:'partial',notes:'25/70/115/160/205 + 70% DdA adicional implementado via adapter (16.23.1). Custo: 70 mana. Cooldown: 10/9,5/9/8,5/8s. Detonacao 0,3s, slow 45-65% por 1,25s e area de efeito nao simulados.'},
  W:{name:'Purge',role:'modo de disparo automatico com 3,0 ataques/s, slow resist, reduz movimento',damageModel:'partial',notes:'12 + 20/23,5/27/30,5/34% AD total por disparo implementado via adapter (16.23.1). Custo: 40/30/20/10/0 mana. Cooldown: 12/9/6/3/0s (rank 5 = toggle permanente). Cadencia de 3,0 ataques/s e integracao com on-hit a 50% nao implementados.'},
  E:{name:'Disdain',role:'dash instopavel com escudo e dano de passagem; lanca o alvo ao ar',damageModel:'partial',notes:'Escudo: 55/75/95/115/135 + 135% DdA adicional + 13,5% vida bonus (implementado). Dano de passagem: 90/120/150/180/210 + 100% DdA adicional (implementado). Dash instopavel, stun 1,5s, flip e custo progressivo (60-100 mana) nao simulados.'},
  R:{name:'Fear Beyond Death',role:'impacto inicial + tether; recast executa alvo menos de 25% HP e invoca tentaculos',damageModel:'partial',notes:'Impacto inicial: 100/225/350 + 50% DdA adicional implementado via adapter (16.23.1). Custo: 100 mana. Cooldown: 100/85/70s. Tether de 4s, slow progressivo 0-75%, recast e execucao menos de 25% HP sao estado futuro pendente.'}
 }),
};

export function validateKitDeclarations(declarations:Record<string,KitDeclaration>=kitDeclarations):string[]{
 const errors:string[]=[];
 const slots:KitSlot[]=['P','Q','W','E','R'];
 for(const [key,kit] of Object.entries(declarations)){
  if(key!==kit.champion)errors.push(`${key}: key/champion mismatch`);
  if(!kit.source.startsWith('https://'))errors.push(`${key}: source URL missing`);
  for(const slot of slots){
   const ability=kit.abilities[slot];
   if(!ability?.name?.trim()||!ability.role?.trim())errors.push(`${key} ${slot}: name/role missing`);
   if(ability&&!['pending','partial','implemented'].includes(ability.damageModel))errors.push(`${key} ${slot}: invalid damage model status`);
  }
 }
 return errors;
}
