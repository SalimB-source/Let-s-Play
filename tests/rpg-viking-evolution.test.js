import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById, cardColors, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { rpgDansColonneSource } from '../src/games/rpgColonneSource.js';
import { cardArtEntite, cardArtSurTable } from '../src/games/rpgCardArt.js';
import { texteActivation, texteActivationCourte } from '../src/games/rpgActivationTexte.js';
import { actualiserStatsApercu } from '../src/games/rpgApercuStatistiques.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgBlesserCreature, rpgReglerHasard, rpgPeutActiverCapacite, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente, rpgActiverEffetReponse, rpgSacrifierCreature, rpgActionsEtat, rpgJouerArme, rpgResoudreEchangeIndividuelClassique, rpgEvoluerCreatures, rpgEvoluerCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent, rpgMobaChoixActivation, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
const ID = 'haldor-elu-des-tempetes';
const carte = cardById(ID);
const autre = s => s === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba) {
 const deck = Array(30).fill('viking-des-neiges');
 const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({joueurDeck:deck,sorcierDeck:deck,joueurCouleurs:['neige','tenebres'],sorcierCouleurs:['neige','tenebres'],modeMana:'essai',pvp:true,rng:()=>.99});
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
function activer(d,s,n) {
 return d.moba?rpgMobaActiverCapacite(d,s,n.id,rpgMobaChoixActivation(d,s,n.id)[0]):rpgActiverCapacite(d,s,n.id,null);
}
function resoudre(d,s) {
 if(d.effetCreatureEnAttente){const r=(d.moba?rpgMobaPasserEffetCreature:rpgResoudreEffetCreatureEnAttente)(d,autre(s));assert.ok(r.ok,JSON.stringify(r));}
}
test('Haldor : coût 3, 1/3, trois niveaux précis, six peintures différentes et texte complet',()=>{
 assert.equal(RPG_DUEL_CARDS.filter(c=>c.id===ID).length,1);
 assert.deepEqual([carte.cost,carte.atk,carte.def,carte.furie,Boolean(carte.distance)],[3,1,3,2,false]);
 assert.deepEqual(carte.evolution.niveaux.map(f=>[f.atk,f.def]),[[1,3],[2,4],[3,5]]);
 assert.deepEqual(cardColors(carte),['neige','tenebres']);
 assert.deepEqual(carte.colorCost,{neige:1,tenebres:1});
 const images=[];
 for(let niveau=1;niveau<=3;niveau++) {
  const c=rpgCarteEvolution(carte,{niveauEvolution:niveau});assert.equal(c.furie,2);
  assert.equal(Boolean(c.fauchage),niveau>=2);assert.equal(Boolean(c.envol),niveau===3);
  assert.equal(Boolean(c.activation),niveau===3);
  assert.equal(c.tribut ?? 0,niveau===3?2:0);
  for(const furieDeclenchee of [false,true]) {
   const e={carteId:ID,niveauEvolution:niveau,furieDeclenchee};const art=cardArtEntite(e);
   assert.equal(cardArtSurTable(e).src,art);
   assert.match(art, /\?v=[a-z0-9-]+$/, 'les six nouvelles peintures invalident l’ancien cache');
   images.push(readFileSync(`public/${art.split('?')[0].replace(/^.*?cards\//,'cards/')}`));
  }
 }
 assert.equal(new Set(images.map(b=>b.toString('base64'))).size,6);
 const n3=rpgCarteEvolution(carte,{niveauEvolution:3});
 for(const texte of [texteActivation(n3),texteActivationCourte(n3)]) assert.match(texte,/2 ou 3 dégâts.*chaque créature d’une rangée adverse au choix.*indépendant/s);
 assert.equal(texteActivation(rpgCarteEvolution(carte,{niveauEvolution:2})),null);
});

test('colonne Conquête : pas de modulo 4 ni de confusion avec la voie entière',()=>{
 assert.equal(rpgDansColonneSource({moba:{}},{emplacement:0},'joueur',{emplacement:4},'sorcier'),false);
 assert.equal(rpgDansColonneSource({moba:{}},{emplacement:3},'joueur',{emplacement:4},'sorcier'),false);
 assert.equal(rpgDansColonneSource({}, {emplacement:1},'joueur',{emplacement:5,campPose:'joueur'},'sorcier'),true);
 assert.equal(rpgDansColonneSource({},null,'joueur',{emplacement:0},'sorcier'),false);
});
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 test(`${moba?'Conquête':'Duel'} ${side} : Furie conservée, Fauchage puis Envol, activation seulement au niveau 3`,()=>{
  const d=partie(moba),n=poser(d,side);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);assert.equal(activer(d,side,n).ok,false);
  assert.equal(n.niveauEvolution,1);assert.equal(n.envol,false);assert.equal(n.fauchage,false);
  rpgBlesserCreature(d,side,n.id,1);
  assert.deepEqual([n.atk,n.pv,n.pvMax,n.furieDeclenchee],[3,2,3,true]);
  const v={id:n.id,carteId:ID,niveauEvolution:1};
  cycle(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax,n.fauchage,n.envol,n.furieDeclenchee],[2,4,3,4,true,false,true]);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);assert.equal(activer(d,side,n).ok,false);
  cycle(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax,n.fauchage,n.envol,n.furieDeclenchee],[3,5,4,5,true,true,true]);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),true);
  assert.equal(n.tribut,2);
  const visuel=actualiserStatsApercu(v,d);assert.equal(visuel.niveauEvolution,3);assert.equal(visuel.envol,true);assert.equal(visuel.furieDeclenchee,true);
  const saved=JSON.parse(JSON.stringify(d));cycle(saved,side);
  const reload=saved[side].creatures.find(e=>e.id===n.id);assert.deepEqual([reload.niveauEvolution,reload.atk,reload.pv,reload.tribut],[3,5,4,2]);
  if(moba) assert.ok(rpgMobaPlacementCoherent(saved));
 });
 for(const scenario of ['normal','source-retiree','contre']) test(`${moba?'Conquête':'Duel'} ${side} : rangée hostile et tirages indépendants, ${scenario}`,()=>{
  const d=partie(moba),adv=autre(side),n=poser(d,side);cycle(d,side);cycle(d,side);
  const ami=poser(d,side,'viking-des-neiges',1);
  if(!moba) ami.emplacement=4;
  const cible=poser(d,adv,'viking-des-neiges',0);
  const voisine=poser(d,adv,'viking-des-neiges',1);
  let fond;
  if(!moba) { fond=poser(d,adv,'viking-des-neiges',2); fond.emplacement=4; }
  const contre=poser(d,adv,'sentinelle-du-brasier',2);
  for(const e of [ami,cible,voisine,fond].filter(Boolean)) e.pv=e.pvMax=e.def=10;
  d.tour=side;d.phase='principale';
  const vies=[d[side].pv,d[adv].pv];
  let appels=0;const sequence=[.1,.99,.9,.99];rpgReglerHasard(d,()=>sequence[appels++]??.99);
  if(moba) assert.deepEqual(rpgMobaChoixActivation(d,side,n.id),[{cibleId:null,zone:{forme:'rangee-moba',camp:adv}}]);
  const r=activer(d,side,n);assert.ok(r.ok,JSON.stringify(r));
  assert.ok(d.effetCreatureEnAttente,'fenêtre de réponse');
  if(scenario==='contre') assert.ok(rpgActiverEffetReponse(d,adv,contre.id).ok);
  else {
   if(scenario==='source-retiree') assert.ok(rpgSacrifierCreature(d,side,n.id).ok);
   resoudre(d,side);
  }
  assert.equal(cible.pv,scenario==='contre'?10:8);
  assert.equal(voisine.pv,scenario==='contre'?10:7,'toute la rangée est touchée');
  if(fond) assert.equal(fond.pv,10,'l’autre rangée est épargnée');
  assert.equal(ami.pv,10);assert.deepEqual([d[side].pv,d[adv].pv],vies);
  if(scenario==='contre') assert.equal(appels,0,'un effet contré ne tire aucun montant');
  assert.equal(activer(d,side,n).ok,false,'en recharge après utilisation');
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${moba?'Conquête':'Duel'} ${side} : IA active dès qu’un ennemi occupe une rangée, quelle que soit la colonne`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);cycle(d,side);
  d.tour=side;
  assert.equal(moba?rpgMobaChoisirActivationIA(d,side):choisirActivationIA(d,side),null);
  poser(d,autre(side),'viking-des-neiges',1);d.tour=side;
  const choix=moba?rpgMobaChoisirActivationIA(d,side):choisirActivationIA(d,side);
  assert.equal(moba?choix?.sourceId:choix?.entiteId,n.id);
 });
}

test('Fauchage acquis au niveau 2 : frappe aussi les voisins adverses en combat',()=>{
 const d=partie(false),n=poser(d,'joueur');cycle(d,'joueur');
 d.lignes=true;
 const cible=poser(d,'sorcier','viking-des-neiges',0), voisin=poser(d,'sorcier','viking-des-neiges',1);
 for(const e of [cible,voisin]) Object.assign(e,{atk:0,pv:10,def:10,pvMax:10,malInvocation:false});
 d.tour='joueur';d.phase='blocage';d.fenetreReponse=true;
 n.malInvocation=false;n.interditePremierTour=false;n.tourPose=0;
 d.combatDeclare={cote:'joueur',attaquants:[n.id],cibleIndividuelle:{cibleId:cible.id,ciblee:false}};
 const r=rpgResoudreEchangeIndividuelClassique(d,'joueur',n.id,cible.id,false);
 assert.ok(r.ok,JSON.stringify(r));assert.equal(cible.pv,8);assert.equal(voisin.pv,9);
});
test('les gains de niveau survivent au remplacement d’armes et la Furie retombe après soin',()=>{
 const d=partie(false),n=poser(d,'joueur');cycle(d,'joueur');cycle(d,'joueur');
 for(const id of ['hache-du-faucheur','sandales-de-tislit','cape-de-soin']) {
  d.joueur.main=[id];d.joueur.or=100;
  const r=rpgJouerArme(d,'joueur',id,n.id);assert.ok(r.ok,`${id}: ${JSON.stringify(r)}`);
  assert.equal(n.envol,true);assert.equal(n.fauchage,true);
 }
 rpgBlesserCreature(d,'joueur',n.id,(n.arme?.armure?.restant??0)+1);assert.equal(n.furieDeclenchee,true);assert.equal(n.atk,5);
 n.pv=n.pvMax;rpgActionsEtat(d);assert.equal(n.furieDeclenchee,false);assert.equal(n.atk,3);
 assert.match(cardArtEntite(n),/niveau-3\.(?:jpg|webp)/);assert.doesNotMatch(cardArtEntite(n),/furie/);
});

for(const protection of ['couleur','bouclier','esquive','infiltration']) test(`tempête : respecte ${protection} et épargne les Structures`,()=>{
 const d=partie(false),n=poser(d,'joueur');cycle(d,'joueur');cycle(d,'joueur');
 const cible=poser(d,'sorcier','viking-des-neiges',0);
 cible.pv=cible.def=cible.pvMax=10;
 const structure=poser(d,'sorcier','mine-des-deniers-givres',1);structure.emplacement=4;
 const pvStructure=structure.pv;
 if(protection==='couleur') cible.protection={contre:'neige',toursRestants:Infinity};
 if(protection==='bouclier') cible.bouclier=1;
 if(protection==='infiltration') cible.infiltration=true;
 if(protection==='esquive') cible.esquiveChance=1;
 d.tour='joueur';rpgReglerHasard(d,()=>.99);
 assert.ok(activer(d,'joueur',n).ok);resoudre(d,'joueur');
 assert.equal(cible.pv,protection==='infiltration'?7:10,'une zone touche aussi les infiltrés');
 assert.equal(structure.pv,pvStructure);
});
for(const side of ['joueur','sorcier']) test(`Conquête ${side} : une victime tuée libère sa case`,()=>{
 const d=partie(true),n=poser(d,side);cycle(d,side);cycle(d,side);
 const victime=poser(d,autre(side),'viking-des-neiges',0);d.tour=side;
 assert.ok(activer(d,side,n).ok);resoudre(d,side);
 assert.ok(!d[autre(side)].creatures.some(e=>e.id===victime.id));
 assert.ok(d[autre(side)].cimetiere.includes(victime.carteId));
 assert.ok(rpgMobaPlacementCoherent(d));
 assert.equal(d.moba.lanes.find(l=>l.id==='left').slots[autre(side)][0],null);
});

for(const moba of [false,true]) for(const side of ['joueur','sorcier']) test(`${moba?'Conquête':'Duel'} ${side} : Tribut 2 du niveau 3 transfère 2 PV après une frappe directe`,()=>{
 const d=partie(moba),n=poser(d,side);cycle(d,side);
 assert.equal(n.tribut,0,'pas de Tribut au niveau 2');
 cycle(d,side);assert.equal(n.tribut,2);
 const adv=autre(side);d.tour=side;d.phase='principale';
 Object.assign(n,{ready:true,malInvocation:false,interditePremierTour:false,tourPose:0});
 if(moba) d.moba.lanes.find(l=>l.id==='left').hp[side]=10;
 else {
  d[side].pv=10;d[adv].pv=20;
  n.emplacement=4;n.campPose=adv; // mêlée à portée du sorcier adverse
 }
 const dec=moba?rpgMobaDeclarerAttaqueIndividuelle(d,side,n.id,null,'left'):rpgDeclarerAttaqueIndividuelleClassique(d,side,n.id,null);
 assert.ok(dec.ok,JSON.stringify(dec));
 const r=moba?rpgMobaResoudreAttaqueIndividuelle(d,side):rpgResoudreAttaqueIndividuelleClassique(d,side);
 assert.ok(r.ok,JSON.stringify(r));
 if(moba){
  const lane=d.moba.lanes.find(l=>l.id==='left');
  assert.equal(lane.hp[side],10,'les 2 PV payés sont rendus au contact');assert.equal(lane.hp[adv],13,'3 ATQ, +2/+0 de Tribut et 2 PV transférés');
 }else{
  assert.equal(d[side].pv,10,'les 2 PV payés sont rendus au contact');assert.equal(d[adv].pv,13,'3 ATQ, +2/+0 de Tribut et 2 PV transférés');
 }
});


for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
 test(`${moba ? 'Conquête' : 'Duel'} ${side} : Haldor exige et dépense 3 pièces d’or`, () => {
  const d = partie(moba); d.tour = side; d[side].main = [ID]; d[side].or = 2;
  const invoquer = () => moba ? rpgMobaJouerCreature(d, side, ID, 'left', 0)
   : rpgJouerCreature(d, side, ID, null, { emplacement: 0 });
  assert.equal(invoquer().ok, false, '2 pièces ne suffisent plus');
  assert.equal(d[side].or, 2); assert.deepEqual(d[side].main, [ID]);
  d[side].or = 3;
  const res = invoquer(); assert.ok(res.ok, JSON.stringify(res));
  assert.equal(d[side].or, 0, '3 pièces sont payées');
  assert.equal(res.entite.niveauEvolution, 1);
 });
}
