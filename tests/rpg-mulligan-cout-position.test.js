import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('le coût du mulligan est aligné en haut sur la première pierre d’effet', () => {
  const css = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  const selector = '.rpg-battle .rpg-mulligan__card[data-mulligan-index] .rpg-mana-cost.rpg-mana-cost--or';
  const start = css.indexOf(`${selector} {`);
  assert.ok(start >= 0);
  const rule = css.slice(start, css.indexOf('}', start) + 1);
  assert.match(rule, /position:\s*absolute;/);
  assert.match(rule, /top:\s*var\(--rpg-card-element-marker-top, 5%\);/);
  assert.match(rule, /left:\s*var\(--rpg-card-element-marker-left, 6%\);/);
  assert.match(rule, /pointer-events:\s*none;/);
});
