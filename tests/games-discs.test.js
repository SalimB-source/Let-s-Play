import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../src/pages/Games.jsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/games/games.css', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8');
const layout = readFileSync(new URL('../src/components/Layout.jsx', import.meta.url), 'utf8');
const flags = readFileSync(new URL('../src/featureFlags.js', import.meta.url), 'utf8');
const seo = readFileSync(new URL('../src/components/SEO.jsx', import.meta.url), 'utf8');

test('la vitrine Jeux est activée et ne présente que Le Sablier jouable dans le navigateur', () => {
  assert.equal((page.match(/id: '/g) || []).length, 1, 'une seule carte de jeu est déclarée');
  assert.match(page, /id: 'sablier-de-bab-el'[\s\S]*?route: '\/jeu\/sablier-de-bab-el'/);
  assert.doesNotMatch(page, /mirage-rush|vice-city-rush|projet-03/i);
  assert.match(page, /play: 'JOUER EN LIGNE'/);
  assert.match(page, /directement dans ton navigateur[^\n]*aucune application à télécharger/);
  assert.match(page, /accountNote:/);
  assert.match(page, /aria-label=\{`\$\{head\.playLabel\} \$\{game\.title\}`\}/);
  assert.match(flags, /PAGE_JEUX_ACTIVEE = true/);
  assert.match(layout, /label: t\.nav\.games \|\| t\.nav\.videoGames/);
  assert.match(layout, /LE SABLIER \/ JEU EN LIGNE/);
  assert.match(main, /path="\/jeu\/sablier-de-bab-el" element=\{<RpgConnexionRequise invite>/);

  for (const route of ['/jeu', '/jeux', '/jeux-video', '/lets-play']) {
    assert.ok(main.includes(`<Route path="${route}" element={PAGE_JEUX_ACTIVEE ? <Games /> : <Navigate to="/" replace />} />`), `${route} affiche la vitrine activée`);
    // Les adresses secondaires reprennent les métadonnées de /jeu.
    if (route !== '/jeu') assert.ok(seo.includes(`'${route}': '/jeu',`), `${route} désigne /jeu`);
  }
  const debut = seo.indexOf("'/jeu': {");
  assert.notEqual(debut, -1, '/jeu a des métadonnées dédiées');
  const bloc = seo.slice(debut, seo.indexOf('\n  },', debut));
  assert.match(bloc, /Le Sablier de Bab El/);
  assert.doesNotMatch(bloc, /Mirage Rush|Vice City Rush/);
});

test('le disque reste rond, en relief, centré, adaptatif et respecte le mouvement réduit', () => {
  assert.match(css, /\.game-disc \{[^}]*border-radius: 50%[^}]*transform: rotateX/s);
  assert.match(css, /\.game-disc__hole/);
  assert.match(css, /grid-template-columns: minmax\(0, 340px\);[\s\S]*?justify-content: center/);
  assert.match(css, /@media \(max-width: 700px\)[\s\S]*?grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?transition: none/);
  assert.match(css, /\.game-disc-link:focus-visible/);
});

test('les téléchargements du Sablier restent secondaires au jeu en ligne', () => {
  const config = readFileSync(new URL('../src/pages/gamesTelechargements.js', import.meta.url), 'utf8');
  assert.match(page, /id: 'sablier-de-bab-el'[\s\S]*?telechargements: RELEASES\.sablier/);
  assert.match(config, /apk-sablier\/le-sablier-de-bab-el-latest\.apk/);
  assert.match(config, /apk-vice-city\/vice-city-rush-latest\.apk/);
  assert.match(page, /href=\{liens\.apk\}/);
  assert.match(page, /aria-label=\{`\$\{textes\.telechargerApk\} — \$\{jeu\}`\}/);
  assert.match(config, /Télécharger APK Android/);
  assert.match(config, /Download Android APK/);
  assert.match(config, /تنزيل APK لأندرويد/);
  assert.match(css, /\.game-download--android\s*\{[\s\S]*?order: -1/);
  assert.match(css, /\.game-download\s*\{[\s\S]*?min-height: 44px/);
  assert.match(page, /montreTelechargements && game\.telechargements/);
});
