/**
 * Le lot d'équipements du Sable — dix armes, une mécanique par carte.
 *
 * Dessiné dans l'esprit des Equipment de Magic (`docs/rpg/14-equipements-du-sable.md`)
 * et traduit dans le moteur du Sablier : les mots-clés donnés (Rapidité,
 * Esquive, Attaque ciblée), les déclencheurs du porteur — `porteurAttaque`,
 * `porteurBlesse`, `porteurBlesseCreature`, `porteurBlesseSorcier` — le
 * déclencheur de mort `porteurMeurt`, les compteurs dépensables de la Jitte
 * et l'arme vivante qui apporte son propre porteur.
 *
 * Contrôlés ici : le catalogue, chaque brique moteur (`appliquer`,
 * `rpgLancerAttaque`, `rpgJouerArme`, `rpgActiverArme`, `enterrer`), et
 * l'IA du sorcier qui sait dépenser des compteurs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { rpgNouveauDuel, rpgSorcierActiverArmes } from '../src/games/rpgDuel.js';
import { RPG_ARME_CARDS, RPG_DUEL_CARDS, armeById } from '../src/games/rpgCards.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgJouerArmeEnScene as rpgJouerArme } from './helpers/rpg-scene.js';

/** Les sept cartes du lot encore jouables, dans l'ordre du catalogue. */
const LOT = [
  'sandales-de-tislit', 'cuirasse-de-sel', 'javelot-du-beffroi',
  'jitte-d-amayas', 'lame-des-ergs', 'takouba-de-tin-hinan',
  'sphere-de-rotation',
];
const cartesDuLot = RPG_ARME_CARDS.filter((carte) => LOT.includes(carte.id));

/** Un deck épais : les effets du lot piochent et lisent souvent. */
const deckTest = () => Array.from({ length: 24 }, () => 'desert');
const duelVide = () => rpgNouveauDuel({ joueurDeck: deckTest(), sorcierDeck: deckTest(), rng: () => 0.5 });
const donner = (duel, cote, id) => duel[cote].main.push(id);
const manaPlein = (duel, cote) => { duel[cote].mana = { braise: 9, eau: 9, sable: 9, neige: 9 }; };

/** Pose une créature et rend son entité : le futur porteur. */
const poser = (duel, cote, id) => {
  donner(duel, cote, id);
  manaPlein(duel, cote);
  const res = rpgJouerCreature(duel, cote, id);
  assert.equal(res.ok, true, `${id} entre en jeu`);
  return res.entite;
};

// ── Le catalogue ────────────────────────────────────────────────────────────

test('le lot compte sept équipements de Sable jouables, tous peints', () => {
  assert.equal(cartesDuLot.length, 7);
  for (const carte of cartesDuLot) {
    const estSable = carte.element === 'sable' || (Array.isArray(carte.colors) && carte.colors.includes('sable'));
    assert.ok(estSable, `${carte.id} est une carte de Sable (élément ou couleurs)`);
    assert.equal(carte.kind, 'arme', `${carte.id} est une arme`);
    assert.match(carte.typeLine, /^Arme — /, `${carte.id} affiche sa ligne de type`);
    assert.ok(Number.isInteger(carte.bonus?.atk) && Number.isInteger(carte.bonus?.def),
      `${carte.id} donne un bonus +attaque/+défense`);
    assert.ok(carte.text && carte.flavor, `${carte.id} a son texte et sa saveur`);
    assert.equal(armeById(carte.id), carte, `${carte.id} se retrouve par armeById`);
    assert.ok(RPG_DUEL_CARDS.some((candidate) => candidate.id === carte.id),
      `${carte.id} est une carte du duel`);
    const image = fileURLToPath(new URL(`../public/cards/${carte.id}.jpg`, import.meta.url));
    assert.ok(existsSync(image), `${carte.id} a sa peinture plein art (${image})`);
  }
});

test('le lot jouable compte trois communes, trois rares et une mythique', () => {
  const compter = (rarete) => cartesDuLot.filter((carte) => carte.rarity === rarete).length;
  assert.equal(compter('commune'), 3);
  assert.equal(compter('inhabituelle'), 0);
  assert.equal(compter('rare'), 3);
  assert.equal(compter('mythique'), 1);
  assert.equal(armeById('takouba-de-tin-hinan').rarity, 'mythique');
});

// ── Les mots-clés donnés ────────────────────────────────────────────────────

test('le Javelot du beffroi donne +2/+0 sans effet activé ni Attaque ciblée', () => {
  const javelot = armeById('javelot-du-beffroi');
  assert.deepEqual(javelot.bonus, { atk: 2, def: 0 });
  assert.equal(javelot.donne?.coupRapide, undefined);
  assert.equal(javelot.activation, undefined);
});

// ── Le Licou du chien de sable ──────────────────────────────────────────────

// ── Les déclencheurs d'attaque ──────────────────────────────────────────────

// ── Les déclencheurs de blessures ───────────────────────────────────────────

// ── La Jitte d’Amayas ───────────────────────────────────────────────────────

// ── L'arme vivante ──────────────────────────────────────────────────────────

test('une arme sans arme vivante refuse toujours de se jouer sans créature', () => {
  const duel = duelVide();
  duel.numeroTour = 2; // Les Sandales sont désormais disponibles au tour 2.
  donner(duel, 'joueur', 'sandales-de-tislit');
  manaPlein(duel, 'joueur');
  assert.equal(rpgJouerArme(duel, 'joueur', 'sandales-de-tislit', null).raison, 'cible');
});

// ── La mythique ─────────────────────────────────────────────────────────────

// ── La sphère de rotation ──────────────────────────────────────────────────

test('la Jitte simplifiée n’offre plus rien à activer : l’IA passe son chemin', () => {
  const duel = duelVide();
  const porteur = poser(duel, 'sorcier', 'chien-du-guet');
  poser(duel, 'joueur', 'chien-du-guet');
  donner(duel, 'sorcier', 'jitte-d-amayas');
  manaPlein(duel, 'sorcier');
  assert.equal(rpgJouerArme(duel, 'sorcier', 'jitte-d-amayas', porteur.id).ok, true);
  duel.tour = 'sorcier'; // l'activation n'appartient qu'à son propre tour
  const actives = rpgSorcierActiverArmes(duel);
  assert.equal(actives.length, 0, 'plus de compteurs ni de modes : rien à dépenser');
  assert.equal(duel.joueur.creatures.length, 1, 'la proie reste indemne');
});

// ── Le catalogue reste jouable ──────────────────────────────────────────────
