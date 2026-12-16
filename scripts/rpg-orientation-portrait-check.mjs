import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const module = readFileSync(new URL('../src/games/rpgSessionSablier.js', import.meta.url), 'utf8');
const coque = readFileSync(new URL('../src/games/SessionSablier.jsx', import.meta.url), 'utf8');
const android = readFileSync(new URL('../android/app/src/main/java/dz/letsplay/officiel/MainActivity.java', import.meta.url), 'utf8');
const duel = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const fullscreen = readFileSync(new URL('../src/games/useGameFullscreen.js', import.meta.url), 'utf8');

assert.match(module, /setPaysageSablier\(actif\)/);
assert.match(module, /orientation\?\.lock\?\.\('landscape'\)/);
assert.match(module, /orientation\?\.unlock\?\.\(\)/);
assert.doesNotMatch(coque, /rpg-orientation-portrait|createPortal|stopImmediatePropagation/);
assert.match(android, /SCREEN_ORIENTATION_SENSOR_LANDSCAPE/);
assert.match(duel, /onNativeEnter: \(\) =>/);
assert.match(duel, /orientation\?\.lock\?\.\('landscape'\)/);
assert.match(fullscreen, /onNativeEnterRef\.current\?\.\(\)/);
console.log('✓ Le Sablier verrouille le paysage et reste interactif sur mobile.');
