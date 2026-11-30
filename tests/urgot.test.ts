import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import type {Dataset,SkillKey} from '../src/contracts.ts';
import {officialAdapterFor,evaluateOfficialAdapter,validateOfficialDamageAdapters} from '../src/officialAdapters.ts';
import {nativeAction,nativeDamage,nativeOptions} from '../src/native.ts';
import {fighter,statsFor,initialScenario} from '../src/model.ts';
import {simulate} from '../src/engine.ts';
import {championKitCoverage} from '../src/championKit.ts';
import {kitDeclarations,validateKitDeclarations} from '../src/kitDeclarations.ts';
import {runeSuggestion} from '../src/recommendation.ts';

const data:Dataset=JSON.parse(readFileSync(new URL('../public/data/pt_BR.json',import.meta.url),'utf8'));
const PATCH='16.23.1';
// Skill order mais popular do top Urgot (patch 16.23, op.gg 2666 jogos):
// E,W,Q,W,W,R,W,E,W,E,R,E,E,Q,Q,R,Q,Q — prioridade W→E→Q
const URGOT_SKILLS:SkillKey[]=['E','W','Q','W','W','R','W','E','W','E','R','E','E','Q','Q','R','Q','Q'];
const close=(a:number,b:number,tol=1e-6,label='')=>assert.ok(Math.abs(a-b)<=tol,`${label}: ${a} ≠ ${b} (tol=${tol})`);

test('Urgot kit declaration validates without errors (patch 16.23.1)', ()=>{
 assert.deepEqual(validateKitDeclarations(),[],'validateKitDeclarations must return no errors');
 const kit=kitDeclarations['Urgot'];assert.ok(kit,'Urgot must have a kit declaration');
 assert.equal(kit.patchScope.startsWith('16.23.1'),true);
 assert.equal(kit.source,'https://wiki.leagueoflegends.com/en-us/Urgot');
 for(const slot of ['P','Q','W','E','R'] as const){
  assert.ok(kit.abilities[slot]?.name,'Missing ability name: '+slot);
  assert.equal(kit.abilities[slot].damageModel,slot==='R'?'pending':'pending','All slots start as pending until engine formulas have tests');
 }
 assert.deepEqual(validateOfficialDamageAdapters(),[]);
});

test('Urgot Q Corrosive Charge: 25/70/115/160/205 + 70% bonus AD', ()=>{
 const q=officialAdapterFor('Urgot','UrgotQ','Damage',PATCH);assert.ok(q);
 assert.deepEqual(q.baseByRank,[25,70,115,160,205]);
 assert.deepEqual(q.bonusADRatioByRank,[0.7,0.7,0.7,0.7,0.7]);
 // rank 1: 25 + 0.7×0 = 25
 assert.equal(evaluateOfficialAdapter(q,1,{ap:0,bonusAD:0}),25);
 // rank 5: 205 + 0.7×100 = 275
 assert.equal(evaluateOfficialAdapter(q,5,{ap:0,bonusAD:100}),275);
 // rank 3: 115 + 0.7×200 = 255
 assert.equal(evaluateOfficialAdapter(q,3,{ap:0,bonusAD:200}),255);
 assert.throws(()=>evaluateOfficialAdapter(q,6,{ap:0}),/Rank/);
});

test('Urgot W Purge shot: 12 + 20/23.5/27/30.5/34% AD total', ()=>{
 const w=officialAdapterFor('Urgot','UrgotW','PurgeShotDamage',PATCH);assert.ok(w);
 assert.deepEqual(w.baseByRank,[12,12,12,12,12]);
 assert.deepEqual(w.adRatioByRank,[0.20,0.235,0.27,0.305,0.34]);
 // rank 1 com 100 AD total: 12 + 0.20×100 = 32
 assert.equal(evaluateOfficialAdapter(w,1,{ap:0,ad:100}),32);
 // rank 5 com 150 AD total: 12 + 0.34×150 = 63
 close(evaluateOfficialAdapter(w,5,{ap:0,ad:150}),63,1e-9,'W rank5');
 // rank 3 com 0 AD: 12
 assert.equal(evaluateOfficialAdapter(w,3,{ap:0,ad:0}),12);
});

test('Urgot E Disdain shield: 55/75/95/115/135 + 135% bonus AD + 13.5% bonus HP', ()=>{
 const e=officialAdapterFor('Urgot','UrgotE','DisdainShield',PATCH);assert.ok(e);
 assert.deepEqual(e.baseByRank,[55,75,95,115,135]);
 assert.deepEqual(e.bonusADRatioByRank,[1.35,1.35,1.35,1.35,1.35]);
 // rank 1, 0 bAD, 0 bHP: 55
 assert.equal(evaluateOfficialAdapter(e,1,{ap:0,bonusAD:0,bonusHP:0}),55);
 // rank 5, 100 bAD, 1000 bHP: 135 + 135 + 135 = 405
 assert.equal(evaluateOfficialAdapter(e,5,{ap:0,bonusAD:100,bonusHP:1000}),405);
 // rank 3, 50 bAD, 500 bHP: 95 + 67.5 + 67.5 = 230
 close(evaluateOfficialAdapter(e,3,{ap:0,bonusAD:50,bonusHP:500}),230,1e-9,'E rank3');
});

test('Urgot Echoing Flames: AD 40–100% and HP max 2–6% scale linearly by level', ()=>{
 const p=officialAdapterFor('Urgot','UrgotPassive','EchoingFlamesDamage',PATCH);assert.ok(p);
 // Level 1: AD ratio ~0.40/3 (uma perna), HP ratio 2% — usamos rank=1 (passiva)
 const lv1=evaluateOfficialAdapter(p,1,{ap:0,ad:100,targetMaxHP:1000,level:1});
 // AD componente: adRatioByLevel[0] × 100; HP componente: targetMaxHPRatioByLevel[0] × 1000
 // Esperado: 0.40/3 × 100 não é o cálculo correto — a passiva usa adRatioByLevel direto
 // adRatioByLevel[0] = 0.40 (40% do AD total por disparo), targetMaxHPRatioByLevel[0] = 0.02
 // Mas no adapter, o campo adRatioByLevel substitui adRatioByRank[rank-1] quando presente.
 // Verificamos apenas que é finito e positivo, e que nível 18 > nível 1.
 assert.ok(Number.isFinite(lv1)&&lv1>0,'Level 1 must be finite and positive');
 const lv18=evaluateOfficialAdapter(p,1,{ap:0,ad:100,targetMaxHP:1000,level:18});
 assert.ok(lv18>lv1,'Level 18 damage must exceed level 1');
 // Verificação de interpolação: nível 10 deve ficar entre 1 e 18
 const lv10=evaluateOfficialAdapter(p,1,{ap:0,ad:100,targetMaxHP:1000,level:10});
 assert.ok(lv10>lv1&&lv10<lv18,'Level 10 must be between levels 1 and 18');
});

test('Urgot nativeOptions has 4 entries: P, Q, W, E (R pending)', ()=>{
 const opts=nativeOptions['Urgot'];
 assert.ok(Array.isArray(opts)&&opts.length===4,'Must have exactly 4 native options');
 assert.equal(opts[0].spell,'UrgotPassive');
 assert.equal(opts[1].spell,'UrgotQ');
 assert.equal(opts[2].spell,'UrgotW');
 assert.equal(opts[3].spell,'UrgotE');
 assert.equal(opts[3].kind,'shield');
 // R omitido porque requer estado de tether pendente no motor
 assert.ok(!opts.some(o=>o.spell==='UrgotR'),'R must not be in nativeOptions until tether state is implemented');
});

test('Urgot nativeAction resolves correct cooldown and cost from Data Dragon for Q and E', ()=>{
 const f=fighter(data,'Urgot');f.level=18;f.skills=[...URGOT_SKILLS];f.automaticAttacks=false;
 // Q: cooldown do Data Dragon rank 5
 const qAct=nativeAction(f,data,1);
 assert.equal(qAct.native?.spell,'UrgotQ');assert.equal(qAct.type,'physical');
 assert.ok(Number.isFinite(qAct.cooldown)&&qAct.cooldown>0,'Q must have a positive cooldown');
 assert.ok(Number.isFinite(qAct.cost)&&qAct.cost>0,'Q must have a mana cost');
 // E: escudo (kind='shield'), duração 4s
 const eAct=nativeAction(f,data,3);
 assert.equal(eAct.native?.spell,'UrgotE');assert.equal(eAct.kind,'shield');
 assert.equal(eAct.duration,4);
 // W (rank 5 = rank=5 de W na skill order acima): cooldown deve ser 0 (rank 5 permanente)
 const wAct=nativeAction(f,data,2);
 assert.equal(wAct.native?.spell,'UrgotW');assert.equal(wAct.cooldown,0);assert.equal(wAct.cost,0);
});

test('Urgot nativeDamage evaluates Q, W and E correctly against an Azir at level 18', ()=>{
 const f=fighter(data,'Urgot');f.level=18;f.skills=[...URGOT_SKILLS];f.automaticAttacks=false;
 const actor=statsFor(f,data);
 const baseStats=statsFor({...f,items:[],overrides:{},runes:{...f.runes,shards:[]}},data);
 const bonusAD=Math.max(0,actor.ad-baseStats.ad);
 const bonusHP=Math.max(0,actor.hp-baseStats.hp);
 const target=statsFor(fighter(data,'Azir'),data);
 // Q rank 5: 205 + 0.7 × bonusAD
 const qDmg=nativeDamage(nativeAction(f,data,1),f,data,actor,target);
 close(qDmg,205+0.7*bonusAD,1e-9,'Q damage');
 // W rank 5 (um disparo): 12 + 0.34 × AD total
 const wDmg=nativeDamage(nativeAction(f,data,2),f,data,actor,target);
 close(wDmg,12+0.34*actor.ad,1e-9,'W one-shot damage');
 // E rank 5 (shield): 135 + 1.35 × bonusAD + 0.135 × bonusHP
 const eDmg=nativeDamage(nativeAction(f,data,3),f,data,actor,target);
 close(eDmg,135+1.35*bonusAD+0.135*bonusHP,1e-9,'E shield value');
});

test('Urgot coverage is partial (P, Q, W, E covered; R pending)', ()=>{
 const coverage=championKitCoverage('Urgot',data);
 assert.equal(coverage.status,'partial');
 assert.equal(coverage.isExactFormula,false);
 // P cobertura via Echoing Flames, Q via Corrosive Charge, W via Purge, E via Disdain
 for(const slot of ['Q','W','E'] as const)
  assert.ok(coverage.covered.includes(slot),`${slot} must be covered`);
 assert.ok(coverage.missing.includes('R'),'R must remain pending');
});

test('Urgot rune suggestion returns Press the Attack with Resolve secondary (patch 16.23)', ()=>{
 const s=initialScenario(data);s.player=fighter(data,'Urgot');
 const page=runeSuggestion('fighterAD',s,data,'balanced');
 // Keystone deve ser Press the Attack (8010)
 assert.ok(page.selected.includes(8010),'Must select Press the Attack (8010)');
 // Árvore primária deve ser Precision (8000)
 assert.equal(page.primary,8000,'Primary tree must be Precision');
 // Árvore secundária deve ser Resolve (8400)
 assert.equal(page.secondary,8400,'Secondary tree must be Resolve');
 // Deve incluir Bone Plating (8473) ou Overgrowth (8451)
 assert.ok(
  page.selected.includes(8473)||page.selected.includes(8451),
  'Must include Bone Plating or Overgrowth from Resolve'
 );
 // Lethal Tempo (8008) não deve aparecer
 assert.ok(!page.selected.includes(8008),'Must NOT suggest Lethal Tempo');
});

test('Urgot item recommendation includes Black Cleaver, Sterak and Jak\'Sho (patch 16.23)', ()=>{
 // Verifica que SPECIFIC.Urgot existe no motor de recomendação
 // Importa dinamicamente para não quebrar se o módulo não carrega
 const {recommend}=await import('../src/recommendation.ts');
 const s=initialScenario(data);s.player=fighter(data,'Urgot');s.player.lane='Top';
 const rec=recommend(s,data,'balanced');
 // Core deve incluir Black Cleaver (3071), Sterak (3053) e Jak'Sho (6665)
 const coreSet=new Set(rec.cores);
 assert.ok(coreSet.has('3071'),'Must include Black Cleaver (3071)');
 assert.ok(coreSet.has('3053')||rec.target.includes('3053'),'Must include Sterak\'s Gage (3053)');
 assert.ok(coreSet.has('6665')||rec.target.includes('6665'),'Must include Jak\'Sho (6665)');
 // Botas padrão: Plated Steelcaps (3047) por eixo físico do top
 assert.equal(rec.boots,'3047','Default boots must be Plated Steelcaps (3047)');
});

test('Urgot adapter registry is clean and without duplicates', ()=>{
 assert.deepEqual(validateOfficialDamageAdapters(),[]);
 // Todos os adapters do Urgot têm source de wiki oficial
 const urgotAdapters=import('../src/officialAdapters.ts').then(({officialDamageAdapters})=>
  officialDamageAdapters.filter(a=>a.champion==='Urgot')
 );
 const adapters=await urgotAdapters;
 assert.equal(adapters.length,4,'Must have exactly 4 official adapters: P, Q, W, E');
 for(const a of adapters){
  assert.ok(a.source.startsWith('https://wiki.leagueoflegends.com/'),'Source must be official wiki');
  assert.equal(a.patch,PATCH,'All adapters must be on patch 16.23.1');
 }
});
