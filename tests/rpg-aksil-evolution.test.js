import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { estDefenseur } from '../src/games/rpgDefenseur.js';
import { cardArtEntite, cardArtSurTable } from '../src/games/rpgCardArt.js';
import { actualiserStatsApercu } from '../src/games/rpgApercuStatistiques.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgBlesserCreature, rpgJouerArme, rpgPeutAttaquer, rpgPeutActiverCapacite, rpgConsommerSoins, rpgReglerHasard, rpgEvoluerCreatures, rpgEvoluerCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { mobaRetirer, mobaVoie } from '../src/games/rpgMoba.js';
import { plafondSoinCreature } from '../src/games/rpgArmure.js';
const ID = 'aksil-le-rempart-des-ergs';
const carte = cardById(ID);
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

test('Aksil : Sable, mêlée, coût 3, trois formes humaines distinctes sans Bouclier ni activation',()=>{
 assert.equal(RPG_DUEL_CARDS.filter(c=>c.id===ID).length,1);
 assert.deepEqual([carte.element,carte.cost,carte.atk,carte.def,Boolean(carte.distance)],['sable',3,1,4,false]);
 assert.deepEqual(carte.evolution.niveaux.map(f=>[f.atk,f.def]),[[1,4],[2,5],[4,5]]);
 const images=[];
 for(const niveauEvolution of [1,2,3]){
  const e={carteId:ID,niveauEvolution};const c=rpgCarteEvolution(carte,e);
  assert.equal(estDefenseur(c),niveauEvolution<3);
  assert.equal(Boolean(c.contreAttaque),niveauEvolution>=2);
  assert.equal(Boolean(c.overkill),niveauEvolution===3);
  assert.equal(Boolean(c.bouclierInitial||c.activation),false);
  const art=cardArtEntite(e);assert.equal(cardArtSurTable(e).src,art);
  assert.match(art,/\?v=[a-z0-9-]+$/,'chaque chapitre invalide l’ancienne peinture en cache');
  images.push(readFileSync(`public/${art.split('?')[0].replace(/^.*?cards\//,'cards/')}`).toString('base64'));
 }
 assert.equal(new Set(images).size,3);
 assert.match(carte.text,/perd Défenseur.*une seule fois/);
});
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 test(`${moba?'Conquête':'Duel'} ${side} : évolution sur son seul tour, blessures puis soin unique, attaque au N3`,()=>{
  const d=partie(moba),n=poser(d,side);
  assert.equal(n.niveauEvolution,1);assert.ok(estDefenseur(n));assert.equal(rpgPeutAttaquer(n),false);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);assert.equal(Boolean(n.bouclier),false);
  rpgBlesserCreature(d,side,n.id,2);
  finir(d);assert.equal(n.niveauEvolution,1,'pas au début du tour adverse');
  finir(d);evoluer(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax,n.contreAttaque],[2,2,3,5,true]);
  assert.equal(estDefenseur(n),true);assert.equal(rpgPeutAttaquer(n),false);
  // Un bonus permanent ne doit pas être remplacé par les stats imprimées.
  n.atk+=1;n.def+=2;n.pv+=2;n.pvMax+=2;
  rpgConsommerSoins(d);cycle(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax,n.contreAttaque,n.overkill],[3,5,7,7,true,true]);
  assert.equal(estDefenseur(n),false);assert.equal(rpgPeutAttaquer(n),true);
  assert.deepEqual(rpgConsommerSoins(d).filter(e=>e.entityId===n.id),[{cote:side,entityId:n.id,montant:2}]);
  const v=actualiserStatsApercu({id:n.id,carteId:ID,niveauEvolution:1,defenseur:true},d);
  assert.equal(estDefenseur(v),false);assert.equal(v.contreAttaque,true);assert.equal(v.overkill,true);assert.equal(v.blessee,false);
  // Une sauvegarde ne rejoue ni le soin ni les gains au niveau maximum.
  const saved=JSON.parse(JSON.stringify(d)),a=saved[side].creatures.find(e=>e.id===n.id);
  rpgBlesserCreature(saved,side,a.id,2);cycle(saved,side);
  assert.deepEqual([a.niveauEvolution,a.atk,a.pv,a.pvMax],[3,5,5,7]);
  assert.equal(estDefenseur(a),false);assert.equal(rpgConsommerSoins(saved).length,0);
  if(moba) assert.ok(rpgMobaPlacementCoherent(saved));
 });
 test(`${moba?'Conquête':'Duel'} ${side} : nouvelle présence, niveau et capacités réinitialisés`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);cycle(d,side);
  rpgBlesserCreature(d,side,n.id,100);assert.ok(!d[side].creatures.includes(n));
  // Les dégâts sont injectés directement dans le moteur, hors adaptateur MOBA.
  if(moba) mobaRetirer(d.moba,side,n.id);
  const neuf=poser(d,side);
  assert.notEqual(neuf.id,n.id);assert.deepEqual([neuf.niveauEvolution,neuf.atk,neuf.pv],[1,1,4]);
  assert.equal(estDefenseur(neuf),true);assert.equal(Boolean(neuf.contreAttaque||neuf.overkill),false);
 });
 test(`${moba?'Conquête':'Duel'} ${side} : le soin N3 respecte la brûlure, sans soin différé`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);
  n.brulure=true;rpgBlesserCreature(d,side,n.id,1);cycle(d,side);
  assert.equal(n.niveauEvolution,3);assert.ok(n.pv<n.pvMax);assert.equal(rpgConsommerSoins(d).length,0);
  n.brulure=false;const avant=n.pv;cycle(d,side);assert.equal(n.pv,avant);
 });
}
test('Défenseur imprimé relu au bon niveau, et Défenseur externe conservé',()=>{
 assert.equal(estDefenseur({carteId:ID,niveauEvolution:1}),true);
 assert.equal(estDefenseur({carteId:ID,niveauEvolution:2}),true);
 assert.equal(estDefenseur({carteId:ID,niveauEvolution:3}),false);
 const d=partie(false),n=poser(d,'joueur');cycle(d,'joueur');n.defenseurAccorde=true;cycle(d,'joueur');
 assert.equal(n.defenseur,false);assert.equal(estDefenseur(n),true);assert.equal(rpgPeutAttaquer(n),false);
 n.defenseurAccorde=false;assert.equal(estDefenseur(n),false);
});
test('les armes remplacées ne suppriment pas Contre-attaque / Overkill acquis',()=>{
 const d=partie(false),n=poser(d,'joueur');cycle(d,'joueur');cycle(d,'joueur');
 for(const id of ['armure-de-cendres','la-lance-d-ares','takouba-des-pistes']){
  d.joueur.main=[id];d.joueur.or=100;
  const r=rpgJouerArme(d,'joueur',id,n.id);assert.ok(r.ok,JSON.stringify(r));
  assert.equal(n.contreAttaque,true);assert.equal(n.overkill,true);
 }
 assert.equal(n.niveauEvolution,3);assert.equal(estDefenseur(n),false);
});
test('le soin N3 ne restaure pas les points d’armure perdus',()=>{
 const d=partie(false),n=poser(d,'joueur');cycle(d,'joueur');
 d.joueur.main=['armure-de-cendres'];assert.ok(rpgJouerArme(d,'joueur','armure-de-cendres',n.id).ok);
 const max=n.arme.armure.max;rpgBlesserCreature(d,'joueur',n.id,max+2);
 assert.equal(n.arme.armure.restant,0);cycle(d,'joueur');
 assert.equal(n.pv,plafondSoinCreature(n));assert.equal(n.pv,n.pvMax-max);assert.equal(n.arme.armure.restant,0);
});

function attaquer(d,side,a,c){
 const annonce=d.moba?rpgMobaDeclarerAttaqueIndividuelle(d,side,a.id,c.id,'left'):rpgDeclarerAttaqueIndividuelleClassique(d,side,a.id,c.id);
 assert.ok(annonce.ok,JSON.stringify(annonce));
 const r=d.moba?rpgMobaResoudreAttaqueIndividuelle(d,side):rpgResoudreAttaqueIndividuelleClassique(d,side);
 assert.ok(r.ok,JSON.stringify(r));return r;
}
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 for(const niveau of [2,3]) test(`${moba?'Conquête':'Duel'} ${side} N${niveau} : Contre-attaque inflige réellement ses dégâts au tireur`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);if(niveau===3)cycle(d,side);
  const adv=autre(side),a=poser(d,adv,'guetteur-du-beffroi');
  Object.assign(a,{ready:true,malInvocation:false,pv:10,pvMax:10,def:10});
  rpgReglerHasard(d,()=>.99);attaquer(d,adv,a,n);
  assert.equal(a.pv,10-n.atk);assert.equal(n.pv,5-a.atk);
  if(moba)assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${moba?'Conquête':'Duel'} ${side} N3 : Overkill traverse une créature et frappe l’adversaire`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);cycle(d,side);
  const adv=autre(side),c=poser(d,adv,'viking-des-neiges');
  d.tour=side;d.phase='principale';rpgReglerHasard(d,()=>.99);
  const vie=moba?mobaVoie(d.moba,'left').hp[adv]:d[adv].pv;
  attaquer(d,side,n,c);
  assert.ok(!d[adv].creatures.some(e=>e.id===c.id));
  assert.equal(moba?mobaVoie(d.moba,'left').hp[adv]:d[adv].pv,vie-3);
  assert.equal(n.pv,3,'la riposte de mêlée est conservée');
  if(moba)assert.ok(rpgMobaPlacementCoherent(d));
 });
}
