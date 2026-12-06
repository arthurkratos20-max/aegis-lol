import type {Stats} from './contracts.ts';

/**
 * Small, patch-scoped adapters transcribed from Riot patch notes or the LoL Wiki.
 * Each entry represents one isolated impact — not the full champion kit or rotation.
 */
export interface OfficialDamageAdapter {
 champion:string;
 patch:string;
 spell:string;
 calculation:string;
 source:string;
 sourceType?:'riot'|'wiki';
 damageType:'physical'|'magic'|'true';
 baseByRank:number[];
 apRatioByRank:number[];
 bonusADRatioByRank?:number[];
 adRatioByRank?:number[];
 bonusHPRatio?:number;
 targetMaxHPRatio?:number;
 targetMaxHPRatioByRank?:number[];
 targetMaxHPBonusADRatio?:number;
 targetMaxHPADRatio?:number;
 targetMaxHPRatioPer100AP?:number;
 minimumDamageByRank?:number[];
 damageAmpByRank?:number[];
 baseByLevel?:number[];
 adRatioByLevel?:number[];
 targetMaxHPRatioByLevel?:number[];
 note:string;
}

const URGOT_EF_AD_BY_LEVEL=Array.from({length:18},(_,i)=>0.40+0.60*i/17);
const URGOT_EF_HP_BY_LEVEL=Array.from({length:18},(_,i)=>0.02+0.04*i/17);

// Fiora P (Duelist's Dance) heal by level: 35 (lv1) -> 100 (lv18) linear.
// Source: wiki.leagueoflegends.com/en-us/Fiora, patch 16.23.1.
const FIORA_VITAL_HEAL_BY_LEVEL=Array.from({length:18},(_,i)=>35+65*i/17);

export const officialDamageAdapters:OfficialDamageAdapter[]=[
 // Gragas
 {champion:'Gragas',patch:'16.23.1',spell:'GragasQ',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',damageType:'magic',baseByRank:[80,120,160,200,240],apRatioByRank:[0.8,0.8,0.8,0.8,0.8],note:'Q min 80/120/160/200/240 + 80% AP.'},
 {champion:'Gragas',patch:'16.23.1',spell:'GragasQ',calculation:'HalfFermentedDamage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',damageType:'magic',baseByRank:[100,150,200,250,300],apRatioByRank:[1,1,1,1,1],note:'Q 1s fermentation (125%).'},
 {champion:'Gragas',patch:'16.23.1',spell:'GragasQ',calculation:'MaxFermentedDamage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',damageType:'magic',baseByRank:[120,180,240,300,360],apRatioByRank:[1.2,1.2,1.2,1.2,1.2],note:'Q max fermented (150%).'},
 {champion:'Gragas',patch:'16.23.1',spell:'GragasW',calculation:'EmpoweredAttack',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',damageType:'magic',baseByRank:[20,50,80,110,140],apRatioByRank:[0.7,0.7,0.7,0.7,0.7],targetMaxHPRatio:0.07,note:'W empowered attack + 7% target max HP + 70% AP.'},
 {champion:'Gragas',patch:'16.23.1',spell:'GragasE',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',damageType:'magic',baseByRank:[80,125,170,215,260],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],note:'E impact.'},
 {champion:'Gragas',patch:'16.23.1',spell:'GragasR',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',damageType:'magic',baseByRank:[200,300,400],apRatioByRank:[0.8,0.8,0.8],note:'R impact.'},
 // Bard
 {champion:'Bard',patch:'16.23.1',spell:'BardQ',calculation:'Damage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',sourceType:'riot',damageType:'magic',baseByRank:[80,125,170,215,260],apRatioByRank:[1,1,1,1,1],note:'Q one hit, patch 26.23.'},
 // Master Yi
 {champion:'MasterYi',patch:'16.23.1',spell:'MasterYiQ',calculation:'Damage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',sourceType:'riot',damageType:'physical',baseByRank:[20,40,60,80,100],apRatioByRank:[0,0,0,0,0],adRatioByRank:[0.6,0.6,0.6,0.6,0.6],note:'Q standard one target.'},
 {champion:'MasterYi',patch:'16.23.1',spell:'MasterYiQ',calculation:'MaxSingleTargetDamage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',damageType:'physical',baseByRank:[35,70,105,140,175],apRatioByRank:[0,0,0,0,0],adRatioByRank:[1.05,1.05,1.05,1.05,1.05],note:'Q max single target.'},
 // Ezreal
 {champion:'Ezreal',patch:'16.23.1',spell:'EzrealW',calculation:'Damage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',sourceType:'riot',damageType:'magic',baseByRank:[80,135,190,245,300],apRatioByRank:[1,1,1,1,1],bonusADRatioByRank:[1.15,1.15,1.15,1.15,1.15],note:'W mark detonation on champion.'},
 {champion:'Ezreal',patch:'16.23.1',spell:'EzrealR',calculation:'Damage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',damageType:'magic',baseByRank:[350,600,850],apRatioByRank:[1.2,1.2,1.2],bonusADRatioByRank:[1.1,1.1,1.1],note:'R champion hit after non-champion falloff.'},
 // Graves
 {champion:'Graves',patch:'16.23.1',spell:'GravesQ',calculation:'InitialHit',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'physical',baseByRank:[50,75,100,125,150],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.65,0.65,0.65,0.65,0.65],note:'Q initial hit.'},
 {champion:'Graves',patch:'16.23.1',spell:'GravesQ',calculation:'Detonation',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'physical',baseByRank:[80,125,170,215,260],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.55,0.7,0.85,1,1.15],note:'Q detonation.'},
 {champion:'Graves',patch:'16.23.1',spell:'GravesW',calculation:'Impact',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'magic',baseByRank:[60,110,160,210,260],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],note:'W magic impact.'},
 {champion:'Graves',patch:'16.23.1',spell:'GravesR',calculation:'DirectHit',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'physical',baseByRank:[275,425,575],apRatioByRank:[0,0,0],bonusADRatioByRank:[1.5,1.5,1.5],note:'R direct hit.'},
 {champion:'Graves',patch:'16.23.1',spell:'GravesR',calculation:'ConeExplosion',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'physical',baseByRank:[200,320,440],apRatioByRank:[0,0,0],bonusADRatioByRank:[1.2,1.2,1.2],note:'R cone explosion.'},
 {champion:'Graves',patch:'16.23.1',spell:'GravesW',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],note:'E Quickdraw activate, no damage.'},
 {champion:'Graves',patch:'16.23.1',spell:'GravesE',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],note:'E Quickdraw activate, no damage.'},
 // Gwen
 {champion:'Gwen',patch:'16.23.1',spell:'GwenQ',calculation:'MinimumSnips',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[70,99,128,157,186],apRatioByRank:[0.4,0.4,0.4,0.4,0.4],note:'Q minimum (no Snippy stacks).'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenQ',calculation:'MaximumSnips',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[110,155,200,245,290],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],note:'Q maximum 4 stacks.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenQ',calculation:'MaximumSnipsCenter',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[110,155,200,245,290],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],note:'Q center: half true damage.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenW',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],note:'W Hallowed Mist, no damage.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenE',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],note:'E Skip n Slash activate, no damage.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenE',calculation:'EmpoweredAttack',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[15,15,15,15,15],apRatioByRank:[0.2,0.2,0.2,0.2,0.2],note:'E empowered hit 15 + 20% AP.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenR',calculation:'FirstNeedle',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[35,65,95],apRatioByRank:[0.1,0.1,0.1],targetMaxHPRatio:0.01,targetMaxHPRatioPer100AP:0.006,note:'R first needle.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenR',calculation:'SecondCast',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[105,195,285],apRatioByRank:[0.3,0.3,0.3],targetMaxHPRatioByRank:[0.03,0.03,0.03],targetMaxHPRatioPer100AP:0.018,note:'R second cast 3 needles.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenR',calculation:'ThirdCast',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[175,325,475],apRatioByRank:[0.5,0.5,0.5],targetMaxHPRatioByRank:[0.05,0.05,0.05],targetMaxHPRatioPer100AP:0.03,note:'R third cast 5 needles.'},
 // Hecarim
 {champion:'Hecarim',patch:'16.23.1',spell:'HecarimQ',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',damageType:'physical',baseByRank:[60,90,120,150,180],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.9,0.9,0.9,0.9,0.9],note:'Q Rampage one hit.'},
 {champion:'Hecarim',patch:'16.23.1',spell:'HecarimW',calculation:'SingleTick',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',damageType:'magic',baseByRank:[20,30,40,50,60],apRatioByRank:[0.2,0.2,0.2,0.2,0.2],note:'W one tick of four.'},
 {champion:'Hecarim',patch:'16.23.1',spell:'HecarimW',calculation:'TotalDamage',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',damageType:'magic',baseByRank:[80,120,160,200,240],apRatioByRank:[0.8,0.8,0.8,0.8,0.8],note:'W four ticks total.'},
 {champion:'Hecarim',patch:'16.23.1',spell:'HecarimE',calculation:'MinimumDamage',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',damageType:'physical',baseByRank:[30,45,60,75,90],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.5,0.5,0.5,0.5,0.5],note:'E minimum.'},
 {champion:'Hecarim',patch:'16.23.1',spell:'HecarimE',calculation:'MaximumDamage',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',damageType:'physical',baseByRank:[60,90,120,150,180],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[1,1,1,1,1],note:'E maximum.'},
 {champion:'Hecarim',patch:'16.23.1',spell:'HecarimR',calculation:'SpectralRiders',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',damageType:'magic',baseByRank:[150,250,350],apRatioByRank:[1,1,1],note:'R spectral riders.'},
 // Heimerdinger
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerQ',calculation:'TurretShot',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[7,11,15,19,23],apRatioByRank:[0.35,0.35,0.35,0.35,0.35],note:'Q one turret shot.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerQ',calculation:'TurretBeam',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[40,60,80,100,120],apRatioByRank:[0.55,0.55,0.55,0.55,0.55],note:'Q turret beam.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerW',calculation:'FirstRocket',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[50,75,100,125,150],apRatioByRank:[0.55,0.55,0.55,0.55,0.55],note:'W first rocket.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerW',calculation:'FullSalvo',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[90,135,180,225,270],apRatioByRank:[1.03,1.03,1.03,1.03,1.03],note:'W full five-rocket salvo vs champion.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerE',calculation:'Impact',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[60,100,140,180,220],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],note:'E grenade impact.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerR',calculation:'ApexTurretShot',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[80,100,120],apRatioByRank:[0.35,0.35,0.35],note:'R+Q apex turret shot.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerR',calculation:'ApexTurretBeam',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[100,140,180],apRatioByRank:[0.7,0.7,0.7],note:'R+Q apex turret beam.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerR',calculation:'RocketSwarm',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[503,697.5,892],apRatioByRank:[1.83,1.83,1.83],note:'R+W 20-rocket swarm vs champion.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerR',calculation:'UpgradedGrenade',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[100,200,300],apRatioByRank:[0.6,0.6,0.6],note:'R+E one upgraded explosion.'},
 // Illaoi
 {champion:'Illaoi',patch:'16.23.1',spell:'IllaoiE',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],note:'E Test of Spirit activate.'},
 {champion:'Illaoi',patch:'16.23.1',spell:'IllaoiQ',calculation:'TentacleStrike',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',damageType:'physical',baseByRank:[9,9,9,9,9],baseByLevel:[9,20.24,31.47,42.71,53.95,65.18,76.42,87.65,98.89,110.13,121.36,132.6,143.84,155.07,166.31,177.55,188.78,200.12],apRatioByRank:[0.4,0.4,0.4,0.4,0.4],adRatioByRank:[1.1,1.1,1.1,1.1,1.1],damageAmpByRank:[0.1,0.15,0.2,0.25,0.3],note:'Q tentacle strike by level + 110% AD + 40% AP, amplified 10-30% by rank.'},
 {champion:'Illaoi',patch:'16.23.1',spell:'IllaoiW',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],note:'W Harsh Lesson activate.'},
 {champion:'Illaoi',patch:'16.23.1',spell:'IllaoiW',calculation:'BonusMaxHealthDamage',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],targetMaxHPRatioByRank:[0.03,0.035,0.04,0.045,0.05],targetMaxHPADRatio:0.00035,minimumDamageByRank:[20,30,40,50,60],note:'W bonus 3-5% max HP + 0.035% per AD; min 20-60.'},
 {champion:'Illaoi',patch:'16.23.1',spell:'IllaoiR',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',damageType:'physical',baseByRank:[150,250,350],apRatioByRank:[0,0,0],bonusADRatioByRank:[0.5,0.5,0.5],note:'R initial impact.'},
 // Urgot
 {champion:'Urgot',patch:'16.23.1',spell:'UrgotPassive',calculation:'EchoingFlamesDamage',source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],adRatioByLevel:URGOT_EF_AD_BY_LEVEL,targetMaxHPRatioByLevel:URGOT_EF_HP_BY_LEVEL,note:'P Echoing Flames: AD 40-100% by level + 2-6% target max HP by level (linear).'},
 {champion:'Urgot',patch:'16.23.1',spell:'UrgotQ',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',damageType:'physical',baseByRank:[25,70,115,160,205],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.7,0.7,0.7,0.7,0.7],note:'Q Corrosive Charge: 25/70/115/160/205 + 70% bonus AD.'},
 {champion:'Urgot',patch:'16.23.1',spell:'UrgotW',calculation:'PurgeShotDamage',source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',damageType:'physical',baseByRank:[12,12,12,12,12],apRatioByRank:[0,0,0,0,0],adRatioByRank:[0.20,0.235,0.27,0.305,0.34],note:'W Purge one shot: 12 + 20/23.5/27/30.5/34% total AD.'},
 {champion:'Urgot',patch:'16.23.1',spell:'UrgotE',calculation:'DisdainDamage',source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',damageType:'physical',baseByRank:[90,120,150,180,210],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[1.0,1.0,1.0,1.0,1.0],note:'E Disdain dash damage: 90/120/150/180/210 + 100% bonus AD.'},
 {champion:'Urgot',patch:'16.23.1',spell:'UrgotE',calculation:'DisdainShield',source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',damageType:'physical',baseByRank:[55,75,95,115,135],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[1.35,1.35,1.35,1.35,1.35],bonusHPRatio:0.135,note:'E Disdain shield: 55/75/95/115/135 + 135% bonus AD + 13.5% bonus HP.'},
 {champion:'Urgot',patch:'16.23.1',spell:'UrgotR',calculation:'InitialImpact',source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',damageType:'physical',baseByRank:[100,225,350],apRatioByRank:[0,0,0],bonusADRatioByRank:[0.5,0.5,0.5],note:'R Fear Beyond Death initial projectile: 100/225/350 + 50% bonus AD. Tether/execute pending.'},

 // ─── Fiora — patch 16.23.1 — Summoner's Rift ─────────────────────────────
 // Fonte: wiki.leagueoflegends.com/en-us/Fiora, lido em 06/12/2026.
 // Escopo: Summoner's Rift apenas (sem Arena, sem One for All).
 {
  // P · Duelist's Dance — Vital hit: dano verdadeiro por vida maxima do alvo.
  // "3% (+ 4% per 100 bonus AD) of target's maximum health" — dano verdadeiro.
  // O motor nao simula a deteccao geometrica do Vital (arco de 90 graus em NSEW).
  // A cura e modelada separadamente (FioraVitalHeal); o movimento de bonus e estado futuro.
  champion:'Fiora',patch:'16.23.1',spell:'FioraPassive',calculation:'VitalDamage',
  source:'https://wiki.leagueoflegends.com/en-us/Fiora',sourceType:'wiki',
  damageType:'true',
  baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],
  targetMaxHPRatio:0.03,
  targetMaxHPBonusADRatio:0.0004,
  note:'P Duelist\'s Dance Vital: 3% + 4% per 100 bonus AD of target max HP, true damage. No geometric arc detection. Heal and movement speed separate.',
 },
 {
  // P · Duelist's Dance — Vital heal: 35 (lv1) -> 100 (lv18), linear.
  // Modelado como dano zero com cura por nivel; o motor aplica como healMissing nao.
  // Usamos baseByLevel para que evaluateOfficialAdapter retorne o valor de cura.
  champion:'Fiora',patch:'16.23.1',spell:'FioraPassive',calculation:'VitalHeal',
  source:'https://wiki.leagueoflegends.com/en-us/Fiora',sourceType:'wiki',
  damageType:'true',
  baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],
  baseByLevel:FIORA_VITAL_HEAL_BY_LEVEL,
  note:'P Duelist\'s Dance Vital heal: 35 (lv1) to 100 (lv18), linear by level. Returned as a flat value; motor applies as a fixed heal per Vital proc.',
 },
 {
  // Q · Lunge: 70/80/90/100/110 + 90/95/100/105/110% bonus AD. Fisico. Aplica on-hit.
  // Cooldown 50% de reducao ao acertar modelado em nativeOptions (cooldownReduction).
  // Fonte: wiki, secao Lunge, patch 16.23.1 (mana cost 20 em todos os ranks desde patch 25.06).
  champion:'Fiora',patch:'16.23.1',spell:'FioraQ',calculation:'Damage',
  source:'https://wiki.leagueoflegends.com/en-us/Fiora',sourceType:'wiki',
  damageType:'physical',
  baseByRank:[70,80,90,100,110],apRatioByRank:[0,0,0,0,0],
  bonusADRatioByRank:[0.90,0.95,1.00,1.05,1.10],
  note:'Q Lunge: 70/80/90/100/110 + 90/95/100/105/110% bonus AD. Applies on-hit. CD reduced 50% on hit. Dash geometry and wall-pass not simulated.',
 },
 {
  // W · Riposte: 110/150/190/230/270 + 100% AP. Magico. Slow/stun 2s.
  // A parada (0.75s, imunidade a CC e dano) nao e modelada no motor.
  // O stun condicional (negar ao menos 1 imobilizacao) e estado futuro.
  champion:'Fiora',patch:'16.23.1',spell:'FioraW',calculation:'Damage',
  source:'https://wiki.leagueoflegends.com/en-us/Fiora',sourceType:'wiki',
  damageType:'magic',
  baseByRank:[110,150,190,230,270],apRatioByRank:[1.0,1.0,1.0,1.0,1.0],
  note:'W Riposte: 110/150/190/230/270 + 100% AP, magic. Slow/cripple 25% for 2s (stun if parried immobilize — not simulated). Parry window and CC immunity not simulated.',
 },
 {
  // E · Bladework: dois ataques, o 2o e critico garantido com dano modificado.
  // 1o ataque: slow 30%, nao pode criticar — modelado como ataque basico normal.
  // 2o ataque: critico de 160/170/180/190/200% — modelado por CriticalStrike.
  // O bonus de AS (50/60/70/80/90%) e modelado em kitActorStats futuramente.
  // Aqui modelamos o dano bruto do 2o ataque (critico garantido) como um adapter
  // de dano fisico isolado para verificacao de formula.
  champion:'Fiora',patch:'16.23.1',spell:'FioraE',calculation:'SecondAttackCrit',
  source:'https://wiki.leagueoflegends.com/en-us/Fiora',sourceType:'wiki',
  damageType:'physical',
  baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],
  // O multiplicador de critico do E e 160/170/180/190/200% (nao o padrao de 175%).
  // Representamos como adRatioByRank = multiplo do AD total.
  adRatioByRank:[1.60,1.70,1.80,1.90,2.00],
  note:'E Bladework second attack: guaranteed critical at 160/170/180/190/200% total AD. First attack (slow, no crit) not modeled here. AS bonus 50-90% and attack reset pending.',
 },
 {
  // R · Grand Challenge — cura por tick (a cada 0.25s, durante 5s = 20 ticks).
  // "75/100/125 (+ 60% bonus AD) per second" = heal per tick / 4.
  // Modelamos a cura TOTAL (maximo) em 5s: 375/500/625 + 300% bonus AD.
  // A zona de cura (Victory Zone), aliados incluidos, geometria e condicao de ativacao
  // (ao menos 1 Vital antes do alvo morrer, ou todos os 4) sao estado futuro.
  champion:'Fiora',patch:'16.23.1',spell:'FioraR',calculation:'VictoryZoneHealTotal',
  source:'https://wiki.leagueoflegends.com/en-us/Fiora',sourceType:'wiki',
  damageType:'true',
  baseByRank:[375,500,625],apRatioByRank:[0,0,0],
  bonusADRatioByRank:[3.0,3.0,3.0],
  note:'R Grand Challenge Victory Zone: total heal over 5s = 375/500/625 + 300% bonus AD. Heal per second: 75/100/125 + 60% bonus AD. Zone geometry, ally heal and activation condition (Vitals) not simulated.',
 },
];

export function officialAdapterFor(champion:string,spell:string,calculation:string,patch:string):OfficialDamageAdapter|undefined{
 const validation=validateOfficialDamageAdapters();
 if(validation.length)throw Error(`Official adapter registry invalid: ${validation.join('; ')}`);
 return officialDamageAdapters.find(a=>a.champion===champion&&a.spell===spell&&a.calculation===calculation&&a.patch===patch);
}

export function evaluateOfficialAdapter(
 adapter:OfficialDamageAdapter,
 rank:number,
 stats:Pick<Stats,'ap'>&{bonusAD?:number;ad?:number;bonusHP?:number;targetMaxHP?:number;level?:number},
):number{
 if(!Number.isInteger(rank)||rank<1||rank>adapter.baseByRank.length)
  throw Error('Rank fora da tabela oficial');
 const base=adapter.baseByRank[rank-1];
 const apR=adapter.apRatioByRank[rank-1];
 const bonusADR=adapter.bonusADRatioByRank?.[rank-1]??0;
 const adR=adapter.adRatioByRank?.[rank-1]??0;
 const bonusAD=stats.bonusAD??0,ad=stats.ad??0,bonusHP=stats.bonusHP??0,tHP=stats.targetMaxHP??0;
 if(!Number.isFinite(base)||!Number.isFinite(apR)||!Number.isFinite(bonusADR)||!Number.isFinite(adR)||
    !Number.isFinite(stats.ap)||!Number.isFinite(bonusAD)||!Number.isFinite(ad)||
    !Number.isFinite(bonusHP)||!Number.isFinite(tHP)||tHP<0)
  throw Error('Dados da formula oficial invalidos');
 const level=stats.level??1;
 if(!Number.isInteger(level)||level<1||level>18)throw Error('Nivel fora do intervalo valido');
 if(adapter.baseByLevel&&adapter.baseByLevel.length!==18)throw Error('Tabela de nivel invalida');
 const levelBase=adapter.baseByLevel?.[level-1]??base;
 const adRLv=adapter.adRatioByLevel?.[level-1]??adR;
 const tHPRLv=(adapter.targetMaxHPRatioByLevel?.[level-1]
   ??adapter.targetMaxHPRatio
   ??adapter.targetMaxHPRatioByRank?.[rank-1]
   ??0)
  +(adapter.targetMaxHPRatioPer100AP??0)*stats.ap/100;
 const bHPR=adapter.bonusHPRatio??0;
 const result=levelBase
  +apR*stats.ap
  +bonusADR*bonusAD
  +adRLv*ad
  +tHPRLv*tHP
  +(adapter.targetMaxHPBonusADRatio??0)*bonusAD*tHP
  +(adapter.targetMaxHPADRatio??0)*ad*tHP
  +bHPR*bonusHP;
 const min=adapter.minimumDamageByRank?.[rank-1]??0;
 return Math.max(min,result)*(1+(adapter.damageAmpByRank?.[rank-1]??0));
}

export function validateOfficialDamageAdapters(adapters:OfficialDamageAdapter[]=officialDamageAdapters):string[]{
 const errors:string[]=[],seen=new Set<string>();
 for(const [i,row] of adapters.entries()){
  const p=`adapter[${i}]`;
  if(!row.champion?.trim()||!row.spell?.trim()||!row.calculation?.trim())errors.push(`${p}: champion/spell/calculation required`);
  if(!/^\d+\.\d+\.\d+$/.test(row.patch))errors.push(`${p}: invalid patch version`);
  const st=row.sourceType??'riot';
  if(st==='riot'&&!/^https:\/\/(www\.)?leagueoflegends\.com\//.test(row.source))errors.push(`${p}: source must be official Riot URL`);
  else if(st==='wiki'&&!/^https:\/\/wiki\.leagueoflegends\.com\//.test(row.source))errors.push(`${p}: wiki source must be League of Legends Wiki`);
  else if(!['riot','wiki'].includes(st))errors.push(`${p}: invalid source type`);
  if(!['physical','magic','true'].includes(row.damageType))errors.push(`${p}: invalid damage type`);
  if(!Array.isArray(row.baseByRank)||![3,5].includes(row.baseByRank.length)||row.baseByRank.some(v=>!Number.isFinite(v)||v<0))errors.push(`${p}: baseByRank must have 3 or 5 finite nonneg values`);
  const len=row.baseByRank?.length??0;
  if(!Array.isArray(row.apRatioByRank)||row.apRatioByRank.length!==len||row.apRatioByRank.some(v=>!Number.isFinite(v)||v<0))errors.push(`${p}: apRatioByRank must match baseByRank`);
  for(const [field,arr] of [['bonusADRatioByRank',row.bonusADRatioByRank],['adRatioByRank',row.adRatioByRank],['targetMaxHPRatioByRank',row.targetMaxHPRatioByRank],['minimumDamageByRank',row.minimumDamageByRank],['damageAmpByRank',row.damageAmpByRank]] as const){
   if(arr&&(!Array.isArray(arr)||arr.length!==len||arr.some((v:number)=>!Number.isFinite(v)||v<0)))errors.push(`${p}: ${field} must match baseByRank`);
  }
  for(const [field,val] of [['targetMaxHPRatio',row.targetMaxHPRatio],['targetMaxHPBonusADRatio',row.targetMaxHPBonusADRatio],['targetMaxHPADRatio',row.targetMaxHPADRatio],['targetMaxHPRatioPer100AP',row.targetMaxHPRatioPer100AP],['bonusHPRatio',row.bonusHPRatio]] as const){
   if(val!==undefined&&(!Number.isFinite(val)||val<0))errors.push(`${p}: ${field} must be finite and nonneg`);
  }
  if(row.baseByLevel&&(!Array.isArray(row.baseByLevel)||row.baseByLevel.length!==18||row.baseByLevel.some(v=>!Number.isFinite(v)||v<0)))errors.push(`${p}: baseByLevel must have 18 finite nonneg values`);
  if(row.adRatioByLevel&&(!Array.isArray(row.adRatioByLevel)||row.adRatioByLevel.length!==18||row.adRatioByLevel.some(v=>!Number.isFinite(v)||v<0)))errors.push(`${p}: adRatioByLevel must have 18 finite nonneg values`);
  if(row.targetMaxHPRatioByLevel&&(!Array.isArray(row.targetMaxHPRatioByLevel)||row.targetMaxHPRatioByLevel.length!==18||row.targetMaxHPRatioByLevel.some(v=>!Number.isFinite(v)||v<0)))errors.push(`${p}: targetMaxHPRatioByLevel must have 18 finite nonneg values`);
  if(!row.note?.trim())errors.push(`${p}: scope note required`);
  const key=`${row.patch}|${row.champion}|${row.spell}|${row.calculation}`;
  if(seen.has(key))errors.push(`${p}: duplicate patch/champion/spell/calculation`);
  seen.add(key);
 }
 return errors;
}
