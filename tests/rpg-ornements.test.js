import test from 'node:test';
import assert from 'node:assert/strict';
import { nombreAjouts, elementPortail, matiereBordure } from '../src/games/rpgOrnements.js';
import { cardById } from '../src/games/rpgCards.js';
import { readFileSync } from 'node:fs';

test('les ajouts comptent les doublons et les remplacements sans confondre un retrait', () => {
  assert.equal(nombreAjouts(['a', 'a'], ['a', 'a', 'a']), 1);
  assert.equal(nombreAjouts(['a', 'b'], ['a', 'c']), 1);
  assert.equal(nombreAjouts(['a', 'b'], ['b', 'a']), 0);
  assert.equal(nombreAjouts(['a', 'b'], ['a']), 0);
  assert.equal(nombreAjouts([], []), 0);
});

test('portails et matières suivent les cartes et les décors', () => {
  assert.equal(elementPortail(cardById('ashigaru-des-braises')), 'braise');
  assert.equal(elementPortail(cardById('poigne-de-givre')), 'givre');
  assert.equal(elementPortail(null), 'sable');
  assert.equal(matiereBordure('port-des-corsaires'), 'bois');
  assert.equal(matiereBordure('table-des-heures'), 'metal');
  assert.equal(matiereBordure('erg-des-ksour'), 'pierre');
  assert.equal(matiereBordure('inconnu'), 'pierre');
});

test('sur PC, seul le cadre décoratif des plateaux est masqué', () => {
  const css = readFileSync(new URL('../src/games/rpg-ornements.css', import.meta.url), 'utf8');
  const bloc = css.match(/@media \(hover: hover\) and \(pointer: fine\)\s*\{([\s\S]*?)\n\}/)?.[1];
  assert.ok(bloc, 'la règle est réservée aux appareils à souris');
  assert.match(bloc, /\.rpg-battle\[data-scene="duel"\] \.card-table > \.rpg-bordure/);
  assert.match(bloc, /\.moba > \.rpg-bordure\s*\{\s*display:\s*none/);
  assert.doesNotMatch(bloc, /\.rpg-card|\.card-row|\.rpg-plateau-lisere|\.moba__slot/);
});
