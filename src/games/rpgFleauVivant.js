/**
 * La Cour du Fléau, animée par la carte graphique dans la scène 3D.
 *
 * - la lave avance sous sa croûte noire dans les deux tranchées, des bouffées
 *   de chaleur la parcourent ;
 * - l'éclipse du sceau tourne lentement, sa couronne bat et envoie des ondes
 *   rouges dans les rainures jusqu'aux grenats ;
 * - les bannières déchirées ondulent, les ronces frissonnent ;
 * - les braises des deux braseros couvent.
 *
 * Les zones viennent de `rpgDecorsAnimes.js` (repère 1200×800). Les couleurs
 * du shader sont linéaires.
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Distance (repère 1200×800) et durée (s) d'un cycle de coulée. */
export const FLEAU_COURSE = 18;
export const FLEAU_CYCLE = 9;
/** Durée (s) entre deux battements de la couronne. */
export const FLEAU_BATTEMENT = 6;

const declarations = (bannieres, braseros, grenats) => /* glsl */`
uniform float fleauTemps;
uniform vec3 fleauEclipse;
uniform vec4 fleauTranchees;
uniform vec4 fleauBannieres[${bannieres}];
uniform vec3 fleauBraseros[${braseros}];
uniform vec3 fleauGrenats[${grenats}];
vec3 fleauLueur = vec3(0.0);
float fleauHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float fleauBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(fleauHasard(i), fleauHasard(i + vec2(1.0, 0.0)), f.x),
    mix(fleauHasard(i + vec2(0.0, 1.0)), fleauHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
`;

// `pos` est le repère 1200×800 de la peinture, y vers le bas.
const couleur = (bannieres, braseros, grenats) => /* glsl */`
float t = fleauTemps;
const vec2 versUv = vec2(1.0 / ${LARGEUR}.0, -1.0 / ${HAUTEUR}.0);
vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
vec2 bras = pos - fleauEclipse.xy;
float loin = length(bras);
vec2 ou = vec2(0.0);

// Les tranchées : fondu contre la pierre et les pointes de fer.
float lave = max(smoothstep(0.0, 7.0, pos.x - fleauTranchees.x) * smoothstep(0.0, 7.0, fleauTranchees.y - pos.x),
  smoothstep(0.0, 7.0, pos.x - fleauTranchees.z) * smoothstep(0.0, 7.0, fleauTranchees.w - pos.x));

// Les bannières : l'onde part de la hampe et grandit vers les lambeaux.
float pli = 0.0;
for (int n = 0; n < ${bannieres}; n++) {
  vec4 toile = fleauBannieres[n];
  vec2 loinHampe = pos - toile.xy;
  float part = dot(loinHampe, vec2(sign(toile.z), 0.0)) / abs(toile.z);
  if (part > 0.0 && part < 1.1 && abs(loinHampe.y - part * toile.w) < 75.0) {
    float libre = smoothstep(0.02, 0.8, part) * smoothstep(1.1, 0.95, part) * smoothstep(75.0, 55.0, abs(loinHampe.y - part * toile.w));
    float onde = part * 9.0 - t * 2.1 + float(n) * 2.0 + loinHampe.y * 0.02;
    ou += libre * (vec2(0.8, 3.4) * sin(onde) + vec2(1.4, 0.8) * sin(onde * 1.7 + 1.0));
    pli += libre * cos(onde);
  }
}
// Les ronces des quatre coins tremblent à peine.
float coin = smoothstep(250.0, 120.0, length(vec2(455.0 - abs(pos.x - 600.0), 400.0 - abs(pos.y - 400.0))));
ou += coin * (1.0 - lave) * smoothstep(0.0, 14.0, 455.0 - abs(pos.x - 600.0)) * vec2(1.0, 0.6) * (sin(t * 1.1 + pos.y * 0.03) + 0.5 * sin(t * 2.7 + pos.x * 0.06));

// L'éclipse tourne : l'ombre fait le tour du disque.
float disque = smoothstep(fleauEclipse.z, fleauEclipse.z - 1.5, loin);
vec4 fleauCouleur = texture2D(map, vMapUv + ou * (1.0 - disque) * versUv);
if (disque > 0.0) {
  float angle = t * 0.07;
  float c = cos(angle), s = sin(angle);
  vec2 tourne = vec2(c * bras.x + s * bras.y, c * bras.y - s * bras.x);
  fleauCouleur = mix(fleauCouleur, texture2D(map, vMapUv + (tourne - bras) * versUv), disque);
}
if (lave > 0.01) {
  // Deux copies décalées d'une demi-période : la croûte avance sans saut.
  float phase = t / ${FLEAU_CYCLE.toFixed(1)} + fleauBruit(pos * 0.01) * 0.6;
  float a = fract(phase), b = fract(phase + 0.5);
  vec2 bouillon = (vec2(fleauBruit(pos * 0.05 + vec2(0.0, -t * 0.25)), fleauBruit(pos * 0.05 + vec2(9.0, -t * 0.2))) - 0.5) * 5.0;
  vec2 course = vec2(0.0, -${FLEAU_COURSE.toFixed(1)});
  vec3 couleA = texture2D(map, vMapUv + (course * (a - 0.5) + bouillon) * versUv).rgb;
  vec3 couleB = texture2D(map, vMapUv + (course * (b - 0.5) + bouillon) * versUv).rgb;
  fleauCouleur.rgb = mix(fleauCouleur.rgb, mix(couleA, couleB, abs(2.0 * a - 1.0)), lave);
}
fleauCouleur.rgb *= 1.0 + 0.3 * pli * smoothstep(0.02, 0.08, fleauCouleur.r - fleauCouleur.g);
float clair = dot(fleauCouleur.rgb, vec3(0.3, 0.59, 0.11));
float ardent = smoothstep(0.06, 0.4, fleauCouleur.r - max(fleauCouleur.g, fleauCouleur.b) * 1.5);

// Des bouffées de chaleur descendent les tranchées et rougissent la pierre.
float bouffee = 0.25 + 1.1 * smoothstep(0.35, 0.8, fleauBruit(vec2(floor(pos.x / 600.0) * 7.0, pos.y * 0.009 - t * 0.28)));
float tranchee = max(1.0 - smoothstep(0.0, 70.0, abs(pos.x - 0.5 * (fleauTranchees.x + fleauTranchees.y))),
  1.0 - smoothstep(0.0, 70.0, abs(pos.x - 0.5 * (fleauTranchees.z + fleauTranchees.w))));
fleauLueur += fleauCouleur.rgb * ardent * lave * bouffee * 1.5;
fleauLueur += vec3(1.0, 0.2, 0.06) * (clair + 0.012) * tranchee * bouffee * 0.5;

if (loin < 200.0) {
  // La couronne bat, puis l'onde court dans les rainures.
  float battement = fract(t / ${FLEAU_BATTEMENT.toFixed(1)});
  float front = fleauEclipse.z + battement * 220.0;
  float onde = exp(-pow((loin - front) / 20.0, 2.0)) * smoothstep(1.0, 0.6, battement);
  float couronne = exp(-pow((loin - fleauEclipse.z - 2.0) / 9.0, 2.0)) * (0.5 + 0.5 * exp(-battement * 5.0) + 0.25 * fleauBruit(vec2(atan(bras.y, bras.x) * 3.0, t * 1.4)));
  float rainure = ardent * step(fleauEclipse.z, loin) * smoothstep(182.0, 176.0, loin);
  fleauLueur += fleauCouleur.rgb * rainure * (0.25 + 2.4 * onde);
  fleauLueur += vec3(1.0, 0.16, 0.06) * couronne * (0.12 + ardent * 0.5);
  fleauLueur += vec3(1.0, 0.18, 0.08) * clair * onde * step(fleauEclipse.z, loin) * 0.5;
}
for (int n = 0; n < ${grenats}; n++) {
  vec3 grenat = fleauGrenats[n];
  float portee = distance(pos, grenat.xy) / grenat.z;
  // L'onde les atteint tous ensemble, puis ils refroidissent un à un.
  float depuis = fract(t / ${FLEAU_BATTEMENT.toFixed(1)} - 0.58);
  float eveil = smoothstep(0.0, 0.04, depuis) * exp(-depuis * (3.0 + mod(float(n) * 3.0, 8.0) * 0.8));
  fleauLueur += fleauCouleur.rgb * smoothstep(1.05, 0.85, portee) * smoothstep(0.02, 0.1, fleauCouleur.r - fleauCouleur.g) * (0.2 + 2.2 * eveil);
  fleauLueur += vec3(1.0, 0.1, 0.08) * clair * exp(-portee * portee * 0.4) * eveil * 0.7;
}
for (int n = 0; n < ${braseros}; n++) {
  vec3 brasero = fleauBraseros[n];
  float portee = distance(pos, brasero.xy) / brasero.z;
  float couve = 0.4 + 0.8 * fleauBruit(pos * 0.09 + vec2(t * 0.5, -t * 0.7));
  float vacille = 0.6 + 0.6 * fleauBruit(vec2(t * 2.2 + float(n) * 7.3, float(n) * 5.0));
  fleauLueur += fleauCouleur.rgb * smoothstep(1.0, 0.8, portee) * ardent * couve * 2.6;
  fleauLueur += vec3(1.0, 0.26, 0.09) * clair * exp(-portee * portee * 0.22) * vacille * 0.7;
}
diffuseColor *= fleauCouleur;
`;

/** Branche la lave, l'éclipse, les bannières et les braises sur la matière de la table. */
export function installerFleauVivant(material, zones) {
  const { bannieres, braseros, grenats } = zones;
  const versVecteurs = (liste) => liste.map((zone) => new THREE.Vector3(...zone));
  const uniforms = {
    fleauTemps: { value: 0 },
    fleauEclipse: { value: new THREE.Vector3(...zones.eclipse) },
    fleauTranchees: { value: new THREE.Vector4(...zones.tranchees.flat()) },
    fleauBannieres: { value: bannieres.map((toile) => new THREE.Vector4(...toile)) },
    fleauBraseros: { value: versVecteurs(braseros) },
    fleauGrenats: { value: versVecteurs(grenats) },
  };
  const tailles = [bannieres.length, braseros.length, grenats.length];
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${declarations(...tailles)}`)
      .replace('#include <map_fragment>', couleur(...tailles))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += fleauLueur;');
  };
  material.customProgramCacheKey = () => `fleau-vivant-${tailles.join('-')}`;
  return {
    animer(temps) { uniforms.fleauTemps.value = temps; },
    dispose() {},
  };
}
