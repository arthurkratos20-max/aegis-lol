import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import type {Dataset,SkillKey} from '../src/contracts.ts';
import {officialAdapterFor,evaluateOfficialAdapter,validateOfficialDamageAdapters} from '../src/officialAdapters.ts';
import {nativeAction,nativeDamage,nativeOptions} from '../src/native.ts';
import {fighter,statsFor,initialScenario,attackAction} from '../src/model.ts';
import {simulate} from '../src/engine.ts';
import {championKitCoverage} from '../src/championKit.ts';
import {kitDeclarations,validateKitDeclarations} from '../src/kitDeclarations.ts';
import {kitState,kitImpact} from '../src/kitCombat.ts';
import {runeSuggestion} from '../src/recommendation.ts';

const data:Dataset=JSON.parse(readFileSync(new URL('../public/data/pt_BR.json',import.meta.url),'utf8'));
const PATCH='16.23.1';
// Skill order mais popular do top Urgot (patch 16.23, op.gg 2666 jogos):
// E,W,Q,W,W,R,W,E,W,E,R,E,E,Q,Q,R,Q,Q — prioridade W→E→Q
const SKILLS:SkillKey[]=['E','W','Q','W','W','R','W','E','W','E','R','E','E','Q','Q','R','Q','Q'];
const close=(a:number,b:number,tol=1e-9,label='')=>assert.ok(Math.abs(a-b)<=tol,`${label}: ${a} ≠ ${b} (tol=${tol})`);

// ─── Declaration ──────────────────────────────────────────────────────────────
test('Urgot kit declaration: all 5 slots partial, registry clean', ()=>{
 assert.deepEqual(validateKitDeclarations(),[]);
 const kit=kitDeclarations['Urgot'];
 assert.ok(kit);
 assert.equal(kit.patchScope.startsWith('16.23.1'),true);
 assert.equal(kit.source,'https://wiki.leagueoflegends.com/en-us/Urgot');
 for(const slot of ['P','Q','W','E','R'] as const)
  assert.equal(kit.abilities[slot].damageModel,'partial',`${slot} must be partial`);
 assert.deepEqual(validateOfficialDamageAdapters(),[]);
});

// ─── Adapters ─────────────────────────────────────────────────────────────────
test('Urgot adapter registry: 6 entries (P Q W E-shield E-damage R), all from wiki', async ()=>{
 const {officialDamageAdapters}=await import('../src/officialAdapters.ts');
 const urgot=officialDamageAdapters.filter(a=>a.champion==='Urgot');
 assert.equal(urgot.length,6,'P, Q, W, E-shield, E-damage, R');
 for(const a of urgot){
  assert.ok(a.source.startsWith('https://wiki.leagueoflegends.com/'),'Source must be official wiki');
  assert.equal(a.patch,PATCH);
 }
 assert.deepEqual(validateOfficialDamageAdapters(),[]);
});

test('Urgot Q Corrosive Charge: 25/70/115/160/205 + 70% bAD', ()=>{
 const q=officialAdapterFor('Urgot','UrgotQ','Damage',PATCH);assert.ok(q);
 assert.deepEqual(q.baseByRank,[25,70,115,160,205]);
 assert.equal(evaluateOfficialAdapter(q,1,{ap:0,bonusAD:0}),25);
 assert.equal(evaluateOfficialAdapter(q,5,{ap:0,bonusAD:100}),275);
 assert.equal(evaluateOfficialAdapter(q,3,{ap:0,bonusAD:200}),255);
 assert.throws(()=>evaluateOfficialAdapter(q,6,{ap:0}),/Rank/);
});

test('Urgot W Purge shot: 12 + 20/23.5/27/30.5/34% AD total', ()=>{
 const w=officialAdapterFor('Urgot','UrgotW','PurgeShotDamage',PATCH);assert.ok(w);
 assert.deepEqual(w.baseByRank,[12,12,12,12,12]);
 assert.deepEqual(w.adRatioByRank,[0.20,0.235,0.27,0.305,0.34]);
 close(evaluateOfficialAdapter(w,1,{ap:0,ad:100}),32,1e-9,'W rank1');
 close(evaluateOfficialAdapter(w,5,{ap:0,ad:150}),63,1e-9,'W rank5');
 assert.equal(evaluateOfficialAdapter(w,3,{ap:0,ad:0}),12);
});

test('Urgot E Disdain shield: 55/75/95/115/135 + 135% bAD + 13.5% bHP', ()=>{
 const e=officialAdapterFor('Urgot','UrgotE','DisdainShield',PATCH);assert.ok(e);
 assert.deepEqual(e.baseByRank,[55,75,95,115,135]);
 assert.equal(evaluateOfficialAdapter(e,1,{ap:0,bonusAD:0,bonusHP:0}),55);
 assert.equal(evaluateOfficialAdapter(e,5,{ap:0,bonusAD:100,bonusHP:1000}),405);
 close(evaluateOfficialAdapter(e,3,{ap:0,bonusAD:50,bonusHP:500}),230,1e-9,'E shield rank3');
});

test('Urgot E Disdain damage: 90/120/150/180/210 + 100% bAD', ()=>{
 const d=officialAdapterFor('Urgot','UrgotE','DisdainDamage',PATCH);assert.ok(d);
 assert.deepEqual(d.baseByRank,[90,120,150,180,210]);
 assert.equal(evaluateOfficialAdapter(d,1,{ap:0,bonusAD:0}),90);
 assert.equal(evaluateOfficialAdapter(d,5,{ap:0,bonusAD:100}),310);
 close(evaluateOfficialAdapter(d,3,{ap:0,bonusAD:50}),200,1e-9,'E damage rank3');
});

test('Urgot R Fear Beyond Death initial impact: 100/225/350 + 50% bAD', ()=>{
 const r=officialAdapterFor('Urgot','UrgotR','InitialImpact',PATCH);assert.ok(r);
 assert.deepEqual(r.baseByRank,[100,225,350]);
 assert.equal(evaluateOfficialAdapter(r,1,{ap:0,bonusAD:0}),100);
 assert.equal(evaluateOfficialAdapter(r,3,{ap:0,bonusAD:100}),400);
 assert.throws(()=>evaluateOfficialAdapter(r,4,{ap:0}),/Rank/);
});

test('Urgot Echoing Flames: AD 40–100% and HP 2–6% scale linearly by level', ()=>{
 const p=officialAdapterFor('Urgot','UrgotPassive','EchoingFlamesDamage',PATCH);assert.ok(p);
 // Level 1: 40%×100 + 2%×1000 = 60
 close(evaluateOfficialAdapter(p,1,{ap:0,ad:100,targetMaxHP:1000,level:1}),60,1e-9,'EF level 1');
 // Level 18: 100%×100 + 6%×1000 = 160
 close(evaluateOfficialAdapter(p,1,{ap:0,ad:100,targetMaxHP:1000,level:18}),160,1e-9,'EF level 18');
 // Level 10 (index 9): AD = 0.40+0.60×9/17; HP = 0.02+0.04×9/17
 const lv10=evaluateOfficialAdapter(p,1,{ap:0,ad:100,targetMaxHP:1000,level:10});
 const ad10=0.40+0.60*9/17,hp10=0.02+0.04*9/17;
 close(lv10,ad10*100+hp10*1000,1e-6,'EF level 10 formula');
});

// ─── nativeOptions ────────────────────────────────────────────────────────────
test('Urgot nativeOptions has 6 entries in correct slot order', ()=>{
 const opts=nativeOptions['Urgot'];
 assert.equal(opts.length,6,'P Q W E-shield E-damage R');
 assert.equal(opts[0].spell,'UrgotPassive');  // índice 0 = P
 assert.equal(opts[1].spell,'UrgotQ');         // índice 1 = Q
 assert.equal(opts[2].spell,'UrgotW');         // índice 2 = W
 assert.equal(opts[3].spell,'UrgotE');assert.equal(opts[3].kind,'shield'); // índice 3 = E escudo
 assert.equal(opts[4].spell,'UrgotE');assert.equal(opts[4].kind,undefined); // índice 4 = E dano
 assert.equal(opts[5].spell,'UrgotR');         // índice 5 = R impacto inicial
});

test('Urgot nativeAction: cooldown/cost correct for Q, W rank5, E shield, R', ()=>{
 const f=fighter(data,'Urgot');f.level=18;f.skills=[...SKILLS];f.automaticAttacks=false;
 const q=nativeAction(f,data,1);
 assert.equal(q.native?.spell,'UrgotQ');assert.equal(q.type,'physical');
 assert.ok(q.cooldown>0,'Q cooldown > 0');assert.ok(q.cost>0,'Q cost > 0');
 const w=nativeAction(f,data,2);
 assert.equal(w.native?.spell,'UrgotW');assert.equal(w.cooldown,0,'W rank5 toggle = CD 0');assert.equal(w.cost,0);
 const eShield=nativeAction(f,data,3);
 assert.equal(eShield.kind,'shield');assert.equal(eShield.duration,4);
 const r=nativeAction(f,data,5);
 assert.ok(r.cooldown>0,'R cooldown > 0');assert.equal(r.cost,100,'R costs 100 mana');
});

test('Urgot nativeDamage evaluates all 6 slots at level 18 against Azir', ()=>{
 const f=fighter(data,'Urgot');f.level=18;f.skills=[...SKILLS];f.automaticAttacks=false;
 const actor=statsFor(f,data);
 const base=statsFor({...f,items:[],overrides:{},runes:{...f.runes,shards:[]}},data);
 const bonusAD=Math.max(0,actor.ad-base.ad);
 const bonusHP=Math.max(0,actor.hp-base.hp);
 const target=statsFor(fighter(data,'Azir'),data);
 // P: AD 100% + HP 6% at level 18
 close(nativeDamage(nativeAction(f,data,0),f,data,actor,target),actor.ad+0.06*target.hp,1e-6,'P lv18');
 // Q rank5: 205 + 0.7×bAD
 close(nativeDamage(nativeAction(f,data,1),f,data,actor,target),205+0.7*bonusAD,1e-9,'Q rank5');
 // W rank5: 12 + 0.34×AD total
 close(nativeDamage(nativeAction(f,data,2),f,data,actor,target),12+0.34*actor.ad,1e-9,'W rank5');
 // E shield rank5: 135 + 1.35×bAD + 0.135×bHP
 close(nativeDamage(nativeAction(f,data,3),f,data,actor,target),135+1.35*bonusAD+0.135*bonusHP,1e-9,'E shield rank5');
 // E damage rank5: 210 + 1.0×bAD
 close(nativeDamage(nativeAction(f,data,4),f,data,actor,target),210+1.0*bonusAD,1e-9,'E damage rank5');
 // R rank3: 350 + 0.5×bAD
 close(nativeDamage(nativeAction(f,data,5),f,data,actor,target),350+0.5*bonusAD,1e-9,'R rank3');
});

// ─── KitState / kitImpact ─────────────────────────────────────────────────────
test('Urgot Echoing Flames: fires on first available leg, marks it on cooldown', ()=>{
 const f=fighter(data,'Urgot');f.level=1;f.skills=[...SKILLS];f.automaticAttacks=false;
 const actor=statsFor(f,data),base=statsFor({...f,items:[],overrides:{},runes:{...f.runes,shards:[]}},data);
 const target=statsFor(fighter(data,'Azir'),data);
 const st=kitState(f);
 assert.deepEqual(st.urgotLegCooldownExpiry,[0,0,0,0,0,0],'All legs ready at start');
 const hit={...attackAction(0),hit:1};
 const imp=kitImpact(hit,f,data,actor,base,target,target.hp,st);
 assert.ok(imp?.extra.some(x=>x.name.includes('Echoing Flames')),'EF fires on first hit');
 close(st.urgotLegCooldownExpiry[0],30,1e-9,'Leg 0 CD = 30s at level 1');
 // 5 more hits: each uses next available leg
 for(let i=1;i<6;i++)kitImpact({...attackAction(0),hit:1},f,data,actor,base,target,target.hp,st);
 assert.ok(st.urgotLegCooldownExpiry.every(x=>x>0),'All 6 legs on cooldown');
 // Hit with all legs on CD: no EF
 const noEF=kitImpact({...attackAction(0),hit:1},f,data,actor,base,target,target.hp,st);
 assert.ok(!noEF?.extra.some(x=>x.name.includes('Echoing Flames')),'No EF when all legs on CD');
 // Hit at t=31: leg 0 available again
 const afterCD=kitImpact({...attackAction(31),hit:1},f,data,actor,base,target,target.hp,st);
 assert.ok(afterCD?.extra.some(x=>x.name.includes('Echoing Flames')),'EF fires again after cooldown');
});

test('Urgot Echoing Flames: cooldown is 2.5s at level 15', ()=>{
 const f=fighter(data,'Urgot');f.level=15;f.skills=[...SKILLS];f.automaticAttacks=false;
 const actor=statsFor(f,data),base=statsFor({...f,items:[],overrides:{},runes:{...f.runes,shards:[]}},data);
 const target=statsFor(fighter(data,'Azir'),data);
 const st=kitState(f);
 kitImpact({...attackAction(0),hit:1},f,data,actor,base,target,target.hp,st);
 close(st.urgotLegCooldownExpiry[0],2.5,1e-9,'Leg CD = 2.5s at level 15');
});

test('Urgot E Disdain: kitImpact adds dash damage as extra alongside shield', ()=>{
 const f=fighter(data,'Urgot');f.level=18;f.skills=[...SKILLS];f.automaticAttacks=false;
 const actor=statsFor(f,data),base=statsFor({...f,items:[],overrides:{},runes:{...f.runes,shards:[]}},data);
 const target=statsFor(fighter(data,'Azir'),data);
 const st=kitState(f);
 const eShieldAction=nativeAction(f,data,3); // kind='shield'
 const imp=kitImpact(eShieldAction,f,data,actor,base,target,target.hp,st);
 assert.ok(imp,'kitImpact must return an impact for E shield');
 const dashDmg=imp.extra.find(x=>x.name.includes('Disdain'));
 assert.ok(dashDmg,'Dash damage must be in extra');
 assert.equal(dashDmg.type,'physical');
 const bonusAD=Math.max(0,actor.ad-base.ad);
 close(dashDmg.raw,210+bonusAD,1e-9,'Dash damage rank5 = 210 + 100% bAD');
 close(st.urgotDisdainShieldExpires,4,1e-9,'Shield expires at t+4s');
});

// ─── Simulation ───────────────────────────────────────────────────────────────
test('Urgot Q simulation: deals 205 + 70% bAD against 0-armor target', ()=>{
 const s=initialScenario(data);
 s.player=fighter(data,'Urgot');s.player.level=18;s.player.skills=[...SKILLS];
 s.player.automaticAttacks=false;
 const actor=statsFor(s.player,data);
 const base=statsFor({...s.player,items:[],overrides:{},runes:{...s.player.runes,shards:[]}},data);
 const bonusAD=Math.max(0,actor.ad-base.ad);
 s.player.actions=[nativeAction(s.player,data,1)];
 s.enemy=fighter(data,'Azir');s.enemy.overrides={hp:5000,armor:0,mr:0};
 s.enemy.automaticAttacks=false;s.duration=15;
 close(simulate(s,data).player.damage,205+0.7*bonusAD,1e-6,'Q rank5 no armor');
});

test('Urgot simulation: 2 basic attacks trigger 2 Echoing Flames procs (level 18)', ()=>{
 const s=initialScenario(data);
 s.player=fighter(data,'Urgot');s.player.level=18;s.player.skills=[...SKILLS];
 s.player.overrides={ad:100};s.player.automaticAttacks=false;
 s.player.actions=[attackAction(0),attackAction(1)];
 s.enemy=fighter(data,'Azir');s.enemy.overrides={hp:50000,armor:0,mr:0};
 s.enemy.automaticAttacks=false;s.duration=5;
 // EF at level 18: 100%×100 + 6%×50000 = 100+3000 = 3100 per leg
 const ef=1.0*100+0.06*50000;
 close(simulate(s,data).player.damage,2*(100+ef),1e-6,'2 attacks + 2 EF procs at lv18');
});

// ─── Coverage ─────────────────────────────────────────────────────────────────
test('Urgot coverage is partial for all slots', ()=>{
 const c=championKitCoverage('Urgot',data);
 assert.equal(c.status,'partial');
 assert.equal(c.isExactFormula,false);
});

// ─── Runes & Items ────────────────────────────────────────────────────────────
test('Urgot runes: Press the Attack (8010) + Precision + Resolve, no Lethal Tempo', ()=>{
 const s=initialScenario(data);s.player=fighter(data,'Urgot');
 const page=runeSuggestion('fighterAD',s,data,'balanced');
 assert.ok(page.selected.includes(8010),'PTA keystone');
 assert.equal(page.primary,8000,'Precision primary');
 assert.equal(page.secondary,8400,'Resolve secondary');
 assert.ok(page.selected.includes(8473)||page.selected.includes(8451),'Bone Plating or Overgrowth');
 assert.ok(!page.selected.includes(8008),'No Lethal Tempo');
});

test('Urgot items: Black Cleaver, Sterak\'s, Jak\'Sho and Steelcaps', async ()=>{
 const {recommend}=await import('../src/recommendation.ts');
 const s=initialScenario(data);s.player=fighter(data,'Urgot');s.player.lane='Top';
 const rec=recommend(s,data,'balanced');
 const all=new Set([...rec.cores,...(rec.boots?[rec.boots]:[])]);
 assert.ok(all.has('3071'),'Black Cleaver (3071)');
 assert.ok(all.has('3053'),'Sterak\'s Gage (3053)');
 assert.ok(all.has('6665')||rec.cores.includes('6665'),'Jak\'Sho (6665)');
 assert.equal(rec.boots,'3047','Plated Steelcaps (3047)');
});
