import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { cardById } from '../src/games/rpgCards.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rpgMulligan, rpgDemarrerManaEssai, rpgFinDeTour, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { rpgInvocationSpecialeSurSonTour } from '../src/games/rpgInvocation.js';
import { rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';

function partie(moba = false, pvp = true, side = 'joueur') {
  const deck = Array(30).fill('chien-du-guet');
  const opts = { joueurDeck: deck, sorcierDeck: deck, rng: () => .5 };
  const d = moba ? rpgMobaNouveauDuel(opts) : rpgNouveauDuel({ ...opts, pvp, modeMana: RPG_MODE_MANA_ESSAI });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  if (d.tour !== side) rpgFinDeTour(d);
  return d;
}

/* Les trois créatures qui paient encore un coût pour leur Invocation spéciale :
 * la Momie exile une créature du cimetière, le Sorcier une Magie Rapide, Tojiro
 * défausse un Sabre maudit de la main. */
const config = [
  { id: 'momie-de-lin', main: ['momie-de-lin'], grave: ['chien-du-guet', 'ecueil'],
    choix: 'chien-du-guet', expectedGrave: ['ecueil'], expectedExil: ['chien-du-guet'],
    repli: { grave: ['ecueil'] } },
  { id: 'sorcier-du-ressac-noir', main: ['sorcier-du-ressac-noir'], grave: ['ecueil', 'chien-du-guet'],
    choix: 'ecueil', expectedGrave: ['chien-du-guet'], expectedExil: ['ecueil'],
    repli: { grave: ['chien-du-guet'] } },
  { id: 'tojiro-le-pourfendeur', main: ['tojiro-le-pourfendeur', 'sabre-maudit'], grave: [],
    choix: 'sabre-maudit', expectedGrave: ['sabre-maudit'], expectedExil: [],
    repli: { main: ['tojiro-le-pourfendeur'] } },
];

for (const c of config) test(`${c.id}: sans coût admissible, repli normal sans mutation du cimetière`, () => {
  const d = partie(); d.joueur.main = [...(c.repli.main ?? [c.id])]; d.joueur.cimetiere = [...(c.repli.grave ?? [])];
  assert.equal(rpgInvocationSpecialeSurSonTour(d, 'joueur', cardById(c.id)), false);
  const pose = rpgJouerCreature(d, 'joueur', c.id);
  assert.ok(pose.ok, JSON.stringify(pose));
  assert.deepEqual(d.joueur.cimetiere, [...(c.repli.grave ?? [])]); assert.deepEqual(d.joueur.exil ?? [], []);
});

for (const [id, grave, ok] of [
  ['momie-de-lin', ['ecueil', 'source-de-bimini'], false],
  ['garde-du-trone-givre', ['chien-du-guet', 'ecueil'], false],
]) test(`${id}: condition de cimetière ${ok}`, () => {
  const d = partie(); d.joueur.main = [id]; d.joueur.cimetiere = [...grave];
  const speciale = rpgInvocationSpecialeSurSonTour(d, 'joueur', cardById(id));
  if (id === 'garde-du-trone-givre') {
    assert.equal(speciale, ok);
    return;
  }
  assert.equal(speciale, ok);
});

test('MOBA : un emplacement invalide ne paie ni défausse ni exil', () => {
  for (const c of config) {
    const d = partie(true); d.joueur.main = [...c.main]; d.joueur.cimetiere = [...c.grave];
    const avant = JSON.stringify(d);
    assert.equal(rpgMobaJouerCreature(d, 'joueur', c.id, 'left', 99, { ouvrirReponse: true }).ok, false);
    assert.equal(JSON.stringify(d), avant);
  }
});
