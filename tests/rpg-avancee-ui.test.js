/** L'avancée côté écran : les cases légales deviennent des boutons, la
 *  créature cliquée les montre, le sorcier avance avant de frapper, et une
 *  carte qui a percé se dessine dans la rangée qu'elle occupe. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/games/rpg-mana-essai.css', import.meta.url), 'utf8');

test('les cases se lisent sur la rangée réelle, envahisseurs compris', () => {
  assert.match(page, /occupantsDeCamp\(duel, campPose\)\.map\(\(\{ entite, index \}\) => \[entite\.id, index \+ 1\]\)/);
});
