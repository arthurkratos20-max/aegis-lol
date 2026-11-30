import type {Stats} from './contracts.ts';

/**
 * Small, patch-scoped adapters transcribed from Riot patch notes.
 * They represent one isolated impact, not the full champion kit/rotation.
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
export const officialDamageAdapters:OfficialDamageAdapter[]=[
 {
  champion:'Gragas',patch:'16.23.1',spell:'GragasQ',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',
  damageType:'magic',baseByRank:[80,120,160,200,240],apRatioByRank:[0.8,0.8,0.8,0.8,0.8],
  note:'Q · dano mínimo do Summoner\'s Rift no patch 26.23: 80/120/160/200/240 + 80% AP. Não modela fermentação, slow, área ou redução contra tropas.'
 },
 {
  champion:'Gragas',patch:'16.23.1',spell:'GragasQ',calculation:'MaxFermentedDamage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',
  damageType:'magic',baseByRank:[120,180,240,300,360],apRatioByRank:[1.2,1.2,1.2,1.2,1.2],
  note:'Q · dano máximo após fermentação completa (150% do mínimo) no Summoner\'s Rift. Variante manual; não modela temporização, slow, área ou redução contra tropas.'
 },
 {
  champion:'Gragas',patch:'16.23.1',spell:'GragasQ',calculation:'HalfFermentedDamage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',
  damageType:'magic',baseByRank:[100,150,200,250,300],apRatioByRank:[1,1,1,1,1],
  note:'Q · barril após 1 segundo de fermentação (125% do dano mínimo).'
 },
 {
  champion:'Gragas',patch:'16.23.1',spell:'GragasW',calculation:'EmpoweredAttack',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',
  damageType:'magic',baseByRank:[20,50,80,110,140],apRatioByRank:[0.7,0.7,0.7,0.7,0.7],targetMaxHPRatio:0.07,
  note:'W · dano mágico adicional do próximo ataque após canalizar: base + 7% HP máx alvo + 70% AP.'
 },
 {
  champion:'Gragas',patch:'16.23.1',spell:'GragasE',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',
  damageType:'magic',baseByRank:[80,125,170,215,260],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],
  note:'E · impacto mágico isolado.'
 },
 {
  champion:'Gragas',patch:'16.23.1',spell:'GragasR',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Gragas',sourceType:'wiki',
  damageType:'magic',baseByRank:[200,300,400],apRatioByRank:[0.8,0.8,0.8],
  note:'R · impacto mágico isolado.'
 },
 {
  champion:'Bard',patch:'16.23.1',spell:'BardQ',calculation:'Damage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',sourceType:'riot',
  damageType:'magic',baseByRank:[80,125,170,215,260],apRatioByRank:[1,1,1,1,1],
  note:'Q · um impacto confirmado. Fórmula oficial do patch 26.23.'
 },
 {
  champion:'MasterYi',patch:'16.23.1',spell:'MasterYiQ',calculation:'Damage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',sourceType:'riot',
  damageType:'physical',baseByRank:[20,40,60,80,100],apRatioByRank:[0,0,0,0,0],adRatioByRank:[0.6,0.6,0.6,0.6,0.6],
  note:'Q · dano padrão isolado em um alvo.'
 },
 {
  champion:'MasterYi',patch:'16.23.1',spell:'MasterYiQ',calculation:'MaxSingleTargetDamage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',
  damageType:'physical',baseByRank:[35,70,105,140,175],apRatioByRank:[0,0,0,0,0],adRatioByRank:[1.05,1.05,1.05,1.05,1.05],
  note:'Q · máximo contra um único alvo.'
 },
 {
  champion:'Ezreal',patch:'16.23.1',spell:'EzrealW',calculation:'Damage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',sourceType:'riot',
  damageType:'magic',baseByRank:[80,135,190,245,300],apRatioByRank:[1,1,1,1,1],bonusADRatioByRank:[1.15,1.15,1.15,1.15,1.15],
  note:'W · somente detonação da marca em campeão.'
 },
 {
  champion:'Ezreal',patch:'16.23.1',spell:'EzrealR',calculation:'Damage',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-23-notes/',
  damageType:'magic',baseByRank:[350,600,850],apRatioByRank:[1.2,1.2,1.2],bonusADRatioByRank:[1.1,1.1,1.1],
  note:'R · dano contra campeão após a redução por alvos não campeões.'
 },
 {
  champion:'Graves',patch:'16.23.1',spell:'GravesQ',calculation:'InitialHit',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',
  damageType:'physical',baseByRank:[50,75,100,125,150],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.65,0.65,0.65,0.65,0.65],
  note:'Q · impacto inicial 50/75/100/125/150 + 65% DdA adicional.'
 },
 {
  champion:'Graves',patch:'16.23.1',spell:'GravesQ',calculation:'Detonation',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',
  damageType:'physical',baseByRank:[80,125,170,215,260],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.55,0.7,0.85,1,1.15],
  note:'Q · detonação 80/125/170/215/260 + 55/70/85/100/115% DdA adicional.'
 },
 {
  champion:'Graves',patch:'16.23.1',spell:'GravesW',calculation:'Impact',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',
  damageType:'magic',baseByRank:[60,110,160,210,260],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],
  note:'W · dano mágico do impacto inicial.'
 },
 {
  champion:'Graves',patch:'16.23.1',spell:'GravesR',calculation:'DirectHit',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',
  damageType:'physical',baseByRank:[275,425,575],apRatioByRank:[0,0,0],bonusADRatioByRank:[1.5,1.5,1.5],
  note:'R · impacto direto 275/425/575 + 150% DdA adicional.'
 },
 {
  champion:'Graves',patch:'16.23.1',spell:'GravesR',calculation:'ConeExplosion',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',
  damageType:'physical',baseByRank:[200,320,440],apRatioByRank:[0,0,0],bonusADRatioByRank:[1.2,1.2,1.2],
  note:'R · explosão em cone 200/320/440 + 120% DdA adicional.'
 },
 {
  champion:'Gwen',patch:'16.23.1',spell:'GwenQ',calculation:'MinimumSnips',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',
  damageType:'magic',baseByRank:[70,99,128,157,186],apRatioByRank:[0.4,0.4,0.4,0.4,0.4],
  note:'Q · dano mínimo externo (sem stacks Snippy).'
 },
 {
  champion:'Gwen',patch:'16.23.1',spell:'GwenQ',calculation:'MaximumSnipsCenter',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',
  damageType:'magic',baseByRank:[110,155,200,245,290],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],
  note:'Q · seis cortes no centro: metade do dano agregado convertida em dano verdadeiro.'
 },
 {
  champion:'Gwen',patch:'16.23.1',spell:'GwenQ',calculation:'MaximumSnips',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',
  damageType:'magic',baseByRank:[110,155,200,245,290],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],
  note:'Q · dano máximo externo com quatro stacks Snippy (6 cortes).'
 },
 {
  champion:'Gwen',patch:'16.23.1',spell:'GwenR',calculation:'FirstNeedle',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',
  damageType:'magic',baseByRank:[35,65,95],apRatioByRank:[0.1,0.1,0.1],targetMaxHPRatio:0.01,targetMaxHPRatioPer100AP:0.006,
  note:'R · um único agulhão do primeiro lançamento.'
 },
 {
  champion:'Hecarim',patch:'16.23.1',spell:'HecarimQ',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',
  damageType:'physical',baseByRank:[60,90,120,150,180],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.9,0.9,0.9,0.9,0.9],
  note:'Q · um impacto físico de Rampage: 60/90/120/150/180 + 90% DdA adicional (patch 26.23).'
 },
 {
  champion:'Hecarim',patch:'16.23.1',spell:'HecarimW',calculation:'SingleTick',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',
  damageType:'magic',baseByRank:[20,30,40,50,60],apRatioByRank:[0.2,0.2,0.2,0.2,0.2],
  note:'W · um de quatro ticks temporais do dano total.'
 },
 {
  champion:'Hecarim',patch:'16.23.1',spell:'HecarimW',calculation:'TotalDamage',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',
  damageType:'magic',baseByRank:[80,120,160,200,240],apRatioByRank:[0.8,0.8,0.8,0.8,0.8],
  note:'W · soma dos quatro ticks em um alvo durante 4s.'
 },
 {
  champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerR',calculation:'RocketSwarm',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',
  damageType:'magic',baseByRank:[503,697.5,892],apRatioByRank:[1.83,1.83,1.83],
  note:'R+W · quatro ondas de cinco foguetes contra um único campeão: 503/697,5/892 + 183% AP.'
 },
 {
  champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerQ',calculation:'TurretShot',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',
  damageType:'magic',baseByRank:[7,11,15,19,23],apRatioByRank:[0.35,0.35,0.35,0.35,0.35],
  note:'Q · um disparo básico de uma torreta H-28G.'
 },
 {
  champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerQ',calculation:'TurretBeam',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',
  damageType:'magic',baseByRank:[40,60,80,100,120],apRatioByRank:[0.55,0.55,0.55,0.55,0.55],
  note:'Q · raio carregado de uma torreta H-28G: 40/60/80/100/120 + 55% AP.'
 },
 {
  champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerR',calculation:'ApexTurretShot',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',
  damageType:'magic',baseByRank:[80,100,120],apRatioByRank:[0.35,0.35,0.35],
  note:'R+Q · um ataque básico da torreta H-28Q Apex: 80/100/120 + 35% AP.'
 },
 {
  champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerR',calculation:'ApexTurretBeam',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',
  damageType:'magic',baseByRank:[100,140,180],apRatioByRank:[0.7,0.7,0.7],
  note:'R+Q · um raio carregado da torreta H-28Q Apex: 100/140/180 + 70% AP.'
 },
 {
  champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerW',calculation:'FullSalvo',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',
  damageType:'magic',baseByRank:[90,135,180,225,270],apRatioByRank:[1.03,1.03,1.03,1.03,1.03],
  note:'W · salva completa de cinco foguetes contra um único campeão.'
 },
 {
  champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerW',calculation:'FirstRocket',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',
  damageType:'magic',baseByRank:[50,75,100,125,150],apRatioByRank:[0.55,0.55,0.55,0.55,0.55],
  note:'W · primeiro foguete da salva: 50/75/100/125/150 + 55% AP.'
 },
 {
  champion:'Gwen',patch:'16.23.1',spell:'GwenW',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',
  damageType:'magic',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],
  note:'W · Hallowed Mist: ação sem dano que concede 4s de resistências bônus.'
 },
 {
  champion:'Graves',patch:'16.23.1',spell:'GravesE',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Graves',sourceType:'wiki',
  damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],
  note:'E · Quickdraw: ação sem dano que concede um stack de True Grit por 4s.'
 },
 {
  champion:'Gwen',patch:'16.23.1',spell:'GwenE',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',
  damageType:'magic',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],
  note:'E · Skip n Slash: ação sem dano que ativa 4s de velocidade de ataque e ataques fortalecidos.'
 },
 {
  champion:'Gwen',patch:'16.23.1',spell:'GwenE',calculation:'EmpoweredAttack',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',
  damageType:'magic',baseByRank:[15,15,15,15,15],apRatioByRank:[0.2,0.2,0.2,0.2,0.2],
  note:'E · dano mágico adicional de 15 + 20% AP em ataques fortalecidos.'
 },
 {
  champion:'Gwen',patch:'16.23.1',spell:'GwenR',calculation:'SecondCast',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',
  damageType:'magic',baseByRank:[105,195,285],apRatioByRank:[0.3,0.3,0.3],targetMaxHPRatioByRank:[0.03,0.03,0.03],targetMaxHPRatioPer100AP:0.018,
  note:'R · segundo lançamento: três agulhas, dano agregado 105/195/285 + 30% AP + 3% HP máx alvo.'
 },
 {
  champion:'Gwen',patch:'16.23.1',spell:'GwenR',calculation:'ThirdCast',source:'https://wiki.leagueoflegends.com/en-us/Gwen',sourceType:'wiki',
  damageType:'magic',baseByRank:[175,325,475],apRatioByRank:[0.5,0.5,0.5],targetMaxHPRatioByRank:[0.05,0.05,0.05],targetMaxHPRatioPer100AP:0.03,
  note:'R · terceiro lançamento: cinco agulhas, dano agregado 175/325/475 + 50% AP + 5% HP máx alvo.'
 },
 {
  champion:'Hecarim',patch:'16.23.1',spell:'HecarimE',calculation:'MinimumDamage',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',
  damageType:'physical',baseByRank:[30,45,60,75,90],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.5,0.5,0.5,0.5,0.5],
  note:'E · dano mínimo 30/45/60/75/90 + 50% DdA adicional.'
 },
 {
  champion:'Hecarim',patch:'16.23.1',spell:'HecarimE',calculation:'MaximumDamage',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',
  damageType:'physical',baseByRank:[60,90,120,150,180],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[1,1,1,1,1],
  note:'E · dano máximo após carga completa 60/90/120/150/180 + 100% DdA adicional.'
 },
 {
  champion:'Hecarim',patch:'16.23.1',spell:'HecarimR',calculation:'SpectralRiders',source:'https://wiki.leagueoflegends.com/en-us/Hecarim',sourceType:'wiki',
  damageType:'magic',baseByRank:[150,250,350],apRatioByRank:[1,1,1],
  note:'R · cavaleiros espectrais 150/250/350 + 100% AP.'
 },
 {
  champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerE',calculation:'Impact',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',
  damageType:'magic',baseByRank:[60,100,140,180,220],apRatioByRank:[0.6,0.6,0.6,0.6,0.6],
  note:'E · 60/100/140/180/220 + 60% AP.'
 },
 {
  champion:'Heimerdinger',patch:'16.23.1',spell:'HeimerdingerR',calculation:'UpgradedGrenade',source:'https://wiki.leagueoflegends.com/en-us/Heimerdinger',sourceType:'wiki',
  damageType:'magic',baseByRank:[100,200,300],apRatioByRank:[0.6,0.6,0.6],
  note:'R+E · uma explosão de 100/200/300 + 60% AP.'
 },
 {
  champion:'Illaoi',patch:'16.23.1',spell:'IllaoiE',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',
  damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],
  note:'E · Test of Spirit: ação sem dano que cria espírito por 7s e ecoa dano pré-mitigação.'
 },
 {
  champion:'Illaoi',patch:'16.23.1',spell:'IllaoiQ',calculation:'TentacleStrike',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',
  damageType:'physical',baseByRank:[9,9,9,9,9],baseByLevel:[9,20.24,31.47,42.71,53.95,65.18,76.42,87.65,98.89,110.13,121.36,132.6,143.84,155.07,166.31,177.55,188.78,200.12],
  apRatioByRank:[0.4,0.4,0.4,0.4,0.4],adRatioByRank:[1.1,1.1,1.1,1.1,1.1],damageAmpByRank:[0.1,0.15,0.2,0.25,0.3],
  note:'Q · um golpe de tentáculo: 9–200,12 por nível + 110% AD total + 40% AP, amplificado em 10–30% pelo rank de Q.'
 },
 {
  champion:'Illaoi',patch:'16.23.1',spell:'IllaoiW',calculation:'Activate',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',
  damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],
  note:'W · ativação de Harsh Lesson: prepara o próximo ataque básico fortalecido por até 6s.'
 },
 {
  champion:'Illaoi',patch:'16.23.1',spell:'IllaoiW',calculation:'BonusMaxHealthDamage',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',
  damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],targetMaxHPRatioByRank:[0.03,0.035,0.04,0.045,0.05],targetMaxHPADRatio:0.00035,minimumDamageByRank:[20,30,40,50,60],
  note:'W · bônus físico 3/3,5/4/4,5/5% HP máx + 3,5% por 100 AD, mínimo 20/30/40/50/60.'
 },
 {
  champion:'Illaoi',patch:'16.23.1',spell:'IllaoiR',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Illaoi',sourceType:'wiki',
  damageType:'physical',baseByRank:[150,250,350],apRatioByRank:[0,0,0],bonusADRatioByRank:[0.5,0.5,0.5],
  note:'R · impacto físico inicial: 150/250/350 + 50% DdA adicional.'
 },

 // ─── Urgot — patch 16.23.1 ───────────────────────────────────────────────
 // Fonte: wiki.leagueoflegends.com/en-us/Urgot e leagueoflegends.fandom.com/wiki/Urgot/LoL
 // Imagens do usuário capturadas em 27/11/2026 (patch 16.23.1, Summoner's Rift).
 {
  // Echoing Flames (passiva): disparo por perna em cone de 60° ao atacar.
  // AD escala de 40% (nível 1) a 100% (nível 18) em interpolação linear.
  // HP máx escala de 2% (nível 1) a 6% (nível 18) em interpolação linear.
  // Cooldown por perna: 30/20/10/5/2,5s baseado em nível (escala do campeão).
  // Fonte: wiki captura do usuário — "40% – 100% (based on level) AD (+2% – 6% (based on level) of target's maximum health)"
  champion:'Urgot',patch:'16.23.1',spell:'UrgotPassive',calculation:'EchoingFlamesDamage',source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',
  damageType:'physical',baseByRank:[0,0,0,0,0],apRatioByRank:[0,0,0,0,0],
  // Escala por nível: AD 40% → 100%; HP máx 2% → 6%; ambas lineares de nível 1 a 18.
  adRatioByLevel:[.40,.574,.748,.923,1.097,1.271,1.445,1.619,1.793,1.967,2.141,2.315,2.489,2.663,2.837,3.012,3.186,3.360].map(v=>v/3),
  targetMaxHPRatioByLevel:[.02,.0424,.0647,.0871,.1094,.1318,.1541,.1765,.1988,.2212,.2435,.2659,.2882,.3106,.3329,.3553,.3776,.04].map((_,i)=>(.02+(.06-.02)*i/17)),
  note:'Passiva Echoing Flames: AD 40–100% por nível + 2–6% HP máx por nível (interpolação linear). Cooldown por perna 30/20/10/5/2,5s por nível não modelado aqui; limite contra monstros 100–360 por nível pendente.'
 },
 {
  // Q — Corrosive Charge: 25/70/115/160/205 + 70% DdA adicional.
  // Fonte: wiki do usuário — "PHYSICAL DAMAGE: 25 / 70 / 115 / 160 / 205 (+ 70% AD)"
  champion:'Urgot',patch:'16.23.1',spell:'UrgotQ',calculation:'Damage',source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',
  damageType:'physical',baseByRank:[25,70,115,160,205],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[0.7,0.7,0.7,0.7,0.7],
  note:'Q · Corrosive Charge: 25/70/115/160/205 + 70% DdA adicional. Detonação automática 0,3s após pouso, slow 45–65% por 1,25s e área não simulados.'
 },
 {
  // W — Purge (disparo automático): "12 (+ 20 / 23.5 / 27 / 30.5 / 34% AD) MODIFIED PHYSICAL DAMAGE"
  // A fórmula é: base 12 + ratio de AD por rank × AD total.
  // Ratios: 20/23,5/27/30,5/34% do AD total (não DdA adicional).
  // Fonte: wiki do usuário — "12 (+ 20 / 23.5 / 27 / 30.5 / 34% AD)"
  champion:'Urgot',patch:'16.23.1',spell:'UrgotW',calculation:'PurgeShotDamage',source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',
  damageType:'physical',baseByRank:[12,12,12,12,12],apRatioByRank:[0,0,0,0,0],adRatioByRank:[0.20,0.235,0.27,0.305,0.34],
  note:'W · Purge: um disparo do modo automático. Dano físico modificado: 12 + 20/23,5/27/30,5/34% AD total. Mínimo 50 contra monstros e minions. Aplica on-hit/on-attack a 50%; não pode criticar. Recarga 12/9/6/3/0s. Cadência de 3,0 ataques/s e integração com on-hit ainda não simulados.'
 },
 {
  // E — Disdain: escudo de 55/75/95/115/135 + 135% DdA adicional + 13,5% de vida bônus.
  // Fonte: wiki do usuário — "SHIELD STRENGTH: 55 / 75 / 95 / 115 / 135 (+ 135% bonus AD) (+ 13.5% bonus health)"
  champion:'Urgot',patch:'16.23.1',spell:'UrgotE',calculation:'DisdainShield',source:'https://wiki.leagueoflegends.com/en-us/Urgot',sourceType:'wiki',
  damageType:'physical',baseByRank:[55,75,95,115,135],apRatioByRank:[0,0,0,0,0],bonusADRatioByRank:[1.35,1.35,1.35,1.35,1.35],
  note:'E · Disdain: escudo físico de 55/75/95/115/135 + 135% DdA adicional + 13,5% de vida bônus. Dash, lançamento ao ar por 1s e custo de mana progressivo não simulados. Calculado separadamente; bônus de vida requer overrides ou stats atuais.'
 },
];
export function officialAdapterFor(champion:string,spell:string,calculation:string,patch:string):OfficialDamageAdapter|undefined{
 const validation=validateOfficialDamageAdapters();if(validation.length)throw Error(`Official adapter registry invalid: ${validation.join('; ')}`);
 return officialDamageAdapters.find(a=>a.champion===champion&&a.spell===spell&&a.calculation===calculation&&a.patch===patch);
}
export function evaluateOfficialAdapter(adapter:OfficialDamageAdapter,rank:number,stats:Pick<Stats,'ap'> & {bonusAD?:number;ad?:number;bonusHP?:number;targetMaxHP?:number;level?:number}):number{
 if(!Number.isInteger(rank)||rank<1||rank>adapter.baseByRank.length)throw Error('Rank fora da tabela oficial');
 const base=adapter.baseByRank[rank-1],ratio=adapter.apRatioByRank[rank-1],bonusRatio=adapter.bonusADRatioByRank?.[rank-1]??0,adRatio=adapter.adRatioByRank?.[rank-1]??0,bonusAD=stats.bonusAD??0,ad=stats.ad??0,bonusHP=stats.bonusHP??0,targetMaxHP=stats.targetMaxHP??0;
 if(!Number.isFinite(base)||!Number.isFinite(ratio)||!Number.isFinite(bonusRatio)||!Number.isFinite(adRatio)||!Number.isFinite(stats.ap)||!Number.isFinite(bonusAD)||!Number.isFinite(ad)||!Number.isFinite(bonusHP)||!Number.isFinite(targetMaxHP)||targetMaxHP<0)throw Error('Dados da fórmula oficial inválidos');
 const level=stats.level??1;
 if(!Number.isInteger(level)||level<1||level>18)throw Error('Nível fora do intervalo válido');
 if(adapter.baseByLevel&&adapter.baseByLevel.length!==18)throw Error('Tabela de nível inválida');
 const levelBase=adapter.baseByLevel?.[level-1]??base;
 const adRatioForLevel=adapter.adRatioByLevel?.[level-1]??adRatio;
 const hpRatioForLevel=(adapter.targetMaxHPRatioByLevel?.[level-1]??adapter.targetMaxHPRatio??adapter.targetMaxHPRatioByRank?.[rank-1]??0)+(adapter.targetMaxHPRatioPer100AP??0)*stats.ap/100;
 // Urgot E: escudo inclui 13,5% de vida bônus — passado em bonusHP
 const bonusHPRatio=adapter.spell==='UrgotE'?.135:0;
 const result=levelBase+ratio*stats.ap+bonusRatio*bonusAD+adRatioForLevel*ad+hpRatioForLevel*targetMaxHP+(adapter.targetMaxHPBonusADRatio??0)*bonusAD*targetMaxHP+(adapter.targetMaxHPADRatio??0)*ad*targetMaxHP+bonusHPRatio*bonusHP;
 const minimum=adapter.minimumDamageByRank?.[rank-1]??0;
 return Math.max(minimum,result)*(1+(adapter.damageAmpByRank?.[rank-1]??0));
}

/** Registry gate: invalid or ambiguous official rows must never enter runtime. */
export function validateOfficialDamageAdapters(adapters:OfficialDamageAdapter[]=officialDamageAdapters):string[]{
 const errors:string[]=[];
 const seen=new Set<string>();
 for(const [index,row] of adapters.entries()){
  const prefix=`adapter[${index}]`;
  if(!row.champion?.trim()||!row.spell?.trim()||!row.calculation?.trim())errors.push(`${prefix}: champion/spell/calculation required`);
  if(!/^\d+\.\d+\.\d+$/.test(row.patch))errors.push(`${prefix}: invalid patch version`);
  if((row.sourceType??'riot')==='riot'&&!/^https:\/\/(www\.)?leagueoflegends\.com\//.test(row.source))errors.push(`${prefix}: source must be an official Riot League URL`);
  else if(row.sourceType==='wiki'&&!/^https:\/\/wiki\.leagueoflegends\.com\//.test(row.source))errors.push(`${prefix}: wiki source must be League of Legends Wiki`);
  else if(row.sourceType!==undefined&&!['riot','wiki'].includes(row.sourceType))errors.push(`${prefix}: invalid source type`);
  if(!['physical','magic','true'].includes(row.damageType))errors.push(`${prefix}: invalid damage type`);
  if(!Array.isArray(row.baseByRank)||![3,5].includes(row.baseByRank.length)||row.baseByRank.some(v=>!Number.isFinite(v)||v<0))errors.push(`${prefix}: baseByRank must contain three or five finite nonnegative ranks`);
  if(!Array.isArray(row.apRatioByRank)||row.apRatioByRank.length!==row.baseByRank?.length||row.apRatioByRank.some(v=>!Number.isFinite(v)||v<0))errors.push(`${prefix}: apRatioByRank must match baseByRank`);
  if(row.bonusADRatioByRank&&(!Array.isArray(row.bonusADRatioByRank)||row.bonusADRatioByRank.length!==row.baseByRank?.length||row.bonusADRatioByRank.some(v=>!Number.isFinite(v)||v<0)))errors.push(`${prefix}: bonusADRatioByRank must match the rank table`);
  if(row.adRatioByRank&&(!Array.isArray(row.adRatioByRank)||row.adRatioByRank.length!==row.baseByRank?.length||row.adRatioByRank.some(v=>!Number.isFinite(v)||v<0)))errors.push(`${prefix}: adRatioByRank must match the rank table`);
  if(row.targetMaxHPRatio!==undefined&&(!Number.isFinite(row.targetMaxHPRatio)||row.targetMaxHPRatio<0))errors.push(`${prefix}: targetMaxHPRatio must be finite and nonnegative`);
  if(row.targetMaxHPRatioByRank&&(!Array.isArray(row.targetMaxHPRatioByRank)||row.targetMaxHPRatioByRank.length!==row.baseByRank?.length||row.targetMaxHPRatioByRank.some(v=>!Number.isFinite(v)||v<0)))errors.push(`${prefix}: targetMaxHPRatioByRank must match the rank table`);
  if(row.targetMaxHPBonusADRatio!==undefined&&(!Number.isFinite(row.targetMaxHPBonusADRatio)||row.targetMaxHPBonusADRatio<0))errors.push(`${prefix}: targetMaxHPBonusADRatio must be finite and nonnegative`);
  if(row.targetMaxHPADRatio!==undefined&&(!Number.isFinite(row.targetMaxHPADRatio)||row.targetMaxHPADRatio<0))errors.push(`${prefix}: targetMaxHPADRatio must be finite and nonnegative`);
  if(row.targetMaxHPRatioPer100AP!==undefined&&(!Number.isFinite(row.targetMaxHPRatioPer100AP)||row.targetMaxHPRatioPer100AP<0))errors.push(`${prefix}: targetMaxHPRatioPer100AP must be finite and nonnegative`);
  if(row.minimumDamageByRank&&(!Array.isArray(row.minimumDamageByRank)||row.minimumDamageByRank.length!==row.baseByRank?.length||row.minimumDamageByRank.some(v=>!Number.isFinite(v)||v<0)))errors.push(`${prefix}: minimumDamageByRank must match the rank table`);
  if(row.damageAmpByRank&&(!Array.isArray(row.damageAmpByRank)||row.damageAmpByRank.length!==row.baseByRank?.length||row.damageAmpByRank.some(v=>!Number.isFinite(v)||v<0)))errors.push(`${prefix}: damageAmpByRank must match the rank table`);
  if(row.baseByLevel&&(!Array.isArray(row.baseByLevel)||row.baseByLevel.length!==18||row.baseByLevel.some(v=>!Number.isFinite(v)||v<0)))errors.push(`${prefix}: baseByLevel must contain 18 finite nonnegative levels`);
  if(!row.note?.trim())errors.push(`${prefix}: scope note required`);
  const key=`${row.patch}|${row.champion}|${row.spell}|${row.calculation}`;
  if(seen.has(key))errors.push(`${prefix}: duplicate patch/champion/spell/calculation`);
  seen.add(key);
 }
 return errors;
}
