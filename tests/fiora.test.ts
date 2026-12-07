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

const data:Dataset=JSON.parse(readFileSync(new URL('../public/data/pt_BR.json',import.meta.url),'utf8'));
const PATCH='16.23.1';
// Skill order mais popular do top Fiora (patch 16.23): Q max first, then E, then W.
// Sequencia: Q,E,Q,W,Q,R,Q,E,Q,E,R,E,E,W,W,R,W,W
const SKILLS:SkillKey[]=['Q','E','Q','W','Q','R','Q','E','Q','E','R','E','E','W','W','R','W','W'];
const close=(a:number,b:number,tol=1e-9,label='')=>assert.ok(Math.abs(a-b)<=tol,`${label}: ${a} != ${b} (tol=${tol})`);

// ─── Declaration ──────────────────────────────────────────────────────────────
test('Fiora kit declaration: all 5 slots partial, registry clean', ()=>{
 assert.deepEqual(validateKitDeclarations(),[]);
 const kit=kitDeclarations['Fiora'];
 assert.ok(kit,'Fiora declaration must exist');
 assert.equal(kit.patchScope.startsWith('16.23.1'),true);
 assert.equal(kit.source,'https://wiki.leagueoflegends.com/en-us/Fiora');
 for(const slot of ['P','Q','W','E','R'] as const)
  assert.equal(kit.abilities[slot].damageModel,'partial',`${slot} must be partial`);
 assert.deepEqual(validateOfficialDamageAdapters(),[]);
});

// ─── Adapters ─────────────────────────────────────────────────────────────────
test('Fiora adapter registry: 6 entries, all from official wiki', async ()=>{
 const {officialDamageAdapters}=await import('../src/officialAdapters.ts');
 const fiora=officialDamageAdapters.filter(a=>a.champion==='Fiora');
 assert.equal(fiora.length,6,'P-damage, P-heal, Q, W, E-crit, R');
 for(const a of fiora){
  assert.ok(a.source.startsWith('https://wiki.leagueoflegends.com/'),'Source must be official wiki');
  assert.equal(a.patch,PATCH);
 }
 assert.deepEqual(validateOfficialDamageAdapters(),[]);
});

test('Fiora P VitalDamage: 3% + 4%/100 bAD of target max HP (true damage)', ()=>{
 const p=officialAdapterFor('Fiora','FioraPassive','VitalDamage',PATCH);assert.ok(p);
 assert.equal(p.damageType,'true');
 assert.equal(p.targetMaxHPRatio,0.03);
 assert.equal(p.targetMaxHPBonusADRatio,0.0004);
 // 0 bAD, 10000 HP: 3% = 300
 close(evaluateOfficialAdapter(p,1,{ap:0,bonusAD:0,targetMaxHP:10000}),300,1e-9,'Vital 0 bAD');
 // 100 bAD, 10000 HP: 3% + 4% = 7% = 700
 close(evaluateOfficialAdapter(p,1,{ap:0,bonusAD:100,targetMaxHP:10000}),700,1e-9,'Vital 100 bAD');
 // 200 bAD, 5000 HP: (3% + 8%) * 5000 = 11% * 5000 = 550
 close(evaluateOfficialAdapter(p,1,{ap:0,bonusAD:200,targetMaxHP:5000}),550,1e-9,'Vital 200 bAD');
});

test('Fiora P VitalHeal: 35 (lv1) to 100 (lv18), linear by level', ()=>{
 const h=officialAdapterFor('Fiora','FioraPassive','VitalHeal',PATCH);assert.ok(h);
 // Level 1: 35
 close(evaluateOfficialAdapter(h,1,{ap:0,level:1}),35,1e-9,'VitalHeal lv1');
 // Level 18: 100
 close(evaluateOfficialAdapter(h,1,{ap:0,level:18}),100,1e-9,'VitalHeal lv18');
 // Level 10 (index 9): 35 + 65*9/17
 const lv10=35+65*9/17;
 close(evaluateOfficialAdapter(h,1,{ap:0,level:10}),lv10,1e-6,'VitalHeal lv10');
 // Level 18 > level 1
 assert.ok(evaluateOfficialAdapter(h,1,{ap:0,level:18})>evaluateOfficialAdapter(h,1,{ap:0,level:1}));
});

test('Fiora Q Lunge: 70/80/90/100/110 + 90/95/100/105/110% bAD', ()=>{
 const q=officialAdapterFor('Fiora','FioraQ','Damage',PATCH);assert.ok(q);
 assert.deepEqual(q.baseByRank,[70,80,90,100,110]);
 assert.deepEqual(q.bonusADRatioByRank,[0.90,0.95,1.00,1.05,1.10]);
 assert.equal(q.damageType,'physical');
 // rank 1, 0 bAD: 70
 assert.equal(evaluateOfficialAdapter(q,1,{ap:0,bonusAD:0}),70);
 // rank 5, 100 bAD: 110 + 110 = 220
 assert.equal(evaluateOfficialAdapter(q,5,{ap:0,bonusAD:100}),220);
 // rank 3, 50 bAD: 90 + 50 = 140
 assert.equal(evaluateOfficialAdapter(q,3,{ap:0,bonusAD:50}),140);
 assert.throws(()=>evaluateOfficialAdapter(q,6,{ap:0}),/Rank/);
});

test('Fiora W Riposte: 110/150/190/230/270 + 100% AP (magic)', ()=>{
 const w=officialAdapterFor('Fiora','FioraW','Damage',PATCH);assert.ok(w);
 assert.deepEqual(w.baseByRank,[110,150,190,230,270]);
 assert.deepEqual(w.apRatioByRank,[1,1,1,1,1]);
 assert.equal(w.damageType,'magic');
 assert.equal(evaluateOfficialAdapter(w,1,{ap:0}),110);
 assert.equal(evaluateOfficialAdapter(w,5,{ap:100}),370);
 assert.equal(evaluateOfficialAdapter(w,3,{ap:200}),390);
});

test('Fiora E Bladework 2nd hit: 160/170/180/190/200% total AD (guaranteed crit)', ()=>{
 const e=officialAdapterFor('Fiora','FioraE','SecondAttackCrit',PATCH);assert.ok(e);
 assert.deepEqual(e.adRatioByRank,[1.60,1.70,1.80,1.90,2.00]);
 assert.equal(e.damageType,'physical');
 // rank 1, AD 100: 160
 close(evaluateOfficialAdapter(e,1,{ap:0,ad:100}),160,1e-9,'E rank1 crit');
 // rank 5, AD 200: 400
 close(evaluateOfficialAdapter(e,5,{ap:0,ad:200}),400,1e-9,'E rank5 crit');
 // rank 3, AD 150: 270
 close(evaluateOfficialAdapter(e,3,{ap:0,ad:150}),270,1e-9,'E rank3 crit');
});

test('Fiora R Grand Challenge: 375/500/625 + 300% bAD total heal over 5s', ()=>{
 const r=officialAdapterFor('Fiora','FioraR','VictoryZoneHealTotal',PATCH);assert.ok(r);
 assert.deepEqual(r.baseByRank,[375,500,625]);
 assert.deepEqual(r.bonusADRatioByRank,[3.0,3.0,3.0]);
 assert.equal(r.damageType,'true');
 // rank 1, 0 bAD: 375
 assert.equal(evaluateOfficialAdapter(r,1,{ap:0,bonusAD:0}),375);
 // rank 3, 100 bAD: 625 + 300 = 925
 assert.equal(evaluateOfficialAdapter(r,3,{ap:0,bonusAD:100}),925);
 // rank 2, 50 bAD: 500 + 150 = 650
 assert.equal(evaluateOfficialAdapter(r,2,{ap:0,bonusAD:50}),650);
 assert.throws(()=>evaluateOfficialAdapter(r,4,{ap:0}),/Rank/);
});

// ─── nativeOptions ────────────────────────────────────────────────────────────
test('Fiora nativeOptions has 6 entries in correct slot order', ()=>{
 const opts=nativeOptions['Fiora'];
 assert.ok(Array.isArray(opts),'Fiora must have nativeOptions');
 assert.equal(opts.length,6,'P-damage P-heal Q W E-crit R');
 assert.equal(opts[0].spell,'FioraPassive');assert.equal(opts[0].calculation,'VitalDamage');
 assert.equal(opts[1].spell,'FioraPassive');assert.equal(opts[1].calculation,'VitalHeal');
 assert.equal(opts[2].spell,'FioraQ');
 assert.equal(opts[3].spell,'FioraW');
 assert.equal(opts[4].spell,'FioraE');assert.equal(opts[4].automatic,false);
 assert.equal(opts[5].spell,'FioraR');assert.equal(opts[5].automatic,false);
});

test('Fiora nativeAction: cooldown, cost, onHit and cooldownReduction correct', ()=>{
 const f=fighter(data,'Fiora');f.level=18;f.skills=[...SKILLS];f.automaticAttacks=false;
 // Q rank 5: CD from Data Dragon; cooldownReduction = 50% of that CD
 const q=nativeAction(f,data,2);
 assert.equal(q.native?.spell,'FioraQ');assert.equal(q.type,'physical');
 assert.ok(q.cooldown>0,'Q must have cooldown from Data Dragon');
 assert.ok(q.cost>0,'Q must have mana cost');
 assert.equal(q.onHit,true,'Q Lunge applies on-hit');
 assert.ok(Number.isFinite(q.cooldownReduction!)&&q.cooldownReduction!>0,'Q must have cooldownReduction');
 close(q.cooldownReduction!,q.cooldown*0.5,1e-9,'Q cooldownReduction = 50% of cooldown');
 // W rank 5
 const w=nativeAction(f,data,3);
 assert.equal(w.native?.spell,'FioraW');assert.equal(w.type,'magic');
 assert.ok(w.cooldown>0,'W must have cooldown');assert.ok(w.cost>0,'W cost');
 // P (Vital): cooldown 0, cost 0, rank=1 regardless of level
 const pDmg=nativeAction(f,data,0);
 assert.equal(pDmg.native?.spell,'FioraPassive');assert.equal(pDmg.cooldown,0);assert.equal(pDmg.cost,0);
});

// ─── nativeDamage ─────────────────────────────────────────────────────────────
test('Fiora nativeDamage evaluates all 6 slots at level 18 against Azir', ()=>{
 const f=fighter(data,'Fiora');f.level=18;f.skills=[...SKILLS];f.automaticAttacks=false;
 const actor=statsFor(f,data);
 const base=statsFor({...f,items:[],overrides:{},runes:{...f.runes,shards:[]}},data);
 const bonusAD=Math.max(0,actor.ad-base.ad);
 const target=statsFor(fighter(data,'Azir'),data);
 // P VitalDamage: 3% + 4%/100 bAD of target HP (true)
 const expectedVital=0.03*target.hp+0.0004*bonusAD*target.hp;
 close(nativeDamage(nativeAction(f,data,0),f,data,actor,target),expectedVital,1e-6,'P VitalDamage lv18');
 // P VitalHeal: 100 at level 18
 close(nativeDamage(nativeAction(f,data,1),f,data,actor,target),100,1e-6,'P VitalHeal lv18');
 // Q rank 5: 110 + 1.10*bAD
 close(nativeDamage(nativeAction(f,data,2),f,data,actor,target),110+1.10*bonusAD,1e-9,'Q rank5');
 // W rank 5: 270 + 1.0*AP (Fiora base AP is 0)
 close(nativeDamage(nativeAction(f,data,3),f,data,actor,target),270+1.0*actor.ap,1e-9,'W rank5');
 // E rank 5: 2.00 * total AD
 close(nativeDamage(nativeAction(f,data,4),f,data,actor,target),2.00*actor.ad,1e-9,'E rank5 crit');
 // R rank 3: 625 + 3.0*bAD
 close(nativeDamage(nativeAction(f,data,5),f,data,actor,target),625+3.0*bonusAD,1e-9,'R rank3 heal');
});

// ─── Simulation ───────────────────────────────────────────────────────────────
test('Fiora Q simulation: deals 110 + 110% bAD against 0-armor target at rank 5', ()=>{
 const s=initialScenario(data);
 s.player=fighter(data,'Fiora');s.player.level=18;s.player.skills=[...SKILLS];
 s.player.automaticAttacks=false;
 const actor=statsFor(s.player,data);
 const base=statsFor({...s.player,items:[],overrides:{},runes:{...s.player.runes,shards:[]}},data);
 const bonusAD=Math.max(0,actor.ad-base.ad);
 s.player.actions=[nativeAction(s.player,data,2)]; // Q
 s.enemy=fighter(data,'Azir');s.enemy.overrides={hp:5000,armor:0,mr:0};
 s.enemy.automaticAttacks=false;s.duration=10;
 close(simulate(s,data).player.damage,110+1.10*bonusAD,1e-6,'Q rank5 no armor');
});

test('Fiora W simulation: deals 270 + AP as magic damage at rank 5 against 0-MR target', ()=>{
 const s=initialScenario(data);
 s.player=fighter(data,'Fiora');s.player.level=18;s.player.skills=[...SKILLS];
 s.player.automaticAttacks=false;
 const actor=statsFor(s.player,data);
 s.player.actions=[nativeAction(s.player,data,3)]; // W
 s.enemy=fighter(data,'Azir');s.enemy.overrides={hp:5000,armor:0,mr:0};
 s.enemy.automaticAttacks=false;s.duration=10;
 close(simulate(s,data).player.damage,270+1.0*actor.ap,1e-6,'W rank5 no MR');
});

// ─── Coverage ─────────────────────────────────────────────────────────────────
test('Fiora coverage is partial for all slots', ()=>{
 const c=championKitCoverage('Fiora',data);
 assert.equal(c.status,'partial');
 assert.equal(c.isExactFormula,false);
 for(const slot of ['Q','W','E','R'] as const)
  assert.ok(c.covered.includes(slot)||c.missing.includes(slot),`${slot} must be tracked`);
});

// ─── Registry sanity ──────────────────────────────────────────────────────────
test('Fiora adapter and kit declaration registry remain clean after addition', ()=>{
 assert.deepEqual(validateOfficialDamageAdapters(),[]);
 assert.deepEqual(validateKitDeclarations(),[]);
 // Per-rank table sizes
 const q=officialAdapterFor('Fiora','FioraQ','Damage',PATCH)!;
 assert.equal(q.baseByRank.length,5);
 assert.equal(q.bonusADRatioByRank!.length,5);
 const r=officialAdapterFor('Fiora','FioraR','VictoryZoneHealTotal',PATCH)!;
 assert.equal(r.baseByRank.length,3,'R has 3 ranks');
 // Vital heal table is 18 entries
 const h=officialAdapterFor('Fiora','FioraPassive','VitalHeal',PATCH)!;
 assert.equal(h.baseByLevel!.length,18);
});
