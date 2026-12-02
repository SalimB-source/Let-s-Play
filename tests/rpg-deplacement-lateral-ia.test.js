import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgCaseLateraleLibre, rpgDeplacerCreatureLateralement } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDefenseursPrioritairesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { choixDeplacementLateralIA, rpgIADeplacementLateralEnAttente, rpgIADeplacerLateralementUneCreature } from '../src/games/rpgDeplacementLateralIA.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { cardColors } from '../src/games/rpgCards.js';

/** Duel d'essai sur les deux lignes, comme sur le plateau : huit cases, un
 * front (0-3) et un fond (4-7), une colonne par case. Chaque créature est
 * posée sur la case demandée — le test refuse un plateau qui ne ressemble pas
 * à celui qu'il croit construire. */
const plateau = (...poses) => {
  const couleurs = [...new Set(poses.flatMap(([, id]) => cardColors(id)))];
  const duel = rpgNouveauDuel({
    joueurDeck: [], sorcierDeck: [],
    joueurCouleurs: couleurs, sorcierCouleurs: couleurs,
    modeMana: RPG_MODE_MANA_ESSAI, lignes: true, rng: () => 0.5,
  });
  duel.premierTour = false;
  const entites = {};
  for (const [cle, id, cote, emplacement] of poses) {
    duel.tour = cote; duel.phase = 'principale'; duel[cote].or = 90;
    duel[cote].main = [...duel[cote].main, id];
    const res = rpgJouerCreature(duel, cote, id, null, { emplacement });
    assert.equal(res.ok, true, `${id} : ${res.raison ?? ''}`);
    assert.equal(res.entite.emplacement, emplacement, `${id} mal placé`);
    entites[cle] = res.entite;
  }
  duel.tour = 'sorcier'; duel.phase = 'principale';
  return { duel, ...entites };
};

test('le pas de côté atteint une proie hors de portée', () => {
  // La proie est à deux colonnes : ni la colonne, ni la diagonale ne la
  // donnent. Le seul coup disponible est le visage adverse. Un pas à droite
  // amène la mêlée à une colonne, et la diagonale s'ouvre sur la proie.
  const { duel, moi, proie } = plateau(
    ['proie', 'veilleur-des-cendres', 'joueur', 2],
    ['moi', 'gardienne-des-sables-ensevelis', 'sorcier', 0],
  );
  assert.equal(moi.atk >= proie.pv, true, 'la mêlée doit pouvoir tuer la proie');
  const avant = rpgCiblesIndividuellesClassique(duel, 'sorcier', moi.id);
  assert.deepEqual(avant.cibles, [], 'la proie est hors de portée');

  const choix = choixDeplacementLateralIA(duel, 'sorcier', moi);
  assert.deepEqual(choix, { direction: 1, caseCible: 1, gain: choix.gain });
  assert.ok(choix.gain > 0);

  assert.deepEqual(rpgIADeplacerLateralementUneCreature(duel, 'sorcier'),
    { entiteId: moi.id, direction: 1 });
  assert.equal(moi.emplacement, 1);
  assert.deepEqual(rpgCiblesIndividuellesClassique(duel, 'sorcier', moi.id).cibles, [proie.id]);
});

test('le pas de côté échappe à un Défenseur et rouvre le visage adverse', () => {
  // Le Défenseur impose sa cible à toute créature adverse de sa colonne et des
  // deux voisines. À une colonne de lui, la mêlée ne peut que s'y casser les
  // dents ; à deux colonnes, elle choisit de nouveau — et le passage au
  // sorcier adverse se rouvre.
  const { duel, moi } = plateau(
    ['gardien', 'gardien-de-la-porte-ardente', 'joueur', 1],
    ['moi', 'veilleur-des-cendres', 'sorcier', 2],
  );
  assert.equal(rpgDefenseursPrioritairesClassique(duel, 'sorcier', moi.id).length, 1);
  assert.equal(rpgCiblesIndividuellesClassique(duel, 'sorcier', moi.id).directe, false);

  const choix = choixDeplacementLateralIA(duel, 'sorcier', moi);
  assert.equal(choix.direction, 1);
  assert.equal(choix.caseCible, 3);

  rpgIADeplacerLateralementUneCreature(duel, 'sorcier');
  assert.equal(moi.emplacement, 3);
  assert.equal(rpgDefenseursPrioritairesClassique(duel, 'sorcier', moi.id).length, 0);
  assert.equal(rpgCiblesIndividuellesClassique(duel, 'sorcier', moi.id).directe, true);
});

test('on ne bouge pas pour bouger : une bonne position reste inchangée', () => {
  // La proie est déjà à portée (diagonale) et tombe sous les coups : glisser
  // d'une case ne rapporterait rien de plus. À égalité, l'IA reste en place.
  const { duel, moi } = plateau(
    ['proie', 'chasseuse-de-braise', 'joueur', 1],
    ['moi', 'veilleur-des-cendres', 'sorcier', 0],
  );
  assert.equal(rpgCiblesIndividuellesClassique(duel, 'sorcier', moi.id).cibles.length, 1);
  assert.equal(choixDeplacementLateralIA(duel, 'sorcier', moi), null);
  assert.equal(rpgIADeplacementLateralEnAttente(duel, 'sorcier'), false);
  assert.equal(rpgIADeplacerLateralementUneCreature(duel, 'sorcier'), null);
  assert.equal(moi.emplacement, 0);
});

test('un Défenseur tient sa ligne et ne glisse jamais', () => {
  const { duel, moi } = plateau(
    ['proie', 'chasseuse-de-braise', 'joueur', 0],
    ['moi', 'gardien-de-la-porte-ardente', 'sorcier', 2],
  );
  assert.equal(moi.defenseur, true);
  assert.equal(choixDeplacementLateralIA(duel, 'sorcier', moi), null);
  assert.equal(rpgIADeplacementLateralEnAttente(duel, 'sorcier'), false);
  assert.equal(moi.emplacement, 2);
});

test('un seul pas par tour, et jamais un pas que le moteur refuserait', () => {
  const { duel, moi } = plateau(
    ['proie', 'veilleur-des-cendres', 'joueur', 2],
    ['moi', 'gardienne-des-sables-ensevelis', 'sorcier', 0],
  );
  assert.deepEqual(rpgIADeplacerLateralementUneCreature(duel, 'sorcier'), { entiteId: moi.id, direction: 1 });
  assert.equal(moi.deplacementLateralUtilise, true);
  // La créature a glissé : plus rien à jouer, la file s'arrête d'elle-même.
  assert.equal(rpgIADeplacementLateralEnAttente(duel, 'sorcier'), false);
  assert.equal(rpgIADeplacerLateralementUneCreature(duel, 'sorcier'), null);
  assert.equal(rpgDeplacerCreatureLateralement(duel, 'sorcier', moi.id, 1), false);
});

test("l'IA lit la légalité du moteur : case prise, bout de ligne et gel", () => {
  const { duel, moi, soeur } = plateau(
    ['soeur', 'chasseuse-de-braise', 'sorcier', 1],
    ['moi', 'veilleur-des-cendres', 'sorcier', 0],
  );
  // La case 1 est prise par une alliée, et la case -1 n'existe pas.
  assert.equal(rpgCaseLateraleLibre(duel, 'sorcier', moi, -1), null);
  assert.equal(rpgCaseLateraleLibre(duel, 'sorcier', moi, 1), null);
  assert.equal(choixDeplacementLateralIA(duel, 'sorcier', moi), null);
  assert.equal(rpgIADeplacerLateralementUneCreature(duel, 'sorcier'), null);
  assert.equal(moi.emplacement, 0);

  // Gelée, la créature ne glisse pas non plus.
  soeur.deplacementLateralUtilise = false;
  soeur.gelToursRestants = 1;
  assert.equal(rpgCaseLateraleLibre(duel, 'sorcier', soeur, -1), null);
  assert.equal(rpgCaseLateraleLibre(duel, 'sorcier', soeur, 1), null);
});

test("hors de son tour, l'IA ne déplace rien", () => {
  const { duel } = plateau(
    ['proie', 'veilleur-des-cendres', 'joueur', 2],
    ['moi', 'gardienne-des-sables-ensevelis', 'sorcier', 0],
  );
  duel.tour = 'joueur';
  assert.equal(rpgIADeplacerLateralementUneCreature(duel, 'sorcier'), null);
  assert.equal(duel.sorcier.creatures[0].emplacement, 0);
});
