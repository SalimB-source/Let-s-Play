import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import {
  DUREE_REAGENCEMENT_CREATURE_MS,
  animerDeplacementsCreatures,
  deplacementsReagencementCreatures,
  positionsReagencementCreatures,
} from '../src/games/rpgReagencementCreatures.js';

const lirePage = () => readFile(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');

function fixerPosition(element, left, top) {
  Object.defineProperties(element, {
    offsetLeft: { configurable: true, value: left },
    offsetTop: { configurable: true, value: top },
  });
}

test('la mesure suit la carte réellement posée, même dans une prison ou une pile repliée', () => {
  const dom = new JSDOM(`
    <div class="card-table">
      <div class="card-row card-row--equipe">
        <span class="rpg-card-stack" data-entites-pile="tete pile-cachee">
          <button data-entity-id="tete"></button>
        </span>
        <span class="rpg-card-prison"><button data-entity-id="capteur"></button></span>
      </div>
    </div>
  `);
  try {
    const doc = dom.window.document;
    const pile = doc.querySelector('.rpg-card-stack');
    const prison = doc.querySelector('.rpg-card-prison');
    fixerPosition(pile, 36, 8);
    fixerPosition(prison, 188, 8);

    const positions = positionsReagencementCreatures(doc.querySelector('.card-table'));
    assert.deepEqual([...positions.keys()].sort(), ['capteur', 'pile-cachee', 'tete']);
    assert.equal(positions.get('tete').element, pile, 'le bloc de pile entier est mesuré');
    assert.equal(positions.get('pile-cachee').element, pile, 'la carte masquée partage la position de sa pile');
    assert.equal(positions.get('capteur').element, prison, 'la prison complète suit sa carte imbriquée');
    assert.equal(positions.get('capteur').left, 188);
  } finally {
    dom.window.close();
  }
});

test('seules les survivantes déplacées dans la rangée d’une créature morte sont retenues', () => {
  const equipe = {};
  const ennemi = {};
  const bloc = (nom) => ({ nom });
  const avant = new Map([
    ['morte', { rangee: equipe, element: bloc('morte'), left: 0, top: 0 }],
    ['survivante-a', { rangee: equipe, element: bloc('a'), left: 100, top: 0 }],
    ['survivante-b', { rangee: equipe, element: bloc('b'), left: 200, top: 0 }],
    ['ennemie', { rangee: ennemi, element: bloc('ennemie'), left: 220, top: 0 }],
  ]);
  const apres = new Map([
    ['survivante-a', { rangee: equipe, element: bloc('a-apres'), left: 0, top: 0 }],
    ['survivante-b', { rangee: equipe, element: bloc('b-apres'), left: 100, top: 0 }],
    ['ennemie', { rangee: ennemi, element: bloc('ennemie-apres'), left: 100, top: 0 }],
    ['nouvelle', { rangee: equipe, element: bloc('nouvelle'), left: 200, top: 0 }],
  ]);

  const mouvements = deplacementsReagencementCreatures(avant, apres, ['morte']);
  assert.deepEqual(mouvements.map(({ dx, dy }) => [dx, dy]), [[100, 0], [100, 0]]);
  assert.deepEqual(mouvements.map(({ element }) => element.nom), ['a-apres', 'b-apres']);
  assert.deepEqual(deplacementsReagencementCreatures(avant, apres, []), [], 'sans mort, aucun geste');
  assert.deepEqual(deplacementsReagencementCreatures(avant, avant, ['morte']), [], 'une mort sans déplacement n’anime rien');
});

test('l’animation utilise les décalages de position, sans toucher à transform ni aux FX individuels', () => {
  let trames;
  let options;
  const animation = { cancel() { this.annulee = true; } };
  const element = {
    ownerDocument: { defaultView: { getComputedStyle: () => ({ left: '12px', top: '-2px' }) } },
    animate(clefs, reglage) {
      trames = clefs;
      options = reglage;
      return animation;
    },
  };

  const lancees = animerDeplacementsCreatures([{ element, dx: -30, dy: 8 }], 360);
  assert.equal(lancees[0], animation);
  assert.deepEqual(trames, [
    { left: '-18px', top: '6px' },
    { left: '12px', top: '-2px' },
  ]);
  assert.equal(options.duration, 360);
  assert.equal(options.fill, 'none');
  assert.match(options.easing, /cubic-bezier/);
  assert.ok(!('transform' in trames[0]) && !('translate' in trames[0]),
    'les transforms et les propriétés de mouvement des cinématiques ne sont pas animés');
  lancees[0].onfinish();
  assert.equal(animation.annulee, true, 'l’effet WAAPI est libéré après son retour à la position CSS');
  assert.equal(DUREE_REAGENCEMENT_CREATURE_MS, 420);

  assert.deepEqual(animerDeplacementsCreatures([{ element: {}, dx: 10, dy: 0 }]), [],
    'sans Web Animations, le duel garde simplement son placement normal');
});

test('la page compare les positions avant/après la mort et respecte les réglages de mouvement', async () => {
  const page = await lirePage();
  assert.match(page, /instantane\.positionsReagencement = positionsReagencementCreatures\(table\)/,
    'la rangée d’origine est mesurée dans l’instantané pris avant l’action');
  assert.match(page, /useLayoutEffect\(\(\) => \{\s*const attente = reagencementCreaturesEnAttenteRef\.current/,
    'la nouvelle position est mesurée après le commit React');
  assert.match(page, /rpgAnimationsReduites\(animReduite\)/,
    'le geste est supprimé en mode réduit, y compris avec la préférence système');
  assert.match(page, /dureeAnimation\(DUREE_REAGENCEMENT_CREATURE_MS\)/,
    'la durée suit le réglage de vitesse du joueur');
  assert.match(page, /const idsCreaturesDetruites = new Set\(disparues[\s\S]*?\.filter\(\(entite\) => !entite\.isTerrain\)/,
    'seules les morts de créatures (pas la disparition des terrains) déclenchent le réagencement');
});
