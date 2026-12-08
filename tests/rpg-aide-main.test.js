import test from 'node:test';
import assert from 'node:assert/strict';
import { raisonCarteIndisponible as raison } from '../src/games/rpgAideMain.js';

test('un verdict jouable ne produit jamais de refus, même avec un coût imprimé non payé', () => {
  assert.equal(raison({ jouable: true, or: 0, cout: 5, sansCible: true }), null);
});
test('les motifs restent précis, ordonnés et compatibles avec une magie gratuite', () => {
  assert.match(raison({ or: 2, cout: 3 }), /2 \/ 3/);
  assert.match(raison({ sansPorteur: true }), /Aucun porteur/);
  assert.match(raison({ sansCible: true }), /Aucune cible/);
  assert.match(raison({ sansPlace: true }), /Aucune case/);
  assert.match(raison({ phaseIncompatible: true, or: 0, cout: 3 }), /phase/);
  assert.match(raison({ horsTour: true }), /tour/);
  assert.equal(raison({ attente: 'Validez la main.', cout: 5 }), 'Validez la main.');
  assert.match(raison({ gratuite: true, or: 0, cout: 5, sansCible: true }), /Aucune cible/);
  assert.match(raison({ terminee: true }), /terminée/);
});
