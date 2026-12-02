import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
const impacts = readFileSync(new URL('../src/games/useRpgMythicImpact.js', import.meta.url), 'utf8');

test('les arrivées mythiques ne lancent plus de vidéos et les fichiers sont supprimés', () => {
  assert.doesNotMatch(page, /RPG_MYTHIQUE_VIDEOS|videoMythique|rpg-mythique-video|<video\b/);
  assert.doesNotMatch(styles, /rpg-mythique-video/);
  for (const nom of ['2acb09c0-ea62-11f1-a274-a3e216f7a513.mp4', 'c3962090-ea5d-11f1-a274-a3e216f7a513.mp4']) {
    assert.equal(existsSync(new URL(`../public/${nom}`, import.meta.url)), false);
    assert.equal(page.includes(nom), false);
  }
});

test('les voix et effets d’impact des arrivées restent en place', () => {
  assert.match(page, /rpgArrivalVoiceUrl\(carteId\)/);
  assert.match(page, /playCardVoice\(url, rang \* 0\.14\)/);
  assert.match(impacts, /playMythicImpact\(/);
});
