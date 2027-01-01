import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { cardArt, cardArtEntite } from '../src/games/rpgCardArt.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgPeutAttaquer, rpgBlesserCreature, rpgPeutActiverCapacite, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente, rpgEvoluerCreatures, rpgEvoluerCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';

const ID = 'sentinelle-des-sables';
const autre = s => s === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba) {
 const deck = Array(30).fill(ID);
 const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({joueurDeck:deck,sorcierDeck:deck,joueurCouleurs:['sable','tenebres'],sorcierCouleurs:['sable','tenebres'],modeMana:'essai',pvp:true,rng:()=>.99});
 Object.assign(d,{premierTour:false,numeroTour:10,phase:'principale',manaEssaiDemarre:true,mulliganFait:{joueur:true,sorcier:true}});
 for(const s of ['joueur','sorcier']) Object.assign(d[s],{main:[],or:100,manaChoixEnAttente:false});
 return d;
}
function poser(d, side, id=ID, emplacement=0) {
 d.tour=side; d.phase='principale'; Object.assign(d[side],{main:[id],or:100,invocationNormaleJouee:false,invocationsNormalesLignes:[]});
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


import { createHash } from 'node:crypto';
import { rpgCiblesActivationLegales, rpgActiverEffetReponse } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { mobaRetirer } from '../src/games/rpgMoba.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';

test('Sentinelle : N1 actuel sans activation, coût et identité inchangés, trois peintures',()=>{
 const c=cardById(ID);
 assert.deepEqual([c.cost,c.atk,c.def,c.rarity,c.typeLine],[4,3,3,'inhabituelle','Créature — Humain et Vampire']);
 assert.deepEqual(c.colors,['sable','tenebres']);assert.deepEqual(c.colorCost,{sable:1,tenebres:1});
 assert.deepEqual(c.evolution.niveaux.map(f=>[f.atk,f.def]),[[3,3],[4,3],[5,4]]);
 const images=[];
 for(const niveauEvolution of [1,2,3]) {
  const e={carteId:ID,niveauEvolution},f=rpgCarteEvolution(c,e);
  assert.equal(Boolean(f.contreAttaque),niveauEvolution>=2);assert.equal(Boolean(f.activation),niveauEvolution===3);
  assert.equal(Boolean(texteActivation(f)),niveauEvolution===3);
  assert.equal(f.cost,4);
  const art=niveauEvolution===1?ID:`${ID}-niveau-${niveauEvolution}`;
  assert.equal(f.art,art);assert.ok(cardArtEntite(e) === cardArt(art));
  const image=readFileSync(`public/cards/${art}.jpg`);images.push(image.toString('base64'));
  if(niveauEvolution===1) assert.equal(createHash('sha256').update(image).digest('hex'),'cd8e179d912aaf6efbbc3224710574f9a7e431d5a5e4f2bb6b98a5dd0d98a2b6');
 }
 assert.equal(new Set(images).size,3);
});
function activer(d,side,n,cible) {
 return d.moba?rpgMobaActiverCapacite(d,side,n.id,{cibleId:cible.id}):rpgActiverCapacite(d,side,n.id,cible.id,{attendreReponse:true});
}
function resoudre(d,side) {
 if(d.effetCreatureEnAttente) assert.ok((d.moba?rpgMobaPasserEffetCreature:rpgResoudreEffetCreatureEnAttente)(d,autre(side)).ok);
}
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 const titre=`${moba?'Conquête':'Duel'} ${side}`;
 test(`${titre} : progression aux tours propres, blessures et bonus préservés`,()=>{
  const d=partie(moba),n=poser(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax],[1,3,3,3]);
  assert.equal(Boolean(n.contreAttaque),false);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  assert.equal(rpgCiblesActivationLegales(d,side,n.id),null);
  rpgBlesserCreature(d,side,n.id,1);n.atk+=2;n.def+=2;n.pv+=2;n.pvMax+=2;
  finir(d);assert.equal(n.niveauEvolution,1);finir(d);evoluer(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax],[2,6,4,5]);
  assert.equal(n.contreAttaque,true);assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  cycle(d,side);assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax],[3,7,5,6]);
  assert.equal(n.contreAttaque,true);
  const vue=rpgPvpVue(d,autre(side));assert.equal(vue.sorcier.creatures.find(e=>e.id===n.id).niveauEvolution,3);
  const saved=JSON.parse(JSON.stringify(d));cycle(saved,side);
  const e=saved[side].creatures.find(e=>e.id===n.id);assert.deepEqual([e.niveauEvolution,e.atk,e.pv,e.pvMax],[3,7,5,6]);
  if(moba) assert.ok(rpgMobaPlacementCoherent(saved));
 });
 test(`${titre} : Défi bloqué N1/N2, bonus +2/+2 et recharge du combat au N3`,()=>{
  const d=partie(moba),n=poser(d,side),ennemi=poser(d,autre(side),'chien-du-guet');
  ennemi.atk=1;ennemi.pv=ennemi.def=ennemi.pvMax=10;d.tour=side;
  assert.equal(activer(d,side,n,ennemi).ok,false);
  cycle(d,side);assert.equal(activer(d,side,n,ennemi).ok,false);
  cycle(d,side);assert.equal(rpgPeutActiverCapacite(d,side,n.id),true);
  const r=activer(d,side,n,ennemi);assert.ok(r.ok,JSON.stringify(r));resoudre(d,side);
  assert.deepEqual([n.atk,n.pv,n.pvMax],[7,5,6]);assert.equal(ennemi.pv,3);
  assert.equal(n.activationUtiliseeMatch,true);assert.equal(rpgPeutAttaquer(n),false);
  cycle(d,side);assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  assert.deepEqual([n.atk,n.pv,n.pvMax],[7,5,6]);
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${titre} : Défi contré ne donne pas de bonus`,()=>{
  const d=partie(moba),n=poser(d,side),ennemi=poser(d,autre(side),'sentinelle-du-brasier');
  cycle(d,side);cycle(d,side);
  assert.ok(activer(d,side,n,ennemi).ok);assert.ok(d.effetCreatureEnAttente);
  assert.ok(rpgActiverEffetReponse(d,autre(side),ennemi.id).ok);
  assert.deepEqual([n.atk,n.pv,n.pvMax],[5,4,4]);assert.equal(n.activationUtiliseeMatch,true);
 });
 test(`${titre} : nouvelle présence N1 sans Contre-attaque ni activation`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);cycle(d,side);
  rpgBlesserCreature(d,side,n.id,100);
  if(moba)mobaRetirer(d.moba,side,n.id);
  const neuf=poser(d,side);
  assert.deepEqual([neuf.niveauEvolution,neuf.atk,neuf.pv],[1,3,3]);assert.equal(Boolean(neuf.contreAttaque),false);
  assert.equal(rpgPeutActiverCapacite(d,side,neuf.id),false);
 });
}
