import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { cardArt, cardArtEntite, cardArtSurTable } from '../src/games/rpgCardArt.js';
import { actualiserStatsApercu } from '../src/games/rpgApercuStatistiques.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgPeutAttaquer, rpgBlesserCreature, rpgPeutActiverCapacite, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente, rpgEvoluerCreatures, rpgEvoluerCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';
import { mobaRetirer } from '../src/games/rpgMoba.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';

const ID = 'salem';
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

test('Salem : coût 2, trois formes, trois peintures et capacités conservées',()=>{
 const c=cardById(ID);
 assert.equal(c.cost,2);assert.equal(RPG_DUEL_CARDS.filter(c=>c.id===ID).length,1);
 assert.deepEqual(c.evolution.niveaux.map(f=>[f.atk,f.def]),[[1,2],[2,3],[3,4]]);
 assert.match(cardArt(c),/salem-niveau-1\.(?:jpg|webp)(?:\?v=[a-z0-9-]+)?$/);
 const images=[],urls=[];
 for(const niveauEvolution of [1,2,3]) {
  const e={carteId:ID,niveauEvolution},fiche=rpgCarteEvolution(c,e);
  assert.equal(fiche.cost,2);assert.equal(fiche.rapidite,true);assert.equal(Boolean(fiche.coupRapide),false);
  if (niveauEvolution < 3) assert.equal(fiche.activation,null);
  else {
   assert.equal(fiche.activation,c.activation);assert.equal(fiche.activation.niveauMinimum,3);
   assert.deepEqual(fiche.activation.effet,{type:'degats',cible:'creature',amount:3,adversaireSeulement:true,etourdissement:true});
  }
  assert.equal(cardArtSurTable(e).src,cardArtEntite(e));urls.push(cardArtEntite(e));
  images.push(readFileSync(`public/cards/${fiche.art}.jpg`).toString('base64'));
 }
 assert.equal(new Set(images).size,3);assert.equal(new Set(urls).size,3);
 assert.match(urls[2],/\/salem\.(?:jpg|webp)\?v=[a-z0-9-]+$/);
});
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 const titre=`${moba?'Conquête':'Duel'} ${side}`;
 test(`${titre} : progression au tour propre, blessures et bonus conservés`,()=>{
  const d=partie(moba),n=poser(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax],[1,1,2,2]);
  assert.equal(rpgPeutAttaquer(n),true);assert.equal(Boolean(n.coupRapide),false);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),false,'aucun effet au N1, même avec Rapidité');
  rpgBlesserCreature(d,side,n.id,1);
  n.atk+=2;n.def+=2;n.pv+=2;n.pvMax+=2;
  finir(d);assert.equal(n.niveauEvolution,1);finir(d);evoluer(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax],[2,4,4,5]);
  cycle(d,side);assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax],[3,5,5,6]);
  assert.equal(n.rapidite,true);assert.equal(Boolean(n.coupRapide),false);
  const vue=rpgPvpVue(d,autre(side));assert.equal(vue.sorcier.creatures.find(e=>e.id===n.id).niveauEvolution,3);
  const apercu=actualiserStatsApercu({id:n.id,carteId:ID,niveauEvolution:1},d);
  assert.equal(apercu.niveauEvolution,3);assert.equal(apercu.atk,n.atk);
  const saved=JSON.parse(JSON.stringify(d));cycle(saved,side);
  const s=saved[side].creatures.find(e=>e.id===n.id);
  assert.deepEqual([s.niveauEvolution,s.atk,s.pv,s.pvMax],[3,5,5,6]);
  assert.equal(saved[side].creatures.length,1,'pas d’invocation copiée de Tarek');
  if(moba) assert.ok(rpgMobaPlacementCoherent(saved));
 });
 test(`${titre} : Le Sondeur se débloque au N3 seulement et ne se réarme pas`,()=>{
  const d=partie(moba),n=poser(d,side);
  const allie=poser(d,side,'chien-du-guet',3),ennemi=poser(d,autre(side),'chien-du-guet',0);
  Object.assign(ennemi,{pv:8,pvMax:8,def:8});
  n.malInvocation=false;
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),false,'aucun effet au N1');
  cycle(d,side);assert.equal(n.niveauEvolution,2);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),false,'aucun effet au N2');
  cycle(d,side);assert.equal(n.niveauEvolution,3);
  rpgBlesserCreature(d,side,n.id,1);rpgBlesserCreature(d,side,allie.id,1);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),true);
  const hp=moba?d.moba.lanes.map(l=>({...l.hp})):[d.joueur.pv,d.sorcier.pv];
  const r=moba?rpgMobaActiverCapacite(d,side,n.id,{cibleId:ennemi.id}):rpgActiverCapacite(d,side,n.id,ennemi.id,{attendreReponse:true});
  assert.ok(r.ok,JSON.stringify(r));
  if(d.effetCreatureEnAttente) {
   const r=(moba?rpgMobaPasserEffetCreature:rpgResoudreEffetCreatureEnAttente)(d,autre(side));
   assert.ok(r.ok,JSON.stringify(r));
  }
  assert.equal(ennemi.pv,5);assert.ok(ennemi.etourdissementToursRestants>0);assert.equal(allie.pv,1);assert.equal(n.pv,3);
  assert.deepEqual(moba?d.moba.lanes.map(l=>({...l.hp})):[d.joueur.pv,d.sorcier.pv],hp);
  assert.equal(n.activationUtiliseeMatch,true);
  cycle(d,side);assert.equal(n.niveauEvolution,3);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  assert.equal(n.activationUtiliseeMatch,true);assert.equal(ennemi.pv,5);
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${titre} : une nouvelle présence repart jeune au niveau 1`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);cycle(d,side);
  n.activationUtiliseeMatch=true;
  rpgBlesserCreature(d,side,n.id,100);assert.ok(!d[side].creatures.includes(n));
  if(moba)mobaRetirer(d.moba,side,n.id);
  const neuf=poser(d,side);
  assert.notEqual(neuf.id,n.id);assert.deepEqual([neuf.niveauEvolution,neuf.atk,neuf.pv],[1,1,2]);
  assert.equal(Boolean(neuf.activationUtiliseeMatch),false);
 });
}
