import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');

test('le souffle froid couvre toute la table quand l’effet inclut les alliés', () => {
  assert.match(page, /const touteLaTable = Boolean\(/);
  assert.match(page, /arrivee\?\.cible === 'toutes-creatures' && arrivee\?\.inclutAllies/);
  assert.match(page, /setGelMasseFx\(\{ type, camp, token, carteId: id, touteLaTable \}\)/);
  assert.match(page, /rpg-mass-freeze--table/);
  const css = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  assert.match(css, /\.rpg-mass-freeze--table \{[^}]*top: 4%;[^}]*bottom: 6%;/);
});
