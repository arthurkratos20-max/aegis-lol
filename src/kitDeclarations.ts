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
  P:{name:'Happy Hour',role:'passiva: cura periodica ao conjurar habilidade',damageModel:'partial',notes:'Cura 5,5% HP max e cooldown 12/10/8/6s implementados.'},
  Q:{name:'Barrel Roll',role:'barril com detonacao e dano que escalona com fermentacao',damageModel:'partial',notes:'Dano minimo, 125% e 150% implementados; slow, area e reducao contra tropas pendentes.'},
  W:{name:'Drunken Rage',role:'canalizacao defensiva e proximo ataque fortalecido',damageModel:'partial',notes:'Canalizacao 0,75s, reducao de dano e bonus magico (7% HP max alvo) implementados.'},
  E:{name:'Body Slam',role:'avanco, dano magico e reducao de recarga ao acertar',damageModel:'partial',notes:'Dano e reducao 40% de CD implementados; dash e area pendentes.'},
  R:{name:'Explosive Cask',role:'dano magico em area e deslocamento',damageModel:'partial',notes:'Dano implementado; trajetoria, area e knockback pendentes.'}
 }),
 Graves:declare('Graves','https://www.leagueoflegends.com/en-us/news/game-updates/league-of-legends-patch-26-19-notes/',{
  P:{name:'New Destiny',role:'ataques de espingarda com pellets e municao',damageModel:'partial',notes:'Ataque basico com escala 75-110% AD por nivel implementado; pellets, critico e municao pendentes.'},
  Q:{name:'End of the Line',role:'impacto inicial e detonacao',damageModel:'partial',notes:'Ambos os impactos com tabelas SR implementados; trajetoria e area pendentes.'},
  W:{name:'Smoke Screen',role:'nuvem com impacto magico e slow',damageModel:'partial',notes:'Impacto magico implementado; nuvem, slow e visao pendentes.'},
  E:{name:'Quickdraw',role:'dash com stack de True Grit',damageModel:'partial',notes:'Stack armadura/MR implementado; recarga de municao e reducao por pellets pendentes.'},
  R:{name:'Collateral Damage',role:'impacto direto e explosao em cone',damageModel:'partial',notes:'Ambos os impactos implementados; recuo e area pendentes.'}
 }),
 Gwen:declare('Gwen','https://wiki.leagueoflegends.com/en-us/Gwen',{
  P:{name:'A Thousand Cuts',role:'dano magico por vida maxima em ataques e cura',damageModel:'partial',notes:'Dano em ataques basicos e R implementado; cura pendente.'},
  Q:{name:'Snip Snip!',role:'cortes com centro de dano verdadeiro',damageModel:'partial',notes:'Minimo, maximo e centro implementados; procs por corte e geometria pendentes.'},
  W:{name:'Hallowed Mist',role:'zona com resistencias bonus',damageModel:'partial',notes:'Resistencias 4s implementadas; imunidade a alvos externos pendente.'},
  E:{name:'Skip n Slash',role:'dash com ataques fortalecidos',damageModel:'partial',notes:'Ativacao e dano fortalecido implementados; dash e reembolso pendentes.'},
  R:{name:'Needlework',role:'agulhas em sequencia com recasts',damageModel:'partial',notes:'1a agulha e recasts 2/3 implementados; desbloqueio por ataques pendente.'}
 }),
 Hecarim:declare('Hecarim','https://wiki.leagueoflegends.com/en-us/Hecarim',{
  P:{name:'Warpath',role:'velocidade de movimento converte em AD',damageModel:'partial',notes:'12-24% de bonus de movimento em DdA implementado.'},
  Q:{name:'Rampage',role:'dano fisico com stacks de amplificacao',damageModel:'partial',notes:'Base, amplificacao 3% + 3%/100 bAD por stack e reducao 0,75s de CD implementados (patch 26.03).'},
  W:{name:'Spirit of Dread',role:'dano magico periodico e cura',damageModel:'partial',notes:'Dano total e ticks individuais com resistencias bonus implementados.'},
  E:{name:'Devastating Charge',role:'velocidade crescente e ataque com knockback',damageModel:'partial',notes:'Dano minimo e maximo implementados; escolha automatica por distancia pendente.'},
  R:{name:'Onslaught of Shadows',role:'cavaleiros espectrais com fear',damageModel:'partial',notes:'Dano dos cavaleiros implementado; geometria e fear pendentes.'}
 }),
 Heimerdinger:declare('Heimerdinger','https://www.leagueoflegends.com/en-us/champions/heimerdinger/',{
  P:{name:'Hextech Affinity',role:'velocidade de movimento perto de torretas',damageModel:'partial',notes:'20% de bonus de movimento por estado explicito implementado.'},
  Q:{name:'H-28G Evolution Turret',role:'torreta com disparos e raio',damageModel:'partial',notes:'Disparo basico e raio implementados; pet persistente e cadencia pendentes.'},
  W:{name:'Hextech Micro-Rockets',role:'salva de foguetes',damageModel:'partial',notes:'Primeiro foguete e salva completa contra um campeao implementados.'},
  E:{name:'CH-2 Electron Storm Grenade',role:'granada com dano, stun e slow',damageModel:'partial',notes:'Dano implementado; stun e slow pendentes.'},
  R:{name:'UPGRADE!!!',role:'fortalece a proxima habilidade',damageModel:'partial',notes:'R+Q, R+W e R+E implementados; geometria e ricochetes pendentes.'}
 }),
 Illaoi:declare('Illaoi','https://wiki.leagueoflegends.com/en-us/Illaoi',{
  P:{name:'Prophet of an Elder God',role:'tentaculos periodicos',damageModel:'partial',notes:'Formula de golpe de tentaculo via Q; geracao automatica pendente.'},
  Q:{name:'Tentacle Smash',role:'golpe de tentaculo por nivel + AD + AP',damageModel:'partial',notes:'Formula completa implementada; multiplos tentaculos simultaneos pendentes.'},
  W:{name:'Harsh Lesson',role:'ataque fortalecido com bonus de vida maxima',damageModel:'partial',notes:'Bonus HP max implementado; ataque basico e tentaculos pendentes.'},
  E:{name:'Test of Spirit',role:'eco de dano pre-mitigacao no espirito',damageModel:'partial',notes:'Eco 25-45% + 8%/100 AD com limite de vida do espirito implementado.'},
  R:{name:'Leap of Faith',role:'dano fisico inicial',damageModel:'partial',notes:'Impacto implementado; area e tentaculos invocados pendentes.'}
 }),
 Urgot:declare('Urgot','https://wiki.leagueoflegends.com/en-us/Urgot',{
  P:{name:'Echoing Flames',role:'passiva: 6 pernas com shotgun disparam em cone de 60 graus ao atacar',damageModel:'partial',notes:'AD 40-100% + HP max 2-6% por nivel implementados. 6 cooldowns independentes em KitState. Cooldown: 30/20/10/5/2.5s por nivel. Limite contra monstros e geometria de arco pendentes.'},
  Q:{name:'Corrosive Charge',role:'projetil de area com dano fisico e slow',damageModel:'partial',notes:'25/70/115/160/205 + 70% DdA adicional implementado. Detonacao 0,3s, slow e area pendentes.'},
  W:{name:'Purge',role:'disparo automatico 3,0 AS; slow resist',damageModel:'partial',notes:'12 + 20-34% AD total por disparo implementado. Cadencia 3,0 AS e on-hit 50% pendentes.'},
  E:{name:'Disdain',role:'dash com escudo e dano de passagem; lanca ao ar',damageModel:'partial',notes:'Escudo (55-135 + 135% bAD + 13,5% bHP) e dano de passagem (90-210 + 100% bAD) implementados. Dash, stun e flip pendentes.'},
  R:{name:'Fear Beyond Death',role:'impacto inicial + tether; executa alvo < 25% HP',damageModel:'partial',notes:'Impacto inicial 100/225/350 + 50% bAD implementado. Tether, slow, recast e execucao pendentes.'}
 }),
 // Fiora — patch 16.23.1 — Summoner's Rift
 // Fonte: wiki.leagueoflegends.com/en-us/Fiora, lido em 06/12/2026.
 Fiora:declare('Fiora','https://wiki.leagueoflegends.com/en-us/Fiora',{
  P:{name:"Duelist's Dance",role:'passiva: Vitals nos 4 pontos cardeais do alvo; acerto causa dano verdadeiro e cura Fiora',damageModel:'partial',notes:'VitalDamage: 3% + 4%/100 DdA adicional do HP max do alvo (dano verdadeiro) implementado. VitalHeal: 35 (lv1) a 100 (lv18) linear implementado. Sem deteccao geometrica (arco 90 graus NSEW); motor nao rastreia qual cardinal esta exposto. Bonus de velocidade de movimento (20-30-40-50% por rank de R) pendente.'},
  Q:{name:'Lunge',role:'dash que ataca o alvo, aplica on-hit e reduz CD ao acertar',damageModel:'partial',notes:'70/80/90/100/110 + 90-110% DdA adicional implementado. Aplica on-hit (onHit=true). cooldownReduction = 50% do CD do rank ao acertar. Dash, passagem por parede e reset de ataque pendentes.'},
  W:{name:'Riposte',role:'parry de 0,75s seguido de ataque magico; stun se negar imobilizacao',damageModel:'partial',notes:'110/150/190/230/270 + 100% AP implementado. Janela de parry (0,75s), imunidade a CC, slow/cripple 25% por 2s e stun condicional pendentes.'},
  E:{name:'Bladework',role:'dois ataques; 1o com slow 30%, 2o com critico garantido e bonus de AS',damageModel:'partial',notes:'2o ataque: critico garantido 160/170/180/190/200% AD total implementado. 1o ataque (slow 30%), bonus de AS (50-90%) e reset de ataque pendentes.'},
  R:{name:'Grand Challenge',role:'expoe todos os 4 Vitals; Victory Zone cura Fiora e aliados ao completar',damageModel:'partial',notes:'Cura total em 5s: 375/500/625 + 300% DdA adicional implementada como adapter. Cura por tick: 75/100/125 + 60% DdA adicional por segundo. Zona geometrica, aliados incluidos e condicao de ativacao (vitais atingidos ou alvo morto) pendentes.'}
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
