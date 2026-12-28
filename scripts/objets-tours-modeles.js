/**
 * Les douze objets des tours, en vraies géométries éclairées comme des
 * reliques : métal usé, lueur chaude, fond transparent. Sert seulement à
 * `generate-objets-tours.mjs`, jamais chargé par le jeu.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const TAU = Math.PI * 2;
let graine = 1;
const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };

/** Bruit lissé, pour les bosses et l'usure. */
function bruit3(x, y, z) {
  const h = (a, b, c) => { const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return n - Math.floor(n); };
  const [i, j, k] = [x, y, z].map(Math.floor), [u, v, w] = [x - i, y - j, z - k].map((t) => t * t * (3 - 2 * t));
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(i, j, k), h(i + 1, j, k), u), l(h(i, j + 1, k), h(i + 1, j + 1, k), u), v),
    l(l(h(i, j, k + 1), h(i + 1, j, k + 1), u), l(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w) * 2 - 1;
}
const fractal = (x, y, z) => bruit3(x, y, z) * .55 + bruit3(x * 2.1, y * 2.1, z * 2.1) * .3 + bruit3(x * 4.3, y * 4.3, z * 4.3) * .15;

/** Texture peinte sur un canvas : couleur, ou relief en niveaux de gris. */
function peindre(largeur, hauteur, dessin, couleur = true) {
  const canvas = document.createElement('canvas');
  canvas.width = largeur; canvas.height = hauteur;
  dessin(canvas.getContext('2d'), largeur, hauteur);
  const texture = new THREE.CanvasTexture(canvas);
  if (couleur) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
function usure(contraste = 90, base = 150, echelle = 1) {
  return peindre(256, 256, (c) => {
    const image = c.createImageData(256, 256);
    for (let y = 0; y < 256; y += 1) for (let x = 0; x < 256; x += 1) {
      const v = base + contraste * fractal(x / 26 * echelle, y / 26 * echelle, 3) + (hasard() - .5) * 26;
      image.data.set([v, v, v, 255], (y * 256 + x) * 4);
    }
    c.putImageData(image, 0, 0);
  }, false);
}
const metal = (color, options = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: .62, roughnessMap: usure(110, 165), bumpMap: usure(80, 128, 1.6), bumpScale: 1.3, ...options });
const mat = (color, options = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .8, ...options });
const maille = (geometrie, materiau, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geometrie, materiau); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const groupe = (...enfants) => { const g = new THREE.Group(); g.add(...enfants); return g; };
const tour = (points, materiau, segments = 72) => maille(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments), materiau);
/** Même tournage, avec un profil adouci : le verre soufflé. */
const souffle = (points, materiau) => tour(new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(60).map((p) => [Math.max(0, p.x), p.y]), materiau);
const tube = (points, rayon, materiau, ferme = false) => maille(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), ferme), 90, rayon, 12, ferme), materiau);

/** Déforme une géométrie pour casser les formes trop parfaites. */
function eroder(geometrie, force, echelle) {
  const p = geometrie.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 1) {
    v.fromBufferAttribute(p, i);
    v.multiplyScalar(1 + force * fractal(v.x * echelle + 9, v.y * echelle, v.z * echelle));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geometrie.computeVertexNormals();
  return geometrie;
}
/** Halo doux face caméra, pour les objets qui brillent d'eux-mêmes. */
function halo(couleur, taille, x = 0, y = 0, z = 0, force = 1) {
  const map = peindre(128, 128, (c) => {
    const d = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    d.addColorStop(0, '#fff'); d.addColorStop(.25, '#fff8'); d.addColorStop(.6, '#fff2'); d.addColorStop(1, '#fff0');
    c.fillStyle = d; c.fillRect(0, 0, 128, 128);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: couleur, opacity: force, transparent: true, depthWrite: false }));
  s.position.set(x, y, z); s.scale.setScalar(taille);
  return s;
}
const point = (couleur, force, x, y, z) => { const l = new THREE.PointLight(couleur, force, 0, 1.6); l.position.set(x, y, z); return l; };
/** Feuille souple : un plan ondulé, avec sa peinture. */
function feuille(largeur, hauteur, texture, courbe, options = {}) {
  const g = new THREE.PlaneGeometry(largeur, hauteur, 90, 60), p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) { const [x, y, z] = courbe(p.getX(i), p.getY(i)); p.setXYZ(i, x, y, z); }
  g.computeVertexNormals();
  return maille(g, mat('#ffffff', { map: texture, side: THREE.DoubleSide, alphaTest: .4, ...options }));
}
function vieuxPapier(c, l, h, teinte = [196, 160, 104]) {
  const image = c.createImageData(l, h);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < l; x += 1) {
    const n = fractal(x / 60, y / 60, 5), bord = Math.min(x, l - x, y, h - y), dent = 6 + 9 * (fractal(x / 14, y / 14, 8) + 1);
    const f = (.86 + n * .3) * Math.min(1, .45 + bord / 70);
    image.data.set([teinte[0] * f, teinte[1] * f, teinte[2] * f, bord < dent ? 0 : 255], (y * l + x) * 4);
  }
  c.putImageData(image, 0, 0);
}
function sablierPeint(c, x, y, t) {
  c.beginPath(); c.moveTo(x - t, y - t * 1.4); c.lineTo(x + t, y - t * 1.4); c.lineTo(x - t, y + t * 1.4); c.lineTo(x + t, y + t * 1.4); c.closePath(); c.stroke();
}
/** Disque frappé : la gravure vient du relief peint. */
function sceau(rayon, epaisseur, materiau, dessin) {
  const relief = peindre(512, 512, (c) => { c.fillStyle = '#777'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); dessin(c); }, false);
  const face = materiau.clone(); face.bumpMap = relief; face.bumpScale = 9;
  const corps = tour([[0, -epaisseur], [rayon * .9, -epaisseur], [rayon, -epaisseur * .5], [rayon * 1.02, 0], [rayon, epaisseur * .6], [rayon * .92, epaisseur], [rayon * .86, epaisseur * .72], [0, epaisseur * .72]], materiau);
  const disque = maille(new THREE.CircleGeometry(rayon * .865, 72), face, 0, epaisseur * .74, 0); disque.rotation.x = -Math.PI / 2;
  const grains = groupe(...Array.from({ length: 40 }, (_, i) => maille(new THREE.SphereGeometry(rayon * .034, 12, 8), materiau, Math.cos(i / 40 * TAU) * rayon * .93, epaisseur, Math.sin(i / 40 * TAU) * rayon * .93)));
  const g = groupe(corps, disque, grains); g.rotation.x = Math.PI / 2;
  return groupe(g);
}

const OR = '#c8923a', LAITON = '#9c6f35', FER = '#4c4a4d';

export const MODELES = {
  lampe() {
    const laiton = metal(LAITON), verre = mat('#c9853a', { roughness: .1, transparent: true, opacity: .3, clearcoat: 1, side: THREE.DoubleSide });
    const corps = tour([[0, -1.25], [.72, -1.25], [.76, -1.15], [.5, -1.02], [.34, -.86], [.62, -.7], [.7, -.55], [.56, -.42], [.3, -.36], [0, -.36]], laiton);
    const globe = souffle([[.3, -.36], [.62, -.1], [.74, .2], [.64, .52], [.4, .78], [.3, .98]], verre);
    const chapeau = tour([[.33, .96], [.44, .98], [.36, 1.1], [.18, 1.24], [.1, 1.36], [0, 1.4]], laiton);
    const cage = groupe(...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU, d = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; return tube([d(.52, -.5), d(.8, .0), d(.8, .35), d(.5, .85), d(.36, 1.02)], .026, laiton); }));
    const anse = tube([[-.42, .98, 0], [-.55, 1.5, 0], [0, 1.86, 0], [.55, 1.5, 0], [.42, .98, 0]], .035, laiton);
    const flamme = souffle([[0, -.32], [.14, -.18], [.16, .02], [.08, .28], [0, .56]], new THREE.MeshBasicMaterial({ color: '#ffd98a', toneMapped: false }));
    return groupe(corps, globe, chapeau, cage, anse, flamme, halo('#ff9a30', 2.6, 0, .1, .1, .95), point('#ff9a3c', 14, 0, .1, .1));
  },
  'sceau-reine'() {
    const s = sceau(1.15, .16, metal(OR), (c) => {
      c.strokeStyle = '#ddd'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 214, 0, TAU); c.stroke();
      for (let i = 0; i < 24; i += 1) { c.rotate(TAU / 24); c.fillStyle = '#ccc'; c.fillRect(-4, 182, 8, 20); }
      c.fillStyle = '#eee'; c.beginPath(); c.moveTo(-120, 70); c.lineTo(-138, -60); c.lineTo(-68, 0); c.lineTo(0, -110); c.lineTo(68, 0); c.lineTo(138, -60); c.lineTo(120, 70); c.closePath(); c.fill();
      c.fillRect(-120, 84, 240, 24); [[-138, -74], [0, -128], [138, -74]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 16, 0, TAU); c.fill(); });
      c.fillStyle = '#444'; [-60, 0, 60].forEach((x) => { c.beginPath(); c.arc(x, 44, 12, 0, TAU); c.fill(); });
    });
    s.position.y = -.35;
    const corde = mat('#7c1622', { roughness: 1, bumpMap: usure(100, 128, 3), bumpScale: 3 });
    return groupe(s, maille(new THREE.TorusGeometry(.17, .05, 14, 40), metal(OR), 0, .9, 0), tube([[0, .98, .05], [-.3, 1.3, .1], [-.1, 1.62, 0], [.3, 1.4, -.1], [.02, .98, -.05]], .055, corde), tube([[.02, 1, 0], [.5, .9, .28], [.86, .3, .3], [.8, -.5, .32]], .05, corde));
  },
  aiguille() {
    const bronze = metal('#a97a3e'), forme = new THREE.Shape();
    forme.moveTo(0, 1.75); forme.quadraticCurveTo(.1, .8, .34, .1); forme.quadraticCurveTo(.12, -.1, .13, -.6); forme.lineTo(.1, -1.1); forme.lineTo(-.1, -1.1); forme.lineTo(-.13, -.6); forme.quadraticCurveTo(-.12, -.1, -.34, .1); forme.quadraticCurveTo(-.1, .8, 0, 1.75);
    const trou = new THREE.Path(); trou.moveTo(0, .95); trou.quadraticCurveTo(.05, .5, .13, .22); trou.quadraticCurveTo(0, .1, -.13, .22); trou.quadraticCurveTo(-.05, .5, 0, .95); forme.holes.push(trou);
    const lame = maille(new THREE.ExtrudeGeometry(forme, { depth: .07, bevelEnabled: true, bevelSize: .035, bevelThickness: .045, bevelSegments: 4, curveSegments: 30 }), bronze, 0, 0, -.035);
    const soleil = groupe(maille(new THREE.TorusGeometry(.3, .06, 16, 60), bronze), maille(new THREE.SphereGeometry(.15, 30, 20), metal(OR)), ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, r = maille(new THREE.ConeGeometry(.055, .24, 8), bronze, Math.cos(a) * .46, Math.sin(a) * .46, 0); r.rotation.z = a - Math.PI / 2; return r; }));
    soleil.position.y = -1.4;
    const sable = mat('#d8a860', { roughness: 1 });
    const grains = groupe(...Array.from({ length: 90 }, () => { const y = -1.1 + hasard() * 1.3; return maille(new THREE.SphereGeometry(.012 + hasard() * .016, 6, 5), sable, (hasard() - .5) * .22, y, .09); }));
    const g = groupe(lame, soleil, grains); g.rotation.z = -.55; return groupe(g);
  },
  conque() {
    const pas = 260, tours = 5.2, cotes = 48, positions = [], couleurs = [], indices = [], a1 = new THREE.Color('#041a22'), a2 = new THREE.Color('#1f6f70'), a3 = new THREE.Color('#8f8567'), teinte = new THREE.Color();
    for (let i = 0; i <= pas; i += 1) {
      const t = i / pas, angle = t * tours * TAU, r = .035 * Math.exp(t * 3.05), centre = r * .92, y = 1.55 - Math.exp(t * 3.05) * .098;
      for (let j = 0; j <= cotes; j += 1) {
        const b = j / cotes * TAU, bosse = 1 + .09 * Math.max(0, Math.cos(angle * 3.5)) ** 3 * Math.max(0, Math.sin(b + .4)) * 3 + .02 * Math.sin(b * 16);
        const x = centre + Math.cos(b) * r * bosse, h = y + Math.sin(b) * r * 1.35 * bosse;
        positions.push(Math.cos(angle) * x, h, Math.sin(angle) * x);
        const n = fractal(x * 5, h * 5, angle); teinte.copy(a1).lerp(a2, Math.min(1, Math.max(0, .42 + n * .7))).lerp(a3, Math.max(0, Math.cos(angle * 3.5)) ** 4 * .5);
        couleurs.push(teinte.r, teinte.g, teinte.b);
        if (i < pas && j < cotes) { const q = i * (cotes + 1) + j; indices.push(q, q + 1, q + cotes + 1, q + 1, q + cotes + 2, q + cotes + 1); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(couleurs, 3)); g.setIndex(indices); g.computeVertexNormals();
    const coque = maille(g, mat('#ffffff', { vertexColors: true, roughness: .38, clearcoat: .6, clearcoatRoughness: .3, side: THREE.DoubleSide, iridescence: .5 }));
    coque.rotation.y = .75;
    const fin = tours * TAU, r = .035 * Math.exp(3.05), bouche = new THREE.Vector3(Math.cos(fin - .12) * r * .9, 1.55 - Math.exp(3.05) * .098, Math.sin(fin - .12) * r * .9).applyAxisAngle(new THREE.Vector3(0, 1, 0), .75);
    const o = groupe(coque, halo('#5ffff0', 1.5, bouche.x, bouche.y, bouche.z + .05, .55), point('#46f5e6', 9, bouche.x, bouche.y, bouche.z));
    o.rotation.z = .3; return groupe(o);
  },
  carte() {
    const papier = peindre(768, 512, (c, l, h) => {
      vieuxPapier(c, l, h); c.strokeStyle = '#4a2b14'; c.fillStyle = '#6b451f55'; c.lineWidth = 5; c.lineJoin = 'round';
      const cote = (points) => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x + hasard() * 12, y + hasard() * 12) : c.moveTo(x, y))); c.stroke(); };
      c.beginPath(); c.moveTo(80, 60); for (let i = 0; i <= 90; i += 1) { const t = i / 90; c.lineTo(120 + t * 110 + 95 * fractal(t * 5, 2, 1) + 26 * fractal(t * 22, 6, 1), 60 + t * 400); } c.lineTo(60, 460); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); for (let i = 0; i < 60; i += 1) { const a = i / 60 * TAU, d = 1 + .5 * fractal(Math.cos(a) * 2 + 5, Math.sin(a) * 2, 3); c.lineTo(550 + Math.cos(a) * 92 * d, 170 + Math.sin(a) * 52 * d); } c.closePath(); c.fill(); c.stroke();
      for (let i = 0; i < 9; i += 1) { const x = 300 + hasard() * 150, y = 90 + hasard() * 300; cote([[x, y], [x + 12, y - 26], [x + 26, y]]); }
      c.strokeStyle = '#8f1d16'; c.lineWidth = 7; c.setLineDash([20, 14]); c.beginPath(); c.moveTo(250, 400); c.bezierCurveTo(420, 460, 430, 260, 540, 210); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#2c170a'; c.lineWidth = 8; sablierPeint(c, 610, 410, 26);
      c.lineWidth = 3; c.beginPath(); c.arc(470, 400, 42, 0, TAU); c.stroke(); for (let i = 0; i < 8; i += 1) cote([[470, 400], [470 + Math.cos(i * TAU / 8) * 56, 400 + Math.sin(i * TAU / 8) * 56]]);
    });
    const f = feuille(3.2, 2.1, papier, (x, y) => { const b = Math.max(0, Math.abs(x) - 1.05), s = Math.sign(x), a = b / .2; return b > 0 ? [s * (1.05 + Math.sin(a) * .2), y + .03 * Math.sin(x * 4), .2 - Math.cos(a) * .2 + .05 * Math.sin(y * 2)] : [x, y + .03 * Math.sin(x * 4), .05 * Math.sin(y * 2) + .04 * Math.sin(x * 3)]; });
    f.rotation.set(-.22, -.25, .12); return groupe(f);
  },
  'sceau-hivers'() {
    const s = sceau(1.25, .17, metal('#76818d', { roughness: .7 }), (c) => {
      c.strokeStyle = '#e8e8e8'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 216, 0, TAU); c.stroke();
      for (let i = 0; i < 9; i += 1) { c.rotate(TAU / 9); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -180); [70, 110, 148].forEach((y, k) => { const t = 40 - k * 9; c.moveTo(-t, -y - t * .8); c.lineTo(0, -y); c.lineTo(t, -y - t * .8); }); c.stroke(); }
      c.fillStyle = '#eee'; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill();
    });
    const glace = mat('#bfe6ff', { roughness: .12, transparent: true, opacity: .72, clearcoat: 1, emissive: '#2f6f9c', emissiveIntensity: .25, flatShading: true });
    const eclats = Array.from({ length: 34 }, (_, i) => { const a = -2.7 + (i / 34) * 2.6 + hasard() * .2, l = .16 + hasard() * .42, g = maille(new THREE.ConeGeometry(.045 + hasard() * .06, l, 5), glace, Math.cos(a) * 1.22, Math.sin(a) * 1.22, (hasard() - .4) * .3); g.rotation.z = Math.PI + (hasard() - .5) * .25; g.position.y -= l * .4; return g; });
    const givre = Array.from({ length: 60 }, () => { const a = hasard() * TAU, r = 1 + hasard() * .25; return maille(eroder(new THREE.IcosahedronGeometry(.03 + hasard() * .06, 1), .5, 9), glace, Math.cos(a) * r, Math.sin(a) * r, .14); });
    return groupe(s, ...eclats, ...givre, point('#8fd0ff', 6, -1, 1, 2));
  },
  braise() {
    const g = new THREE.IcosahedronGeometry(1.15, 40), p = g.attributes.position, couleurs = [], v = new THREE.Vector3(), noir = new THREE.Color('#17110f'), rouge = new THREE.Color('#c22a06'), jaune = new THREE.Color('#ffce62'), t = new THREE.Color();
    const lueurs = [];
    for (let i = 0; i < p.count; i += 1) {
      v.fromBufferAttribute(p, i); const n = v.clone().normalize();
      const faille = Math.abs(bruit3(n.x * 2.3 + 4, n.y * 2.3, n.z * 2.3) + .35 * bruit3(n.x * 6, n.y * 6 + 2, n.z * 6)), chaud = Math.max(0, 1 - faille / .13);
      v.multiplyScalar(1 + .24 * fractal(n.x * 1.7, n.y * 1.7, n.z * 1.7) + .05 * bruit3(n.x * 12, n.y * 12, n.z * 12) - chaud * .09); v.y *= .92;
      p.setXYZ(i, v.x, v.y, v.z); t.copy(noir).lerp(rouge, Math.min(1, chaud * 1.7)).lerp(jaune, Math.max(0, chaud * 1.5 - .6)); couleurs.push(t.r, t.g, t.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(couleurs, 3)); g.computeVertexNormals();
    const m = mat('#ffffff', { vertexColors: true, roughness: .95 });
    m.onBeforeCompile = (shader) => { shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * smoothstep(.05, .5, vColor.r) * 2.6;'); };
    for (let i = 0; i < 26; i += 1) { const a = hasard() * TAU, r = .9 + hasard() * .6; lueurs.push(halo('#ffb14a', .06 + hasard() * .1, Math.cos(a) * r, .3 + hasard() * 1.4, .4, 1)); }
    return groupe(halo('#ff5a14', 4, 0, 0, -1, .6), maille(g, m), ...lueurs, point('#ff6a1c', 10, 0, 1.3, 1.4));
  },
  empreinte() {
    const releve = peindre(512, 640, (c, l, h) => {
      vieuxPapier(c, l, h, [188, 166, 128]); c.lineCap = 'round';
      for (let i = 0; i < 620; i += 1) { const x = 60 + hasard() * 390, y = 110 + hasard() * 420; c.strokeStyle = `rgba(22,18,18,${.08 + hasard() * .2})`; c.lineWidth = 3 + hasard() * 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + hasard() * 50, y - 34 - hasard() * 30); c.stroke(); }
      c.strokeStyle = '#d9c7a0'; c.lineWidth = 9; let x = 96; for (let i = 0; i < 7; i += 1) { c.beginPath(); c.moveTo(x, 370); c.bezierCurveTo(x + 6, 250 + hasard() * 60, x + 40, 260, x + 28 + hasard() * 18, 350 + hasard() * 40); c.stroke(); x += 46; }
      c.lineWidth = 4; for (let i = 0; i < 26; i += 1) { const y = 270 + hasard() * 110; c.beginPath(); c.moveTo(80 + hasard() * 70, y); c.lineTo(330 + hasard() * 110, y - 40 + hasard() * 80); c.stroke(); }
      c.lineWidth = 6; sablierPeint(c, 256, 480, 22);
    });
    const ebene = mat('#1d1512', { roughness: .45, clearcoat: .5, bumpMap: usure(120, 128, 2), bumpScale: 2 }), or = metal(OR);
    const f = feuille(2, 2.5, releve, (x, y) => [x, y, .06 + .05 * Math.sin(x * 2 + y * 1.5)]);
    const montant = (l, h, x, y) => maille(new THREE.BoxGeometry(l, h, .2), ebene, x, y, 0);
    const coins = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const m = maille(new THREE.CylinderGeometry(.2, .24, .26, 6), or, x * 1.06, y * 1.32, 0); m.rotation.x = Math.PI / 2; return m; });
    const o = groupe(f, maille(new THREE.BoxGeometry(2.1, 2.6, .05), ebene, 0, 0, -.06), montant(.18, 2.8, -1.06, 0), montant(.18, 2.8, 1.06, 0), montant(2.3, .18, 0, 1.32), montant(2.3, .18, 0, -1.32), ...coins);
    o.rotation.set(-.08, -.42, .06); return groupe(o);
  },
  plume() {
    const texture = peindre(256, 1024, (c, l, h) => {
      c.lineCap = 'round';
      for (const cote of [-1, 1]) for (let i = 0; i < 520; i += 1) {
        const t = i / 520, y = 40 + t * 760, large = (cote < 0 ? 84 : 112) * Math.sin(Math.min(1, t * 2.4 + .08) * Math.PI / 2) * (t > .86 ? 1 - (t - .86) * 4.5 : 1) * (hasard() < .02 ? .55 : .94 + hasard() * .06);
        if (Math.abs(t - .55) < .012 || (cote > 0 && Math.abs(t - .34) < .01)) continue;
        const givre = Math.max(0, 1 - t * 4.2), v = 5 + hasard() * 12;
        c.strokeStyle = `rgb(${v + givre * 170},${v + 6 + givre * 185},${v + 20 + givre * 195})`; c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(128, y + 34); c.quadraticCurveTo(128 + cote * large * .5, y + 6, 128 + cote * large, y - 42 * Math.min(1, t * 6)); c.stroke();
      }
      for (let i = 0; i < 70; i += 1) { c.strokeStyle = '#50545f'; c.lineWidth = 1.5; const y = 800 + hasard() * 80, s = hasard() < .5 ? -1 : 1; c.beginPath(); c.moveTo(128, y); c.quadraticCurveTo(128 + s * 30, y - 6, 128 + s * (30 + hasard() * 36), y + 24 - hasard() * 40); c.stroke(); }
    });
    const courbe = (y) => .32 * Math.sin((y + 1.8) * .55), f = feuille(1.05, 3.7, texture, (x, y) => [x + courbe(y), y, -Math.abs(x) * .28 + .1 * Math.sin(y * 1.4)], { alphaTest: .25, roughness: .62, envMapIntensity: .5 });
    const tige = tube([-1.95, -1.3, -.6, .1, .8, 1.4, 1.68].map((y) => [courbe(y), y, .1 * Math.sin(y * 1.4) + .02]), .026, mat('#c9c3b5', { roughness: .4 }));
    const o = groupe(f, tige); o.rotation.set(-.1, .1, -.62); return groupe(o, point('#a9c9ff', 3, -1.5, 1.5, 2));
  },
  grain() {
    const or = metal('#a8793a'), anneau = maille(new THREE.TorusGeometry(1.25, .1, 20, 100), or), graduations = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU, m = maille(new THREE.BoxGeometry(.035, i % 6 ? .12 : .26, .24), or, Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0); m.rotation.z = a - Math.PI / 2; return m; });
    const verre = mat('#6f7fae', { roughness: .05, transparent: true, opacity: .2, clearcoat: 1, side: THREE.DoubleSide });
    const ampoule = souffle([[.6, -.98], [.62, -.7], [.42, -.34], [.09, -.05], [.09, .05], [.42, .34], [.62, .7], [.6, .98]], verre);
    const socles = [-1.04, 1.04].map((y) => maille(new THREE.CylinderGeometry(.66, .66, .1, 48), or, 0, y, 0));
    const montants = [0, 1, 2].map((i) => { const a = i / 3 * TAU + .5; return maille(new THREE.CylinderGeometry(.035, .035, 2.05, 12), or, Math.cos(a) * .62, 0, Math.sin(a) * .62); });
    const sable = tour([[0, .36], [.3, .4], [.5, .62], [.4, .66], [0, .7]], mat('#c28f45', { roughness: 1, bumpMap: usure(120, 128, 4), bumpScale: 3 }));
    const grain = maille(eroder(new THREE.IcosahedronGeometry(.1, 3), .3, 6), new THREE.MeshBasicMaterial({ color: '#fff6d0' }), 0, -.36, 0);
    const o = groupe(anneau, ...graduations, ampoule, ...socles, ...montants, sable, grain, halo('#ffc04a', 1.7, 0, -.36, .3, .95), point('#ffbe50', 9, 0, -.36, .4));
    o.rotation.set(.1, -.45, .16); return groupe(o);
  },
  cle() {
    const or = metal(OR), fer = metal(FER), d = (y) => tour([[0, -.07], [.2, -.07], [.24, 0], [.2, .07], [0, .07]], or).translateY(y);
    const tige = maille(new THREE.CylinderGeometry(.09, .1, 1.9, 28), fer, 0, -.62, 0);
    const panneton = new THREE.Shape(); [[0, 0], [.62, 0], [.62, -.2], [.44, -.2], [.44, -.32], [.66, -.32], [.66, -.56], [.4, -.56], [.4, -.44], [.24, -.44], [.24, -.62], [0, -.62]].forEach(([x, y], i) => (i ? panneton.lineTo(x, y) : panneton.moveTo(x, y)));
    const dents = maille(new THREE.ExtrudeGeometry(panneton, { depth: .1, bevelEnabled: true, bevelSize: .02, bevelThickness: .02 }), fer, .05, -.86, -.05);
    const cadre = [-1, 1].map((s) => tube([[s * .56, 1.62, 0], [s * .5, 1.36, 0], [s * .1, .98, 0], [s * .5, .6, 0], [s * .56, .34, 0]], .065, or));
    const barres = [1.66, .3].map((y) => maille(new THREE.CapsuleGeometry(.085, 1.15, 8, 20), or, 0, y, 0)); barres.forEach((b) => { b.rotation.z = Math.PI / 2; });
    const verre = souffle([[.42, -.6], [.4, -.4], [.06, 0], [.4, .4], [.42, .6]], mat('#7a68a8', { roughness: .06, transparent: true, opacity: .24, clearcoat: 1, side: THREE.DoubleSide })).translateY(.98);
    const sable = tour([[0, -.58], [.4, -.58], [.38, -.42], [0, -.26]], mat('#e9b04c', { emissive: '#c56a10', emissiveIntensity: .9 })).translateY(.98);
    const o = groupe(tige, dents, ...cadre, ...barres, verre, sable, d(.24), d(.06), d(-1.6), maille(new THREE.SphereGeometry(.12, 20, 14), or, 0, 1.84, 0), halo('#ffb347', 1.1, 0, .6, .3, .5), point('#ffb347', 5, 0, .7, .7));
    o.rotation.set(0, -.3, .62); return groupe(o);
  },
  regle() {
    const roche = mat('#55505a', { roughness: .95, bumpMap: usure(150, 128, 2.4), bumpScale: 5 }), or = metal('#e0a94c', { emissive: '#8a4a08', emissiveIntensity: .55 });
    const forme = new THREE.Shape(); forme.moveTo(-1.05, -1.45); forme.lineTo(1.05, -1.45); forme.lineTo(1.05, .7); forme.quadraticCurveTo(1.05, 1.6, 0, 1.6); forme.quadraticCurveTo(-1.05, 1.6, -1.05, .7); forme.closePath();
    const pierre = maille(new THREE.ExtrudeGeometry(forme, { depth: .26, bevelEnabled: true, bevelSize: .09, bevelThickness: .08, bevelSegments: 3, curveSegments: 24 }), roche, 0, 0, -.32);
    roche.bumpMap.repeat.set(.5, .5);
    const terres = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU + .26; return [Math.cos(a) * .76, .28 + Math.sin(a) * .76]; });
    const points = terres.map(([x, y]) => maille(new THREE.SphereGeometry(.085, 24, 16), or, x, y, .05));
    const routes = [[0, 5], [1, 8], [2, 10], [3, 7], [4, 9], [6, 11]].map(([a, b]) => tube([[...terres[a], .03], [0, .28, .07], [...terres[b], .03]], .018, or));
    const lueurs = terres.map(([x, y]) => halo('#ffc765', .42, x, y, .16, .6));
    const lignes = [-.86, -1.06, -1.26].map((y, i) => maille(new THREE.BoxGeometry(1.4 - i * .3, .045, .05), or, 0, y, .03));
    const o = groupe(pierre, maille(new THREE.TorusGeometry(.94, .035, 12, 80), or, 0, .28, .03), maille(new THREE.OctahedronGeometry(.15), or, 0, .28, .1), ...points, ...routes, ...lignes, ...lueurs, halo('#ffd98a', 1.1, 0, .28, .3, .6));
    o.rotation.set(-.06, -.38, .03); return groupe(o);
  },
};

export function rendreObjet(id, taille = 512) {
  graine = 7;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(taille, taille); renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), objet = MODELES[id]();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .42;
  // Une lumière chaude de torche, un contre-jour froid : le clair-obscur des reliques.
  const cle = new THREE.DirectionalLight('#ffd9a0', 4.2); cle.position.set(-3, 4, 4); cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048); cle.shadow.bias = -.0006; cle.shadow.normalBias = .02; cle.shadow.radius = 5;
  Object.assign(cle.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5 });
  const contre = new THREE.DirectionalLight('#7fa6ff', 3.4); contre.position.set(3.5, 1.5, -3);
  scene.add(objet, cle, contre);
  // Cadrage : l'objet solide remplit l'image, son halo peut déborder.
  const boite = new THREE.Box3(); objet.updateMatrixWorld(true);
  objet.traverse((o) => { if (o.isMesh) boite.expandByObject(o, true); });
  const centre = boite.getCenter(new THREE.Vector3()), t = boite.getSize(new THREE.Vector3());
  objet.position.sub(centre);
  const camera = new THREE.PerspectiveCamera(24, 1, .1, 50), demi = Math.max(t.x, t.y) / 2 * 1.08;
  camera.position.set(0, .15, demi / Math.tan(12 * Math.PI / 180) + t.z / 2); camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
  const image = document.createElement('canvas'); image.width = image.height = taille / 2;
  const c = image.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(renderer.domElement, 0, 0, taille / 2, taille / 2);
  renderer.dispose(); renderer.forceContextLoss();
  return image.toDataURL('image/webp', .9);
}
