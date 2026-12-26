/** Géométrie et portées conservées pour la lecture des anciennes positions. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgJouerCreature } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { deplacementsLegaux, rpgPeutBouger } from '../src/games/rpgMouvement.js';
import { distanceAuSorcierAdverse, distanceEntreCreatures, positionDe } from '../src/games/rpgChamp.js';
import { cardById } from '../src/games/rpgCards.js';
import { ligneObligee } from '../src/games/rpgLignes.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';

const MELEE = 'viking-des-neiges';
const DISTANCE = 'archere-viking-du-givre';

function table() {
  const d = rpgNouveauDuel({
    joueurDeck: [], sorcierDeck: [], modeMana: RPG_MODE_MANA_ESSAI,
    joueurCouleurs: ['braise'], sorcierCouleurs: ['neige'], rng: () => .9, lignes: true,
  });
  for (const camp of ['joueur', 'sorcier']) d[camp].mana = Object.fromEntries(RPG_ELEMENTS.map((e) => [e, 40]));
  d.pvp = true;
  d.tour = 'joueur';
  const poser = (camp, id, options) => {
    d[camp].invocationNormaleJouee = false;
    d[camp].main.push(id);
    const avant = d.tour;
    d.tour = camp;
    const resultat = rpgJouerCreature(d, camp, id, null, options);
    d.tour = avant;
    if (!resultat.ok) return resultat;
    resultat.entite.ready = true;
    resultat.entite.malInvocation = false;
    return resultat;
  };
  // Table de laboratoire : toute créature entre par l'arrière (règle du jeu),
  // puis on la range sur la ligne que sa fiche décrit — ces tests mesurent des
  // portées, pas des poses. `options.poserAilleurs` la laisse où elle est
  // arrivée.
  const poserOk = (camp, id, options = {}) => {
    const resultat = poser(camp, id, options);
    assert.ok(resultat.ok, `${id} doit entrer en jeu : ${resultat.raison}`);
    const entite = resultat.entite;
    if (!options.poserAilleurs) {
      const ligne = ligneObligee(cardById(id));
      const debut = ligne === 'fond' ? 5 : 0;
      const prises = new Set((d[camp].creatures ?? []).filter((e) => e !== entite)
        .map((e) => e.emplacement));
      const place = [0, 1, 2, 3, 4].map((i) => debut + i).find((i) => !prises.has(i));
      if (Number.isInteger(place)) surCase(entite, place);
    }
    return entite;
  };
  return { d, poserOk };
}

const surCase = (entite, index) => {
  entite.emplacement = index;
  entite.avancee = true;
  return entite;
};

test('la grille : quatre rangées, le sorcier derrière le fond', () => {
  const { d, poserOk } = table();
  const melee = poserOk('joueur', MELEE);
  const archer = poserOk('joueur', DISTANCE);
  const cible = poserOk('sorcier', MELEE);
  assert.equal(positionDe(melee, 'joueur').rangee, 2, 'notre front est la rangée 2');
  assert.equal(positionDe(archer, 'joueur').rangee, 3, 'notre fond est la rangée 3');
  assert.equal(positionDe(cible, 'sorcier').rangee, 1, 'le front adverse est la rangée 1');
  // Le sorcier adverse se tient derrière son fond : 3 depuis notre front, 4
  // depuis notre fond.
  assert.equal(distanceAuSorcierAdverse(melee, 'joueur'), 3);
  assert.equal(distanceAuSorcierAdverse(archer, 'joueur'), 4);
  assert.equal(d.lignes, true);
});

test('la mêlée frappe à une case : devant, en diagonale', () => {
  const { d, poserOk } = table();
  const melee = poserOk('joueur', MELEE);
  const face = poserOk('sorcier', MELEE);
  const cote = poserOk('sorcier', MELEE);
  assert.equal(distanceEntreCreatures(melee, 'joueur', face, 'sorcier'), 1, 'en face : une case');
  // Le second est posé à la colonne suivante de son front : la diagonale.
  assert.equal(positionDe(cote, 'sorcier').colonne, 1);
  const choix = rpgCiblesIndividuellesClassique(d, 'joueur', melee.id);
  assert.deepEqual(choix.cibles.sort(), [face.id, cote.id].sort(),
    'la diagonale est à portée, comme la case d’en face');
});

test('sans les lignes, personne ne bouge : le champ de cinq cases reste figé', () => {
  const { d, poserOk } = table();
  const melee = poserOk('joueur', MELEE);
  delete d.lignes;
  assert.equal(rpgPeutBouger(d, 'joueur', melee), false);
  assert.deepEqual(deplacementsLegaux(d, 'joueur', melee.id), []);
});
