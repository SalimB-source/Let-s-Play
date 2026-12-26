import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgLancerAttaque } from '../src/games/rpgDuel.js';
import { cardById, RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

function scene(defenseur = 'joueur') {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.9 });
  const attaque = defenseur === 'joueur' ? 'sorcier' : 'joueur';
  for (const cote of ['joueur', 'sorcier']) d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map(c => [c, 30]));
  d.tour = defenseur;
  d[defenseur].main.push('veilleur-du-dernier-crepuscule');
  const veilleur = rpgJouerCreature(d, defenseur, 'veilleur-du-dernier-crepuscule').entite;
  d.tour = attaque;
  d[attaque].main.push('chien-du-guet');
  const assaillant = rpgJouerCreature(d, attaque, 'chien-du-guet').entite;
  assaillant.coupRapide = true;
  assaillant.ready = true;
  return { d, veilleur, assaillant, attaque, defenseur };
}

test('le Veilleur conserve sa Contre-attaque contre une attaque ciblée, sans intercepter', () => {
  for (const defenseur of ['joueur', 'sorcier']) {
    const { d, veilleur, assaillant, attaque } = scene(defenseur);
    assert.equal(cardById('veilleur-du-dernier-crepuscule').interceptionAttaque, undefined);
    const cibles = { [assaillant.id]: veilleur.id };
    const res = rpgLancerAttaque(d, attaque, [assaillant.id], {}, null, null, cibles);
    assert.equal(res.ok, true);
    assert.ok(d.log.some(ligne => ligne.includes('Contre-attaque : Veilleur du dernier crépuscule')));
    assert.ok(!d[attaque].creatures.some(entite => entite.id === assaillant.id),
      'la riposte abat l’attaquant ciblant le Veilleur');
  }
});
