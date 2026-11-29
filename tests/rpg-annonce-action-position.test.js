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

test('les bulles sont remontées au-dessus de la médiane, même pendant une annonce de tour', () => {
  const bulle = css.match(/\.rpg-annonce-action\s*\{([^}]*)\}/)?.[1] ?? '';
  const avecTour = css.match(/\.rpg-annonce-action\.is-avec-annonce-tour\s*\{([^}]*)\}/)?.[1] ?? '';
  assert.match(bulle, /--rpg-annonce-action-remontee:\s*clamp\(18px,\s*3\.5vh,\s*32px\)/);
  assert.match(bulle, /transform:\s*translateY\(calc\(-1 \* var\(--rpg-annonce-action-remontee\)\)\)/);
  assert.match(avecTour, /translateY\(calc\(-1 \* \(var\(--rpg-annonce-action-remontee\) \+ clamp\(34px,\s*4\.2vh,\s*44px\)\)\)\)/);
});

test('la consigne reste annoncée et laisse passer les gestes, sauf son bouton', () => {
  assert.match(page, /className=\{`rpg-annonce-action[^]*?role="status"\s+aria-live="polite"/);
  assert.match(css, /\.rpg-annonce-action\s*\{[^}]*pointer-events:\s*none/);
  assert.match(css, /\.rpg-annonce-action__choix\s*\{[^}]*pointer-events:\s*auto/);
});
