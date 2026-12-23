import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, RPG_DUEL_CARDS, RPG_ARME_CARDS } from '../src/games/rpgCards.js';
import { RPG_SITES_LEGENDAIRES } from '../src/games/rpgSitesLegendaires.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgFinDeTour, rpgPeutPayer, rpgDefendre, rpgPeutAttaquer, rpgEnvoyerCreatureCimetiere, rpgBlesserCreature, rpgReglerHasard, rpgDeclencherBlocage, rpgActiverCapacite, rpgPeutActiverCapacite, rpgPeutActiverArme, rpgActiverArme } from '../src/games/rpgDuel.js';
import { rpgRevenuBaseOr } from '../src/games/rpgRevenuOr.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaPlacementCoherent, rpgMobaChoixActivation, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';

function duel() { const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true }); d.numeroTour = 10; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; return d; }
function poser(d, side, id) { d.tour = side; d[side].main.push(id); d[side].invocationNormaleJouee = false; const r = rpgJouerCreature(d, side, id); assert.ok(r.ok, JSON.stringify(r)); return r.entite; }
function cycle(d) { rpgFinDeTour(d); rpgFinDeTour(d); }

test('or : 1 puis 2 par tour, plus 1 sans combattant, réserve conservée', () => {
 const d = duel(); assert.equal(d.joueur.or, 2); assert.equal(d.sorcier.or, 0);
 cycle(d); assert.equal(d.joueur.or, 5); assert.equal(d.sorcier.or, 2);
 d.joueur.main = ['chien-du-guet'];
 assert.ok(rpgJouerCreature(d, 'joueur', 'chien-du-guet').ok); assert.equal(d.joueur.or, 3);
 cycle(d); assert.equal(d.joueur.or, 5); assert.equal(d.sorcier.or, 5);
 cycle(d); assert.equal(d.joueur.or, 8, 'quatrième tour : base de 3'); assert.equal(d.sorcier.or, 8);
});

test('sacrifice : une pièce pour une créature peu coûteuse, deux pour un site protégé', () => {
 const d = duel(); d.joueur.or = 20; const c = poser(d,'joueur','chien-du-guet'); const site = poser(d,'joueur','forge-des-rois-cendres');
 c.malInvocation = false; // Créature déjà présente au début du tour.
 const avant = d.joueur.or; assert.ok(rpgEnvoyerCreatureCimetiere(d,'joueur',c.id).ok); assert.equal(d.joueur.or, avant+1);
 assert.ok(rpgEnvoyerCreatureCimetiere(d,'joueur',site.id).ok); assert.equal(d.joueur.or, avant+3);
 assert.equal(rpgEnvoyerCreatureCimetiere(d,'joueur',site.id).ok, false); assert.equal(d.joueur.or, avant+3);
});

test('les armes ont un coût visible et réellement prélevé, sans prélèvement en cas de refus', () => {
 const d=duel(); d.joueur.or=10; const c=poser(d,'joueur','chien-du-guet'); d.joueur.main.push('hache-de-la-banquise');
 const prix=cardById('hache-de-la-banquise').cost; d.joueur.or=prix-1;
 assert.equal(rpgJouerArme(d,'joueur','hache-de-la-banquise',c.id).ok,false); assert.equal(d.joueur.or,prix-1);
 d.joueur.or=prix; assert.ok(rpgJouerArme(d,'joueur','hache-de-la-banquise',c.id).ok); assert.equal(d.joueur.or,0);
 assert.ok(RPG_ARME_CARDS.every(c=>Number.isInteger(c.cost)&&c.cost>0));
 assert.ok(RPG_DUEL_CARDS.filter(c=>c.kind!=='terrain').every(c=>Number.isInteger(c.cost)&&c.cost>0));
 assert.equal(rpgPeutPayer({or:0,pv:20},cardById('chien-du-guet')),false);
});

test('défense en PvP : interdit l’attaque, protège jusqu’au prochain tour puis expire', () => {
 const d=duel(); d.joueur.or=10; const c=poser(d,'joueur','chien-du-guet'); c.ready=true; c.malInvocation=false; c.interditePremierTour=false;
 assert.ok(rpgPvpAppliquer(d,'joueur',{type:'defendre',entiteId:c.id}).ok); assert.equal(rpgPeutAttaquer(c),false); assert.equal(c.bouclier,0); assert.equal(c.esquiveChance,.08);
 rpgReglerHasard(d,()=>.079); const def=c.def; assert.equal(rpgDeclencherBlocage(d,'joueur',c),true); assert.equal(c.def,def+2);
 assert.equal(rpgDefendre(d,'joueur',c.id).ok,false);
 cycle(d); assert.equal(c.defensePreparee,false); assert.equal(c.bouclier,0); assert.equal(c.esquive,true); assert.ok(rpgPeutAttaquer(c));
});

test('défense ne retire pas un bouclier préexistant', () => {
 const d=duel(); d.joueur.or=20; const c=poser(d,'joueur','chien-du-guet'); c.ready=true; c.malInvocation=false; c.bouclier=1;
 assert.ok(rpgDefendre(d,'joueur',c.id).ok); cycle(d); assert.equal(c.bouclier,1);
});

test('aucune prime de destruction quelle que soit la créature ou la source', () => {
 for (const [cost, expected] of [[1,0],[4,0],[7,0]]) {
  const d=duel(); d.sorcier.or=30; const c=poser(d,'sorcier','chien-du-guet'); c.cost=cost; c.cout=cost;
  // Le coût imprimé de la fiche est l’autorité ; simuler via des cartes réelles ci-dessous.
  const id=RPG_DUEL_CARDS.find(x=>['creature','hero'].includes(x.kind)&&x.cost===cost&&!x.ascension)?.id;
  assert.ok(id); d.sorcier.creatures=[]; const cible=poser(d,'sorcier',id); cible.bouclier=0; cible.esquive=false; cible.indestructible=false;
  d.joueur.or=0; rpgReglerHasard(d,()=>.99); rpgBlesserCreature(d,'sorcier',cible.id,999,null,null,'attaque',null,null,'joueur');
  assert.equal(d.joueur.or,expected,id);
 }
 const d=duel(); d.joueur.or=10; const c=poser(d,'joueur','chien-du-guet'); const avant=d.joueur.or;
 rpgBlesserCreature(d,'joueur',c.id,999,null,null,'capacite',null,null,'joueur'); assert.equal(d.sorcier.or,0); assert.equal(d.joueur.or,avant);
});

test('les quatre sites ne produisent qu’après éveil, selon leur cadence, et cessent au sacrifice', () => {
 const sites=RPG_SITES_LEGENDAIRES.filter(c=>c.site.orParTour); assert.equal(sites.length,4);
 for (const carte of sites) {
  const d=duel(); d.joueur.or=30; const site=poser(d,'joueur',carte.id); const debut=d.joueur.or;
  const revenu = (n, tours) => Array.from({ length: n }, (_, i) => rpgRevenuBaseOr(tours + i + 1) + 1).reduce((a, b) => a + b, 0);
  let tours = d.joueur.toursRevenuOr;
  for(let i=0;i<carte.site.compteurs;i++) cycle(d);
  assert.equal(d.joueur.or,debut+revenu(carte.site.compteurs,tours),carte.id); assert.ok(site.siteEveille);
  const eveil=d.joueur.or; tours=d.joueur.toursRevenuOr; for(let i=0;i<carte.site.intervalleOr;i++) cycle(d);
  assert.equal(d.joueur.or,eveil+revenu(carte.site.intervalleOr,tours)+carte.site.orParTour,carte.id);
  assert.ok(rpgEnvoyerCreatureCimetiere(d,'joueur',site.id).ok); const apres=d.joueur.or;
  tours=d.joueur.toursRevenuOr; for(let i=0;i<carte.site.intervalleOr;i++) cycle(d);
  assert.equal(d.joueur.or,apres+revenu(carte.site.intervalleOr,tours),carte.id);
 }
});

test('Conquête : paiement, défense et sacrifice libèrent la bonne case', () => {
 const deck=Array(30).fill('ashigaru-des-braises'); const d=rpgMobaNouveauDuel({joueurDeck:deck,sorcierDeck:deck}); d.numeroTour=8; d.premierTour=false; d.manaEssaiDemarre=true; d.mulliganFait={joueur:true,sorcier:true}; d.joueur.or=3; d.joueur.main=['chien-du-guet'];
 const p=rpgMobaJouerCreature(d,'joueur','chien-du-guet','left',0); assert.ok(p.ok,JSON.stringify(p)); assert.equal(d.joueur.or,1);
 p.entite.ready=true; p.entite.malInvocation=false; assert.ok(rpgDefendre(d,'joueur',p.entite.id).ok); assert.ok(rpgEnvoyerCreatureCimetiere(d,'joueur',p.entite.id).ok); assert.equal(d.joueur.or,2); assert.ok(rpgMobaPlacementCoherent(d));
});

test('les morts simultanées en mêlée ne rapportent pas d’or', async () => {
 const { rpgResoudreEchangeIndividuelClassique } = await import('../src/games/rpgDuel.js');
 const d=duel(); d.joueur.or=d.sorcier.or=20;
 const a=poser(d,'joueur','chien-du-guet'); const b=poser(d,'sorcier','chien-du-guet');
 d.tour='joueur'; a.ready=true; a.malInvocation=false; a.atk=20; a.pv=1; a.def=1;
 b.atk=20; b.pv=1; b.def=1; b.bouclier=0; b.esquive=false;
 d.phase='blocage'; d.fenetreReponse=true; d.combatDeclare={cote:'joueur',attaquants:[a.id],cibleIndividuelle:{cibleId:b.id,ciblee:false}};
 const avantJ=d.joueur.or, avantS=d.sorcier.or; rpgReglerHasard(d,()=>.99);
 assert.ok(rpgResoudreEchangeIndividuelClassique(d,'joueur',a.id,b.id,false).ok);
 assert.equal(d.joueur.or,avantJ); assert.equal(d.sorcier.or,avantS);
});

test('seul le crâne rapporte de l’or, pas un sacrifice comme coût de jeu', async () => {
 const { rpgSacrifierCreature } = await import('../src/games/rpgDuel.js');
 const { RPG_MODE_MANA_ESSAI } = await import('../src/games/rpgManaEssai.js');
 const d=duel(); d.modeMana=RPG_MODE_MANA_ESSAI; d.joueur.or=20;
 const c=poser(d,'joueur','chien-du-guet'); const avant=d.joueur.or;
 assert.ok(rpgSacrifierCreature(d,'joueur',c.id).ok); assert.equal(d.joueur.or,avant);
});

test('les dégâts différés conservent leur camp source et une mort sans source ne donne aucune prime', () => {
 for (const type of ['poison','brulure','inconnue']) {
  const d=duel(); d.sorcier.or=20; const cible=poser(d,'sorcier','chien-du-guet'); cible.pv=1; cible.bouclier=0;
  if(type==='poison') cible.poison={degats:1,toursRestants:1,sourceCote:'joueur'};
  else { cible.brulure=true; if(type==='brulure') cible.brulureSourceCote='joueur'; }
  d.tour='joueur'; d.joueur.or=0; rpgFinDeTour(d);
  assert.equal(d.sorcier.creatures.includes(cible),false,type);
  assert.equal(d.joueur.or,0,type);
 }
});

test('la vue PvP inverse la provenance des afflictions et des échos sans modifier l’état', async () => {
 const { rpgPvpVue } = await import('../src/games/rpgPvp.js');
 const d=duel(); d.sorcier.or=10; const c=poser(d,'sorcier','chien-du-guet');
 c.brulureSourceCote='joueur'; c.poison={degats:1,toursRestants:1,sourceCote:'joueur'};
 d.sorcier.degatsEchos=[{coteSource:'joueur',amount:1,toursRestants:1}];
 const vue=rpgPvpVue(d,'sorcier');
 assert.equal(vue.joueur.creatures[0].brulureSourceCote,'sorcier');
 assert.equal(vue.joueur.creatures[0].poison.sourceCote,'sorcier');
 assert.equal(vue.joueur.degatsEchos[0].coteSource,'sorcier');
 assert.equal(c.poison.sourceCote,'joueur');
});

test('un bouclier conféré par une arme après Défendre survit à l’expiration', () => {
 const d=duel(); d.joueur.or=20; const c=poser(d,'joueur','chien-du-guet'); c.ready=true; c.malInvocation=false;
 assert.ok(rpgDefendre(d,'joueur',c.id).ok);
 d.joueur.main.push('jitte-d-amayas'); assert.ok(rpgJouerArme(d,'joueur','jitte-d-amayas',c.id).ok);
 cycle(d); assert.equal(c.bouclier,1); assert.equal(c.defensePreparee,false);
});

test('défendre ne protège pas des capacités par un bouclier gratuit', async () => {
 const { rpgActiverCapacite } = await import('../src/games/rpgDuel.js');
 const d=duel(); d.joueur.or=d.sorcier.or=30;
 const vampire=poser(d,'joueur','vampire-des-braises'); const cible=poser(d,'sorcier','chien-du-guet');
 cible.ready=true; cible.malInvocation=false; d.tour='sorcier'; assert.ok(rpgDefendre(d,'sorcier',cible.id).ok);
 vampire.ready=true; vampire.malInvocation=false; vampire.tourPose=0; d.tour='joueur';
 const avant=d.joueur.or; rpgReglerHasard(d,()=>.99);
 const r=rpgActiverCapacite(d,'joueur',vampire.id,cible.id); assert.ok(r.ok,JSON.stringify(r));
 assert.equal(cible.bouclier,0); assert.equal(d.sorcier.creatures.includes(cible),false); assert.equal(d.joueur.or,avant);
});


test('Blocage préparé : seuil 16 %, expiration et aucune capacité imprimée', () => {
 const d=duel(); d.joueur.or=30; const c=poser(d,'joueur','mousse-des-galiotes'); c.ready=true; c.malInvocation=false;
 assert.ok(rpgDefendre(d,'joueur',c.id).ok); const def=c.def;
 rpgReglerHasard(d,()=>.16); assert.equal(rpgDeclencherBlocage(d,'joueur',c),false);
 rpgReglerHasard(d,()=>.159); assert.equal(rpgDeclencherBlocage(d,'joueur',c),true); assert.equal(c.def,def+2);
 cycle(d); assert.equal(c.def,def+1, 'défense temporaire expirée, évolution N2 conservée'); assert.equal(rpgDeclencherBlocage(d,'joueur',c),false);
 const imprime=poser(d,'joueur','gardien-des-sept-sceaux'); imprime.ready=true; imprime.malInvocation=false;
 assert.ok(rpgDefendre(d,'joueur',imprime.id).ok); cycle(d);
 assert.equal(rpgDeclencherBlocage(d,'joueur',imprime),false);
});

test('les commandes de la créature et de son arme sont interdites après une attaque', () => {
 const d=duel(); d.joueur.or=30; const c=poser(d,'joueur','negociant-des-ranscons'); c.ready=true; c.malInvocation=false;
 d.joueur.main.push('jitte-d-amayas'); assert.ok(rpgJouerArme(d,'joueur','jitte-d-amayas',c.id).ok);
 c.attaquee=true; assert.equal(rpgDefendre(d,'joueur',c.id).ok,false);
 assert.equal(rpgEnvoyerCreatureCimetiere(d,'joueur',c.id).ok,false);
 assert.equal(rpgPeutActiverCapacite(d,'joueur',c.id),false); assert.equal(rpgActiverCapacite(d,'joueur',c.id).ok,false);
 assert.equal(rpgPeutActiverArme(d,'joueur',c.id),false); assert.equal(rpgActiverArme(d,'joueur',c.id).ok,false);
});

test('les créatures choisies produisent de l’or à l’arrivée et à l’activation', () => {
 const d=duel(); d.joueur.or=10; let events=d.gainsOr;
 poser(d,'joueur','mousse-des-galiotes'); assert.equal(d.joueur.or,10); assert.equal(d.gainsOr,events+1);
 const c=poser(d,'joueur','negociant-des-ranscons'); c.malInvocation=false; c.ready=true; events=d.gainsOr;
 assert.ok(rpgActiverCapacite(d,'joueur',c.id).ok); assert.equal(d.joueur.or,9); assert.equal(d.gainsOr,events+1);
 assert.equal(rpgActiverCapacite(d,'joueur',c.id).ok,false);
});

test('la main initiale comporte quatre cartes, pour chaque camp', () => {
 const deck=Array(15).fill('chien-du-guet');
 for (const d of [rpgNouveauDuel({joueurDeck:deck,sorcierDeck:deck}), rpgMobaNouveauDuel({joueurDeck:deck,sorcierDeck:deck})]) {
  assert.equal(d.joueur.main.length,4); assert.equal(d.sorcier.main.length,4);
 }
});

test('Conquête : le gain à l’arrivée est autorisé et enregistré', () => {
 const deck=Array(15).fill('mousse-des-galiotes'); const d=rpgMobaNouveauDuel({joueurDeck:deck,sorcierDeck:deck});
 d.manaEssaiDemarre=true; d.mulliganFait={joueur:true,sorcier:true}; d.joueur.main=['mousse-des-galiotes'];
 const r=rpgMobaJouerCreature(d,'joueur','mousse-des-galiotes','left',0);
 assert.ok(r.ok,JSON.stringify(r)); assert.equal(d.joueur.or,1); assert.equal(d.gainsOr,2);
});


test('Conquête : activation du Négociant rapporte une pièce', () => {
 const deck=Array(15).fill('mousse-des-galiotes'); const d=rpgMobaNouveauDuel({joueurDeck:deck,sorcierDeck:deck});
 d.numeroTour=8; d.premierTour=false; d.manaEssaiDemarre=true; d.mulliganFait={joueur:true,sorcier:true}; d.joueur.or=8; d.joueur.main=['negociant-des-ranscons'];
 const r=rpgMobaJouerCreature(d,'joueur','negociant-des-ranscons','left',0); assert.ok(r.ok,JSON.stringify(r));
 r.entite.malInvocation=false; r.entite.ready=true;
 assert.deepEqual(rpgMobaChoixActivation(d,'joueur',r.entite.id),[{cibleId:null}]);
 const avant=d.joueur.or; const act=rpgMobaActiverCapacite(d,'joueur',r.entite.id,{cibleId:null}); assert.ok(act.ok,JSON.stringify(act));
 if (d.effetCreatureEnAttente) assert.ok(rpgMobaPasserEffetCreature(d,'sorcier').ok);
 assert.equal(d.joueur.or,avant+1);
});


test('une ancienne sauvegarde conserve les compteurs par camp sans doubler le revenu', () => {
 const d=duel(); d.numeroTour=5; d.tour='joueur'; delete d.joueur.toursRevenuOr; delete d.sorcier.toursRevenuOr;
 d.joueur.or=d.sorcier.or=0;
 rpgFinDeTour(d); assert.equal(d.sorcier.or,3); assert.equal(d.sorcier.toursRevenuOr,3);
 rpgFinDeTour(d); assert.equal(d.joueur.or,4); assert.equal(d.joueur.toursRevenuOr,4);
});
