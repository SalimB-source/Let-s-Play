import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgBlesserCreature, rpgResoudreArriveeCiblee, rpgResoudreDestructionCiblee, rpgCiblesDestructionLegales, rpgCibleArriveeAPortee } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaCiblesDestruction, rpgMobaResoudreArrivee, rpgMobaResoudreDestruction } from '../src/games/rpgMobaLocal.js';
import { mobaRetirer } from '../src/games/rpgMoba.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('guetteuse-des-marees', 'valkyrie-des-glaces');

function scene(mode) {
  const moba = mode === 'conquete';
  const duel = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', lignes: !moba, joueurCouleurs: ['braise', 'sable'], sorcierCouleurs: ['braise', 'sable'], pvp: mode === 'pvp', rng: () => .99 });
  Object.assign(duel, { numeroTour: 20, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true }, phase: 'principale' });
  for (const cote of ['joueur', 'sorcier']) Object.assign(duel[cote], { or: 100, mana: { braise: 50, sable: 50, neige: 50, eau: 50, tenebres: 50 }, manaChoixEnAttente: false });
  const poser = (cote, id, slot, defer = false) => {
    duel.tour = cote; duel[cote].main = [id]; duel[cote].invocationNormaleJouee = false;
    if (moba) duel.moba.creaturesJouees[cote] = false;
    const r = moba ? rpgMobaJouerCreature(duel, cote, id, slot < 2 ? 'left' : 'right', slot < 2 ? slot : slot - 3)
      : rpgJouerCreature(duel, cote, id, null, { emplacement: slot, cibleDifferee: defer });
    assert.ok(r.ok, JSON.stringify(r)); return r.entite;
  };
  return { duel, poser, moba };
}
for (const mode of ['classique', 'pvp', 'conquete']) {
  test(`${mode}: arrivée ciblée limitée et choix non valide refusé`, () => {
    const { duel, poser, moba } = scene(mode);
    const proche = poser('sorcier', 'chien-du-guet', 0);
    const loin = poser('sorcier', 'chien-du-guet', moba ? 1 : 3);
    const source = poser('joueur', 'tour-de-braise', 0, true);
    assert.ok(duel.arriveeEnAttente, JSON.stringify({ source, proche, loin, log: duel.log.slice(-6) }));
    assert.equal(rpgCibleArriveeAPortee(duel, 'joueur', proche), true);
    assert.equal(rpgCibleArriveeAPortee(duel, 'joueur', loin), false);
    const resoudre = id => moba ? rpgMobaResoudreArrivee(duel, 'joueur', id) : mode === 'pvp' ? rpgPvpAppliquer(duel, 'joueur', { type: 'resoudre-arrivee', cibleId: id }) : rpgResoudreArriveeCiblee(duel, 'joueur', id);
    const r = resoudre(loin.id); assert.equal(r.ok, false, JSON.stringify(r));
    assert.ok(duel.arriveeEnAttente);
    assert.ok(resoudre(proche.id).ok);
    assert.equal(duel.joueur.creatures.find(e => e.id === source.id)?.emplacement, 0);
  });
  test(`${mode}: la mort conserve la position et ne cible que les créatures à portée`, () => {
    const { duel, poser, moba } = scene(mode);
    const proche = poser('sorcier', 'chien-du-guet', 0);
    const loin = poser('sorcier', 'chien-du-guet', moba ? 1 : 3);
    const source = poser('joueur', 'ghul-des-cendres', 0);
    rpgBlesserCreature(duel, 'joueur', source.id, 1);
    if (moba) mobaRetirer(duel.moba, 'joueur', source.id);
    assert.ok(duel.destructionsEnAttente?.length, JSON.stringify({ source, proche, loin, log: duel.log.slice(-6) }));
    const ids = rpgCiblesDestructionLegales(duel).map(e => e.id);
    assert.deepEqual(ids, [proche.id]);
    if (moba) assert.deepEqual(rpgMobaCiblesDestruction(duel, 'joueur'), ids);
    const resoudre = id => moba ? rpgMobaResoudreDestruction(duel, 'joueur', id) : mode === 'pvp' ? rpgPvpAppliquer(duel, 'joueur', { type: 'resoudre-destruction', cibleId: id }) : rpgResoudreDestructionCiblee(duel, 'joueur', id);
    assert.equal(resoudre(loin.id).ok, false); assert.ok(duel.destructionsEnAttente?.length);
    assert.ok(resoudre(proche.id).ok);
  });
}

for (const mode of ['classique', 'pvp', 'conquete']) {
  test(`${mode}: un effet d'arrivée allié n'atteint pas une cible lointaine`, () => {
    const { duel, poser, moba } = scene(mode);
    const proche = poser('joueur', 'chien-du-guet', 1);
    const loin = poser('joueur', 'chien-du-guet', 3);
    poser('joueur', 'faiseur-de-passage', 0, true);
    assert.ok(duel.arriveeEnAttente);
    assert.equal(rpgCibleArriveeAPortee(duel, 'joueur', proche), true);
    assert.equal(rpgCibleArriveeAPortee(duel, 'joueur', loin), false);
    const result = moba ? rpgMobaResoudreArrivee(duel, 'joueur', loin.id)
      : mode === 'pvp' ? rpgPvpAppliquer(duel, 'joueur', { type: 'resoudre-arrivee', cibleId: loin.id })
        : rpgResoudreArriveeCiblee(duel, 'joueur', loin.id);
    assert.equal(result.ok, false);
    assert.ok(duel.arriveeEnAttente);
  });
  test(`${mode}: aucun choix de mort ne reste ouvert sans cible à portée`, () => {
    const { duel, poser, moba } = scene(mode);
    poser('sorcier', 'chien-du-guet', moba ? 1 : 3);
    const source = poser('joueur', 'ghul-des-cendres', 0);
    rpgBlesserCreature(duel, 'joueur', source.id, 1);
    assert.equal(duel.destructionsEnAttente?.length ?? 0, 0);
  });
}

test('la désignation directe hors de portée est refusée avant paiement', () => {
  const { duel, poser } = scene('classique');
  const loin = poser('sorcier', 'chien-du-guet', 3);
  duel.tour = 'joueur'; duel.joueur.main = ['tour-de-braise'];
  const avant = JSON.stringify(duel);
  const result = rpgJouerCreature(duel, 'joueur', 'tour-de-braise', loin.id, { emplacement: 0 });
  assert.equal(result.ok, false); assert.equal(result.raison, 'portee');
  assert.equal(JSON.stringify(duel), avant);
});

test('une arrivée sans cible en portée ne bloque pas la pose', () => {
  const { duel, poser } = scene('classique');
  poser('sorcier', 'chien-du-guet', 3);
  poser('joueur', 'tour-de-braise', 0, true);
  assert.ok(!duel.arriveeEnAttente);
});

test('la réponse revalide la portée sans effacer la position de la source morte', async () => {
  const { duel, poser } = scene('pvp');
  const cible = poser('sorcier', 'chien-du-guet', 0);
  const source = poser('joueur', 'ghul-des-cendres', 0);
  rpgBlesserCreature(duel, 'joueur', source.id, 1);
  const mort = duel.destructionsEnAttente.shift();
  assert.equal(mort.sourceMort.emplacement, 0);
  duel.effetCreatureEnAttente = { type: 'destruction', cote: 'joueur', carteId: mort.carteId, entiteId: source.id, cibleId: cible.id, sourceMort: mort.sourceMort };
  cible.emplacement = 3;
  const { rpgResoudreEffetCreatureEnAttente } = await import('../src/games/rpgDuel.js');
  assert.equal(rpgResoudreEffetCreatureEnAttente(duel, 'sorcier').dissipe, true);
  assert.equal(cible.pv, cible.pvMax);
});

test('la vue PvP retourne aussi le camp de la position sauvegardée du mort', async () => {
  const { duel, poser } = scene('pvp');
  const cible = poser('sorcier', 'chien-du-guet', 0);
  const source = poser('joueur', 'ghul-des-cendres', 0);
  source.campPose = 'sorcier'; cible.emplacement = 1;
  rpgBlesserCreature(duel, 'joueur', source.id, 1);
  assert.equal(rpgCiblesDestructionLegales(duel)[0].id, cible.id);
  const { rpgPvpVue } = await import('../src/games/rpgPvp.js');
  const vue = rpgPvpVue(duel, 'sorcier');
  assert.equal(vue.destructionsEnAttente[0].sourceMort.campPose, 'joueur');
  assert.equal(rpgCiblesDestructionLegales(vue)[0].id, cible.id);
});

test('Conquête : l’IA choisit une cible à portée et peut la résoudre', async () => {
  const { duel, poser } = scene('conquete');
  const proche = poser('joueur', 'chien-du-guet', 0);
  const loin = poser('joueur', 'chien-du-guet', 1);
  loin.atk = 30;
  poser('sorcier', 'tour-de-braise', 0, true);
  const { rpgMobaChoisirArriveeIA } = await import('../src/games/rpgMobaAI.js');
  assert.equal(rpgMobaChoisirArriveeIA(duel, 'sorcier'), proche.id);
  assert.ok(rpgMobaResoudreArrivee(duel, 'sorcier', proche.id).ok);
});

for (const mode of ['classique', 'pvp', 'conquete']) {
  test(`${mode}: soins ciblés et exil temporaire respectent la portée`, () => {
    for (const card of ['volva-soigneuse', 'guetteuse-des-marees']) {
      const { duel, poser, moba } = scene(mode);
      const proche = poser('joueur', 'chien-du-guet', 1);
      const loin = poser('joueur', 'chien-du-guet', 3);
      const source = poser('joueur', card, 0, true);
      assert.ok(duel.arriveeEnAttente, card);
      assert.ok(rpgCibleArriveeAPortee(duel, 'joueur', proche), card);
      assert.equal(rpgCibleArriveeAPortee(duel, 'joueur', loin), false, card);
      if (card === 'volva-soigneuse') assert.ok(rpgCibleArriveeAPortee(duel, 'joueur', source));
      const r = moba ? rpgMobaResoudreArrivee(duel, 'joueur', loin.id) : rpgResoudreArriveeCiblee(duel, 'joueur', loin.id);
      assert.equal(r.ok, false, card);
    }
  });
}

test('les anciennes attentes de mort sans position restent résolubles', () => {
  const { duel, poser } = scene('classique');
  const cible = poser('sorcier', 'chien-du-guet', 3);
  duel.destructionsEnAttente = [{ cote: 'joueur', carteId: 'ghul-des-cendres' }];
  assert.deepEqual(rpgCiblesDestructionLegales(duel).map(e => e.id), [cible.id]);
  assert.ok(rpgResoudreDestructionCiblee(duel, 'joueur', cible.id).ok);
});

test('un effet de zone d’arrivée frappe aussi une créature éloignée', async () => {
  const { duel, poser } = scene('classique');
  const cible = poser('sorcier', 'chien-du-guet', 3);
  const source = poser('joueur', 'chien-du-guet', 0);
  source.carteId = 'valkyrie-des-glaces';
  duel.effetCreatureEnAttente = { type: 'arrivee', cote: 'joueur', carteId: source.carteId, entiteId: source.id, cibleId: null,
    sourceArrivee: { id: source.id, carteId: source.carteId, emplacement: 0 } };
  const { rpgResoudreEffetCreatureEnAttente } = await import('../src/games/rpgDuel.js');
  assert.ok(rpgResoudreEffetCreatureEnAttente(duel, 'sorcier').ok);
  assert.equal(cible.pv, cible.pvMax - 1);
});
