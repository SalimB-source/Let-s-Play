import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { cardArtEntite } from '../src/games/rpgCardArt.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgPeutAttaquer, rpgBlesserCreature, rpgPeutActiverCapacite, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente, rpgActiverEffetReponse, rpgEvoluerCreatures, rpgEvoluerCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature, rpgMobaChoixActivation } from '../src/games/rpgMobaLocal.js';

const ID = 'rempart-des-sables-eternels';
const autre = s => s === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba) {
 const deck = Array(30).fill(ID);
 const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({joueurDeck:deck,sorcierDeck:deck,joueurCouleurs:['braise','sable'],sorcierCouleurs:['braise','sable'],modeMana:'essai',pvp:true,rng:()=>.99});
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
import { cardCopyLimit, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { mobaRetirer } from '../src/games/rpgMoba.js';

test('Rempart : coût 4, trois formes et illustration N3 originale intacte',()=>{
 const c=cardById(ID);
 assert.equal(c.cost,4);assert.equal(c.defenseur,true);assert.equal(c.arrivee,undefined);
 assert.equal(cardCopyLimit(c),2);assert.equal(RPG_DUEL_CARDS.filter(c=>c.id===ID).length,1);
 assert.deepEqual(c.evolution.niveaux.map(f=>[f.atk,f.def]),[[3,5],[4,5],[5,6]]);
 const images=[];
 for(const niveauEvolution of [1,2,3]) {
  const f=rpgCarteEvolution(c,{niveauEvolution});
  assert.equal(f.cost,4);assert.equal(f.defenseur,true);assert.equal(Boolean(f.activation),niveauEvolution===3);
  const art=niveauEvolution===3?ID:`${ID}-niveau-${niveauEvolution}`;
  assert.equal(f.art,art);assert.match(cardArtEntite({carteId:ID,niveauEvolution}),new RegExp(art+'\\.(?:jpg|webp)'));
  const image=readFileSync(`public/cards/${art}.jpg`);images.push(image.toString('base64'));
  if(niveauEvolution===3) assert.equal(createHash('sha256').update(image).digest('hex'),'240a17d6f4687a00e0bd09cc28de92bc4c07f8f9508ee44f1b78482e43c3ca39');
 }
 assert.equal(new Set(images).size,3);
});

for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 const titre=`${moba?'Conquête':'Duel'} ${side}`;
 test(`${titre} : coûte exactement quatre pièces d’or`,()=>{
  const d=partie(moba);d.tour=side;
  d[side].main=[ID];d[side].or=3;
  const jouer=()=>moba?rpgMobaJouerCreature(d,side,ID,'left',0):rpgJouerCreature(d,side,ID,null,{emplacement:0});
  assert.equal(jouer().ok,false);assert.equal(d[side].or,3);
  d[side].or=4;
  assert.equal(jouer().ok,true);assert.equal(d[side].or,0);
 });

 test(`${titre} : évolution propre, blessures et bonus conservés, Défenseur permanent`,()=>{
  const d=partie(moba),n=poser(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax],[1,3,5,5]);
  assert.equal(n.bouclier,0);assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  rpgBlesserCreature(d,side,n.id,1);
  n.atk+=2;n.pv+=2;n.def+=2;n.pvMax+=2;
  finir(d);assert.equal(n.niveauEvolution,1);finir(d);evoluer(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax],[2,6,6,7]);
  assert.equal(n.bouclier,1);assert.equal(rpgPeutAttaquer(n),false);
  cycle(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax],[3,7,7,8]);
  assert.equal(n.defenseur,true);assert.equal(rpgPeutAttaquer(n),false);
  const vue=rpgPvpVue(d,autre(side));
  assert.equal(vue.sorcier.creatures.find(e=>e.id===n.id).niveauEvolution,3);
  const saved=JSON.parse(JSON.stringify(d));cycle(saved,side);
  assert.equal(saved[side].creatures.find(e=>e.id===n.id).niveauEvolution,3);
  if(moba) assert.ok(rpgMobaPlacementCoherent(saved));
 });
 test(`${titre} : N2 se protège, N3 protège les alliés de toutes voies une seule fois`,()=>{
  const d=partie(moba),n=poser(d,side);
  const a=poser(d,side,'chien-du-guet',1),b=poser(d,side,'chien-du-guet',3);
  const ennemi=poser(d,autre(side),'chien-du-guet');
  for(const e of [n,a,b,ennemi]) assert.equal(e.bouclier,0,'aucun bouclier à la pose');
  cycle(d,side);
  assert.equal(n.bouclier,1);assert.equal(a.bouclier,0);assert.equal(b.bouclier,0);assert.equal(ennemi.bouclier,0);
  // Le bouclier personnel a été consommé avant la protection collective.
  n.bouclier=0;a.bouclier=1;
  cycle(d,side);
  for(const e of [n,a,b]) assert.equal(e.bouclier,1,'bouclier binaire, non cumulatif, toutes voies');
  assert.equal(ennemi.bouclier,0);
  for(const e of [n,a,b]) e.bouclier=0;
  const saved=JSON.parse(JSON.stringify(d));cycle(saved,side);
  for(const e of saved[side].creatures) assert.equal(e.bouclier,0,'le N3 ne se redéclenche pas après sauvegarde');
  if(moba) assert.ok(rpgMobaPlacementCoherent(saved));
 });
 test(`${titre} : nouvelle présence repart N1 sans protection collective`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);cycle(d,side);
  d[side].creatures=d[side].creatures.filter(e=>e.id!==n.id);
  if(moba) mobaRetirer(d.moba,side,n.id);
  const nouveau=poser(d,side);
  assert.deepEqual([nouveau.niveauEvolution,nouveau.atk,nouveau.pv,nouveau.pvMax,nouveau.bouclier],[1,3,5,5,0]);
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
}

function activer(d,side,n) {
 return d.moba?rpgMobaActiverCapacite(d,side,n.id,{cibleId:null}):rpgActiverCapacite(d,side,n.id,null,{attendreReponse:true});
}
function resoudre(d,side) {
 if(d.effetCreatureEnAttente) assert.ok((d.moba?rpgMobaPasserEffetCreature:rpgResoudreEffetCreatureEnAttente)(d,autre(side)).ok);
}
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 const titre=`${moba?'Conquête':'Duel'} ${side}`;
 if(!moba) test(`${titre} : Rupture seulement N3, zone locale, 1 DEF sans bouclier ni recharge`,()=>{
  const d=partie(moba),n=poser(d,side);
  assert.equal(activer(d,side,n).ok,false);
  cycle(d,side);assert.equal(activer(d,side,n).ok,false);
  const a=poser(d,autre(side),'chien-du-guet',0),b=poser(d,autre(side),'chien-du-guet',1),loin=poser(d,autre(side),'chien-du-guet',3);
  const allie=poser(d,side,'chien-du-guet',1);
  for(const e of [a,b,loin,allie]) e.pv=e.pvMax=e.def=10;
  cycle(d,side);assert.equal(n.niveauEvolution,3);assert.equal(n.bouclier,1);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),true);
  n.etourdissementToursRestants=1;
  assert.equal(activer(d,side,n).ok,false);n.etourdissementToursRestants=0;
  if(moba) assert.deepEqual(rpgMobaChoixActivation(d,side,n.id),[{cibleId:null}]);
  const hp=moba?d.moba.lanes.map(l=>({...l.hp})):[d.joueur.pv,d.sorcier.pv];
  const r=activer(d,side,n);assert.ok(r.ok,JSON.stringify(r));resoudre(d,side);
  assert.deepEqual([n.atk,n.def,n.pv,n.pvMax,n.bouclier],[5,1,1,1,0]);
  const bris=d.combatAnimations.filter(e=>e.type==='bouclier-detruit');
  assert.equal(bris.length,1);assert.equal(bris[0].entiteId,n.id);assert.equal(bris[0].cote,side);assert.equal(bris[0].emplacement,n.emplacement);
  const vue=rpgPvpVue(d,autre(side));
  assert.equal(vue.combatAnimations.find(e=>e.type==='bouclier-detruit').cote,'sorcier','le bris suit le camp du porteur dans la vue distante');
  assert.equal(n.defenseur,true);assert.equal(rpgPeutAttaquer(n),false);
  assert.equal(a.pv,7);assert.equal(b.pv,moba?10:7);assert.equal(loin.pv,10);assert.equal(allie.pv,10);
  assert.deepEqual(moba?d.moba.lanes.map(l=>({...l.hp})):[d.joueur.pv,d.sorcier.pv],hp);
  assert.equal(n.activationUtiliseeMatch,true);
  cycle(d,side);assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  assert.deepEqual([n.def,n.pv,n.pvMax,n.bouclier],[1,1,1,0]);
  assert.equal(d.combatAnimations.filter(e=>e.type==='bouclier-detruit').length,1);
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${titre} : Bouclier intercepte la vague et se consomme`,()=>{
  const d=partie(moba),n=poser(d,side);
  const a=poser(d,autre(side),'chien-du-guet',0);
  a.pv=a.def=a.pvMax=10;a.bouclier=1;
  cycle(d,side);cycle(d,side);
  assert.ok(activer(d,side,n).ok);resoudre(d,side);
  assert.equal(a.pv,10);assert.equal(a.bouclier,0);
  assert.equal(d.combatAnimations.filter(e=>e.type==='bouclier-detruit').length,1);
  assert.equal(n.pv,1);assert.equal(n.bouclier,0);
 });
 test(`${titre} : un contre annule la rupture, mais dépense l’activation`,()=>{
  const d=partie(moba),n=poser(d,side);
  poser(d,autre(side),'sentinelle-du-brasier',0);
  cycle(d,side);cycle(d,side);
  const avant=[n.pv,n.def,n.pvMax,n.bouclier];
  assert.ok(activer(d,side,n).ok);assert.ok(d.effetCreatureEnAttente);
  const reponse=d[autre(side)].creatures.find(e=>e.carteId==='sentinelle-du-brasier');
  const r=rpgActiverEffetReponse(d,autre(side),reponse.id);assert.ok(r.ok,JSON.stringify(r));
  assert.deepEqual([n.pv,n.def,n.pvMax,n.bouclier],avant);
  assert.equal(d.combatAnimations.some(e=>e.type==='bouclier-detruit'),false,'pas de rupture visuelle si l’effet est contré');
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
 });
}

import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { texteActivation, texteActivationCourte } from '../src/games/rpgActivationTexte.js';
test('Rupture : texte complet et court conservent le prix et la portée au N3 seulement',()=>{
 for(const niveauEvolution of [1,2,3]) {
  const c=rpgCarteEvolution(cardById(ID),{niveauEvolution});
  for(const lire of [texteActivation,texteActivationCourte]) {
   const texte=lire(c);
   if(niveauEvolution<3) assert.equal(texte,null);
   else {assert.match(texte,/1 DEF/);assert.match(texte,/perd son Bouclier/);assert.match(texte,/3 dégâts.*zone d’attaque/);}
  }
 }
});
for(const side of ['joueur','sorcier']) test(`Duel lignes ${side} : touche le front devant et en diagonale, pas le fond`,()=>{
 const d=partie(false);d.lignes=true;const n=poser(d,side,ID,1);
 const cibles=[0,1,2,3].map(i=>poser(d,autre(side),'chien-du-guet',i));
 const fond=poser(d,autre(side),'feriel',4);
 for(const e of [...cibles,fond]) e.pv=e.pvMax=e.def=10;
 cycle(d,side);cycle(d,side);const pvFond=fond.pv;assert.ok(activer(d,side,n).ok);resoudre(d,side);
 assert.deepEqual(cibles.map(e=>e.pv),[7,7,7,10]);assert.equal(fond.pv,pvFond);
});
for(const moba of [false,true]) test(`${moba?'Conquête':'Duel'} : IA ne gaspille pas Rupture hors de portée`,()=>{
 const d=partie(moba),n=poser(d,'sorcier');
 const cible=poser(d,'joueur','chien-du-guet',3);cible.pv=1;
 cycle(d,'sorcier');cycle(d,'sorcier');n.pv=2;
 const choisir=()=>moba?rpgMobaChoisirActivationIA(d,'sorcier'):choisirActivationIA(d,'sorcier',{rng:()=>.99});
 assert.equal(choisir(),null);
 cible.emplacement=0;
 if(moba) {mobaRetirer(d.moba,'joueur',cible.id);d.moba.lanes.find(l=>l.id==='left').slots.joueur[0]=cible.id;cible.mobaLane='left';}
 const coup=choisir();assert.ok(coup);assert.equal(coup.sourceId??coup.entiteId,n.id);
});
for(const moba of [false,true]) test(`${moba?'Conquête':'Duel'} : la Contre-attaque abat le rempart après sa vague`,()=>{
 const d=partie(moba),n=poser(d,'joueur');
 const cible=poser(d,'sorcier','chien-du-guet',0);cible.pv=cible.pvMax=cible.def=10;cible.contreAttaque=true;
 cycle(d,'joueur');cycle(d,'joueur');
 assert.ok(activer(d,'joueur',n).ok);resoudre(d,'joueur');
 assert.equal(cible.pv,7);assert.equal(d.joueur.creatures.some(e=>e.id===n.id),false);
 if(moba) assert.ok(rpgMobaPlacementCoherent(d));
});
