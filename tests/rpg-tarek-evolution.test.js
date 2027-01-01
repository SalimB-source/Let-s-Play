import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { cardArtEntite } from '../src/games/rpgCardArt.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgPeutAttaquer, rpgBlesserCreature, rpgEvoluerCreatures, rpgEvoluerCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { mobaRetirer } from '../src/games/rpgMoba.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
const ID = 'tarek';
const autre = s => s === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba) {
 const deck = Array(30).fill(ID);
 const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({joueurDeck:deck,sorcierDeck:deck,joueurCouleurs:['sable'],sorcierCouleurs:['sable'],modeMana:'essai',pvp:true,rng:()=>.99});
 Object.assign(d,{premierTour:false,numeroTour:10,phase:'principale',manaEssaiDemarre:true,mulliganFait:{joueur:true,sorcier:true}});
 for(const s of ['joueur','sorcier']) Object.assign(d[s],{main:[],or:100,manaChoixEnAttente:false});
 return d;
}
function poser(d, side, id=ID, emplacement=0) {
 d.tour=side; d.phase='principale'; Object.assign(d[side],{main:[id],or:100,invocationNormaleJouee:false});
 if(d.moba) d.moba.creaturesJouees[side]=false;
 const lane=emplacement<2?'left':emplacement===2?'center':'right';
 const slot=emplacement<2?emplacement:emplacement===2?0:emplacement-3;
 const r=d.moba?rpgMobaJouerCreature(d,side,id,lane,slot):rpgJouerCreature(d,side,id,null,{emplacement});
 assert.ok(r.ok,`${id}: ${JSON.stringify(r)}`);return r.entite;
}
function finir(d) {
 if(!d.moba) return rpgFinDeTour(d);
 const s=d.tour;const r=rpgMobaTerminerTour(d,s); assert.ok(r.ok,JSON.stringify(r));
 const p=rpgMobaPasserFinDeTour(d,autre(s));assert.ok(p.ok,JSON.stringify(p));
}
function evoluer(d,side) {
 d.tour=side; d.phase='principale';
 if((d[side].or??0)<10) d[side].or=10;
 for(const e of [...d[side].creatures]) rpgEvoluerCreature(d,side,e.id);
}
function cycle(d,side) {
 d.tour=side;d.phase='principale'; for(const s of ['joueur','sorcier']) d[s].main=[];
 finir(d);finir(d);assert.equal(d.tour,side);
 evoluer(d,side);
}

test('Tarek : trois formes et trois illustrations distinctes, une seule carte de collection', () => {
 const c=cardById(ID);
 assert.equal(c.cost,3);assert.equal(c.arrivee,undefined);
 assert.equal(RPG_DUEL_CARDS.filter(c=>c.id===ID).length,1);
 assert.deepEqual(c.evolution.niveaux.map(f=>[f.atk,f.def]),[[2,3],[3,4],[4,5]]);
 const arts=[1,2,3].map(niveauEvolution=>cardArtEntite({carteId:ID,niveauEvolution}));
 assert.equal(new Set(arts).size,3);
 for(const f of c.evolution.niveaux) assert.ok(readFileSync(`public/cards/${f.art}.jpg`).length>1000);
 assert.equal(c.evolution.niveaux[2].art,'tarek');
});
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 const label=`${moba?'Conquête':'Duel'} ${side}`;
 test(`${label} : deux chiens seulement au passage N3, gauche/droite et gratuits`,()=>{
  const d=partie(moba),t=poser(d,side,ID,moba?2:1);
  assert.equal(t.niveauEvolution,1); assert.equal(d[side].creatures.length,1);
  t.pv-=1;
  cycle(d,side);assert.equal(t.niveauEvolution,2);assert.equal(d[side].creatures.length,1);
  assert.deepEqual([t.atk,t.pvMax,t.pv],[3,4,3]);
  const orAvant=d[side].or;
  cycle(d,side); assert.equal(t.niveauEvolution,3);
  assert.deepEqual([t.atk,t.pvMax,t.pv],[4,5,4]);
  const chiens=d[side].creatures.filter(e=>e.carteId==='chien-de-sable');
  assert.equal(chiens.length,2);
  assert.deepEqual(chiens.map(e=>e.emplacement),moba?[1,3]:[0,2]);
  for(const e of chiens) {
   assert.equal(e.jeton,true);assert.equal(e.malInvocation,true);assert.equal(rpgPeutAttaquer(e),true);
   assert.equal(cardById(e.carteId).cost,1);
   assert.deepEqual([e.atk,e.pvMax],moba?[1,1]:[2,2]);
  }
  assert.ok(d[side].or>=orAvant,'aucun coût des chiens');
  const portails=(d.combatAnimations ?? []).filter(a=>a.variante==='portail-jeton');assert.equal(portails.length,2);
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
  const vue=rpgPvpVue(d,autre(side));assert.equal(vue.sorcier.creatures.find(e=>e.id===t.id).niveauEvolution,3);
  cycle(d,side);assert.equal(d[side].creatures.filter(e=>e.jeton).length,2);
 });
 for(const bloquees of [[0],[2],[0,2]]) test(`${label} : cases bloquées ${bloquees}`,()=>{
  const d=partie(moba),origine=moba?2:1;
  const t=poser(d,side,ID,origine),occupants=[];
  const positions=bloquees.map(i=>moba?i===0?1:3:i);
  for(const i of positions) occupants.push(poser(d,side,'chien-du-guet',i));
  cycle(d,side);cycle(d,side);
  const chiens=d[side].creatures.filter(e=>e.jeton);
  assert.equal(chiens.length,Math.min(2,(moba?5:4)-1-positions.length));
  for(const e of occupants) assert.ok(d[side].creatures.includes(e));
  assert.deepEqual(occupants.map(e=>e.emplacement),positions);
  cycle(d,side);assert.equal(d[side].creatures.filter(e=>e.jeton).length,chiens.length,'pas de nouvelle tentative N3');
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 for(const origine of (moba?[0]:[0,3])) test(`${label} : bord ${origine}, aucun débordement`,()=>{
  const d=partie(moba);poser(d,side,ID,origine);cycle(d,side);cycle(d,side);
  const chiens=d[side].creatures.filter(e=>e.jeton);
  assert.deepEqual(chiens.map(e=>e.emplacement),origine===0?[1,2]:[origine-1,0]);
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
}
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 test(`${moba?'Conquête':'Duel'} ${side} : champ plein, aucune invocation ni portail`,()=>{
  const d=partie(moba),t=poser(d,side,ID,1);
  for(const index of [0,2,3]) poser(d,side,'chien-du-guet',index);
  if(moba) {
   // La dernière case MOBA est réservée par une présence valide ; sa pose
   // manuelle évite la limite historique de pose classique à quatre cases.
   const e=structuredClone(d[side].creatures[0]);
   Object.assign(e,{id:`plein-${side}`,carteId:'chien-du-guet',emplacement:4,mobaLane:'right',niveauEvolution:undefined});
   d[side].creatures.push(e);d.moba.lanes.find(v=>v.id==='right').slots[side][1]=e.id;
  }
  const ids=d[side].creatures.map(e=>e.id);
  cycle(d,side);cycle(d,side);assert.equal(t.niveauEvolution,3);
  assert.deepEqual(d[side].creatures.map(e=>e.id),ids);
  assert.equal((d.combatAnimations ?? []).filter(a=>a.variante==='portail-jeton').length,0);
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
}
test('Conquête : aucune invocation dans une voie fermée, repli vers les places légales',()=>{
 const d=partie(true);poser(d,'joueur',ID,2);
 const voie=d.moba.lanes.find(v=>v.id==='left');voie.active=false;voie.conqueredBy='sorcier';
 cycle(d,'joueur');cycle(d,'joueur');
 assert.deepEqual(d.joueur.creatures.filter(e=>e.jeton).map(e=>e.emplacement),[3,4]);
 assert.ok(rpgMobaPlacementCoherent(d));
});
test('Duel à lignes : pas de chien au fond et pas de bouclage de rangée',()=>{
 const d=partie(false);d.lignes=true;
 const t=poser(d,'joueur',ID,3);cycle(d,'joueur');cycle(d,'joueur');
 assert.equal(t.niveauEvolution,3);
 assert.deepEqual(d.joueur.creatures.filter(e=>e.jeton).map(e=>e.emplacement),[2,0]);
});
test('Deux Tarek évoluent simultanément : pas de chevauchement ni boucle',()=>{
 const d=partie(false);poser(d,'joueur',ID,1);poser(d,'joueur',ID,2);
 cycle(d,'joueur');cycle(d,'joueur');
 assert.equal(d.joueur.creatures.filter(e=>e.jeton).length,2);
 assert.equal(new Set(d.joueur.creatures.map(e=>e.emplacement)).size,4);
});
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 test(`${moba?'Conquête':'Duel'} ${side} : sauvegarde N3 sans réinvocation, nouvelle présence N1`,()=>{
  const d=partie(moba),t=poser(d,side,ID,1);cycle(d,side);cycle(d,side);
  const saved=JSON.parse(JSON.stringify(d));cycle(saved,side);
  assert.equal(saved[side].creatures.filter(e=>e.jeton).length,2);
  rpgBlesserCreature(d,side,t.id,100);
  assert.ok(!d[side].creatures.includes(t));
  if(moba) mobaRetirer(d.moba,side,t.id); // Dégâts injectés hors adaptateur MOBA.
  const n=poser(d,side,ID,1);
  assert.equal(n.niveauEvolution,1);assert.deepEqual([n.atk,n.pvMax],[2,3]);
  assert.equal(d[side].creatures.filter(e=>e.jeton).length,2,'pas d’invocation à la nouvelle arrivée');
 });
}
