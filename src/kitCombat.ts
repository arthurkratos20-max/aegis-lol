import type {Action,Dataset,DamageType,Fighter,Stats} from './contracts.ts';
import {EXACT_PATCH,exactEffect,exactRaw,exactCalculation,exactValue,skillRank} from './exactKits.ts';
import {officialAdapterFor,evaluateOfficialAdapter} from './officialAdapters.ts';

// ─── Urgot helpers ─────────────────────────────────────────────────────────
/**
 * Echoing Flames leg cooldown by champion level (seconds).
 * Breakpoints: 30s (lv1), 20s (lv6), 10s (lv9), 5s (lv13), 2.5s (lv15).
 * Source: wiki.leagueoflegends.com/en-us/Urgot (images, 27/11/2026, patch 16.23.1).
 */
function urgotLegCooldown(level:number):number{
 if(level>=15)return 2.5;if(level>=13)return 5;if(level>=9)return 10;if(level>=6)return 20;return 30;
}

export interface KitState {
 active:boolean;
 minigun:boolean;minigunStacks:number;minigunExpires:number;
 shenCharges:number;shenExpires:number;shenEffect:string;
 vayneStacks:number;vayneExpires:number;vayneQExpires:number;vayneQCooldown:number;
 luxMarkExpires:number;
 asheStacks:number;asheStackExpires:number;asheFrostExpires:number;asheQExpires:number;
 bleedStacks:number;bleedExpires:number;noxianExpires:number;
 garenTicks:number;garenWindow:number;armorShredExpires:number;garenDRExpires:number;garenDR:number;
 wallExpires:number;
 gragasPassiveReadyAt:number;gragasWReadyAt:number;gragasWExpires:number;
 gragasDRReadyAt:number;gragasDRExpires:number;gragasDR:number;
 gravesTrueGritStacks:number;gravesTrueGritExpires:number;
 gwenEExpires:number;
 hecarimQStacks:number;hecarimQExpires:number;hecarimQStackExpiries:number[];hecarimWExpires:number;
 gwenWExpires:number;
 illaoiSpiritExpires:number;illaoiSpiritHP:number;illaoiEchoRatio:number;illaoiWExpires:number;
 // Urgot — Echoing Flames: 6 legs, each with its own cooldown expiry timestamp.
 // urgotLegCooldownExpiry[i] = earliest time leg i can fire again.
 urgotLegCooldownExpiry:number[];
 // Urgot — Disdain shield: set when E (DisdainShield) action is processed.
 // The shield value is applied by the engine via the 'shield' kind; this flag
 // tracks whether the dash damage (DisdainDamage) should fire as a simultaneous extra.
 urgotDisdainShieldExpires:number;
}

export const kitState=(f:Fighter):KitState=>({
 active:['Gragas','Graves','Gwen','Hecarim','Illaoi','Heimerdinger','Urgot'].includes(f.champion)
  ||f.actions.some(a=>exactEffect(a.kitEffect)?.champion===f.champion&&!a.custom),
 minigun:false,minigunStacks:0,minigunExpires:0,
 shenCharges:0,shenExpires:0,shenEffect:'shen-q',
 vayneStacks:0,vayneExpires:0,vayneQExpires:0,vayneQCooldown:0,
 luxMarkExpires:0,
 asheStacks:0,asheStackExpires:0,asheFrostExpires:0,asheQExpires:0,
 bleedStacks:0,bleedExpires:0,noxianExpires:0,
 garenTicks:0,garenWindow:0,armorShredExpires:0,garenDRExpires:0,garenDR:0,
 wallExpires:0,
 gragasPassiveReadyAt:0,gragasWReadyAt:0,gragasWExpires:0,
 gragasDRReadyAt:0,gragasDRExpires:0,gragasDR:0,
 gravesTrueGritStacks:0,gravesTrueGritExpires:0,
 gwenEExpires:0,
 hecarimQStacks:0,hecarimQExpires:0,hecarimQStackExpiries:[],hecarimWExpires:0,
 gwenWExpires:0,
 illaoiSpiritExpires:0,illaoiSpiritHP:0,illaoiEchoRatio:0,illaoiWExpires:0,
 urgotLegCooldownExpiry:[0,0,0,0,0,0],
 urgotDisdainShieldExpires:0,
});

export interface KitPart {raw:number;type:DamageType;name:string}
export interface KitImpact {
 raw:number;type:DamageType;extra:KitPart[];
 damageMultiplier?:number;cooldownReduction?:number;cancel?:string;
 resetAttack?:boolean;deferCooldown?:boolean;consumedQCooldown?:number;
 healMissing?:number;passive?:boolean;rescheduleAttack?:boolean;
}

export function kitActorStats(f:Fighter,actor:Stats,base:Stats,state:KitState,at:number):Stats {
 if(!state.active)return actor;let x=actor;
 if(f.champion==='Graves'&&state.gravesTrueGritExpires>at){
  const armor=[4,7,10,13,16][Math.max(0,skillRank(f,'E')-1)]*state.gravesTrueGritStacks;
  x={...x,armor:x.armor+armor,mr:x.mr+armor*.5};
 }
 if(f.champion==='Heimerdinger'&&(f.stacks['heimer-turret-nearby']??0)>0)x={...x,move:x.move*1.2};
 if(f.champion==='Gwen'&&state.gwenWExpires>at){
  const rank=skillRank(f,'W'),resist=[22,24,26,28,30][Math.max(0,rank-1)]+actor.ap*.07;
  x={...x,armor:x.armor+resist,mr:x.mr+resist};
 }
 if(f.champion==='Hecarim'&&state.hecarimWExpires>at){
  const rank=skillRank(f,'W');const resist=[5,10,15,20,25][Math.max(0,rank-1)];
  x={...x,armor:x.armor+resist,mr:x.mr+resist};
 }
 if(f.champion==='Hecarim'){
  const bonusMove=Math.max(0,actor.move-base.move),conversion=.12+.12*(f.level-1)/17;
  x={...x,ad:x.ad+bonusMove*conversion};
 }
 if(f.champion==='Gwen'&&state.gwenEExpires>at){
  const rank=skillRank(f,'E'),as=[.3,.425,.55,.675,.8][Math.max(0,rank-1)];
  x={...x,as:Math.min(2.5,x.as+x.ratio*as)};
 }
 if(f.champion==='Jinx'&&state.minigun&&state.minigunExpires>at){
  const rank=skillRank(f,'Q');
  if(rank)x={...x,as:Math.min(2.5,x.as+x.ratio*exactValue('Jinx','JinxQ','MinigunAttackSpeedMax',rank)/100*state.minigunStacks/3)};
 }
 if(f.champion==='Darius'){
  const e=skillRank(f,'E'),pen=e?exactValue('Darius','DariusAxeGrabCone','PassivePercentArmorPen',e)/100:0;
  const bonus=state.noxianExpires>at?exactCalculation('Darius','DariusHemoMarker','NoxianMightBonusAD',1,f.level,actor,base):0;
  x={...x,ad:x.ad+bonus,armorPenPercent:1-(1-x.armorPenPercent)*(1-pen)};
 }
 return x;
}

/** Called after gates. Fractional hits never create deterministic stacks. */
export function kitImpact(a:Action,f:Fighter,data:Dataset,actor:Stats,base:Stats,target:Stats,currentHP:number,state:KitState):KitImpact|null {
 if(!state.active||a.custom&&!a.kitEffect)return null;
 const e=exactEffect(a.kitEffect);
 if(a.kitEffect&&(!e||e.champion!==f.champion||a.key!==e.key||a.kind!==(e.id==='lux-w'||e.mode==='shield'?'shield':'spell')||a.type!==e.type||data.version!==EXACT_PATCH||a.custom))
  return {raw:0,type:a.type,extra:[],cancel:'Efeito incompatível, customizado ou snapshot não validado'};
 const at=a.at,hit=a.hit===1,extra:KitPart[]=[],impact:KitImpact={raw:0,type:a.type,extra};

 // ── Urgot ──────────────────────────────────────────────────────────────────
 if(f.champion==='Urgot'){
  // E · Disdain (shield): concede escudo e, simultaneamente, causa dano físico de passagem.
  // O engine lida com o escudo via kind:'shield' no fluxo principal.
  // Aqui adicionamos o dano de passagem como `extra` para que o engine o registre no mesmo evento.
  if(a.native?.spell==='UrgotE'&&a.native.calculation==='DisdainShield'&&a.kind==='shield'){
   const rank=skillRank(f,'E');
   if(rank){
    const dmgAdapter=officialAdapterFor('Urgot','UrgotE','DisdainDamage',data.version);
    if(dmgAdapter){
     const bonusAD=Math.max(0,actor.ad-base.ad);
     const dmg=evaluateOfficialAdapter(dmgAdapter,rank,{ap:actor.ap,bonusAD});
     extra.push({raw:dmg,type:'physical',name:'E · Disdain (dano de passagem)'});
    }
   }
   state.urgotDisdainShieldExpires=at+4;
   // Escudo em si é calculado pelo engine via nativeDamage(a,...); extra só traz o dano de passagem.
   return impact;
  }

  // P · Echoing Flames — dispara ao acertar um ataque básico.
  // Encontra a primeira perna disponível (cooldown expirado); marca-a em cooldown.
  // Modela fielmente o sistema de 6 pernas independentes sem simular geometria.
  if(a.kind==='attack'&&a.native?.spell!=='UrgotW'){
   const cd=urgotLegCooldown(f.level);
   const availLeg=state.urgotLegCooldownExpiry.findIndex(exp=>exp<=at);
   if(availLeg>=0){
    const efAdapter=officialAdapterFor('Urgot','UrgotPassive','EchoingFlamesDamage',data.version);
    if(efAdapter){
     const bonusAD=Math.max(0,actor.ad-base.ad);
     const efDmg=evaluateOfficialAdapter(efAdapter,1,{
      ap:actor.ap,bonusAD,ad:actor.ad,targetMaxHP:target.hp,level:f.level
     });
     if(efDmg>0){
      extra.push({raw:efDmg,type:'physical',name:`P · Echoing Flames (perna ${availLeg+1})`});
      if(hit)state.urgotLegCooldownExpiry[availLeg]=at+cd;
     }
    }
   }
   // Ataque básico do Urgot: impacto AD normal sem crítico (Purge não critica; ataque normal 350 range sim).
   impact.raw=actor.ad;
   return impact;
  }

  // W · Purge — dano de cada disparo individual do modo automático.
  // O motor trata cada ação manual de W como um disparo. Echoing Flames também
  // pode ser acionado pelo Purge (W cicla pelas pernas), mas o motor não rastreia
  // qual perna a direção do alvo ativa. Modelamos um disparo sem EF aqui.
  // Integração on-hit a 50% pendente (exige infraestrutura de on-hit global).
  if(a.native?.spell==='UrgotW'&&a.native.calculation==='PurgeShotDamage'){
   // Raw é calculado pelo engine via nativeDamage; kitImpact retorna null para não sobrescrever.
   return null;
  }

  // Q, R — sem estado adicional além do que nativeDamage calcula.
  if(a.native?.spell==='UrgotQ'||a.native?.spell==='UrgotR')return null;
 }
 // ── fim Urgot ───────────────────────────────────────────────────────────────

 if(f.champion==='Graves'&&a.native?.spell==='GravesE'&&a.native.calculation==='Activate'){
  state.gravesTrueGritStacks=Math.min(8,state.gravesTrueGritStacks+1);state.gravesTrueGritExpires=at+4;impact.resetAttack=true;return impact;
 }
 if(f.champion==='Gwen'&&a.native?.spell==='GwenE'&&a.native.calculation==='Activate'){
  state.gwenEExpires=at+4;impact.resetAttack=true;return impact;
 }
 if(f.champion==='Illaoi'&&a.native?.spell==='IllaoiW'&&a.native.calculation==='Activate'){state.illaoiWExpires=at+6;impact.passive=true;return impact;}
 if(f.champion==='Illaoi'&&a.native?.spell==='IllaoiE'&&a.native.calculation==='Activate'){
  const rank=skillRank(f,'E'),baseRatio=[.25,.3,.35,.4,.45][rank-1];
  state.illaoiSpiritExpires=at+7;state.illaoiSpiritHP=currentHP;state.illaoiEchoRatio=Math.min(1,baseRatio+.08*actor.ad/100);impact.passive=true;return impact;
 }
 if(f.champion==='Gwen'&&a.native?.spell==='GwenW'&&a.native.calculation==='Activate'){state.gwenWExpires=at+4;impact.passive=true;return impact;}
 if(f.champion==='Hecarim'&&a.native?.spell==='HecarimW')state.hecarimWExpires=at+4;
 if(f.champion==='Hecarim'&&a.native?.spell==='HecarimQ'&&a.native.calculation==='Damage'){
  const stacks=state.hecarimQStackExpiries.filter(expires=>expires>at).length;
  const bonusAD=Math.max(0,actor.ad-base.ad);
  // Fonte: patch 26.03 — "3% (+ 3% per 100 Bonus AD)"
  impact.damageMultiplier=1+stacks*(.03+.03*bonusAD/100);
  impact.cooldownReduction=stacks*.75;
  state.hecarimQStacks=Math.min(3,stacks+1);state.hecarimQExpires=at+8;
  state.hecarimQStackExpiries=Array.from({length:state.hecarimQStacks},(_,index)=>at+8+index);
 }
 if(f.champion==='Gragas'&&a.key==='W'&&a.kind==='spell'&&a.native?.spell==='GragasW'){
  const rank=skillRank(f,'W');if(!rank)return {...impact,cancel:'W requer nível de habilidade'};
  const reduction=[10,14,18,22,26][rank-1]/100+actor.ap*0.0004;
  state.gragasWReadyAt=at+0.75;state.gragasWExpires=at+5.75;state.gragasDRReadyAt=at+0.75;state.gragasDRExpires=at+3.25;state.gragasDR=reduction;
  impact.passive=true;return impact;
 }
 if(e?.mode==='passive'){if(e.id==='jinx-minigun')state.minigun=true;impact.passive=true;return impact;}
 if(e?.mode==='secondary'&&state.wallExpires<=at)return {...impact,cancel:'Parede requer impacto inicial de E recente'};
 if(e?.mode==='buff'){
  if(e.id.startsWith('shen-q')){state.shenCharges=3;state.shenExpires=at+8;state.shenEffect=e.id;}
  if(e.id==='vayne-q'){state.vayneQExpires=at+3;state.vayneQCooldown=a.cooldown;impact.deferCooldown=true;}
  if(e.id==='ashe-q'){
   if(state.asheStacks<4||state.asheStackExpires<=at)return {...impact,cancel:'Q exige quatro acúmulos de Foco ativos'};
   state.asheStacks=0;state.asheQExpires=at+6;
  }
  impact.passive=true;return impact;
 }
 if(f.champion==='Gwen'&&a.native?.spell==='GwenQ'&&a.native.calculation==='MaximumSnipsCenter'){
  const center=officialAdapterFor('Gwen','GwenQ','MaximumSnipsCenter',data.version);
  if(center){
   const total=evaluateOfficialAdapter(center,skillRank(f,'Q'),{ap:actor.ap,targetMaxHP:target.hp});
   impact.damageMultiplier=.5;extra.push({raw:total*.5,type:'true',name:'Q · cortes centrais verdadeiros'});
   const passive=target.hp*(.01+.006*actor.ap/100);
   for(let snip=0;snip<6;snip++)extra.push({raw:passive,type:'magic',name:`P · A Thousand Cuts (Q ${snip+1}/6)`});
  }
 }
 const attack=a.kind==='attack'||e?.mode==='attack',crit=1+Math.max(0,Math.min(1,actor.crit))*(actor.critMultiplier-1);
 if(f.champion==='Graves'&&attack&&hit&&state.gravesTrueGritStacks>0)state.gravesTrueGritExpires=at+4;
 if(e?.id==='garen-w'){state.garenDRExpires=at+exactValue('Garen','GarenW','DRDuration',skillRank(f,'W'));state.garenDR=exactValue('Garen','GarenW','DRPercent',skillRank(f,'W'));}
 if(e)impact.raw=exactRaw(e.id,f,actor,base,target,currentHP,state.bleedExpires>at?state.bleedStacks:0);
 else if(!attack&&!(f.champion==='Gwen'&&(a.native?.spell==='GwenR'||a.native?.calculation==='EmpoweredAttack'||a.native?.calculation==='MaximumSnipsCenter')||f.champion==='Hecarim'&&a.native?.spell==='HecarimQ'))return null;
 if(attack){
  if(f.champion==='Illaoi'&&hit&&state.illaoiWExpires>at){
   const w=officialAdapterFor('Illaoi','IllaoiW','BonusMaxHealthDamage',data.version);
   if(w)extra.push({raw:evaluateOfficialAdapter(w,skillRank(f,'W'),{ap:actor.ap,ad:actor.ad,targetMaxHP:target.hp}),type:'physical',name:'W · Harsh Lesson (bônus)'});
   state.illaoiWExpires=0;
  }
  if(!e)impact.raw=f.champion==='Graves'?actor.ad*crit*(.75+.35*(f.level-1)/17):actor.ad*crit;
  if(f.champion==='Gragas'&&hit&&state.gragasWReadyAt<=at&&state.gragasWExpires>at){
   const adapter=officialAdapterFor('Gragas','GragasW','EmpoweredAttack',data.version);
   if(adapter)extra.push({raw:evaluateOfficialAdapter(adapter,skillRank(f,'W'),{ap:actor.ap,targetMaxHP:target.hp}),type:'magic',name:'W · bônus do ataque fortalecido'});
   state.gragasWExpires=0;state.gragasWReadyAt=0;
  }
  if(e?.id==='jinx-rocket'){impact.raw*=crit;state.minigun=false;state.minigunStacks=0;}
  if(f.champion==='Gwen'&&hit){
   extra.push({raw:target.hp*(.01+.006*actor.ap/100),type:'magic',name:'P · A Thousand Cuts'});
   if(state.gwenEExpires>at)extra.push({raw:15+.2*actor.ap,type:'magic',name:'E · ataque fortalecido'});
  }
  if(f.champion==='Jinx'&&state.minigun&&hit){
   state.minigunStacks=state.minigunExpires>at?Math.min(3,state.minigunStacks+1):1;
   state.minigunExpires=at+2.5;impact.rescheduleAttack=true;
  }
  if(e?.id==='malphite-w'){extra.push({raw:impact.raw,type:'magic',name:'W · bônus mágico'});impact.raw=actor.ad*crit;impact.type='physical';}
  if(e?.mode==='attack'&&e.id!=='jinx-rocket')impact.resetAttack=true;
  if(f.champion==='Shen'&&state.shenCharges>0&&state.shenExpires>at){
   extra.push({raw:exactRaw(state.shenEffect,f,actor,base,target,currentHP),type:'magic',name:'Q · bônus fortalecido'});
   if(hit)state.shenCharges--;
  }
  if(f.champion==='Vayne'&&state.vayneQExpires>at){
   extra.push({raw:exactRaw('vayne-q',f,actor,base,target,currentHP),type:'physical',name:'Q · dano bônus sem crítico'});
   if(hit){state.vayneQExpires=0;impact.consumedQCooldown=state.vayneQCooldown;}
  }
  if(f.champion==='Lux'&&state.luxMarkExpires>at){
   extra.push({raw:exactCalculation('Lux','LuxIlluminationPassive','TotalDamage',1,f.level,actor,base),type:'magic',name:'P · Iluminação'});
   if(hit)state.luxMarkExpires=0;
  }
  if(f.champion==='Ashe'){
   const frost=state.asheFrostExpires>at?exactCalculation('Ashe','AshePassive','DamageBonus',1,f.level,actor,base):1;
   impact.raw=(state.asheQExpires>at?exactRaw('ashe-q',f,actor,base,target,currentHP):actor.ad)*frost;
   if(hit){state.asheStacks=state.asheStackExpires>at?Math.min(4,state.asheStacks+1):1;state.asheStackExpires=at+4;state.asheFrostExpires=at+2;}
  }
 }
 if(hit&&f.champion==='Gwen'&&a.native?.calculation==='EmpoweredAttack')
  extra.push({raw:target.hp*(.01+.006*actor.ap/100),type:'magic',name:'P · A Thousand Cuts'});
 if(hit&&f.champion==='Vayne'&&(attack||e?.id==='vayne-e')&&skillRank(f,'W')){
  state.vayneStacks=state.vayneExpires>at?state.vayneStacks+1:1;state.vayneExpires=at+3.5;
  if(state.vayneStacks>=3){extra.push({raw:exactRaw('vayne-w',f,actor,base,target,currentHP),type:'true',name:'W · terceiro acúmulo'});state.vayneStacks=0;}
 }
 if(hit&&e?.id==='vayne-e')state.wallExpires=at+1;
 if(hit&&f.champion==='Lux'&&e&&['lux-q','lux-e','lux-r'].includes(e.id)){
  if(e.id==='lux-r'&&state.luxMarkExpires>at)extra.push({raw:exactCalculation('Lux','LuxIlluminationPassive','TotalDamage',1,f.level,actor,base),type:'magic',name:'R · detona Iluminação'});
  state.luxMarkExpires=at+6;
 }
 if(hit&&e?.id==='ashe-w')state.asheFrostExpires=at+2;
 if(hit&&f.champion==='Darius'&&(attack||e?.id==='darius-q')){
  state.bleedStacks=state.bleedExpires>at?Math.min(5,state.bleedStacks+1):1;state.bleedExpires=at+5;
  if(state.bleedStacks===5)state.noxianExpires=at+5;
  if(e?.id==='darius-q')impact.healMissing=exactValue('Darius','DariusCleave','MissingHealthHeal',skillRank(f,'Q'))/100;
 }
 if(hit&&e?.mode==='tick'){
  if(state.garenWindow<=at){state.garenTicks=0;state.garenWindow=at+3;}
  state.garenTicks++;if(state.garenTicks>=6)state.armorShredExpires=at+exactValue('Garen','GarenE','ShredDuration',skillRank(f,'E'));
 }
 return impact;
}
