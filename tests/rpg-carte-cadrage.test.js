import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { cadresSablier } from '../src/games/rpgCadreSablier.js';
import { RPG_DUEL_CARDS, carteEstArme } from '../src/games/rpgCards.js';
import { RPG_TOUR_SAUVAGE_CREATURES } from '../src/games/rpgToursMondeSauvage.js';

const racine = new URL('../', import.meta.url);
const lire = (chemin) => readFileSync(new URL(chemin, racine), 'utf8');

test('chaque cadrage vise une illustration livrée, une seule fois, sans découvrir le bas', () => {
  const css = lire('src/games/rpg-cadrage-illustrations.css');
  const vues = [...css.matchAll(/\/cards\/([^']+)\.'\]/g)].map(([, nom]) => nom);
  assert.ok(vues.length > 400);
  assert.equal(new Set(vues).size, vues.length, 'une peinture n’a qu’un cadrage');
  const absentes = vues.filter((nom) => !['jpg', 'webp'].some((ext) => existsSync(new URL(`public/cards/${nom}.${ext}`, racine))));
  assert.deepEqual(absentes, []);
  // La fenêtre montre 52 % de la peinture : plus bas que 48, elle en sortirait.
  for (const [, valeur] of css.matchAll(/--cadrage: (\d+);/g)) assert.ok(Number(valeur) <= 48);
  // Au-delà de 2, la peinture descendrait sous le bord du cadre.
  for (const [, valeur] of css.matchAll(/--cadrage: -(\d+);/g)) assert.ok(Number(valeur) <= 2);
});

test('les 48 nouvelles peintures sauvages ont un cadrage de visage dans les aperçus', () => {
  const css = lire('src/games/rpg-cadrage-illustrations.css');
  const manquantes = RPG_TOUR_SAUVAGE_CREATURES
    .map(({ id }) => id)
    .filter((id) => !css.includes(`img[src*='/cards/${id}.']`));
  assert.equal(RPG_TOUR_SAUVAGE_CREATURES.length, 48);
  assert.deepEqual(manquantes, [], 'chaque nouvelle carte pointe vers son cadrage dédié');
});

test('sur la table, la peinture tient dans la fenêtre du cadre, tête comprise', () => {
  assert.match(lire('src/games/rpg-carte-moderne.css'), /data-cadre='table'\]\) > img:not\(#carte-moderne\) \{\s*box-sizing: border-box;\s*padding: 4\.6cqw 4\.6cqw 3cqw;\s*object-fit: cover;\s*object-position: 50% 0;/);
});

test('au survol, la peinture garde sa hauteur de repos', () => {
  const [, etapes] = lire('src/games/rpg-cadre-carte.css').match(/@keyframes rpg-cadre-peinture-flottante \{([\s\S]*?)\n\}/);
  const positions = [...etapes.matchAll(/object-position: \S+ ([^;]+);/g)].map(([, y]) => y);
  assert.deepEqual(positions, ['0', '0']);
});

test('les copies de l’hologramme d’Infiltration suivent le cadrage de l’illustration', () => {
  const css = lire('src/games/rpg-carte-moderne.css');
  for (const face of ["data-cadre='carte'", "data-cadre='table'"]) {
    const hote = `:is(body, #carte-moderne) :has(> .rpg-face-moderne[${face}])`;
    assert.ok(css.includes(`${hote} > .rpg-card__glitch :is(.rpg-card__glitch-rgb, img):not(#carte-moderne),\n${hote} > img:not(#carte-moderne) {`), face);
  }
});

test('la face écrite applique le cadrage de son illustration', () => {
  assert.match(lire('src/games/rpg-carte-moderne.css'), /object-position: 50% calc\(var\(--cadrage, 0\) \* -1\.1cqw\);/);
  assert.match(lire('src/games/RpgCadreCarte.jsx'), /import '\.\/rpg-cadrage-illustrations\.css';/);
});

test('une arme a un cadre d’acier, et garde la couleur de son élément au bandeau', () => {
  const dessins = (carte) => Object.values(cadresSablier(carte)).map(decodeURIComponent);
  const armes = RPG_DUEL_CARDS.filter(carteEstArme);
  assert.ok(armes.length > 0);
  for (const arme of armes) for (const dessin of dessins(arme)) assert.match(dessin, /#69737d/, arme.id);
  const creature = RPG_DUEL_CARDS.find((carte) => carte.kind === 'creature');
  for (const dessin of dessins(creature)) assert.doesNotMatch(dessin, /#69737d/);
  assert.notEqual(cadresSablier({ kind: 'arme', element: 'braise' }).carte, cadresSablier({ kind: 'arme', element: 'neige' }).carte);
});

test('la main, le plateau et les petites vignettes restent en 4:5 ; toute carte écrite est en 3:4', () => {
  const carte = RPG_DUEL_CARDS.find(({ kind }) => kind === 'creature');
  for (const ecu of [false, true]) for (const [format, dessin] of Object.entries(cadresSablier(carte, { ecu }))) {
    assert.ok(decodeURIComponent(dessin).includes(`viewBox="0 0 500 ${format === 'haute' ? 667 : 625}"`), format);
  }
  assert.match(lire('src/games/rpg-carte-moderne.css'), /:is\(body, #carte-moderne\) :has\(> \.rpg-face-moderne\[data-format='haut'\]\) \{ aspect-ratio: 3 \/ 4; \}/);
  assert.match(lire('src/games/RpgCadreCarte.jsx'), /haute = !table && !complete/, 'aperçu, catalogue et deck sont en 3:4');
  for (const page of ['RpgSouk', 'RpgBoosterOuverture', 'RpgCoffretBienvenue']) {
    assert.match(lire(`src/games/${page}.jsx`), /<RpgFaceCarte carte=\{carte\} haute \/>/, page);
  }
  for (const feuille of ['battle', 'carte-moderne', 'main-eventail-pc', 'main-eventail-mobile', 'moba', 'souk']) {
    assert.doesNotMatch(lire(`src/games/rpg-${feuille}.css`), /aspect-ratio: 2 \/ 3/, feuille);
  }
  for (const page of ['RpgDuelPage', 'RpgMobaBoard', 'RpgSouk']) {
    assert.doesNotMatch(lire(`src/games/${page}.jsx`), /<Rpg(?:Cadre|Face)Carte [^>]*longue/, page);
  }
});
