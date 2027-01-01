import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { pastillesPourCarte, definitionPastille } from '../src/games/effetIcons.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { cardArt, cardArtEntite, cardArtSurTable } from '../src/games/rpgCardArt.js';
import { actualiserStatsApercu } from '../src/games/rpgApercuStatistiques.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgPeutAttaquer, rpgBlesserCreature, rpgPeutActiverCapacite, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente, rpgConsommerPrisesEnCale, rpgEmplacementsFaille, rpgCiblesActivationLegales, rpgPremiereCibleFaille, rpgReprendreActivationApresFlash, rpgReglerHasard, rpgEvoluerCreatures, rpgEvoluerCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rpgDeplacerCreature } from '../src/games/rpgMouvement.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { mobaRetirer, mobaVoie } from '../src/games/rpgMoba.js';
import { rpgPvpVue, rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const ID = 'mousse-des-galiotes';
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

const noms = ['Mousse des galiotes', 'Matelot des galiotes', 'Capitaine des galiotes'];
test('Mousse : coût 1, progression de noms/stats, trois scènes et une identité de collection', () => {
 const c=cardById(ID);assert.equal(c.cost,1);
 assert.equal(RPG_DUEL_CARDS.filter(c=>c.id===ID).length,1);
 assert.equal(RPG_DUEL_CARDS.some(c=>noms.slice(1).includes(c.name)),false);
 assert.deepEqual(c.evolution.niveaux.map(f=>[f.name,f.atk,f.def]),[[noms[0],1,2],[noms[1],2,3],[noms[2],4,3]]);
 const images=[],urls=[];
 for(const niveauEvolution of [1,2,3]) {
  const e={carteId:ID,niveauEvolution},fiche=rpgCarteEvolution(c,e);
  assert.equal(fiche.name,noms[niveauEvolution-1]);assert.equal(fiche.cost,1);
  if (niveauEvolution < 3) { assert.equal(fiche.activation,c.activation);assert.deepEqual(fiche.activation.effet,{type:'gain-or',amount:1}); }
  else assert.equal(fiche.activation.effet.type, 'teleportation-frappe');
  urls.push(cardArtEntite(e));images.push(readFileSync(`public/cards/${fiche.art}.jpg`).toString('base64'));
  assert.equal(cardArtSurTable(e).src,cardArtEntite(e));
 }
 assert.equal(new Set(images).size,3);assert.equal(new Set(urls).size,3);
 assert.match(urls[2],/mousse-des-galiotes-niveau-3\.(?:jpg|webp)(?:\?v=[a-z0-9-]+)?$/);
 assert.match(urls[0],/mousse-des-galiotes\.(?:jpg|webp)(?:\?v=[a-z0-9-]+)?$/);
});
for(const moba of [false,true])for(const side of ['joueur','sorcier']) {
 const titre=`${moba?'Conquête':'Duel'} ${side}`;
 test(`${titre} : devient matelot puis capitaine au début du tour propre, sans effacer les blessures/bonus`,()=>{
  const d=partie(moba),n=poser(d,side);
  assert.deepEqual([n.name,n.niveauEvolution,n.atk,n.pv,n.pvMax],[noms[0],1,1,2,2]);
  assert.equal(rpgPeutAttaquer(n),false);assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  rpgBlesserCreature(d,side,n.id,1);n.atk+=1;n.def+=2;n.pv+=2;n.pvMax+=2;
  finir(d);assert.equal(n.name,noms[0]);finir(d);evoluer(d,side);
  assert.deepEqual([n.name,n.niveauEvolution,n.atk,n.pv,n.pvMax],[noms[1],2,3,4,5]);
  const apercuAvant={id:n.id,carteId:ID,name:noms[0],niveauEvolution:1};
  cycle(d,side);
  assert.deepEqual([n.name,n.niveauEvolution,n.atk,n.pv,n.pvMax],[noms[2],3,5,4,5]);
  assert.equal(n.carteId,ID);
  const apercu=actualiserStatsApercu(apercuAvant,d);assert.equal(apercu.name,noms[2]);assert.equal(apercu.niveauEvolution,3);
  assert.ok(d.log.some(l=>l.includes('Capitaine des galiotes évolue au niveau 3')));
  const vue=rpgPvpVue(d,autre(side));assert.equal(vue.sorcier.creatures.find(e=>e.id===n.id).name,noms[2]);
  const sauvegarde=JSON.parse(JSON.stringify(d));cycle(sauvegarde,side);
  const sauve=sauvegarde[side].creatures.find(e=>e.id===n.id);
  assert.deepEqual([sauve.name,sauve.niveauEvolution,sauve.atk,sauve.pv,sauve.pvMax],[noms[2],3,5,4,5]);
  if(moba)assert.ok(rpgMobaPlacementCoherent(sauvegarde));
 });
 test(`${titre} : Solde N1/N2 rapporte 1 or ; le N3 acquiert une activation distincte`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);assert.equal(n.niveauEvolution,2);
  const or=d[side].or;
  const r=moba?rpgMobaActiverCapacite(d,side,n.id,{cibleId:null}):rpgActiverCapacite(d,side,n.id,null,{attendreReponse:true});
  assert.ok(r.ok,JSON.stringify(r));
  if(d.effetCreatureEnAttente) {
   const p=(moba?rpgMobaPasserEffetCreature:rpgResoudreEffetCreatureEnAttente)(d,autre(side));assert.ok(p.ok,JSON.stringify(p));
  }
  assert.equal(d[side].or,or+1);assert.equal(n.activationUtiliseeMatch,true);
  cycle(d,side);assert.equal(n.name,noms[2]);assert.equal(rpgPeutActiverCapacite(d,side,n.id),true);
  assert.equal(n.activationUtiliseeMatch,false);
  assert.equal(rpgActiverCapacite(d,side,n.id,null).ok,false, 'Solde ne se rejoue pas au N3');
 });
 test(`${titre} : le capitaine détruit redevient mousse à la prochaine présence`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);cycle(d,side);n.activationUtiliseeMatch=true;
  rpgBlesserCreature(d,side,n.id,100);assert.ok(!d[side].creatures.includes(n));
  if(moba)mobaRetirer(d.moba,side,n.id);
  const neuf=poser(d,side);assert.notEqual(neuf.id,n.id);
  assert.deepEqual([neuf.name,neuf.niveauEvolution,neuf.atk,neuf.pv],[noms[0],1,1,2]);
  assert.equal(Boolean(neuf.activationUtiliseeMatch),false);
 });
}


test('Capitaine : Abordage 3 et Entaille au N3, aucune Malédiction', () => {
 for (const niveauEvolution of [1, 2, 3]) {
  const fiche = rpgCarteEvolution(cardById(ID), { niveauEvolution });
  const pastilles = pastillesPourCarte(fiche);
  assert.equal(fiche.abordage, niveauEvolution === 3 ? 3 : undefined);
  assert.equal(fiche.malediction, undefined);
  assert.equal(pastilles.some(p => p.cle === 'abordage'), niveauEvolution === 3);
  assert.equal(pastilles.some(p => p.cle === 'malediction'), false);
  if (niveauEvolution === 3) {
   const prise = pastilles.find(p => p.cle === 'abordage');
   assert.equal(prise.valeur, 3);
   assert.match(definitionPastille(prise), /passage au niveau 3.*automatiquement.*une seule fois/);
   assert.doesNotMatch(definitionPastille(prise), /À son arrivée/);
   assert.match(texteActivation(fiche), /Entaille spatio-temporelle.*ATQ.*Site légendaire/);
  }
 }
 assert.match(definitionPastille(pastillesPourCarte(cardById('la-barbe-noire')).find(p => p.cle === 'abordage')), /À son arrivée/);
});

for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
 const titre = `${moba ? 'Conquête' : 'Duel'} ${side} Capitaine`;
 test(`${titre} : prise automatique au N3, coût 3 inclus, sans mort ni dépense de Solde`, () => {
  const d = partie(moba), n = poser(d, side), adv = autre(side);
  const v = poser(d, adv, 'momie-de-lin');
  cycle(d, side);
  assert.equal(n.niveauEvolution, 2); assert.equal(n.enCale ?? null, null);
  assert.equal(v.atk, cardById(v.carteId).atk);
  cycle(d, side);
  assert.equal(n.enCale?.entite.id, v.id);
  assert.equal(d[adv].creatures.some(e => e.id === v.id), false);
  assert.equal(d[adv].cimetiere.includes(v.carteId), false);
  assert.equal(Boolean(n.activationUtiliseeMatch), false);
  assert.equal(d.arriveeEnAttente ?? null, null);
  assert.equal(d.effetCreatureEnAttente ?? null, null);
  assert.equal(rpgConsommerPrisesEnCale(d).length, 1);
  if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  cycle(d, side); assert.equal(rpgConsommerPrisesEnCale(d).length, 0);
  rpgBlesserCreature(d, side, n.id, 100);
  assert.ok(d[adv].creatures.some(e => e.id === v.id), 'la mort libère la cale');
  if (moba) mobaRetirer(d.moba, side, n.id);
  if (moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${titre} : pas de prise tardive après une évolution sans cible`, () => {
  const d = partie(moba), n = poser(d, side), adv = autre(side);
  cycle(d, side); cycle(d, side);
  assert.equal(n.enCale ?? null, null);
  const v = poser(d, adv, 'momie-de-lin');
  assert.equal(v.atk, cardById(v.carteId).atk, 'aucune Malédiction au N3');
  cycle(d, side);
  assert.equal(n.enCale ?? null, null);
  assert.equal(v.atk, cardById(v.carteId).atk);
  rpgBlesserCreature(d, side, n.id, 100);
  assert.equal(v.atk, cardById(v.carteId).atk);
 });
 for (const restriction of ['coût 4', 'tenacité', 'hors portée', 'cale occupée']) {
  test(`${titre} : respecte ${restriction} sans ajouter de Malédiction`, () => {
   const d = partie(moba), n = poser(d, side), adv = autre(side);
   const id = restriction === 'coût 4' ? 'orc-des-cendres' : 'momie-de-lin';
   const v = poser(d, adv, id, restriction === 'hors portée' ? 3 : 0);
   if (restriction === 'tenacité') v.tenaciteDisponible = true;
   const cale = restriction === 'cale occupée' ? { carteId: ID, name: 'Prise existante' } : undefined;
   if (cale) n.enCale = cale;
   cycle(d, side); cycle(d, side);
   assert.equal(n.enCale ?? null, cale ?? null);
   assert.equal(v.atk, cardById(id).atk);
   assert.equal(rpgConsommerPrisesEnCale(d).length, 0);
   if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
 }
}


function capitaine(d, side) { const n = poser(d, side); cycle(d, side); cycle(d, side); return n; }
function activerFaille(d, side, n, index, options = {}) {
 const cibleId = `faille:${index}`;
 const r = d.moba ? rpgMobaActiverCapacite(d, side, n.id, { cibleId }, options)
   : rpgActiverCapacite(d, side, n.id, cibleId, options);
 assert.ok(r.ok, JSON.stringify(r));
 if (d.effetCreatureEnAttente) {
  const p = (d.moba ? rpgMobaPasserEffetCreature : rpgResoudreEffetCreatureEnAttente)(d, autre(side));
  assert.ok(p.ok, JSON.stringify(p));
 }
 return r;
}
for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
 const titre = `${moba ? 'Conquête' : 'Duel'} ${side} Entaille`;
 test(`${titre} : choix de case, téléportation et dégâts ATQ, puis recharge trois tours`, () => {
  const d = partie(moba), n = capitaine(d, side), adv = autre(side);
  const v = poser(d, adv, 'demolisseur-des-reliques', 1);
  d.tour = side; n.atk += 1;
  const pv = n.pv, ciblePv = v.pv, gold = d[side].or;
  assert.ok(rpgEmplacementsFaille(d, side, n.id).includes(1));
  assert.ok(rpgCiblesActivationLegales(d, side, n.id).includes('faille:1'));
  activerFaille(d, side, n, 1);
  assert.equal(n.emplacement, 1); assert.equal(n.pv, pv);
  assert.equal(v.pv, ciblePv - 5); assert.equal(d[side].or, gold);
  assert.equal(n.activationUtiliseeMatch, true); assert.equal(n.ready, false);
  const evenement = d.combatAnimations.find(e => e.type === 'faille-spatiale');
  assert.deepEqual([evenement.origine, evenement.destination, evenement.cibleId], [0, 1, v.id]);
  assert.equal(rpgDeplacerCreature(d, side, n.id, 2).ok, false, 'les mouvements ordinaires restent retirés');
  cycle(d, side);
  assert.equal(rpgPeutActiverCapacite(d, side, n.id), false);
  if (moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${titre} : destination occupée ou invalide refusée sans consommer la capacité`, () => {
  const d = partie(moba), n = capitaine(d, side);
  poser(d, side, 'demolisseur-des-reliques', 1);
  for (const cibleId of ['faille:0', 'faille:1', 'faille:-1', 'faille:999', 'faille:1x', null, 'sorcier']) {
   const avant = JSON.stringify(d);
   const r = moba ? rpgMobaActiverCapacite(d, side, n.id, { cibleId }) : rpgActiverCapacite(d, side, n.id, cibleId);
   assert.equal(r.ok, false, cibleId);
   assert.equal(JSON.stringify(d), avant, cibleId);
  }
  assert.equal(Boolean(n.activationUtiliseeMatch), false);
 });
 test(`${titre} : colonne vide, pas de frappe du sorcier ni de voie`, () => {
  const d = partie(moba), n = capitaine(d, side), adv = autre(side);
  const avant = moba ? d.moba.lanes.map(l => ({ ...l.hp })) : d[adv].pv;
  activerFaille(d, side, n, 1);
  assert.equal(n.emplacement, 1);
  assert.equal(d.combatAnimations.find(e => e.type === 'faille-spatiale').cibleId, null);
  assert.deepEqual(moba ? d.moba.lanes.map(l => ({ ...l.hp })) : d[adv].pv, avant);
 });
 for (const prevention of ['infiltration', 'bouclier', 'source-étourdie', 'déjà-attaquée']) test(`${titre} : ${prevention}`, () => {
  const d = partie(moba), n = capitaine(d, side), adv = autre(side);
  const v = poser(d, adv, 'demolisseur-des-reliques', 1); d.tour = side;
  const pv = v.pv;
  if (prevention === 'infiltration') v.infiltration = true;
  if (prevention === 'bouclier') v.bouclier = 1;
  if (prevention === 'source-étourdie') n.etourdissementToursRestants = 1;
  if (prevention === 'déjà-attaquée') n.attaquee = true;
  if (['infiltration', 'bouclier'].includes(prevention)) {
   activerFaille(d, side, n, 1);
   assert.equal(n.emplacement, 1); assert.equal(v.pv, pv);
   if (prevention === 'bouclier') assert.equal(v.bouclier, 0);
  } else {
   assert.equal(rpgPeutActiverCapacite(d, side, n.id), false);
   const r = moba ? rpgMobaActiverCapacite(d, side, n.id, { cibleId: 'faille:1' }) : rpgActiverCapacite(d, side, n.id, 'faille:1');
   assert.equal(r.ok, false); assert.equal(n.emplacement, 0);
  }
 });
 test(`${titre} : IA choisit une colonne occupée par l’ennemi`, () => {
  const d = partie(moba), n = capitaine(d, side), adv = autre(side);
  const v = poser(d, adv, 'demolisseur-des-reliques', 1); d.tour = side;
  const choix = moba ? rpgMobaChoisirActivationIA(d, side) : choisirActivationIA(d, side);
  assert.ok(choix); assert.equal(moba ? choix.sourceId : choix.entiteId, n.id);
  assert.equal(moba ? choix.choix.cibleId : choix.cibleId, 'faille:1');
  assert.equal(v.pv, cardById(v.carteId).def, 'la simulation IA ne mute rien');
 });
 test(`${titre} : flash sérialisable, revalidation d’une case devenue occupée`, () => {
  const d = partie(moba), n = capitaine(d, side);
  const r = activerFaille(d, side, n, 1, { differerResolution: true });
  assert.equal(r.activationDifferee, true); assert.equal(n.emplacement, 0);
  const copie = JSON.parse(JSON.stringify(d));
  // Un occupant apparaît avant la résolution, sans effacer l'attente payée.
  const attente = copie.activationFlashEnAttente; copie.activationFlashEnAttente = null;
  poser(copie, side, 'demolisseur-des-reliques', 1); copie.activationFlashEnAttente = attente;
  const suite = rpgReprendreActivationApresFlash(copie);
  assert.equal(suite.ok, true); assert.equal(suite.dissipe, true);
  assert.equal(copie[side].creatures.find(e => e.id === n.id).emplacement, 0);
  assert.equal(rpgReprendreActivationApresFlash(copie).ok, false);
  if (moba) assert.ok(rpgMobaPlacementCoherent(copie));
 });
}

for (const moba of [true]) for (const side of ['joueur', 'sorcier']) {
 for (const id of ['echoppe-des-dinars', 'temple-des-dunes-sans-fin']) test(`${moba ? 'Conquête' : 'Duel'} ${side} : l’Entaille frappe ${id}, sans éveil forcé`, () => {
  const d = partie(moba), n = capitaine(d, side), adv = autre(side);
  const site = poser(d, adv, id, 1); d.tour = side;
  const eveil = site.siteEveille;
  const pv = cardById(id).site.pv ?? 10;
  activerFaille(d, side, n, 1);
  assert.equal(site.pv, pv - n.atk);
  assert.equal(site.siteEveille, eveil);
  assert.ok(d[adv].creatures.includes(site));
  // Les autres capacités ne reçoivent pas l'exception du Capitaine.
  if (!eveil) {
   const avant = site.pv;
   assert.equal(rpgBlesserCreature(d, adv, site.id, 2, 'sable', null, 'effet-creature', ID).protegee, true);
   assert.equal(site.pv, avant);
  }
  if (moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${moba ? 'Conquête' : 'Duel'} ${side} : un monument détruit par Entaille quitte sa case`, () => {
  const d = partie(moba), n = capitaine(d, side), adv = autre(side);
  const site = poser(d, adv, 'temple-des-dunes-sans-fin', 1); d.tour = side;
  n.atk = 99;
  activerFaille(d, side, n, 1);
  assert.equal(d[adv].creatures.includes(site), false);
  assert.ok(d[adv].cimetiere.includes(site.carteId));
  if (moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
}
for (const side of ['joueur', 'sorcier']) test(`Duel deux lignes ${side} : frappe le front avant le fond, jamais les deux`, () => {
 const d = partie(false); d.lignes = true;
 const n = capitaine(d, side), adv = autre(side);
 const front = poser(d, adv, 'demolisseur-des-reliques', 1);
 const fond = poser(d, adv, 'archere-des-remparts-d-ocre', 5);
 d.tour = side;
 assert.equal(front.emplacement, 1); assert.equal(fond.emplacement, 5);
 assert.equal(rpgPremiereCibleFaille(d, side, 1).id, front.id);
 assert.equal(rpgEmplacementsFaille(d, side, n.id).some(i => i >= 4), false, 'le Capitaine reste sur une case légale de mêlée');
 activerFaille(d, side, n, 1);
 assert.equal(front.pv, 0); assert.equal(fond.pv, 4);
});
for (const side of ['joueur', 'sorcier']) test(`Conquête ${side} : traverse une voie par exception et conserve l’affectation cohérente`, () => {
 const d = partie(true), n = capitaine(d, side), adv = autre(side);
 const v = poser(d, adv, 'demolisseur-des-reliques', 3); d.tour = side;
 activerFaille(d, side, n, 3);
 assert.equal(n.mobaLane, 'right'); assert.equal(n.emplacement, 3); assert.equal(v.pv, 0);
 assert.equal(d.moba.assignments.find(a => a.entityId === n.id).laneId, 'right');
 assert.ok(rpgMobaPlacementCoherent(d));
});

for (const side of ['joueur', 'sorcier']) test(`PvP ${side} : activation de case transmise par le protocole existant`, () => {
 const d = partie(false), n = capitaine(d, side), adv = autre(side);
 const v = poser(d, adv, 'demolisseur-des-reliques', 1); d.tour = side;
 const copie = JSON.parse(JSON.stringify(d)); rpgReglerHasard(copie, () => .99);
 const r = rpgPvpAppliquer(copie, side, { type: 'activer', capacite: true, entiteId: n.id, cibleId: 'faille:1' });
 assert.ok(r.ok, JSON.stringify(r));
 assert.equal(copie[side].creatures.find(e => e.id === n.id).emplacement, 1);
 assert.equal(copie[adv].creatures.some(e => e.id === v.id), false);
 const vue = rpgPvpVue(copie, 'sorcier');
 const signal = vue.combatAnimations.find(e => e.type === 'faille-spatiale');
 assert.equal(signal.cote, autre(side));
});
for (const moba of [true]) test(`${moba ? 'Conquête' : 'Duel'} : le monument conserve les blessures d’Entaille lors de l’éveil`, () => {
 const d = partie(moba), n = capitaine(d, 'joueur');
 const site = poser(d, 'sorcier', 'temple-des-dunes-sans-fin', 1); d.tour = 'joueur';
 activerFaille(d, 'joueur', n, 1);
 const restant = site.pv; site.heures.restants = 1;
 finir(d);
 assert.equal(site.siteEveille, true); assert.equal(site.pv, restant);
});
for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : source disparue pendant le flash, pas de téléportation fantôme`, () => {
 const d = partie(moba), n = capitaine(d, 'joueur');
 activerFaille(d, 'joueur', n, 1, { differerResolution: true });
 rpgBlesserCreature(d, 'joueur', n.id, 100); if (moba) mobaRetirer(d.moba, 'joueur', n.id);
 const r = rpgReprendreActivationApresFlash(d);
 assert.equal(r.ok, true); assert.equal(r.dissipe, true);
 assert.equal(d.combatAnimations?.some(e => e.type === 'faille-spatiale') ?? false, false);
});
