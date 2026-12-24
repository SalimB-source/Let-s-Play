import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { RPG_SITES_LEGENDAIRES } from '../src/games/rpgSitesLegendaires.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';
import { vivierRayon } from '../src/games/rpgBoosters.js';
import { mobaInfliger } from '../src/games/rpgMoba.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgPeutActiverCapacite, rpgCiblesActivationLegales, rpgFinDeTour, rpgNombreDestructions, rpgBlesserCreature, rpgReglerHasard, rpgReprendreActivationApresFlash, rpgResoudreEffetCreatureEnAttente, rpgActiverEffetReponse } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaPlacementCoherent, rpgMobaReprendreActivationApresFlash, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';
const ids = ['profanatrice-des-sanctuaires', 'demolisseur-des-reliques'];
const autre = c => c === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba = false) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, lignes: !moba, modeMana: 'essai', joueurCouleurs: ['tenebres', 'braise'], sorcierCouleurs: ['sable', 'eau'] });
  Object.assign(d, { numeroTour: 20, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) { d[c].or = 100; d[c].deck = Array(30).fill('chien-du-guet'); }
  rpgReglerHasard(d, () => .99); return d;
}
function poser(d, cote, id, place = 0, lane = 'left') {
  d.tour = cote; d.phase = 'principale'; d[cote].main.push(id); d[cote].invocationNormaleJouee = false; d[cote].invocationsNormalesLignes = [];
  if (d.moba) { d.moba.creaturesJouees[cote] = false; (d.moba.creaturesJoueesLignes ??= {})[cote] = []; }
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, lane, place) : rpgJouerCreature(d, cote, id, null, { emplacement: place });
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
function pret(d, cote, e) { d.tour = cote; d.phase = 'principale'; Object.assign(e, { malInvocation: false, ready: true, tourPose: 0 }); }
function activer(d, cote, e, cible, options = {}) {
  return d.moba ? rpgMobaActiverCapacite(d, cote, e.id, { cibleId: cible.id }, options) : rpgActiverCapacite(d, cote, e.id, cible.id, options);
}
for (const id of ids) {
  test(`${id} : catalogue, texte explicite, illustration et disponibilité`, () => {
    const c = cardById(id); assert.ok(c); assert.ok(RPG_DUEL_CARDS.some(c => c.id === id));
    assert.equal(c.cost, id === ids[0] ? 3 : 4); assert.equal(c.atk, id === ids[0] ? 2 : 3); assert.equal(c.def, id === ids[0] ? 3 : 4);
    assert.equal(c.activation.effet.type, 'destruction-site-legendaire');
    assert.match(texteActivation(c), /Site légendaire adverse ciblé.*avant son éveil/);
    assert.match(texteActivation(c), /Recharge pendant trois tours de son camp\./);
    assert.ok(vivierRayon('souk').includes(id)); assert.ok(MOBA_CARTES_AUTORISEES.includes(id));
    assert.match(rpgMobaNotesCarte(c).join(' '), /voie partagée/);
    assert.match(cardArt(id), new RegExp(`/cards/${id}\\.jpg$`));
    assert.ok(existsSync(new URL(`../public/cards/${id}.jpg`, import.meta.url)));
  });
  for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) for (const eveille of [false, true]) {
    test(`${id}, ${moba ? 'Conquête' : 'classique'}, ${cote}, ${eveille ? 'éveillé' : 'protégé'} : destruction réelle sans attaque ni dégâts`, () => {
      const d = partie(moba), adv = autre(cote), source = poser(d, cote, id), site = poser(d, adv, 'forge-des-monnaies-ardentes');
      if (eveille) { site.siteEveille = true; site.heures.restants = 0; site.pv = site.pvMax = site.def = 9; }
      pret(d, cote, source);
      assert.ok(rpgCiblesActivationLegales(d, cote, source.id).includes(site.id)); assert.equal(rpgPeutActiverCapacite(d, cote, source.id), true);
      const nb = rpgNombreDestructions(d), pv = d[adv].pv, vieSource = source.pv;
      const r = activer(d, cote, source, site); assert.ok(r.ok, JSON.stringify(r));
      assert.ok(!d[adv].creatures.some(e => e.id === site.id)); assert.ok(d[adv].cimetiere.includes(site.carteId));
      assert.equal(rpgNombreDestructions(d), nb + 1); assert.equal(d[adv].pv, pv); assert.equal(source.pv, vieSource);
      assert.equal(source.activationUtiliseeMatch, true); assert.equal(source.ready, false);
      assert.equal(rpgPeutActiverCapacite(d, cote, source.id), false);
      if (moba) assert.equal(rpgMobaPlacementCoherent(d), true);
    });
  }
}
for (const id of ids) test(`${id} : refuse créatures, Sites alliés et faux attributs de Site sans consommer l’effet`, () => {
  const d = partie(), source = poser(d, 'joueur', id, 0), allie = poser(d, 'joueur', 'forge-des-monnaies-ardentes', 5);
  const creature = poser(d, 'sorcier', 'chien-du-guet', 0), ordinaire = poser(d, 'sorcier', 'chien-du-guet', 1), ennemi = poser(d, 'sorcier', 'forge-des-monnaies-ardentes', 6);
  Object.assign(ordinaire, { site: true, kind: 'site', typeLine: 'Site légendaire' });
  pret(d, 'joueur', source);
  assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', source.id), [ennemi.id]);
  for (const cible of [source, allie, creature, ordinaire, { id: 'absente' }]) {
    const avant = JSON.stringify(d); const r = activer(d, 'joueur', source, cible);
    assert.equal(r.ok, false); assert.equal(JSON.stringify(d), avant);
  }
});
test('activation : attend le prochain tour, puis reste en recharge jusqu’au deuxième', () => {
  const d = partie(), source = poser(d, 'joueur', ids[0]), site = poser(d, 'sorcier', 'forge-des-monnaies-ardentes', 5);
  d.tour = 'joueur'; assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), false);
  assert.equal(activer(d, 'joueur', source, site).raison, 'arrivee-ce-tour');
  rpgFinDeTour(d); rpgFinDeTour(d);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), true);
  assert.ok(activer(d, 'joueur', source, site).ok);
  rpgFinDeTour(d); rpgFinDeTour(d);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), false);
});
test('sans Site légendaire adverse : capacité éteinte et IA ne propose aucun coup', () => {
  const d = partie(), source = poser(d, 'joueur', ids[0]); pret(d, 'joueur', source);
  assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', source.id), []);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), false); assert.equal(choisirActivationIA(d, 'joueur'), null);
});
test('protection ordinaire des Sites inchangée ; les quatorze Sites sont ciblables par les deux spécialistes', () => {
  for (const id of ids) for (const carte of RPG_SITES_LEGENDAIRES) {
    const d = partie(), source = poser(d, 'joueur', id), site = poser(d, 'sorcier', carte.id, 5);
    pret(d, 'joueur', source);
    assert.equal(rpgBlesserCreature(d, 'sorcier', site.id, 999).protegee, true);
    assert.ok(rpgCiblesActivationLegales(d, 'joueur', source.id).includes(site.id));
    assert.ok(activer(d, 'joueur', source, site).ok); assert.ok(d.sorcier.cimetiere.includes(carte.id));
  }
});
test('IA : choisit un Site ennemi légal et préfère un Site déjà éveillé', () => {
  const d = partie(), source = poser(d, 'sorcier', ids[1]), dormant = poser(d, 'joueur', 'forge-des-monnaies-ardentes', 5), eveille = poser(d, 'joueur', 'temple-des-dunes-sans-fin', 6);
  eveille.siteEveille = true; pret(d, 'sorcier', source);
  const choix = choisirActivationIA(d, 'sorcier'); assert.equal(choix.entiteId, source.id); assert.equal(choix.cibleId, eveille.id);
  assert.ok(activer(d, 'sorcier', source, eveille).ok); assert.ok(d.joueur.creatures.includes(dormant));
});
test('PvP : même ciblage par intention et vue inversée', () => {
  const d = partie(), source = poser(d, 'sorcier', ids[0]), site = poser(d, 'joueur', 'forge-des-monnaies-ardentes', 5);
  pret(d, 'sorcier', source);
  const vue = rpgPvpVue(d, 'sorcier');
  assert.deepEqual(rpgCiblesActivationLegales(vue, 'joueur', source.id), [site.id]);
  const r = rpgPvpAppliquer(d, 'sorcier', { type: 'activer', entiteId: source.id, cibleId: site.id });
  assert.ok(r.ok, JSON.stringify(r)); assert.ok(d.joueur.cimetiere.includes(site.carteId));
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'classique'} : flash, sauvegarde et disparition de la source ne rejouent pas l’activation`, () => {
  const d = partie(moba), source = poser(d, 'joueur', ids[0]), site = poser(d, 'sorcier', 'forge-des-monnaies-ardentes', moba ? 0 : 5);
  pret(d, 'joueur', source);
  const r = activer(d, 'joueur', source, site, { differerResolution: true }); assert.equal(r.activationDifferee, true);
  assert.ok(d.sorcier.creatures.includes(site)); assert.equal(source.activationUtiliseeMatch, true);
  rpgBlesserCreature(d, 'joueur', source.id, 999);
  assert.ok(!d.joueur.creatures.includes(source));
  const copie = JSON.parse(JSON.stringify(d)); rpgReglerHasard(copie, () => .99);
  const reprendre = () => moba ? rpgMobaReprendreActivationApresFlash(copie) : rpgReprendreActivationApresFlash(copie);
  assert.ok(reprendre().ok); assert.ok(copie.sorcier.cimetiere.includes(site.carteId));
  const destructions = rpgNombreDestructions(copie);
  assert.equal(reprendre().ok, false); assert.equal(rpgNombreDestructions(copie), destructions);
  if (moba) assert.equal(rpgMobaPlacementCoherent(copie), true);
});
for (const modification of ['absente', 'creature', 'alliee']) test(`résolution : cible devenue ${modification} dissipe sans redirection`, () => {
  const d = partie(), source = poser(d, 'joueur', ids[0]), site = poser(d, 'sorcier', 'forge-des-monnaies-ardentes', 5), autreSite = poser(d, 'sorcier', 'temple-des-dunes-sans-fin', 6);
  pret(d, 'joueur', source); assert.equal(activer(d, 'joueur', source, site, { differerResolution: true }).activationDifferee, true);
  // Simule les sorties / changements de contrôle pendant une réponse.
  if (modification === 'creature') site.carteId = 'chien-du-guet';
  else { d.sorcier.creatures = d.sorcier.creatures.filter(e => e !== site); if (modification === 'alliee') d.joueur.creatures.push(site); }
  const r = rpgReprendreActivationApresFlash(d); assert.equal(r.dissipe, true);
  assert.ok(d.sorcier.creatures.includes(autreSite)); assert.equal(source.activationUtiliseeMatch, true);
});
test('contre-effet : la fenêtre habituelle peut annuler la destruction du Site', () => {
  const d = partie(), source = poser(d, 'joueur', ids[0]), site = poser(d, 'sorcier', 'forge-des-monnaies-ardentes', 5), contreur = poser(d, 'sorcier', 'sonneur-fele', 4);
  contreur.carteId = 'jormungandr'; contreur.contrePrepare = true; contreur.malInvocation = false;
  pret(d, 'joueur', source);
  const r = activer(d, 'joueur', source, site); assert.equal(r.effetEnAttente, true);
  assert.ok(d.sorcier.creatures.includes(site));
  assert.ok(rpgActiverEffetReponse(d, 'sorcier', contreur.id).ok);
  assert.ok(d.sorcier.creatures.includes(site)); assert.equal(d.effetCreatureEnAttente, null);
  assert.equal(source.activationUtiliseeMatch, true);
});
test('passer la réponse détruit le Site sans payer une seconde fois', () => {
  const d = partie(), source = poser(d, 'joueur', ids[0]), site = poser(d, 'sorcier', 'forge-des-monnaies-ardentes', 5), contreur = poser(d, 'sorcier', 'sonneur-fele', 4);
  contreur.carteId = 'jormungandr'; contreur.contrePrepare = true; contreur.malInvocation = false;
  pret(d, 'joueur', source);
  assert.equal(activer(d, 'joueur', source, site).effetEnAttente, true);
  assert.ok(rpgResoudreEffetCreatureEnAttente(d, 'sorcier').ok);
  assert.ok(d.sorcier.cimetiere.includes(site.carteId)); assert.equal(contreur.activationUtiliseeMatch, undefined);
});
test('bouclier général et protection anti-effets restent respectés sans changer l’exception d’éveil', () => {
  for (const protection of ['bouclier', 'protectionSorts']) {
    const d = partie(), source = poser(d, 'joueur', ids[0]), site = poser(d, 'sorcier', 'forge-des-monnaies-ardentes', 5);
    site[protection] = protection === 'bouclier' ? 1 : true; pret(d, 'joueur', source);
    if (protection === 'protectionSorts') {
      assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', source.id), []);
      assert.equal(activer(d, 'joueur', source, site).ok, false);
    } else {
      assert.equal(activer(d, 'joueur', source, site).bouclier, true); assert.equal(site.bouclier, 0);
      assert.equal(source.activationUtiliseeMatch, true);
    }
    assert.ok(d.sorcier.creatures.includes(site));
  }
});
test('la destruction d’un Site éveillé éteint son aura et libère sa case', () => {
  const d = partie(), source = poser(d, 'joueur', ids[1]), ennemi = poser(d, 'sorcier', 'chien-du-guet', 0), site = poser(d, 'sorcier', 'temple-des-dunes-sans-fin', 5);
  const attaqueBase = ennemi.atk; site.heures.restants = 1; d.tour = 'joueur'; rpgFinDeTour(d);
  assert.equal(site.siteEveille, true); assert.equal(ennemi.atk, attaqueBase + 1);
  rpgFinDeTour(d); assert.ok(activer(d, 'joueur', source, site).ok);
  assert.equal(ennemi.atk, attaqueBase); assert.ok(!d.sorcier.creatures.some(e => e.emplacement === 5));
});
test('Conquête : refuse une autre voie et les appels directs sans adaptateur avant tout paiement', () => {
  const d = partie(true), source = poser(d, 'joueur', ids[0]), loin = poser(d, 'sorcier', 'forge-des-monnaies-ardentes', 0, 'right'), legal = poser(d, 'sorcier', 'temple-des-dunes-sans-fin', 0, 'left');
  pret(d, 'joueur', source);
  assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', source.id), [legal.id]);
  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', source.id), [{ cibleId: legal.id }]);
  const avant = JSON.stringify(d); assert.equal(activer(d, 'joueur', source, loin).ok, false); assert.equal(JSON.stringify(d), avant);
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, legal.id).raison, 'adaptateur-voie'); assert.equal(JSON.stringify(d), avant);
});
test('Bimini et Lima sont bien des Sites légendaires et peuvent aussi être détruits', () => {
  for (const id of ['source-de-bimini', 'le-tresor-de-lima']) {
    const d = partie(), source = poser(d, 'joueur', ids[0]), site = poser(d, 'sorcier', id, 5);
    pret(d, 'joueur', source); assert.ok(activer(d, 'joueur', source, site).ok); assert.ok(d.sorcier.cimetiere.includes(id));
  }
});

test('Conquête : le centre conquis partage bien les deux voies latérales pour la destruction', () => {
  const d = partie(true), source = poser(d, 'joueur', ids[0], 0, 'center');
  const gauche = poser(d, 'sorcier', 'forge-des-monnaies-ardentes', 0, 'left');
  const droite = poser(d, 'sorcier', 'temple-des-dunes-sans-fin', 0, 'right');
  pret(d, 'joueur', source);
  assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', source.id), []);
  assert.ok(mobaInfliger(d.moba, 'joueur', 'center', 15).conquered);
  assert.deepEqual(new Set(rpgCiblesActivationLegales(d, 'joueur', source.id)), new Set([gauche.id, droite.id]));
  assert.ok(activer(d, 'joueur', source, droite).ok);
  assert.ok(d.sorcier.creatures.includes(gauche)); assert.equal(rpgMobaPlacementCoherent(d), true);
});
test('une nouvelle présence de la même carte retrouve une capacité neuve après sa mort', () => {
  const d = partie(), source = poser(d, 'joueur', ids[0]), site = poser(d, 'sorcier', 'forge-des-monnaies-ardentes', 5);
  pret(d, 'joueur', source); assert.ok(activer(d, 'joueur', source, site).ok);
  rpgBlesserCreature(d, 'joueur', source.id, 999);
  const nouvelle = poser(d, 'joueur', ids[0]), autreSite = poser(d, 'sorcier', 'temple-des-dunes-sans-fin', 5);
  pret(d, 'joueur', nouvelle); assert.notEqual(nouvelle.id, source.id);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', nouvelle.id), true);
  assert.ok(activer(d, 'joueur', nouvelle, autreSite).ok);
});
