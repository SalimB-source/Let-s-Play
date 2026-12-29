import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { rpgEffetPassifMontre } from '../src/games/rpgEffetPassif.js';

const creature = (champs) => ({ id: 'essai', kind: 'creature', ...champs });
const activation = { nom: 'Essai', niveauMinimum: 1 };

test('le crâne signale un effet de mort, Harakiri compris', () => {
  assert.equal(rpgEffetPassifMontre(creature({ destruction: { type: 'pioche' } })), 'mort');
  assert.equal(rpgEffetPassifMontre(creature({ honneur: 1 })), 'mort');
});

test('la flèche signale un effet d’arrivée, Abordage compris', () => {
  assert.equal(rpgEffetPassifMontre(creature({ arrivee: { type: 'pioche' } })), 'arrivee');
  assert.equal(rpgEffetPassifMontre(creature({ abordage: 2 })), 'arrivee');
});

test('une seule icône : activé ou réponse, puis mort, puis arrivée', () => {
  const tout = { destruction: { type: 'pioche' }, arrivee: { type: 'pioche' } };
  assert.equal(rpgEffetPassifMontre(creature({ ...tout, activation })), null);
  assert.equal(rpgEffetPassifMontre(creature(tout)), 'mort');
  // Un effet activé encore verrouillé par l'évolution ne prend pas la place.
  assert.equal(rpgEffetPassifMontre(creature({ ...tout, activation: { ...activation, niveauMinimum: 3 } })), 'mort');
});

test('ni une créature sans effet, ni une réduite au silence, ni un autre type de carte', () => {
  assert.equal(rpgEffetPassifMontre(creature({})), null);
  assert.equal(rpgEffetPassifMontre(creature({ destruction: {} }), { silence: true }), null);
  assert.equal(rpgEffetPassifMontre({ ...cardById('la-lance-d-ares'), arrivee: { type: 'pioche' } }), null);
  assert.equal(rpgEffetPassifMontre(null), null);
});

test('les deux plateaux posent l’icône', () => {
  for (const page of ['RpgDuelPage', 'RpgMobaBoard']) {
    assert.match(readFileSync(new URL(`../src/games/${page}.jsx`, import.meta.url), 'utf8'), /<RpgBadgeEffetPassif /);
  }
});
