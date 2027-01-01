import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { existsSync, readFileSync } from 'node:fs';
import { RPG_DECORS_ANIMES } from '../src/games/rpgDecorsAnimes.js';
import { tablePlaqueFile, tableSceneTheme } from '../src/games/rpgTableSceneThemes.js';
import { plateauParId } from '../src/games/rpgPlateaux.js';
import { SAUVAGE_CYCLES, SAUVAGE_PAS, SAUVAGE_RUGISSEMENT, installerSauvageVivant } from '../src/games/rpgSauvageVivant.js';

const TERRAINS = { 'sylve-des-anciens': 'sylve', 'predateurs-de-la-canopee': 'predateurs', 'colosses-du-sous-bois': 'colosses' };
const source = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');

/** Le shader de la table tel que la scène le compile pour ce terrain. */
function shaderDe(id) {
  const material = new THREE.MeshStandardMaterial();
  const vivant = installerSauvageVivant(material, RPG_DECORS_ANIMES[id].sauvage, {});
  const shader = { uniforms: {}, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
  material.onBeforeCompile(shader);
  return { material, vivant, shader };
}

for (const [id, terrain] of Object.entries(TERRAINS)) {
  test(`${id} : peinture vue de dessus, relief modelé et cadrage fixe`, () => {
    const plateau = plateauParId(id);
    const theme = tableSceneTheme(id);
    assert.equal(theme.cameraFixe, true, 'la peinture reste calée sous les cartes');
    assert.equal(tablePlaqueFile(plateau), plateau.fichier);
    assert.deepEqual(theme.objets, []);
    assert.deepEqual(theme.reliefs, []);
    assert.ok(theme.terrainModele.bas < 0 && theme.terrainModele.haut > 0, 'eau ou lave en creux, rochers en relief');
    const relief = readFileSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url));
    assert.deepEqual([relief.readUInt32BE(16), relief.readUInt32BE(20)], [1200, 800]);
    assert.equal(relief[25], 2, 'PNG RVB : hauteurs, feuillages, liquides');
    assert.ok(theme.particles.count > 0);
  });

  test(`${id} : toutes ses zones tombent sur la peinture`, () => {
    const decor = RPG_DECORS_ANIMES[id];
    assert.equal(decor.type, 'sauvage');
    assert.equal(decor.sauvage.terrain, terrain);
    const { sceau, jades, crocs, ambres, lucioles = [], regards = [] } = decor.sauvage;
    assert.deepEqual(sceau.slice(0, 2), [600, 400], 'le sceau est au centre de la table');
    const pierres = jades ?? crocs ?? ambres;
    assert.equal(pierres.length, 8);
    assert.ok(pierres.every(([x, y]) => Math.hypot(x - 600, y - 400) < sceau[2]), 'les huit pierres sont dans le cercle');
    const horsSceau = [...lucioles, ...regards, ...(decor.sauvage.empreintes ?? [])];
    for (const [x, y] of horsSceau) {
      assert.ok(x > 0 && x < 1200 && y > 0 && y < 800);
      assert.ok(Math.hypot(x - 600, y - 400) > sceau[2], 'la vie du décor reste autour du sceau');
    }
  });

  test(`${id} : le shader se branche, avance avec le temps et se libère`, () => {
    const { material, vivant, shader } = shaderDe(id);
    assert.equal(material.customProgramCacheKey(), `sauvage-${terrain}`);
    assert.ok(!shader.fragmentShader.includes('#include <map_fragment>'), 'la lecture de la peinture est remplacée');
    assert.match(shader.fragmentShader, /totalEmissiveRadiance \+= sauvageLueur/);
    assert.doesNotMatch(shader.fragmentShader, /NaN|undefined/);
    vivant.animer(12.5);
    assert.equal(shader.uniforms.sauvageTemps.value, 12.5);
    let libere = false;
    shader.uniforms.sauvageZones.value.addEventListener('dispose', () => { libere = true; });
    vivant.dispose();
    assert.ok(libere, 'la carte des zones quitte la mémoire graphique');
  });
}

test('chaque grand événement tient dans son cycle', () => {
  assert.ok(SAUVAGE_RUGISSEMENT + 7.5 < SAUVAGE_CYCLES.predateurs, 'les griffures ont refroidi avant la reprise');
  assert.ok(SAUVAGE_PAS.depart + SAUVAGE_PAS.nombre * SAUVAGE_PAS.foulee < 16, 'la spirale s’allume après le dernier pas');
  assert.equal(SAUVAGE_PAS.nombre, RPG_DECORS_ANIMES['colosses-du-sous-bois'].sauvage.ambres.length, 'un ambre par pas');
});

test('la scène de table installe l’animation et aucun calque SVG ne la double', () => {
  assert.match(source('../src/games/rpgTableScene.js'), /vivant = installerSauvageVivant\(tableMaterial, sauvage, terrainImage\)/);
  assert.doesNotMatch(source('../src/games/RpgDecorAnime.jsx'), /luciole|caustiques|predateurs/);
  assert.ok(existsSync(new URL('../tools/make-plateaux-sauvages-relief.py', import.meta.url)));
});
