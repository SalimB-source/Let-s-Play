import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { cardArt, cardArtFurie } from '../src/games/rpgCardArt.js';

const arts = [
  'aksil-le-rempart-des-ergs',
  'aksil-le-rempart-des-ergs-niveau-2',
  'aksil-le-rempart-des-ergs-niveau-3',
  'feriel', 'feriel-niveau-2', 'feriel-niveau-3',
  'haldor-elu-des-tempetes', 'haldor-elu-des-tempetes-furie',
  'haldor-elu-des-tempetes-niveau-2', 'haldor-elu-des-tempetes-niveau-2-furie',
  'haldor-elu-des-tempetes-niveau-3', 'haldor-elu-des-tempetes-niveau-3-furie',
  'le-ninja-de-la-vengeance', 'le-ninja-de-la-vengeance-niveau-2',
  'le-ninja-de-la-vengeance-niveau-3',
  'mousse-des-galiotes', 'mousse-des-galiotes-niveau-2', 'mousse-des-galiotes-niveau-3',
  'ounes-le-berger-des-ames', 'ounes-le-berger-des-ames-niveau-2',
  'ounes-le-berger-des-ames-niveau-3',
  'rempart-des-sables-eternels', 'rempart-des-sables-eternels-niveau-1',
  'rempart-des-sables-eternels-niveau-2',
  'salem', 'salem-niveau-1', 'salem-niveau-2',
  'sentinelle-des-sables', 'sentinelle-des-sables-niveau-2',
  'sentinelle-des-sables-niveau-3',
  'tarek', 'tarek-niveau-1', 'tarek-niveau-2',
];

function verifierFichier(url, id) {
  assert.match(url, new RegExp(`^/cards/${id}\\.webp\\?v=evolutions-4k-2026-12$`));
  assert.ok(existsSync(resolve('public', url.split('?')[0].slice(1))), `fichier absent : ${id}`);
}

test('les 33 faces d’évolution WebP sont servies depuis public/cards', () => {
  for (const id of arts) verifierFichier(cardArt({ art: id }), id);
});

test('les trois faces Furie de Haldor utilisent les WebP dédiés', () => {
  for (const id of [
    'haldor-elu-des-tempetes',
    'haldor-elu-des-tempetes-niveau-2',
    'haldor-elu-des-tempetes-niveau-3',
  ]) {
    verifierFichier(cardArtFurie({ art: id }), `${id}-furie`);
  }
});
