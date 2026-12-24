/**
 * Les Abysses phosphorescentes, animées par la carte graphique dans la scène 3D.
 *
 * - les algues et les anémones ondulent sur place ;
 * - tout ce qui est peint en cyan vif (anémones, fissures, sceau du Léviathan)
 *   respire, puis s'allume au passage d'une onde partie du sceau ;
 * - la lumière de la surface dessine des reflets mouvants sur les dalles ;
 * - une brume luminescente dérive dans les deux fosses latérales.
 *
 * Les pierres et le sol ne bougent pas. Les zones viennent de
 * `rpgDecorsAnimes.js` (repère 1200×800).
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Durée (s) entre deux ondes lumineuses parties du sceau. */
export const ABYSSE_ONDE = 9;

/** Rouge : ce qui ondule. Bleu : les fosses. */
function masqueAbysse({ algues, anemones, fosses }) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR / 2;
  canvas.height = HAUTEUR / 2;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(0.5, 0.5);
  context.globalCompositeOperation = 'lighter';
  const tache = (x, y, rx, ry, force) => {
    const degrade = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    degrade.addColorStop(0, `rgba(255, 0, 0, ${force})`);
    degrade.addColorStop(0.55, `rgba(255, 0, 0, ${force * 0.75})`);
    degrade.addColorStop(1, 'rgba(255, 0, 0, 0)');
    context.save();
    context.translate(x, y);
    context.scale(rx, ry);
    context.fillStyle = degrade;
    context.fillRect(-1, -1, 2, 2);
    context.restore();
  };
  algues.forEach(([x, y, rx, ry]) => tache(x, y, rx, ry, 1));
  anemones.forEach(([x, y, r]) => tache(x, y, r, r, 0.6));
  context.lineJoin = 'round';
  for (const contour of fosses) {
    const trace = new Path2D(contour);
    context.fillStyle = 'rgba(0, 0, 255, .4)';
    context.fill(trace);
    // Bord adouci : la brume s'efface vers les récifs.
    context.save();
    context.clip(trace);
    context.strokeStyle = 'rgba(0, 0, 255, .1)';
    context.globalCompositeOperation = 'difference';
    for (const largeur of [60, 42, 26, 12]) { context.lineWidth = largeur; context.stroke(trace); }
    context.restore();
  }
  return new THREE.CanvasTexture(canvas);
}

const DECLARATIONS = /* glsl */`
uniform sampler2D abysseMasque;
uniform float abysseTemps;
uniform vec2 abysseSceau;
vec3 abysseLueur = vec3(0.0);
float abysseHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float abysseBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(abysseHasard(i), abysseHasard(i + vec2(1.0, 0.0)), f.x),
    mix(abysseHasard(i + vec2(0.0, 1.0)), abysseHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
// Les reflets de la surface : quatre ondes repliées l'une dans l'autre.
float abysseReflets(vec2 p, float t) {
  p -= 250.0;
  vec2 q = p;
  float c = 1.0;
  for (int n = 0; n < 4; n++) {
    float vitesse = t * (1.0 - 3.5 / float(n + 1));
    q = p + vec2(cos(vitesse - q.x) + sin(vitesse + q.y), sin(vitesse - q.y) + cos(vitesse + q.x));
    c += 1.0 / length(vec2(p.x * 0.005 / sin(q.x + vitesse), p.y * 0.005 / cos(q.y + vitesse)));
  }
  return clamp(pow(abs(1.17 - pow(c / 4.0, 1.4)), 8.0), 0.0, 1.0);
}
`;

const COULEUR = /* glsl */`
vec3 abysseZone = texture2D(abysseMasque, vMapUv).rgb;
float t = abysseTemps;
vec2 plan = vMapUv * vec2(1.5, 1.0);
vec2 balance = vec2(sin(t * 1.15 + plan.y * 11.0 + plan.x * 5.0), 0.7 * cos(t * 0.9 + plan.x * 13.0)) * 0.0075
  + vec2(sin(t * 2.3 + plan.x * 31.0), cos(t * 2.0 + plan.y * 27.0)) * 0.0016;
vec4 abysseCouleur = texture2D(map, vMapUv + balance * abysseZone.r * vec2(0.8, 1.2));
// Le cyan peint s'allume ; la racine ramène aux valeurs vues à l'écran.
vec3 vu = sqrt(abysseCouleur.rgb);
float cyan = smoothstep(0.13, 0.32, min(vu.g, vu.b) - vu.r);
float loin = distance(plan, abysseSceau);
float rayon = fract(t / ${ABYSSE_ONDE.toFixed(1)}) * 1.5;
float onde = exp(-pow((loin - rayon) * 9.0, 2.0)) * (1.0 - smoothstep(0.7, 1.35, rayon));
float souffle = 0.5 + 0.5 * sin(t * 0.9 + abysseBruit(plan * 6.0) * 6.28);
abysseLueur += vec3(0.16, 0.85, 0.9) * cyan * (0.06 + 0.32 * souffle + 0.9 * onde);
// L'onde se devine aussi, très légère, sur la pierre qu'elle traverse.
abysseLueur += vec3(0.006, 0.04, 0.045) * onde * (1.0 - abysseZone.b);
float reflets = abysseReflets(plan * 11.0, t * 0.5);
abysseCouleur.rgb *= 0.94 + 0.55 * reflets * (1.0 - abysseZone.b);
if (abysseZone.b > 0.004) {
  float brume = abysseBruit(plan * vec2(5.0, 4.0) + vec2(t * 0.09, -t * 0.16)) * 0.65
    + abysseBruit(plan * 11.0 + vec2(-t * 0.13, -t * 0.24)) * 0.35;
  abysseLueur += vec3(0.01, 0.12, 0.18) * smoothstep(0.42, 0.85, brume) * min(1.0, abysseZone.b * 2.5) * (0.7 + 0.3 * souffle);
}
diffuseColor *= abysseCouleur;
`;

/** Branche la vie des Abysses sur la matière de la table. */
export function installerAbysseVivant(material, zones) {
  const masque = masqueAbysse(zones);
  const [x, y] = zones.sceau;
  const uniforms = {
    abysseMasque: { value: masque }, abysseTemps: { value: 0 },
    // Repère texture à l'échelle de la hauteur : v monte, l'image descend.
    abysseSceau: { value: new THREE.Vector2((x / LARGEUR) * 1.5, 1 - y / HAUTEUR) },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${DECLARATIONS}`)
      .replace('#include <map_fragment>', COULEUR)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += abysseLueur;');
  };
  material.customProgramCacheKey = () => 'abysse-vivant';
  return {
    animer(temps) { uniforms.abysseTemps.value = temps; },
    dispose() { masque.dispose(); },
  };
}
