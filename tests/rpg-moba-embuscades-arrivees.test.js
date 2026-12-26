import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgMobaNouveauDuelAvance as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgDemarrerManaEssai, rpgFinDeTour, rpgMulligan, rpgChoisirCouleurMana } from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature, rpgMobaDeclarerAttaque, rpgMobaPeutEmbuscade, rpgMobaPasserCreature, rpgMobaResoudreArrivee, rpgMobaPasserEffetCreature, rpgMobaLancerAttaque, rpgMobaPlacementCoherent, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirEmbuscadeIA, rpgMobaChoisirArriveeIA } from '../src/games/rpgMobaAI.js';

function combat(attackerSide, card, shield = false) {
  const deck = Array(30).fill('ashigaru-des-braises');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  assert.ok(rpgMulligan(d,'joueur',[]).ok && rpgMulligan(d,'sorcier',[]).ok && rpgDemarrerManaEssai(d).ok);
  if (attackerSide === 'sorcier') rpgFinDeTour(d);
  const defender = attackerSide === 'joueur' ? 'sorcier' : 'joueur';
  d[attackerSide].main = ['ronin-du-soleil-rouge']; d[attackerSide].mana.braise = 20;
  const a = rpgMobaJouerCreature(d, attackerSide, 'ronin-du-soleil-rouge', 'left', 0).entite;
  assert.ok(a); a.ready = true;
  d[attackerSide].main = shield ? ['parade-du-verre'] : [];
  d[attackerSide].mana.eau = 10;
  d[defender].main = [card]; Object.assign(d[defender].mana, { sable: 10, neige: 10, tenebres: 10 });
  assert.ok(rpgMobaDeclarerAttaque(d, attackerSide, [a.id]).ok);
  return {d, a, defender};
}
// L'ancienne arrivée pendant l'assaut adverse n'existe plus. On vérifie
// l'arrivée pendant la phase principale suivante, avec et sans réponse magique.
function passerAuTourDuDefenseur(d, side, defender, a) {
  assert.ok(rpgMobaLancerAttaque(d, side, [a.id], {}, { declaree: true }).ok);
  rpgFinDeTour(d); assert.equal(d.tour, defender);
}
for (const card of ['eclipse-silencieuse', 'veilleuse-de-la-lune-givree']) for (const side of ['joueur', 'sorcier']) {
  test(`${card} : refus pendant l’attaque adverse puis arrivée à son tour (${side})`, () => {
    const {d, a, defender} = combat(side, card);
    assert.ok(MOBA_CARTES_AUTORISEES.includes(card));
    const before = JSON.stringify(d);
    assert.equal(rpgMobaPeutEmbuscade(d, defender, card), false);
    assert.equal(rpgMobaJouerCreature(d, defender, card, 'left', 0, { ouvrirReponse: true }).raison, 'pas-votre-tour');
    assert.equal(JSON.stringify(d), before);
    passerAuTourDuDefenseur(d, side, defender, a);
    assert.ok(rpgMobaJouerCreature(d, defender, card, 'left', 0, { ouvrirReponse: true }).creatureEnAttente);
    const summoned = rpgMobaPasserCreature(d, side);
    assert.ok(summoned.arriveeEnAttente, JSON.stringify(summoned));
    const result = rpgMobaResoudreArrivee(d, defender, a.id);
    assert.ok(result.ok, JSON.stringify(result));
    if (card === 'eclipse-silencieuse') assert.equal(a.atk, 1); else assert.ok(a.gelToursRestants > 0);
    assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${card} : portée entre voies conforme à la carte (${side})`, () => {
    const {d, a, defender} = combat(side, card);
    passerAuTourDuDefenseur(d, side, defender, a);
    const base = a.atk;
    assert.ok(rpgMobaJouerCreature(d, defender, card, 'right', 0, { ouvrirReponse: true }).creatureEnAttente);
    const result = rpgMobaPasserCreature(d, side);
    assert.ok(result.entite);
    if (card === 'eclipse-silencieuse') {
      assert.ok(result.arriveeEnAttente);
      assert.ok(rpgMobaResoudreArrivee(d, defender, a.id).ok);
      if (d.effetCreatureEnAttente) assert.ok(rpgMobaPasserEffetCreature(d, side).ok);
      assert.equal(a.atk, Math.max(0, base - 2));
    } else {
      assert.ok(!result.arriveeEnAttente); assert.equal(a.atk, base);
    } assert.ok(!a.gelToursRestants);
    assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${card} : elle peut être jouée pendant son propre tour (${side})`, () => {
    const {d, a, defender} = combat(side, card);
    passerAuTourDuDefenseur(d, side, defender, a);
    const announced = rpgMobaJouerCreature(d, defender, card, 'left', 0, { ouvrirReponse: true });
    assert.ok(announced.creatureEnAttente, JSON.stringify(announced));
    const placed = rpgMobaPasserCreature(d, side);
    assert.ok(placed.entite && placed.arriveeEnAttente, JSON.stringify(placed));
    assert.ok(rpgMobaResoudreArrivee(d, defender, a.id).ok);
    assert.ok(rpgMobaPlacementCoherent(d));
  });
}

test('l’IA ne propose aucune Invocation spéciale pendant le tour adverse', () => {
  const {d, defender} = combat('joueur', 'eclipse-silencieuse'); const before = JSON.stringify(d);
  assert.equal(rpgMobaChoisirEmbuscadeIA(d, defender), null);
  assert.equal(JSON.stringify(d), before);
});
