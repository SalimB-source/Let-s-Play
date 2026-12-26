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

test('les survivantes déplacées après une disparition glissent vers leur nouvelle place', () => {
  const equipe = {};
  const ennemis = {};
  const bloc = (nom) => ({ nom });
  const avant = new Map([
    ['disparue', { rangee: equipe, element: bloc('disparue'), left: 0, top: 0 }],
    ['survivante-a', { rangee: equipe, element: bloc('a'), left: 100, top: 0 }],
    ['survivante-b', { rangee: equipe, element: bloc('b'), left: 200, top: 0 }],
    ['ennemie', { rangee: ennemis, element: bloc('ennemie'), left: 220, top: 0 }],
  ]);
  const apres = new Map([
    ['survivante-a', { rangee: equipe, element: bloc('a-apres'), left: 0, top: 0 }],
    ['survivante-b', { rangee: equipe, element: bloc('b-apres'), left: 100, top: 0 }],
    ['ennemie', { rangee: ennemis, element: bloc('ennemie-apres'), left: 220, top: 0 }],
  ]);

  const mouvements = deplacementsReagencementCreatures(avant, apres);
  assert.deepEqual(mouvements.map(({ dx, dy }) => [dx, dy]), [[100, 0], [100, 0]]);
  assert.deepEqual(mouvements.map(({ element }) => element.nom), ['a-apres', 'b-apres']);
  assert.deepEqual(deplacementsReagencementCreatures(avant, avant), [], 'sans changement de place, aucun geste');
});

test('l’arrivée d’une créature anime les voisines qui se décalent pour lui faire place', () => {
  const equipe = {};
  const bloc = (nom) => ({ nom });
  const avant = new Map([
    ['voisine-a', { rangee: equipe, element: bloc('a-avant'), left: 0, top: 0 }],
    ['voisine-b', { rangee: equipe, element: bloc('b-avant'), left: 100, top: 0 }],
  ]);
  const apres = new Map([
    ['voisine-a', { rangee: equipe, element: bloc('a-apres'), left: 100, top: 0 }],
    ['voisine-b', { rangee: equipe, element: bloc('b-apres'), left: 200, top: 0 }],
    ['arrivante', { rangee: equipe, element: bloc('arrivante'), left: 0, top: 0 }],
  ]);

  const mouvements = deplacementsReagencementCreatures(avant, apres);
  assert.deepEqual(mouvements.map(({ dx, dy }) => [dx, dy]), [[-100, 0], [-100, 0]]);
  assert.deepEqual(mouvements.map(({ element }) => element.nom), ['a-apres', 'b-apres'],
    'la carte entrante garde sa cinématique d’arrivée, seules les voisines se déplacent');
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
  assert.equal(options.delay, 0);
  assert.match(options.easing, /cubic-bezier/);
  assert.ok(!('transform' in trames[0]) && !('translate' in trames[0]),
    'les transforms et les propriétés de mouvement des cinématiques ne sont pas animés');
  lancees[0].onfinish();
  assert.equal(animation.annulee, true, 'l’effet WAAPI est libéré après son retour à la position CSS');
  assert.equal(DUREE_REAGENCEMENT_CREATURE_MS, 420);

  assert.deepEqual(animerDeplacementsCreatures([{ element: {}, dx: 10, dy: 0 }]), [],
    'sans Web Animations, le duel garde simplement son placement normal');
});

test('pendant les adieux, les survivantes gardent leur place ; une arrivante ouvre la sienne tout de suite', () => {
  const reglages = [];
  const element = { animate: (clefs, options) => { reglages.push([clefs[0].left, options.delay, options.fill]); return {}; } };
  animerDeplacementsCreatures([{ element, dx: 80, dy: 0 }, { element, dx: -40, dy: 0, accueil: true }], 360, 1600);
  assert.deepEqual(reglages, [['80px', 1600, 'backwards'], ['-40px', 0, 'backwards']]);
  animerDeplacementsCreatures([{ element, dx: 80, dy: 0 }], 360, -200);
  assert.equal(reglages[2][1], 0, 'des adieux déjà finis ne retardent rien');

  const equipe = {}, ennemis = {};
  const place = (rangee, left) => ({ rangee, element: {}, left, top: 0 });
  const avant = new Map([['a', place(equipe, 100)], ['morte', place(ennemis, 0)], ['b', place(ennemis, 100)]]);
  const apres = new Map([['a', place(equipe, 0)], ['nouvelle', place(equipe, 100)], ['b', place(ennemis, 50)]]);
  assert.deepEqual(deplacementsReagencementCreatures(avant, apres).map(({ dx, accueil }) => [dx, accueil]), [[100, true], [50, false]]);
});

test('la page compare les positions avant/après chaque changement de disposition', async () => {
  const page = await lirePage();
  assert.match(page, /instantane\.positionsReagencement = positionsReagencementCreatures\(table\)/,
    'la rangée d’origine est mesurée dans l’instantané pris avant l’action');
  assert.match(page, /useLayoutEffect\(\(\) => \{\s*const attente = reagencementCreaturesEnAttenteRef\.current/,
    'la nouvelle position est mesurée après le commit React');
  assert.match(page, /reagencementCreaturesEnAttenteRef\.current = \{\s*avant: attente\?\.avant \?\? positionsAvantReagencement,\s*\}/,
    'le snapshot précède aussi bien les arrivées que les départs et les changements de pile');
  assert.match(page, /rpgAnimationsReduites\(animReduite\)/,
    'le geste est supprimé en mode réduit, y compris avec la préférence système');
  assert.match(page, /dureeAnimation\(DUREE_REAGENCEMENT_CREATURE_MS\)/,
    'la durée suit le réglage de vitesse du joueur');
});
