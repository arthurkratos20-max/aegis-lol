import type {SkillKey} from './contracts.ts';

export type KitSlot='P'|SkillKey;
export interface KitDeclaration {
 champion:string;
 patchScope:string;
 source:string;
 abilities:Record<KitSlot,{name:string;role:string;damageModel:'pending'|'partial'|'implemented';notes:string}>;
}

const declare=(champion:string,source:string,abilities:KitDeclaration['abilities']):KitDeclaration=>({
 champion,patchScope:'16.23.1 — declaration; mechanics must be revalidated against current live patch',
 source,abilities
});

export const kitDeclarations:Record<string,KitDeclaration>={
 Gragas:declare('Gragas','https://www.leagueoflegends.com/en-us/champions/gragas/',{
  P:{name:'Happy Hour',role:'passiva: cura periódica ao conjurar habilidade',damageModel:'partial',notes:'Cura 5,5% da vida máxima com cooldown 12/10/8/6s por nível implementados.'},
  Q:{name:'Barrel Roll',role:'barril com detonação e dano que escalona com fermentação',damageModel:'partial',notes:'Dano mínimo, 1s (125%) e máximo (150%) implementados; temporização automática, slow e área pendentes.'},
  W:{name:'Drunken Rage',role:'canalização defensiva e próximo ataque fortalecido',damageModel:'partial',notes:'Redução de dano 2,5s e bônus mágico 7% HP máx implementados; área e estruturas pendentes.'},
  E:{name:'Body Slam',role:'avanço, dano e redução de recarga ao acertar',damageModel:'partial',notes:'Dano e redução 40% do cooldown implementados; dash e geometria pendentes.'},
  R:{name:'Explosive Cask',role:'dano mágico em área e deslocamento',damageModel:'partial',notes:'Dano implementado; trajetória, área e knockback pendentes.'}
 }),
 Graves:declare('Graves','https://www.leagueoflegends.com/en-us/news/game-updates/league-of-legends-patch-26-19-notes/',{
  P:{name:'New Destiny',role:'ataques de espingarda com pellets e munição',damageModel:'partial',notes:'Ataque básico com escala 75–110% AD por nível implementado; pellets adicionais, crítico e munição pendentes.'},
  Q:{name:'End of the Line',role:'impacto inicial e detonação',damageModel:'partial',notes:'Ambos os impactos com tabelas SR implementados; trajetória e área pendentes.'},
  W:{name:'Smoke Screen',role:'nuvem com impacto mágico e slow',damageModel:'partial',notes:'Impacto mágico implementado; nuvem, slow e visão pendentes.'},
  E:{name:'Quickdraw',role:'dash com stack de True Grit',damageModel:'partial',notes:'Stack de armadura/MR implementado; recarga de munição e redução por pellets pendentes.'},
  R:{name:'Collateral Damage',role:'impacto direto e explosão em cone',damageModel:'partial',notes:'Ambos os impactos implementados; recuo e área pendentes.'}
 }),
 Gwen:declare('Gwen','https://wiki.leagueoflegends.com/en-us/Gwen',{
  P:{name:'A Thousand Cuts',role:'dano mágico por vida máxima em ataques e cura',damageModel:'partial',notes:'Dano em ataques básicos e R implementado; cura pendente.'},
  Q:{name:'Snip Snip!',role:'cortes com centro de dano verdadeiro',damageModel:'partial',notes:'Mínimo, máximo e centro implementados; procs por corte e geometria pendentes.'},
  W:{name:'Hallowed Mist',role:'zona com resistências bônus',damageModel:'partial',notes:'Resistências por 4s implementadas; imunidade a alvos externos pendente.'},
  E:{name:"Skip 'n Slash",role:'dash com ataques fortalecidos',damageModel:'partial',notes:'Ativação e dano de ataque fortalecido implementados; dash e reembolso pendentes.'},
  R:{name:'Needlework',role:'agulhas em sequência com recasts',damageModel:'partial',notes:'Primeira agulha e recasts 2/3 implementados; desbloqueio por ataques pendente.'}
 }),
 Hecarim:declare('Hecarim','https://wiki.leagueoflegends.com/en-us/Hecarim',{
  P:{name:'Warpath',role:'velocidade de movimento converte em AD',damageModel:'partial',notes:'12–24% de bônus de movimento em DdA implementado.'},
  Q:{name:'Rampage',role:'dano físico com stacks de amplificação',damageModel:'partial',notes:'Base, amplificação 3% + 3%/100 bAD por stack e redução 0,75s de cooldown implementados (patch 26.03).'},
  W:{name:'Spirit of Dread',role:'dano mágico periódico e cura',damageModel:'partial',notes:'Dano total e ticks individuais com resistências bônus implementados.'},
  E:{name:'Devastating Charge',role:'velocidade crescente e ataque com knockback',damageModel:'partial',notes:'Dano mínimo e máximo implementados; escolha automática por distância pendente.'},
  R:{name:'Onslaught of Shadows',role:'cavaleiros espectrais com fear',damageModel:'partial',notes:'Dano dos cavaleiros implementado; geometria e fear pendentes.'}
 }),
 Heimerdinger:declare('Heimerdinger','https://www.leagueoflegends.com/en-us/champions/heimerdinger/',{
  P:{name:'Hextech Affinity',role:'velocidade de movimento perto de torretas',damageModel:'partial',notes:'20% de bônus de movimento por estado explícito implementado.'},
  Q:{name:'H-28G Evolution Turret',role:'torreta com disparos e raio',damageModel:'partial',notes:'Disparo básico e raio implementados; pet persistente e cadência pendentes.'},
  W:{name:'Hextech Micro-Rockets',role:'salva de foguetes',damageModel:'partial',notes:'Primeiro foguete e salva completa contra um campeão implementados.'},
  E:{name:'CH-2 Electron Storm Grenade',role:'granada com dano, stun e slow',damageModel:'partial',notes:'Dano implementado; stun e slow pendentes.'},
  R:{name:'UPGRADE!!!',role:'fortalece a próxima habilidade',damageModel:'partial',notes:'R+Q, R+W e R+E implementados; geometria e ricochetes pendentes.'}
 }),
 Illaoi:declare('Illaoi','https://wiki.leagueoflegends.com/en-us/Illaoi',{
  P:{name:'Prophet of an Elder God',role:'tentáculos periódicos',damageModel:'partial',notes:'Fórmula de golpe de tentáculo disponível via Q; geração automática pendente.'},
  Q:{name:'Tentacle Smash',role:'golpe de tentáculo por nível + AD + AP',damageModel:'partial',notes:'Fórmula completa implementada; múltiplos tentáculos simultâneos pendentes.'},
  W:{name:'Harsh Lesson',role:'ataque fortalecido com bônus de vida máxima',damageModel:'partial',notes:'Bônus de HP máx implementado; ataque básico e tentáculos pendentes.'},
  E:{name:'Test of Spirit',role:'eco de dano pré-mitigação no espírito',damageModel:'partial',notes:'Eco 25–45% + 8%/100 AD com limite de vida do espírito implementado.'},
  R:{name:'Leap of Faith',role:'dano físico inicial',damageModel:'partial',notes:'Impacto implementado; área e tentáculos invocados pendentes.'}
 }),
 // Urgot — patch 16.23.1 — Summoner's Rift
 // Fonte: wiki.leagueoflegends.com/en-us/Urgot e leagueoflegends.fandom.com/wiki/Urgot/LoL
 // Imagens enviadas pelo usuário em 27/11/2026; confirmadas por dodge.gg (patch 16.6/16.23).
 Urgot:declare('Urgot','https://wiki.leagueoflegends.com/en-us/Urgot',{
  P:{
   name:'Echoing Flames',
   role:'passiva: 6 pernas com shotgun disparam em cone de 60° ao atacar, dano físico por nível e vida máxima do alvo',
   damageModel:'partial',
   notes:[
    'AD 40–100% por nível (linear) + HP máx alvo 2–6% por nível (linear) implementados via adapter EchoingFlamesDamage (16.23.1).',
    'Estado: 6 cooldowns independentes em KitState.urgotLegCooldownExpiry[].',
    'Cooldown por perna: 30s (lv1) / 20s (lv6) / 10s (lv9) / 5s (lv13) / 2.5s (lv15).',
    'Motor: primeira perna disponível dispara por ataque; sem geometria de arco de 60°.',
    'Limite contra monstros (100–360 por nível) não implementado.',
    'Fonte: wiki captura 27/11/2026, patch 16.23.1.',
   ].join(' ')
  },
  Q:{
   name:'Corrosive Charge',
   role:'projétil de área que explode após 0,3s causando dano físico e slow',
   damageModel:'partial',
   notes:[
    '25/70/115/160/205 + 70% DdA adicional implementado via adapter (16.23.1).',
    'Custo: 70 mana. Cooldown: 10/9,5/9/8,5/8s. Cast time: 0,25s. Alcance 800. Raio 210.',
    'Detonação 0,3s, slow 45–65% por 1,25s e área de efeito não simulados.',
   ].join(' ')
  },
  W:{
   name:'Purge',
   role:'modo de disparo automático com 3,0 ataques/s, slow resist, reduz movimento',
   damageModel:'partial',
   notes:[
    '12 + 20/23,5/27/30,5/34% AD total por disparo implementado via adapter (16.23.1).',
    'Custo: 40/30/20/10/0 mana. Cooldown: 12/9/6/3/0s (rank 5 = toggle permanente).',
    'Cadência de 3,0 ataques/s e integração com on-hit a 50% não implementados.',
    'Purge cicla pelas pernas (Echoing Flames) mas o motor não mapeia qual perna é ativada pelo W.',
   ].join(' ')
  },
  E:{
   name:'Disdain',
   role:'dash instopável com escudo e dano de passagem; lança o alvo ao ar',
   damageModel:'partial',
   notes:[
    'Escudo: 55/75/95/115/135 + 135% DdA adicional + 13,5% vida bônus. Duração 4s.',
    'Dano de passagem: 90/120/150/180/210 + 100% DdA adicional.',
    'Ambos implementados: escudo via kind="shield" + nativeDamage; dano de passagem via extra em kitImpact.',
    'Dash instopável, stun 1,5s, flip e custo progressivo (60–100 mana) não simulados.',
    'Fonte: wiki 27/11/2026 (escudo); dodge.gg 16.23 (dano de passagem).',
   ].join(' ')
  },
  R:{
   name:'Fear Beyond Death',
   role:'impacto inicial + tether; recast executa alvo < 25% HP e invoca tentáculos',
   damageModel:'partial',
   notes:[
    'Impacto inicial: 100/225/350 + 50% DdA adicional implementado via adapter (16.23.1).',
    'Custo: 100 mana. Cooldown: 100/85/70s. Cast time: 0,5s. Alcance 2500.',
    'Tether de 4s, slow progressivo 0–75%, recast e execução < 25% HP são estado futuro pendente.',
    'Fonte: fandom zh + dodge.gg (impacto inicial); wiki (cooldown).',
   ].join(' ')
  },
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
