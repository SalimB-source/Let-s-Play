/**
 * La mer peinte des plateaux côtiers (Navire Pirate, Ruines de Tipaza), animée
 * par la carte graphique dans la scène 3D.
 *
 * L'eau de la peinture coule dans le sens de la houle, des lames plus claires
 * la traversent et l'écume enfle à leur passage. Les contours viennent de
 * `rpgDecorsAnimes.js` : coque, rochers et canons ne bougent pas. Le calque SVG
 * équivalent ne sert plus que de repli, quand la 3D n'est pas disponible.
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Distance parcourue par l'eau pendant un cycle (repère 1200×800) et sa durée. */
export const MER_COURSE = 58;
export const MER_CYCLE = 5.2;

/** Direction de la houle (unitaire, repère image, y vers le bas). */
export function directionMer({ dx = 0, dy = 130 }) {
  const norme = Math.hypot(dx, dy) || 1;
  return { x: dx / norme, y: dy / norme };
}

/** Blanc dans l'eau, noir ailleurs ; le bord est adouci vers l'intérieur. */
function masqueMer(mers) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR / 2;
  canvas.height = HAUTEUR / 2;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(0.5, 0.5);
  for (const { contour } of mers) {
    const trace = new Path2D(contour);
    context.fillStyle = '#fff';
    context.fill(trace, 'evenodd');
    // Traits noirs translucides sur la côte : l'eau ralentit près du bord.
    context.strokeStyle = 'rgba(0, 0, 0, .34)';
    for (const largeur of [22, 15, 9, 4]) { context.lineWidth = largeur; context.stroke(trace); }
  }
  return new THREE.CanvasTexture(canvas);
}

const DECLARATIONS = /* glsl */`
uniform sampler2D merMasque;
uniform float merTemps;
uniform vec2 merGauche;
uniform vec2 merDroite;
float merForce = 0.0;
float merHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float merBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(merHasard(i), merHasard(i + vec2(1.0, 0.0)), f.x),
    mix(merHasard(i + vec2(0.0, 1.0)), merHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
`;

// Deux copies de l'eau glissent avec une demi-période d'écart ; chacune est
// invisible quand elle se recale : le courant ne saute et ne recule jamais.
const COULEUR = /* glsl */`
vec4 merFixe = texture2D(map, vMapUv);
merForce = texture2D(merMasque, vMapUv).r;
if (merForce > 0.004) {
  vec2 sens = vMapUv.x < 0.5 ? merGauche : merDroite;
  vec2 plan = vMapUv * vec2(1.5, 1.0);
  float grain = merBruit(plan * 5.0);
  float phase = merTemps / ${MER_CYCLE.toFixed(1)} + grain * 0.6;
  float a = fract(phase), b = fract(phase + 0.5);
  vec2 remous = vec2(sin(plan.y * 46.0 + merTemps * 1.9 + grain * 5.0), cos(plan.x * 52.0 - merTemps * 1.6 + grain * 4.0)) * 0.0028;
  vec2 course = sens * vec2(${(MER_COURSE / LARGEUR).toFixed(5)}, ${(MER_COURSE / HAUTEUR).toFixed(5)});
  vec2 uvA = vMapUv + (remous - course * (a - 0.5)) * merForce;
  vec2 uvB = vMapUv + (remous - course * (b - 0.5)) * merForce;
  // Un point pris hors de l'eau (rocher, coque) est remplacé par la peinture.
  vec3 eauA = mix(merFixe.rgb, texture2D(map, uvA).rgb, smoothstep(0.0, 0.25, texture2D(merMasque, uvA).r));
  vec3 eauB = mix(merFixe.rgb, texture2D(map, uvB).rgb, smoothstep(0.0, 0.25, texture2D(merMasque, uvB).r));
  vec3 eau = mix(eauA, eauB, abs(2.0 * a - 1.0));
  // Les lames : des crêtes irrégulières qui avancent et font gonfler l'écume.
  float lame = sin(dot(plan, sens) * 26.0 - merTemps * 1.7 + merBruit(plan * 4.0 + merTemps * 0.1) * 7.0 + merBruit(plan * 13.0) * 2.5);
  float ecume = smoothstep(0.12, 0.5, dot(eau, vec3(0.3, 0.5, 0.2)));
  eau *= 1.0 + lame * (0.17 + 0.2 * ecume);
  eau += vec3(0.012, 0.03, 0.034) * pow(max(lame, 0.0), 3.0);
  merFixe.rgb = mix(merFixe.rgb, eau, smoothstep(0.0, 0.3, merForce));
}
diffuseColor *= merFixe;
`;

/** Branche la mer sur la matière de la table ; renvoie de quoi la faire vivre. */
export function installerMerPeinte(material, mers) {
  const masque = masqueMer(mers);
  // Repère texture : v monte, alors que l'image descend.
  const sens = mers.map(directionMer).map(({ x, y }) => new THREE.Vector2(x, -y));
  const uniforms = {
    merMasque: { value: masque }, merTemps: { value: 0 },
    merGauche: { value: sens[0] }, merDroite: { value: sens[1] ?? sens[0] },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${DECLARATIONS}`)
      .replace('#include <map_fragment>', COULEUR)
      // Le grain gravé dans la peinture ne doit pas rester figé sous les vagues.
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, merForce));');
  };
  material.customProgramCacheKey = () => 'mer-peinte';
  return {
    animer(temps) { uniforms.merTemps.value = temps; },
    dispose() { masque.dispose(); },
  };
}
