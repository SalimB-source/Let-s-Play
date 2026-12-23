import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { readFileSync, existsSync } from 'node:fs';
import { RPG_GALAXY_PALETTE, galaxyAngle, galaxyLayout, createGalaxyModel, disposeGalaxyModel } from '../src/games/rpgGalaxyScene.js';
import { plateauParId, resoudrePlateauxDuDuel, vignettePlateauRelative } from '../src/games/rpgPlateaux.js';

const source = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('la galaxie est un plateau choisi, avec fond 4K et vignette locale', () => {
  const plateau = plateauParId('galaxie-des-heures');
  assert.notEqual(plateau.choixSeulement, true, 'également imposée par les decks des Souverains');
  assert.ok(existsSync(new URL(`../public/${plateau.fichier}`, import.meta.url)));
  assert.ok(existsSync(new URL(`../public/${vignettePlateauRelative(plateau)}`, import.meta.url)));
  const resolved = resoudrePlateauxDuDuel({ plateauChoisi: plateau.id, deckJoueur: 'cour-des-djinns', deckAdverse: 'veilleurs-du-desert', rng: () => .5 });
  assert.equal(resolved.joueur.plateau.id, plateau.id);
  assert.equal(resolved.adversaire.plateau.id, plateau.id, 'la galaxie remplace aussi le terrain adverse');
  assert.equal(resolved.principal.plateau.id, plateau.id);
  assert.equal(resolved.decouper, false, 'une seule galaxie sur toute la table');
});

test('la galaxie choisie remplace le bois sans changer les autres plateaux ni le hasard', () => {
  const args = { deckJoueur: 'cour-des-djinns', deckAdverse: 'cour-des-djinns' };
  assert.equal(resoudrePlateauxDuDuel(args).adversaire.plateau.id, 'table-des-heures');
  const galaxie = resoudrePlateauxDuDuel({ ...args, plateauChoisi: 'galaxie-des-heures' });
  assert.equal(galaxie.adversaire.plateau.id, 'galaxie-des-heures');
  assert.equal(galaxie.decouper, false);
  const classique = resoudrePlateauxDuDuel({ ...args, plateauChoisi: 'erg-du-sahara' });
  assert.equal(classique.adversaire.plateau.id, 'table-des-heures');
  assert.equal(classique.decouper, true, 'les autres choix restent limités au camp du joueur');
  let appelsGalaxie = 0, appelsClassique = 0;
  const variantes = { deckAdverse: 'serment-des-neuf-hivers', variantesFantaisistes: true };
  resoudrePlateauxDuDuel({ ...variantes, plateauChoisi: 'galaxie-des-heures', rng: () => { appelsGalaxie++; return .8; } });
  resoudrePlateauxDuDuel({ ...variantes, plateauChoisi: 'erg-du-sahara', rng: () => { appelsClassique++; return .8; } });
  assert.equal(appelsGalaxie, appelsClassique);
  assert.equal(appelsGalaxie, 1);
});

test('la rotation fait un tour régulier en trois minutes, sans dérive infinie', () => {
  assert.equal(galaxyAngle(0), 0);
  assert.equal(galaxyAngle(45), Math.PI / 2);
  assert.equal(galaxyAngle(90), Math.PI);
  assert.equal(galaxyAngle(180), 0);
  assert.equal(galaxyAngle(180000045), galaxyAngle(45));
  for (const t of [-1, NaN, Infinity]) assert.equal(galaxyAngle(t), 0);
});

test('les étoiles sont déterministes, colorées et disposées dans un volume fini', () => {
  const layout = galaxyLayout(1000);
  assert.deepEqual(layout, galaxyLayout(1000));
  assert.notDeepEqual(layout.positions, galaxyLayout(1000, 9).positions);
  assert.equal(layout.positions.length, 3000);
  assert.ok(layout.positions.every(Number.isFinite));
  assert.ok(layout.positions.every(value => Math.abs(value) < 5));
  assert.ok(layout.colors.every(value => value >= 0 && value <= 1));
  const zs = layout.positions.filter((_, i) => i % 3 === 2);
  assert.ok(Math.min(...zs) < -.1 && Math.max(...zs) > .1, 'épaisseur 3D, pas une simple image');
});

test('le modèle mobile réduit le nombre d’étoiles et libère toutes ses ressources', () => {
  for (const coarse of [false, true]) {
    const { group, material } = createGalaxyModel({ coarse });
    const points = group.children.find(object => object.isPoints);
    assert.equal(points.geometry.attributes.position.count, coarse ? 3800 : 7600);
    assert.equal(group.children.length, 2, 'un nuage et une nébuleuse, sans post-traitement');
    assert.equal(material.depthWrite, false);
    assert.equal(material.blending, THREE.AdditiveBlending);
    const freed = [];
    group.traverse(object => {
      object.geometry?.addEventListener('dispose', () => freed.push('geometry'));
      object.material?.addEventListener('dispose', () => freed.push('material'));
    });
    disposeGalaxyModel(group);
    assert.deepEqual(freed.sort(), ['geometry', 'geometry', 'material', 'material']);
  }
});

test('le décor est chargé à la demande, non interactif et découpé sur la vraie frontière', () => {
  const component = source('../src/games/RpgTableScene3D.jsx');
  assert.match(component, /await chargerMontageScene\(plateau\.id\)/);
  assert.match(source('../src/games/rpgSceneModules.js'), /import\('\.\/rpgGalaxyScene\.js'\)/);
  assert.match(component, /aria-hidden="true"/);
  const css = source('../src/games/rpg-battle.css');
  assert.match(css, /\.rpg-table-3d\s*\{[^}]*pointer-events: none/s);
  assert.match(css, /\.rpg-table-3d\s*\{[^}]*z-index: 0/s, 'le canvas 3D passe au-dessus du fond du plateau');
  assert.match(css, /\.rpg-table-3d--joueur\s*\{[^}]*clip-path: inset\(var\(--rpg-frontiere/s);
  assert.match(css, /\.rpg-table-3d--adverse\s*\{[^}]*--rpg-frontiere/s);
});

test('la boucle respecte la visibilité, la pause, le mouvement réduit et la perte du contexte', () => {
  const renderer = source('../src/games/rpgGalaxyScene.js');
  for (const hook of ['visibilitychange', 'prefers-reduced-motion: reduce', 'webglcontextlost', 'webglcontextrestored', 'cancelAnimationFrame', 'observer?.disconnect()', 'renderer.dispose()']) {
    assert.ok(renderer.includes(hook), hook);
  }
  assert.match(renderer, /paused \|\| document.hidden/);
  assert.match(renderer, /if \(motion\?\.matches\) \{\s*try \{ draw\(\); \}/);
  const page = source('../src/games/RpgDuelPage.jsx');
  assert.match(page, /\{plateauDecoupe && \(/, 'les deux moitiés possèdent leur scène 3D, quel que soit le plateau');
  assert.doesNotMatch(page, /decor3dDisponible|plateauAdverse.id === 'galaxie-des-heures'/, 'aucune restriction 3D aux plateaux partagés');
  assert.match(page, /paused=\{animReduite \|\| Boolean/);
});


test('la spirale est bleu clair, sur un fond bleu nuit violet moins sombre', () => {
  assert.ok(source('../src/games/rpg-battle.css').includes(`background-color: ${RPG_GALAXY_PALETTE.background}`), 'le repli CSS garde le même bleu indigo');
  const fond = new THREE.Color(RPG_GALAXY_PALETTE.background);
  const ancien = new THREE.Color('#030611');
  const luminance = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
  assert.ok(luminance(fond) > luminance(ancien) * 5);
  assert.ok(fond.b > fond.g && fond.b > fond.r, 'fond bleu indigo');
  const { colors } = galaxyLayout(1000);
  for (let i = 0; i < colors.length; i += 3) {
    assert.ok(colors[i + 2] >= colors[i + 1] && colors[i + 1] >= colors[i], 'étoiles bleu clair, sans ancien cœur doré');
  }
  const { group } = createGalaxyModel();
  try {
    const halo = group.children.find(part => part.isMesh);
    assert.equal(halo.material.uniforms.armTint.value.getHexString(), new THREE.Color(RPG_GALAXY_PALETTE.spiral).getHexString());
    assert.equal(halo.material.uniforms.coreTint.value.getHexString(), new THREE.Color(RPG_GALAXY_PALETTE.core).getHexString());
  } finally { disposeGalaxyModel(group); }
});
