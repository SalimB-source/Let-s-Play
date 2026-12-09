import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { cardById, RPG_MAGIE_CARDS, magieFamille } from '../src/games/rpgCards.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { carteAuVivier } from '../src/games/rpgBoosters.js';
import { texteEffetActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgLancerMagie } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaLancerMagie, rpgMobaPasserSort, rpgMobaActiverEffetReponse, rpgMobaPlacementCoherent, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';

const ID = 'le-dernier-savoir';
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'tenebres'], sorcierCouleurs: ['sable', 'tenebres'], modeMana: 'essai', pvp: true, rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of [d.joueur, d.sorcier]) Object.assign(camp, { or: 100, main: [], deck: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, id = 'gardienne-des-portes-de-sable') {
  const tour = d.tour; d.tour = cote; d[cote].main = [id];
  const res = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', 0) : rpgJouerCreature(d, cote, id);
  assert.ok(res.ok, JSON.stringify(res)); d.tour = tour;
  return res.entite;
}
function preparer(d, cote) {
  d[cote].or = 4; d[cote].main = [ID];
  d.joueur.deck = ['chien-du-guet', 'loup-des-neiges'];
  d.sorcier.deck = ['chien-du-guet', 'loup-des-neiges'];
}
function lancer(d, mode, cote, cibleId, ouvrirReponse = false) {
  return mode === 'Conquête' ? rpgMobaLancerMagie(d, cote, ID, cibleId, null, null, { ouvrirReponse })
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: ID, cibleId })
      : rpgLancerMagie(d, cote, ID, cibleId);
}

test('Le Dernier Savoir : sorcellerie Ténèbres à 4 or, disponible et illustrée', () => {
  const c = cardById(ID);
  assert.ok(RPG_MAGIE_CARDS.includes(c)); assert.ok(carteAuVivier(ID));
  assert.ok(MOBA_CARTES_AUTORISEES.includes(ID));
  assert.equal(c.cost, 4); assert.equal(c.element, 'tenebres');
  assert.equal(magieFamille(c), 'sorcellerie');
  assert.equal(c.effet.piocheControleur, 1);
  assert.match(c.text, /Son contrôleur pioche une carte/);
  assert.equal(texteEffetActivation(c.effet), 'Détruisez une créature ciblée. Son contrôleur pioche une carte.');
  assert.match(cardArt(ID), /cards\/le-dernier-savoir\.jpg/);
  const image = new URL('../public/cards/le-dernier-savoir.jpg', import.meta.url);
  assert.ok(existsSync(image)); assert.ok(statSync(image).size < 260 * 1024);
});

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  for (const alliee of [false, true]) test(`${mode} ${cote} : détruit une créature ${alliee ? 'alliée' : 'adverse'} et fait piocher son contrôleur`, () => {
    const d = partie(mode, cote), controleur = alliee ? cote : autre(cote);
    const cible = poser(d, controleur); cible.pv = cible.pvMax = 100;
    preparer(d, cote);
    const orControleur = d[controleur].or;
    assert.ok(lancer(d, mode, cote, cible.id).ok);
    assert.ok(!d[controleur].creatures.some(e => e.id === cible.id));
    assert.ok(d[controleur].cimetiere.includes(cible.carteId));
    assert.ok(d[controleur].main.includes('loup-des-neiges'));
    assert.equal(d[controleur].deck.length, 1);
    assert.equal(d[autre(controleur)].deck.length, 2, 'pas de pioche à l’autre camp');
    assert.equal(d[cote].cimetiere.filter(id => id === ID).length, 1);
    assert.ok(!d[cote].main.includes(ID));
    assert.equal(d[controleur].or, orControleur - (alliee ? 4 : 0) + 1, 'remboursement habituel du coût 2 de la victime');
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} ${cote} : cible inexistante, manque d’or ou tour adverse ne consomment rien`, () => {
    for (const raison of ['cible', 'or', 'tour']) {
      const d = partie(mode, cote), cible = poser(d, autre(cote)); preparer(d, cote);
      if (raison === 'or') d[cote].or = 3;
      if (raison === 'tour') d.tour = autre(cote);
      const avant = JSON.stringify(d);
      assert.equal(lancer(d, mode, cote, raison === 'cible' ? 'absente' : cible.id).ok, false);
      assert.equal(JSON.stringify(d), avant);
    }
  });
  test(`${mode} ${cote} : bouclier adverse empêche destruction et pioche`, () => {
    const d = partie(mode, cote), cible = poser(d, autre(cote)); cible.bouclier = 1; preparer(d, cote);
    assert.ok(lancer(d, mode, cote, cible.id).ok);
    assert.ok(d[autre(cote)].creatures.some(e => e.id === cible.id));
    assert.equal(d[autre(cote)].deck.length, 2);
    assert.equal(d[cote].or, 0);
  });
}

for (const cote of ['joueur', 'sorcier']) test(`Conquête ${cote} : résolution après sérialisation, paiement et pioche uniques`, () => {
  let d = partie('Conquête', cote); const cible = poser(d, autre(cote)); preparer(d, cote);
  assert.ok(lancer(d, 'Conquête', cote, cible.id, true).sortEnAttente);
  assert.equal(d[cote].or, 0); assert.equal(d[autre(cote)].deck.length, 2);
  d = JSON.parse(JSON.stringify(d));
  assert.ok(rpgMobaPasserSort(d, autre(cote)).ok);
  assert.equal(d[autre(cote)].deck.length, 1);
  const or = d[cote].or;
  assert.equal(rpgMobaPasserSort(d, autre(cote)).ok, false);
  assert.equal(d[autre(cote)].deck.length, 1); assert.equal(d[cote].or, or);
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('Conquête : carte contrée, ni destruction ni pioche, remboursement de 2 or', () => {
  const d = partie('Conquête', 'joueur');
  const cible = poser(d, 'sorcier');
  const contre = poser(d, 'joueur', 'ombre-des-hauts-fonds');
  d.tour = 'sorcier'; preparer(d, 'sorcier');
  assert.ok(lancer(d, 'Conquête', 'sorcier', cible.id, true).sortEnAttente);
  assert.ok(rpgMobaActiverEffetReponse(d, 'joueur', contre.id).ok);
  assert.ok(d.sorcier.creatures.some(e => e.id === cible.id));
  assert.equal(d.sorcier.deck.length, 2); assert.equal(d.joueur.deck.length, 2);
  assert.equal(d.sorcier.or, 2);
});

test('la destruction ne dépend pas du coût ou de la défense de la victime et accepte un deck vide', () => {
  const d = partie('Duel', 'joueur'), cible = poser(d, 'sorcier');
  Object.assign(cible, { carteId: 'leviathan', name: 'Léviathan', pv: 100, pvMax: 100 });
  preparer(d, 'joueur'); d.sorcier.deck = [];
  assert.ok(lancer(d, 'Duel', 'joueur', cible.id).ok);
  assert.ok(d.sorcier.cimetiere.includes('leviathan'));
  assert.equal(d.sorcier.main.length, 0);
});

test('un jeton détruit fait aussi piocher son contrôleur', () => {
  const d = partie('Duel', 'joueur'), cible = poser(d, 'sorcier');
  Object.assign(cible, { carteId: 'shabti', name: 'Shabti', jeton: true });
  preparer(d, 'joueur');
  assert.ok(lancer(d, 'Duel', 'joueur', cible.id).ok);
  assert.ok(!d.sorcier.creatures.includes(cible));
  assert.deepEqual(d.sorcier.main, ['loup-des-neiges']);
});

test('Conquête : une cible disparue pendant la fenêtre de réponse ne fait pas piocher', () => {
  const d = partie('Conquête', 'joueur'), cible = poser(d, 'sorcier'); preparer(d, 'joueur');
  assert.ok(lancer(d, 'Conquête', 'joueur', cible.id, true).sortEnAttente);
  // La disparition est simulée entre l’annonce et sa résolution.
  d.sorcier.creatures = [];
  for (const voie of d.moba.lanes) voie.slots.sorcier = voie.slots.sorcier.map(id => id === cible.id ? null : id);
  assert.ok(rpgMobaPasserSort(d, 'sorcier').ok);
  assert.equal(d.sorcier.deck.length, 2); assert.equal(d.joueur.deck.length, 2);
  assert.ok(rpgMobaPlacementCoherent(d));
});
