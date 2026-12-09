/** Plateaux entièrement géométriques : aucun fond photographique dans le rendu 3D.
 * Repère commun : X/Y au sol, Z vers le ciel. Les accessoires restent sur les
 * bords ; les cartes sont toujours du DOM, jamais des objets de ces scènes. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seededRandom } from './rpgTableSceneThemes.js';
import { createTableObject, updateTableObject } from './rpgTableObjects.js';

const world = (ground, stone, accent, sky, weather, features) => Object.freeze({ ground, stone, accent, sky, weather, features: Object.freeze(features) });
export const RPG_WORLD_THEMES = Object.freeze({
  'table-des-heures': world('#68432d', '#c09b5a', '#f5bf67', '#221a18', 'poussiere', ['parquet', 'astrolabe', 'bougies']),
  'erg-du-sahara': world('#caa367', '#b68b55', '#f1cb7d', '#ad895b', 'sable', ['dunes', 'campement', 'palmiers']),
  'caravane-de-gourara': world('#b67a4f', '#a36b48', '#448b94', '#805a48', 'sable', ['piste', 'tentes', 'chargements']),
  'place-du-souk': world('#c9ad83', '#aa8461', '#2d91a0', '#ac9276', 'poussiere', ['mosaïque', 'etals', 'auvents']),
  'village-viking': world('#a4bcc8', '#647f8f', '#8fd2eb', '#6e91ab', 'neige', ['place-givree', 'maisons-longues', 'sapins']),
  'champ-de-bataille-viking': world('#77848d', '#536370', '#b8d0de', '#5d7185', 'neige', ['valknut', 'palissades', 'boucliers']),
  'ruines-de-tipaza': world('#c2b28e', '#b4a889', '#4aafbc', '#729da9', 'embruns', ['mosaique-romaine', 'colonnes', 'mer']),
  'cour-de-l-empereur': world('#9b9b8e', '#747f79', '#b94d4b', '#8eaba3', 'petales', ['dallage', 'torii', 'cerisiers']),
  'necropole-des-dalles': world('#c6ad7c', '#b39664', '#4c9cac', '#c6ad8b', 'sable', ['pyramides', 'obelisques', 'nil']),
  'palais-du-pharaon': world('#d3c09a', '#ad9974', '#34a0a7', '#988767', 'poussiere', ['colonnes-lotus', 'bassin', 'trone']),
  'navire-pirate': world('#77513a', '#4e3429', '#d0b37b', '#3e7885', 'embruns', ['pont', 'mats', 'voiles']),
  'cercle-des-corbeaux': world('#727d86', '#4d5863', '#b5a9de', '#59657a', 'brume', ['cercle-runique', 'arbres-nus', 'corbeaux']),
  'sablier-renverse': world('#c7baa0', '#ad9a74', '#e8c073', '#a89783', 'magie', ['anneaux-orrery', 'sablier', 'gemmes']),
  'fosse-de-l-oubliee': world('#69717e', '#424754', '#b394dc', '#303344', 'brume', ['puits', 'chaines', 'cloche']),
  'cimetiere-des-noms-effaces': world('#7c7d7c', '#b0aaa0', '#af9dc8', '#454958', 'brume', ['tombes', 'cypres', 'grille']),
  'cour-du-fleau': world('#595961', '#373842', '#a94248', '#373443', 'cendres', ['basalte', 'bannieres', 'trone-brise']),
  'desert-de-verre': world('#91a7a5', '#6b999f', '#a1e2e4', '#627f93', 'magie', ['sable-vitrifie', 'cristaux', 'roses-de-verre']),
  'abysses-phosphorescentes': world('#779fa2', '#517e87', '#6be3d7', '#1c6276', 'bulles', ['fond-marin', 'coraux', 'manta']),
  'iles-celestes': world('#a9c7d5', '#638eac', '#a0e6ef', '#7593ba', 'magie', ['iles-flottantes', 'lac-gele', 'aurore']),
});

/** Grain minéral ou fil du bois synthétisé localement, jamais une peinture. */
function surfaceTexture(wood = false) {
  const size = 128, random = seededRandom(wood ? 23 : 49);
  const cells = Float32Array.from({ length: size * size }, () => random());
  const at = (x, y) => cells[((y + size) % size) * size + ((x + size) % size)];
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const n = (at(x, y) * 3 + at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1)) / 7;
    const grain = wood ? Math.sin(x * .55 + Math.sin(y * .07) * 1.7) * .11 + n * .12 : n * .18 + Math.sin(x * .09 + y * .06) * .025;
    const value = Math.round((.78 + grain) * 255);
    data.set([value, value, value, 255], (y * size + x) * 4);
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true; texture.needsUpdate = true;
  return texture;
}

function kit(theme, width, height) {
  const root = new THREE.Group();
  const materials = new Map(), geometries = new Map(), animations = [];
  const mat = (color, options = {}) => {
    const key = JSON.stringify([color, options]);
    if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({ color, roughness: .82, ...options }));
    return materials.get(key);
  };
  const m = {
    ground: mat(theme.ground), stone: mat(theme.stone), dark: mat('#33383e'),
    accent: mat(theme.accent, { metalness: .25, roughness: .5 }),
    wood: mat('#68432e'), gold: mat('#c5a15f', { metalness: .72, roughness: .32 }),
    snow: mat('#e0edf2'), cloth: mat(theme.accent, { side: THREE.DoubleSide }),
    glass: mat(theme.accent, { transparent: true, opacity: .65, metalness: .3, roughness: .18 }),
    leaf: mat('#4f7965'), bark: mat('#564538'), black: mat('#252a34'),
    glow: mat(theme.accent, { emissive: theme.accent, emissiveIntensity: .6 }),
  };
  const grain = surfaceTexture();
  const woodgrain = surfaceTexture(true);
  for (const material of [m.ground, m.stone]) { material.map = grain; material.bumpMap = grain; material.bumpScale = .045; }
  m.wood.map = woodgrain; m.wood.bumpMap = woodgrain; m.wood.bumpScale = .035;
  if (theme.features.includes('parquet') || theme.features.includes('pont')) { m.ground.map = woodgrain; m.ground.bumpMap = woodgrain; }
  const geo = (key, make) => { if (!geometries.has(key)) geometries.set(key, make()); return geometries.get(key); };
  const add = (geometry, material, x, y, z, scale, parent = root) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z); mesh.scale.set(...scale);
    mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const box = (material, x, y, z, sx, sy, sz, parent) => add(geo('cube', () => new THREE.BoxGeometry(1, 1, 1)), material, x, y, z, [sx, sy, sz], parent);
  const sphere = (material, x, y, z, sx, sy = sx, sz = sx, parent) => add(geo('sphere', () => new THREE.IcosahedronGeometry(1, 1)), material, x, y, z, [sx, sy, sz], parent);
  const cylinder = (material, x, y, z, radius, h, sides = 12, top = 1, parent) => {
    const g = geo(`cylinder-${sides}-${top}`, () => { const g = new THREE.CylinderGeometry(top, 1, 1, sides); g.rotateX(Math.PI / 2); return g; });
    return add(g, material, x, y, z, [radius, radius, h], parent);
  };
  const ring = (material, x, y, z, radius, tube = .035, parent) => add(geo(`ring-${tube}`, () => new THREE.TorusGeometry(1, tube, 6, 72)), material, x, y, z, [radius, radius, radius], parent);
  const pivot = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.dynamic = true; root.add(g); return g; };
  const importObject = (kind, x, y, size, angle = 0) => {
    const obj = createTableObject(kind);
    if (!obj) return;
    obj.position.set(x, y, .06); obj.scale.setScalar(size / obj.userData.extent); obj.rotation.z = angle;
    obj.userData.dynamic = true; root.add(obj);
    animations.push(t => updateTableObject(obj, t, x + y)); return obj;
  };
  const X = width / 2, Y = height / 2;
  const px = u => u * X, py = v => v * Y;
  // La taille des accessoires est bornée sur les téléphones, sans réduire le sol.
  const unit = Math.min(1, width / 10);
  const flame = (x, y, z, size = .2) => {
    cylinder(m.dark, x, y, z - .07, size * 1.25, .13, 10);
    const fire = sphere(mat('#ffba5e', { emissive: '#ff852e', emissiveIntensity: 1.7 }), x, y, z + size * .5, size * .6, size * .6, size);
    fire.userData.dynamic = true;
    animations.push(t => { fire.scale.z = size * (1 + Math.sin(t * 7 + x) * .15); fire.scale.x = size * (.6 + Math.sin(t * 11 + y) * .06); });
  };
  const tree = (x, y, size = 1, snow = false, bare = false, blossom = false) => {
    cylinder(m.bark, x, y, size * .65, size * .07, size * 1.3, 8);
    const crown = pivot(x, y, size * .7);
    if (bare) {
      for (let i = 0; i < 5; i++) {
        const a = i * 2.4;
        const branch = box(m.bark, Math.cos(a) * size * .17, Math.sin(a) * size * .17, size * .18, size * .045, size * .045, size * .75, crown);
        branch.rotation.set(.6 * Math.cos(a), .6 * Math.sin(a), 0);
      }
    } else if (blossom) {
      for (let i = 0; i < 7; i++) sphere(mat(i % 2 ? '#dfb8bd' : '#edcbd0'), Math.cos(i * 2.4) * size * .25, Math.sin(i * 2.4) * size * .25, size * .28, size * .29, size * .29, size * .2, crown);
    } else {
      for (let i = 0; i < 3; i++) {
        cylinder(m.leaf, 0, 0, i * size * .27, size * (.44 - i * .09), size * .8, 8, 0, crown);
        if (snow) cylinder(m.snow, 0, 0, i * size * .27 + size * .16, size * (.29 - i * .06), size * .5, 8, 0, crown);
      }
    }
    animations.push(t => { crown.rotation.x = Math.sin(t * .65 + x) * .018; crown.rotation.y = Math.cos(t * .5 + y) * .018; });
  };
  const palm = (x, y, size = 1) => {
    cylinder(m.bark, x, y, size * .55, size * .065, size * 1.1, 8);
    const crown = pivot(x, y, size * 1.1);
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI * 2 / 7;
      const leaf = sphere(m.leaf, Math.cos(a) * size * .22, Math.sin(a) * size * .22, -.03, size * .42, size * .065, size * .025, crown);
      leaf.rotation.z = a;
    }
    animations.push(t => { crown.rotation.z = Math.sin(t * .6 + x) * .05; });
  };
  const column = (x, y, size = 1, broken = false) => {
    box(m.stone, x, y, .08, size * .5, size * .5, .16);
    cylinder(m.stone, x, y, size * .6, size * .16, size * (broken ? .65 : 1.1), 12);
    if (!broken) box(m.stone, x, y, size * 1.2, size * .48, size * .48, size * .16);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      cylinder(m.ground, x + Math.cos(a) * size * .16, y + Math.sin(a) * size * .16, size * .6, size * .018, size * (broken ? .6 : 1), 5);
    }
  };
  const cloth = (x, y, z, sx, sy, color = theme.accent, angle = 0) => {
    const geometry = new THREE.PlaneGeometry(sx, sy, 10, 6);
    const mesh = add(geometry, mat(color, { side: THREE.DoubleSide }), x, y, z, [1, 1, 1]);
    mesh.rotation.z = angle; mesh.userData.dynamic = true;
    const p = geometry.attributes.position;
    const initial = p.array.slice();
    animations.push(t => {
      for (let i = 0; i < p.count; i++) p.setZ(i, initial[i * 3 + 2] + Math.sin(initial[i * 3] * 5 + t * 1.3 + y) * .035 + Math.cos(initial[i * 3 + 1] * 6 + t) * .018);
      p.needsUpdate = true; geometry.computeVertexNormals();
    });
    return mesh;
  };
  const house = (x, y, size = 1, snow = false) => {
    box(m.wood, x, y, size * .3, size * .9, size * 1.3, size * .6);
    box(m.black, x, y - size * .66, size * .18, size * .2, .03, size * .36);
    for (const side of [-1, 1]) {
      const roof = box(snow ? m.snow : m.accent, x + side * size * .25, y, size * .7, size * .63, size * 1.5, size * .09);
      roof.rotation.y = side * .6;
    }
    for (const side of [-1, 1]) box(m.gold, x + side * size * .28, y - size * .67, size * .33, size * .13, .03, size * .15);
    // Chevrons sombres et faîtage visibles depuis le dessus.
    box(m.wood, x, y, size * .89, size * .09, size * 1.58, size * .09);
    for (let i = -3; i <= 3; i++) for (const side of [-1, 1]) {
      const beam = box(m.wood, x + side * size * .25, y + i * size * .2, size * .75, size * .64, size * .035, size * .045);
      beam.rotation.y = side * .6;
    }
    box(m.stone, x + size * .24, y + size * .32, size * .88, size * .17, size * .2, size * .4);
  };
  const water = (x, y, sx, sy, color = theme.accent, frozen = false) => {
    const material = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 }, tint: { value: new THREE.Color(color) }, frozen: { value: frozen ? .12 : 1 }, opacity: { value: 1 } },
      vertexShader: `varying vec2 at; uniform float time; uniform float frozen;
        void main(){at=uv;vec3 p=position;p.z+=sin(p.x*3.+time*.8)*cos(p.y*4.-time*.55)*.035*frozen;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec2 at;uniform float time;uniform vec3 tint;uniform float frozen;uniform float opacity;
        void main(){float w=sin(at.x*46.+sin(at.y*24.+time*.6*frozen)*2.-time*.8*frozen);float lines=pow(.5+.5*w,13.);vec3 c=tint*(.8+lines*.3)+vec3(.1,.18,.2)*lines*.2;gl_FragColor=vec4(c,opacity);#include <colorspace_fragment>}`.replace(';#include', ';\n#include'),
    });
    const mesh = add(new THREE.PlaneGeometry(sx, sy, 32, 24), material, x, y, .11, [1, 1, 1]);
    mesh.userData.dynamic = true; mesh.castShadow = false; animations.push(t => { material.uniforms.time.value = t; }); return mesh;
  };
  return { root, m, mat, geo, add, box, sphere, cylinder, ring, pivot, importObject, flame, tree, palm, column, cloth, house, water, animations, X, Y, px, py, unit, width, height };
}

/** Le terrain est lui-même un volume : pavés instanciés, parquet ou sable maillé. */
function ground(k, type = 'stone') {
  const { width: w, height: h, m } = k;
  k.box(m.ground, 0, 0, -.2, w + .5, h + .5, .4);
  if (type === 'sand' || type === 'glass') {
    const geometry = new THREE.PlaneGeometry(w + .4, h + .4, 64, 48), p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), edge = Math.max(Math.abs(x) / (w / 2), Math.abs(y) / (h / 2));
      p.setZ(i, .015 + Math.sin(x * 2.5 + Math.sin(y * .65) * 2) * (.025 + Math.max(0, edge - .6) * .9));
    }
    geometry.computeVertexNormals(); k.add(geometry, type === 'glass' ? m.glass : m.ground, 0, 0, 0, [1, 1, 1]); return;
  }
  const wood = type === 'wood';
  const nx = Math.ceil(w / (wood ? .45 : .72)), ny = Math.ceil(h / (wood ? 2 : .72));
  const geometry = new THREE.BoxGeometry(w / nx - .013, h / ny - .013, .06);
  const mesh = new THREE.InstancedMesh(geometry, m.ground, nx * ny);
  const transform = new THREE.Object3D(), random = seededRandom(814), base = new THREE.Color('#ffffff');
  for (let x = 0, i = 0; x < nx; x++) for (let y = 0; y < ny; y++, i++) {
    transform.position.set(-w / 2 + (x + .5) * w / nx, -h / 2 + (y + .5) * h / ny, -.005 + random() * .012);
    transform.updateMatrix(); mesh.setMatrixAt(i, transform.matrix);
    mesh.setColorAt(i, base.clone().multiplyScalar(.96 + random() * .08));
  }
  mesh.receiveShadow = true; k.root.add(mesh);
  if (wood) {
    for (let x = -w / 2 + .4; x < w / 2; x += .9) for (let side of [-1, 1]) k.cylinder(m.dark, x, side * (h / 2 - .3), .043, .018, .015, 6);
  }
}

function circle(k, radius, material = k.m.accent, count = 36) {
  k.ring(material, 0, 0, .06, radius, .012);
  k.ring(material, 0, 0, .06, radius * 1.04, .008);
  for (let i = 0; i < count; i++) {
    const a = i * Math.PI * 2 / count;
    const marker = k.box(material, Math.cos(a) * radius * .96, Math.sin(a) * radius * .96, .065, .035, .12, .018);
    marker.rotation.z = a;
  }
}
function corners(k, callback) {
  for (const x of [-1, 1]) for (const y of [-1, 1]) callback(k.px(x * .84), k.py(y * .84), k.unit, x, y);
}
function urn(k, x, y, size) {
  k.cylinder(k.m.stone, x, y, size * .28, size * .2, size * .5, 12, .5);
  k.ring(k.m.gold, x, y, size * .55, size * .1, .06);
}
function obelisk(k, x, y, size) {
  k.box(k.m.stone, x, y, size * .65, size * .24, size * .24, size * 1.3);
  k.cylinder(k.m.gold, x, y, size * 1.43, size * .18, size * .3, 4, 0).rotation.z = Math.PI / 4;
}
function throne(k, x, y, size, dark = false) {
  for (let i = 0; i < 3; i++) k.box(k.m.stone, x, y, .03 + i * .06, size * (1.7 - i * .2), size * (1.1 - i * .15), .12);
  k.box(k.m.gold, x, y, size * .4, size * .65, size * .55, size * .16);
  k.box(dark ? k.m.dark : k.m.accent, x, y + size * .23, size * .8, size * .72, size * .13, size * .9);
}
function banner(k, x, y, size, color) {
  k.cylinder(k.m.dark, x, y, size * .6, .025, size * 1.2, 8);
  k.cloth(x + size * .15, y, size * 1.15, size * .4, size * .65, color);
}
function tomb(k, x, y, size) {
  k.box(k.m.stone, x, y, size * .14, size * .45, size * .85, size * .28);
  k.sphere(k.m.stone, x, y, size * .3, size * .23, size * .43, size * .22);
  k.box(k.m.stone, x, y + size * .45, size * .4, size * .4, size * .08, size * .7);
}

const BUILDERS = {
  'table-des-heures'(k) {
    ground(k, 'wood'); circle(k, Math.min(k.X, k.Y) * .76, k.m.gold);
    k.importObject('astrolabe', k.px(-.79), k.py(.7), k.unit * 1.5, .2);
    corners(k, (x, y, s) => { k.cylinder(k.m.gold, x, y, .11, s * .17, .16); k.cylinder(k.m.snow, x, y, .3, s * .08, .35); k.flame(x, y, .5, s * .11); });
    k.importObject('compas', k.px(.78), k.py(-.74), k.unit * .75);
  },
  'erg-du-sahara'(k) {
    ground(k, 'sand');
    corners(k, (x, y, s, side) => { k.sphere(k.m.ground, x, y, -.05, s * 1.4, s * .8, s * .5); if (side > 0) k.palm(x, y, s); });
    k.importObject('lanterne', k.px(-.8), k.py(-.7), k.unit * .7);
    k.importObject('gourde', k.px(.76), k.py(.75), k.unit * .65, -.5);
  },
  'caravane-de-gourara'(k) {
    ground(k, 'sand');
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      const x = k.px(side * .82), y = k.py((i - 1) * .66), s = k.unit;
      k.box(k.m.wood, x, y, .12, s * .9, s * 1.2, .15);
      k.cloth(x, y, s * .65, s * 1.25, s * 1.6, i % 2 ? '#9c5344' : '#427b83', side * .1);
      for (const d of [-1, 1]) k.cylinder(k.m.wood, x + d * s * .5, y, s * .3, .025, s * .6);
      urn(k, x, y - s * .45, s * .65);
    }
    k.importObject('tapis', k.px(-.55), k.py(.83), k.unit * 1.25);
  },
  'place-du-souk'(k) {
    ground(k); circle(k, Math.min(k.X, k.Y) * .75, k.m.accent, 48);
    corners(k, (x, y, s, side, row) => {
      k.box(k.m.wood, x, y, s * .25, s * 1.2, s * .65, s * .5);
      for (let i = 0; i < 3; i++) {
        k.sphere(k.mat(['#c4a35a', '#9c654a', '#6f8b56'][i]), x + (i - 1) * s * .28, y, s * .6, s * .18, s * .18, s * .12);
        k.cloth(x + (i - 1) * s * .45, y, s * .9, s * .47, s, i % 2 ? '#dccaa5' : row > 0 ? '#bc654d' : '#398b99');
      }
      for (const d of [-1, 1]) k.cylinder(k.m.wood, x + d * s * .65, y, s * .45, .026, s * .9);
      urn(k, x - side * s * .4, y - row * s * .6, s * .6);
    });
  },
  'village-viking'(k) {
    ground(k); circle(k, Math.min(k.X, k.Y) * .78, k.m.snow);
    corners(k, (x, y, s, side) => { k.house(x, y, s * 1.1, true); k.tree(x - side * s * .65, y + s * .7, s * .85, true); });
    k.importObject('hache', k.px(.82), 0, k.unit * .8);
    for (const side of [-1, 1]) k.flame(k.px(side * .9), k.py(-.4), .22, k.unit * .15);
  },
  'champ-de-bataille-viking'(k) {
    ground(k);
    for (const side of [-1, 1]) for (let i = -5; i <= 5; i++) {
      const x = k.px(side * .94), y = k.py(i * .17), s = k.unit;
      k.cylinder(k.m.wood, x, y, s * .35, s * .065, s * .7, 7);
      if (i % 2 === 0) k.cylinder(i % 4 ? k.m.accent : k.m.stone, x - side * s * .16, y, s * .46, s * .19, .05, 12).rotation.y = Math.PI / 2;
    }
    for (let j = 0; j < 3; j++) {
      const a = j * Math.PI * 2 / 3, r = Math.min(k.X, k.Y) * .2;
      for (let i = 0; i < 3; i++) {
        const q = i * Math.PI * 2 / 3;
        const part = k.box(k.m.accent, Math.cos(a) * r + Math.cos(q) * r, Math.sin(a) * r + Math.sin(q) * r, .06, r * 1.8, .035, .02);
        part.rotation.z = q + Math.PI / 2;
      }
    }
    corners(k, (x, y, s) => banner(k, x, y, s, '#465264'));
  },
  'ruines-de-tipaza'(k) {
    ground(k); k.water(0, k.py(.91), k.width + .4, k.height * .2, '#398f9f');
    circle(k, Math.min(k.X, k.Y) * .73, k.m.accent, 64);
    corners(k, (x, y, s, side, row) => { k.column(x, y, s * 1.2, row < 0); k.sphere(k.m.stone, x - side * s * .4, y, .08, s * .4, s * .2, s * .18); });
    k.importObject('bol', k.px(.82), 0, k.unit * .65);
  },
  'cour-de-l-empereur'(k) {
    ground(k);
    for (const side of [-1, 1]) {
      k.tree(k.px(side * .85), k.py(.73), k.unit * 1.1, false, false, true);
      k.column(k.px(side * .85), k.py(-.75), k.unit * .55);
      k.flame(k.px(side * .85), k.py(-.75), k.unit * .8, k.unit * .08);
    }
    const y = k.py(.9), s = k.unit;
    for (const side of [-1, 1]) k.cylinder(k.mat('#a74036'), side * s * .8, y, s * .6, .065, s * 1.2);
    k.box(k.mat('#a74036'), 0, y, s * 1.25, s * 2.1, s * .18, s * .16);
    k.box(k.m.dark, 0, y, s * 1.38, s * 2.3, s * .26, s * .12);
  },
  'necropole-des-dalles'(k) {
    ground(k); k.water(0, k.py(-.92), k.width + .4, k.height * .17, '#398b9a');
    corners(k, (x, y, s, side, row) => { if (row > 0) { const p = k.cylinder(k.m.stone, x, y, s * .5, s * .8, s, 4, 0); p.rotation.z = Math.PI / 4; } else obelisk(k, x, y + s * .3, s * .8); });
    for (const side of [-1, 1]) k.palm(k.px(side * .9), k.py(-.6), k.unit * .85);
  },
  'palais-du-pharaon'(k) {
    ground(k); circle(k, Math.min(k.X, k.Y) * .76, k.m.gold);
    for (const side of [-1, 1]) for (const y of [-.7, 0, .7]) {
      k.column(k.px(side * .85), k.py(y), k.unit);
      k.cylinder(k.m.accent, k.px(side * .85), k.py(y), k.unit * 1.22, k.unit * .29, k.unit * .18, 12, .6);
    }
    k.water(0, k.py(-.89), k.width * .52, .65, '#32969f'); throne(k, 0, k.py(.86), k.unit);
  },
  'navire-pirate'(k) {
    // Mer volumétrique visible dans les ouvertures autour du pont.
    const sea = k.water(0, 0, k.width + 1, k.height + 1, '#367b8a');
    sea.position.z = -.1;
    const deck = k.box(k.m.wood, 0, 0, .02, k.width * .84, k.height + .2, .18);
    for (let i = 0; i < 30; i++) k.box(k.m.dark, 0, k.py(-1 + i / 15), .116, k.width * .84, .016, .012);
    for (const side of [-1, 1]) {
      k.box(k.m.wood, k.px(side * .86), 0, .32, .14, k.height, .55);
      for (let i = -4; i <= 4; i++) k.cylinder(k.m.dark, k.px(side * .8), k.py(i * .21), .3, k.unit * .1, k.unit * .45, 10).rotation.y = Math.PI / 2;
      const x = k.px(side * .72), y = k.py(side * .66), s = k.unit;
      k.cylinder(k.m.wood, x, y, s * 1.0, s * .09, s * 2, 10);
      k.cloth(x, y + s * .1, s * 1.3, s * 1.6, s * 1.1, '#d6c7a2', side * .1);
      k.cylinder(k.m.wood, x - side * s * .4, y - s * .7, s * .25, s * .2, s * .5);
    }
    k.importObject('compas', k.px(.6), k.py(-.8), k.unit * .7);
    // Le pont ne roule pas sous les cartes ; seules les voiles et la mer bougent.
    deck.name = 'pont-immobile';
  },
  'cercle-des-corbeaux'(k) {
    ground(k); circle(k, Math.min(k.X, k.Y) * .76, k.m.accent);
    corners(k, (x, y, s) => k.tree(x, y, s * 1.15, false, true));
    for (let i = 0; i < 5; i++) {
      const bird = k.pivot(k.px(i % 2 ? .8 : -.8), k.py((i - 2) * .3), k.unit * 1.2);
      for (const side of [-1, 1]) {
        const wing = k.sphere(k.m.black, side * .1, 0, 0, .15, .05, .025, bird);
        k.animations.push(t => { wing.rotation.y = side * Math.sin(t * 1.4 + i) * .3; });
      }
    }
  },
  'sablier-renverse'(k) {
    ground(k); circle(k, Math.min(k.X, k.Y) * .72, k.m.gold, 60);
    corners(k, (x, y, s, side) => {
      const orbit = k.ring(k.m.gold, x, y, s * .6, s * .62, .02);
      orbit.userData.dynamic = true; orbit.rotation.x = .6;
      k.animations.push(t => { orbit.rotation.z = t * .09 * side; orbit.rotation.y = .3 + Math.sin(t * .12) * .2; });
      k.sphere(k.m.glass, x, y, s * .65, s * .18);
    });
    const x = k.px(.8), y = 0, s = k.unit;
    for (const z of [.1, 1.2]) k.cylinder(k.m.gold, x, y, s * z, s * .38, s * .09, 16);
    for (const side of [-1, 1]) k.cylinder(k.m.gold, x + side * s * .3, y, s * .65, .025, s * 1.1);
    k.cylinder(k.m.glass, x, y, s * .38, s * .3, s * .5, 16, .05);
    k.cylinder(k.m.glass, x, y, s * .92, s * .3, s * .5, 16, .05).rotation.x = Math.PI;
    k.cylinder(k.m.gold, x, y, s * .65, s * .015, s * .6);
  },
  'fosse-de-l-oubliee'(k) {
    ground(k); circle(k, Math.min(k.X, k.Y) * .8, k.m.dark);
    for (const side of [-1, 1]) k.box(k.m.stone, k.px(side * .96), 0, .4, .24, k.height, .85);
    for (let i = 0; i < 12; i++) k.ring(k.m.gold, k.px(-.85) + Math.sin(i * .4) * k.unit * .18, k.py(.8) - i * k.unit * .14, .12, k.unit * .1, .16);
    k.cylinder(k.m.gold, k.px(.82), k.py(.7), k.unit * .35, k.unit * .35, k.unit * .65, 16, .4);
    k.cylinder(k.m.dark, k.px(.82), k.py(.7), .03, k.unit * .22, .04);
  },
  'cimetiere-des-noms-effaces'(k) {
    ground(k);
    corners(k, (x, y, s) => tomb(k, x, y, s));
    for (const side of [-1, 1]) { k.tree(k.px(side * .9), 0, k.unit * 1.25); for (let i = -2; i <= 2; i++) k.cylinder(k.m.dark, i * .17, k.py(.94), .3, .018, .6, 6); }
    k.importObject('lanterne-fer', k.px(.77), k.py(-.65), k.unit * .55);
  },
  'cour-du-fleau'(k) {
    ground(k); throne(k, 0, k.py(.85), k.unit * 1.2, true);
    corners(k, (x, y, s, side) => { k.column(x, y, s, true); banner(k, x - side * s * .4, y, s, '#853b46'); });
    for (const side of [-1, 1]) k.flame(k.px(side * .84), 0, .3, k.unit * .17);
  },
  'desert-de-verre'(k) {
    ground(k, 'glass'); circle(k, Math.min(k.X, k.Y) * .77, k.m.accent);
    corners(k, (x, y, s, side) => {
      for (let i = 0; i < 4; i++) { const crystal = k.cylinder(k.m.glass, x + Math.cos(i * 2.4) * s * .25, y + Math.sin(i * 2.4) * s * .25, s * .4, s * .13, s * (.6 + i * .12), 5, 0); crystal.rotation.y = side * .25; }
    });
    k.importObject('rose-mauve', k.px(-.83), 0, k.unit * .8);
    k.importObject('rose-verte', k.px(.83), k.py(-.4), k.unit * .6);
  },
  'abysses-phosphorescentes'(k) {
    ground(k, 'sand');
    const surface = k.water(0, 0, k.width + .4, k.height + .4, '#367d89');
    surface.material.transparent = true; surface.material.depthWrite = false; surface.material.uniforms.opacity.value = .62;
    corners(k, (x, y, s, side) => {
      k.column(x, y, s * .7, true);
      for (let i = 0; i < 5; i++) {
        const coral = k.cylinder(k.mat(i % 2 ? '#7db9b0' : '#c78b9f'), x - side * s * .3 + Math.sin(i) * s * .2, y + Math.cos(i) * s * .25, s * .23, .035, s * (.3 + i * .08), 7);
        coral.rotation.y = Math.sin(i * 2) * .3;
      }
    });
    const manta = k.importObject('manta', k.px(.75), 0, k.unit * 1.2);
    k.animations.push(t => { manta.position.y = Math.sin(t * .2) * k.Y * .3; manta.position.z = .5 + Math.sin(t * .4) * .05; });
  },
  'iles-celestes'(k) {
    ground(k); k.water(0, 0, k.width, k.height, '#83b4ca', true);
    corners(k, (x, y, s) => {
      const island = k.pivot(x, y, .25);
      k.sphere(k.m.stone, 0, 0, -.18, s * .7, s * .6, s * .4, island);
      k.cylinder(k.m.snow, 0, 0, .1, s * .65, .12, 8, 1, island);
      const first = k.root.children.length;
      k.tree(x, y, s * .8, true);
      for (const part of k.root.children.slice(first)) { part.position.z += .4; island.attach(part); }
      k.animations.push(t => { island.position.z = .25 + Math.sin(t * .45 + x) * .1; });
    });
    for (const side of [-1, 1]) {
      const ribbon = k.cloth(k.px(side * .85), 0, .7, k.unit * .2, k.height * .75, '#82cabb', side * .2);
      ribbon.material.transparent = true; ribbon.material.opacity = .45; ribbon.material.emissive.set('#82cabb'); ribbon.material.emissiveIntensity = .35;
    }
  },
};

/** Fusion des maillages inertes par matériau ; les pièces animées restent articulées. */
function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const batches = new Map(), removedGeometries = new Set();
  root.traverse(part => {
    if (!part.isMesh || part.isInstancedMesh || Array.isArray(part.material) || part.material.transparent) return;
    for (let parent = part; parent; parent = parent.parent) if (parent.userData.dynamic) return;
    const array = batches.get(part.material) ?? [];
    array.push(part); batches.set(part.material, array);
  });
  for (const [material, meshes] of batches) {
    const copies = meshes.map(part => {
      let copy = part.geometry.clone();
      if (copy.index) { const indexed = copy; copy = indexed.toNonIndexed(); indexed.dispose(); }
      return copy.applyMatrix4(part.matrixWorld);
    });
    const geometry = mergeGeometries(copies, false);
    copies.forEach(g => g.dispose());
    if (!geometry) throw new Error('Géométries incompatibles dans le plateau 3D');
    for (const part of meshes) { removedGeometries.add(part.geometry); part.removeFromParent(); }
    const merged = new THREE.Mesh(geometry, material);
    merged.castShadow = true; merged.receiveShadow = true; merged.name = 'decor-fusionne'; root.add(merged);
  }
  // Les primitives partagées encore employées par une animation ne sont pas libérées.
  const retained = new Set(); root.traverse(part => { if (part.geometry) retained.add(part.geometry); });
  for (const geometry of removedGeometries) if (!retained.has(geometry)) geometry.dispose();
}

function weather(k, type, coarse) {
  const count = coarse ? 36 : 70, random = seededRandom(54), geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3), seeds = [];
  for (let i = 0; i < count; i++) seeds.push([random(), random(), random(), random() * 6]);
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const color = type === 'petales' ? '#f1c3d4' : ['neige', 'bulles'].includes(type) ? '#e2f1f9' : k.m.accent.color;
  const spriteData = new Uint8Array(32 * 32 * 4);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const a = Math.max(0, 1 - Math.hypot((x - 15.5) / 16, (y - 15.5) / 16));
    spriteData.set([255, 255, 255, Math.round(a * a * 255)], (y * 32 + x) * 4);
  }
  const sprite = new THREE.DataTexture(spriteData, 32, 32); sprite.needsUpdate = true; sprite.magFilter = THREE.LinearFilter;
  const material = new THREE.PointsMaterial({ map: sprite, color, size: type === 'brume' ? .26 : .035, transparent: true, opacity: type === 'brume' ? .08 : .42, depthWrite: false });
  const points = new THREE.Points(geometry, material); points.frustumCulled = false; k.root.add(points);
  k.animations.push(t => {
    for (let i = 0; i < count; i++) {
      const [x, y, z, phase] = seeds[i];
      // Neige et brume aux bords : le centre de la table garde son contraste.
      const edgeX = (i % 2 ? -1 : 1) * (k.X * .86 + Math.sin(t * .13 + phase) * k.X * .08);
      const yy = (((y + t * (type === 'neige' ? -.018 : .009)) % 1 + 1) % 1 - .5) * k.height;
      positions[i * 3] = edgeX + Math.sin(t * .4 + phase) * .1;
      positions[i * 3 + 1] = yy;
      positions[i * 3 + 2] = .15 + ((z + t * .025) % 1) * .7;
    }
    geometry.attributes.position.needsUpdate = true;
  });
}

export function createWorldModel(id, { aspect = 1.5, coarse = false } = {}) {
  const theme = RPG_WORLD_THEMES[id];
  if (!theme) return null;
  const safeAspect = Math.max(.35, Math.min(3, Number.isFinite(aspect) ? aspect : 1.5));
  const k = kit(theme, 12 * safeAspect, 12);
  k.root.name = `plateau-volume-${id}`;
  k.root.userData = { plateauId: id, features: [...theme.features], photographic: false };
  BUILDERS[id](k); weather(k, theme.weather, coarse);
  mergeStatic(k.root);
  k.animations.forEach(update => update(0));
  return { group: k.root, theme, width: k.width, height: k.height,
    update(t) { const time = Number.isFinite(t) ? Math.max(0, t) : 0; k.animations.forEach(animate => animate(time)); },
  };
}

export function disposeWorldModel(group) {
  const geometries = new Set(), materials = new Set(), textures = new Set();
  group.traverse(part => { if (part.geometry) geometries.add(part.geometry); for (const material of [].concat(part.material ?? [])) materials.add(material); });
  for (const material of materials) { for (const value of Object.values(material)) if (value?.isTexture) textures.add(value); material.dispose(); }
  geometries.forEach(geometry => geometry.dispose()); textures.forEach(texture => texture.dispose());
}
