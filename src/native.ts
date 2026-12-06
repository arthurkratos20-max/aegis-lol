import type {Action,CalcNode,Dataset,Fighter,NativeSpell,Stats,SkillKey} from './contracts.ts';
import {EMPTY_FORMULA} from './contracts.ts';
import {statsFor} from './model.ts';
import {officialAdapterFor,evaluateOfficialAdapter} from './officialAdapters.ts';
export function calculateNative(node:CalcNode,spell:NativeSpell,rank:number,level:number,stats:Stats,base:Stats,depth=0):number{
 if(depth>12)throw Error('Calculation depth exceeded');
 if(!Number.isInteger(rank)||rank<1||rank>6||!Number.isInteger(level)||level<1||level>18)throw Error('Rank/level outside supported range');
 if(!node||typeof node!=='object'||typeof node.__type!=='string')throw Error('Malformed calculation node');
 const child=(v:unknown)=>{if(!v||typeof v!=='object')throw Error('Malformed calculation child');return calculateNative(v as CalcNode,spell,rank,level,stats,base,depth+1);};
 const dataValue=(name:unknown)=>{const v=spell.values[String(name)];if(!Array.isArray(v)||!Number.isFinite(v[rank]))throw Error(`DataValue not found or invalid: ${String(name)}`);return v[rank];};
 const finite=(value:unknown,label:string)=>{const n=Number(value);if(!Number.isFinite(n))throw Error(`Invalid numeric value: ${label}`);return n;};
 const stat=()=>{const code=Number(node.mStat??0),total=code===0?stats.ap:code===1?stats.armor:code===8?stats.crit:code===2?stats.ad:code===12?stats.hp:code===9?stats.critMultiplier:NaN;const original=code===0?base.ap:code===1?base.armor:code===8?base.crit:code===2?base.ad:code===12?base.hp:code===9?base.critMultiplier:NaN;if(!Number.isFinite(total))throw Error(`Unsupported stat ${code}`);return Number(node.mStatFormula??0)===2?total-original:total;};
 switch(node.__type){
 case 'GameCalculation':{if(!Array.isArray(node.mFormulaParts)||!node.mFormulaParts.length)throw Error('GameCalculation has no formula parts');const result=(node.mFormulaParts as CalcNode[]).reduce((a,n)=>a+child(n),0)*(node.mMultiplier?child(node.mMultiplier):1);if(!Number.isFinite(result))throw Error('Non-finite GameCalculation');return result;}
 case 'GameCalculationModified':{const ref=spell.calculations[String(node.mModifiedGameCalculation)];if(!ref)throw Error('Missing calculation reference');return child(ref)*(node.mMultiplier?child(node.mMultiplier):1);}
 case 'NamedDataValueCalculationPart':return dataValue(node.mDataValue);
 case 'NumberCalculationPart':return finite(node.mNumber,'mNumber');
 case 'StatByCoefficientCalculationPart':return stat()*finite(node.mCoefficient,'mCoefficient');
 case 'StatByNamedDataValueCalculationPart':return stat()*dataValue(node.mDataValue);
 case 'StatBySubPartCalculationPart':return stat()*child(node.mSubpart);
 case 'ProductOfSubPartsCalculationPart':return child(node.mPart1)*child(node.mPart2);
 case 'SumOfSubPartsCalculationPart':return (node.mSubparts as CalcNode[]).reduce((a,n)=>a+child(n),0);
 case 'ByCharLevelFormulaCalculationPart':{const values=node.values;if(!Array.isArray(values))throw Error('Level formula missing');const value=values[level];if(!Number.isFinite(value))throw Error('Level formula missing');return value;}
 case 'ByCharLevelInterpolationCalculationPart':{if(node.mScaleByStatProgressionMultiplier)throw Error('Stat progression interpolation not validated');const start=finite(node.mStartValue,'mStartValue'),end=finite(node.mEndValue,'mEndValue');return start+(end-start)*(level-1)/17;}
 case 'ByCharLevelBreakpointsCalculationPart':{let v=finite(node.mLevel1Value??0,'mLevel1Value'),per=finite(node.mInitialBonusPerLevel??0,'mInitialBonusPerLevel');const bp=(node.mBreakpoints??[]) as {mLevel:number;mAdditionalBonusAtThisLevel?:number;mBonusPerLevelAtAndAfter?:number}[];if(!Array.isArray(bp)||bp.some(b=>!Number.isInteger(b.mLevel)||b.mLevel<2||b.mLevel>18||(b.mAdditionalBonusAtThisLevel!==undefined&&!Number.isFinite(b.mAdditionalBonusAtThisLevel))||(b.mBonusPerLevelAtAndAfter!==undefined&&!Number.isFinite(b.mBonusPerLevelAtAndAfter))))throw Error('Invalid level breakpoints');for(let l=2;l<=level;l++){const matches=bp.filter(b=>b.mLevel===l);if(matches.length>1)throw Error('Duplicate level breakpoint');const b=matches[0];if(b?.mBonusPerLevelAtAndAfter!==undefined)per=b.mBonusPerLevelAtAndAfter;v+=per+(b?.mAdditionalBonusAtThisLevel??0);}return v;}
 default:throw Error(`Calculation not implemented: ${node.__type}`);
 }
}

/** Urgot-specific helpers for nativeAction. */
const URGOT_W_CD=[12,9,6,3,0];
const URGOT_W_COST=[40,30,20,10,0];

/** Fiora Q: cooldown reduces 50% on hit (apply via cooldownReduction on action). */
const FIORA_Q_CD=[13,11.25,9.5,7.75,6];
const FIORA_Q_CD_REDUCED=FIORA_Q_CD.map(v=>v*0.5);

export const nativeOptions:Record<string,{key:SkillKey;spell:string;calculation:string;type:'physical'|'magic'|'true';label:string;kind?:'shield';automatic?:boolean;targetHP?:boolean;flatCalculation?:string;note:string}[]>={
 Shen:[{key:'Q',spell:'ShenQ',calculation:'BasePercentHealth',flatCalculation:'BaseFlatDamage',targetHP:true,type:'magic',label:'Q · bonus de um ataque normal',note:'Somente bonus magico de um dos 3 ataques; ataque fisico, shield, energia e AS nao sao duplicados.'},{key:'Q',spell:'ShenQ',calculation:'EmpPercentHealth',flatCalculation:'BaseFlatDamage',targetHP:true,type:'magic',label:'Q · bonus de um ataque fortalecido',note:'Requer lamina atravessando o alvo; somente dano extra isolado.'},{key:'E',spell:'ShenE',calculation:'TauntDamage',type:'physical',label:'E · impacto',note:'Taunt e reembolso de energia nao automatizados.'}],
 Ezreal:[{key:'Q',spell:'EzrealQ',calculation:'Damage',type:'physical',label:'Q · impacto',note:'Reducao de cooldown 1.5s; procs on-hit e passive AS ainda nao incluidos.'},{key:'E',spell:'EzrealE',calculation:'Damage',type:'magic',label:'E · impacto',note:'Sem reposicionamento geometrico.'},{key:'R',spell:'EzrealR',calculation:'Damage',type:'magic',label:'R · impacto em campeao',note:'Dano contra campeao do patch 26.23; sem colisoes ou reducao por unidades atravessadas.'},{key:'W',spell:'EzrealW',calculation:'Damage',type:'magic',automatic:false,label:'W · detonacao confirmada',note:'Requer marca aplicada e detonada por ataque ou habilidade. Reembolso de mana nao automatizado; nao entra no indice automatico.'}],
 Yasuo:[{key:'Q',spell:'YasuoQ1Wrapper',calculation:'TotalDamage',type:'physical',label:'Q · sem critico',note:'Q/AS, stacks, on-hit e modificadores de critico nao automatizados.'},{key:'E',spell:'YasuoE',calculation:'TotalDamage',type:'magic',label:'E · zero stacks',note:'Stacks e bloqueio por alvo precisam de validacao.'},{key:'R',spell:'YasuoR',calculation:'Damage',type:'physical',automatic:false,label:'R · alvo lancado ao ar',note:'Requer alvo lancado ao ar. Penetracao de armadura bonus e renovacao de Fluxo nao automatizadas; nao entra no indice automatico.'}],
 Yone:[{key:'Q',spell:'YoneQ',calculation:'QDamage',type:'physical',label:'Q · sem critico',note:'Sem Q3, cooldown por AS ou on-hit.'}],
 Riven:[{key:'Q',spell:'RivenTriCleave',calculation:'FirstSlashDamage',type:'physical',label:'Q · primeiro golpe',note:'Recasts, passiva, cancelamentos e R nao automatizados.'},{key:'W',spell:'RivenMartyr',calculation:'TotalDamage',type:'physical',label:'W · impacto',note:'Stun pode ser configurado como acao separada.'},{key:'E',spell:'RivenFeint',calculation:'TotalShield',kind:'shield',type:'physical',label:'E · escudo',note:'Duracao 1.5s do snapshot; sem dash geometrico.'},{key:'R',spell:'RivenFengShuiEngine',calculation:'MinDamage',type:'physical',automatic:false,label:'R · Wind Slash minimo',note:'Somente dano minimo contra alvo com HP cheio. Requer R ativado; configure AD atual. Amplificacao por HP perdido, buff de AD e alcance nao automatizados; nao entra no indice automatico.'}],
 Darius:[{key:'Q',spell:'DariusCleave',calculation:'BladeDamage',type:'physical',label:'Q · lamina externa',note:'Cura e geracao de Hemorragia nao automatizadas.'},{key:'R',spell:'DariusExecute',calculation:'Damage',type:'true',label:'R · zero stacks',note:'Sem Hemorragia ou Noxian Might automatico; stacks podem ser usados no controle do impacto isolado.'},{key:'Q',spell:'DariusCleave',calculation:'HandleDamage',type:'physical',automatic:false,label:'Q · cabo interno',note:'Dano interno isolado: multiplicador de 35% da formula da lamina no snapshot. Nao aplica cura nem Hemorragia; requer confirmar acerto interno. Nao entra automaticamente no indice de build.'}],
 Gragas:[{key:'Q',spell:'GragasQ',calculation:'Damage',type:'magic',label:'Q · barril (sem fermentacao)',note:'Dano minimo isolado no patch 26.23: 80/120/160/200/240 + 80% AP.'},{key:'Q',spell:'GragasQ',calculation:'HalfFermentedDamage',type:'magic',automatic:false,label:'Q · barril apos 1s de fermentacao',note:'125% do minimo; slow e geometria nao simulados.'},{key:'Q',spell:'GragasQ',calculation:'MaxFermentedDamage',type:'magic',automatic:false,label:'Q · barril totalmente fermentado',note:'150%: 120/180/240/300/360 + 120% AP; variante manual.'},{key:'W',spell:'GragasW',calculation:'EmpoweredAttack',type:'magic',automatic:false,label:'W · bonus do proximo ataque',note:'20/50/80/110/140 + 7% HP max alvo + 70% AP. Requer canalizacao e ataque.'},{key:'E',spell:'GragasE',calculation:'Damage',type:'magic',label:'E · impacto',note:'80/125/170/215/260 + 60% AP.'},{key:'R',spell:'GragasR',calculation:'Damage',type:'magic',label:'R · impacto',note:'200/300/400 + 80% AP.'}],
 Bard:[{key:'Q',spell:'BardQ',calculation:'Damage',type:'magic',label:'Q · Prisao Cosmica (um impacto)',note:'Formula oficial 26.23. Colisao, segundo alvo, atordoamento e passiva nao simulados.'}],
 MasterYi:[{key:'Q',spell:'MasterYiQ',calculation:'Damage',type:'physical',label:'Q · dano padrao (um alvo)',note:'20/40/60/80/100 + 60% AD total.'},{key:'Q',spell:'MasterYiQ',calculation:'MaxSingleTargetDamage',type:'physical',automatic:false,label:'Q · maximo em um unico alvo',note:'35/70/105/140/175 + 105% AD total. Variante manual.'}],
 Graves:[
  {key:'Q',spell:'GravesQ',calculation:'InitialHit',type:'physical',label:'Q · impacto inicial',note:'50/75/100/125/150 + 65% DdA adicional.'},
  {key:'Q',spell:'GravesQ',calculation:'Detonation',type:'physical',automatic:false,label:'Q · detonacao',note:'80/125/170/215/260 + 55-115% DdA adicional.'},
  {key:'W',spell:'GravesW',calculation:'Impact',type:'magic',label:'W · impacto inicial',note:'60/110/160/210/260 + 60% AP.'},
  {key:'R',spell:'GravesR',calculation:'DirectHit',type:'physical',label:'R · impacto direto',note:'275/425/575 + 150% DdA adicional.'},
  {key:'R',spell:'GravesR',calculation:'ConeExplosion',type:'physical',automatic:false,label:'R · explosao em cone',note:'200/320/440 + 120% DdA adicional.'},
  {key:'E',spell:'GravesE',calculation:'Activate',type:'physical',label:'E · Quickdraw / True Grit',note:'Ativa stack de armadura/MR por 4s.'}
 ],
 Gwen:[
  {key:'Q',spell:'GwenQ',calculation:'MinimumSnips',type:'magic',label:'Q · minimo (sem Snippy)',note:'70/99/128/157/186 + 40% AP.'},
  {key:'Q',spell:'GwenQ',calculation:'MaximumSnips',type:'magic',automatic:false,label:'Q · maximo (4 stacks Snippy)',note:'110/155/200/245/290 + 60% AP; variante manual.'},
  {key:'Q',spell:'GwenQ',calculation:'MaximumSnipsCenter',type:'magic',automatic:false,label:'Q · maximo no centro (50% verdadeiro)',note:'Seis cortes: 50% magico e 50% verdadeiro.'},
  {key:'W',spell:'GwenW',calculation:'Activate',type:'magic',label:'W · ativar Hallowed Mist',note:'4s de resistencias bonus.'},
  {key:'E',spell:'GwenE',calculation:'Activate',type:'magic',label:'E · ativar Skip n Slash',note:'4s de AS e ataques fortalecidos.'},
  {key:'E',spell:'GwenE',calculation:'EmpoweredAttack',type:'magic',automatic:false,label:'E · ataque fortalecido',note:'15 + 20% AP.'},
  {key:'R',spell:'GwenR',calculation:'FirstNeedle',type:'magic',label:'R · primeiro agulhao',note:'35/65/95 + 10% AP + HP max.'},
  {key:'R',spell:'GwenR',calculation:'SecondCast',type:'magic',automatic:false,label:'R · segundo lancamento (3 agulhas)',note:'Variante manual.'},
  {key:'R',spell:'GwenR',calculation:'ThirdCast',type:'magic',automatic:false,label:'R · terceiro lancamento (5 agulhas)',note:'Variante manual.'}
 ],
 Hecarim:[
  {key:'Q',spell:'HecarimQ',calculation:'Damage',type:'physical',label:'Q · Rampage (um impacto)',note:'60/90/120/150/180 + 90% DdA adicional.'},
  {key:'W',spell:'HecarimW',calculation:'TotalDamage',type:'magic',label:'W · dano total (4 ticks)',note:'80/120/160/200/240 + 80% AP.'},
  {key:'W',spell:'HecarimW',calculation:'SingleTick',type:'magic',automatic:false,label:'W · um tick (25% do total)',note:'Variante manual.'},
  {key:'E',spell:'HecarimE',calculation:'MinimumDamage',type:'physical',automatic:false,label:'E · dano minimo',note:'30/45/60/75/90 + 50% DdA adicional.'},
  {key:'E',spell:'HecarimE',calculation:'MaximumDamage',type:'physical',automatic:false,label:'E · dano maximo',note:'60/90/120/150/180 + 100% DdA adicional.'},
  {key:'R',spell:'HecarimR',calculation:'SpectralRiders',type:'magic',label:'R · cavaleiros espectrais',note:'150/250/350 + 100% AP.'}
 ],
 Heimerdinger:[
  {key:'Q',spell:'HeimerdingerQ',calculation:'TurretShot',type:'magic',label:'Q · um tiro de torreta',note:'7/11/15/19/23 + 35% AP.'},
  {key:'Q',spell:'HeimerdingerQ',calculation:'TurretBeam',type:'magic',automatic:false,label:'Q · raio carregado',note:'40/60/80/100/120 + 55% AP.'},
  {key:'W',spell:'HeimerdingerW',calculation:'FirstRocket',type:'magic',label:'W · primeiro foguete',note:'50/75/100/125/150 + 55% AP.'},
  {key:'W',spell:'HeimerdingerW',calculation:'FullSalvo',type:'magic',automatic:false,label:'W · salva completa (5 foguetes)',note:'90/135/180/225/270 + 103% AP.'},
  {key:'E',spell:'HeimerdingerE',calculation:'Impact',type:'magic',label:'E · impacto da granada',note:'60/100/140/180/220 + 60% AP.'},
  {key:'R',spell:'HeimerdingerR',calculation:'ApexTurretShot',type:'magic',automatic:false,label:'R+Q · tiro da torreta Apex',note:'80/100/120 + 35% AP.'},
  {key:'R',spell:'HeimerdingerR',calculation:'ApexTurretBeam',type:'magic',automatic:false,label:'R+Q · raio da torreta Apex',note:'100/140/180 + 70% AP.'},
  {key:'R',spell:'HeimerdingerR',calculation:'RocketSwarm',type:'magic',automatic:false,label:'R+W · enxame (20 foguetes)',note:'503/697,5/892 + 183% AP.'},
  {key:'R',spell:'HeimerdingerR',calculation:'UpgradedGrenade',type:'magic',automatic:false,label:'R+E · explosao aprimorada',note:'100/200/300 + 60% AP.'}
 ],
 Illaoi:[
  {key:'E',spell:'IllaoiE',calculation:'Activate',type:'physical',label:'E · ativar Teste de Espirito',note:'Marca o alvo por 7s; eco 25-45% + 8%/100 AD.'},
  {key:'W',spell:'IllaoiW',calculation:'Activate',type:'physical',automatic:false,label:'W · preparar ataque fortalecido',note:'Prepara o proximo ataque basico por ate 6s.'},
  {key:'W',spell:'IllaoiW',calculation:'BonusMaxHealthDamage',type:'physical',label:'W · bonus de vida maxima',note:'3-5% HP max + 0,035% por AD total.'},
  {key:'Q',spell:'IllaoiQ',calculation:'TentacleStrike',type:'physical',label:'Q · golpe de tentaculo',note:'9-200,12 por nivel + 110% AD total + 40% AP.'},
  {key:'R',spell:'IllaoiR',calculation:'Damage',type:'physical',label:'R · impacto inicial',note:'150/250/350 + 50% DdA adicional.'}
 ],
 // ─── Urgot — patch 16.23.1 ────────────────────────────────────────────────
 Urgot:[
  {key:'Q',spell:'UrgotPassive',calculation:'EchoingFlamesDamage',type:'physical',automatic:false,label:'P · Echoing Flames (um disparo)',note:'AD 40-100% + HP max alvo 2-6% por nivel (linear). Rank ignorado; escala por nivel.'},
  {key:'Q',spell:'UrgotQ',calculation:'Damage',type:'physical',label:'Q · Corrosive Charge',note:'25/70/115/160/205 + 70% DdA adicional.'},
  {key:'W',spell:'UrgotW',calculation:'PurgeShotDamage',type:'physical',automatic:false,label:'W · Purge (um disparo)',note:'12 + 20/23,5/27/30,5/34% AD total. On-hit 50% e cadencia 3,0 AS nao simulados.'},
  {key:'E',spell:'UrgotE',calculation:'DisdainShield',type:'physical',kind:'shield',automatic:false,label:'E · Disdain (escudo)',note:'55/75/95/115/135 + 135% DdA adicional + 13,5% vida bonus.'},
  {key:'E',spell:'UrgotE',calculation:'DisdainDamage',type:'physical',automatic:false,label:'E · Disdain (dano de passagem)',note:'90/120/150/180/210 + 100% DdA adicional.'},
  {key:'R',spell:'UrgotR',calculation:'InitialImpact',type:'physical',automatic:false,label:'R · Fear Beyond Death (impacto inicial)',note:'100/225/350 + 50% DdA adicional. Tether e execucao pendentes.'},
 ],
 // ─── Fiora — patch 16.23.1 — Summoner's Rift ─────────────────────────────
 // Fonte: wiki.leagueoflegends.com/en-us/Fiora, lido em 06/12/2026.
 // Indices:
 //  0 = P · Duelist's Dance — Vital (dano verdadeiro isolado; sem deteccao geometrica)
 //  1 = P · Duelist's Dance — cura por Vital (valor plano por nivel)
 //  2 = Q · Lunge (aplica on-hit; CD reduz 50% ao acertar — cooldownReduction = CD/2)
 //  3 = W · Riposte (dano magico; parry e stun condicional nao simulados)
 //  4 = E · Bladework — 2o ataque (critico garantido 160-200% AD total; automatico:false)
 //  5 = R · Grand Challenge — cura total em 5s (Victory Zone; condicao de vitais nao simulada)
 Fiora:[
  {key:'Q',spell:'FioraPassive',calculation:'VitalDamage',type:'true',automatic:false,
   label:'P · Duelist\'s Dance (Vital — dano)',
   note:'3% + 4%/100 DdA adicional do HP max do alvo, dano verdadeiro. Sem deteccao geometrica (arco 90 graus NSEW). Cura modelada separadamente (indice 1).'},
  {key:'Q',spell:'FioraPassive',calculation:'VitalHeal',type:'true',automatic:false,
   label:'P · Duelist\'s Dance (Vital — cura)',
   note:'35 (lv1) a 100 (lv18), linear. Valor retornado como cura plana; motor aplica como cura fixa por proc do Vital.'},
  {key:'Q',spell:'FioraQ',calculation:'Damage',type:'physical',
   label:'Q · Lunge',
   note:'70/80/90/100/110 + 90/95/100/105/110% DdA adicional. Aplica on-hit. CD reduz 50% ao acertar (cooldownReduction = CD do rank / 2). Dash e passagem por parede nao simulados.'},
  {key:'W',spell:'FioraW',calculation:'Damage',type:'magic',
   label:'W · Riposte',
   note:'110/150/190/230/270 + 100% AP. Slow/cripple 25% por 2s (stun se negar imobilizacao — nao simulado). Janela de parry (0,75s) e imunidade a CC nao simuladas.'},
  {key:'E',spell:'FioraE',calculation:'SecondAttackCrit',type:'physical',automatic:false,
   label:'E · Bladework (2o ataque — critico garantido)',
   note:'160/170/180/190/200% do AD total (critico garantido). 1o ataque (slow 30%) nao modelado aqui. Bonus de AS (50-90%) e reset de ataque pendentes.'},
  {key:'R',spell:'FioraR',calculation:'VictoryZoneHealTotal',type:'true',automatic:false,
   label:'R · Grand Challenge (cura total em 5s)',
   note:'375/500/625 + 300% DdA adicional (cura total em 5s = 75/100/125 + 60%/s). Zona geometrica, aliados e condicao de vitais nao simulados.'},
 ],
};

export function nativeAction(f:Fighter,data:Dataset,index:number):Action{
 const opt=nativeOptions[f.champion]?.[index];if(!opt)throw Error('Adapter not found');
 const isUrgotPassive=f.champion==='Urgot'&&opt.spell==='UrgotPassive';
 const isUrgotW=f.champion==='Urgot'&&opt.spell==='UrgotW';
 // Fiora: passiva e R nao tem uiSpell no Data Dragon (nao sao slots Q/W/E/R).
 const isFioraPassive=f.champion==='Fiora'&&opt.spell==='FioraPassive';
 const isFioraR=f.champion==='Fiora'&&opt.spell==='FioraR';
 const spell=data.mechanics?.[f.champion]?.spells[opt.spell];
 if(!spell&&!officialAdapterFor(f.champion,opt.spell,opt.calculation,data.version))throw Error('Source snapshot absent');
 const rank=f.skills.slice(0,f.level).filter(k=>k===opt.key).length;
 // Passiva da Fiora e do Urgot: rank=1 fixo (escala por nivel, nao por habilidade).
 const effectiveRank=(isUrgotPassive||isFioraPassive)?1:rank;
 if(!effectiveRank)throw Error('Habilidade nao evoluida no nivel atual');
 const slotIndex=['Q','W','E','R'].indexOf(opt.key);
 const uiSpell=(!isUrgotPassive&&!isUrgotW&&!isFioraPassive&&slotIndex>=0)?data.champions[f.champion].spells[slotIndex]:null;
 const cooldown=isUrgotPassive?0:isUrgotW?URGOT_W_CD[Math.max(0,rank-1)]:isFioraPassive?0:uiSpell?.cooldown[effectiveRank-1]??0;
 const cost=isUrgotPassive?0:isUrgotW?URGOT_W_COST[Math.max(0,rank-1)]:isFioraPassive?0:uiSpell?.cost[effectiveRank-1]??0;
 // Fiora Q: cooldownReduction = 50% do CD do rank (CD reduz ao acertar).
 const cooldownReduction=(f.champion==='Ezreal'&&opt.key==='Q')?1.5:
  (f.champion==='Fiora'&&opt.spell==='FioraQ')?FIORA_Q_CD_REDUCED[Math.max(0,rank-1)]:undefined;
 return {
  id:crypto.randomUUID(),at:0,kind:opt.kind??'spell',key:opt.key,name:opt.label,type:opt.type,
  formula:{...EMPTY_FORMULA},cooldown,cost,cast:0,
  duration:opt.kind==='shield'?4:0,hit:1,
  onHit:(f.champion==='Ezreal'&&opt.key==='Q')||(f.champion==='Fiora'&&opt.spell==='FioraQ'),
  custom:false,coverage:'testing',
  cooldownReduction,
  native:{spell:opt.spell,calculation:opt.calculation,targetHP:opt.targetHP,flatCalculation:opt.flatCalculation}
 };
}

export function nativeDamage(a:Action,f:Fighter,data:Dataset,actor:Stats,target:Stats):number{
 if(!a.native)return 0;
 const rank=f.skills.slice(0,f.level).filter(k=>k===a.key).length;
 const isByLevel=(f.champion==='Urgot'&&a.native.spell==='UrgotPassive')||(f.champion==='Fiora'&&a.native.spell==='FioraPassive');
 const effectiveRank=isByLevel?1:rank;
 if(!effectiveRank)throw Error('Native skill rank is zero');
 const official=officialAdapterFor(f.champion,a.native.spell,a.native.calculation,data.version);
 if(official){
  const baseStats=statsFor({...f,items:[],overrides:{},runes:{...f.runes,shards:[]}},data);
  const bonusHP=Math.max(0,actor.hp-baseStats.hp);
  return evaluateOfficialAdapter(official,effectiveRank,{
   ap:actor.ap,bonusAD:Math.max(0,actor.ad-baseStats.ad),ad:actor.ad,
   bonusHP,targetMaxHP:target.hp,level:f.level
  })*(a.native.multiplier??1);
 }
 const spell=data.mechanics?.[f.champion]?.spells[a.native.spell];if(!spell)throw Error('Missing native snapshot');
 const base=statsFor({...f,items:[],overrides:{},runes:{...f.runes,shards:[]}},data);
 const calc=spell.calculations[a.native.calculation];if(!calc)throw Error('Calculation missing');
 let damage=calculateNative(calc,spell,effectiveRank,f.level,actor,base);
 if(a.native.targetHP)damage*=target.hp;
 if(a.native.flatCalculation)damage+=calculateNative(spell.calculations[a.native.flatCalculation],spell,effectiveRank,f.level,actor,base);
 return damage*(a.native.multiplier??1);
}
