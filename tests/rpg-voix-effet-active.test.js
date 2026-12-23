/**
 * Une créature qui utilise son effet activé ou son effet réponse rejoue la
 * voix de sa carte, au moment où la carte s'affiche en grand (les deux camps).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rpgFlashCarteAffichable } from '../src/games/rpgFlashCartes.js';
import { rpgArrivalVoiceUrl } from '../src/games/rpgArrivalVoices.js';

const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');

test('les effets activés et les réponses passent par le flash de carte', () => {
  assert.ok(rpgFlashCarteAffichable({ type: 'activation' }));
  assert.ok(rpgFlashCarteAffichable({ type: 'reponse' }));
});

test('le flash d’une activation ou d’une réponse joue la voix de la carte', () => {
  assert.match(page,
    /if \(!\['activation', 'reponse'\]\.includes\(flashCarte\?\.type\)\) return;\s*jouerVoixArrivee\(flashCarte\.carteId\);\s*\}, \[flashCarte\?\.id\]\);/);
});

test('une carte avec voix donne une adresse, une carte sans voix reste muette', () => {
  assert.ok(rpgArrivalVoiceUrl('kenshi-de-la-forge'));
  assert.equal(rpgArrivalVoiceUrl('mousse-des-galiotes'), null);
});
