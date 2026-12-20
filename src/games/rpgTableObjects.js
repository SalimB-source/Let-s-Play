/**
 * Le Sablier — les objets posés sur la table, en vraie 3D.
 *
 * La lanterne, la gourde, la corde, les galets, le bol de cuivre, l'astrolabe
 * et les roses de verre ne sont plus peints dans le plateau : la peinture « vide » (`plaque`) les a perdus
 * et ce fichier les reconstruit en géométrie, avec leur ombre et leur reflet.
 * Pas de GLB ni de texture distante : tout est procédural, comme les tours du
 * mode Histoire, et se construit sous Node (aucun `document` ici).
 *
 * Repère d'un objet : posé à plat sur la table, `+Z` vers le haut, l'origine
 * au sol ; son grand axe suit `+Y` (la scène le tourne ensuite de `angle`).
 * `extent` est sa longueur naturelle : la scène le met à l'échelle pour que
 * `extent` vaille `size` × la largeur de l'image peinte.
 */
import * as THREE from 'three';
import { seededRandom } from './rpgTableSceneThemes.js';

/** Un grain coloré, raccordable, pour le cuir, la corde, la pierre. */
function grainTexture({ seed, base, variation = 0.18, size = 64, stripes = 0 }) {
  const random = seededRandom(seed);
  const cells = new Float32Array(size * size);
  for (let i = 0; i < cells.length; i += 1) cells[i] = random();
  const at = (x, y) => cells[((y + size) % size) * size + ((x + size) % size)];
  const data = new Uint8Array(size * size * 4);
  const rgb = [parseInt(base.slice(1, 3), 16), parseInt(base.slice(3, 5), 16), parseInt(base.slice(5, 7), 16)];
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    // Lissage 3×3 : un grain doux plutôt qu'un bruit de télévision.
    let sum = 0;
    for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) sum += at(x + dx, y + dy);
    let tone = 1 + (sum / 9 - 0.5) * 2 * variation;
    // Brins d'une corde : des diagonales raccordables.
    if (stripes) tone *= 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(((x + y) / size) * Math.PI * 2 * stripes));
    const index = (y * size + x) * 4;
    data[index] = Math.min(255, rgb[0] * tone);
    data[index + 1] = Math.min(255, rgb[1] * tone);
    data[index + 2] = Math.min(255, rgb[2] * tone);
    data[index + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const lathe = (points, segments = 40) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments);
const mesh = (geometry, material, name) => {
  const part = new THREE.Mesh(geometry, material);
  part.name = name;
  part.castShadow = true;
  part.receiveShadow = true;
  return part;
};

/** Fabrique de matériaux partagés par un objet ; `env` reflète la pièce (métaux, verre). */
function materials(env) {
  const metal = (name, color, roughness, metalness = 0.9) => new THREE.MeshStandardMaterial({ name, color, roughness, metalness, envMap: env, envMapIntensity: 0.7 });
  return { metal, standard: (name, options) => new THREE.MeshStandardMaterial({ name, envMap: env, envMapIntensity: 0.18, ...options }) };
}

/** Le bol de cuivre : une coque de révolution, rebord roulé, fond plat. */
function buildBowl(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const profile = [[0.001, 0], [0.22, 0], [0.3, 0.015], [0.4, 0.08], [0.47, 0.17], [0.5, 0.235], [0.488, 0.248], [0.47, 0.235], [0.39, 0.15], [0.3, 0.085], [0.15, 0.056], [0.001, 0.05]];
  const geometry = lathe(profile, 56);
  geometry.rotateX(Math.PI / 2); // l'axe de révolution devient la verticale
  group.add(mesh(geometry, Object.assign(kit.metal('cuivre', '#b9663b', 0.36), { side: THREE.DoubleSide }), 'bol'));
  group.userData = { kind: 'bol', extent: 1 };
  return group;
}

/** Galets noirs polis, aplatis, jamais deux identiques. */
const GALETS = [
  [-0.321, 0.407, 0.114], [-0.179, 0.107, 0.2], [0.036, 0.286, 0.143], [0.32, 0.264, 0.157], [0.157, -0.071, 0.171], [-0.486, 0.107, 0.121], [-0.229, -0.521, 0.136],
];
function buildPebbles(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const random = seededRandom(51);
  const stone = kit.standard('galet', { color: '#35343a', roughness: 0.28, metalness: 0.08, map: grainTexture({ seed: 9, base: '#ffffff', variation: 0.22 }) });
  for (const [x, y, radius] of GALETS) {
    const geometry = new THREE.IcosahedronGeometry(1, 3);
    const positions = geometry.attributes.position;
    const bumps = [random() * 6, random() * 6, random() * 6];
    for (let i = 0; i < positions.count; i += 1) {
      const px = positions.getX(i), py = positions.getY(i), pz = positions.getZ(i);
      // Déformation douce : un galet, pas une boule.
      const wobble = 1 + 0.1 * Math.sin(px * 2.3 + bumps[0]) * Math.cos(py * 2.1 + bumps[1]) + 0.07 * Math.sin(pz * 3 + bumps[2]);
      positions.setXYZ(i, px * wobble, py * wobble, pz * wobble * 0.55);
    }
    geometry.computeVertexNormals();
    const pebble = mesh(geometry, stone, 'galet');
    pebble.scale.setScalar(radius);
    pebble.position.set(x, y, radius * 0.5);
    pebble.rotation.z = random() * Math.PI * 2;
    group.add(pebble);
  }
  group.userData = { kind: 'galets', extent: 1 };
  return group;
}

/** Corde en spirale, torsade visible, queue qui s'échappe vers la gauche. */
function buildRope(env, { kind = 'corde', base = '#b69258', tube = 0.046, turns = 3, tail = true, inner = 0.18 } = {}) {
  const kit = materials(env);
  const group = new THREE.Group();
  const points = [];
  // Le bout libre, légèrement ondulé, qui vient au pied de la spirale.
  const freeEnd = tail ? [[-1.15, -0.14], [-0.95, -0.25], [-0.75, -0.3], [-0.55, -0.35], [-0.38, -0.32]] : [[-0.72, -0.2], [-0.55, -0.3], [-0.42, -0.3]];
  for (const [x, y] of freeEnd) points.push(new THREE.Vector3(x, y, tube));
  // Puis la spirale, du bord vers le centre : trois tours, pas d'un diamètre de corde.
  const steps = 96;
  const start = Math.atan2(-0.32, -0.38);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const radius = 0.48 - (0.48 - inner) * t;
    const angle = start - t * turns * Math.PI * 2;
    // La corde chevauche légèrement la boucle précédente : un peu de relief.
    points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, tube * (1 + 0.45 * t)));
  }
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const geometry = new THREE.TubeGeometry(curve, 520, tube, 10, false);
  const grain = grainTexture({ seed: 4, base, variation: 0.2, size: 64, stripes: 2 });
  grain.repeat.set(Math.round(95 * (0.046 / tube) ** 0.5), 1);
  group.add(mesh(geometry, kit.standard('corde', { map: grain, roughness: 0.9, metalness: 0 }), 'corde'));
  group.userData = { kind, extent: 1 };
  return group;
}

/** La gourde de cuir : corps aplati, goulot, bouchon sombre, sangle posée à côté. */
function buildWaterskin(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const flat = 0.42;
  const profile = [[0.001, 0], [0.12, 0.01], [0.22, 0.08], [0.3, 0.22], [0.32, 0.38], [0.27, 0.55], [0.17, 0.7], [0.1, 0.8], [0.075, 0.88], [0.07, 0.93]];
  const body = lathe(profile, 48);
  body.scale(1, 1, flat);
  const leather = kit.standard('cuir', { map: grainTexture({ seed: 21, base: '#6a3d20', variation: 0.3, size: 64 }), roughness: 0.62, metalness: 0.02 });
  const skin = mesh(body, leather, 'corps');
  skin.position.z = 0.32 * flat;
  group.add(skin);
  const stopper = mesh(new THREE.CylinderGeometry(0.058, 0.07, 0.1, 20), kit.standard('bouchon', { color: '#22201f', roughness: 0.4, metalness: 0.2 }), 'bouchon');
  stopper.position.set(0, 0.975, 0.32 * flat);
  group.add(stopper);
  const collar = mesh(new THREE.TorusGeometry(0.075, 0.016, 8, 24), kit.metal('collier', '#3a3835', 0.5, 0.6), 'collier');
  collar.position.set(0, 0.925, 0.32 * flat);
  collar.rotation.x = Math.PI / 2;
  group.add(collar);
  // La sangle : de l'anneau du goulot, glissée sur le sable, bouclée en bas.
  const strapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, 0.9, 0.13), new THREE.Vector3(0.24, 0.88, 0.05), new THREE.Vector3(0.4, 0.68, 0.04), new THREE.Vector3(0.46, 0.34, 0.04),
    new THREE.Vector3(0.4, 0.04, 0.04), new THREE.Vector3(0.26, -0.08, 0.04), new THREE.Vector3(0.12, -0.04, 0.04),
  ], false, 'centripetal');
  const strap = new THREE.TubeGeometry(strapCurve, 90, 0.034, 8, false);
  strap.scale(1, 1, 0.32); // sangle plate
  const strapMesh = mesh(strap, kit.standard('sangle', { color: '#7a4a28', roughness: 0.75, metalness: 0, map: leather.map }), 'sangle');
  group.add(strapMesh);
  group.userData = { kind: 'gourde', extent: 1.02 };
  return group;
}

/**
 * La lanterne de laiton, couchée sur le flanc (vue du dessus, une lanterne
 * debout n'est qu'un rond) : réservoir, verre, armature, calotte et anse
 * rabattue à plat, flamme qui éclaire vraiment le sable.
 */
function buildLantern(env, { kind = 'lanterne', color = '#a68a4c', roughness = 0.38, metalness = 0.88 } = {}) {
  const kit = materials(env);
  const group = new THREE.Group();
  const rest = 0.2; // hauteur de l'axe : le rayon du réservoir
  const brass = kit.metal('laiton', color, roughness, metalness);
  const lift = (part) => { part.position.z += rest; return part; };
  // Toutes les révolutions ont l'axe +Y : c'est déjà l'axe long de la lanterne.
  const baseGeometry = lathe([[0.001, 0], [0.19, 0], [0.205, 0.02], [0.185, 0.07], [0.001, 0.07]], 40);
  group.add(lift(mesh(baseGeometry, brass, 'pied')));
  group.add(lift(mesh(lathe([[0.19, 0.07], [0.225, 0.11], [0.225, 0.17], [0.17, 0.215], [0.15, 0.22]], 40), brass, 'reservoir')));
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    name: 'verre', color: '#cfe6e6', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0,
    envMap: env, envMapIntensity: 1.3, side: THREE.DoubleSide, depthWrite: false,
  });
  const glass = lift(mesh(lathe([[0.15, 0.215], [0.185, 0.3], [0.18, 0.42], [0.14, 0.53], [0.12, 0.6]], 40), glassMaterial, 'globe'));
  glass.castShadow = false;
  glass.renderOrder = 4;
  group.add(glass);
  for (let i = 0; i < 4; i += 1) {
    const angle = Math.PI / 4 + (i * Math.PI) / 2;
    const rod = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.4, 6), brass, 'montant');
    rod.position.set(Math.cos(angle) * 0.178, 0.41, rest + Math.sin(angle) * 0.178);
    group.add(rod);
  }
  group.add(lift(mesh(lathe([[0.12, 0.6], [0.16, 0.615], [0.14, 0.66], [0.08, 0.72], [0.06, 0.78], [0.075, 0.8], [0.04, 0.82], [0.001, 0.82]], 40), brass, 'calotte')));
  // L'anse : un arc rabattu à plat, dans le plan de la table.
  const bail = mesh(new THREE.TorusGeometry(0.2, 0.009, 6, 40, Math.PI), brass, 'anse');
  bail.position.set(0, 0.64, rest);
  bail.scale.set(1, 1.1, 1);
  group.add(bail);
  // La flamme : un noyau chaud, additif, et une vraie lumière.
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshBasicMaterial({ color: '#ff9f3a', transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
  flame.name = 'flamme';
  flame.scale.set(0.5, 1.05, 0.5);
  flame.position.set(0, 0.3, rest);
  flame.renderOrder = 5;
  group.add(flame);
  const lamp = new THREE.PointLight('#ffb560', 0.9, 2.6, 1.7);
  lamp.name = 'lueur';
  lamp.position.set(0, 0.3, rest + 0.12);
  group.add(lamp);
  group.userData = { kind, extent: 0.9, flame, lamp };
  return group;
}

/**
 * Un tapis tissé : bandes noires, rouges et ivoire, avec des losanges. La
 * texture est dessinée ici, raccordable (le tapis entier n'a qu'un motif répété).
 * `v` suit la longueur du rouleau, `u` en fait le tour.
 */
function kilimTexture() {
  const width = 64, height = 128;
  const data = new Uint8Array(width * height * 4);
  const ivory = [214, 196, 160], red = [150, 52, 36], black = [34, 24, 22], rust = [190, 96, 62];
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
    const v = y / height, u = x / width;
    let color = ivory;
    const band = v * 8; // huit bandes sur le motif
    const inBand = band - Math.floor(band);
    const index = Math.floor(band);
    if (index % 4 === 0) color = inBand < 0.22 || inBand > 0.78 ? black : red;
    else if (index % 4 === 2) color = inBand < 0.14 || inBand > 0.86 ? red : ivory;
    else {
      // Les losanges : distance de Manhattan au centre de chaque cellule.
      const cell = (u * 4) % 1, around = Math.abs(cell - 0.5) + Math.abs(inBand - 0.5);
      color = around < 0.26 ? rust : around < 0.34 ? black : ivory;
    }
    // Un grain de laine.
    const grain = 0.9 + 0.1 * Math.sin(x * 2.9 + y * 1.7) * Math.sin(y * 3.7);
    const at = (y * width + x) * 4;
    data[at] = color[0] * grain; data[at + 1] = color[1] * grain; data[at + 2] = color[2] * grain; data[at + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, width, height);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Un tapis roulé, couché : un cylindre tissé, et à son extrémité les couches de
 * l'enroulement en anneaux décalés. L'origine est le centre de l'extrémité
 * « fermée » (gauche), le rouleau part vers +Y ; `extent` est sa longueur.
 */
function buildCarpet(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const radius = 0.175;
  const texture = kilimTexture();
  texture.repeat.set(1, 2);
  const wool = kit.standard('laine', { map: texture, roughness: 0.95, envMapIntensity: 0.1 });
  const roll = mesh(new THREE.CylinderGeometry(radius, radius, 1, 40, 1, true), wool, 'rouleau');
  roll.position.set(0, 0.5, radius);
  group.add(roll);
  // Les deux extrémités : couches de l'enroulement vues de face, de l'extérieur vers le cœur.
  const layers = ['#6f4a34', '#c9b48a', '#8a3a28', '#3a2a24', '#b89a6c', '#5e3426', '#d2c19a'];
  for (const [y, face] of [[0, -1], [1, 1]]) {
    layers.forEach((color, i) => {
      const r = radius * (1 - i * 0.135);
      const disc = mesh(new THREE.CylinderGeometry(r, r, 0.004, 32), kit.standard('couche', { color, roughness: 0.92 }), 'couche');
      disc.position.set(0, y + face * 0.002 * (i + 1), radius);
      group.add(disc);
    });
  }
  group.userData = { kind: 'tapis', extent: 1.0 };
  return group;
}

/**
 * Un compas de poche en laiton, boîtier et couvercle ouverts côte à côte : le
 * boîtier (cadran, aiguille) à l'origine, le couvercle poli vers +Y, l'anneau de
 * suspension du côté opposé. Unité : 1 = le rayon du boîtier × 2.
 */
function buildCompass(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const brass = kit.metal('laiton', '#9a7d3c', 0.34, 0.92);
  const cup = (radius) => {
    // Une coupe de révolution, ouverte vers le haut : l'axe Y du lathe devient +Z.
    const geometry = lathe([[0.001, 0], [radius, 0], [radius, 0.1], [radius * 0.92, 0.1], [radius * 0.92, 0.04], [0.001, 0.04]], 40);
    geometry.rotateX(Math.PI / 2);
    return geometry;
  };
  const body = mesh(cup(0.5), brass, 'boitier');
  group.add(body);
  const dial = mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.01, 40), kit.standard('cadran', { color: '#b9a266', roughness: 0.5, metalness: 0.5, envMapIntensity: 0.5 }), 'cadran');
  dial.rotation.x = Math.PI / 2; // axe Y -> Z : le disque est à plat
  dial.position.z = 0.05;
  group.add(dial);
  // Les graduations : huit traits fins, comme sur le cadran peint.
  for (let i = 0; i < 8; i += 1) {
    const tick = mesh(new THREE.BoxGeometry(0.014, 0.16, 0.004), kit.standard('trait', { color: '#4a3820', roughness: 0.7 }), 'graduation');
    tick.position.z = 0.058;
    const angle = (i * Math.PI) / 4;
    tick.position.x = Math.sin(angle) * 0.33;
    tick.position.y = Math.cos(angle) * 0.33;
    tick.rotation.z = -angle;
    tick.castShadow = false;
    group.add(tick);
  }
  // L'aiguille : un losange, moitié rouge, moitié acier, pivotant sur une goupille.
  const needle = new THREE.Group();
  const half = (sign, color) => {
    const part = mesh(new THREE.CylinderGeometry(0.001, 0.05, 0.36, 4), kit.metal('aiguille', color, 0.3, 0.7), 'aiguille');
    part.scale.set(1, 1, 0.25);
    part.position.set(0, sign * 0.18, 0.075);
    if (sign < 0) part.rotation.z = Math.PI;
    needle.add(part);
  };
  half(1, '#b13a2c');
  half(-1, '#7e8794');
  needle.rotation.z = -0.62;
  group.add(needle);
  const pin = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12), brass, 'goupille');
  pin.rotation.x = Math.PI / 2;
  pin.position.z = 0.085;
  group.add(pin);
  // Le couvercle, ouvert : une coupe plus plate, au fond poli.
  const lid = new THREE.Group();
  lid.position.set(0, 1.02, 0);
  lid.add(mesh(cup(0.47), brass, 'couvercle'));
  const mirror = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.01, 40), kit.metal('poli', '#c2a455', 0.18, 0.95), 'poli');
  mirror.rotation.x = Math.PI / 2;
  mirror.position.z = 0.047;
  lid.add(mirror);
  group.add(lid);
  const hinge = mesh(new THREE.BoxGeometry(0.2, 0.2, 0.09), brass, 'charniere');
  hinge.position.set(0.02, 0.52, 0.045);
  group.add(hinge);
  // L'anneau de suspension, à plat.
  const ring = mesh(new THREE.TorusGeometry(0.13, 0.026, 8, 24), brass, 'anneau');
  ring.position.set(0, -0.66, 0.03);
  group.add(ring);
  const stem = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8), brass, 'tige');
  stem.position.set(0, -0.54, 0.04);
  group.add(stem);
  group.userData = { kind: 'compas', extent: 2.32 };
  return group;
}


/**
 * Un balayage : un tube dont le rayon varie le long d'une courbe (cornes, manches).
 * `radius(t)` donne le rayon, `color(t)` (facultatif) une couleur par sommet,
 * `from`/`to` bornent la portion balayée (les bagues de métal du cor).
 */
function sweep(curve, radius, { segments = 80, radial = 18, from = 0, to = 1, color = null } = {}) {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [], colors = [], uvs = [], indices = [];
  const tint = new THREE.Color();
  for (let i = 0; i <= segments; i += 1) {
    const t = from + (to - from) * (i / segments);
    const point = curve.getPointAt(t);
    const index = Math.min(segments, Math.round(t * segments));
    const r = radius(t);
    for (let j = 0; j < radial; j += 1) {
      const a = (j / radial) * Math.PI * 2;
      const n = frames.normals[index], b = frames.binormals[index];
      positions.push(point.x + (Math.cos(a) * n.x + Math.sin(a) * b.x) * r, point.y + (Math.cos(a) * n.y + Math.sin(a) * b.y) * r, point.z + (Math.cos(a) * n.z + Math.sin(a) * b.z) * r);
      uvs.push((j / radial) * 3, t * 5);
      if (color) { color(t, tint); colors.push(tint.r, tint.g, tint.b); }
    }
  }
  for (let i = 0; i < segments; i += 1) for (let j = 0; j < radial; j += 1) {
    const a = i * radial + j, b = i * radial + ((j + 1) % radial), c = a + radial, d = b + radial;
    indices.push(a, b, c, b, d, c);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  if (color) geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Le cor à boire : une corne d'ivoire qui s'assombrit vers la pointe, deux
 * bagues de laiton, le fond de la coupe sombre. La corde du cor : `extent` est
 * la corde (bouche → pointe), la courbure s'écarte du côté +X.
 */
function buildHorn(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const radius = (t) => 0.02 + 0.125 * (1 - t) ** 1.25;
  const centre = (t) => new THREE.Vector3(0.21 * Math.sin(Math.PI * t) * (0.55 + 0.45 * t), t, radius(t) * 1.08);
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => centre(i / 40)));
  const ivory = new THREE.Color('#d2c4a2'), dark = new THREE.Color('#24180f');
  const streaks = grainTexture({ seed: 8, base: '#f1e8d2', variation: 0.3, size: 64 });
  streaks.repeat.set(1.5, 0.22); // des veines qui courent le long de la corne
  const horn = new THREE.MeshStandardMaterial({
    name: 'ivoire', vertexColors: true, map: streaks, roughness: 0.62, metalness: 0, envMap: env, envMapIntensity: 0.3,
  });
  group.add(mesh(sweep(curve, radius, { segments: 90, radial: 22, color: (t, out) => out.copy(ivory).lerp(dark, Math.min(1, Math.max(0, (t - 0.38) / 0.5))) }), horn, 'corne'));
  const brass = kit.metal('laiton', '#8b7133', 0.42, 0.85);
  group.add(mesh(sweep(curve, (t) => radius(t) * 1.07, { segments: 14, radial: 22, from: 0, to: 0.17 }), brass, 'bague-bouche'));
  group.add(mesh(sweep(curve, (t) => radius(t) * 1.07, { segments: 10, radial: 22, from: 0.52, to: 0.62 }), brass, 'bague-milieu'));
  // Le fond de la coupe : un disque sombre, un peu en retrait, tourné vers l'axe de la bouche.
  const tangent = curve.getTangentAt(0.001);
  const bowl = mesh(new THREE.CircleGeometry(radius(0) * 0.98, 24), kit.standard('coupe', { color: '#2a2018', roughness: 0.9, metalness: 0 }), 'coupe');
  bowl.position.copy(curve.getPointAt(0.012));
  bowl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent.clone().multiplyScalar(-1));
  bowl.castShadow = false;
  group.add(bowl);
  group.userData = { kind: 'cor', extent: 1 };
  return group;
}

/**
 * La hache : un manche de bois sombre, une tête de fer à large barbe côté −X.
 * Le manche part de +Y (le talon à l'origine) ; `extent` est la longueur du manche.
 */
function buildAxe(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const grain = grainTexture({ seed: 21, base: '#6b4527', variation: 0.22, size: 64, stripes: 1 });
  grain.repeat.set(1, 6);
  const wood = kit.standard('bois', { map: grain, roughness: 0.7, metalness: 0 });
  const handleCurve = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0.03), new THREE.Vector3(0, 1.02, 0.03));
  group.add(mesh(sweep(handleCurve, (t) => 0.038 + 0.014 * (1 - t) ** 3 - 0.006 * t, { segments: 20, radial: 14 }), wood, 'manche'));
  const iron = kit.metal('fer', '#34363b', 0.55, 0.85);
  const blade = new THREE.Shape();
  // Dos droit contre le manche, pointe haute qui s'avance, tranchant en arc rentrant, talon bas.
  blade.moveTo(0.04, 1.1);
  blade.quadraticCurveTo(-0.12, 1.14, -0.3, 1.12);
  blade.quadraticCurveTo(-0.2, 1.0, -0.22, 0.84);
  blade.quadraticCurveTo(-0.1, 0.84, 0.04, 0.9);
  blade.lineTo(0.04, 1.1);
  const bladeGeometry = new THREE.ExtrudeGeometry(blade, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
  const bladePart = mesh(bladeGeometry, iron, 'fer');
  bladePart.position.z = 0.03;
  group.add(bladePart);
  const eye = mesh(new THREE.BoxGeometry(0.1, 0.22, 0.1), iron, 'oeil');
  eye.position.set(0.0, 0.99, 0.055);
  group.add(eye);
  group.userData = { kind: 'hache', extent: 1 };
  return group;
}

/**
 * Le bâton de runes : une planche de chêne sombre, étroite vers le pied, ornée
 * de deux entrelacs dorés en relief. Le pied est à l'origine, la planche monte vers +Y.
 */
function buildRuneStaff(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const grain = grainTexture({ seed: 33, base: '#4a3321', variation: 0.25, size: 64, stripes: 1 });
  grain.repeat.set(1, 5);
  const wood = kit.standard('chene', { map: grain, roughness: 0.78, metalness: 0 });
  const outline = new THREE.Shape();
  const half = (y) => 0.012 + 0.118 * Math.min(1, y / 0.22);
  const ys = [0, 0.04, 0.1, 0.22, 0.5, 0.8, 1];
  outline.moveTo(-half(0), 0);
  ys.forEach((y) => outline.lineTo(half(y), y));
  [...ys].reverse().forEach((y) => outline.lineTo(-half(y), y));
  const board = mesh(new THREE.ExtrudeGeometry(outline, { depth: 0.06, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }), wood, 'planche');
  board.position.z = 0.01;
  group.add(board);
  const gold = kit.metal('or-ancien', '#9a7b3e', 0.55, 0.7);
  for (const phase of [0, Math.PI]) {
    const points = Array.from({ length: 60 }, (_, i) => {
      const y = 0.16 + (i / 59) * 0.8;
      return new THREE.Vector3(0.07 * Math.sin(y * 18 + phase) * Math.min(1, y * 3), y, 0.08);
    });
    group.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 120, 0.007, 6, false), gold, 'entrelacs'));
  }
  for (const side of [-1, 1]) {
    const edge = Array.from({ length: 12 }, (_, i) => { const y = 0.12 + i * 0.075; return new THREE.Vector3(side * (half(y) - 0.022), y, 0.08); });
    group.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge), 24, 0.006, 6, false), gold, 'bordure'));
  }
  group.userData = { kind: 'baton', extent: 1 };
  return group;
}

/**
 * L'astrolabe : une mère de laiton à limbe gradué, la plaque, l'araignée (le
 * réseau des étoiles), l'alidade. `extent` est le diamètre de la mère ; la bélière
 * (l'anneau d'attache) part vers +Y.
 */
function buildAstrolabe(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const brass = kit.metal('laiton', '#a8883a', 0.36, 0.92);
  const dark = kit.metal('laiton-sombre', '#7a5f28', 0.5, 0.8);
  const flat = (geometry) => { geometry.rotateX(Math.PI / 2); return geometry; };
  // La mère : une coupe peu profonde, bord épais.
  group.add(mesh(flat(lathe([[0.001, 0], [0.5, 0], [0.5, 0.09], [0.45, 0.09], [0.45, 0.04], [0.001, 0.04]], 56)), brass, 'mere'));
  // Le limbe : soixante graduations posées sur le bord.
  const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.035, 0.006), dark, 72);
  ticks.name = 'graduations';
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion();
  for (let i = 0; i < 72; i += 1) {
    const angle = (i / 72) * Math.PI * 2;
    turn.setFromAxisAngle(new THREE.Vector3(0, 0, 1), angle);
    matrix.compose(new THREE.Vector3(Math.cos(angle) * 0.475, Math.sin(angle) * 0.475, 0.094), turn.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2)), new THREE.Vector3(1, i % 6 === 0 ? 1.7 : 1, 1));
    ticks.setMatrixAt(i, matrix);
  }
  ticks.castShadow = false;
  group.add(ticks);
  // La plaque, gravée de cercles : tropiques et horizon.
  const plate = mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.012, 56), kit.metal('plaque', '#c0a45a', 0.42, 0.85), 'plaque');
  plate.rotation.x = Math.PI / 2;
  plate.position.z = 0.05;
  group.add(plate);
  for (const [radius, offset] of [[0.36, 0], [0.26, -0.05], [0.16, -0.09]]) {
    const circle = mesh(new THREE.TorusGeometry(radius, 0.004, 5, 56), dark, 'gravure');
    circle.position.set(0, offset, 0.058);
    circle.castShadow = false;
    group.add(circle);
  }
  // L'araignée : un cercle excentré de l'écliptique et des pointes d'étoiles.
  const rete = mesh(new THREE.TorusGeometry(0.31, 0.014, 6, 56), brass, 'araignee');
  rete.position.set(0, 0.04, 0.075);
  group.add(rete);
  for (let i = 0; i < 7; i += 1) {
    const angle = 0.5 + (i / 7) * Math.PI * 2;
    const spike = mesh(new THREE.ConeGeometry(0.022, 0.12, 4), brass, 'etoile');
    spike.position.set(Math.cos(angle) * 0.36, 0.04 + Math.sin(angle) * 0.36, 0.08);
    spike.rotation.z = angle - Math.PI / 2;
    group.add(spike);
  }
  // L'alidade : une règle sur un pivot, avec ses pinnules.
  const rule = mesh(new THREE.BoxGeometry(0.94, 0.05, 0.012), brass, 'alidade');
  rule.position.z = 0.106;
  rule.rotation.z = 0.55;
  group.add(rule);
  for (const sign of [-1, 1]) {
    const sight = mesh(new THREE.BoxGeometry(0.03, 0.05, 0.05), brass, 'pinnule');
    sight.position.set(Math.cos(0.55) * 0.43 * sign, Math.sin(0.55) * 0.43 * sign, 0.12);
    sight.rotation.z = 0.55;
    group.add(sight);
  }
  const pivot = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 20), brass, 'pivot');
  pivot.rotation.x = Math.PI / 2;
  pivot.position.z = 0.115;
  group.add(pivot);
  // La bélière : le trône ajouré et l'anneau.
  const throne = mesh(new THREE.BoxGeometry(0.2, 0.14, 0.05), brass, 'trone');
  throne.position.set(0, 0.55, 0.045);
  group.add(throne);
  const ring = mesh(new THREE.TorusGeometry(0.1, 0.024, 8, 28), brass, 'beliere');
  ring.position.set(0, 0.7, 0.03);
  group.add(ring);
  group.userData = { kind: 'astrolabe', extent: 1 };
  return group;
}

/**
 * Une rose de verre : quatre coupes de verre teinté, imbriquées et festonnées,
 * un cœur doré, trois feuilles de verre vert. `extent` est le diamètre de la
 * corolle ; les feuilles dépassent un peu.
 */
function buildGlassRose(env, { kind, color, seed }) {
  const group = new THREE.Group();
  const random = seededRandom(seed);
  const around = 44, rings = 8;
  const cup = ({ radius, height, flutes, phase }) => {
    const positions = [], indices = [];
    for (let i = 0; i <= rings; i += 1) {
      const s = i / rings;
      for (let j = 0; j <= around; j += 1) {
        const a = (j / around) * Math.PI * 2;
        const wave = Math.sin(flutes * a + phase);
        const r = radius * s * (1 + 0.1 * wave * s * s);
        positions.push(Math.cos(a) * r, Math.sin(a) * r, height * s ** 1.9 + 0.025 * wave * s ** 3);
      }
    }
    for (let i = 0; i < rings; i += 1) for (let j = 0; j < around; j += 1) {
      const a = i * (around + 1) + j, b = a + 1, c = a + around + 1, d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  };
  const glass = new THREE.MeshPhysicalMaterial({
    name: 'verre-teinte', color, emissive: color, emissiveIntensity: 0.03, transparent: true, opacity: 0.92,
    roughness: 0.14, metalness: 0, envMap: env, envMapIntensity: 0.8, side: THREE.DoubleSide,
  });
  [[0.5, 0.11, 7], [0.4, 0.14, 6], [0.3, 0.16, 5], [0.2, 0.17, 4]].forEach(([radius, height, flutes], index) => {
    const part = mesh(cup({ radius, height, flutes, phase: random() * 6 }), glass, `petales-${index}`);
    part.position.z = 0.012 + index * 0.04;
    part.rotation.z = random() * 6;
    group.add(part);
  });
  const gold = new THREE.MeshStandardMaterial({ name: 'or', color: '#c79a3a', roughness: 0.3, metalness: 0.9, envMap: env, envMapIntensity: 1 });
  const heart = mesh(new THREE.SphereGeometry(0.06, 14, 10), gold, 'coeur');
  heart.position.z = 0.19;
  group.add(heart);
  const leafGlass = new THREE.MeshPhysicalMaterial({
    name: 'feuille', color: '#3a6a2c', transparent: true, opacity: 0.95, roughness: 0.25, metalness: 0,
    envMap: env, envMapIntensity: 0.6, side: THREE.DoubleSide,
  });
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.2, 0.12, 0, 0.42);
  leafShape.quadraticCurveTo(-0.2, 0.12, 0, 0);
  for (let i = 0; i < 3; i += 1) {
    const angle = 0.4 + i * 2.1 + random() * 0.5;
    const leaf = mesh(new THREE.ShapeGeometry(leafShape, 8), leafGlass, 'feuille');
    leaf.position.set(Math.cos(angle) * 0.4, Math.sin(angle) * 0.4, 0.015);
    leaf.rotation.z = angle - Math.PI / 2;
    group.add(leaf);
  }
  group.userData = { kind, extent: 1.1 };
  return group;
}

/**
 * Un sapin vu d'en haut : quatre étages de branches festonnées, du plus large
 * (en bas) à la pointe, vert sombre, la neige posée vers le cœur. `extent` est le
 * diamètre de l'étage du bas.
 */
function buildPine(env) {
  const group = new THREE.Group();
  const random = seededRandom(77);
  const around = 56, rings = 5;
  const green = new THREE.Color('#1f4026'), snow = new THREE.Color('#e9f0f5'), tint = new THREE.Color();
  const tiers = [[0.5, 0.0, 0.2, 11], [0.39, 0.12, 0.34, 9], [0.28, 0.25, 0.46, 8], [0.17, 0.37, 0.58, 6]];
  tiers.forEach(([radius, base, top, lobes], tier) => {
    const positions = [], colors = [], indices = [];
    const phase = random() * 6;
    for (let i = 0; i <= rings; i += 1) {
      const s = 1 - i / rings; // 1 au bord, 0 à l'axe
      for (let j = 0; j <= around; j += 1) {
        const a = (j / around) * Math.PI * 2;
        const spike = Math.abs(Math.cos((lobes * a) / 2 + phase)) ** 0.7;
        const r = radius * s * (0.72 + 0.28 * spike);
        positions.push(Math.cos(a) * r, Math.sin(a) * r, base + (top - base) * (1 - s) ** 0.8);
        // La neige s'accroche vers l'axe, par plaques : le seuil change d'une branche à l'autre.
        const patch = 0.5 + 0.5 * Math.sin(lobes * a + phase * 2) * Math.cos(a * 3 + tier);
        tint.copy(green).lerp(snow, Math.min(1, Math.max(0, (1 - s) * 1.5 - 0.15 + (patch - 0.5) * 0.6)));
        colors.push(tint.r, tint.g, tint.b);
      }
    }
    for (let i = 0; i < rings; i += 1) for (let j = 0; j < around; j += 1) {
      const a = i * (around + 1) + j, b = a + 1, c = a + around + 1, d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    group.add(mesh(geometry, new THREE.MeshStandardMaterial({ name: 'branches', vertexColors: true, roughness: 0.92, metalness: 0, side: THREE.DoubleSide, envMap: env, envMapIntensity: 0.12 }), `etage-${tier}`));
  });
  group.userData = { kind: 'sapin', extent: 1 };
  return group;
}

/** Un rocher coiffé de neige : une boule bosselée, aplatie ; le dessus blanchit. */
function buildRock(env) {
  const random = seededRandom(5);
  const geometry = new THREE.IcosahedronGeometry(0.5, 3);
  const position = geometry.attributes.position;
  const bumps = Array.from({ length: 6 }, () => [random() * 6, random() * 6, 0.35 + random() * 0.7, 1 + Math.floor(random() * 3)]);
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const a = Math.atan2(y, x), b = Math.acos(Math.max(-1, Math.min(1, z / 0.5)));
    let bump = 1;
    for (const [pa, pb, amount, k] of bumps) bump += Math.sin(a * k + pa) * Math.sin(b * (k + 1) + pb) * amount * 0.07;
    position.setXYZ(i, x * bump * 1.08, y * bump * 0.95, z * bump * 0.62);
  }
  geometry.computeVertexNormals();
  const colors = [], stone = new THREE.Color('#756a58'), snow = new THREE.Color('#f1f5f8'), tint = new THREE.Color();
  for (let i = 0; i < position.count; i += 1) {
    const up = geometry.attributes.normal.getZ(i) + Math.sin(position.getX(i) * 31) * 0.12 + Math.sin(position.getY(i) * 27) * 0.1;
    tint.copy(stone).lerp(snow, Math.min(1, Math.max(0, (up - 0.72) * 3.2) * 0.85));
    colors.push(tint.r, tint.g, tint.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeBoundingBox();
  geometry.translate(0, 0, -geometry.boundingBox.min.z);
  const group = new THREE.Group();
  group.add(mesh(geometry, new THREE.MeshStandardMaterial({ name: 'roche', vertexColors: true, roughness: 0.88, metalness: 0, envMap: env, envMapIntensity: 0.2 }), 'roche'));
  group.userData = { kind: 'rocher', extent: 1.1 };
  return group;
}

/**
 * Un escargot de pierre : coquille en dôme, bandes brunes en spirale (la couleur
 * suit la spirale, pas une texture), corps clair qui sort de l'ouverture.
 * Origine au centre de la coquille ; l'ouverture est vers +Y. Diamètre 1.
 */
function buildSnail(env) {
  const group = new THREE.Group();
  const geometry = new THREE.SphereGeometry(0.5, 40, 22, 0, Math.PI * 2, 0, Math.PI / 2);
  geometry.rotateX(Math.PI / 2); // le dôme monte vers +Z
  geometry.scale(1, 1, 0.92);
  const position = geometry.attributes.position;
  const cream = new THREE.Color('#c9b48b'), brown = new THREE.Color('#2e1a0e'), tint = new THREE.Color();
  const colors = [];
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i), y = position.getY(i);
    const rho = Math.hypot(x, y), theta = Math.atan2(y, x);
    // Une spirale logarithmique : la bande avance d'un tour tous les 0,25 de rayon.
    const band = 0.5 + 0.5 * Math.sin(theta * 1 - rho * 34 + 0.4);
    tint.copy(cream).lerp(brown, Math.pow(band, 1.1) * 0.95);
    colors.push(tint.r, tint.g, tint.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const shell = mesh(geometry, new THREE.MeshStandardMaterial({ name: 'coquille', vertexColors: true, roughness: 0.38, metalness: 0, envMap: env, envMapIntensity: 0.3 }), 'coquille');
  group.add(shell);
  const body = new THREE.SphereGeometry(0.5, 16, 10);
  const foot = mesh(body, new THREE.MeshStandardMaterial({ name: 'corps', color: '#b7a483', roughness: 0.8, metalness: 0 }), 'corps');
  foot.scale.set(0.34, 0.5, 0.2);
  foot.position.set(0, 0.5, 0.1);
  group.add(foot);
  group.userData = { kind: 'escargot', extent: 1 };
  return group;
}

/** Une pièce de bronze verdi : disque, rebord en relief, effigie en creux. Diamètre 1. */
function buildCoin(env) {
  const group = new THREE.Group();
  const bronze = new THREE.MeshStandardMaterial({ name: 'bronze-verdi', color: '#4f6f5b', roughness: 0.42, metalness: 0.75, envMap: env, envMapIntensity: 0.8 });
  const rim = new THREE.MeshStandardMaterial({ name: 'bronze', color: '#8a7a47', roughness: 0.35, metalness: 0.85, envMap: env, envMapIntensity: 0.8 });
  const disc = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 40), bronze, 'disque');
  disc.rotation.x = Math.PI / 2;
  disc.position.z = 0.03;
  group.add(disc);
  const ring = mesh(new THREE.TorusGeometry(0.46, 0.022, 8, 48), rim, 'rebord');
  ring.position.z = 0.06;
  group.add(ring);
  // L'effigie : un buste en bosse, sans prétendre à un visage.
  const bust = mesh(new THREE.SphereGeometry(0.2, 16, 10), rim, 'effigie');
  bust.scale.set(0.8, 1, 0.22);
  bust.position.set(0.02, 0.02, 0.07);
  group.add(bust);
  group.userData = { kind: 'piece', extent: 1 };
  return group;
}

/**
 * Une raie manta, vue du dessus : deux ailes en pointe, un corps lisse, une
 * queue fine. Les ailes sont deux plaques articulées sur l'axe du corps, elles
 * battent lentement (voir `updateTableObject`). Envergure 1 le long de X ;
 * la queue pointe vers +Y, la tête vers −Y.
 */
function buildManta(env) {
  const group = new THREE.Group();
  const navy = new THREE.Color('#10283d'), teal = new THREE.Color('#3f7a93'), tint = new THREE.Color();
  // Un demi-contour (aile droite), de la tête à la queue ; l'aile gauche en est le miroir.
  const half = [[0, -0.16], [0.07, -0.215], [0.105, -0.19], [0.1, -0.15], [0.24, -0.08], [0.5, 0.13], [0.43, 0.115], [0.33, 0.1], [0.2, 0.13], [0.09, 0.2], [0.03, 0.27], [0, 0.27]];
  const wing = (side) => {
    // Le miroir inverse le sens du contour : on le rétablit, sinon la normale pointe vers le bas.
    const outline = half.map(([x, y]) => new THREE.Vector2(x * side, y));
    const shape = new THREE.Shape(side < 0 ? outline.reverse() : outline);
    const geometry = new THREE.ShapeGeometry(shape, 8);
    const position = geometry.attributes.position, colors = [];
    for (let i = 0; i < position.count; i += 1) {
      const reach = Math.min(1, Math.abs(position.getX(i)) / 0.5);
      tint.copy(navy).lerp(teal, Math.pow(reach, 1.6) * 0.4);
      colors.push(tint.r, tint.g, tint.b);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const part = mesh(geometry, new THREE.MeshStandardMaterial({ name: 'aile', vertexColors: true, roughness: 0.62, metalness: 0, side: THREE.DoubleSide, envMap: env, envMapIntensity: 0.08 }), 'aile');
    const pivot = new THREE.Group(); // l'axe de battement : le corps, +Y
    pivot.add(part);
    return pivot;
  };
  const right = wing(1), left = wing(-1);
  group.add(right, left);
  const back = mesh(new THREE.SphereGeometry(0.5, 20, 12), new THREE.MeshStandardMaterial({ name: 'dos', color: '#16344d', roughness: 0.7, metalness: 0, envMap: env, envMapIntensity: 0.08 }), 'dos');
  back.scale.set(0.12, 0.3, 0.035);
  back.position.set(0, -0.01, 0.0175);
  group.add(back);
  // La queue : un fouet fin, un peu relevé au bout.
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.22, 0.02), new THREE.Vector3(0.01, 0.4, 0.025), new THREE.Vector3(0.03, 0.62, 0.04)]);
  group.add(mesh(new THREE.TubeGeometry(curve, 12, 0.011, 6), new THREE.MeshStandardMaterial({ name: 'queue', color: '#10283d', roughness: 0.55, metalness: 0 }), 'queue'));
  group.userData = { kind: 'manta', extent: 1, wings: [right, left] };
  return group;
}

/**
 * L'anneau de coquillages du centre : cinquante-huit coquilles posées en cercle
 * (porcelaines mouchetées, cônes, galets tachetés), chacune tournée au hasard le
 * long du cercle. Rayon 0,5 : le diamètre de l'anneau est 1.
 */
function buildShellRing(env) {
  const random = seededRandom(2027);
  const group = new THREE.Group();
  const lowPoly = (rx, ry, rz) => {
    const geometry = new THREE.SphereGeometry(1, 12, 8);
    geometry.scale(rx, ry, rz);
    return geometry;
  };
  const paint = (geometry, light, dark, slit) => {
    const position = geometry.attributes.position, colors = [], tint = new THREE.Color();
    let top = 0;
    for (let i = 0; i < position.count; i += 1) top = Math.max(top, position.getZ(i));
    for (let i = 0; i < position.count; i += 1) {
      const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
      const spots = 0.5 + 0.5 * Math.sin(x * 140 + y * 90) * Math.sin(y * 170 - x * 60);
      const dorsal = Math.max(0, z / top);
      tint.copy(light).lerp(dark, Math.min(1, spots * 0.7 * (0.4 + dorsal)));
      if (slit) tint.lerp(new THREE.Color('#efe3cc'), Math.max(0, 1 - Math.abs(x) / 0.0035) * dorsal * 0.9);
      colors.push(tint.r, tint.g, tint.b);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    return geometry;
  };
  const kinds = [
    // [géométrie, matériau] : une porcelaine, un cône allongé, un coquillage rond tacheté.
    [paint(lowPoly(0.0125, 0.0215, 0.0125), new THREE.Color('#d8b48a'), new THREE.Color('#6a3f24'), true), 0.5],
    [paint(lowPoly(0.01, 0.0235, 0.0105), new THREE.Color('#bf9367'), new THREE.Color('#4d2c18'), false), 0.2],
    [paint(lowPoly(0.0165, 0.0165, 0.012), new THREE.Color('#a77e5b'), new THREE.Color('#3c2514'), false), 0.3],
  ];
  const materials = kinds.map(() => new THREE.MeshStandardMaterial({ name: 'coquille', vertexColors: true, roughness: 0.34, metalness: 0, envMap: env, envMapIntensity: 0.4 }));
  const count = 58;
  for (let i = 0; i < count; i += 1) {
    const roll = random();
    const index = roll < kinds[0][1] ? 0 : roll < kinds[0][1] + kinds[1][1] ? 1 : 2;
    const angle = (i / count) * Math.PI * 2 + (random() - 0.5) * 0.03;
    const radius = 0.5 + (random() - 0.5) * 0.012;
    const shell = mesh(kinds[index][0], materials[index], 'coquille');
    const scale = 1.25 + random() * 0.45;
    shell.scale.setScalar(scale);
    shell.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.0125 * scale * 0.9);
    // Le grand axe suit la tangente, avec du jeu.
    shell.rotation.z = angle + (random() - 0.5) * 1.1;
    group.add(shell);
  }
  group.userData = { kind: 'anneau-coquillages', extent: 1 };
  return group;
}


/**
 * Une petite chaîne de montagnes enneigées. Les sommets facettés dépassent
 * de la bordure du plateau ; leurs bases restent sur la rive, loin du lac jouable.
 */
function buildMountainRange(env) {
  const group = new THREE.Group();
  const rock = new THREE.Color('#52616c');
  const shadow = new THREE.Color('#293b49');
  const snow = new THREE.Color('#eef5f8');
  const tint = new THREE.Color();
  const peaks = [
    { x: -0.72, y: 0.02, radius: 0.48, height: 0.78, seed: 1 },
    { x: -0.12, y: 0.12, radius: 0.67, height: 1.12, seed: 2 },
    { x: 0.62, y: -0.02, radius: 0.46, height: 0.82, seed: 3 },
    { x: 1.02, y: 0.08, radius: 0.28, height: 0.54, seed: 4 },
  ];
  for (const peak of peaks) {
    const geometry = new THREE.ConeGeometry(0.5, 1, 7, 3, false);
    geometry.rotateX(Math.PI / 2);
    const positions = geometry.attributes.position;
    const colors = [];
    const random = seededRandom(peak.seed);
    for (let i = 0; i < positions.count; i += 1) {
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
      const facet = 0.88 + random() * 0.2;
      const snowLine = 0.25 + Math.sin(x * 8 + peak.seed) * 0.08;
      tint.copy(shadow).lerp(rock, facet);
      if (z > snowLine) tint.lerp(snow, Math.min(1, (z - snowLine) * 2.8));
      colors.push(tint.r, tint.g, tint.b);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const material = new THREE.MeshStandardMaterial({
      name: 'roche-neigee', vertexColors: true, roughness: 0.94,
      metalness: 0, flatShading: true, envMap: env, envMapIntensity: 0.16,
    });
    const summit = mesh(geometry, material, 'sommet');
    summit.scale.set(peak.radius * 2, peak.radius * 1.35, peak.height);
    summit.position.set(peak.x, peak.y, peak.height * 0.5);
    group.add(summit);
    // Une épaule rocheuse irrégulière relie visuellement les pics.
    const shoulder = mesh(
      new THREE.IcosahedronGeometry(0.5, 1),
      new THREE.MeshStandardMaterial({ name: 'epaule-rocheuse', color: '#667783', roughness: 0.98, flatShading: true, envMap: env, envMapIntensity: 0.12 }),
      'epaule',
    );
    shoulder.scale.set(peak.radius * 1.45, peak.radius * 0.82, peak.height * 0.32);
    shoulder.position.set(peak.x, peak.y - peak.radius * 0.18, peak.height * 0.2);
    group.add(shoulder);
  }
  group.userData = { kind: 'chaine-montagne', extent: 2.4 };
  return group;
}

/** Groupe de sapins dressés, avec tronc, étages de branches et neige sur les pointes. */
function build3dPineForest(env) {
  const group = new THREE.Group();
  const trees = [
    { x: -0.76, y: 0.02, s: 0.78 },
    { x: -0.28, y: 0.12, s: 1.0 },
    { x: 0.28, y: -0.04, s: 0.88 },
    { x: 0.76, y: 0.08, s: 0.72 },
  ];
  const bark = new THREE.MeshStandardMaterial({ name: 'tronc-sapin', color: '#554332', roughness: 0.95, envMap: env, envMapIntensity: 0.1 });
  const green = new THREE.MeshStandardMaterial({ name: 'aiguilles', color: '#183d36', roughness: 0.92, flatShading: true, envMap: env, envMapIntensity: 0.12 });
  const snow = new THREE.MeshStandardMaterial({ name: 'neige-sapin', color: '#e8f2f4', roughness: 0.9, flatShading: true, envMap: env, envMapIntensity: 0.12 });
  for (const tree of trees) {
    const sapin = new THREE.Group();
    const scale = tree.s;
    const trunk = mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.34, 6), bark, 'tronc');
    trunk.rotation.x = Math.PI / 2;
    trunk.position.z = 0.17;
    sapin.add(trunk);
    [[0.25, 0.48, 0.42], [0.38, 0.72, 0.34], [0.48, 0.94, 0.25]].forEach(([base, top, radius], index) => {
      const height = top - base;
      const branches = mesh(new THREE.ConeGeometry(radius, height, 7, 1), green, 'branches');
      branches.rotation.x = Math.PI / 2;
      branches.position.z = base + height / 2;
      sapin.add(branches);
      const cap = mesh(new THREE.ConeGeometry(radius * 0.42, height * 0.3, 7, 1), snow, 'neige');
      cap.rotation.x = Math.PI / 2;
      cap.position.z = top - height * 0.13;
      sapin.add(cap);
    });
    sapin.scale.setScalar(scale);
    sapin.position.set(tree.x, tree.y, 0);
    group.add(sapin);
  }
  group.userData = { kind: 'foret-sapins-3d', extent: 2.2 };
  return group;
}


/** Reliefs de bordure spécialisés : volumes bas, conçus pour rester hors de l'aire de jeu. */
function buildBiomeRelief(env, kind) {
  const group = new THREE.Group();
  const mat = (name, color, roughness = 0.92) => new THREE.MeshStandardMaterial({ name, color, roughness, flatShading: true, envMap: env, envMapIntensity: 0.12 });
  const stone = mat('pierre-relief', kind === 'ruines-relief' ? '#b9a98c' : '#66636a');
  const dark = mat('pierre-ombre', '#45454a');
  const green = mat('feuillage-relief', '#285344');
  const sand = mat('sable-relief', '#c69a59');
  const coral = mat('corail-relief', '#d77b69');
  const crystal = mat('cristal-relief', '#75c9c8', 0.28);
  const add = (geometry, material, x, y, z, sx, sy, sz, name) => {
    const part = mesh(geometry, material, name);
    part.position.set(x, y, z);
    part.scale.set(sx, sy, sz);
    group.add(part);
    return part;
  };
  if (kind === 'dunes-relief') {
    [[-0.65,0.02,0.58,0.34],[-0.1,0.12,0.8,0.42],[0.55,-0.02,0.62,0.32]].forEach(([x,y,sx,sy],i) => add(new THREE.SphereGeometry(0.5,16,10), sand,x,y,0.12,sx,sy,0.2+i*0.025,'dune'));
  } else if (kind === 'palmiers-relief') {
    [-0.55,0.15,0.72].forEach((x,i) => {
      const trunk=add(new THREE.CylinderGeometry(0.035,0.075,0.9,7),sand,x,(i%2)*0.18,0.43,1,1,1,'tronc-palmier');
      trunk.rotation.x=Math.PI/2;
      for(let n=0;n<6;n++){const a=n*Math.PI/3;const frond=add(new THREE.ConeGeometry(0.12,0.68,5),green,x+Math.cos(a)*0.19,(i%2)*0.18+Math.sin(a)*0.19,0.9,0.55,0.8,0.24,'palme');frond.rotation.z=a;frond.rotation.x=Math.PI/2;}
    });
  } else if (kind === 'ruines-relief' || kind === 'colonnes-relief' || kind === 'remparts-relief') {
    const count=kind==='remparts-relief'?5:3;
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*0.42, h=0.45+(i%2)*0.22;
      if(kind==='remparts-relief'){
        add(new THREE.BoxGeometry(0.42,0.24,0.52),stone,x,0,0.26,1,1,1,'muraille');
        add(new THREE.BoxGeometry(0.1,0.12,0.16),dark,x,0,0.58,1,1,1,'crenelage');
      } else {
        const column=add(new THREE.CylinderGeometry(0.11,0.14,h,8),stone,x,0,h/2,1,1,1,'colonne-brisee');
        column.rotation.x=Math.PI/2;
        add(new THREE.CylinderGeometry(0.17,0.17,0.09,8),dark,x,0,h,1,1,1,'chapiteau');
      }
    }
  } else if (kind === 'coraux-relief') {
    for(let i=0;i<5;i++){
      const x=(i-2)*0.34, h=0.42+(i%3)*0.12;
      add(new THREE.IcosahedronGeometry(0.25,1),coral,x,0,0.19,1.1,0.9,0.7,'corail-base');
      for(let j=0;j<3;j++){const branch=add(new THREE.CylinderGeometry(0.035,0.09,h,6),coral,x+(j-1)*0.1,0,h/2,1,1,1,'branche-corail');branch.rotation.x=Math.PI/2;branch.rotation.y=(j-1)*0.24;}
    }
  } else if (kind === 'cristaux-relief') {
    for(let i=0;i<5;i++){
      const h=0.45+(i%3)*0.2, x=(i-2)*0.3;
      const shard=add(new THREE.ConeGeometry(0.16,h,14),crystal,x,0,h/2,1,0.8,1,'cristal');
      shard.rotation.x=Math.PI/2; shard.rotation.z=(i-2)*0.12;
    }
  } else {
    for(let i=0;i<5;i++) add(new THREE.IcosahedronGeometry(0.35,1),stone,(i-2)*0.34,0,0.2,0.8+(i%2)*0.3,0.7,0.55,'rocher');
  }
  group.userData={kind,extent: kind === 'ruines-relief' || kind === 'colonnes-relief' ? 1.7 : 2.4};
  return group;
}



/**
 * Maison longue nordique : murs en rondins, pignons, toit à deux pans,
 * neige épaisse, porte en bois et cheminée. L'axe long suit +Y.
 */
function buildVikingHouse(env, { jarl = false } = {}) {
  const group = new THREE.Group();
  const woodMap = (seed, base, variation = 0.28) => {
    const texture = grainTexture({ seed, base, variation, size: 256, stripes: 5 });
    texture.anisotropy = 8;
    return texture;
  };
  const mat = (name, color, roughness = 0.9, map = null) =>
    new THREE.MeshStandardMaterial({
      name, color, roughness, metalness: 0.015, map, bumpMap: map,
      bumpScale: map ? 0.018 : 0, flatShading: false, envMap: env, envMapIntensity: 0.18,
    });
  // Bois texturé : fibres longues, variations de teinte et relief microscopique.
  const timber = mat('bois-chene-fonce', jarl ? '#49301f' : '#62432c', 0.92, woodMap(701, '#a4774f'));
  const timberMid = mat('bois-chene', jarl ? '#70472b' : '#805735', 0.9, woodMap(702, '#c18b59'));
  const timberLight = mat('bois-clair', '#a87848', 0.88, woodMap(703, '#dfb17a'));
  const timberGold = mat('bois-noeud', '#bd8a52', 0.86, woodMap(704, '#d9a66b'));
  const roof = mat('bardeaux-bois-fume', '#493629', 0.96, woodMap(705, '#76563d', 0.34));
  const door = mat('porte-bois-massif', '#543622', 0.91, woodMap(706, '#98663e'));
  const add = (geometry, material, x, y, z, name) => {
    const part = mesh(geometry, material, name);
    part.position.set(x, y, z);
    group.add(part);
    return part;
  };
  const width = jarl ? 0.98 : 0.78;
  const length = jarl ? 1.95 : 1.62;
  const wallHeight = jarl ? 0.56 : 0.48;

  // Socle composé de grosses poutres, sans pierre ni métal.
  add(new THREE.BoxGeometry(width + 0.14, length + 0.14, 0.13), timber, 0, 0, 0.065, 'socle-bois');
  for (const side of [-1, 1]) {
    const beam = add(new THREE.CylinderGeometry(0.085, 0.085, length + 0.18, 18), timberMid, side * (width / 2 + 0.015), 0, 0.12, 'poutre-socle');
    beam.rotation.z = Math.PI / 2;
  }

  // Rondins empilés, avec alternance de teintes pour rendre le bois lisible.
  for (let row = 0; row < 6; row += 1) {
    const z = 0.16 + row * (wallHeight / 6);
    const wallMaterial = row % 3 === 0 ? timberLight : row % 2 ? timberMid : timber;
    for (const side of [-1, 1]) {
      const log = add(new THREE.CylinderGeometry(0.075, 0.075, length, 18), wallMaterial, side * width / 2, 0, z, 'rondin-mur');
      log.rotation.z = Math.PI / 2;
    }
    for (const end of [-1, 1]) {
      const log = add(new THREE.CylinderGeometry(0.075, 0.075, width + 0.15, 18), row % 2 ? timberMid : timberLight, 0, end * length / 2, z, 'rondin-pignon');
      log.rotation.z = Math.PI / 2;
    }
  }

  // Pignons en planches verticales et traverses en bois.
  for (const end of [-1, 1]) {
    const gable = new THREE.BufferGeometry();
    gable.setAttribute('position', new THREE.Float32BufferAttribute([
      -width / 2, 0, 0, width / 2, 0, 0, 0, 0, jarl ? 0.62 : 0.54,
    ], 3));
    gable.setIndex([0, 1, 2]);
    gable.computeVertexNormals();
    const panel = mesh(gable, timberMid, 'pignon-bois');
    panel.position.set(0, end * (length / 2 - 0.02), 0.45);
    group.add(panel);
    const crossbar = add(new THREE.BoxGeometry(width * 0.9, 0.065, 0.065), timberLight, 0, end * (length / 2 + 0.018), 0.56, 'traverse-pignon');
    crossbar.rotation.z = 0;
  }

  // Toiture à deux pans en bardeaux. Chaque pan reçoit des lattes visibles.
  const roofWidth = width * 0.78;
  for (const side of [-1, 1]) {
    const slope = side * -0.58;
    const panel = add(new THREE.BoxGeometry(roofWidth, length + 0.24, 0.13), roof, side * width * 0.22, 0, wallHeight + 0.23, 'pan-toiture');
    panel.rotation.y = slope;
    for (let plank = 0; plank < 5; plank += 1) {
      const x = -roofWidth * 0.4 + plank * (roofWidth * 0.2);
      const slat = add(new THREE.BoxGeometry(0.018, length + 0.2, 0.035), plank % 2 ? timberMid : timberLight, side * width * 0.22 + x, 0, wallHeight + 0.305, 'latte-bardeau');
      slat.rotation.y = slope;
    }
    // Trois rangées de bardeaux courts donnent une vraie lecture de toiture en bois.
    for (let row = 0; row < 3; row += 1) {
      const y = -length * 0.32 + row * length * 0.32;
      const shingle = add(new THREE.BoxGeometry(roofWidth * 0.88, 0.22, 0.035), row % 2 ? timberMid : timberLight, side * width * 0.22, y, wallHeight + 0.31, 'bardeau-bois');
      shingle.rotation.y = slope;
    }
  }

  // Faîtage massif, chevrons et nervures sculptées dans le bois.
  const ridge = add(new THREE.CylinderGeometry(0.06, 0.06, length + 0.38, 18), timberLight, 0, 0, wallHeight + 0.54, 'faitage-bois');
  for (let beamIndex = 0; beamIndex < 7; beamIndex += 1) {
    const y = -length * 0.42 + beamIndex * length * 0.14;
    for (const side of [-1, 1]) {
      const rafter = add(new THREE.BoxGeometry(0.075, 0.11, 0.075), timber, side * width * 0.29, y, wallHeight + 0.35, 'chevron-bois');
      rafter.rotation.y = side * -0.58;
    }
  }
  ridge.rotation.x = Math.PI / 2;
  for (const end of [-1, 1]) {
    const beam = add(new THREE.ConeGeometry(0.095, 0.24, 5), timberGold, 0, end * (length / 2 + 0.14), wallHeight + 0.49, 'ornement-faitage-bois');
    beam.rotation.x = Math.PI / 2;
  }

  // Porte à lames verticales, avec joints creusés, linteau et poignée en bois.
  const frontY = -length / 2 - 0.045;
  add(new THREE.BoxGeometry(0.25, 0.065, 0.37), door, 0, frontY, 0.27, 'porte-bois');
  for (let plank = 0; plank < 5; plank += 1) {
    add(new THREE.BoxGeometry(0.039, 0.018, 0.34), plank % 2 ? timberMid : timberLight, -0.08 + plank * 0.04, frontY - 0.038, 0.27, 'lame-porte');
  }
  for (const side of [-1, 1]) {
    const jamb = add(new THREE.BoxGeometry(0.045, 0.075, 0.43), timber, side * 0.17, frontY - 0.012, 0.3, 'encadrement-bois');
    jamb.rotation.y = side * 0.025;
  }
  add(new THREE.BoxGeometry(0.34, 0.075, 0.07), timberLight, 0, frontY - 0.015, 0.49, 'linteau-bois');
  add(new THREE.SphereGeometry(0.025, 8, 6), timberGold, 0.075, frontY - 0.05, 0.27, 'poignee-bois');

  // Cheminée en rondins creusés, elle aussi entièrement en bois.
  const chimneyX = jarl ? width * 0.28 : -width * 0.27;
  const chimney = add(new THREE.CylinderGeometry(0.075, 0.095, 0.3, 9), timberMid, chimneyX, length * 0.23, wallHeight + 0.55, 'cheminee');
  chimney.rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.11, 0.11, 0.055, 9), timberLight, chimneyX, length * 0.23, wallHeight + 0.71, 'chapeau-cheminee-bois');
  const smoke = [];
  for (let i = 0; i < 3; i += 1) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.065 + i * 0.012, 8, 7),
      new THREE.MeshBasicMaterial({ color: '#dce7ed', transparent: true, opacity: 0.28 - i * 0.045, depthWrite: false }),
    );
    puff.name = 'fumee';
    puff.castShadow = false;
    puff.receiveShadow = false;
    puff.position.set(chimneyX + i * 0.035, length * 0.23 + i * 0.1, wallHeight + 0.86 + i * 0.1);
    puff.userData.baseX = puff.position.x;
    group.add(puff);
    smoke.push(puff);
  }
  // Chaque élément doit reposer sur le plan de la table. Certaines rotations
  // de pièces de charpente font passer leur boîte englobante sous Z=0.
  group.updateMatrixWorld(true);
  for (const part of group.children) {
    if (!part.isMesh) continue;
    const bounds = new THREE.Box3().setFromObject(part);
    if (bounds.min.z < 0) part.position.z -= bounds.min.z;
  }
  group.updateMatrixWorld(true);
  group.userData = { kind: jarl ? 'halle-jarl-3d' : 'maison-longue-viking-3d', extent: length + 0.38, smoke };
  return group;
}
const buildVikingLonghouse = (env) => buildVikingHouse(env);
const buildJarlHall = (env) => buildVikingHouse(env, { jarl: true });


/** Bord de pont pirate : bastingage en chêne, ferrures, cordages et deux canons miniatures. */
function buildPirateRail(env) {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ name: 'chene-pont', color: '#684329', roughness: 0.82, envMap: env, envMapIntensity: 0.22 });
  const woodLight = new THREE.MeshStandardMaterial({ name: 'chene-clair', color: '#a87543', roughness: 0.78, envMap: env, envMapIntensity: 0.2 });
  const iron = new THREE.MeshStandardMaterial({ name: 'fer-forge', color: '#30343a', roughness: 0.38, metalness: 0.82, envMap: env, envMapIntensity: 0.75 });
  const brass = new THREE.MeshStandardMaterial({ name: 'laiton-marin', color: '#b88b42', roughness: 0.3, metalness: 0.88, envMap: env, envMapIntensity: 0.8 });
  const add = (geometry, material, x, y, z, name) => {
    const part = mesh(geometry, material, name);
    part.position.set(x, y, z);
    group.add(part);
    return part;
  };
  // Longeron et lisses superposées, avec montants rapprochés.
  for (const x of [-0.48, 0.48]) {
    add(new THREE.BoxGeometry(0.13, 2.35, 0.16), wood, x, 0, 0.12, 'lisse-basse');
    add(new THREE.BoxGeometry(0.11, 2.35, 0.12), woodLight, x, 0, 0.48, 'lisse-haute');
    for (let i = 0; i < 9; i++) {
      const y = -1.08 + i * 0.27;
      add(new THREE.BoxGeometry(0.09, 0.09, 0.55), wood, x, y, 0.28, 'montant');
      const rivet = add(new THREE.SphereGeometry(0.035, 10, 8), brass, x + Math.sign(x) * 0.055, y, 0.49, 'rivet-laiton');
      rivet.scale.set(0.45, 1, 1);
    }
  }
  // Cordage torsadé posé sur les lisses.
  for (const x of [-0.48, 0.48]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -1.12, 0.58), new THREE.Vector3(x * 1.04, -0.55, 0.61),
      new THREE.Vector3(x * 0.98, 0.05, 0.58), new THREE.Vector3(x * 1.03, 0.62, 0.61),
      new THREE.Vector3(x, 1.12, 0.58),
    ]);
    add(new THREE.TubeGeometry(curve, 64, 0.035, 8, false), woodLight, 0, 0, 0, 'cordage');
  }
  // Deux affûts et canons en bronze noirci, orientés vers l'extérieur.
  for (const y of [-0.68, 0.68]) {
    add(new THREE.BoxGeometry(0.42, 0.52, 0.16), wood, 0, y, 0.12, 'affut-canon');
    const barrel = add(new THREE.CylinderGeometry(0.105, 0.13, 0.72, 16, 1), iron, 0, y, 0.29, 'canon');
    barrel.rotation.z = Math.PI / 2;
    const muzzle = add(new THREE.TorusGeometry(0.105, 0.025, 8, 20), brass, 0, y - 0.36, 0.29, 'bouche-canon');
    muzzle.rotation.y = Math.PI / 2;
    for (const side of [-1, 1]) {
      const wheel = add(new THREE.CylinderGeometry(0.13, 0.13, 0.055, 16), woodLight, side * 0.22, y, 0.17, 'roue-affut');
      wheel.rotation.z = Math.PI / 2;
    }
  }
  // Taquets d'amarrage et anneaux métalliques.
  for (const y of [-0.98, 0, 0.98]) {
    add(new THREE.CylinderGeometry(0.07, 0.09, 0.16, 10), woodLight, 0, y, 0.09, 'taquet');
    const ring = add(new THREE.TorusGeometry(0.1, 0.018, 8, 20), iron, 0, y, 0.19, 'anneau-amarrage');
    ring.rotation.x = Math.PI / 2;
  }
  group.userData = { kind: 'navire-pirate-3d', extent: 2.65 };
  return group;
}


/** Ensemble de ruines romaines de Tipaza : colonnes cannelées, chapiteaux,
 * bases moulurées et blocs antiques éboulés. Le centre de la table reste libre. */
function createTipazaLimestoneTexture(size = 512) {
  const data = new Uint8Array(size * size * 4);
  const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + 41.73) * 43758.5453;
    return n - Math.floor(n);
  };
  const noise = (x, y, scale) => {
    const px = x * scale, py = y * scale;
    const ix = Math.floor(px), iy = Math.floor(py);
    const fx = px - ix, fy = py - iy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
  };
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const u = x / size, v = y / size;
    const cloudy = noise(u, v, 8);
    const mineral = noise(u + cloudy * 0.02, v, 31);
    const grain = noise(u, v, 117);
    const pores = hash(x, y);
    const sediment = Math.sin(v * 72 + Math.sin(u * 17) * 2.5) * 5;
    const fissure = Math.pow(Math.max(0, 1 - Math.abs(Math.sin(u * 91 + Math.sin(v * 23) * 1.8)) * 19), 10) * 23;
    const pits = pores > 0.991 ? -42 : pores > 0.975 ? -17 : 0;
    const tone = Math.max(42, Math.min(248, Math.round(174 + (cloudy - 0.5) * 32
      + (mineral - 0.5) * 38 + (grain - 0.5) * 25 + sediment - fissure + pits)));
    const i = (y * size + x) * 4;
    data[i] = tone; data[i + 1] = tone; data[i + 2] = tone; data[i + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function buildTipazaRomanRuin(env) {
  const group = new THREE.Group();
  const limestone = createTipazaLimestoneTexture(512);
  const stone = new THREE.MeshStandardMaterial({
    name: 'calcaire-tipaza', color: '#c8b28d', map: limestone, bumpMap: limestone,
    bumpScale: 0.052, roughness: 0.96, envMap: env, envMapIntensity: 0.12,
  });
  const stoneLight = new THREE.MeshStandardMaterial({
    name: 'calcaire-clair-tipaza', color: '#e0c99f', map: limestone, bumpMap: limestone,
    bumpScale: 0.043, roughness: 0.94, envMap: env, envMapIntensity: 0.13,
  });
  const stoneShadow = new THREE.MeshStandardMaterial({
    name: 'joints-tipaza', color: '#82745f', map: limestone, bumpMap: limestone,
    bumpScale: 0.025, roughness: 0.99,
  });
  const add = (geometry, material, x, y, z, name) => {
    const part = mesh(geometry, material, name);
    part.position.set(x, y, z);
    group.add(part);
    return part;
  };
  const column = (x, y, height, broken = false) => {
    const plinth = add(new THREE.CylinderGeometry(0.19, 0.22, 0.13, 16), stoneShadow, x, y, 0.065, 'socle-colonne');
    plinth.rotation.x = Math.PI / 2;
    const base = add(new THREE.CylinderGeometry(0.17, 0.19, 0.11, 16), stoneLight, x, y, 0.17, 'base-mouluree');
    base.rotation.x = Math.PI / 2;
    const shaftHeight = broken ? height * 0.62 : height;
    const shaft = add(new THREE.CylinderGeometry(0.125, 0.16, shaftHeight, 18, 1), stone, x, y, 0.22 + shaftHeight / 2, broken ? 'fut-brise' : 'fut-cannele');
    shaft.rotation.x = Math.PI / 2;
    // Cannelures verticales en relief, régulièrement espacées sur le fût.
    for (let flute = 0; flute < 12; flute += 1) {
      const angle = flute * Math.PI / 6;
      const rib = add(new THREE.BoxGeometry(0.018, 0.018, shaftHeight * 0.9), stoneLight,
        x + Math.cos(angle) * 0.139, y + Math.sin(angle) * 0.139, 0.22 + shaftHeight / 2, 'cannelure-colonne');
      rib.rotation.z = angle;
    }
    const top = 0.22 + shaftHeight;
    const capital = add(new THREE.CylinderGeometry(0.2, 0.16, 0.09, 16), stoneLight, x, y, top + 0.045, 'chapiteau-abac');
    capital.rotation.x = Math.PI / 2;
    add(new THREE.BoxGeometry(0.43, 0.43, 0.1), stone, x, y, top + 0.13, 'chapiteau-dalle');
    if (broken) {
      const fracture = add(new THREE.CylinderGeometry(0.13, 0.16, 0.045, 7), stoneShadow, x, y, top + 0.185, 'cassure-fut');
      fracture.rotation.x = Math.PI / 2;
      fracture.rotation.z = 0.12;
    }
  };
  column(-0.62, 0.12, 0.9, false);
  column(0.02, 0.2, 0.68, true);
  column(0.63, -0.02, 0.82, false);
  // Assises de mur antique et blocs descellés, posés au pied des colonnes.
  for (let row = 0; row < 2; row += 1) {
    for (let block = 0; block < 4; block += 1) {
      const x = -0.72 + block * 0.48 + (row % 2) * 0.12;
      const y = -0.42 - row * 0.22;
      const stoneBlock = add(new THREE.BoxGeometry(0.43, 0.2, 0.19), block % 2 ? stone : stoneLight,
        x, y, 0.095, 'bloc-mur-antique');
      stoneBlock.rotation.z = ((block + row) % 3 - 1) * 0.045;
    }
  }
  // Un tambour de colonne tombé, visible en volume sur le côté du décor.
  const fallen = add(new THREE.CylinderGeometry(0.15, 0.17, 0.88, 16), stone, -0.25, 0.72, 0.17, 'tambour-colonne-tombe');
  fallen.rotation.z = Math.PI / 2;
  fallen.rotation.x = 0.16;
  group.userData = { kind: 'tipaza-ruines-romaines-3d', extent: 2.55 };
  return group;
}



/**
 * Galerie impériale japonaise : socle de bois, veranda, poteaux laqués,
 * consoles, chevrons et toiture en tuiles vernissées individuelles.
 * L'axe longitudinal suit +Y pour rester compatible avec tableObjectTransform.
 */
function buildJapanesePalaceGallery(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const woodGrain = grainTexture({ seed: 73, base: '#4b211d', variation: 0.24, size: 128, stripes: 2 });
  woodGrain.repeat.set(2, 1);
  const wood = kit.standard('bois-laque-rouge', { map: woodGrain, roughness: 0.42, metalness: 0.08 });
  const darkWood = kit.standard('bois-structure-sombre', { color: '#281b19', roughness: 0.62, metalness: 0.02 });
  const jade = kit.standard('tuile-ema illee-jade', { color: '#267d78', roughness: 0.28, metalness: 0.18 });
  const jadeDark = kit.standard('tuile-ombre-jade', { color: '#174d4c', roughness: 0.34, metalness: 0.12 });
  const gold = kit.metal('ornement-or', '#c39a4c', 0.3, 0.82);
  const stone = kit.standard('socle-granit', { color: '#77736a', roughness: 0.92, metalness: 0 });
  const add = (geometry, material, name, x = 0, y = 0, z = 0) => {
    const part = mesh(geometry, material, name);
    part.position.set(x, y, z);
    group.add(part);
    return part;
  };
  const length = 3.5, width = 0.9;
  add(new THREE.BoxGeometry(width + 0.18, length + 0.16, 0.16), stone, 'soubassement-granit', 0, 0, 0.08);
  add(new THREE.BoxGeometry(width, length, 0.12), darkWood, 'plancher-veranda', 0, 0, 0.21);
  add(new THREE.BoxGeometry(width + 0.08, 0.075, 0.11), wood, 'marche-paliere', 0, -length / 2 - 0.025, 0.27);
  // Planches du plancher, joints fins et veinage longitudinal.
  for (let i = 0; i < 9; i += 1) {
    const x = -width * 0.44 + i * width * 0.11;
    const board = add(new THREE.BoxGeometry(0.082, length - 0.08, 0.012), wood, 'lame-plancher', x, 0, 0.278);
    board.castShadow = false;
  }
  // Poteaux et bases sculptées, avec consoles sous la sablière.
  for (const side of [-1, 1]) for (let i = 0; i < 7; i += 1) {
    const y = -length * 0.43 + i * length * 0.143;
    add(new THREE.BoxGeometry(0.19, 0.19, 0.16), stone, 'de-base-pierre', side * 0.35, y, 0.36);
    add(new THREE.BoxGeometry(0.115, 0.115, 1.02), wood, 'poteau-laque', side * 0.35, y, 0.94);
    add(new THREE.BoxGeometry(0.22, 0.2, 0.085), gold, 'bague-poteau', side * 0.35, y, 0.66);
    add(new THREE.BoxGeometry(0.22, 0.22, 0.11), darkWood, 'console-poutre', side * 0.35, y, 1.49);
    const bracket = add(new THREE.BoxGeometry(0.36, 0.075, 0.075), wood, 'console-en-corbeau', side * 0.35, y, 1.57);
    bracket.rotation.y = side * -0.22;
  }
  add(new THREE.BoxGeometry(0.16, length + 0.2, 0.16), darkWood, 'sabliere', 0, 0, 1.53);
  // Toit à quatre pans simplifié, mais volumétrique, avec deux débords.
  const roof = add(new THREE.BoxGeometry(1.42, length + 0.42, 0.16), jadeDark, 'volige-toiture', 0, 0, 1.73);
  roof.rotation.y = 0.035;
  for (let row = 0; row < 5; row += 1) {
    const x = -0.62 + row * 0.31;
    const rise = 1.78 + Math.sin((row / 4) * Math.PI) * 0.16;
    for (let tile = 0; tile < 18; tile += 1) {
      const y = -length / 2 - 0.13 + tile * (length + 0.26) / 17;
      const t = add(new THREE.BoxGeometry(0.29, 0.205, 0.055), (row + tile) % 4 ? jade : jadeDark, 'tuile-ceramique-individuelle', x, y, rise);
      t.rotation.y = (row - 2) * 0.045;
      t.rotation.x = Math.sin(tile * 0.42) * 0.018;
    }
  }
  // Charpente apparente sous les débords : chevrons rapprochés, sablières
  // latérales et embouts métalliques. Les ombres découpent chaque travée.
  for (let i = 0; i < 19; i += 1) {
    const y = -length * 0.48 + i * (length * 0.96 / 18);
    const rafter = add(new THREE.CylinderGeometry(0.026, 0.034, 1.48, 8), darkWood,
      'chevron-charpente-toiture', 0, y, 1.655);
    rafter.rotation.z = Math.PI / 2;
    for (const side of [-1, 1]) {
      add(new THREE.SphereGeometry(0.043, 10, 8), gold, 'embout-chevron-laiton',
        side * 0.735, y, 1.655);
    }
  }
  for (const side of [-1, 1]) {
    add(new THREE.BoxGeometry(0.075, length + 0.38, 0.11), wood,
      'sabliere-debord-toiture', side * 0.72, 0, 1.66);
    // Petites consoles sculptées sous la sablière, en correspondance des poteaux.
    for (let i = 0; i < 7; i += 1) {
      const y = -length * 0.43 + i * length * 0.143;
      const corbel = add(new THREE.BoxGeometry(0.18, 0.12, 0.19), darkWood,
        'console-sculptee-sous-toit', side * 0.63, y, 1.53);
      corbel.rotation.y = side * 0.18;
      add(new THREE.BoxGeometry(0.12, 0.045, 0.045), gold,
        'filet-decoratif-console', side * 0.63, y, 1.64);
    }
  }
  // Faîtage et embouts décoratifs dorés. Les bagues rythment la ligne du toit.
  add(new THREE.CylinderGeometry(0.075, 0.075, length + 0.5, 12), jade, 'faitage-emaille', 0, 0, 1.98).rotation.x = Math.PI / 2;
  for (let i = 0; i < 17; i += 1) {
    const y = -length * 0.47 + i * (length * 0.94 / 16);
    const ring = add(new THREE.TorusGeometry(0.078, 0.012, 7, 18), gold,
      'bague-de-faîtage', 0, y, 1.98);
    ring.rotation.x = Math.PI / 2;
  }
  for (const y of [-length / 2 - 0.22, length / 2 + 0.22]) {
    add(new THREE.SphereGeometry(0.105, 16, 12), gold, 'ornement-faite', 0, y, 1.98);
    for (const side of [-1, 1]) add(new THREE.SphereGeometry(0.055, 12, 10), gold, 'clou-ornemental', side * 0.69, y, 1.84);
  }
  // Panneaux coulissants en bois sombre avec treillis en relief.
  for (const side of [-1, 1]) {
    add(new THREE.BoxGeometry(0.035, length * 0.72, 0.66), darkWood, 'panneau-coulissant', side * 0.23, 0, 0.72);
    for (let i = 0; i < 13; i += 1) {
      const y = -length * 0.34 + i * length * 0.056;
      add(new THREE.BoxGeometry(0.018, 0.018, 0.6), gold, 'treillis-shoji-horizontal', side * 0.205, y, 0.72);
    }
  }
  group.userData = { kind: 'japanese-palace-gallery-3d', extent: length + 0.5 };
  return group;
}

/** Lanterne tōrō en pierre, avec chambre lumineuse, toit pagode et gravures. */
function buildJapaneseStoneLantern(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const granite = kit.standard('granit-gris', { color: '#8d887e', roughness: 0.94, metalness: 0 });
  const graniteDark = kit.standard('granit-patine', { color: '#5e5a54', roughness: 0.98, metalness: 0 });
  const glow = new THREE.MeshStandardMaterial({ color: '#ffcf86', emissive: '#ff9f3e', emissiveIntensity: 1.8, roughness: 0.3 });
  const add = (geometry, material, name, x, y, z) => {
    const part = mesh(geometry, material, name);
    part.position.set(x, y, z);
    group.add(part);
    return part;
  };
  add(new THREE.BoxGeometry(0.48, 0.48, 0.13), graniteDark, 'base-carree', 0, 0, 0.065);
  add(new THREE.BoxGeometry(0.36, 0.36, 0.11), granite, 'socle-moulure', 0, 0, 0.17);
  const shaft = add(new THREE.CylinderGeometry(0.105, 0.13, 0.62, 12), granite, 'fut-octogonal', 0, 0, 0.52);
  shaft.rotation.x = Math.PI / 2;
  add(new THREE.BoxGeometry(0.42, 0.42, 0.12), graniteDark, 'plateau-chambre', 0, 0, 0.88);
  add(new THREE.BoxGeometry(0.36, 0.36, 0.31), granite, 'chambre-lanterne', 0, 0, 1.08);
  add(new THREE.BoxGeometry(0.25, 0.25, 0.19), glow, 'panneau-lumineux', 0, 0, 1.09);
  for (let i = 0; i < 4; i += 1) {
    const angle = i * Math.PI / 2;
    const rib = add(new THREE.BoxGeometry(0.035, 0.035, 0.33), graniteDark, 'montant-chambre',
      Math.cos(angle) * 0.18, Math.sin(angle) * 0.18, 1.08);
    rib.rotation.z = angle;
  }
  add(new THREE.BoxGeometry(0.54, 0.54, 0.09), graniteDark, 'corniche', 0, 0, 1.28);
  const roof = add(new THREE.ConeGeometry(0.42, 0.28, 4), granite, 'toit-pagode', 0, 0, 1.46);
  roof.rotation.x = Math.PI / 2;
  roof.rotation.z = Math.PI / 4;
  add(new THREE.SphereGeometry(0.075, 12, 10), graniteDark, 'joyau-sommet', 0, 0, 1.64);
  for (const side of [-1, 1]) {
    const cut = add(new THREE.BoxGeometry(0.012, 0.19, 0.035), graniteDark, 'gravure-pierre', side * 0.19, 0, 0.53);
    cut.rotation.z = side * 0.12;
  }
  const lamp = new THREE.PointLight('#ffb66c', 0.55, 1.9, 1.8);
  lamp.position.set(0, 0, 1.12);
  group.add(lamp);
  group.userData = { kind: 'japanese-stone-lantern-3d', extent: 0.34, lamp };
  return group;
}

/** Pin japonais taillé en volumes, tronc noueux et étages de feuillage. */
function buildJapanesePine(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const bark = kit.standard('ecorce-pin', { map: grainTexture({ seed: 91, base: '#514137', variation: 0.34, size: 64, stripes: 3 }), roughness: 0.98 });
  const needles = ['#24483c', '#315b49', '#3b6952'].map((color) => kit.standard('aiguilles-pin', { color, roughness: 0.94 }));
  const trunk = mesh(new THREE.CylinderGeometry(0.045, 0.085, 1.1, 9), bark, 'tronc-noueux');
  trunk.position.z = 0.55;
  trunk.rotation.y = -0.12;
  trunk.rotation.x = Math.PI / 2;
  group.add(trunk);
  for (let level = 0; level < 5; level += 1) {
    const z = 0.45 + level * 0.16;
    const radius = 0.42 - level * 0.055;
    const pad = mesh(new THREE.IcosahedronGeometry(1, 2), needles[level % needles.length], 'nuage-aiguilles');
    pad.scale.set(radius, radius * 0.68, 0.13);
    pad.position.set(level % 2 ? 0.04 : -0.04, 0, z);
    pad.rotation.z = level * 0.7;
    group.add(pad);
    for (let branch = 0; branch < 3; branch += 1) {
      const angle = (branch / 3) * Math.PI * 2 + level * 0.42;
      const twig = mesh(new THREE.CylinderGeometry(0.012, 0.027, radius * 1.05, 6), bark, 'branche');
      twig.position.set(Math.cos(angle) * radius * 0.35, Math.sin(angle) * radius * 0.35, z - 0.04);
      twig.rotation.z = angle + Math.PI / 2;
      group.add(twig);
    }
  }
  group.userData = { kind: 'japanese-pine-3d', extent: 1.1 };
  return group;
}

/** Colonne égyptienne en calcaire, chapiteau lotus, bagues de bronze et gravures. */
function buildEgyptianLotusColumn(env) {
  const kit = materials(env);
  const group = new THREE.Group();
  const limestone = kit.standard('calcaire-lotus', { color: '#d6bd91', roughness: 0.9, metalness: 0.01 });
  const limestoneLight = kit.standard('calcaire-clair-lotus', { color: '#ead7ad', roughness: 0.86, metalness: 0.01 });
  const carved = kit.standard('gravure-lotus', { color: '#9b8058', roughness: 0.96, metalness: 0 });
  const bronze = kit.metal('bronze-lotus', '#b7863e', 0.38, 0.72);
  const add = (geometry, material, name, x, y, z) => {
    const part = mesh(geometry, material, name);
    part.position.set(x, y, z);
    group.add(part);
    return part;
  };

  add(new THREE.CylinderGeometry(0.34, 0.38, 0.13, 20), limestone, 'base-colonne-lotus', 0, 0, 0.065);
  add(new THREE.CylinderGeometry(0.29, 0.29, 0.09, 20), bronze, 'bague-base-bronze', 0, 0, 0.16);
  const shaft = add(new THREE.CylinderGeometry(0.205, 0.245, 1.38, 20), limestone, 'fut-colonne-lotus', 0, 0, 0.88);
  shaft.rotation.x = Math.PI / 2;
  for (let flute = 0; flute < 12; flute += 1) {
    const angle = flute * Math.PI / 6;
    const rib = add(new THREE.BoxGeometry(0.022, 0.022, 1.22), limestoneLight, 'cannelure-colonne', Math.cos(angle) * 0.205, Math.sin(angle) * 0.205, 0.88);
    rib.rotation.z = angle;
  }
  for (const z of [0.22, 1.52]) {
    add(new THREE.CylinderGeometry(0.255, 0.255, 0.055, 20), bronze, 'bague-bronze-colonne', 0, 0, z);
  }
  add(new THREE.CylinderGeometry(0.27, 0.23, 0.16, 20), limestoneLight, 'echine-chapiteau', 0, 0, 1.62);
  add(new THREE.CylinderGeometry(0.36, 0.29, 0.16, 20), limestone, 'abaque-chapiteau', 0, 0, 1.78);
  // Pétales de lotus ouverts autour du chapiteau.
  for (let petal = 0; petal < 10; petal += 1) {
    const angle = petal * Math.PI * 2 / 10;
    const bloom = add(new THREE.SphereGeometry(0.16, 12, 10), limestoneLight, 'petale-lotus', Math.cos(angle) * 0.22, Math.sin(angle) * 0.22, 1.91);
    bloom.scale.set(0.72, 0.72, 1.65);
    bloom.rotation.z = angle;
  }
  add(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 20), bronze, 'coeur-lotus-bronze', 0, 0, 2.02);
  // Panneaux verticaux gravés, motifs répétés façon signes hiéroglyphiques.
  for (let panel = 0; panel < 8; panel += 1) {
    const angle = panel * Math.PI / 4;
    const x = Math.cos(angle) * 0.247;
    const y = Math.sin(angle) * 0.247;
    const glyph = add(new THREE.BoxGeometry(0.045, 0.018, 0.48), carved, 'panneau-hieroglyphe', x, y, 0.88);
    glyph.rotation.z = angle;
    for (let mark = 0; mark < 3; mark += 1) {
      const sign = add(new THREE.BoxGeometry(0.026, 0.025, 0.025), bronze, 'signe-grave-colonne', x, y - 0.012, 0.72 + mark * 0.15);
      sign.rotation.z = angle + mark * 0.22;
    }
  }
  group.userData = { kind: 'egyptian-lotus-column-3d', extent: 0.82 };
  return group;
}

/** Sphinx égyptien sculpté en calcaire, avec némès, plinthe et détails dorés. */
function buildPharaohSphinx(env) {
  // Sphinx peint en 2D : toute la lumière, les ombres et le modelé sont
  // intégrés dans une illustration raster. Aucun volume géométrique.
  const size = 384;
  const pixels = new Uint8Array(size * size * 4);
  const put = (x, y, color, alpha = 1) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (Math.floor(y) * size + Math.floor(x)) * 4;
    const a = Math.max(0, Math.min(1, alpha));
    pixels[i] = color[0] * a + pixels[i] * (1-a);
    pixels[i+1] = color[1] * a + pixels[i+1] * (1-a);
    pixels[i+2] = color[2] * a + pixels[i+2] * (1-a);
    pixels[i+3] = 255;
  };
  const polygon = (points, color, shade = 0) => {
    const minX=Math.max(0,Math.floor(Math.min(...points.map(p=>p[0]))));
    const maxX=Math.min(size-1,Math.ceil(Math.max(...points.map(p=>p[0]))));
    const minY=Math.max(0,Math.floor(Math.min(...points.map(p=>p[1]))));
    const maxY=Math.min(size-1,Math.ceil(Math.max(...points.map(p=>p[1]))));
    for(let y=minY;y<=maxY;y++) for(let x=minX;x<=maxX;x++){
      let inside=false;
      for(let i=0,j=points.length-1;i<points.length;j=i++){
        const a=points[i],b=points[j];
        if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])) inside=!inside;
      }
      if(inside){
        const light=Math.max(-0.5,Math.min(0.35,((size-x)/size*0.48+(size-y)/size*0.32)-0.35+shade));
        put(x,y,color.map(c=>Math.max(0,Math.min(255,c*(1+light)))));
      }
    }
  };
  const ellipse=(cx,cy,rx,ry,color,shade=0)=>{
    for(let y=Math.max(0,Math.floor(cy-ry));y<=Math.min(size-1,Math.ceil(cy+ry));y++)
      for(let x=Math.max(0,Math.floor(cx-rx));x<=Math.min(size-1,Math.ceil(cx+rx));x++){
        const d=((x-cx)/rx)**2+((y-cy)/ry)**2;
        if(d<=1){
          const edge=Math.sqrt(1-d);
          const light=Math.max(-0.65,Math.min(0.45,edge*0.42+(size-x)/size*0.34+(size-y)/size*0.22-0.55+shade));
          put(x,y,color.map(c=>Math.max(0,Math.min(255,c*(1+light)))));
        }
      }
  };
  // Ombre portée diffuse sous la statue.
  for(let y=74;y<330;y++) for(let x=48;x<345;x++){
    const d=((x-194)/132)**2+((y-211)/92)**2;
    if(d<1) put(x,y,[35,22,12],0.24*(1-d));
  }
  // Socle de pierre, avec arête éclairée et face latérale sombre.
  polygon([[62,266],[290,266],[323,286],[95,286]],[177,137,78]);
  polygon([[95,286],[323,286],[323,309],[95,309]],[87,57,35]);
  polygon([[62,266],[95,286],[95,309],[62,288]],[119,82,49]);
  polygon([[67,269],[289,269],[313,283],[95,283]],[226,194,139],0.08);
  // Corps du lion, épaules, croupe et ventre.
  ellipse(190,218,108,39,[177,139,91],0.02);
  ellipse(118,217,44,34,[203,164,111],0.08);
  ellipse(250,218,42,34,[139,101,62],-0.08);
  // Pattes avant et arrière, longues et posées vers l'avant.
  polygon([[92,218],[126,220],[137,266],[119,272],[104,252]],[202,161,105],0.04);
  polygon([[153,226],[181,226],[190,268],[169,271],[157,252]],[216,177,118],0.08);
  polygon([[220,224],[245,221],[266,265],[246,272],[228,251]],[151,110,68],-0.05);
  polygon([[258,214],[283,218],[294,260],[276,268],[264,244]],[177,130,78],-0.08);
  // Griffes et ombres sous les pattes.
  for(const x of [111,174,251,281]){
    polygon([[x-7,260],[x+8,260],[x+12,271],[x-5,270]],[92,62,38],-0.1);
    polygon([[x-4,261],[x+1,261],[x+3,269],[x-3,268]],[238,203,145],0.12);
  }
  // Queue recourbée sur la croupe.
  polygon([[265,211],[287,196],[296,174],[289,164],[301,159],[311,172],[303,199],[281,222]],[151,111,69]);
  // Cou et tête humaine, clairement séparés de la crinière.
  polygon([[130,207],[150,178],[176,170],[198,188],[202,218],[177,235],[145,229]],[194,151,99],0.03);
  ellipse(173,126,38,48,[218,179,124],0.08);
  polygon([[141,119],[150,84],[177,73],[203,91],[211,124],[194,107],[183,94],[164,99],[151,126]],[65,49,35],-0.12);
  // Profil du nez, lèvres, oeil et sourcil.
  polygon([[205,126],[220,139],[207,146],[198,141]],[173,119,76],-0.12);
  polygon([[196,151],[211,155],[201,160],[190,157]],[91,56,37],-0.16);
  ellipse(190,124,5,4,[45,31,23],-0.1);
  polygon([[181,115],[197,111],[203,116],[188,120]],[91,62,39],-0.08);
  // Némès rayé bleu et or, retombant de chaque côté du visage.
  polygon([[137,91],[148,66],[176,55],[205,68],[218,97],[206,119],[194,97],[174,82],[153,102]],[24,55,77],0.02);
  polygon([[139,96],[154,109],[151,190],[130,205],[119,181],[130,139]],[25,66,96],0.03);
  polygon([[205,99],[220,111],[229,178],[213,202],[198,183],[205,139]],[18,45,68],-0.12);
  for(const x of [135,145,155,207,216]){
    polygon([[x,91],[x+4,96],[x+8,183],[x+3,190]],[205,158,73],0.08);
  }
  // Uraeus, barbe royale et large collier pectoral.
  polygon([[172,72],[179,57],[184,43],[190,57],[186,75]],[209,164,72],0.15);
  polygon([[185,160],[199,163],[197,204],[190,216],[184,203]],[194,145,65],0.12);
  polygon([[143,178],[164,190],[191,185],[211,174],[218,190],[194,208],[158,205],[137,192]],[181,130,53],0.1);
  for(let i=0;i<7;i++) polygon([[148+i*9,188],[153+i*9,190],[157+i*9,199],[152+i*9,198]],[239,203,119],0.12);
  // Reflets durs sur les arêtes éclairées, ombres de contact et gravures.
  polygon([[72,268],[287,268],[296,274],[94,274]],[255,225,170],0.2);
  for(let i=0;i<9;i++) polygon([[111+i*20,293],[115+i*20,293],[117+i*20,302],[113+i*20,302]],[196,151,88],0.08);
  const texture = new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ map:texture, transparent:true, side:THREE.DoubleSide, depthWrite:false });
  const illustration = new THREE.Mesh(new THREE.PlaneGeometry(1,1),material);
  illustration.name='sphinx-peint-2d';
  illustration.position.z=0.012;
  group.add(illustration);
  group.userData={kind:'pharaoh-sphinx-painted',extent:1};
  return group;
}

const BUILDERS = Object.freeze({
  bol: buildBowl,
  galets: buildPebbles,
  corde: buildRope,
  gourde: buildWaterskin,
  lanterne: buildLantern,
  tapis: buildCarpet,
  compas: buildCompass,
  'lanterne-fer': (env) => buildLantern(env, { kind: 'lanterne-fer', color: '#34363b', roughness: 0.55, metalness: 0.8 }),
  'corde-brune': (env) => buildRope(env, { kind: 'corde-brune', base: '#8a6a3e', tube: 0.07, turns: 3.4, tail: false, inner: 0.07 }),
  cor: buildHorn,
  hache: buildAxe,
  baton: buildRuneStaff,
  astrolabe: buildAstrolabe,
  'corde-chanvre': (env) => buildRope(env, { kind: 'corde-chanvre', base: '#a8946a', tube: 0.06, turns: 2.6, tail: false, inner: 0.2 }),
  'rose-rouge': (env) => buildGlassRose(env, { kind: 'rose-rouge', color: '#6e0f2a', seed: 11 }),
  'rose-verte': (env) => buildGlassRose(env, { kind: 'rose-verte', color: '#0f5a34', seed: 23 }),
  'rose-rose': (env) => buildGlassRose(env, { kind: 'rose-rose', color: '#b4607c', seed: 37 }),
  'rose-mauve': (env) => buildGlassRose(env, { kind: 'rose-mauve', color: '#6a3060', seed: 41 }),
  sapin: buildPine,
  rocher: buildRock,
  escargot: buildSnail,
  manta: buildManta,
  'anneau-coquillages': buildShellRing,
  'chaine-montagne': buildMountainRange,
  'foret-sapins-3d': build3dPineForest,
  'dunes-relief': (env) => buildBiomeRelief(env, 'dunes-relief'),
  'palmiers-relief': (env) => buildBiomeRelief(env, 'palmiers-relief'),
  'ruines-relief': (env) => buildBiomeRelief(env, 'ruines-relief'),
  'colonnes-relief': (env) => buildBiomeRelief(env, 'colonnes-relief'),
  'remparts-relief': (env) => buildBiomeRelief(env, 'remparts-relief'),
  'coraux-relief': (env) => buildBiomeRelief(env, 'coraux-relief'),
  'cristaux-relief': (env) => buildBiomeRelief(env, 'cristaux-relief'),
  'rochers-relief': (env) => buildBiomeRelief(env, 'rochers-relief'),
  'maison-longue-viking-3d': buildVikingLonghouse,
  'halle-jarl-3d': buildJarlHall,
  'navire-pirate-3d': buildPirateRail,
  'tipaza-ruines-romaines-3d': buildTipazaRomanRuin,
  'japanese-palace-gallery-3d': buildJapanesePalaceGallery,
  'japanese-stone-lantern-3d': buildJapaneseStoneLantern,
  'japanese-pine-3d': buildJapanesePine,
  'pharaoh-sphinx-painted': buildPharaohSphinx,
  'egyptian-lotus-column-3d': buildEgyptianLotusColumn,
  piece: buildCoin,
});

export const RPG_TABLE_OBJECT_KINDS = Object.freeze(Object.keys(BUILDERS));

/** Construit un objet, ou `null` pour un genre inconnu. `env` : carte d'environnement facultative. */
export function createTableObject(kind, env = null) {
  const build = BUILDERS[kind];
  return build ? build(env) : null;
}

/** L'animation d'un objet à l'instant `t` (secondes) : la lanterne vacille, la manta bat des ailes. */
export function updateTableObject(group, t, phase = 0) {
  const { flame, lamp, wings, smoke } = group.userData;
  // La manta : un battement lent des ailes, relevées au repos.
  if (wings) {
    const flap = 0.1 + Math.sin(t * 1.15 + phase) * 0.13;
    wings[0].rotation.y = -flap;
    wings[1].rotation.y = flap;
    return;
  }
  if (smoke?.length) {
    smoke.forEach((puff, index) => {
      const cycle = (t * 0.22 + index / smoke.length + phase) % 1;
      puff.position.x = puff.userData.baseX + Math.sin(t * 0.7 + index) * 0.055;
      puff.position.z = 0.82 + index * 0.1 + cycle * 0.22;
      puff.scale.setScalar(0.8 + cycle * 0.75);
      puff.material.opacity = 0.3 * (1 - cycle);
    });
  }
  if (!flame || !lamp) return;
  const flicker = Math.sin(t * 8.3 + phase) * 0.5 + Math.sin(t * 13.9 + phase * 2) * 0.3 + Math.sin(t * 3.1 + phase * 3) * 0.2;
  lamp.intensity = 0.9 * (1 + flicker * 0.18);
  flame.scale.set(0.5 + flicker * 0.03, 1.05 + flicker * 0.1, 0.5 + flicker * 0.03);
}

/** Libère géométries, matériaux et textures d'un objet (la lumière n'a rien à libérer). */
export function disposeTableObject(group) {
  const textures = new Set();
  group.traverse((part) => {
    part.geometry?.dispose();
    for (const material of [].concat(part.material ?? [])) {
      for (const value of Object.values(material)) if (value?.isTexture && value !== material.envMap) textures.add(value);
      material.dispose();
    }
  });
  textures.forEach((texture) => texture.dispose());
}
