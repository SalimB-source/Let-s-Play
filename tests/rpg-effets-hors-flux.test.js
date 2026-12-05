import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');

// Ces calques ont deux blocs : géométrie puis habillage en fin de feuille.
// Vérifier toutes les déclarations évite qu'un habillage les remette en relatif.
for (const classe of ['rpg-roue-feu', 'rpg-tempete-sable-zone']) {
  test(`${classe} : l’habillage conserve le calque hors de la grille`, () => {
    const positions = [];
    for (const [, selecteurs, declarations] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!selecteurs.split(',').some(s => s.trim() === `.${classe}`)) continue;
      for (const [, position] of declarations.matchAll(/(?:^|;)\s*position:\s*([^;]+);/g)) positions.push(position.trim());
    }
    assert.ok(positions.length > 0, 'le calque possède un positionnement explicite');
    assert.ok(positions.every(position => position === 'absolute'), 'aucun habillage ne remet l’effet dans le flux');
  });
}
