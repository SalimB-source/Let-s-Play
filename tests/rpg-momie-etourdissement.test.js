import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgCiblesActivationLegales, rpgActiverCapacite,
  rpgResoudreEffetCreatureEnAttente, rpgReprendreActivationApresFlash, rpgFinDeTour, rpgPeutAttaquer, rpgPeutDefendre, rpgPeutActiverCapacite, rpgActiverEffetReponse, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaPlacementCoherent, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('momie-de-lin', 'vipere-de-verre');

const momie = 'momie-de-lin';
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba = false) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', pvp: true, joueurCouleurs: ['tenebres', 'sable'], sorcierCouleurs: ['tenebres', 'sable'], rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, phase: 'principale', mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { main: [], deck: [], manaChoixEnAttente: null, or: 100 });
  if (!moba) d.lignes = true;
  return d;
}
function poser(d, cote, carteId, emplacement = 0) {
  d.tour = cote; d[cote].invocationNormaleJouee = false; d[cote].main = [carteId];
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const lane = emplacement < 2 ? 'left' : emplacement === 2 ? 'center' : 'right';
  const slot = emplacement < 2 ? emplacement : emplacement === 2 ? 0 : emplacement - 3;
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carteId, lane, slot) : rpgJouerCreature(d, cote, carteId, null, { emplacement });
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false });
  if (!d.moba) r.entite.emplacement = emplacement;
  return r.entite;
}
function activer(d, cote, source, options = {}) {
  d.tour = cote;
  const r = d.moba ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: null, ...options })
    : rpgActiverCapacite(d, cote, source.id, null, options);
  assert.ok(r.ok, JSON.stringify(r));
  if (r.effetEnAttente) assert.ok((d.moba ? rpgMobaPasserEffetCreature : rpgResoudreEffetCreatureEnAttente)(d, autre(cote)).ok);
  return r;
}

test('la Momie garde ses stats, Défenseur et Shabti ; Étreinte de lin devient une zone sans cible', () => {
  const c = cardById(momie);
  assert.deepEqual([c.cost, c.atk, c.def, c.defenseur], [3, 2, 4, true]);
  assert.equal(c.destruction.jeton, 'shabti');
  assert.match(texteActivation(c), /Recharge pendant deux tours de son camp\./);
  assert.equal(c.activation.cible, 'aucune'); assert.equal(c.activation.effet.zoneAttaqueSource, true);
  assert.equal(c.activation.effet.type, 'etourdissement');
  assert.equal(c.activation.prixPv, undefined); assert.equal(c.activation.effet.amount, undefined);
  assert.match(texteActivation(c), /Étourdit toutes les créatures adverses.*zone d’attaque en mêlée.*diagonale.*prochain tour/);
  assert.match(texteActivation(rpgMobaCartePourApercu(c)), /même colonne physique/);
  assert.doesNotMatch(texteActivation(c), /créature adverse ciblée|Payez|dégâts/);
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel/PvP'} ${cote}`;
  test(`${mode} : étourdit toute sa zone, sans dégâts ni soin, sans toucher aux alliés`, () => {
    const d = partie(moba), a = poser(d, cote, momie), allie = poser(d, cote, 'chien-du-guet', 1);
    const front = poser(d, autre(cote), 'chien-du-guet'), diagonale = poser(d, autre(cote), 'chien-du-guet', 1), loin = poser(d, autre(cote), 'chien-du-guet', 3);
    d.tour = cote;
    assert.equal(rpgCiblesActivationLegales(d, cote, a.id), null);
    assert.ok(rpgPeutActiverCapacite(d, cote, a.id));
    if (moba) assert.deepEqual(rpgMobaChoixActivation(d, cote, a.id), [{ cibleId: null }]);
    const hp = moba ? d.moba.lanes.map(l => ({ ...l.hp })) : [d.joueur.pv, d.sorcier.pv];
    activer(d, cote, a);
    assert.equal(front.etourdissementToursRestants, 1);
    assert.equal(diagonale.etourdissementToursRestants, moba ? 0 : 1);
    for (const e of [allie, loin, a]) assert.equal(e.etourdissementToursRestants, 0);
    assert.equal(front.pv, 2); assert.equal(diagonale.pv, 2); assert.equal(allie.pv, 2); assert.equal(a.pv, 4);
    assert.deepEqual(moba ? d.moba.lanes.map(l => l.hp) : [d.joueur.pv, d.sorcier.pv], hp);
    assert.equal(rpgPeutAttaquer(front), false); d.tour = autre(cote);
    assert.equal(rpgPeutDefendre(d, autre(cote), front.id), false);
    d.tour = cote; rpgFinDeTour(d); assert.equal(front.etourdissementToursRestants, 1);
    rpgFinDeTour(d); assert.equal(front.etourdissementToursRestants, 0);
    assert.equal(rpgPeutActiverCapacite(d, cote, a.id), false, 'la charge ne revient pas au prochain tour');
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  for (const defense of ['parade', 'esquive', 'protection']) test(`${mode} : ${defense} protège sa créature de la vague`, () => {
    const d = partie(moba), a = poser(d, cote, momie), b = poser(d, autre(cote), 'chien-du-guet');
    if (defense === 'parade') b.bouclier = 1;
    if (defense === 'esquive') { b.esquiveChance = 1; b.esquiveBaseIncluse = true; }
    if (defense === 'protection') b.protectionSortsContre = ['tenebres'];
    activer(d, cote, a);
    assert.equal(b.etourdissementToursRestants, 0); assert.equal(b.pv, 2);
    if (defense === 'parade') assert.equal(b.bouclier, 0);
    assert.equal(a.activationUtiliseeMatch, true);
  });
  test(`${mode} : l’Infiltration n’évite pas une zone non ciblée`, () => {
    const d = partie(moba), a = poser(d, cote, momie), b = poser(d, autre(cote), 'chien-du-guet'); b.infiltration = true;
    activer(d, cote, a); assert.equal(b.etourdissementToursRestants, 1); assert.equal(b.infiltration, true);
  });
  test(`${mode} : ni les Sites ni les Structures ne sont étourdis`, () => {
    const d = partie(moba), a = poser(d, cote, momie);
    const site = poser(d, autre(cote), 'echoppe-des-dinars');
    activer(d, cote, a); assert.equal(site.etourdissementToursRestants ?? 0, 0); assert.equal(site.pv, 5);
    assert.ok(!d.combatAnimations?.some(e => e.type === 'projectile-combat' && e.source?.entiteId === a.id && e.cible?.entiteId === site.id));
  });
  test(`${mode} : la créature étourdie ne contre-attaque pas la Momie`, () => {
    const d = partie(moba), a = poser(d, cote, momie), b = poser(d, autre(cote), 'chien-du-guet'); b.contreAttaque = true;
    activer(d, cote, a); assert.equal(a.pv, 4); assert.equal(b.etourdissementToursRestants, 1);
  });
  test(`${mode} : l’IA joue la vague sans choisir de cible`, () => {
    const d = partie(moba), a = poser(d, cote, momie); poser(d, autre(cote), 'chien-du-guet'); d.tour = cote;
    const choix = moba ? rpgMobaChoisirActivationIA(d, cote) : choisirActivationIA(d, cote);
    assert.equal(choix?.sourceId ?? choix?.entiteId, a.id); assert.equal(choix?.choix?.cibleId ?? choix?.cibleId ?? null, null);
  });
  test(`${mode} : l’IA ne gaspille pas la vague sur une zone vide`, () => {
    const d = partie(moba), a = poser(d, cote, momie); poser(d, autre(cote), 'chien-du-guet', 3); d.tour = cote;
    assert.equal(moba ? rpgMobaChoisirActivationIA(d, cote) : choisirActivationIA(d, cote), null);
    assert.equal(Boolean(a.activationUtiliseeMatch), false);
  });
}

for (const cote of ['joueur', 'sorcier']) test(`Duel ${cote} : touche les trois cases de mêlée mais pas le fond, même avec À distance`, () => {
  const d = partie(), a = poser(d, cote, momie, 1);
  const front = [0, 1, 2].map(slot => poser(d, autre(cote), 'chien-du-guet', slot));
  const fond = poser(d, autre(cote), 'chien-du-guet', 5);
  a.distance = true;
  activer(d, cote, a);
  assert.deepEqual(front.map(b => b.etourdissementToursRestants), [1, 1, 1]);
  assert.equal(fond.etourdissementToursRestants, 0);
  assert.deepEqual(d.combatAnimations.filter(e => e.type === 'projectile-combat' && e.source?.entiteId === a.id).map(e => e.cible.entiteId).sort(), front.map(b => b.id).sort());
});

test('une parade individuelle n’arrête pas les autres victimes de la vague', () => {
  const d = partie(), a = poser(d, 'joueur', momie);
  const b = poser(d, 'sorcier', 'chien-du-guet'), c = poser(d, 'sorcier', 'chien-du-guet', 1); b.bouclier = 1;
  activer(d, 'joueur', a); assert.equal(b.etourdissementToursRestants, 0); assert.equal(c.etourdissementToursRestants, 1);
});

test('les créatures qui entrent ou sortent de la zone pendant le flash sont relues à la résolution', () => {
  const d = partie(), a = poser(d, 'joueur', momie), b = poser(d, 'sorcier', 'chien-du-guet'), c = poser(d, 'sorcier', 'chien-du-guet', 3);
  d.tour = 'joueur';
  assert.ok(rpgActiverCapacite(d, 'joueur', a.id, null, { differerResolution: true }).ok);
  b.emplacement = 4; c.emplacement = 1;
  assert.ok(rpgReprendreActivationApresFlash(d).ok);
  assert.equal(b.etourdissementToursRestants, 0); assert.equal(c.etourdissementToursRestants, 1);
});

test('la disparition de la Momie ne contre pas sa zone déjà annoncée', () => {
  const d = partie(), a = poser(d, 'joueur', momie), b = poser(d, 'sorcier', 'chien-du-guet'), c = poser(d, 'sorcier', 'chien-du-guet', 1);
  d.tour = 'joueur'; assert.ok(rpgActiverCapacite(d, 'joueur', a.id, null, { differerResolution: true }).ok);
  d.joueur.creatures = [];
  assert.ok(rpgReprendreActivationApresFlash(d).ok);
  assert.equal(b.etourdissementToursRestants, 1); assert.equal(c.etourdissementToursRestants, 1);
});

test('PvP : l’action activer ne demande pas de cible', () => {
  const d = partie(), a = poser(d, 'joueur', momie), b = poser(d, 'sorcier', 'chien-du-guet'); d.tour = 'joueur';
  assert.ok(rpgPvpAppliquer(d, 'joueur', { type: 'activer', capacite: true, entiteId: a.id, cibleId: null }).ok);
  assert.equal(b.etourdissementToursRestants, 1);
});

test('une réponse contre la capacité annule toute la vague', () => {
  const d = partie(), a = poser(d, 'joueur', momie), b = poser(d, 'sorcier', 'chien-du-guet'), c = poser(d, 'sorcier', 'chien-du-guet', 1);
  b.carteId = 'vipere-de-verre'; d.tour = 'joueur';
  assert.ok(rpgActiverCapacite(d, 'joueur', a.id, null, { attendreReponse: true }).effetEnAttente);
  assert.ok(rpgActiverEffetReponse(d, 'sorcier', b.id).ok);
  assert.equal(b.etourdissementToursRestants, 0); assert.equal(c.etourdissementToursRestants, 0); assert.equal(a.activationUtiliseeMatch, true);
});

test('Boualem n’a pas de redirection contre cette zone sans cible', () => {
  const d = partie(), a = poser(d, 'joueur', momie), b = poser(d, 'sorcier', 'chien-du-guet');
  b.carteId = 'boualem'; b.boualemContresortDisponible = true;
  activer(d, 'joueur', a);
  assert.equal(b.etourdissementToursRestants, 1); assert.equal(d.boualemEnAttente ?? null, null);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : une Contre-attaque ayant esquivé répond après la vague`, () => {
  const d = partie(moba), a = poser(d, 'joueur', momie), b = poser(d, 'sorcier', 'chien-du-guet');
  Object.assign(a, { esquiveChance: 0, esquiveBaseIncluse: true });
  Object.assign(b, { contreAttaque: true, atk: 1, esquiveChance: 1, esquiveBaseIncluse: true });
  activer(d, 'joueur', a);
  assert.equal(b.etourdissementToursRestants, 0); assert.equal(a.pv, 3);
});
