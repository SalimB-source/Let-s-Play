import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
const mobile = readFileSync(new URL('../src/games/rpg-mobile.css', import.meta.url), 'utf8');
const portrait = readFileSync(new URL('../src/games/rpg-portrait.css', import.meta.url), 'utf8');
const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');

test('la consigne suit la piste du champ adverse en portrait et paysage', () => {
  assert.match(css, /\.rpg-battle--touch \.card-table > \.rpg-annonce-action\s*\{\s*grid-area:\s*enemy;\s*inset:\s*auto 0 0;\s*height:\s*0;/);
  assert.match(css, /@media \(orientation: portrait\)\s*\{\s*\.rpg-battle--touch \.card-table > \.rpg-annonce-action\s*\{\s*grid-area:\s*ennemi;\s*bottom:\s*-2px;/);
  assert.match(mobile, /"enemy-mana enemy controls"/);
  assert.match(portrait, /"ennemi"\s*"equipe"/);
  assert.match(portrait, /\.card-row--ennemi::after\s*\{[^}]*bottom:\s*-3px;[^}]*height:\s*2px;/);
});

test('la consigne reste annoncée et laisse passer les gestes, sauf son bouton', () => {
  assert.match(page, /className=\{`rpg-annonce-action[^]*?role="status"\s+aria-live="polite"/);
  assert.match(css, /\.rpg-annonce-action\s*\{[^}]*pointer-events:\s*none/);
  assert.match(css, /\.rpg-annonce-action__choix\s*\{[^}]*pointer-events:\s*auto/);
});
