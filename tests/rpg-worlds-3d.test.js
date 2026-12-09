import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { readFileSync } from 'node:fs';
import { RPG_PLATEAUX } from '../src/games/rpgPlateaux.js';
import { RPG_WORLD_THEMES, createWorldModel, disposeWorldModel } from '../src/games/rpgWorldModels.js';

const ids = RPG_PLATEAUX.filter(p => p.id !== 'galaxie-des-heures').map(p => p.id);

test('tous les autres plateaux possèdent leur monde construit en volumes', () => {
  assert.deepEqual(new Set(Object.keys(RPG_WORLD_THEMES)), new Set(ids));
  assert.equal(ids.length, 19);
  assert.equal(createWorldModel('plateau-inconnu'), null);
  const features = new Set();
  for (const [id, theme] of Object.entries(RPG_WORLD_THEMES)) {
    assert.ok(Object.isFrozen(theme));
    assert.ok(theme.features.length >= 3);
    features.add(theme.features.join('|'));
  }
  assert.equal(features.size, ids.length, 'chaque décor a ses propres éléments');
});

for (const aspect of [.46, 1.5]) test(`les 19 mondes sont finis, texturés localement et bornés, aspect ${aspect}`, () => {
  const signatures = new Set();
  for (const id of ids) {
    const model = createWorldModel(id, { aspect, coarse: aspect < 1 });
    try {
      assert.equal(model.group.userData.photographic, false);
      assert.equal(model.group.userData.plateauId, id);
      const bounds = new THREE.Box3().setFromObject(model.group);
      const size = bounds.getSize(new THREE.Vector3());
      assert.ok(size.z > .6 && size.z < 5, `${id} : relief réel, pas un plan photographique (${size.z})`);
      assert.ok(size.x >= model.width && size.y >= model.height, `${id} : toute la table est couverte`);
      let meshes = 0, triangles = 0;
      model.group.traverse(part => {
        if (part.geometry) for (const [name, attr] of Object.entries(part.geometry.attributes)) assert.ok(attr.array.every(Number.isFinite), `${id}/${name}`);
        if (part.isMesh) {
          meshes++;
          triangles += (part.geometry.index?.count ?? part.geometry.attributes.position.count) / 3 * (part.isInstancedMesh ? part.count : 1);
          for (const material of [].concat(part.material ?? [])) {
            for (const value of Object.values(material)) if (value?.isTexture) assert.ok(value.isDataTexture, `${id} : texture procédurale, pas de photo`);
          }
        }
      });
      assert.ok(meshes <= 65, `${id} : budget de maillages (${meshes})`);
      assert.ok(triangles > 2000 && triangles < 50000, `${id} : budget de triangles (${triangles})`);
      signatures.add(`${meshes}:${triangles}`);
      const capture = () => {
        const values = [];
        model.group.traverse(part => {
          if (part.isPoints) values.push(...part.geometry.attributes.position.array);
          if (part.userData.dynamic) values.push(...part.position.toArray(), ...part.rotation.toArray().slice(0, 3), ...part.scale.toArray());
          if (part.material?.uniforms?.time) values.push(part.material.uniforms.time.value);
        });
        return values;
      };
      const before = capture(); model.update(3.5);
      assert.notDeepEqual(capture(), before, `${id} : animation réelle`);
      model.update(NaN);
      assert.ok(capture().every(Number.isFinite));
    } finally { disposeWorldModel(model.group); }
  }
  assert.equal(signatures.size, ids.length, 'les scènes ne sont pas de simples recolorations');
});

test('le démontage libère chaque ressource unique, y compris les textures procédurales', () => {
  for (const id of ids) {
    const { group } = createWorldModel(id);
    const resources = new Set(), disposed = [];
    group.traverse(part => {
      if (part.geometry) resources.add(part.geometry);
      for (const material of [].concat(part.material ?? [])) {
        resources.add(material);
        for (const value of Object.values(material)) if (value?.isTexture) resources.add(value);
      }
    });
    for (const resource of resources) resource.addEventListener('dispose', () => disposed.push(resource));
    disposeWorldModel(group);
    assert.equal(disposed.length, resources.size, id);
    assert.equal(new Set(disposed).size, resources.size, id);
  }
});

test('la scène active ne charge aucune peinture et respecte les interruptions', () => {
  const scene = readFileSync(new URL('../src/games/rpgWorldScene.js', import.meta.url), 'utf8');
  assert.doesNotMatch(scene, /TextureLoader|loadImage|imageUrl|CanvasTexture|pointermove|mousemove/);
  for (const term of ['prefers-reduced-motion', 'visibilitychange', 'webglcontextlost', 'webglcontextrestored', 'cancelAnimationFrame', 'observer?.disconnect()', 'forceContextLoss']) assert.ok(scene.includes(term), term);
  const component = readFileSync(new URL('../src/games/RpgTableScene3D.jsx', import.meta.url), 'utf8');
  assert.match(component, /import\('\.\/rpgWorldScene\.js'\)/);
  assert.doesNotMatch(component, /import\('\.\/rpgTableScene\.js'\)/);
});
