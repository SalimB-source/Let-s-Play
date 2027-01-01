import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/games/rpg-flash-carte.css', import.meta.url), 'utf8');
const composant = readFileSync(new URL('../src/games/RpgFlashCarte.jsx', import.meta.url), 'utf8');

test('la carte est agrandie tout en restant dans le viewport, même en paysage', () => {
  assert.match(css, /--rpg-flash-largeur:\s*min\(76vw,\s*440px,\s*68vh\)/);
  assert.match(css, /\.rpg-flash-site__carte\s*\{[^}]*width:\s*var\(--rpg-flash-largeur\)/s);
  assert.match(css, /\.rpg-flash-site__sonar\s*\{[^}]*width:\s*var\(--rpg-flash-largeur\)/s);
  assert.match(css, /aspect-ratio:\s*3\s*\/\s*4/);
  for (const [largeur, hauteur] of [[1440, 900], [390, 844], [844, 390], [320, 568], [320, 220]]) {
    const largeurCarte = Math.min(largeur * .76, 440, hauteur * .68);
    assert.ok(largeurCarte <= largeur * .76);
    assert.ok(largeurCarte * 4 / 3 <= hauteur * .91 + 1e-6);
    assert.ok(largeurCarte > Math.min(largeur * .64, 320, hauteur * .53));
  }
});

test('la face du flash se pose sur la peinture d’origine, cadrée comme l’aperçu', () => {
  assert.match(css, /\.rpg-flash-site__carte > \.rpg-art-ecrit\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0;/);
  assert.match(composant, /<RpgFaceCarte carte=\{carteFlash\(carte, evenement\)\} haute chrome art=\{art\} \/>/);
  assert.match(readFileSync(new URL('../src/games/RpgFaceCarte.jsx', import.meta.url), 'utf8'), /cardArtEcrite\(carte, art \|\| cardArt\(carte\)\)/);
});

test('éclair à l’ouverture puis fondu de fermeture dans la seconde prévue', () => {
  assert.match(readFileSync(new URL('../src/games/rpgFlashCartes.js', import.meta.url), 'utf8'), /RPG_FLASH_CARTE_DUREE\s*=\s*1000/);
  assert.match(css, /animation:\s*rpg-site-flash-carte 1s linear both/);
  assert.match(css, /animation:\s*rpg-site-flash-eclat 1s linear both/);
  assert.match(css, /@keyframes rpg-site-flash-eclat\s*\{[\s\S]*?8%\s*\{\s*opacity:\s*\.8;\s*\}[\s\S]*?30%, 100%\s*\{\s*opacity:\s*0;/);
  assert.match(css, /@keyframes rpg-site-flash-carte\s*\{[\s\S]*?25%, 65%\s*\{\s*opacity:\s*1;[\s\S]*?100%\s*\{\s*opacity:\s*0;/);
  assert.match(css, /pointer-events:\s*none/);
  assert.match(css, /\.rpg-flash-site\.is-reduced \.rpg-flash-site__carte\s*\{\s*animation:\s*none/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});
