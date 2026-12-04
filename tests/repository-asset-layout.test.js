import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const racine = new URL('../', import.meta.url);
const lire = (nom) => readFileSync(new URL(nom, racine), 'utf8');

test('les ressources de création ont leur emplacement distinct des ressources publiées', () => {
  for (const chemin of ['assets/sablier/illustrations/geant-or-dinosaure.png',
    'assets/sablier/mythiques-4k/kraken.png', 'assets/social/instagram/assets/gta6-logo.png',
    'assets/social/instagram/gta-trevor-jason/cover-map-4k-2160x2700.png',
    'docs/assets/vice-city-rush/bureau-1000x700.png']) {
    assert.ok(existsSync(new URL(chemin, racine)), chemin);
  }
  for (const ancien of ['illustrations/', 'mythiques-4k/', 'instagram/', 'shots/', 'Dock Sound_320k.mp3']) {
    assert.equal(existsSync(new URL(ancien, racine)), false, `plus de ressource éparpillée : ${ancien}`);
  }
});

test('le son source déplacé reste identique à la copie utilisée par le jeu', () => {
  assert.deepEqual(readFileSync(new URL('assets/sablier/audio/Dock Sound_320k.mp3', racine)),
    readFileSync(new URL('src/games/assets/dock-sound.mp3', racine)));
});

test('les scripts Instagram ne recréent pas le dossier historique à la racine', () => {
  const scripts = readdirSync(new URL('scripts/visuels/', racine)).filter((nom) => nom.endsWith('.py'));
  let actualises = 0;
  for (const nom of scripts) {
    const contenu = lire(`scripts/visuels/${nom}`);
    assert.doesNotMatch(contenu, /ROOT\s*\/\s*["']instagram(?:\/|["'])/, nom);
    if (contenu.includes('assets/social/instagram')) actualises += 1;
  }
  assert.ok(actualises >= 10, 'tous les scripts concernés utilisent la nouvelle arborescence');
});

test('les notes de validation pointent vers les captures déplacées', () => {
  for (const nom of ['vice-city-rush-mobile.md', 'PR-vice-city-rush-mobile.md']) {
    const contenu = lire(nom);
    assert.match(contenu, /docs\/assets\/vice-city-rush\//);
    assert.doesNotMatch(contenu, /`shots\//);
  }
  assert.match(lire('README.md'), /\(assets\/README\.md\)/);
  assert.match(lire('.gitignore'), /^\/visuels\/$/m, 'les nouveaux rendus locaux restent ignorés');
});
