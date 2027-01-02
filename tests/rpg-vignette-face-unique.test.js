import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('une vignette à face écrite ne pose pas une seconde image sous le cadre', () => {
  const page = lire('RpgDuelPage.jsx');
  // La fenêtre « Choix de carte » (Porteur de la plume, Convoi…) : une seule
  // image, celle de RpgFaceCarte. Deux <img> empilées doublaient la hauteur et
  // écrasaient la peinture dans une bande en haut du cadre.
  assert.match(page, /<span className="rpg-cadre-vignette"><RpgFaceCarte carte=\{cardById\(c\.id\)\} \/><\/span>/);
  assert.doesNotMatch(page, /<span className="rpg-cadre-vignette"><img src=\{cardArt\(c\.id\)\}/);
  assert.doesNotMatch(page, /<img src=\{cardArt\(c\.id\)\} alt="" \/><RpgFaceCarte/);

  // L'atelier de deck Conquête : même piège, la seconde image débordait sous
  // la vignette quand le conteneur ne rognait pas ses bords.
  const atelier = lire('RpgMobaDeckEditor.jsx');
  assert.doesNotMatch(atelier, /moba__editor-card-art"[^>]*><img[^>]*\/><RpgFaceCarte/);
  assert.match(atelier, /className="moba__editor-card-art"[\s\S]{0,200}?><RpgFaceCarte carte=\{card\} \/><\/button>/);
  assert.match(atelier, /<span className="moba__editor-card-art"><RpgFaceCarte carte=\{card\} \/><\/span>/);
  // Aucune image nue ne doit réapparaître dans ces deux vignettes.
  assert.doesNotMatch(atelier, /moba__editor-card-art"[^>]*><img /);
});
