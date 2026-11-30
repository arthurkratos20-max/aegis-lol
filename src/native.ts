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
export const nativeOptions:Record<string,{key:SkillKey;spell:string;calculation:string;type:'physical'|'magic'|'true';label:string;kind?:'shield';automatic?:boolean;targetHP?:boolean;flatCalculation?:string;note:string}[]>={
 Shen:[{key:'Q',spell:'ShenQ',calculation:'BasePercentHealth',flatCalculation:'BaseFlatDamage',targetHP:true,type:'magic',label:'Q · bônus de um ataque normal',note:'Somente bônus mágico de um dos 3 ataques; ataque físico, shield, energia e AS não são duplicados.'},{key:'Q',spell:'ShenQ',calculation:'EmpPercentHealth',flatCalculation:'BaseFlatDamage',targetHP:true,type:'magic',label:'Q · bônus de um ataque fortalecido',note:'Requer lâmina atravessando o alvo; somente dano extra isolado.'},{key:'E',spell:'ShenE',calculation:'TauntDamage',type:'physical',label:'E · impacto',note:'Taunt e reembolso de energia não automatizados.'}],
 Ezreal:[{key:'Q',spell:'EzrealQ',calculation:'Damage',type:'physical',label:'Q · impacto',note:'Redução de cooldown 1.5s; procs on-hit e passive AS ainda não incluídos.'},{key:'E',spell:'EzrealE',calculation:'Damage',type:'magic',label:'E · impacto',note:'Sem reposicionamento geométrico.'},{key:'R',spell:'EzrealR',calculation:'Damage',type:'magic',label:'R · impacto em campeão',note:'Dano contra campeão do patch 26.23; sem colisões ou redução por unidades atravessadas.'},{key:'W',spell:'EzrealW',calculation:'Damage',type:'magic',automatic:false,label:'W · detonação confirmada',note:'Requer marca aplicada e detonada por ataque ou habilidade. Reembolso de mana não automatizado; não entra no índice automático.'}],
 Yasuo:[{key:'Q',spell:'YasuoQ1Wrapper',calculation:'TotalDamage',type:'physical',label:'Q · sem crítico',note:'Q/AS, stacks, on-hit e modificadores de crítico não automatizados.'},{key:'E',spell:'YasuoE',calculation:'TotalDamage',type:'magic',label:'E · zero stacks',note:'Stacks e bloqueio por alvo precisam de validação.'},{key:'R',spell:'YasuoR',calculation:'Damage',type:'physical',automatic:false,label:'R · alvo lançado ao ar',note:'Requer alvo lançado ao ar. Penetração de armadura bônus e renovação de Fluxo não automatizadas; não entra no índice automático.'}],
 Yone:[{key:'Q',spell:'YoneQ',calculation:'QDamage',type:'physical',label:'Q · sem crítico',note:'Sem Q3, cooldown por AS ou on-hit.'}],
 Riven:[{key:'Q',spell:'RivenTriCleave',calculation:'FirstSlashDamage',type:'physical',label:'Q · primeiro golpe',note:'Recasts, passiva, cancelamentos e R não automatizados.'},{key:'W',spell:'RivenMartyr',calculation:'TotalDamage',type:'physical',label:'W · impacto',note:'Stun pode ser configurado como ação separada.'},{key:'E',spell:'RivenFeint',calculation:'TotalShield',kind:'shield',type:'physical',label:'E · escudo',note:'Duração 1.5s do snapshot; sem dash geométrico.'},{key:'R',spell:'RivenFengShuiEngine',calculation:'MinDamage',type:'physical',automatic:false,label:'R · Wind Slash mínimo',note:'Somente dano mínimo contra alvo com HP cheio. Requer R ativado; configure AD atual. Amplificação por HP perdido, buff de AD e alcance não automatizados; não entra no índice automático.'}],
 Darius:[{key:'Q',spell:'DariusCleave',calculation:'BladeDamage',type:'physical',label:'Q · lâmina externa',note:'Cura e geração de Hemorragia não automatizadas.'},{key:'R',spell:'DariusExecute',calculation:'Damage',type:'true',label:'R · zero stacks',note:'Sem Hemorragia ou Noxian Might automático; stacks podem ser usados no controle do impacto isolado.'},{key:'Q',spell:'DariusCleave',calculation:'HandleDamage',type:'physical',automatic:false,label:'Q · cabo interno',note:'Dano interno isolado: multiplicador de 35% da fórmula da lâmina no snapshot. Não aplica cura nem Hemorragia; requer confirmar acerto interno. Não entra automaticamente no índice de build.'}],
 Gragas:[{key:'Q',spell:'GragasQ',calculation:'Damage',type:'magic',label:'Q · barril (sem fermentação)',note:'Dano mínimo isolado no patch 26.23: 80/120/160/200/240 + 80% AP; fermentação, slow, área e redução contra tropas não simulados.'},{key:'Q',spell:'GragasQ',calculation:'HalfFermentedDamage',type:'magic',automatic:false,label:'Q · barril após 1s de fermentação',note:'Dano a 125% do mínimo após 1s dos 2s de fermentação; slow e geometria não simulados.'},{key:'Q',spell:'GragasQ',calculation:'MaxFermentedDamage',type:'magic',automatic:false,label:'Q · barril totalmente fermentado',note:'Dano máximo (150%): 120/180/240/300/360 + 120% AP; variante manual, sem temporização/slow/área/redução contra tropas.'},{key:'W',spell:'GragasW',calculation:'EmpoweredAttack',type:'magic',automatic:false,label:'W · bônus do próximo ataque',note:'Dano mágico extra: 20/50/80/110/140 + 7% da vida máxima do alvo + 70% AP. Requer canalização e ataque; ataque físico e redução defensiva não incluídos.'},{key:'E',spell:'GragasE',calculation:'Damage',type:'magic',label:'E · impacto',note:'80/125/170/215/260 + 60% AP. Sem dash, stun, colisão/área ou redução de recarga.'},{key:'R',spell:'GragasR',calculation:'Damage',type:'magic',label:'R · impacto',note:'200/300/400 + 80% AP. Sem geometria, deslocamento ou múltiplos alvos.'}],
 Bard:[{key:'Q',spell:'BardQ',calculation:'Damage',type:'magic',label:'Q · Prisão Cósmica (um impacto)',note:'Fórmula oficial 26.23. Requer acerto confirmado; colisão, segundo alvo, atordoamento e passiva não simulados.'}],
 MasterYi:[{key:'Q',spell:'MasterYiQ',calculation:'Damage',type:'physical',label:'Q · dano padrão (um alvo)',note:'Fórmula oficial 26.23: 20/40/60/80/100 + 60% AD total. Não simula crítico, múltiplos acertos nem efeitos ao contato.'},{key:'Q',spell:'MasterYiQ',calculation:'MaxSingleTargetDamage',type:'physical',automatic:false,label:'Q · máximo em um único alvo',note:'Fórmula oficial 26.23: 35/70/105/140/175 + 105% AD total. Variante manual; crítico adicional, efeitos ao contato e distribuição de alvos não simulados.'}],
 Graves:[
  {key:'Q',spell:'GravesQ',calculation:'InitialHit',type:'physical',label:'Q · impacto inicial',note:'Summoner\'s Rift: 50/75/100/125/150 + 65% DdA adicional.'},
  {key:'Q',spell:'GravesQ',calculation:'Detonation',type:'physical',automatic:false,label:'Q · detonação',note:'Summoner\'s Rift: 80/125/170/215/260 + 55/70/85/100/115% DdA adicional; não soma automaticamente ao impacto.'},
  {key:'W',spell:'GravesW',calculation:'Impact',type:'magic',label:'W · impacto inicial',note:'Summoner\'s Rift: 60/110/160/210/260 + 60% AP; nuvem/slow/nearsight pendentes.'},
  {key:'R',spell:'GravesR',calculation:'DirectHit',type:'physical',label:'R · impacto direto',note:'Summoner\'s Rift: 275/425/575 + 150% DdA adicional.'},
  {key:'R',spell:'GravesR',calculation:'ConeExplosion',type:'physical',automatic:false,label:'R · explosão em cone',note:'Summoner\'s Rift: 200/320/440 + 120% DdA adicional; variante separada.'},
  {key:'E',spell:'GravesE',calculation:'Activate',type:'physical',label:'E · Quickdraw / True Grit',note:'Ativa um stack de armadura e resistência mágica por 4s; recarga de munição e redução de cooldown por pellets pendentes.'}
 ],
 Gwen:[
  {key:'Q',spell:'GwenQ',calculation:'MinimumSnips',type:'magic',label:'Q · mínimo (sem Snippy)',note:'70/99/128/157/186 + 40% AP; dano mágico agregado externo. Centro verdadeiro, passiva e área não simulados.'},
  {key:'Q',spell:'GwenQ',calculation:'MaximumSnips',type:'magic',automatic:false,label:'Q · máximo (4 stacks Snippy)',note:'110/155/200/245/290 + 60% AP; variante manual com seis cortes. Centro verdadeiro, passiva e área não simulados.'},
  {key:'Q',spell:'GwenQ',calculation:'MaximumSnipsCenter',type:'magic',automatic:false,label:'Q · máximo no centro (50% verdadeiro)',note:'Seis cortes no centro: 50% do dano agregado convertido em verdadeiro e 50% mágico. Variante manual; não inclui os procs de A Thousand Cuts por corte nem a geometria.'},
  {key:'W',spell:'GwenW',calculation:'Activate',type:'magic',label:'W · ativar Hallowed Mist',note:'Concede 4s de 22/24/26/28/30 + 7% AP de armadura e resistência mágica; imunidade a alvos fora da névoa não simulada.'},
  {key:'E',spell:'GwenE',calculation:'Activate',type:'magic',label:'E · ativar Skip n Slash',note:'Ativa 4s de velocidade de ataque e ataques fortalecidos; dash e reembolso de cooldown pendentes.'},
  {key:'E',spell:'GwenE',calculation:'EmpoweredAttack',type:'magic',automatic:false,label:'E · ataque fortalecido',note:'15 + 20% AP em um ataque fortalecido; velocidade de ataque e reembolso não simulados.'},
  {key:'R',spell:'GwenR',calculation:'FirstNeedle',type:'magic',label:'R · primeiro agulhão',note:'35/65/95 + 10% AP e parcela da passiva por vida máxima no primeiro lançamento; recasts, slow e geometria não simulados.'},
  {key:'R',spell:'GwenR',calculation:'SecondCast',type:'magic',automatic:false,label:'R · segundo lançamento (3 agulhas)',note:'Dano agregado das três agulhas; variante manual, não soma automaticamente ao primeiro lançamento.'},
  {key:'R',spell:'GwenR',calculation:'ThirdCast',type:'magic',automatic:false,label:'R · terceiro lançamento (5 agulhas)',note:'Dano agregado das cinco agulhas; variante manual, não soma automaticamente aos lançamentos anteriores.'}
 ],
 Hecarim:[
  {key:'Q',spell:'HecarimQ',calculation:'Damage',type:'physical',label:'Q · Rampage (um impacto)',note:'60/90/120/150/180 + 90% DdA adicional; o motor aplica amplificação e redução de recarga por stacks e expiração escalonada. Área e dano reduzido contra tropas ainda não simulados.'},
  {key:'W',spell:'HecarimW',calculation:'TotalDamage',type:'magic',label:'W · dano total (4 ticks)',note:'80/120/160/200/240 + 80% AP agregado em 4s; variante resumida, não usar junto dos ticks individuais.'},
  {key:'W',spell:'HecarimW',calculation:'SingleTick',type:'magic',automatic:false,label:'W · um tick (25% do total)',note:'Um quarto do dano total por tick. Adicione até quatro ações manuais em intervalos de 1s durante 4s; cura do próprio dano e resistências de W são aplicadas enquanto ativo.'},
  {key:'E',spell:'HecarimE',calculation:'MinimumDamage',type:'physical',automatic:false,label:'E · dano mínimo',note:'30/45/60/75/90 + 50% DdA adicional; variante manual de carga mínima.'},
  {key:'E',spell:'HecarimE',calculation:'MaximumDamage',type:'physical',automatic:false,label:'E · dano máximo',note:'60/90/120/150/180 + 100% DdA adicional; variante manual de carga máxima.'},
  {key:'R',spell:'HecarimR',calculation:'SpectralRiders',type:'magic',label:'R · cavaleiros espectrais',note:'150/250/350 + 100% AP; fear, slow e colisões não simulados.'}
 ],
 Heimerdinger:[
  {key:'Q',spell:'HeimerdingerQ',calculation:'TurretShot',type:'magic',label:'Q · um tiro de torreta',note:'7/11/15/19/23 + 35% AP por tiro; sem cadência, alvo, duração ou raio carregado.'},
  {key:'Q',spell:'HeimerdingerQ',calculation:'TurretBeam',type:'magic',automatic:false,label:'Q · raio carregado da torreta',note:'40/60/80/100/120 + 55% AP; descarga manual isolada.'},
  {key:'W',spell:'HeimerdingerW',calculation:'FirstRocket',type:'magic',label:'W · primeiro foguete',note:'50/75/100/125/150 + 55% AP; apenas um foguete, sem convergência ou dano reduzido dos seguintes.'},
  {key:'W',spell:'HeimerdingerW',calculation:'FullSalvo',type:'magic',automatic:false,label:'W · salva completa (5 foguetes, um campeão)',note:'90/135/180/225/270 + 103% AP contra um campeão: primeiro foguete + quatro subsequentes reduzidos. Variante manual, não soma ao primeiro foguete isolado; geometria e distribuição não simuladas.'},
  {key:'E',spell:'HeimerdingerE',calculation:'Impact',type:'magic',label:'E · impacto da granada',note:'60/100/140/180/220 + 60% AP; stun central e slow não simulados.'},
  {key:'R',spell:'HeimerdingerR',calculation:'ApexTurretShot',type:'magic',automatic:false,label:'R+Q · tiro da torreta Apex',note:'80/100/120 + 35% AP por ataque; não inclui duração/cadência.'},
  {key:'R',spell:'HeimerdingerR',calculation:'ApexTurretBeam',type:'magic',automatic:false,label:'R+Q · raio da torreta Apex',note:'100/140/180 + 70% AP; descarga isolada manual.'},
  {key:'R',spell:'HeimerdingerR',calculation:'RocketSwarm',type:'magic',automatic:false,label:'R+W · enxame completo (20 foguetes)',note:'503/697,5/892 + 183% AP contra um campeão; variante manual, sem geometria.'},
  {key:'R',spell:'HeimerdingerR',calculation:'UpgradedGrenade',type:'magic',automatic:false,label:'R+E · uma explosão aprimorada',note:'100/200/300 + 60% AP por explosão; três ricochetes e limites por campeão não simulados.'}
 ],
 Illaoi:[
  {key:'E',spell:'IllaoiE',calculation:'Activate',type:'physical',label:'E · ativar Teste de Espírito',note:'Marca o alvo por 7s; o dano pré-mitigação causado ao espírito ecoa em 25–45% + 8% por 100 AD, limitado pela vida do espírito.'},
  {key:'W',spell:'IllaoiW',calculation:'Activate',type:'physical',automatic:false,label:'W · preparar ataque fortalecido',note:'Prepara o próximo ataque básico por até 6s; o bônus de vida máxima é aplicado ao ataque que consumir a preparação.'},
  {key:'W',spell:'IllaoiW',calculation:'BonusMaxHealthDamage',type:'physical',label:'W · bônus de vida máxima',note:'3/3,5/4/4,5/5% da vida máxima + 0,035% por ponto de AD total; ataque básico e tentáculos não incluídos.'},
  {key:'Q',spell:'IllaoiQ',calculation:'TentacleStrike',type:'physical',label:'Q · golpe de tentáculo',note:'9–200,12 por nível + 110% AD total + 40% AP, amplificado em 10–30% pelo rank de Q; um golpe isolado.'},
  {key:'R',spell:'IllaoiR',calculation:'Damage',type:'physical',label:'R · impacto inicial',note:'150/250/350 + 50% DdA adicional; sem área, tentáculos invocados ou golpes subsequentes.'}
 ],
 // Urgot — patch 16.23.1 — Summoner's Rift
 // Fonte: imagens wiki/fandom enviadas pelo usuário em 27/11/2026.
 // R (Fear Beyond Death) omitido: execução < 25% HP exige estado de tether não implementado no motor.
 Urgot:[
  // índice 0: P — Echoing Flames (um disparo por perna, em ataque básico)
  // key='Q' é o slot de rank mais próximo; a passiva não tem rank próprio no Data Dragon — usa nível.
  // O nativeAction especial do Urgot ignora o uiSpell para cooldown/custo (a passiva não tem).
  {key:'Q',spell:'UrgotPassive',calculation:'EchoingFlamesDamage',type:'physical',automatic:false,
   label:'P · Echoing Flames (um disparo)',
   note:'Passiva: AD 40–100% + HP máx 2–6% por nível (linear). Cooldown por perna 30/20/10/5/2,5s por nível não modelado; limite contra monstros 100–360 pendente. Use o nível do campeão; o rank aqui é ignorado — a escala é por nível.'},
  // índice 1: Q — Corrosive Charge
  {key:'Q',spell:'UrgotQ',calculation:'Damage',type:'physical',
   label:'Q · Corrosive Charge',
   note:'25/70/115/160/205 + 70% DdA adicional. Detonação 0,3s, slow 45–65% por 1,25s e área de 210 não simulados.'},
  // índice 2: W — Purge (um disparo do modo automático)
  {key:'W',spell:'UrgotW',calculation:'PurgeShotDamage',type:'physical',automatic:false,
   label:'W · Purge (um disparo)',
   note:'12 + 20/23,5/27/30,5/34% AD total por disparo. Mínimo 50 contra monstros e minions. Aplica on-hit/on-attack a 50%; não pode criticar. Cadência 3,0 ataques/s e integração com on-hit ainda não simulados. Recarga 12/9/6/3/0s (rank 5 = togglável permanentemente).'},
  // índice 3: E — Disdain (escudo)
  {key:'E',spell:'UrgotE',calculation:'DisdainShield',type:'physical',kind:'shield',automatic:false,
   label:'E · Disdain (escudo)',
   note:'55/75/95/115/135 + 135% DdA adicional + 13,5% vida bônus. Dash, lançamento ao ar por 1s e custo progressivo de mana não simulados. Passe bonusHP nos stats para o componente de vida bônus.'},
 ],
};
export function nativeAction(f:Fighter,data:Dataset,index:number):Action{
 const opt=nativeOptions[f.champion]?.[index];if(!opt)throw Error('Adapter not found');
 // Urgot: a passiva (UrgotPassive) e o W (UrgotW) não têm uiSpell correspondente no Data Dragon (slot -1).
 // Para essas opções, cooldown e custo vêm do adaptador oficial diretamente (zero aqui — gerenciados pelo motor/cooldown por perna).
 const isUrgotPassive=f.champion==='Urgot'&&opt.spell==='UrgotPassive';
 const isUrgotW=f.champion==='Urgot'&&opt.spell==='UrgotW';
 const spell=data.mechanics?.[f.champion]?.spells[opt.spell];
 if(!spell&&!officialAdapterFor(f.champion,opt.spell,opt.calculation,data.version))throw Error('Source snapshot absent');
 const rank=f.skills.slice(0,f.level).filter(k=>k===opt.key).length;
 // Para a passiva do Urgot, rank=1 sempre (escala por nível, não por rank da habilidade).
 const effectiveRank=isUrgotPassive?1:rank;
 if(!effectiveRank)throw Error('Habilidade não evoluída no nível atual');
 const slotIndex=['Q','W','E','R'].indexOf(opt.key);
 const uiSpell=(!isUrgotPassive&&!isUrgotW&&slotIndex>=0)?data.champions[f.champion].spells[slotIndex]:null;
 return {
  id:crypto.randomUUID(),at:0,kind:opt.kind??'spell',key:opt.key,name:opt.label,type:opt.type,
  formula:{...EMPTY_FORMULA},
  cooldown:isUrgotPassive?0:isUrgotW?[12,9,6,3,0][Math.max(0,rank-1)]:uiSpell?.cooldown[effectiveRank-1]??0,
  cost:isUrgotPassive?0:isUrgotW?[40,30,20,10,0][Math.max(0,rank-1)]:uiSpell?.cost[effectiveRank-1]??0,
  cast:0,duration:opt.kind==='shield'?4:0,hit:1,
  onHit:f.champion==='Ezreal'&&opt.key==='Q',
  custom:false,coverage:'testing',
  cooldownReduction:f.champion==='Ezreal'&&opt.key==='Q'?1.5:undefined,
  native:{spell:opt.spell,calculation:opt.calculation,targetHP:opt.targetHP,flatCalculation:opt.flatCalculation}
 };
}
export function nativeDamage(a:Action,f:Fighter,data:Dataset,actor:Stats,target:Stats):number{
 if(!a.native)return 0;
 const rank=f.skills.slice(0,f.level).filter(k=>k===a.key).length;
 // Passiva do Urgot escala por nível, não por rank — usa rank=1 e nível real.
 const effectiveRank=f.champion==='Urgot'&&a.native.spell==='UrgotPassive'?1:rank;
 if(!effectiveRank)throw Error('Native skill rank is zero');
 const official=officialAdapterFor(f.champion,a.native.spell,a.native.calculation,data.version);
 if(official){
  const baseStats=statsFor({...f,items:[],overrides:{},runes:{...f.runes,shards:[]}},data);
  const bonusHP=Math.max(0,actor.hp-(baseStats.hp));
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
