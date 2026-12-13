import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgCiblesActivationLegales, rpgActiverCapacite,
  rpgResoudreEffetCreatureEnAttente, rpgReprendreActivationApresFlash, rpgFinDeTour, rpgPeutAttaquer, rpgPeutDefendre, rpgPeutActiverCapacite, rpgReglerHasard, rpgCiblesContresortBoualem, rpgResoudreContresortBoualem } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';

const momie = 'momie-de-lin';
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

test('la Momie garde ses caractéristiques, Défenseur et le Shabti à sa mort', () => {
  const c = cardById(momie);
  assert.deepEqual([c.cost, c.atk, c.def, c.defenseur], [3, 2, 4, true]);
  assert.equal(c.destruction.jeton, 'shabti');
  assert.equal(c.activation.effet.type, 'etourdissement');
  assert.equal(c.activation.prixPv, undefined); assert.equal(c.activation.sortAssocie, undefined);
  assert.equal(c.activation.effet.amount, undefined);
  for (const moba of [false, true]) {
    assert.match(texteActivation(c, { moba }), /Étourdit.*aucune action.*prochain tour/);
    assert.doesNotMatch(texteActivation(c, { moba }), /gagne|Tribut|Payez/);
  }
  assert.match(texteActivation(c), /Étourdit une créature adverse ciblée dans sa zone d’attaque en mêlée.*diagonale/);
  assert.match(texteActivation(rpgMobaCartePourApercu(c)), /en face, dans la même colonne physique/);
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel'} ${cote}`;
  test(`${mode} : étourdissement sans dégâts, sans prix PV ni bonus de l’ancienne Offrande`, () => {
    const d = partie(moba), a = poser(d, cote, momie), b = poser(d, autre(cote), 'chien-du-guet');
    const pvSorcier = d[cote].pv;
    activer(d, cote, a, b);
    assert.equal(b.pv, 2); assert.equal(a.atk, 2); assert.equal(a.pv, 4);
    assert.equal(d[cote].pv, pvSorcier);
    assert.equal(b.etourdissementToursRestants, 1);
    assert.equal(b.gelToursRestants, 0);
    assert.ok(a.activationUtiliseeMatch);
    assert.equal(rpgPeutAttaquer(b), false);
    d.tour = autre(cote);
    assert.equal(rpgPeutDefendre(d, autre(cote), b.id), false);
    d.tour = cote;
    rpgFinDeTour(d);
    assert.equal(b.etourdissementToursRestants, 1);
    rpgFinDeTour(d);
    assert.equal(b.etourdissementToursRestants, 0);
    Object.assign(b, { ready: true, attaquee: false });
    assert.equal(rpgPeutAttaquer(b), true);
  });
  for (const defense of ['parade', 'esquive', 'protection']) test(`${mode} : ${defense} empêche l’étourdissement`, () => {
    const d = partie(moba), a = poser(d, cote, momie), b = poser(d, autre(cote), 'chien-du-guet');
    if (defense === 'parade') b.bouclier = 1;
    if (defense === 'esquive') rpgReglerHasard(d, () => 0);
    if (defense === 'protection') {
      b.protectionSortsContre = ['tenebres'];
      d.tour = cote;
      assert.ok(!rpgCiblesActivationLegales(d, cote, a.id).includes(b.id));
      const avant = JSON.stringify(d);
      const r = moba ? rpgMobaActiverCapacite(d, cote, a.id, { cibleId: b.id }) : rpgActiverCapacite(d, cote, a.id, b.id);
      assert.equal(r.ok, false); assert.equal(JSON.stringify(d), avant); return;
    }
    activer(d, cote, a, b);
    assert.equal(b.etourdissementToursRestants, 0); assert.equal(b.pv, 2);
  });
  test(`${mode} : la cible étourdie ne contre-attaque pas la Momie`, () => {
    const d = partie(moba), a = poser(d, cote, momie), b = poser(d, autre(cote), 'gardien-de-la-porte-ardente');
    activer(d, cote, a, b);
    assert.equal(a.pv, 4); assert.equal(b.pv, 4); assert.equal(b.etourdissementToursRestants, 1);
  });
}

for (const cote of ['joueur', 'sorcier']) test(`Duel ${cote} : uniquement la rangée de mêlée devant la Momie, même équipée À distance`, () => {
  const d = partie(), a = poser(d, cote, momie), front = poser(d, autre(cote), 'chien-du-guet'), diagonale = poser(d, autre(cote), 'chien-du-guet', 1), fond = poser(d, autre(cote), 'ashigaru-des-braises', 4);
  d.tour = cote;
  for (const distance of [false, true]) {
    a.distance = distance;
    const cibles = rpgCiblesActivationLegales(d, cote, a.id);
    assert.deepEqual(new Set(cibles), new Set([front.id, diagonale.id]));
    assert.ok(!cibles.includes(fond.id));
    const avant = JSON.stringify(d);
    assert.equal(rpgActiverCapacite(d, cote, a.id, fond.id).ok, false);
    assert.equal(JSON.stringify(d), avant);
  }
  // La cible À distance est toujours accessible si elle reste dans la mêlée.
  diagonale.distance = true;
  activer(d, cote, a, diagonale);
  assert.equal(diagonale.etourdissementToursRestants, 1);
});

test('Conquête : la Momie ne cible que sa colonne physique, pas toute sa voie', () => {
  const d = partie(true), a = poser(d, 'joueur', momie), b = poser(d, 'sorcier', 'chien-du-guet'), voisin = poser(d, 'sorcier', 'chien-du-guet', 1);
  d.tour = 'joueur';
  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', a.id), [{ cibleId: b.id }]);
  assert.ok(!rpgCiblesActivationLegales(d, 'joueur', a.id).includes(voisin.id));
});

test('une cible qui quitte la zone de mêlée pendant la réponse n’est pas étourdie', () => {
  const d = partie(), a = poser(d, 'joueur', momie), b = poser(d, 'sorcier', 'chien-du-guet');
  d.tour = 'joueur';
  assert.ok(rpgActiverCapacite(d, 'joueur', a.id, b.id, { differerResolution: true }).ok);
  b.emplacement = 4;
  assert.ok(rpgReprendreActivationApresFlash(d).dissipe);
  assert.equal(b.etourdissementToursRestants, 0);
});

test('la disparition de la Momie ne contre pas son effet déjà annoncé', () => {
  const d = partie(), a = poser(d, 'joueur', momie), b = poser(d, 'sorcier', 'chien-du-guet');
  d.tour = 'joueur';
  assert.ok(rpgActiverCapacite(d, 'joueur', a.id, b.id, { differerResolution: true }).ok);
  d.joueur.creatures = [];
  assert.ok(rpgReprendreActivationApresFlash(d).ok);
  assert.equal(b.etourdissementToursRestants, 1); assert.equal(b.pv, 2);
});
