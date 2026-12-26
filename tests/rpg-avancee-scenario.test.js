/** Le scénario complet du palier 2, joué tour par tour : avancer d'une case,
 *  franchir par une trouée, frapper devant soi — et le tireur qui atteint le
 *  sorcier depuis le front adverse. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { deplacementsLegaux } from '../src/games/rpgMouvement.js';
import { positionDe } from '../src/games/rpgChamp.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';

const MELEE = 'viking-des-neiges';

function table() {
  const d = rpgNouveauDuel({
    joueurDeck: [], sorcierDeck: [], modeMana: RPG_MODE_MANA_ESSAI,
    joueurCouleurs: ['braise'], sorcierCouleurs: ['neige'], rng: () => .9, lignes: true,
  });
  for (const camp of ['joueur', 'sorcier']) d[camp].mana = Object.fromEntries(RPG_ELEMENTS.map((e) => [e, 40]));
  d.pvp = true;
  d.tour = 'joueur';
  const poser = (camp, id) => {
    d[camp].invocationNormaleJouee = false;
    d[camp].main.push(id);
    const avant = d.tour;
    d.tour = camp;
    const resultat = rpgJouerCreature(d, camp, id);
    d.tour = avant;
    assert.ok(resultat.ok, `${id} doit entrer en jeu : ${resultat.raison}`);
    resultat.entite.ready = true;
    resultat.entite.malInvocation = false;
    return resultat.entite;
  };
  return { d, poser };
}

test('franchir ne se fait jamais en diagonale', () => {
  const { d, poser } = table();
  const melee = poser('joueur', MELEE);
  const cases = deplacementsLegaux(d, 'joueur', melee.id);
  assert.ok(cases.every((c) => c.camp === 'joueur' || c.colonne === positionDe(melee, 'joueur').colonne),
    'chez l’adversaire, seulement droit devant');
});
