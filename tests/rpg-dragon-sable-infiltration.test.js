import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { cardById, RPG_DECKS_PRECONSTRUITS, rpgValiderDeck } from '../src/games/rpgCards.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { RPG_DECKS_DEBUTANTS } from '../src/games/rpgDecksDebutants.js';
import { RPG_DECKS_VERSION } from '../src/games/rpgDecksVersion.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { pastillesPourCarte, EFFET_DEFINITIONS } from '../src/games/effetIcons.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgLancerMagie, rpgFinDeTour, rpgActiverCapacite, rpgPeutActiverCapacite, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaLancerMagie, rpgMobaActiverCapacite, rpgMobaResoudreRecherche, rpgMobaValiderDeck, MOBA_DECKS } from '../src/games/rpgMobaLocal.js';
import { rpgCibleSortVisible } from '../src/games/rpgInfiltration.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('scalde-des-runes');

const DRAGON = 'dragon-des-sables';
function partie(mode = 'Duel', side = 'joueur') {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['sable', 'braise'], modeMana: 'essai', lignes: mode !== 'Conquête', rng: () => .99 });
  Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, manaChoixEnAttente: false, main: [], deck: Array(15).fill('chien-du-guet') });
  return d;
}
function poser(d, side, id = DRAGON, slot = 0, lane = 'left') {
  const tour = d.tour; d.tour = side; d[side].main.push(id); d[side].invocationNormaleJouee = false;
  if (d.moba) { d.moba.creaturesJouees[side] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[side] = []; }
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, lane, slot) : rpgJouerCreature(d, side, id, null, { emplacement: slot });
  assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`); d.tour = tour; return r.entite;
}
function lancer(d, mode, side, id, cibleId = null, secondaire = null) {
  d[side].main.push(id);
  return mode === 'Conquête' ? rpgMobaLancerMagie(d, side, id, cibleId, null, null, { cibleSecondaireId: secondaire })
    : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: id, cibleId, cibleAllieeId: secondaire })
      : rpgLancerMagie(d, side, id, cibleId, secondaire);
}
function activer(d, mode, side, source) {
  return mode === 'Conquête' ? rpgMobaActiverCapacite(d, side, source.id, { cibleId: null })
    : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'activer', capacite: true, entiteId: source.id })
      : rpgActiverCapacite(d, side, source.id, null);
}
function pret(e) { e.ready = true; e.malInvocation = false; }

test('Dragon des sables : 5/3 pour 5, Envol, Butin, Infiltration et réanimation plafonnée à 4', () => {
  const c = cardById(DRAGON);
  assert.deepEqual([c.element, c.cost, c.atk, c.def, c.envol, c.butin, c.infiltration], ['sable', 5, 5, 3, true, true, true]);
  assert.deepEqual(c.activation.effet, { type: 'reanimation', coutMax: 4 });
  assert.match(texteActivation(c), /créature de coût 4 ou moins choisie dans votre cimetière/);
  assert.deepEqual(pastillesPourCarte(c).map(p => p.cle).sort(), ['butin', 'envol', 'infiltration']);
  assert.match(cardArt(DRAGON), /dragon-des-sables\.jpg/);
  assert.ok(statSync(new URL('../public/cards/dragon-des-sables.jpg', import.meta.url)).size < 260 * 1024);
});
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : pas de cible admissible, aucune activation ; attend le prochain tour`, () => {
    const d = partie(mode, side), dragon = poser(d, side); d[side].cimetiere = ['chien-du-guet'];
    assert.equal(activer(d, mode, side, dragon).ok, false); assert.equal(dragon.activationUtiliseeMatch, undefined);
    pret(dragon); d[side].cimetiere = [DRAGON, 'rapport-du-greffier'];
    const avant = JSON.stringify(d); assert.equal(activer(d, mode, side, dragon).ok, false); assert.equal(JSON.stringify(d), avant);
  });
  test(`${mode} ${side} : la réanimation déclenche bien l’arrivée de la créature`, () => {
    const d = partie(mode, side), dragon = poser(d, side); pret(dragon); d[side].cimetiere = ['scalde-des-runes'];
    assert.ok(activer(d, mode, side, dragon).ok);
    const n = d[side].main.length, index = rpgCartesRenfortChoisi(d, side)[0].index;
    const r = d.moba ? rpgMobaResoudreRecherche(d, side, 'scalde-des-runes', index) : rpgResoudreRenfortChoisi(d, side, index);
    assert.ok(r.ok, JSON.stringify(r)); assert.equal(d[side].main.length, n + 1);
  });
}

for (const mode of ['Duel', 'Conquête']) {
  test(`${mode} : les deux cibles du Défi du Jarl respectent Infiltration`, () => {
    for (const cache of ['champion', 'adverse']) {
      const d = partie(mode), champion = poser(d, 'joueur', cache === 'champion' ? DRAGON : 'drake-des-marees'), cible = poser(d, 'sorcier', cache === 'adverse' ? DRAGON : 'drake-des-marees');
      const or = d.joueur.or; const r = lancer(d, mode, 'joueur', 'defi-du-jarl', cible.id, champion.id);
      assert.equal(r.ok, false); assert.equal(d.joueur.or, or); assert.equal(champion.pv, cardById(champion.carteId).def);
    }
  });
  test(`${mode} IA : une réanimation disponible est proposée sans modifier la partie`, () => {
    const d = partie(mode, 'sorcier'), dragon = poser(d, 'sorcier'); pret(dragon); d.sorcier.cimetiere = ['gardien-des-sept-sceaux'];
    const avant = JSON.stringify(d), choix = d.moba ? rpgMobaChoisirActivationIA(d) : choisirActivationIA(d, 'sorcier');
    assert.equal(JSON.stringify(d), avant); assert.equal(choix?.sourceId ?? choix?.entiteId, dragon.id);
  });
}

test('Infiltration imprimée, temporaire ou fournie par une arme utilise le même interdit ; l’équipement n’est pas un sort', () => {
  for (const origine of ['imprimee', 'temporaire', 'arme']) {
    const d = partie(), cible = poser(d, 'joueur', origine === 'imprimee' ? DRAGON : 'chien-du-guet');
    if (origine === 'temporaire') { cible.infiltration = true; cible.infiltrationTour = true; }
    if (origine === 'arme') { d.joueur.main.push('takouba-des-pistes'); assert.ok(rpgJouerArme(d, 'joueur', 'takouba-des-pistes', cible.id).ok); }
    assert.equal(rpgCibleSortVisible(cible), false);
    assert.equal(lancer(d, 'Duel', 'joueur', 'essor-des-dragons', cible.id).ok, false);
    d.joueur.main.push('sandales-de-tislit'); assert.ok(rpgJouerArme(d, 'joueur', 'sandales-de-tislit', cible.id).ok);
    if (origine !== 'arme') assert.equal(rpgCibleSortVisible(cible), false);
  }
});
test('interfaces et glossaire annoncent la règle et ne surlignent plus les infiltrés pour les sorts', () => {
  assert.match(EFFET_DEFINITIONS.infiltration, /Ne peut pas être ciblée par des sorts/);
  assert.doesNotMatch(EFFET_DEFINITIONS.infiltration, /Les sorts et effets restent possibles/);
  for (const file of ['RpgDuelPage.jsx', 'RpgMobaBoard.jsx']) {
    const code = readFileSync(new URL(`../src/games/${file}`, import.meta.url), 'utf8');
    assert.match(code, /rpgCibleSortVisible\((?:entite|entity)\)/);
    assert.doesNotMatch(code, /Les magies et effets ne sont pas masqués/);
  }
});
for (const deck of RPG_DECKS_DEBUTANTS) test(`${deck.id} : un dragon principal au plus, 20 cartes, couleurs et quotas conservés`, () => {
  const dragons = deck.cardIds.map(cardById).filter(c => /Créature — (Dragon|Drake)$/.test(c.typeLine));
  if (deck.id === 'preconstruit-depart-sable') assert.equal(dragons.length, 0, 'le paquet Sable n’a plus de dragon');
  else { assert.equal(dragons.length, 1); assert.equal(dragons[0].element, deck.elements[0]); assert.equal(deck.boxArt, dragons[0].id); }
  assert.equal(deck.cardIds.length, 20); assert.ok(rpgValiderDeck(deck.cardIds).ok); assert.ok(rpgMobaValiderDeck(deck).ok);
  assert.equal(RPG_DECKS_PRECONSTRUITS, RPG_DECKS_DEBUTANTS); assert.equal(MOBA_DECKS, RPG_DECKS_DEBUTANTS); assert.equal(RPG_DECKS_VERSION, 1);
});

for (const deck of RPG_DECKS_THEMATIQUES) test(`${deck.id} : la liste thématique conserve exactement un dragon de sa couleur principale`, () => {
  const dragons = deck.cardIds.map(cardById).filter(c => /Créature — (Dragon|Drake)$/.test(c.typeLine));
  if (deck.id === 'sable') assert.equal(dragons.length, 0, 'la liste Sable n’a plus de dragon');
  else { assert.equal(dragons.length, 1); assert.equal(dragons[0].element, deck.elements[0]); }
  assert.equal(deck.cardIds.length, 20); assert.ok(rpgValiderDeck(deck.cardIds).ok); assert.ok(rpgMobaValiderDeck(deck).ok);
});
test('une nouvelle présence réinitialise la réanimation et Infiltration, contrairement à un simple changement de tour', () => {
  const d = partie(), dragon = poser(d, 'joueur'); pret(dragon); d.joueur.cimetiere = ['chien-du-guet'];
  assert.ok(rpgActiverCapacite(d, 'joueur', dragon.id).ok);
  assert.ok(rpgResoudreRenfortChoisi(d, 'joueur', 0).ok);
  d.joueur.cimetiere.push('chien-du-guet');
  rpgFinDeTour(d); rpgFinDeTour(d);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', dragon.id), false);
  rpgBlesserCreature(d, 'joueur', dragon.id, 100);
  const revenue = poser(d, 'joueur'); pret(revenue);
  assert.notEqual(revenue.id, dragon.id); assert.equal(revenue.infiltration, true);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', revenue.id), true);
});
