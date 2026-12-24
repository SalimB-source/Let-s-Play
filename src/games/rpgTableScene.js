/**
 * Le Sablier — le décor 3D de la table (Three.js, chargé à la demande).
 *
 * Le canvas se glisse **sous** les cartes (voir `RpgTableScene3D.jsx`) et ne
 * capte aucun geste. Il met en scène la même peinture que le fond CSS :
 *
 * - un plan portant la peinture sur les plateaux classiques ; les Abysses
 *   utilisent à la place un terrain minéral autonome, sculpté en géométrie 3D ;
 * - la lumière du plateau (bougies, aurore, braises, soleil rasant) qui
 *   bouge sur ce relief ;
 * - des **ombres de nuages** ou des **caustiques** qui glissent à la surface ;
 * - des particules à plusieurs hauteurs (poussière, sable, neige, bulles,
 *   braises) : c'est d'elles et du bord relevé que naît la parallaxe quand la
 *   caméra respire, sans suivre les mouvements de la souris.
 *
 * Budget : 900 000 pixels au plus (520 000 au doigt), 36 images/s (30 au
 * doigt), un seul draw call pour la table, un pour les particules, un pour
 * l'ombre. La boucle s'arrête en onglet caché, pendant un glisser de carte
 * (`setPaused`) et sous `prefers-reduced-motion` (une image fixe, toujours en
 * 3D). Si la machine ne suit pas, le décor se dégrade deux fois (moins de
 * pixels, moins de particules) puis rend la main à la peinture CSS.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { particleAt, particleLayout, tableSceneBudget, tableSceneTheme } from './rpgTableSceneThemes.js';
import { RPG_DECORS_ANIMES } from './rpgDecorsAnimes.js';
import { installerAbysseVivant } from './rpgAbysseVivant.js';
import { installerPlaineVivante } from './rpgPlaineVivante.js';
import { installerAstrolabeVivant } from './rpgAstrolabeVivant.js';
import { installerAuroreVivante } from './rpgAuroreVivante.js';
import { installerVerreVivant } from './rpgVerreVivant.js';
import { installerSoukVivant } from './rpgSoukVivant.js';
import { installerCosmosVivant } from './rpgCosmosVivant.js';
import { installerMerPeinte } from './rpgMerPeinte.js';
import { createTableObject, disposeTableObject, updateTableObject } from './rpgTableObjects.js';

const CAMERA_Z = 10;
const FOV = 28;
const OVERSCAN = 1.035;
/** Hauteur du rebord de la table relevé (unités de scène). */
const RIM_HEIGHT = 0.09;

const visibleHeight = () => 2 * CAMERA_Z * Math.tan((FOV * Math.PI) / 360);

/** La caméra respire seule : sa position ne dépend jamais du pointeur. */
export function tableCameraPosition(t, calm = false) {
  const breathe = calm ? 0 : 1;
  return { x: Math.sin(t * 0.07) * 0.2 * breathe, y: Math.cos(t * 0.053) * 0.12 * breathe, z: CAMERA_Z };
}
const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** La hauteur de la table en (x, y) : plate au centre, relevée au bord. */
export function rimHeight(x, y, width, height) {
  const edge = Math.max(Math.abs(x) / (width / 2), Math.abs(y) / (height / 2));
  return RIM_HEIGHT * smoothstep(0.86, 1, edge) ** 2;
}

/** Le bord de la table se relève vers la caméra : la peinture reste à plat au centre. */
export function buildTableGeometry(width, height) {
  const geometry = new THREE.PlaneGeometry(width, height, 56, 36);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i += 1) positions.setZ(i, rimHeight(positions.getX(i), positions.getY(i), width, height));
  geometry.computeVertexNormals();
  return geometry;
}

const TABLE_BASE_DEPTH = 0.48;
const TABLE_BASE_BEVEL = 0.025;
// Laisse un léger jeu sous la peinture, sans masquer sa face supérieure.
const TABLE_BASE_Z = -(TABLE_BASE_DEPTH + TABLE_BASE_BEVEL + 0.025);
const TIPAZA_PAVING_COLUMNS = 20;
const TIPAZA_PAVING_ROWS = 16;
const TIPAZA_PAVING_SUBDIVISIONS = 8;
const TIPAZA_OCEAN_SEGMENTS = 96;

function pavingHash(x, y) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return value - Math.floor(value);
}

/**
 * Pavage romain de Tipaza : chaque dalle est un véritable volume indépendant.
 * Les faces supérieures conservent les UV de la peinture globale du plateau.
 * Les joints restent ouverts et les hauteurs varient légèrement pour accrocher
 * la lumière sans gêner les cartes posées au centre.
 */
export function buildTipazaPavingGeometry(width, height) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  const columns = TIPAZA_PAVING_COLUMNS;
  const rows = TIPAZA_PAVING_ROWS;
  const gapX = width * 0.0058;
  const gapY = height * 0.0068;
  const tileDepth = 0.058;
  let vertexOffset = 0;

  for (let row = 0; row < rows; row += 1) {
    const stagger = row % 2 ? 0.5 : 0;
    for (let column = -1; column < columns; column += 1) {
      const centerU = (column + 0.5 + stagger) / columns;
      const centerV = (row + 0.5) / rows;
      // Aire de jeu plus haute, avec des épaules arrondies plutôt qu'un
      // rectangle : les coins restent en retrait pour dégager les ruines.
      const verticalInset = Math.min(centerV - 0.06, 0.94 - centerV);
      if (centerV < 0.06 || centerV > 0.94) continue;
      // Le champ de jeu reste compact, avec des épaules arrondies.
      // Les marges dégagent davantage la mer et les ruines périphériques.
      const cornerT = smoothstep(0.02, 0.22, verticalInset);
      const horizontalInset = 0.30 - cornerT * 0.20;
      if (centerU < horizontalInset || centerU > 1 - horizontalInset) continue;
      const seed = pavingHash(column + 17, row + 31);
      const widthScale = 0.91 + pavingHash(column + 53, row + 7) * 0.055;
      const heightScale = 0.9 + pavingHash(column + 3, row + 67) * 0.07;
      const tileWidth = (width / columns) * widthScale - gapX;
      const tileHeight = (height / rows) * heightScale - gapY;
      const centerX = (centerU - 0.5) * width;
      const centerY = (centerV - 0.5) * height;
      const topZ = rimHeight(centerX, centerY, width, height) + 0.012 + seed * 0.006;
      const geometry = new THREE.BoxGeometry(tileWidth, tileHeight, tileDepth, TIPAZA_PAVING_SUBDIVISIONS, TIPAZA_PAVING_SUBDIVISIONS, 1);
      const p = geometry.attributes.position;
      const n = geometry.attributes.normal;
      const uv = geometry.attributes.uv;
      for (let i = 0; i < p.count; i += 1) {
        const localX = p.getX(i);
        const localY = p.getY(i);
        const localZ = p.getZ(i);
        const worldX = centerX + localX;
        const worldY = centerY + localY;
        p.setZ(i, localZ + tileDepth / 2 + topZ);
        uv.setXY(i, worldX / width + 0.5, worldY / height + 0.5);
        positions.push(worldX, worldY, p.getZ(i));
        normals.push(n.getX(i), n.getY(i), n.getZ(i));
        uvs.push(uv.getX(i), uv.getY(i));
      }
      for (let i = 0; i < geometry.index.count; i += 1) indices.push(geometry.index.getX(i) + vertexOffset);
      vertexOffset += p.count;
      geometry.dispose();
    }
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  merged.setIndex(indices);
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Relief procédural raccordé au pavage. Il remplace la carte de hauteur tirée
 * de la peinture, qui amplifiait ses plis et sa ligne de raccord au centre.
 */
function createTipazaPavingBumpTexture() {
  const size = 768;
  const data = new Uint8Array(size * size * 4);
  const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + 19.19) * 43758.5453;
    return n - Math.floor(n);
  };
  const noise = (x, y, scale) => {
    const px = x * scale, py = y * scale;
    const ix = Math.floor(px), iy = Math.floor(py);
    const fx = px - ix, fy = py - iy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a, b, sx), THREE.MathUtils.lerp(c, d, sx), sy);
  };
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const u = (x + 0.5) / size, v = (y + 0.5) / size;
    const row = Math.min(TIPAZA_PAVING_ROWS - 1, Math.floor(v * TIPAZA_PAVING_ROWS));
    const stagger = row % 2 ? 0.5 : 0;
    const tileX = u * TIPAZA_PAVING_COLUMNS + stagger;
    const tileY = v * TIPAZA_PAVING_ROWS;
    const cellX = Math.floor(tileX), cellY = Math.floor(tileY);
    const localX = tileX - cellX, localY = tileY - cellY;
    const edge = Math.min(localX, 1 - localX, localY, 1 - localY);
    const joint = 1 - smoothstep(0.014, 0.075, edge);
    const broad = noise(u, v, 22);
    const mid = noise(u + broad * 0.013, v - broad * 0.009, 94);
    const fine = noise(u, v, 310);
    const pores = hash(x, y);
    const vein = Math.pow(Math.max(0, 1 - Math.abs(Math.sin(u * 173 + Math.sin(v * 49) * 2.2)) * 13), 8);
    const pits = pores > 0.986 ? -22 : 0;
    const stone = 145 + (pavingHash(cellX + 7, cellY + 19) - 0.5) * 22
      + (broad - 0.5) * 28 + (mid - 0.5) * 30 + (fine - 0.5) * 18
      + vein * 12 + pits - joint * 105;
    const tone = Math.max(12, Math.min(245, Math.round(stone)));
    const i = (y * size + x) * 4;
    data[i] = tone; data[i + 1] = tone; data[i + 2] = tone; data[i + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Micro-relief de la Cour de l’Empereur : grain de pierre, stries de gravier
 * ratissé et petites irrégularités organiques. La peinture conserve ses couleurs.
 */
function createJapaneseCourtBumpTexture(size = 1024) {
  const data = new Uint8Array(size * size * 4);
  const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + 53.17) * 43758.5453;
    return n - Math.floor(n);
  };
  const noise = (x, y, scale) => {
    const px = x * scale, py = y * scale;
    const ix = Math.floor(px), iy = Math.floor(py);
    const fx = px - ix, fy = py - iy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a, b, sx), THREE.MathUtils.lerp(c, d, sx), sy);
  };
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const u = x / size, v = y / size;
    const broad = noise(u, v, 12);
    const medium = noise(u + broad * 0.018, v - broad * 0.014, 68);
    const grain = noise(u, v, 260);
    const grit = hash(x, y);
    const warp = Math.sin(u * 17 + Math.sin(v * 9) * 1.8) * 0.006
      + (noise(u, v, 23) - 0.5) * 0.009;
    const rakePhase = (v + warp) * 2 * Math.PI * (88 + broad * 24)
      + Math.sin(u * 10 + medium * 4) * 1.15;
    const rake = Math.sin(rakePhase);
    const rakeGroove = Math.pow(Math.max(0, 1 - Math.abs(rake)), 12)
      * smoothstep(0.18, 0.62, noise(u + 0.13, v, 17));
    const veinPhase = u * 91 + Math.sin(v * 29 + broad * 5) * 2.8
      + (noise(u, v, 31) - 0.5) * 5;
    const stoneVein = Math.pow(Math.max(0, 1 - Math.abs(Math.sin(veinPhase)) * 22), 13);
    const crackNoise = noise(u + broad * 0.02, v - medium * 0.02, 145);
    const hairline = Math.pow(Math.max(0, 1 - Math.abs(crackNoise - 0.5) * 34), 8)
      * smoothstep(0.56, 0.78, noise(u, v, 19));
    const pits = grit > 0.996 ? -34 : grit > 0.982 ? -15 : grit > 0.94 ? -3 : 0;
    const chips = hash(Math.floor(x / 3), Math.floor(y / 3)) > 0.985 ? -12 : 0;
    const value = 142 + (broad - 0.5) * 27 + (medium - 0.5) * 38
      + (grain - 0.5) * 27 + (grit - 0.5) * 7
      - rakeGroove * 22 + stoneVein * 13 - hairline * 18 + pits + chips;
    const tone = Math.max(12, Math.min(244, Math.round(value)));
    const i = (y * size + x) * 4;
    data[i] = tone; data[i + 1] = tone; data[i + 2] = tone; data[i + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Relief du village viking : la peinture reste visible, mais sa bordure devient
 * un vrai terrain enneigé. La place centrale reste strictement plane pour les cartes.
 */
/**
 * Socle périphérique du plateau. L'arête supérieure suit le rebord relevé,
 * puis descend en pierre avec un léger chanfrein.
 */
/**
 * Maçonnerie périphérique de Tipaza : deux assises de blocs irréguliers,
 * avec joints sombres en retrait et pierres qui projettent leur ombre.
 */
/**
 * Texture procédurale de calcaire antique pour les blocs périphériques de Tipaza.
 * Combine pores, variations minérales et fines veines d'érosion.
 */
export function buildTipazaStoneTexture(size = 128) {
  const data = new Uint8Array(size * size * 4);
  const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + 19.19) * 43758.5453;
    return n - Math.floor(n);
  };
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const u = x / size, v = y / size;
      const broad = Math.sin(u * 19 + Math.sin(v * 8) * 1.8) * 7
        + Math.cos(v * 27 + u * 5) * 5;
      const grain = (hash(x, y) - 0.5) * 30
        + (hash(Math.floor(x / 4), Math.floor(y / 4)) - 0.5) * 18;
      const vein = Math.pow(Math.max(0, 1 - Math.abs(
        Math.sin(v * 34 + Math.sin(u * 9) * 1.5)
      ) * 18), 5) * 17;
      const pits = hash(Math.floor(x / 2), Math.floor(y / 2)) > 0.965 ? -24 : 0;
      const value = Math.max(72, Math.min(248, Math.round(190 + broad + grain + vein + pits)));
      const i = (y * size + x) * 4;
      data[i] = Math.min(255, value + 9);
      data[i + 1] = value;
      data[i + 2] = Math.max(0, value - 15);
      data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export function buildTipazaEdgeMasonry(width, height) {
  const group = new THREE.Group();
  group.name = 'tipaza-edge-masonry';
  group.userData.sharedStoneTexture = true;
  const palette = ['#8d806a', '#a2947b', '#746956', '#b1a184', '#95866e'];
  const stoneTexture = buildTipazaStoneTexture(128);
  const stoneMaterials = palette.map((color) => new THREE.MeshStandardMaterial({
    color,
    map: stoneTexture,
    bumpMap: stoneTexture,
    bumpScale: 0.048,
    roughness: 0.96,
    metalness: 0,
  }));
  const addSide = (axis, sign, length, fixed) => {
    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(axis === 'x' ? 0.035 : length, axis === 'x' ? length : 0.035, 0.405),
      new THREE.MeshStandardMaterial({ color: '#40382d', roughness: 1 }),
    );
    backing.position.set(axis === 'x' ? fixed : 0, axis === 'x' ? 0 : fixed, TABLE_BASE_Z + TABLE_BASE_DEPTH / 2);
    backing.receiveShadow = true;
    group.add(backing);
    for (let course = 0; course < 2; course += 1) {
      let cursor = -length / 2 - (course ? 0.14 : 0);
      let index = 0;
      while (cursor < length / 2) {
        const seed = pavingHash(index + (axis === 'x' ? 13 : 37), course + (sign > 0 ? 5 : 11));
        const blockLength = 0.27 + seed * 0.19;
        const center = cursor + blockLength / 2;
        if (center >= -length / 2 - 0.03 && center <= length / 2 + 0.03) {
          const thickness = 0.055 + seed * 0.018;
          const blockHeight = 0.155 + pavingHash(index + 71, course + 19) * 0.045;
          const material = stoneMaterials[Math.floor(seed * stoneMaterials.length)];
          const stone = new THREE.Mesh(
            new THREE.BoxGeometry(axis === 'x' ? thickness : blockLength, axis === 'x' ? blockLength : thickness, blockHeight),
            material,
          );
          const vertical = TABLE_BASE_Z + (course === 0 ? 0.145 : 0.39) + (seed - 0.5) * 0.018;
          stone.position.set(
            axis === 'x' ? fixed + sign * (thickness * 0.38) : center,
            axis === 'x' ? center : fixed + sign * (thickness * 0.38),
            vertical,
          );
          stone.rotation.z = axis === 'x' ? 0 : 0;
          stone.castShadow = true;
          stone.receiveShadow = true;
          group.add(stone);
        }
        cursor += blockLength + 0.012;
        index += 1;
      }
    }
  };
  const outerX = width / 2 + 0.12;
  const outerY = height / 2 + 0.12;
  addSide('x', -1, height + 0.24, -outerX);
  addSide('x', 1, height + 0.24, outerX);
  addSide('y', -1, width + 0.24, -outerY);
  addSide('y', 1, width + 0.24, outerY);

  // Couronnement supérieur en pierres de taille. Les joints restent visibles,
  // avec un léger débord qui donne une vraie silhouette au socle.
  const copingPalette = ['#b6a789', '#9e9076', '#c2b394', '#897b64'];
  const addCoping = (axis, sign, length, fixed) => {
    let cursor = -length / 2;
    let index = 0;
    while (cursor < length / 2) {
      const seed = pavingHash(index + (axis === 'x' ? 83 : 109), sign + 23);
      const segmentLength = Math.min(0.38 + seed * 0.16, length / 2 - cursor);
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(
          axis === 'x' ? 0.145 : segmentLength,
          axis === 'x' ? segmentLength : 0.145,
          0.075,
        ),
        new THREE.MeshStandardMaterial({
          color: copingPalette[Math.floor(seed * copingPalette.length)],
          roughness: 0.88,
          metalness: 0,
        }),
      );
      cap.position.set(
        axis === 'x' ? fixed + sign * 0.008 : cursor + segmentLength / 2,
        axis === 'x' ? cursor + segmentLength / 2 : fixed + sign * 0.008,
        TABLE_BASE_Z + 0.505,
      );
      cap.castShadow = true;
      cap.receiveShadow = true;
      group.add(cap);
      cursor += segmentLength + 0.014;
      index += 1;
    }
  };
  addCoping('x', -1, height + 0.24, -outerX);
  addCoping('x', 1, height + 0.24, outerX);
  addCoping('y', -1, width + 0.24, -outerY);
  addCoping('y', 1, width + 0.24, outerY);

  // Clés d'angle massives qui lient visuellement les quatre murs.
  for (const xSign of [-1, 1]) {
    for (const ySign of [-1, 1]) {
      const corner = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.22, 0.105),
        new THREE.MeshStandardMaterial({ color: '#c0b092', roughness: 0.9 }),
      );
      corner.position.set(
        xSign * (width / 2 + 0.12),
        ySign * (height / 2 + 0.12),
        TABLE_BASE_Z + 0.52,
      );
      corner.castShadow = true;
      corner.receiveShadow = true;
      group.add(corner);
    }
  }
  return group;
}

/**
 * Mer Méditerranée sous le socle de Tipaza. Le plan dépasse largement le
 * plateau pour rester visible autour de ses quatre côtés.
 */
function buildTipazaOceanMask() {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  // Le rivage traverse les dalles avec une ligne de côte irrégulière.
  // Plusieurs ondes de bruit à grande échelle créent des avancées et des
  // retraits naturels. La transition douce laisse voir les pierres sous l'eau.
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const u = (x + 0.5) / size;
    const v = (y + 0.5) / size;
    const nx = (u - 0.5) / 0.50;
    const ny = (v - 0.5) / 0.30;
    const angle = Math.atan2(ny, nx);
    const radius = Math.hypot(nx, ny);
    const coastNoise = Math.sin(angle * 2.7 + 0.8) * 0.105
      + Math.sin(angle * 6.2 - 1.4) * 0.062
      + Math.sin(u * 17 + v * 11) * 0.035
      + Math.cos(u * 9 - v * 19) * 0.028
      + Math.sin(u * 31 + v * 27) * 0.012;
    const alpha = smoothstep(0.86, 1.045, radius + coastNoise);
    const offset = (y * size + x) * 4;
    data[offset] = 255;
    data[offset + 1] = Math.round(alpha * 255);
    data[offset + 2] = 255;
    data[offset + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function buildTipazaSeabedTexture(size = 256) {
  const data = new Uint8Array(size * size * 4);
  const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7 + 41.73) * 43758.5453; return n - Math.floor(n); };
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const broad = Math.sin(x / size * 23 + Math.sin(y / size * 13) * 2) * 13 + Math.cos(y / size * 31 - x / size * 8) * 10;
    const grain = (hash(x, y) - 0.5) * 34 + (hash(Math.floor(x / 5), Math.floor(y / 5)) - 0.5) * 22;
    const pebble = hash(Math.floor(x / 9), Math.floor(y / 9));
    const shade = Math.max(-42, Math.min(42, broad + grain + (pebble > 0.91 ? -28 : 0)));
    const i = (y * size + x) * 4;
    data[i] = Math.max(20, Math.min(210, Math.round(126 + shade * 0.78)));
    data[i + 1] = Math.max(34, Math.min(196, Math.round(137 + shade * 0.72)));
    data[i + 2] = Math.max(28, Math.min(156, Math.round(112 + shade * 0.58))); data[i + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace; texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3); texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true; texture.needsUpdate = true; return texture;
}
export function buildTipazaSeabed(width, height) {
  const geometry = new THREE.PlaneGeometry(width * 1.5, height * 1.5);
  const material = new THREE.MeshStandardMaterial({ map: buildTipazaSeabedTexture(), alphaMap: buildTipazaOceanMask(), transparent: true, opacity: 0.28, roughness: 0.98, metalness: 0, depthWrite: false, side: THREE.DoubleSide });
  const seabed = new THREE.Mesh(geometry, material); seabed.name = 'tipaza-mediterranean-seabed';
  seabed.position.set(0, 0, 0.072); seabed.renderOrder = 0; seabed.receiveShadow = true; return seabed;
}
function buildTipazaOceanNormalTexture(size = 512) {
  const data = new Uint8Array(size * size * 4);
  const waveHeight = (u, v) => {
    // Houle longue, rides croisées, puis micro-ondulations déformées.
    const warpX = Math.sin(v * Math.PI * 2 * 2.1 + Math.sin(u * 9.2) * 0.8) * 0.018;
    const warpY = Math.cos(u * Math.PI * 2 * 1.7 + Math.sin(v * 7.4) * 0.7) * 0.016;
    const a = u + warpX, b = v + warpY;
    return Math.sin(a * 2 * Math.PI * 2.1 + b * 2 * Math.PI * 0.55) * 0.42
      + Math.sin(b * 2 * Math.PI * 3.2 - a * 2 * Math.PI * 1.25) * 0.29
      + Math.sin((a * 0.8 + b) * 2 * Math.PI * 7.5) * 0.16
      + Math.sin((a * 1.7 - b * 1.2) * 2 * Math.PI * 15) * 0.085
      + Math.sin((a * 2.7 + b * 2.1) * 2 * Math.PI * 29) * 0.035;
  };
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const u = x / size, v = y / size, step = 1 / size;
    const dx = (waveHeight(u + step, v) - waveHeight(u - step, v)) * 11;
    const dy = (waveHeight(u, v + step) - waveHeight(u, v - step)) * 11;
    const nx = -dx, ny = -dy, nz = 1;
    const length = Math.hypot(nx, ny, nz) || 1;
    const offset = (y * size + x) * 4;
    data[offset] = Math.round((nx / length * 0.5 + 0.5) * 255);
    data[offset + 1] = Math.round((ny / length * 0.5 + 0.5) * 255);
    data[offset + 2] = Math.round((nz / length * 0.5 + 0.5) * 255);
    data[offset + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function buildTipazaOceanColorTexture(size = 768) {
  const data = new Uint8Array(size * size * 4);
  const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const noise = (x, y, scale) => {
    const px = x * scale, py = y * scale;
    const ix = Math.floor(px), iy = Math.floor(py);
    const fx = px - ix, fy = py - iy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a, b, sx), THREE.MathUtils.lerp(c, d, sx), sy);
  };
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const u = x / size, v = y / size;
    const warp = noise(u, v, 7) - 0.5;
    const broad = noise(u + warp * 0.04, v - warp * 0.03, 9);
    const middle = noise(u + warp * 0.012, v, 37);
    const fine = noise(u, v, 121);
    const grain = hash(x, y);
    // Taches de lumière diffuses et fragmentées, sans stries directionnelles répétées.
    const causticField = noise(u + (middle - 0.5) * 0.012, v + (broad - 0.5) * 0.014, 24);
    const caustic = Math.pow(Math.max(0, causticField - 0.74), 2.8) * 3.2;
    const glint = Math.pow(Math.max(0, fine * 0.72 + grain * 0.28 - 0.965), 6) * 38;
    const depth = Math.max(0, 0.52 - broad) * 29;
    const colorVariation = (broad - 0.5) * 35 + (middle - 0.5) * 21 + (fine - 0.5) * 8;
    const light = caustic + glint;
    const i = (y * size + x) * 4;
    data[i] = Math.round(THREE.MathUtils.clamp(13 + colorVariation * 0.48 + light * 0.72 - depth * 0.18, 0, 255));
    data[i + 1] = Math.round(THREE.MathUtils.clamp(76 + colorVariation + light * 0.92 - depth * 0.45, 0, 255));
    data[i + 2] = Math.round(THREE.MathUtils.clamp(91 + colorVariation * 1.12 + light - depth, 0, 255));
    data[i + 3] = 255;
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
export function buildTipazaOcean(width, height, environment = null) {
  // Le rivage organique avance sur les dalles périphériques. La transparence
  // progressive laisse lire les pierres sous la pellicule turquoise.
  const geometry = new THREE.PlaneGeometry(width * 1.5, height * 1.5, TIPAZA_OCEAN_SEGMENTS, TIPAZA_OCEAN_SEGMENTS);
  const material = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    map: buildTipazaOceanColorTexture(),
    roughness: 0.055,
    metalness: 0.025,
    envMap: environment,
    envMapIntensity: 3.2,
    clearcoat: 0.62,
    clearcoatRoughness: 0.12,
    specularIntensity: 1,
    specularColor: '#9bdde3',
    ior: 1.333,
    normalMap: buildTipazaOceanNormalTexture(),
    normalScale: new THREE.Vector2(0.52, 0.46),
    transparent: true,
    opacity: 0.56,
    alphaMap: buildTipazaOceanMask(),
    depthWrite: false,
    side: THREE.DoubleSide,
    emissive: '#032b3b',
    emissiveIntensity: 0.012,
  });
  const ocean = new THREE.Mesh(geometry, material);
  ocean.name = 'tipaza-mediterranean-ocean';
  // Le maillage dense reçoit une vraie déformation verticale. Les vagues
  // créent des crêtes et des creux qui accrochent la lumière au-dessus des dalles.
  ocean.position.set(0, 0, 0.16);
  ocean.userData.basePositions = geometry.attributes.position.array.slice();
  ocean.userData.waveAmplitude = Math.min(width, height) * 0.0042;
  ocean.userData.waveWidth = width;
  ocean.userData.waveHeight = height;
  ocean.receiveShadow = true;
  ocean.renderOrder = 1;
  return ocean;
}

function animateTipazaOcean(ocean, time) {
  if (!ocean) return;
  const normalMap = ocean.material.normalMap;
  if (normalMap) {
    normalMap.offset.set((time * 0.0038) % 1, (time * 0.0026) % 1);
    // La texture de couleur reste fixe pour éviter l'effet de motif qui défile.
  }
  const positions = ocean.geometry.attributes.position;
  const base = ocean.userData.basePositions;
  const amplitude = ocean.userData.waveAmplitude || 0.018;
  const halfWidth = Math.max(0.001, (ocean.userData.waveWidth || 1) * 0.72);
  const halfHeight = Math.max(0.001, (ocean.userData.waveHeight || 1) * 0.72);
  for (let i = 0; i < positions.count; i += 1) {
    const x = base[i * 3];
    const y = base[i * 3 + 1];
    // Long, crossing swells replace the short repeated ripples that looked
    // like a moving grid over the stone tiles.
    const swellOne = Math.sin(x * 0.72 + y * 0.19 + time * 0.52);
    const swellTwo = Math.sin(y * 0.86 - x * 0.27 - time * 0.39 + 1.4);
    const swellThree = Math.sin((x - y * 0.48) * 1.18 + time * 0.31 + 2.1);
    const distance = Math.hypot(x / halfWidth, y / halfHeight);
    const edgeStrength = THREE.MathUtils.smoothstep(distance, 0.24, 0.92);
    const calmWaterDamping = 0.28 + edgeStrength * 0.72;
    const displacement = (swellOne * 0.52 + swellTwo * 0.31 + swellThree * 0.17)
      * amplitude * calmWaterDamping;
    positions.setZ(i, base[i * 3 + 2] + displacement);
  }
  positions.needsUpdate = true;
  ocean.geometry.computeVertexNormals();
  if (ocean.material.envMap) ocean.material.envMapIntensity = 3.2;
}

export function buildTableBaseGeometry(width, height) {
  const slabWidth = width + 0.24;
  const slabHeight = height + 0.24;
  const radius = Math.min(0.065, slabWidth * 0.035, slabHeight * 0.035);
  const shape = new THREE.Shape();
  shape.moveTo(-slabWidth / 2 + radius, -slabHeight / 2);
  shape.lineTo(slabWidth / 2 - radius, -slabHeight / 2);
  shape.quadraticCurveTo(slabWidth / 2, -slabHeight / 2, slabWidth / 2, -slabHeight / 2 + radius);
  shape.lineTo(slabWidth / 2, slabHeight / 2 - radius);
  shape.quadraticCurveTo(slabWidth / 2, slabHeight / 2, slabWidth / 2 - radius, slabHeight / 2);
  shape.lineTo(-slabWidth / 2 + radius, slabHeight / 2);
  shape.quadraticCurveTo(-slabWidth / 2, slabHeight / 2, -slabWidth / 2, slabHeight / 2 - radius);
  shape.lineTo(-slabWidth / 2, -slabHeight / 2 + radius);
  shape.quadraticCurveTo(-slabWidth / 2, -slabHeight / 2, -slabWidth / 2 + radius, -slabHeight / 2);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: TABLE_BASE_DEPTH,
    steps: 1,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelThickness: TABLE_BASE_BEVEL,
    bevelSize: 0.035,
    curveSegments: 8,
  });
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}
export function buildVikingTerrainGeometry(width, height, heightMap = null) {
  const segmentsX = 220, segmentsY = 150;
  const geometry = new THREE.PlaneGeometry(width, height, segmentsX, segmentsY);
  const positions = geometry.attributes.position;
  const sample = (u, v) => {
    if (!heightMap?.data || !heightMap.width || !heightMap.height) return 0.52;
    const x = Math.min(heightMap.width - 1, Math.max(0, Math.round(u * (heightMap.width - 1))));
    const y = Math.min(heightMap.height - 1, Math.max(0, Math.round((1 - v) * (heightMap.height - 1))));
    return heightMap.data[(y * heightMap.width + x) * 4] / 255;
  };
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i), y = positions.getY(i);
    const u = x / width + 0.5, v = y / height + 0.5;
    const edge = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2;
    const border = smoothstep(0.43, 0.66, edge);
    const tone = sample(u, v);
    const broad = Math.sin(u * 17 + Math.cos(v * 11) * 1.8) * Math.cos(v * 15 - u * 8);
    const ridge = Math.max(0, 1 - Math.abs(broad));
    const heightValue = border * (0.035 + Math.max(0, tone - 0.43) * 0.72 + Math.max(0, ridge - 0.56) * 0.32);
    positions.setZ(i, rimHeight(x, y, width, height) + heightValue);
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Relief modelé d'un plateau à partir de sa carte de hauteurs (niveaux de gris,
 * même cadrage que la peinture). `bas`/`haut` sont les hauteurs extrêmes en
 * fraction de la largeur de l'image : le relief suit donc le cadrage « cover ».
 * Avec `cameraZ` (caméra fixe à la verticale), chaque sommet est ramené vers
 * l'axe de la caméra de sorte que sa projection tombe exactement sur le pixel
 * peint : la peinture reste calée sur le fond CSS et sur les calques animés,
 * et le relief ne se lit que par la lumière et les ombres.
 */
export function buildModeledTerrainGeometry(width, height, heightMap, cover, { bas = 0, haut = 0 } = {}, cameraZ = 0) {
  const segmentsX = 240, segmentsY = 160;
  const geometry = new THREE.PlaneGeometry(width, height, segmentsX, segmentsY);
  const positions = geometry.attributes.position;
  const imageWidth = width / (cover?.repeatX || 1);
  const sample = (u, v) => {
    if (!heightMap?.data || !heightMap.width || !heightMap.height) return 0;
    const fx = Math.min(1, Math.max(0, u)) * (heightMap.width - 1);
    const fy = (1 - Math.min(1, Math.max(0, v))) * (heightMap.height - 1);
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const x1 = Math.min(heightMap.width - 1, x0 + 1), y1 = Math.min(heightMap.height - 1, y0 + 1);
    const tx = fx - x0, ty = fy - y0;
    const at = (x, y) => heightMap.data[(y * heightMap.width + x) * 4] / 255;
    return (at(x0, y0) * (1 - tx) + at(x1, y0) * tx) * (1 - ty) + (at(x0, y1) * (1 - tx) + at(x1, y1) * tx) * ty;
  };
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i), y = positions.getY(i);
    const u = (cover?.offsetX ?? 0) + (x / width + 0.5) * (cover?.repeatX ?? 1);
    const v = (cover?.offsetY ?? 0) + (y / height + 0.5) * (cover?.repeatY ?? 1);
    const level = bas + sample(u, v) * (haut - bas);
    const z = rimHeight(x, y, width, height) + level * imageWidth;
    const parallax = cameraZ > 0 ? (cameraZ - z) / cameraZ : 1;
    positions.setXYZ(i, x * parallax, y * parallax, z);
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

/** Les pixels d'une carte de hauteurs chargée (canal rouge lu). */
function readHeightMap(image) {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth || image.width;
  canvas.height = image.naturalHeight || image.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  return { data: context.getImageData(0, 0, canvas.width, canvas.height).data, width: canvas.width, height: canvas.height };
}

/**
 * Terrain autonome des Abysses. Aucune image n'est projetée sur cette surface :
 * le centre reste une cuvette de jeu stable, tandis que les bordures forment
 * des falaises, des récifs et des crêtes rocheuses en volume.
 */
/**
 * Profil commun du relief des Abysses. Le bassin central reste bas pour les
 * cartes, tandis que les récifs périphériques montent en falaises irrégulières.
 */
export function abyssTerrainHeightAt(u, v) {
  const edge = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2;
  const shelf = smoothstep(0.34, 0.66, edge);
  // Trois échelles de roche, avec crêtes cassées et ravines d'érosion.
  const broad = Math.sin(u * 13 + Math.cos(v * 9) * 2.4) * Math.cos(v * 15 - u * 7);
  const medium = Math.sin(u * 31 + v * 17) * Math.cos(v * 29 - u * 23);
  const sharp = Math.sin(u * 67 + Math.cos(v * 41) * 1.7) * Math.cos(v * 59 - u * 37);
  const ridged = 1 - Math.abs(broad * 0.56 + medium * 0.31 + sharp * 0.13);
  const ridges = Math.max(0, ridged - 0.48) * 1.9;
  const erosion = Math.pow(Math.max(0, Math.sin(u * 23 - v * 18) * Math.cos(v * 21 + u * 16)), 5);
  const spur = Math.max(
    Math.exp(-(((u - 0.08) / 0.16) ** 2 + ((v - 0.13) / 0.22) ** 2)),
    Math.exp(-(((u - 0.92) / 0.16) ** 2 + ((v - 0.84) / 0.22) ** 2)),
    Math.exp(-(((u - 0.08) / 0.16) ** 2 + ((v - 0.87) / 0.2) ** 2)),
    Math.exp(-(((u - 0.92) / 0.16) ** 2 + ((v - 0.13) / 0.2) ** 2)),
  );
  const escarpment = Math.max(
    Math.exp(-(((u - 0.045) / 0.055) ** 2)),
    Math.exp(-(((u - 0.955) / 0.055) ** 2)),
    Math.exp(-(((v - 0.045) / 0.055) ** 2)),
    Math.exp(-(((v - 0.955) / 0.055) ** 2)),
  );
  const brokenRidge = Math.max(0, Math.sin(u * 31 + v * 19) * Math.cos(v * 27 - u * 14));
  return shelf * (0.2 + ridges ** 1.25 * 1.25 + spur * 1.12 + escarpment * (0.42 + brokenRidge * 0.62) - erosion * 0.12);
}

/**
 * Terrain autonome des Abysses. Le bassin central reste bas et lisible,
 * les bordures deviennent des falaises, des crêtes et des récifs volumétriques.
 */
export function buildAbyssTerrainGeometry(width, height, heightMap = null) {
  const segmentsX = 220, segmentsY = 150;
  const geometry = new THREE.PlaneGeometry(width, height, segmentsX, segmentsY);
  const positions = geometry.attributes.position;
  const colors = new Float32Array(positions.count * 3);
  const deep = new THREE.Color('#03151e');
  const reef = new THREE.Color('#0c303b');
  const stone = new THREE.Color('#294d54');
  const crest = new THREE.Color('#91aaa0');
  const mineral = new THREE.Color('#526d68');
  const glow = new THREE.Color('#39e8c4');
  const sample = (u, v) => {
    if (!heightMap?.data || !heightMap.width || !heightMap.height) return 0.5;
    const x = Math.min(heightMap.width - 1, Math.max(0, Math.round(u * (heightMap.width - 1))));
    const y = Math.min(heightMap.height - 1, Math.max(0, Math.round((1 - v) * (heightMap.height - 1))));
    return heightMap.data[(y * heightMap.width + x) * 4] / 255;
  };
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i), y = positions.getY(i);
    const u = x / width + 0.5, v = y / height + 0.5;
    // La carte facultative ne sculpte que les récifs périphériques. Le bassin
    // central garde exactement son niveau, même avec une carte uniforme.
    const edge = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2;
    const mapInfluence = smoothstep(0.34, 0.66, edge);
    const heightValue = abyssTerrainHeightAt(u, v) + (sample(u, v) - 0.5) * 0.08 * mapInfluence;
    positions.setZ(i, rimHeight(x, y, width, height) + heightValue);
    const altitude = Math.min(1, Math.max(0, heightValue / 2.65));
    const color = deep.clone().lerp(reef, smoothstep(0.02, 0.24, altitude))
      .lerp(stone, smoothstep(0.2, 0.58, altitude))
      .lerp(mineral, smoothstep(0.42, 0.7, altitude) * 0.55)
      .lerp(crest, smoothstep(0.68, 0.98, altitude));
    const fissureLine = Math.sin(u * 47 + Math.sin(v * 19) * 2.6) * Math.cos(v * 53 - u * 23);
    const fissure = Math.pow(Math.max(0, fissureLine), 22) + Math.pow(Math.max(0, Math.sin(u * 83 - v * 31) * Math.cos(v * 71 + u * 17)), 28) * 0.55;
    color.lerp(glow, fissure * smoothstep(0.32, 0.72, Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2) * 0.95);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

/** Cadrage « cover » centré, avec un zoom facultatif de la peinture. */
export function coverTransform(planeAspect, imageAspect, zoom = 1) {
  const scale = Number.isFinite(zoom) ? Math.max(1, zoom) : 1;
  let repeatX, repeatY;
  if (planeAspect > imageAspect) {
    repeatX = 1;
    repeatY = imageAspect / planeAspect;
  } else {
    repeatX = planeAspect / imageAspect;
    repeatY = 1;
  }
  repeatX /= scale;
  repeatY /= scale;
  return { repeatX, repeatY, offsetX: (1 - repeatX) / 2, offsetY: (1 - repeatY) / 2 };
}

/**
 * Où et comment poser un objet : ses coordonnées dans l'image peinte (`u`, `v`
 * vers le bas) sont ramenées au plan à travers le même cadrage « cover » que la
 * peinture, donc il reste collé à son emplacement à toutes les tailles
 * d'écran. Il se pose à la hauteur du rebord relevé et sa taille suit la
 * largeur de l'image à l'écran.
 */
export function tableObjectTransform(spec, { planeWidth, planeHeight, cover, imageAspect }) {
  const planeU = (spec.u - cover.offsetX) / cover.repeatX;
  const planeV = (1 - spec.v - cover.offsetY) / cover.repeatY;
  const x = (planeU - 0.5) * planeWidth, y = (planeV - 0.5) * planeHeight;
  // Le rebord est une cuvette : le plan tangent au bord passe SOUS la table dès
  // qu'on s'en éloigne. Un objet incliné sur la pente s'y enfoncerait ; on le
  // pose donc à plat, à la hauteur la plus haute de son emprise — rien ne
  // s'enfonce, et l'écart (quelques centièmes) se perd dans son ombre.
  const imageWidth = planeHeight * Math.max(planeWidth / planeHeight, imageAspect);
  const radius = (spec.size * imageWidth) / 2;
  let z = rimHeight(x, y, planeWidth, planeHeight);
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    z = Math.max(z, rimHeight(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, planeWidth, planeHeight));
  }
  return { x, y, z, size: spec.size * imageWidth };
}

function softSprite() {
  const size = 32, data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const distance = Math.hypot((x + 0.5 - size / 2) / (size / 2), (y + 0.5 - size / 2) / (size / 2));
    const alpha = Math.round(255 * Math.max(0, 1 - distance) ** 1.6);
    data.set([255, 255, 255, alpha], (y * size + x) * 4);
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** Bruit **raccordable** (somme de sinus à fréquences entières) : défile sans couture. */
export function tileableNoise(kind) {
  const size = kind === 'nuages' ? 256 : 128, data = new Uint8Array(size * size * 4);
  const waves = kind === 'caustiques'
    ? [[3, 2, 0.4], [5, -4, 2.1], [-6, 3, 4.2], [8, 7, 1.3]]
    : [[1, 1, 0.3], [2, -1, 1.9], [3, 2, 4.4], [-1, 3, 2.6]];
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const u = x / size, v = y / size;
    let value;
    if (kind === 'nuages') {
      // Des cellules nuageuses de tailles et d'orientations différentes.
      // La distance torique garantit un raccord parfait quand la texture défile.
      const clouds = [
        [0.08, 0.17, 0.19, 0.095, -0.35],
        [0.37, 0.08, 0.12, 0.075, 0.55],
        [0.72, 0.15, 0.22, 0.105, -0.2],
        [0.94, 0.39, 0.13, 0.19, 0.72],
        [0.18, 0.52, 0.105, 0.17, 0.25],
        [0.49, 0.43, 0.2, 0.105, -0.65],
        [0.78, 0.62, 0.12, 0.085, 0.4],
        [0.06, 0.86, 0.2, 0.1, 0.7],
        [0.39, 0.91, 0.14, 0.075, -0.4],
        [0.69, 0.91, 0.23, 0.105, 0.15],
        [0.96, 0.82, 0.1, 0.16, -0.55],
        [0.28, 0.28, 0.075, 0.052, -0.8],
        [0.61, 0.74, 0.085, 0.055, 0.35],
        [0.87, 0.46, 0.07, 0.045, -0.6],
        [0.43, 0.68, 0.06, 0.09, 0.9],
      ];
      let cloudMass = 0;
      for (const [cx, cy, rx, ry, angle] of clouds) {
        let dx = Math.abs(u - cx), dy = Math.abs(v - cy);
        dx = Math.min(dx, 1 - dx);
        dy = Math.min(dy, 1 - dy);
        const ca = Math.cos(angle), sa = Math.sin(angle);
        const px = (dx * ca - dy * sa) / rx;
        const py = (dx * sa + dy * ca) / ry;
        const radius = Math.hypot(px, py);
        const angleAround = Math.atan2(py, px);
        const lobes = 1 + 0.2 * Math.sin(angleAround * 3 + cx * 17)
          + 0.11 * Math.sin(angleAround * 5 + cy * 21)
          + 0.055 * Math.sin(angleAround * 8 + cx * 31);
        const warpedRadius = radius / lobes
          + 0.035 * Math.sin(px * 4.2 + py * 2.7 + cx * 12);
        const mass = 1 - smoothstep(0.52, 1.48, warpedRadius);
        cloudMass = Math.max(cloudMass, mass);
      }
      // Brume secondaire pour éviter des contours trop réguliers ou des ovales.
      const wisps = (
        Math.sin(Math.PI * 2 * (3 * u + 2 * v) + 0.8)
        + Math.sin(Math.PI * 2 * (-2 * u + 5 * v) + 2.4)
        + Math.sin(Math.PI * 2 * (6 * u - 3 * v) + 1.1)
      ) / 3;
      // Transition très progressive : les ombres se fondent dans la pierre,
      // avec des filaments et des contours irréguliers plutôt que des ovales nets.
      value = smoothstep(0.08, 0.94, cloudMass * 0.78 + (wisps * 0.5 + 0.5) * 0.22);
    } else {
      let sum = 0;
      for (const [k, m, phase] of waves) sum += Math.sin(Math.PI * 2 * (k * u + m * v) + phase);
      const normal = sum / waves.length; // -1…1
      // Les ombres classiques forment des plages souples, les caustiques des filets fins.
      value = kind === 'caustiques'
        ? (1 - Math.abs(normal)) ** 7
        : smoothstep(0.05, 0.75, normal * 0.5 + 0.5);
    }
    const tone = Math.round(255 * value);
    data.set([tone, tone, tone, 255], (y * size + x) * 4);
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Peinture du plateau introuvable'));
    image.src = url;
  });
}

/** La peinture réduite (GPU) et sa carte de relief (luminance, floue). */
function preparePaintings(image, budget, maxTextureSize) {
  const width = image.naturalWidth || image.width, height = image.naturalHeight || image.height;
  const limit = Math.min(budget.textureSize, maxTextureSize);
  const scale = Math.min(1, limit / width);
  const paint = document.createElement('canvas');
  paint.width = Math.max(2, Math.round(width * scale));
  paint.height = Math.max(2, Math.round(height * scale));
  paint.getContext('2d').drawImage(image, 0, 0, paint.width, paint.height);

  const reliefScale = Math.min(1, budget.reliefSize / width);
  const relief = document.createElement('canvas');
  relief.width = Math.max(2, Math.round(width * reliefScale));
  relief.height = Math.max(2, Math.round(height * reliefScale));
  const context = relief.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, relief.width, relief.height);
  const pixels = context.getImageData(0, 0, relief.width, relief.height);
  const { data } = pixels;
  for (let i = 0; i < data.length; i += 4) {
    const luminance = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    // Contraste doux : les joints sombres creusent, les arêtes claires saillent.
    const tone = Math.max(0, Math.min(255, (luminance - 128) * 1.25 + 128));
    data[i] = data[i + 1] = data[i + 2] = tone;
    data[i + 3] = 255;
  }
  context.putImageData(pixels, 0, 0);
  return { paint, relief, reliefPixels: { data, width: relief.width, height: relief.height }, aspect: width / height };
}

/**
 * Éperons rocheux et cristaux des bordures. Ces volumes sont de vrais meshes
 * indépendants du sol, et laissent le couloir central libre pour les cartes.
 */
function createAbyssFormations(width, height) {
  const group = new THREE.Group();
  const rockMaterial = new THREE.MeshStandardMaterial({ color: '#34535a', roughness: 0.96, flatShading: true });
  const darkMaterial = new THREE.MeshStandardMaterial({ color: '#102a35', roughness: 0.98, flatShading: true });
  const stratumMaterial = new THREE.MeshStandardMaterial({ color: '#536b68', roughness: 1, flatShading: true });
  const crystalMaterial = new THREE.MeshStandardMaterial({
    color: '#8affdf', emissive: '#16b99e', emissiveIntensity: 1.55,
    roughness: 0.2, metalness: 0.16, transparent: true, opacity: 0.94,
  });
  const clusters = [
    [-0.43, 0.39, 1.0], [-0.2, 0.47, 0.72], [0.22, 0.47, 0.82], [0.43, 0.38, 1.05],
    [-0.46, -0.38, 0.9], [-0.22, -0.47, 0.72], [0.2, -0.47, 0.78], [0.46, -0.36, 0.95],
  ];
  clusters.forEach(([u, v, scale], index) => {
    const cluster = new THREE.Group();
    const baseX = u * width, baseY = v * height;
    const count = index % 2 ? 5 : 6;
    for (let i = 0; i < count; i += 1) {
      const radius = (0.14 + ((i * 7 + index * 3) % 5) * 0.028) * scale;
      const tall = (0.68 + ((i * 5 + index) % 4) * 0.28) * scale;
      const rock = new THREE.Mesh(new THREE.ConeGeometry(radius, tall, 4 + (i % 3)), i % 2 ? rockMaterial : darkMaterial);
      rock.rotation.x = Math.PI / 2;
      rock.rotation.z = (i * 1.7 + index) * 0.4;
      rock.position.set((i - (count - 1) / 2) * 0.15 + Math.sin(index * 4 + i) * 0.055, Math.sin(i * 2 + index) * 0.14, tall * 0.43);
      rock.castShadow = true;
      rock.receiveShadow = true;
      cluster.add(rock);
    }
    // Blocs anguleux superposés : ils cassent la silhouette trop régulière des cônes.
    for (let boulderIndex = 0; boulderIndex < 3; boulderIndex += 1) {
      const boulder = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), boulderIndex === 1 ? stratumMaterial : rockMaterial);
      boulder.scale.set(
        (1.15 + boulderIndex * 0.18) * scale,
        (0.72 + ((index + boulderIndex) % 3) * 0.16) * scale,
        (0.55 + ((index * 2 + boulderIndex) % 3) * 0.2) * scale,
      );
      boulder.position.set(
        Math.sin(index * 2.3 + boulderIndex * 1.8) * 0.24 * scale,
        Math.cos(index * 1.7 + boulderIndex) * 0.2 * scale,
        0.18 * scale + boulderIndex * 0.075,
      );
      boulder.rotation.set(0.3 + boulderIndex * 0.22, 0.4 + index * 0.13, index * 0.7 + boulderIndex);
      boulder.castShadow = true;
      boulder.receiveShadow = true;
      cluster.add(boulder);
    }
    if (index % 2 === 0) {
      const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 0.9 * scale, 5), crystalMaterial);
      crystal.rotation.x = Math.PI / 2;
      crystal.rotation.z = index * 0.7;
      crystal.position.set(0.08, -0.08, 0.25 * scale);
      crystal.castShadow = true;
      cluster.add(crystal);
    }
    cluster.position.set(baseX, baseY, abyssTerrainHeightAt(u + 0.5, v + 0.5) + 0.035);
    group.add(cluster);
  });
  group.userData.sharedMaterials = [rockMaterial, darkMaterial, stratumMaterial, crystalMaterial];
  return group;
}

function disposeAbyssFormations(group) {
  if (!group) return;
  group.traverse((child) => {
    if (child.isMesh) child.geometry.dispose();
  });
  group.userData.sharedMaterials?.forEach((material) => material.dispose());
}

/**
 * Le cycle de vie appartient à la vue React : `dispose()` coupe observateurs,
 * écouteurs, RAF, géométries, textures, matériaux ET contexte WebGL.
 * Un contexte perdu ou une peinture absente rendent aussitôt la main au fond CSS. Les Abysses ne chargent aucune peinture dans leur scène 3D.
 */
export function mountTableScene({ host, canvas, plateauId, imageUrl, terrainUrl = null, coarse = false, onReady = () => {}, onUnavailable = () => {} }) {
  const theme = tableSceneTheme(plateauId);
  // Plateau modelé : une carte de hauteurs donne au plan son vrai volume.
  const hasModeledTerrain = Boolean(theme.terrainModele && terrainUrl);
  // Rien ne bouge (caméra fixe, ni poussière, ni voile, ni lampe vacillante) :
  // une seule image suffit, sans boucle d'animation qui chaufferait l'appareil.
  const stillScene = Boolean(theme.cameraFixe) && !theme.particles && !theme.overlay && !theme.sunOrbit
    && theme.lights.every((lamp) => !lamp.flicker && !lamp.pulse && !lamp.orbit);
  let modeledHeightMap = null;
  // Ancien terrain généré des Abysses : il cachait la peinture, le relief modelé le remplace.
  const hasTerrainRelief = plateauId === 'abysses-phosphorescentes' && !hasModeledTerrain;
  const hasVikingTerrain = plateauId === 'village-viking';
  // Ancien pavage 3D de Tipaza : il ne sert plus dès que le plateau a son relief modelé.
  const hasTipazaPaving = plateauId === 'ruines-de-tipaza' && !hasModeledTerrain;
  let renderer, table, tableBase, tableMaterial, overlay, particles, sprite, noise, envTexture, abyssFormations, tipazaEdgeMasonry, tipazaOcean, tipazaSeabed;
  let objects = [];
  let plane = { width: 1, height: 1, cover: null };
  let paintTexture, reliefTexture, tipazaPavingBumpTexture, japaneseCourtBumpTexture, terrainHeightMap = null, imageAspect = 1.5;
  let disposed = false, failed = false, ready = false, raf = 0, paused = false, calm = false;
  let previousTime = 0, lastPaint = 0, elapsed = 0, degraded = 0;
  let slowSum = 0, slowFrames = 0;
  let layout = [];
  let size = { width: 1, height: 1, aspect: 1 };
  const cleanups = [];
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 60);
  const lights = [];
  let key, ambient, vivant = null;

  const stop = () => { if (raf) window.cancelAnimationFrame(raf); raf = 0; previousTime = 0; };
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    stop();
    cleanups.forEach((cleanup) => cleanup());
    for (const part of [table, tableBase, overlay, particles, tipazaOcean, tipazaSeabed]) {
      part?.geometry.dispose();
      part?.material.dispose();
    }
    vivant?.dispose();
    clearObjects();
    if (tipazaEdgeMasonry) { scene.remove(tipazaEdgeMasonry); disposeTableObject(tipazaEdgeMasonry); tipazaEdgeMasonry = null; }
    if (tipazaOcean) { tipazaOcean.material.alphaMap?.dispose(); tipazaOcean.material.normalMap?.dispose(); scene.remove(tipazaOcean); tipazaOcean = null; }
    if (tipazaSeabed) { tipazaSeabed.material.map?.dispose(); tipazaSeabed.material.alphaMap?.dispose(); scene.remove(tipazaSeabed); tipazaSeabed = null; }
    disposeAbyssFormations(abyssFormations);
    for (const texture of [paintTexture, reliefTexture, tipazaPavingBumpTexture, japaneseCourtBumpTexture, sprite, noise, envTexture]) texture?.dispose();
    scene.clear();
    if (renderer) {
      const alreadyLost = renderer.getContext().isContextLost();
      renderer.dispose();
      if (!alreadyLost) renderer.forceContextLoss();
    }
  };
  const unavailable = (error = new Error('Rendu 3D indisponible')) => {
    if (disposed || failed) return;
    failed = true;
    onUnavailable(error);
    dispose();
  };

  const clearObjects = () => {
    for (const entry of objects) { scene.remove(entry.group); disposeTableObject(entry.group); }
    objects = [];
  };
  // Construit les objets une fois, puis les repose à chaque redimensionnement.
  const syncObjects = () => {
    // Les reliefs verticaux sont des ajouts décoratifs : contrairement aux
    // accessoires reconstruits, ils ne demandent pas de peinture « vide ».
    const specs = [...theme.objets, ...(theme.reliefs ?? [])];
    const wanted = budget().objects && specs.length > 0;
    if (!wanted) { clearObjects(); canvas.dataset.objects = '0'; return; }
    if (!objects.length) {
      objects = specs.map((spec, index) => {
        const group = createTableObject(spec.kind, envTexture);
        if (!group) return null;
        scene.add(group);
        return { spec, group, phase: index * 1.9 };
      }).filter(Boolean);
    }
    for (const { spec, group } of objects) {
      const place = tableObjectTransform(spec, { planeWidth: plane.width, planeHeight: plane.height, cover: plane.cover, imageAspect });
      group.position.set(place.x, place.y, place.z);
      // À plat, tourné vers `angle` (le grand axe de l'objet est +Y).
      group.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), ((spec.angle - 90) * Math.PI) / 180);
      group.scale.setScalar(place.size / group.userData.extent);
    }
    canvas.dataset.objects = String(objects.length);
  };

  const placeCamera = (t) => {
    const position = tableCameraPosition(t, calm);
    // Plateau à caméra fixe : aucune respiration, la peinture reste immobile.
    if (theme.cameraFixe) Object.assign(position, tableCameraPosition(0, true));
    camera.position.set(position.x, position.y + (theme.cameraTilt ?? 0), position.z);
    camera.lookAt(0, 0, 0);
  };

  const animate = (t) => {
    const height = visibleHeight(), width = height * size.aspect;
    placeCamera(t);
    // Soleil : la direction de la lumière rasante dérive lentement.
    const direction = theme.keyDirection;
    if (theme.sunOrbit) {
      // Tipaza : le soleil tourne autour du plateau. La lumière reste assez
      // haute pour conserver une lecture claire, tandis que les ombres des
      // colonnes et des blocs se déplacent lentement sur les dalles.
      const orbit = theme.sunOrbit;
      const angle = orbit.phase + t * orbit.speed;
      key.position.set(Math.cos(angle) * orbit.radius, Math.sin(angle) * orbit.radius, orbit.height);
    } else {
      key.position.set(direction[0] * 10 + Math.sin(t * 0.045) * 1.6, direction[1] * 10 + Math.cos(t * 0.038) * 1.1, direction[2] * 10);
    }
    theme.lights.forEach((spec, index) => {
      const lamp = lights[index];
      if (!lamp) return;
      const phase = index * 1.7;
      const orbitX = spec.orbit ? Math.cos(t * spec.orbitHz * Math.PI * 2 + phase) * spec.orbit : 0;
      const orbitY = spec.orbit ? Math.sin(t * spec.orbitHz * Math.PI * 2 + phase) * spec.orbit : 0;
      // Flamme : le foyer lumineux tremble autour de la braise, sans période
      // perceptible, et fait danser les ombres du relief alentour.
      const jitterX = spec.jitter ? (Math.sin(t * 5.3 + phase) * 0.6 + Math.sin(t * 8.7 + phase * 2.3) * 0.4) * spec.jitter : 0;
      const jitterY = spec.jitter ? (Math.sin(t * 6.1 + phase * 1.4) * 0.6 + Math.sin(t * 11.3 + phase * 0.7) * 0.4) * spec.jitter : 0;
      lamp.position.set((spec.x + orbitX + jitterX) * (width / 2), (spec.y + orbitY + jitterY) * (height / 2), spec.z);
      // Bougie : somme de sinus incommensurables (jamais deux fois le même éclat).
      const flicker = spec.flicker ? (Math.sin(t * 9.1 + phase) * 0.5 + Math.sin(t * 15.7 + phase * 2) * 0.3 + Math.sin(t * 3.3 + phase * 3) * 0.2) * spec.flicker : 0;
      const pulse = spec.pulse ? Math.sin(t * spec.pulseHz * Math.PI * 2 + phase) * spec.pulse : 0;
      lamp.intensity = spec.intensity * Math.max(0.05, 1 + flicker + pulse);
    });
    objects.forEach((entry) => updateTableObject(entry.group, t, entry.phase));
    if (hasTipazaPaving) animateTipazaOcean(tipazaOcean, t);
    // Tipaza conserve une mer et des ombres nuageuses fixes : aucun défilement
    // de texture ne doit recréer la bande mobile visible au bord inférieur.
    if (overlay && !hasTipazaPaving) {
      noise.offset.x = (t * theme.overlay.speed) % 1;
      noise.offset.y = (t * theme.overlay.speed * 0.62) % 1;
    }
    if (particles && theme.particles) {
      const positions = particles.geometry.attributes.position;
      for (let i = 0; i < layout.length; i += 1) {
        const at = particleAt(theme.particles, layout[i], t);
        positions.setXYZ(i, (at.x - 0.5) * width, (at.y - 0.5) * height, layout[i].z);
      }
      positions.needsUpdate = true;
    }
  };

  const render = () => {
    if (disposed || failed || !renderer) return false;
    try {
      animate(elapsed);
      vivant?.animer(elapsed);
      renderer.render(scene, camera);
      if (!ready) { ready = true; onReady(); }
      return true;
    } catch (error) {
      unavailable(error);
      return false;
    }
  };

  const budget = () => tableSceneBudget({ width: size.width, height: size.height, devicePixelRatio: window.devicePixelRatio || 1, coarse, degraded, ultra: hasVikingTerrain });

  const buildParticles = () => {
    if (particles) { scene.remove(particles); particles.geometry.dispose(); particles.material.dispose(); particles = null; }
    if (!theme.particles) return;
    layout = particleLayout(theme.particles, budget().particles, 20260 + plateauId.length);
    if (!layout.length) return;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(layout.length * 3), 3));
    particles = new THREE.Points(geometry, new THREE.PointsMaterial({
      map: sprite, color: theme.particles.color, size: theme.particles.size * 4.2, transparent: true, opacity: theme.particles.opacity,
      depthWrite: false, sizeAttenuation: true, blending: theme.particles.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    }));
    particles.frustumCulled = false;
    particles.renderOrder = 3;
    scene.add(particles);
  };

  const resize = () => {
    if (disposed || failed || !renderer || !table) return;
    const bounds = host.getBoundingClientRect();
    if (bounds.width < 1 || bounds.height < 1) return;
    size = { width: bounds.width, height: bounds.height, aspect: bounds.width / bounds.height };
    const current = budget();
    renderer.setPixelRatio(current.pixelRatio);
    renderer.setSize(Math.round(bounds.width), Math.round(bounds.height), false);
    camera.aspect = size.aspect;
    camera.updateProjectionMatrix();

    // Caméra fixe : pas de marge de respiration, la peinture 3D se cale pile
    // sur le fond CSS et sur les calques animés qui le recouvrent.
    const height = visibleHeight() * (theme.cameraFixe ? 1 : OVERSCAN), width = height * size.aspect;
    table.geometry.dispose();
    table.geometry = hasModeledTerrain
      ? buildModeledTerrainGeometry(width, height, modeledHeightMap, coverTransform(size.aspect, imageAspect, theme.paintZoom), theme.terrainModele, theme.cameraFixe ? CAMERA_Z : 0)
      : hasTerrainRelief ? buildAbyssTerrainGeometry(width, height)
      : hasVikingTerrain ? buildVikingTerrainGeometry(width, height, terrainHeightMap)
        : hasTipazaPaving ? buildTipazaPavingGeometry(width, height)
          : buildTableGeometry(width, height);
    if (tableBase) {
      tableBase.geometry.dispose();
      tableBase.geometry = buildTableBaseGeometry(width, height);
      tableBase.position.set(0, 0, TABLE_BASE_Z);
    }
    if (hasTipazaPaving && tableBase) {
      if (tipazaEdgeMasonry) { scene.remove(tipazaEdgeMasonry); disposeTableObject(tipazaEdgeMasonry); }
      tipazaEdgeMasonry = buildTipazaEdgeMasonry(width, height);
      scene.add(tipazaEdgeMasonry);
    }
    if (hasTipazaPaving) {
      if (tipazaOcean) { scene.remove(tipazaOcean); tipazaOcean.geometry.dispose(); tipazaOcean.material.alphaMap?.dispose(); tipazaOcean.material.normalMap?.dispose(); tipazaOcean.material.dispose(); }
      if (tipazaSeabed) { scene.remove(tipazaSeabed); tipazaSeabed.geometry.dispose(); tipazaSeabed.material.map?.dispose(); tipazaSeabed.material.alphaMap?.dispose(); tipazaSeabed.material.dispose(); }
      tipazaSeabed = buildTipazaSeabed(width, height);
      tipazaOcean = buildTipazaOcean(width, height, envTexture);
      scene.add(tipazaSeabed, tipazaOcean);
    }
    if (hasTerrainRelief) {
      scene.remove(abyssFormations);
      disposeAbyssFormations(abyssFormations);
      abyssFormations = createAbyssFormations(width, height);
      scene.add(abyssFormations);
    }
    const cover = coverTransform(size.aspect, imageAspect, theme.paintZoom);
    plane = { width, height, cover };
    key.castShadow = current.shadows && (theme.objets.length > 0 || (theme.reliefs?.length ?? 0) > 0 || hasTerrainRelief || hasVikingTerrain || hasTipazaPaving || hasModeledTerrain);
    if (key.castShadow) {
      const shadow = key.shadow;
      if (shadow.mapSize.x !== current.shadowSize) { shadow.mapSize.set(current.shadowSize, current.shadowSize); shadow.map?.dispose(); shadow.map = null; }
      Object.assign(shadow.camera, { left: -width * 0.6, right: width * 0.6, top: height * 0.6, bottom: -height * 0.6, near: 1, far: 40 });
      shadow.camera.updateProjectionMatrix();
    }
    // Les Abysses utilisent une géométrie autonome et ne chargent pas
    // paintTexture / reliefTexture. Ne configurer que les textures présentes.
    for (const texture of [paintTexture, reliefTexture]) {
      if (!texture) continue;
      texture.repeat.set(cover.repeatX, cover.repeatY);
      texture.offset.set(cover.offsetX, cover.offsetY);
    }
    if (overlay) {
      overlay.geometry.dispose();
      overlay.geometry = table.geometry.clone();
      // Garder l’overlay au-dessus du rebord relevé, sinon le plateau le masque par profondeur.
      overlay.position.z = RIM_HEIGHT + 0.05;
      noise.repeat.set(theme.overlay.scale * size.aspect, theme.overlay.scale);
    }
    buildParticles();
    syncObjects();
    render();
  };

  const tick = (timestamp) => {
    raf = 0;
    if (disposed || failed || paused || document.hidden || calm) return;
    const interval = 1000 / budget().fps;
    if (timestamp - lastPaint >= interval - 2) {
      const delta = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.12) : 0;
      if (previousTime) { slowSum += timestamp - lastPaint; slowFrames += 1; }
      previousTime = timestamp;
      lastPaint = timestamp;
      elapsed += delta;
      if (!render()) return;
      // Machine à la peine (< 18 images/s en moyenne) : on allège, puis on abandonne.
      if (slowFrames >= 90) {
        const average = slowSum / slowFrames;
        slowSum = 0; slowFrames = 0;
        if (average > 1000 / 18) {
          degraded += 1;
          if (degraded > 2) { unavailable(); return; }
          resize();
        }
      }
    }
    raf = window.requestAnimationFrame(tick);
  };
  const resume = () => {
    stop();
    canvas.dataset.motion = calm || stillScene ? 'still' : paused ? 'paused' : 'animated';
    if (disposed || failed || !renderer || document.hidden) return;
    if (calm || stillScene) elapsed = 3;
    render();
    if (!disposed && !failed && !calm && !stillScene && !paused) raf = window.requestAnimationFrame(tick);
  };
  const listen = (target, name, handler, options) => {
    target.addEventListener(name, handler, options);
    cleanups.push(() => target.removeEventListener(name, handler, options));
  };

  try {
    renderer = new THREE.WebGLRenderer({
      canvas, alpha: false, antialias: !coarse,
      powerPreference: hasVikingTerrain ? 'high-performance' : 'low-power',
      precision: 'highp', stencil: false, depth: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Pas de tone mapping : la peinture garde les couleurs que le fond CSS lui donne.
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearColor(0x120b06, 1);
    sprite = softSprite();
    if (hasModeledTerrain || theme.objets.length || (theme.reliefs?.length ?? 0) > 0 || hasTerrainRelief || hasVikingTerrain || hasTipazaPaving) {
      // Les objets et le relief des Abysses projettent leurs ombres.
      // Les objets posés reflètent aussi une pièce neutre (métaux, verre).
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      const generator = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      envTexture = generator.fromScene(room, 0.04).texture;
      room.dispose?.();
      generator.dispose();
    }

    // Les écouteurs d'abord : un échec de chargement doit tout nettoyer.
    listen(canvas, 'webglcontextlost', (event) => { event.preventDefault(); unavailable(new Error('Contexte WebGL perdu')); });
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    calm = motionQuery?.matches ?? false;
    const motionChanged = () => {
      calm = motionQuery.matches;
      resume();
    };
    if (motionQuery?.addEventListener) listen(motionQuery, 'change', motionChanged);
    else if (motionQuery?.addListener) {
      motionQuery.addListener(motionChanged);
      cleanups.push(() => motionQuery.removeListener(motionChanged));
    }
    if (typeof window.ResizeObserver === 'function') {
      const observer = new window.ResizeObserver(resize);
      observer.observe(host);
      cleanups.push(() => observer.disconnect());
    } else listen(window, 'resize', resize);
    listen(document, 'visibilitychange', resume);
    // Lumières : ambiance, clé rasante, lampes animées. Les unités sont
    // physiques (r155+) : π d'intensité éclaire un aplat à sa couleur d'origine.
    ambient = new THREE.AmbientLight(theme.ambient, theme.ambientIntensity * Math.PI);
    key = new THREE.DirectionalLight(theme.key, theme.keyIntensity * Math.PI);
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.03;
    key.shadow.radius = 3;
    scene.add(ambient, key);
    theme.lights.forEach((spec) => {
      const lamp = new THREE.PointLight(spec.color, spec.intensity, spec.distance, spec.decay);
      lights.push(lamp);
      scene.add(lamp);
    });

    const finishTable = () => {
      if (disposed || failed) return;
      if (hasTerrainRelief) {
        // Surface minérale entièrement générée en géométrie et couleurs de sommets.
        tableMaterial = new THREE.MeshStandardMaterial({
          vertexColors: true, roughness: 0.92, metalness: 0.08,
          emissive: '#031d25', emissiveIntensity: 0.16,
        });
      }
      if (theme.boardThickness) {
        tableBase = new THREE.Mesh(
          buildTableBaseGeometry(1, 1),
          new THREE.MeshStandardMaterial({ color: '#756148', roughness: 0.97, metalness: 0.01 }),
        );
        tableBase.position.z = TABLE_BASE_Z;
        tableBase.castShadow = true;
        tableBase.receiveShadow = true;
        scene.add(tableBase);
      }
      table = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), tableMaterial);
      table.castShadow = hasTerrainRelief || hasVikingTerrain || hasTipazaPaving || hasModeledTerrain || plateauId === 'cour-de-l-empereur';
      table.receiveShadow = true;
      scene.add(table);
      if (theme.overlay) {
        noise = tileableNoise(theme.overlay.kind);
        const additive = theme.overlay.kind === 'caustiques';
        overlay = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
          color: theme.overlay.color, alphaMap: noise, transparent: true, opacity: theme.overlay.opacity,
          depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
        }));
        overlay.position.z = RIM_HEIGHT + 0.05;
        overlay.renderOrder = 0;
        scene.add(overlay);
      }
      resize();
      resume();
    };

    if (hasTerrainRelief) {
      imageAspect = 1.5;
      finishTable();
    } else {
      Promise.all([loadImage(imageUrl), hasModeledTerrain ? loadImage(terrainUrl) : null]).then(([image, terrainImage]) => {
        if (disposed || failed) return;
        if (terrainImage) modeledHeightMap = readHeightMap(terrainImage);
        const paintings = preparePaintings(image, budget(), renderer.capabilities.maxTextureSize);
        imageAspect = paintings.aspect;
        terrainHeightMap = paintings.reliefPixels;
        const anisotropy = Math.min(hasVikingTerrain ? 16 : 4, renderer.capabilities.getMaxAnisotropy());
        paintTexture = new THREE.CanvasTexture(paintings.paint);
        paintTexture.colorSpace = THREE.SRGBColorSpace;
        paintTexture.anisotropy = anisotropy;
        reliefTexture = new THREE.CanvasTexture(paintings.relief);
        tableMaterial = new THREE.MeshStandardMaterial({
          map: paintTexture, bumpMap: hasTipazaPaving ? (tipazaPavingBumpTexture = createTipazaPavingBumpTexture()) : plateauId === 'cour-de-l-empereur' ? (japaneseCourtBumpTexture = createJapaneseCourtBumpTexture()) : reliefTexture, bumpScale: hasTipazaPaving ? 0.115 : plateauId === 'cour-de-l-empereur' ? 0.105 : (hasVikingTerrain ? 0.55 : 2.2) * theme.relief, roughness: theme.roughness, metalness: 0,
        });
        const { mers, abysse, astrolabe, aurore, verre, souk, plaine, cosmos } = RPG_DECORS_ANIMES[plateauId] ?? {};
        if (mers) vivant = installerMerPeinte(tableMaterial, mers);
        else if (abysse) vivant = installerAbysseVivant(tableMaterial, abysse);
        else if (astrolabe) vivant = installerAstrolabeVivant(tableMaterial, astrolabe);
        else if (aurore) vivant = installerAuroreVivante(tableMaterial, aurore);
        else if (verre) vivant = installerVerreVivant(tableMaterial, verre);
        else if (souk) vivant = installerSoukVivant(tableMaterial, souk);
        else if (plaine) vivant = installerPlaineVivante(tableMaterial, plaine);
        else if (cosmos && terrainImage) vivant = installerCosmosVivant(tableMaterial, cosmos, terrainImage);
        finishTable();
      }).catch(unavailable);
    }
    return {
      dispose,
      /** Suspend la boucle (glisser de carte, vol de carte) sans libérer le contexte. */
      setPaused(value) {
        if (paused === Boolean(value) || disposed || failed) return;
        paused = Boolean(value);
        if (ready) resume();
      },
    };
  } catch (error) {
    unavailable(error);
    return null;
  }
}
