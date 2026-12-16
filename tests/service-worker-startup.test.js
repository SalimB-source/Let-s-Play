import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const sw = fs.readFileSync(new URL('../src/sw.js', import.meta.url), 'utf8');
const vite = fs.readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');

test('chaque build reçoit un cache service worker distinct', () => {
  assert.match(sw, /const CACHE_VERSION = 'lp-precache-v1';/);
  assert.match(vite, /source\.replace\([\s\S]*?const CACHE_VERSION = 'lp-precache-v1-\$\{buildId\}'/);
});

test('l’activation ne bloque pas sur un précache massif', () => {
  const debut = sw.indexOf("self.addEventListener('activate'");
  const fin = sw.indexOf("self.addEventListener('fetch'", debut);
  assert.ok(debut >= 0 && fin > debut, 'gestionnaire activate introuvable');
  const activation = sw.slice(debut, fin);
  assert.doesNotMatch(activation, /precacheAll|fetch\(/,
    'activate ne doit pas attendre le téléchargement des centaines de Mo du dossier public');
  assert.match(activation, /self\.clients\.claim\(\)/);
  assert.match(activation, /caches\.delete\(k\)/);
});

test('les ressources restent mises en cache à leur première utilisation', () => {
  assert.match(sw, /const cached = await cache\.match\(req, \{ ignoreSearch: true \}\)/);
  assert.match(sw, /const res = await fetch\(req\)/);
  assert.match(sw, /cache\.put\(req, res\.clone\(\)\)/);
});
