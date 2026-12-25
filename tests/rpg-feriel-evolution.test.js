import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { cardArtEntite } from '../src/games/rpgCardArt.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgPeutAttaquer, rpgBlesserCreature, rpgPeutActiverCapacite, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';

const ID = 'feriel';
const autre = s => s === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba) {
 const deck = Array(30).fill(ID);
 const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({joueurDeck:deck,sorcierDeck:deck,joueurCouleurs:['braise','sable'],sorcierCouleurs:['braise','sable'],modeMana:'essai',pvp:true,rng:()=>.99});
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
function cycle(d,side) {
 d.tour=side;d.phase='principale'; for(const s of ['joueur','sorcier']) d[s].main=[];
 finir(d);finir(d);assert.equal(d.tour,side);
}


import { possedeClairvoyance, peutViserEnCombat } from '../src/games/rpgClairvoyance.js';
import { rpgCiblesActivationLegales } from '../src/games/rpgDuel.js';
import { rpgMobaChoixActivation } from '../src/games/rpgMobaLocal.js';
test('Fériel : trois formes et peintures, Clairvoyance seulement à partir du N2',()=>{
 const c=cardById(ID);
 assert.equal(c.cost,3);
 assert.deepEqual(c.evolution.niveaux.map(f=>[f.atk,f.def]),[[3,2],[4,3],[5,4]]);
 const images=[];
 for(const niveauEvolution of [1,2,3]) {
  const e={carteId:ID,niveauEvolution}, f=rpgCarteEvolution(c,e);
  assert.equal(f.rapidite,true);assert.equal(f.coupRapide,true);
  assert.equal(Boolean(f.activation),niveauEvolution===3);
  assert.equal(possedeClairvoyance(e),niveauEvolution>=2);
  assert.equal(peutViserEnCombat(e,{infiltration:true}),niveauEvolution>=2);
  images.push(readFileSync(`public/cards/${f.art}.jpg`).toString('base64'));
  assert.match(cardArtEntite(e),new RegExp(f.art+'\\.jpg'));
 }
 assert.equal(new Set(images).size,3);
});
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 const titre=`${moba?'Conquête':'Duel'} ${side}`;
 test(`${titre} : évolution aux tours propres et blessures conservées`,()=>{
  const d=partie(moba),n=poser(d,side);
  assert.equal(rpgPeutAttaquer(n),true);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  rpgBlesserCreature(d,side,n.id,1);
  finir(d);assert.equal(n.niveauEvolution,1);finir(d);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax],[2,4,2,3]);
  assert.equal(n.clairvoyance,true);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  assert.deepEqual(rpgCiblesActivationLegales(d,side,n.id),[]);
  cycle(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax],[3,5,3,4]);
  assert.equal(n.rapidite,true);assert.equal(n.coupRapide,true);
  const saved=JSON.parse(JSON.stringify(d));cycle(saved,side);
  assert.equal(saved[side].creatures.find(e=>e.id===n.id).niveauEvolution,3);
  if(moba) assert.ok(rpgMobaPlacementCoherent(saved));
 });
 for(const split of [false,true]) test(`${titre} : Tempête ${split?'deux cibles':'une cible'} et charge unique`,()=>{
  const d=partie(moba),n=poser(d,side);
  const a=poser(d,autre(side),'chien-du-guet',0),b=poser(d,autre(side),'chien-du-guet',1);
  a.pv=a.pvMax=a.def=10;b.pv=b.pvMax=b.def=10;
  cycle(d,side);cycle(d,side);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),true);
  const activer=(cibleId,cibleSecondaireId)=>moba?rpgMobaActiverCapacite(d,side,n.id,{cibleId,cibleSecondaireId}):rpgActiverCapacite(d,side,n.id,cibleId,{cibleSecondaireId});
  assert.equal(activer(a.id,a.id).ok,false,'les deux cibles doivent être distinctes');
  b.infiltration=true;
  assert.equal(activer(a.id,b.id).ok,false,'Clairvoyance ne dévoile pas une cible aux effets');
  b.infiltration=false;
  assert.equal(Boolean(n.activationUtiliseeMatch),false);
  const opts={cibleSecondaireId:split?b.id:null};
  if(moba) assert.ok(rpgMobaChoixActivation(d,side,n.id).some(c=>c.cibleId===a.id && (!split || c.cibleSecondaireId===b.id)));
  const r=moba?rpgMobaActiverCapacite(d,side,n.id,{cibleId:a.id,...opts}):rpgActiverCapacite(d,side,n.id,a.id,{...opts,attendreReponse:true});
  assert.ok(r.ok,JSON.stringify(r));
  if(d.effetCreatureEnAttente) assert.ok((moba?rpgMobaPasserEffetCreature:rpgResoudreEffetCreatureEnAttente)(d,autre(side)).ok);
  assert.equal(a.pv,split?8:6);assert.equal(b.pv,split?8:10);
  assert.equal(n.activationUtiliseeMatch,true);
  assert.equal(rpgPeutAttaquer(n),false);
  cycle(d,side);assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
}

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : Fériel est À distance aux trois niveaux`, () => {
  const fiche = cardById(ID);
  assert.equal(fiche.distance, true);
  assert.match(fiche.text, /^À distance\./u);
  const d = partie(moba), e = poser(d, 'joueur');
  for (const niveau of [1, 2, 3]) {
    assert.equal(e.niveauEvolution ?? 1, niveau);
    assert.equal(e.distance, true, `niveau ${niveau}`);
    assert.equal(rpgCarteEvolution(fiche, e).distance, true, `fiche niveau ${niveau}`);
    if (niveau < 3) cycle(d, 'joueur');
  }
});
