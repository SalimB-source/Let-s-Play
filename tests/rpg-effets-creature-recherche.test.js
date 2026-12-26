import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { cardById, armeById, magieById, RPG_MAGIE_CARDS } from '../src/games/rpgCards.js';
import { rpgJouerCreature, rpgJouerArme, rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';

function partie() { return rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .5 }); }
function moba() {
  const deck = Array(12).fill('gardienne-des-portes-de-sable');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); return d;
}

test('le Sabre maudit est uniquement une arme du catalogue et garde ses bonus', () => {
  assert.equal(cardById('sabre-maudit').kind, 'arme'); assert.ok(armeById('sabre-maudit'));
  assert.equal(magieById('sabre-maudit'), null); assert.equal(RPG_MAGIE_CARDS.some(c => c.id === 'sabre-maudit'), false);
  const d = partie(); d.joueur.main = ['chien-du-guet'];
  const e = rpgJouerCreature(d, 'joueur', 'chien-du-guet').entite; assert.ok(e);
  const atk = e.atk, pv = e.pv; d.joueur.main.push('sabre-maudit');
  const result = rpgJouerArme(d, 'joueur', 'sabre-maudit', e.id);
  assert.equal(result.ok, true, JSON.stringify(result)); assert.equal(e.atk, atk + 2); assert.equal(e.pv, pv - 1);
  assert.equal(e.arme.carteId, 'sabre-maudit'); assert.equal(e.volDeVie, true); assert.ok(e.coupCritique);
});

test('en Conquête le Sabre est équipé comme une arme', () => {
  const d = moba(); d.joueur.main = ['chien-du-guet'];
  const e = rpgMobaJouerCreature(d, 'joueur', 'chien-du-guet', 'right', 0).entite; assert.ok(e);
  d.joueur.main = ['sabre-maudit'];
  const result = rpgMobaJouerArme(d, 'joueur', 'sabre-maudit', e.id);
  assert.equal(result.ok, true, JSON.stringify(result)); assert.equal(e.arme?.carteId, 'sabre-maudit'); assert.equal(rpgMobaPlacementCoherent(d), true);
});

test('sans créature admissible Dune et Tiziri ne bloquent pas la partie', () => {
  for (const id of ['dune-marchante', 'tiziri-du-djurdjura']) {
    const d = partie(); d.joueur.main = [id]; d.joueur.deck = ['chien-du-guet', 'sabre-maudit'];
    assert.equal(rpgJouerCreature(d, 'joueur', id).ok, true);
    assert.equal(Boolean(d.renfortChoixEnAttente), false);
    assert.deepEqual(d.joueur.deck, ['chien-du-guet', 'sabre-maudit']);
  }
});
