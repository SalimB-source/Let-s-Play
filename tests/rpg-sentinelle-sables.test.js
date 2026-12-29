import { rpgAvancerEvolution, rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgCiblesActivationLegales, rpgActiverCapacite,
  rpgResoudreEffetCreatureEnAttente, rpgReprendreActivationApresFlash, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';

const archere = 'archere-des-remparts-d-ocre';
const sentinelle = 'sentinelle-des-sables';
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: true, rng: () => .9 });
  d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  d.numeroTour = 10; d.premierTour = false;
  for (const cote of ['joueur', 'sorcier']) {
    d[cote].main = []; d[cote].deck = []; d[cote].manaChoixEnAttente = null;
    d[cote].or = 100;
  }
  if (!moba) d.lignes = true;
  return d;
}
function poser(d, cote, carteId, emplacement = 0) {
  d.tour = cote; d[cote].invocationNormaleJouee = false; d[cote].main.push(carteId);
  if (d.moba) { d.moba.creaturesJouees[cote] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[cote] = []; }
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carteId, 'left', emplacement)
    : rpgJouerCreature(d, cote, carteId);
  assert.ok(r.ok, JSON.stringify(r));
  // Ces scénarios couvrent Défi des sables, désormais réservé au N3.
  if (carteId === sentinelle) { rpgAvancerEvolution(cardById(carteId),r.entite); rpgAvancerEvolution(cardById(carteId),r.entite); }
  Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false });
  if (!d.moba) r.entite.emplacement = emplacement;
  return r.entite;
}
function activer(d, cote, source, cible, options = {}) {
  d.tour = cote;
  const r = d.moba ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: cible.id, ...options })
    : rpgActiverCapacite(d, cote, source.id, cible.id, options);
  assert.ok(r.ok, JSON.stringify(r));
  if (r.effetEnAttente) assert.ok(rpgResoudreEffetCreatureEnAttente(d, autre(cote)).ok);
  return r;
}
test('les deux cartes perdent leur arrivée et gardent leurs caractéristiques', () => {
  for (const id of [archere, sentinelle]) {
    const c = cardById(id);
    assert.equal(c.arrivee, undefined);
    assert.doesNotMatch(c.text, /arriv|gagnez 1 or/);
    assert.doesNotMatch(texteActivation(rpgCarteEvolution(c, { niveauEvolution: 3 })), /recharge pendant trois tours/i);
    assert.doesNotMatch(rpgMobaCartePourApercu(c).text, /arriv/);
  }
  const a = cardById(archere), s = cardById(sentinelle);
  assert.deepEqual([a.cost, a.atk, a.def, a.distance, Boolean(a.defenseur)], [3, 2, 4, true, false]);
  assert.deepEqual([s.cost, s.atk, s.def], [4, 3, 3]);
  for (const moba of [false, true]) {
    assert.match(texteActivation(a, { moba }), /2 dégâts.*À distance ciblée/);
    const carteDefi = rpgCarteEvolution(s,{niveauEvolution:3});
    const texteDefi = texteActivation(moba ? rpgMobaCartePourApercu(carteDefi) : carteDefi);
    assert.match(texteDefi, /gagne \+2\/\+2, puis affronte une créature adverse ciblée/);
    if (moba) assert.match(texteDefi, /même colonne physique/);
    else assert.match(texteDefi, /zone d’attaque.*derrière le front/);
  }
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel'} ${cote}`;
  test(`${mode} : aucune arrivée ne donne d’or ni ne blesse l’adversaire`, () => {
    const d = partie(moba), ennemi = poser(d, autre(cote), 'chien-du-guet');
    const avant = d[cote].or;
    const a = poser(d, cote, archere);
    assert.equal(d[cote].or, avant - cardById(archere).cost);
    poser(d, cote, sentinelle, 1);
    assert.equal(ennemi.pv, 2);
    assert.ok(!d.arriveeEnAttente && !d.effetCreatureEnAttente);
    assert.equal(a.activationUtiliseeMatch ?? false, false);
  });
  test(`${mode} : l’Archère inflige exactement 2 dégâts à un tireur`, () => {
    const d = partie(moba), a = poser(d, cote, archere), b = poser(d, autre(cote), 'chien-du-guet');
    Object.assign(b, { distance: true, pv: 5, pvMax: 5, def: 5 });
    assert.ok(rpgCiblesActivationLegales(d, cote, a.id).includes(b.id));
    activer(d, cote, a, b);
    assert.equal(b.pv, 3);
    assert.equal(a.activationUtiliseeMatch, true);
    assert.equal((d.moba ? rpgMobaActiverCapacite(d, cote, a.id, { cibleId: b.id }) : rpgActiverCapacite(d, cote, a.id, b.id)).ok, false);
  });
  test(`${mode} : l’Archère ne vise ni une mêlée ni la seule Attaque ciblée`, () => {
    const d = partie(moba), a = poser(d, cote, archere), b = poser(d, autre(cote), 'chien-du-guet');
    d.tour = cote;
    for (const coupRapide of [false, true]) {
      b.coupRapide = coupRapide;
      assert.ok(!rpgCiblesActivationLegales(d, cote, a.id).includes(b.id));
      const avant = JSON.stringify(d);
      const r = moba ? rpgMobaActiverCapacite(d, cote, a.id, { cibleId: b.id }) : rpgActiverCapacite(d, cote, a.id, b.id);
      assert.equal(r.ok, false);
      assert.equal(JSON.stringify(d), avant);
    }
  });
  test(`${mode} : la Sentinelle N3 devient 7/6 avant le combat et reçoit le coup adverse`, () => {
    const d = partie(moba), a = poser(d, cote, sentinelle), b = poser(d, autre(cote), 'chien-du-guet');
    Object.assign(b, { atk: 3, pv: 8, def: 8, pvMax: 8 });
    activer(d, cote, a, b);
    assert.equal(a.atk, 7);
    assert.equal(a.pvMax, 6);
    assert.equal(a.pv, 3, '6 PV après bonus, puis 3 dégâts de riposte');
    assert.equal(b.pv, 1, 'elle combat déjà avec 7 ATQ');
    assert.equal(a.activationUtiliseeMatch, true);
    rpgFinDeTour(d);
    assert.equal(a.atk, 7, 'le bonus reste pour cette présence en jeu');
    assert.equal(a.pvMax, 6);
  });
  test(`${mode} : les deux combattants meurent simultanément`, () => {
    const d = partie(moba), a = poser(d, cote, sentinelle), b = poser(d, autre(cote), 'chien-du-guet');
    Object.assign(b, { atk: 6, pv: 7, def: 7, pvMax: 7 });
    activer(d, cote, a, b);
    assert.ok(!d[cote].creatures.includes(a));
    assert.ok(!d[autre(cote)].creatures.includes(b));
  });
  test(`${mode} : la cible peut être À distance mais riposte quand même pendant l’affrontement`, () => {
    const d = partie(moba), a = poser(d, cote, sentinelle), b = poser(d, autre(cote), 'chien-du-guet');
    Object.assign(b, { distance: true, atk: 2, pv: 9, def: 9, pvMax: 9 });
    activer(d, cote, a, b);
    assert.equal(a.pv, 4); assert.equal(b.pv, 2);
  });
}

for (const cote of ['joueur', 'sorcier']) test(`Duel ${cote} : la Sentinelle peut affronter le tireur du fond malgré un écran`, () => {
  const d = partie(), a = poser(d, cote, sentinelle), front = poser(d, autre(cote), 'chien-du-guet'), b = poser(d, autre(cote), 'ashigaru-des-braises', 4);
  const loin = poser(d, autre(cote), 'chien-du-guet', 6);
  Object.assign(b, { atk: 2, pv: 8, def: 8, pvMax: 8 });
  assert.ok(rpgCiblesActivationLegales(d, cote, a.id).includes(b.id));
  assert.ok(!rpgCiblesActivationLegales(d, cote, a.id).includes(loin.id));
  activer(d, cote, a, b);
  assert.equal(a.pv, 4); assert.equal(b.pv, 1); assert.equal(front.pv, 2);
});

test('Conquête : le combat de la Sentinelle reste dans sa colonne physique', () => {
  const d = partie(true), a = poser(d, 'joueur', sentinelle), b = poser(d, 'sorcier', 'chien-du-guet'), voisin = poser(d, 'sorcier', 'chien-du-guet', 1);
  d.tour = 'joueur';
  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', a.id), [{ cibleId: b.id }]);
  assert.ok(!rpgCiblesActivationLegales(d, 'joueur', a.id).includes(voisin.id));
});

test('Archère : une cible qui perd À distance pendant la réponse ne reçoit pas les dégâts', () => {
  const d = partie(), a = poser(d, 'joueur', archere), b = poser(d, 'sorcier', 'chien-du-guet');
  b.distance = true; d.tour = 'joueur';
  assert.ok(rpgActiverCapacite(d, 'joueur', a.id, b.id, { differerResolution: true }).ok);
  b.distance = false;
  assert.ok(rpgReprendreActivationApresFlash(d).dissipe);
  assert.equal(b.pv, 2);
});

test('Sentinelle : une cible sortie de sa zone pendant la réponse annule aussi le bonus', () => {
  const d = partie(), a = poser(d, 'joueur', sentinelle), b = poser(d, 'sorcier', 'chien-du-guet');
  d.tour = 'joueur';
  assert.ok(rpgActiverCapacite(d, 'joueur', a.id, b.id, { differerResolution: true }).ok);
  b.emplacement = 6;
  assert.ok(rpgReprendreActivationApresFlash(d).dissipe);
  assert.equal(a.atk, 5); assert.equal(a.pv, 4); assert.equal(b.pv, 2);
});

test('Sentinelle : la source étourdie pendant la réponse ne gagne pas son bonus', () => {
  const d = partie(), a = poser(d, 'joueur', sentinelle), b = poser(d, 'sorcier', 'chien-du-guet');
  d.tour = 'joueur';
  assert.ok(rpgActiverCapacite(d, 'joueur', a.id, b.id, { differerResolution: true }).ok);
  a.etourdissementToursRestants = 1;
  assert.ok(rpgReprendreActivationApresFlash(d).dissipe);
  assert.equal(a.atk, 5); assert.equal(a.pv, 4); assert.equal(b.pv, 2);
});
