import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { readFileSync, existsSync } from 'node:fs';
import { angleCosmos, COSMOS_HEURE } from '../src/games/rpgCosmosVivant.js';
import { RPG_DECORS_ANIMES } from '../src/games/rpgDecorsAnimes.js';
import { RPG_PLATEAU_MUSIC_FILES } from '../src/games/rpgPlateauMusic.js';
import { tableSceneTheme } from '../src/games/rpgTableSceneThemes.js';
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
  assert.equal(angleCosmos(0), 0);
  assert.equal(angleCosmos(45), Math.PI / 2);
  assert.equal(angleCosmos(90), Math.PI);
  assert.equal(angleCosmos(180), 0);
  assert.equal(angleCosmos(180000045), angleCosmos(45));
  assert.equal(angleCosmos(COSMOS_HEURE / 2, COSMOS_HEURE), Math.PI, 'le rayon d’heure a son propre rythme');
  for (const t of [-1, NaN, Infinity]) assert.equal(angleCosmos(t), 0);
});

test('la galaxie peinte tourne dans la scène commune, au fond d’un relief modelé', () => {
  const theme = tableSceneTheme('galaxie-des-heures');
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  assert.ok(theme.terrainModele.bas < 0 && theme.terrainModele.haut > 0, 'ciel en creux, ruines en relief');
  assert.equal(theme.cameraFixe, true, 'la peinture reste calée sous les calques et les cartes');
  assert.deepEqual(theme.reliefs, []);
  assert.match(source('../src/games/rpgTableScene.js'), /vivant = installerCosmosVivant\(tableMaterial, cosmos, terrainImage\)/);
  assert.doesNotMatch(source('../src/games/rpgSceneModules.js'), /galaxie/, 'plus de moteur séparé');
  const { cosmos } = RPG_DECORS_ANIMES['galaxie-des-heures'];
  assert.ok(cosmos.rayons.every(r => r > 300 && r < 400), 'le puits tient dans la hauteur de la table');
  for (const [x, y] of cosmos.cristaux) {
    assert.ok(Math.hypot((x - 600) / cosmos.rayons[0], (y - 400) / cosmos.rayons[1]) > 1, 'aucune lueur de cristal sur la galaxie');
  }
});

test('les points d’accroche du shader existent toujours dans la matière Three.js', () => {
  const shader = THREE.ShaderLib.standard.fragmentShader;
  for (const morceau of ['common', 'map_fragment', 'emissivemap_fragment', 'opaque_fragment']) {
    assert.ok(shader.includes(`#include <${morceau}>`), morceau);
    assert.ok(source('../src/games/rpgCosmosVivant.js').includes(`'#include <${morceau}>'`), morceau);
  }
});

test('la Galaxie joue « Celestial Horizon »', () => {
  assert.match(RPG_PLATEAU_MUSIC_FILES['galaxie-des-heures'], /audio\/celestial-horizon\.mp3$/);
  assert.ok(existsSync(new URL('../public/audio/celestial-horizon.mp3', import.meta.url)));
});

test('le décor est non interactif, découpé sur la vraie frontière et s’arrête quand il faut', () => {
  assert.match(source('../src/games/RpgTableScene3D.jsx'), /aria-hidden="true"/);
  const css = source('../src/games/rpg-battle.css');
  assert.match(css, /\.rpg-table-3d\s*\{[^}]*pointer-events: none/s);
  assert.match(css, /\.rpg-table-3d\s*\{[^}]*z-index: 0/s, 'le canvas 3D passe au-dessus du fond du plateau');
  assert.match(css, /\.rpg-table-3d--joueur\s*\{[^}]*clip-path: inset\(var\(--rpg-frontiere/s);
  assert.match(css, /\.rpg-table-3d--adverse\s*\{[^}]*--rpg-frontiere/s);
  const page = source('../src/games/RpgDuelPage.jsx');
  assert.match(page, /\{plateauDecoupe && \(/, 'les deux moitiés possèdent leur scène 3D, quel que soit le plateau');
  assert.doesNotMatch(page, /decor3dDisponible|plateauAdverse.id === 'galaxie-des-heures'/, 'aucune restriction 3D aux plateaux partagés');
  assert.match(page, /paused=\{animReduite \|\| Boolean/);
});
