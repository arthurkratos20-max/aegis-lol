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
 baseByRank:number[];          // 3 elements for R (3 ranks), 5 for Q/W/E
 apRatioByRank:number[];
 bonusADRatioByRank?:number[]; // bonus AD (not total AD)
 adRatioByRank?:number[];      // total AD
 bonusHPRatio?:number;         // flat bonus-HP multiplier (e.g. Urgot E shield: 0.135)
 targetMaxHPRatio?:number;
 targetMaxHPRatioByRank?:number[];
 targetMaxHPBonusADRatio?:number;
 targetMaxHPADRatio?:number;
 targetMaxHPRatioPer100AP?:number;
 minimumDamageByRank?:number[];
 damageAmpByRank?:number[];
 baseByLevel?:number[];
 adRatioByLevel?:number[];           // replaces adRatioByRank[rank-1] when present
 targetMaxHPRatioByLevel?:number[];  // replaces targetMaxHPRatio when present (18 values)
 note:string;
}

// ─── Helper ──────────────────────────────────────────────────────────────────
// Urgot Echoing Flames: AD 40 % (lv1) → 100 % (lv18) linear; HP max 2 % → 6 % linear.
// The raw value is for the FULL hit; the kit applies it once per perna that fires.
const URGOT_EF_AD_BY_LEVEL  = Array.from({length:18},(_,i)=>0.40+0.60*i/17); // 0.40…1.00
const URGOT_EF_HP_BY_LEVEL  = Array.from({length:18},(_,i)=>0.02+0.04*i/17); // 0.02…0.06

export const officialDamageAdapters:OfficialDamageAdapter[]=[
 // ─── Gragas ───────────────────────────────────────────────────────────────
 {champion:'Gragas',patch:'16.23.1',spell:'GragasQ',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',damageType:'magic',baseByRank:[80,120,160,200,240],apRatioByRank:[0.8,0.8,0.8,0.8,0.8],note:'Q · dano mínimo 80/120/160/200/240 + 80% AP. Sem fermentação, slow, área ou redução contra tropas.'},
 {champion:'Gragas',patch:'16.23.1',spell:'GragasQ',calculation:'HalfFermentedDamage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',damageType:'magic',baseByRank:[100,150,200,250,300],apRatioByRank:[1,1,1,1,1],note:'Q · barril após 1s de fermentação (125% do mínimo).'},
 {champion:'Gragas',patch:'16.23.1',spell:'GragasQ',calculation:'MaxFermentedDamage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',damageType:'magic',baseByRank:[120,180,240,300,360],apRatioByRank:[1.2,1.2,1.2,1.2,1.2],note:'Q · fermentação completa (150%): 120/180/240/300/360 + 120% AP. Variante manual.'},
 {champion:'Gragas',patch:'16.23.1',spell:'GragasW',calculation:'EmpoweredAttack',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',damageType:'magic',baseByRank:[20,50,80,110,140],apRatioByRank:[0.7,0.7,0.7,0.7,0.7],targetMaxHPRatio:0.07,note:'W · dano mágico do próximo ataque: base + 7% HP máx alvo + 70% AP.'},
 {champion:'Gragas',patch:'16.23.1',spell:'GragasE',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',damageType:'magic',baseByRank:[80,125,170,215,260],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],note:'E · impacto mágico isolado.'},
 {champion:'Gragas',patch:'16.23.1',spell:'GragasR',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',damageType:'magic',baseByRank:[200,300,400],apRatioByRank:[0.8,0.8,0.8],note:'R · impacto mágico isolado.'},

 // ─── Bard ─────────────────────────────────────────────────────────────────
 {champion:'Bard',patch:'16.23.1',spell:'BardQ',calculation:'Damage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',sourceType:'riot',damageType:'magic',baseByRank:[80,125,170,215,260],apRatioByRank:[1,1,1,1,1],note:'Q · um impacto confirmado. Fórmula oficial patch 26.23.'},

 // ─── Master Yi ────────────────────────────────────────────────────────────
 {champion:'MasterYi',patch:'16.23.1',spell:'MasterYiQ',calculation:'Damage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',sourceType:'riot',damageType:'physical',baseByRank:[20,40,60,80,100],apRatioByRank:[0,0,0,0,0],adRatioByRank:[0.6,0.6,0.6,0.6,0.6],note:'Q · dano padrão isolado em um alvo.'},
 {champion:'MasterYi',patch:'16.23.1',spell:'MasterYiQ',calculation:'MaxSingleTargetDamage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',damageType:'physical',baseByRank:[35,70,105,140,175],apRatioByRank:[0,0,0,0,0],adRatioByRank:[1.05,1.05,1.05,1.05,1.05],note:'Q · máximo contra um único alvo.'},

 // ─── Ezreal ───────────────────────────────────────────────────────────────
 {champion:'Ezreal',patch:'16.23.1',spell:'EzrealW',calculation:'Damage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',sourceType:'riot',damageType:'magic',baseByRank:[80,135,190,245,300],apRatioByRank:[1,1,1,1,1],bonusADRatioByRank:[1.15,1.15,1.15,1.15,1.15],note:'W · detonação da marca em campeão.'},
 {champion:'Ezreal',patch:'16.23.1',spell:'EzrealR',calculation:'Damage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',damageType:'magic',baseByRank:[350,600,850],apRatioByRank:[1.2,1.2,1.2],bonusADRatioByRank:[1.1,1.1,1.1],note:'R · dano contra campeão após redução por alvos não campeões.'},

 // ─── Graves ───────────────────────────────────────────────────────────────
 {champion:'Graves',patch:'16.23.1',spell:'GravesQ',calculation:'InitialHit',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'physical',baseByRank:[50,75,100,125,150],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.65,0.65,0.65,0.65,0.65],note:'Q · impacto inicial 50/75/100/125/150 + 65% DdA adicional.'},
 {champion:'Graves',patch:'16.23.1',spell:'GravesQ',calculation:'Detonation',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'physical',baseByRank:[80,125,170,215,260],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.55,0.7,0.85,1,1.15],note:'Q · detonação 80/125/170/215/260 + 55/70/85/100/115% DdA adicional.'},
 {champion:'Graves',patch:'16.23.1',spell:'GravesW',calculation:'Impact',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'magic',baseByRank:[60,110,160,210,260],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],note:'W · impacto mágico inicial.'},
 {champion:'Graves',patch:'16.23.1',spell:'GravesR',calculation:'DirectHit',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'physical',baseByRank:[275,425,575],apRatioByRank:[0,0,0],bonusADRatioByRank:[1.5,1.5,1.5],note:'R · impacto direto 275/425/575 + 150% DdA adicional.'},
 {champion:'Graves',patch:'16.23.1',spell:'GravesR',calculation:'ConeExplosion',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'physical',baseByRank:[200,320,440],apRatioByRank:[0,0,0],bonusADRatioByRank:[1.2,1.2,1.2],note:'R · explosão em cone 200/320/440 + 120% DdA adicional.'},
 {champion:'Graves',patch:'16.23.1',spell:'GravesW',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],note:'E · Quickdraw: ação sem dano que concede um stack de True Grit por 4s.'},
 {champion:'Graves',patch:'16.23.1',spell:'GravesE',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],note:'E · Quickdraw: ação sem dano que concede um stack de True Grit por 4s.'},

 // ─── Gwen ─────────────────────────────────────────────────────────────────
 {champion:'Gwen',patch:'16.23.1',spell:'GwenQ',calculation:'MinimumSnips',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[70,99,128,157,186],apRatioByRank:[0.4,0.4,0.4,0.4,0.4],note:'Q · dano mínimo externo (sem stacks Snippy).'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenQ',calculation:'MaximumSnips',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[110,155,200,245,290],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],note:'Q · dano máximo externo com quatro stacks Snippy.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenQ',calculation:'MaximumSnipsCenter',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[110,155,200,245,290],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],note:'Q · seis cortes no centro: metade do dano convertida em verdadeiro.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenW',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],note:'W · Hallowed Mist: ação sem dano que concede 4s de resistências bônus.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenE',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],note:'E · Skip n Slash: ação sem dano que ativa 4s de AS e ataques fortalecidos.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenE',calculation:'EmpoweredAttack',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[15,15,15,15,15],apRatioByRank:[0.2,0.2,0.2,0.2,0.2],note:'E · dano mágico adicional 15 + 20% AP em ataques fortalecidos.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenR',calculation:'FirstNeedle',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[35,65,95],apRatioByRank:[0.1,0.1,0.1],targetMaxHPRatio:0.01,targetMaxHPRatioPer100AP:0.006,note:'R · um agulhão do primeiro lançamento.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenR',calculation:'SecondCast',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[105,195,285],apRatioByRank:[0.3,0.3,0.3],targetMaxHPRatioByRank:[0.03,0.03,0.03],targetMaxHPRatioPer100AP:0.018,note:'R · segundo lançamento: três agulhas agregadas.'},
 {champion:'Gwen',patch:'16.23.1',spell:'GwenR',calculation:'ThirdCast',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',damageType:'magic',baseByRank:[175,325,475],apRatioByRank:[0.5,0.5,0.5],targetMaxHPRatioByRank:[0.05,0.05,0.05],targetMaxHPRatioPer100AP:0.03,note:'R · terceiro lançamento: cinco agulhas agregadas.'},

 // ─── Hecarim ──────────────────────────────────────────────────────────────
 {champion:'Hecarim',patch:'16.23.1',spell:'HecarimQ',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',damageType:'physical',baseByRank:[60,90,120,150,180],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.9,0.9,0.9,0.9,0.9],note:'Q · um impacto de Rampage: 60/90/120/150/180 + 90% DdA adicional (patch 26.23).'},
 {champion:'Hecarim',patch:'16.23.1',spell:'HecarimW',calculation:'SingleTick',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',damageType:'magic',baseByRank:[20,30,40,50,60],apRatioByRank:[0.2,0.2,0.2,0.2,0.2],note:'W · um tick de quatro.'},
 {champion:'Hecarim',patch:'16.23.1',spell:'HecarimW',calculation:'TotalDamage',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',damageType:'magic',baseByRank:[80,120,160,200,240],apRatioByRank:[0.8,0.8,0.8,0.8,0.8],note:'W · soma dos quatro ticks em um alvo durante 4s.'},
 {champion:'Hecarim',patch:'16.23.1',spell:'HecarimE',calculation:'MinimumDamage',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',damageType:'physical',baseByRank:[30,45,60,75,90],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.5,0.5,0.5,0.5,0.5],note:'E · dano mínimo 30/45/60/75/90 + 50% DdA adicional.'},
 {champion:'Hecarim',patch:'16.23.1',spell:'HecarimE',calculation:'MaximumDamage',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',damageType:'physical',baseByRank:[60,90,120,150,180],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[1,1,1,1,1],note:'E · dano máximo 60/90/120/150/180 + 100% DdA adicional.'},
 {champion:'Hecarim',patch:'16.23.1',spell:'HecarimR',calculation:'SpectralRiders',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',damageType:'magic',baseByRank:[150,250,350],apRatioByRank:[1,1,1],note:'R · cavaleiros espectrais 150/250/350 + 100% AP.'},

 // ─── Heimerdinger ─────────────────────────────────────────────────────────
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerQ',calculation:'TurretShot',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[7,11,15,19,23],apRatioByRank:[0.35,0.35,0.35,0.35,0.35],note:'Q · um disparo básico de torreta.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerQ',calculation:'TurretBeam',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[40,60,80,100,120],apRatioByRank:[0.55,0.55,0.55,0.55,0.55],note:'Q · raio carregado 40/60/80/100/120 + 55% AP.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerW',calculation:'FirstRocket',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[50,75,100,125,150],apRatioByRank:[0.55,0.55,0.55,0.55,0.55],note:'W · primeiro foguete.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerW',calculation:'FullSalvo',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[90,135,180,225,270],apRatioByRank:[1.03,1.03,1.03,1.03,1.03],note:'W · salva completa de cinco foguetes contra um campeão.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerE',calculation:'Impact',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[60,100,140,180,220],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],note:'E · 60/100/140/180/220 + 60% AP.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerR',calculation:'ApexTurretShot',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[80,100,120],apRatioByRank:[0.35,0.35,0.35],note:'R+Q · um disparo da torreta Apex.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerR',calculation:'ApexTurretBeam',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[100,140,180],apRatioByRank:[0.7,0.7,0.7],note:'R+Q · raio da torreta Apex.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerR',calculation:'RocketSwarm',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[503,697.5,892],apRatioByRank:[1.83,1.83,1.83],note:'R+W · enxame de 20 foguetes: 503/697,5/892 + 183% AP.'},
 {champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerR',calculation:'UpgradedGrenade',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',damageType:'magic',baseByRank:[100,200,300],apRatioByRank:[0.6,0.6,0.6],note:'R+E · uma explosão 100/200/300 + 60% AP.'},

 // ─── Illaoi ───────────────────────────────────────────────────────────────
 {champion:'Illaoi',patch:'16.23.1',spell:'IllaoiE',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],note:'E · ativação de Test of Spirit.'},
 {champion:'Illaoi',patch:'16.23.1',spell:'IllaoiQ',calculation:'TentacleStrike',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',damageType:'physical',baseByRank:[9,9,9,9,9],baseByLevel:[9,20.24,31.47,42.71,53.95,65.18,76.42,87.65,98.89,110.13,121.36,132.6,143.84,155.07,166.31,177.55,188.78,200.12],apRatioByRank:[0.4,0.4,0.4,0.4,0.4],adRatioByRank:[1.1,1.1,1.1,1.1,1.1],damageAmpByRank:[0.1,0.15,0.2,0.25,0.3],note:'Q · golpe de tentáculo por nível + 110% AD + 40% AP, amplificado 10–30% pelo rank.'},
 {champion:'Illaoi',patch:'16.23.1',spell:'IllaoiW',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],note:'W · ativação de Harsh Lesson.'},
 {champion:'Illaoi',patch:'16.23.1',spell:'IllaoiW',calculation:'BonusMaxHealthDamage',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],targetMaxHPRatioByRank:[0.03,0.035,0.04,0.045,0.05],targetMaxHPADRatio:0.00035,minimumDamageByRank:[20,30,40,50,60],note:'W · bônus 3–5% HP máx + 3,5%/100 AD; mínimo 20/30/40/50/60.'},
 {champion:'Illaoi',patch:'16.23.1',spell:'IllaoiR',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',damageType:'physical',baseByRank:[150,250,350],apRatioByRank:[0,0,0],bonusADRatioByRank:[0.5,0.5,0.5],note:'R · impacto inicial 150/250/350 + 50% DdA adicional.'},

 // ─── Urgot — patch 16.23.1 ────────────────────────────────────────────────
 // Fonte principal: wiki.leagueoflegends.com/en-us/Urgot
 // Fonte secundária: imagens do usuário (wiki/fandom) capturadas em 27/11/2026,
 //   confirmadas pelo guia dodge.gg/en-US/lol/news/urgot-build-2026 (patch 16.6 / 16.23).
 {
  // P · Echoing Flames — um disparo de uma perna (hit de ataque básico na arc de 60°).
  // AD 40 % (nível 1) → 100 % (nível 18) linear; HP máx 2 % → 6 % linear.
  // Cooldown por perna: 30/20/10/5/2,5s nos níveis 1/6/9/13/15 (gerenciado em KitState).
  // Limite contra monstros 100–360 por nível pendente.
  champion:'Urgot',patch:'16.23.1',spell:'UrgotPassive',calculation:'EchoingFlamesDamage',
  source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',
  damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],
  adRatioByLevel:URGOT_EF_AD_BY_LEVEL,
  targetMaxHPRatioByLevel:URGOT_EF_HP_BY_LEVEL,
  note:'P · Echoing Flames: AD 40–100% por nível (linear) + HP máx alvo 2–6% por nível (linear). Cooldown individual por perna e cap contra monstros não modelados aqui.',
 },
 {
  // Q · Corrosive Charge: 25/70/115/160/205 + 70% DdA adicional.
  champion:'Urgot',patch:'16.23.1',spell:'UrgotQ',calculation:'Damage',
  source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',
  damageType:'physical',baseByRank:[25,70,115,160,205],apRatioByRank:[0,0,0,0,0],
  bonusADRatioByRank:[0.7,0.7,0.7,0.7,0.7],
  note:'Q · Corrosive Charge: 25/70/115/160/205 + 70% DdA adicional. Detonação 0,3s, slow 45–65% e área não simulados.',
 },
 {
  // W · Purge — um disparo do modo automático (3,0 ataques/s).
  // "12 (+ 20 / 23.5 / 27 / 30.5 / 34% AD)" — AD total, não DdA adicional.
  champion:'Urgot',patch:'16.23.1',spell:'UrgotW',calculation:'PurgeShotDamage',
  source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',
  damageType:'physical',baseByRank:[12,12,12,12,12],apRatioByRank:[0,0,0,0,0],
  adRatioByRank:[0.20,0.235,0.27,0.305,0.34],
  note:'W · Purge: um disparo: 12 + 20/23,5/27/30,5/34% AD total. On-hit/on-attack a 50% e cadência 3,0 ataques/s não simulados.',
 },
 {
  // E · Disdain — dano físico a campeões na passagem do dash.
  // "90 / 120 / 150 / 180 / 210 (+ 100% bonus AD)" — confirmado por dodge.gg.
  // Distinto do escudo (DisdainShield); ambos ocorrem no mesmo evento, mas são componentes separados.
  champion:'Urgot',patch:'16.23.1',spell:'UrgotE',calculation:'DisdainDamage',
  source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',
  damageType:'physical',baseByRank:[90,120,150,180,210],apRatioByRank:[0,0,0,0,0],
  bonusADRatioByRank:[1.0,1.0,1.0,1.0,1.0],
  note:'E · Disdain: dano físico de passagem 90/120/150/180/210 + 100% DdA adicional. Stun de 1,5s e flip não simulados.',
 },
 {
  // E · Disdain — escudo: 55/75/95/115/135 + 135% DdA adicional + 13,5% vida bônus.
  champion:'Urgot',patch:'16.23.1',spell:'UrgotE',calculation:'DisdainShield',
  source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',
  damageType:'physical',baseByRank:[55,75,95,115,135],apRatioByRank:[0,0,0,0,0],
  bonusADRatioByRank:[1.35,1.35,1.35,1.35,1.35],
  bonusHPRatio:0.135,
  note:'E · Disdain: escudo 55/75/95/115/135 + 135% DdA adicional + 13,5% vida bônus. Duração 4s. Dash, stun e custo progressivo não simulados.',
 },
 {
  // R · Fear Beyond Death — impacto inicial do projétil.
  // "100 / 225 / 350 (+ 50% bonus AD)" — confirmado por dodge.gg e fandom zh.
  // O tether, slow progressivo (0–75%), recast e execução < 25% HP são estado
  // separado (urgotTetherExpires / urgotTetherTarget em KitState futuro).
  champion:'Urgot',patch:'16.23.1',spell:'UrgotR',calculation:'InitialImpact',
  source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',
  damageType:'physical',baseByRank:[100,225,350],apRatioByRank:[0,0,0],
  bonusADRatioByRank:[0.5,0.5,0.5],
  note:'R · Fear Beyond Death: impacto inicial do projétil 100/225/350 + 50% DdA adicional. Tether de 4s, slow progressivo 0–75%, recast e execução < 25% HP são estado futuro pendente.',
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
  throw Error('Dados da fórmula oficial inválidos');
 const level=stats.level??1;
 if(!Number.isInteger(level)||level<1||level>18)throw Error('Nível fora do intervalo válido');
 if(adapter.baseByLevel&&adapter.baseByLevel.length!==18)throw Error('Tabela de nível inválida');
 const levelBase=adapter.baseByLevel?.[level-1]??base;
 const adRLv=adapter.adRatioByLevel?.[level-1]??adR;
 const tHPRLv=(adapter.targetMaxHPRatioByLevel?.[level-1]
   ??adapter.targetMaxHPRatio
   ??adapter.targetMaxHPRatioByRank?.[rank-1]
   ??0)
  +(adapter.targetMaxHPRatioPer100AP??0)*stats.ap/100;
 const bHPR=adapter.bonusHPRatio??0; // generic bonus-HP multiplier (e.g. Urgot E shield)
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
