import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { cardById, RPG_CREATURE_CARDS, RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { effetsEpuisesPourEntite } from '../src/games/effetIcons.js';
import { retoursAuDeckInvocation } from '../src/games/rpgInvocation.js';
import {
  rpgActiverCapacite,
  rpgAttaquerSorcier,
  rpgFinDeTour,
  rpgJouerCreature,
  rpgNouveauDuel,
  rpgPeutActiverCapacite,
} from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';

/** Une créature À distance porte toujours l'arc et n'a aucune chance cachée de
 *  brûler, geler, étourdir, prendre un butin ou transférer la vie. */

function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

function duel({ rng = () => 0.1, joueurDeck = [], sorcierDeck = [] } = {}) {
  const d = rpgNouveauDuel({ joueurDeck, sorcierDeck, rng });
  for (const cote of ['joueur', 'sorcier']) {
    d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((element) => [element, 10]));
  }
  return d;
}

function poser(d, cote, id) {
  const tour = d.tour;
  d.tour = cote;                 // la pose est légale au tour de son camp
  quotaLibre(d, cote);           // une invocation normale par tour : le test en pose plusieurs
  d[cote].main.push(id);
  // Le prix d'une invocation de coût 5+ est un retour de cartes de la main au
  // deck : le test avance des Gerboises comme monnaie.
  const retourIds = [];
  for (let i = 0; i < retoursAuDeckInvocation(cardById(id)); i++) {
    d[cote].main.push('gerboise-des-ruines');
    retourIds.push('gerboise-des-ruines');
  }
  const resultat = rpgJouerCreature(d, cote, id, null, retourIds.length ? { retourIds } : {});
  d.tour = tour;
  assert.equal(resultat.ok, true, `${id} entre en jeu : ${resultat.raison}`);
  resultat.entite.ready = true;
  resultat.entite.malInvocation = false;
  return resultat.entite;
}

test('aucune fiche À distance ne garde de chance de geler ou d’étourdir', () => {
  const tireurs = RPG_CREATURE_CARDS.filter((carte) => carte.distance);
  assert.ok(tireurs.length > 30);
  for (const carte of tireurs) {
    assert.equal(carte.gelCombatChance, undefined, carte.id);
    assert.equal(carte.activation?.effet?.gelChance, undefined, carte.id);
    assert.equal(carte.activation?.effet?.etourdissementChance, undefined, carte.id);
    assert.doesNotMatch(carte.text, /chances (?:de geler|d’être (?:gelée|étourdie))/u, carte.id);
  }
});

/** Une partie jouable : or, tour et mulligan réglés, tous les jets réussis. */
function partieEnOr() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true, rng: () => 0 });
  Object.assign(d, { numeroTour: 8, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { or: 50, main: [], manaChoixEnAttente: false });
  return d;
}

test('un jet favorable ne brûle, ne gèle et n’étourdit plus la cible d’un tir', () => {
  for (const id of ['tengu-du-mont-ardent', 'scalde-des-runes', 'archere-viking-du-givre']) {
    const d = partieEnOr();
    const cible = poser(d, 'sorcier', 'dune-marchante');
    Object.assign(cible, { atk: 0, pv: 20, pvMax: 20, def: 20 });
    const tireur = poser(d, 'joueur', id);
    d.tour = 'joueur';
    assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', tireur.id, cible.id).ok, id);
    assert.ok(rpgResoudreAttaqueIndividuelleClassique(d, 'joueur').ok, id);
    assert.ok(cible.pv < 20, `${id} touche sa cible`);
    assert.equal(cible.brulure, false, id);
    assert.equal(cible.gelToursRestants ?? 0, 0, id);
    assert.equal(cible.etourdissementToursRestants ?? 0, 0, id);
  }
});

test('un jet favorable ne donne plus ni butin ni transfert de vie', () => {
  for (const id of ['guetteur-du-beffroi', 'scribe-des-feuillets']) {
    const d = partieEnOr();
    const tireur = poser(d, 'joueur', id);
    d.tour = 'joueur';
    const avant = { or: d.joueur.or, pv: d.joueur.pv, adverse: d.sorcier.pv };
    assert.ok(rpgAttaquerSorcier(d, 'joueur', tireur.id).ok, id);
    assert.equal(d.sorcier.pv, avant.adverse - tireur.atk, id);
    assert.equal(d.joueur.pv, avant.pv, id);
    assert.equal(d.joueur.or, avant.or, id);
  }
});

test('l’arc est la seule icône À distance, posée au-dessus de l’attaque', () => {
  const icone = readFileSync(new URL('../src/games/RpgCardStatIcon.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/games/rpg-carte-moderne.css', import.meta.url), 'utf8');
  assert.match(icone, /data-stat-icon=\{arc \? 'arc' : type\}/u);
  assert.match(css, /\.rpg-stat-icon\[data-stat-arc\]\s*\{[^}]*bottom: calc\(100% \+/u);
});

test('un effet activé dépensé grise la créature et ferme le bouton', () => {
  const d = duel({ rng: () => 0.9 });
  const eirik = poser(d, 'joueur', 'eirik-du-premier-serment');
  const carte = cardById('eirik-du-premier-serment');
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', eirik.id), true);
  assert.deepEqual(effetsEpuisesPourEntite(carte, eirik), []);
  assert.equal(rpgActiverCapacite(d, 'joueur', eirik.id).ok, true);
  assert.equal(eirik.activationUtiliseeCeTour, true);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', eirik.id), false, 'plus rien à proposer ce tour');
  assert.equal(rpgActiverCapacite(d, 'joueur', eirik.id).raison, 'deja-activee');
  assert.deepEqual(effetsEpuisesPourEntite(carte, eirik), ['activation'], 'la fiche le dit au survol');
  rpgFinDeTour(d);
  rpgFinDeTour(d); // le tour du joueur revient, mais l'effet reste dépensé
  assert.equal(eirik.activationUtiliseeCeTour, false);
  assert.equal(eirik.activationUtiliseeMatch, true);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', eirik.id), false);
});

test('la table grise la peinture et détache le menu d’effet du rognage', () => {
  const jsx = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  // La table accueille le menu hors du cadre et des piles rognées.
  assert.match(jsx, /closest\('\.card-table'\)/u);
  assert.match(jsx, /createPortal\(/u);
  assert.match(css, /\.rpg-card__effet-menu\s*\{[^}]*z-index:\s*44/u);
  // L'éclair a sa propre boîte dans le bouton : il ne peut plus être rogné.
  assert.match(jsx, /className="rpg-card__effet-btn rpg-card__effet-btn--effet"/u);
  assert.match(jsx, /<span className="rpg-activation-bolt" aria-hidden="true">⚡<\/span>/u);
  assert.match(css, /\.rpg-card__effet-btn \.rpg-activation-bolt\s*\{[^}]*line-height:\s*1/u);
  // Effet activé dépensé : la créature grise, ses chiffres restent lisibles.
  assert.match(jsx, /activationEpuisee \? 'is-activation-epuisee' : ''/u);
  assert.match(css, /\.rpg-card\.is-activation-epuisee \.rpg-card__img\s*\{[^}]*grayscale\(/u);
  assert.match(jsx, /rpgTexteRechargeActivation\(activationRechargeToursRestants\)/u);
});
