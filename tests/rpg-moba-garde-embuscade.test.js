import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgDemarrerManaEssai, rpgFinDeTour, rpgMulligan, rpgChoisirCouleurMana } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaDeclarerAttaque, rpgMobaLancerAttaque, rpgMobaPasserCreature, rpgMobaPeutEmbuscade } from '../src/games/rpgMobaLocal.js';
import { rpgMobaJouerCreaturePrete as rpgMobaJouerCreature } from './helpers/rpg-scene.js';

const garde = 'garde-du-trone-givre';
function combat(attackerSide) {
  const deck = Array(30).fill('ashigaru-des-braises');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  if (attackerSide === 'sorcier') rpgFinDeTour(d);
  const defender = attackerSide === 'joueur' ? 'sorcier' : 'joueur';
  d[attackerSide].main = ['ashigaru-des-braises']; d[attackerSide].mana.braise = 20;
  const a = rpgMobaJouerCreature(d, attackerSide, 'ashigaru-des-braises', 'left', 0).entite;
  assert.ok(a); a.ready = true;
  d[defender].main = [garde]; Object.assign(d[defender].mana, { neige: 10, tenebres: 10 });
  assert.ok(rpgMobaDeclarerAttaque(d, attackerSide, [a.id]).ok);
  return { d, a, defender };
}
for (const attackerSide of ['joueur', 'sorcier']) {
  test(`${attackerSide} : refus sans mutation si Abordage offert ou case invalide`, () => {
    const {d, defender} = combat(attackerSide);
    d[defender].prochaineArriveeAbordage = true;
    const before = JSON.stringify(d);
    assert.equal(rpgMobaPeutEmbuscade(d, defender, garde), false);
    assert.equal(rpgMobaJouerCreature(d, defender, garde, 'left', 0, { ouvrirReponse: true }).ok, false);
    assert.equal(JSON.stringify(d), before);
    d[defender].prochaineArriveeAbordage = false;
    const before2 = JSON.stringify(d);
    assert.equal(rpgMobaJouerCreature(d, defender, garde, 'left', 9, { ouvrirReponse: true }).ok, false);
    assert.equal(JSON.stringify(d), before2);
  });
}

test('le Garde se joue aussi normalement à son propre tour', () => {
  const { d, a, defender } = combat('joueur');
  assert.ok(rpgMobaLancerAttaque(d, 'joueur', [a.id], {}, { declaree: true }).ok);
  rpgFinDeTour(d);
  assert.equal(d.tour, defender);
  if (d[defender].manaChoixEnAttente) assert.ok(rpgChoisirCouleurMana(d, defender, d[defender].couleurs[0]).ok);
  Object.assign(d[defender].mana, { neige: 10, tenebres: 10 });
  const result = rpgMobaJouerCreature(d, defender, garde, 'right', 0, { ouvrirReponse: true });
  assert.equal(result.creatureEnAttente, true, JSON.stringify(result));
  assert.ok(rpgMobaPasserCreature(d, 'joueur').entite);
  assert.equal(d.fenetreReponse, false);
});
