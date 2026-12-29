/**
 * Le Cercle des corbeaux, animé par la carte graphique dans la scène 3D.
 *
 * - l'eau noire coule entre les glaces des deux ruisseaux et accroche la lune ;
 * - les pierres de lune du sceau s'éveillent l'une après l'autre ; au bout du
 *   tour, l'œil du corbeau s'allume et un frisson parcourt sa couronne de plumes ;
 * - les plumes tombées tressaillent, les bouleaux et les sapins balancent ;
 * - la poudreuse file au ras de la neige ;
 * - de temps en temps, l'ombre d'un corbeau traverse la clairière.
 *
 * Les zones viennent de `rpgDecorsAnimes.js` (repère 1200×800). Les couleurs
 * du shader sont linéaires.
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Distance (repère 1200×800) et durée (s) d'un cycle de courant. */
export const CORBEAUX_COURSE = 34;
export const CORBEAUX_CYCLE = 4.6;
/** Durée (s) d'un tour des pierres de lune, éveil de l'œil compris. */
export const CORBEAUX_TOUR = 14;
/** Durée (s) entre deux passages de l'ombre, et durée d'un passage. */
export const CORBEAUX_VOL = 24;
export const CORBEAUX_PASSAGE = 5;

/** Blanc dans l'eau, noir ailleurs ; le bord est adouci vers l'intérieur. */
function masqueEau(ruisseaux) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR / 2;
  canvas.height = HAUTEUR / 2;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(0.5, 0.5);
  for (const contour of ruisseaux) {
    const trace = new Path2D(contour);
    context.fillStyle = '#fff';
    context.fill(trace);
    context.strokeStyle = 'rgba(0, 0, 0, .4)';
    for (const largeur of [12, 8, 4]) { context.lineWidth = largeur; context.stroke(trace); }
  }
  return new THREE.CanvasTexture(canvas);
}

const declarations = ({ lunes, plumes, arbres }) => /* glsl */`
uniform sampler2D corbeauxEau;
uniform float corbeauxTemps;
uniform vec3 corbeauxSceau;
uniform vec3 corbeauxOeil;
uniform vec3 corbeauxLunes[${lunes}];
uniform vec4 corbeauxPlumes[${plumes}];
uniform vec4 corbeauxArbres[${arbres}];
uniform float corbeauxPortees[${arbres}];
vec3 corbeauxLueur = vec3(0.0);
float corbeauxHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float corbeauxBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(corbeauxHasard(i), corbeauxHasard(i + vec2(1.0, 0.0)), f.x),
    mix(corbeauxHasard(i + vec2(0.0, 1.0)), corbeauxHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
// Silhouette d'un corbeau en vol : q.x vers le bec, q.y le long des ailes.
float corbeauxSilhouette(vec2 q, float battement) {
  float flou = 0.05;
  float corps = 1.0 - smoothstep(1.0 - flou * 4.0, 1.0 + flou * 4.0, length(q / vec2(0.36, 0.09)));
  float queue = smoothstep(-0.62 - flou, -0.62 + flou, q.x) * smoothstep(-0.2 + flou, -0.2 - flou, q.x)
    * smoothstep(flou, -flou, abs(q.y) - (0.03 + 0.16 * (-0.2 - q.x)));
  float envergure = abs(q.y) / battement;
  float avant = 0.17 + 0.1 * sin(envergure * 3.1) - 0.3 * envergure * envergure;
  float corde = 0.34 * (1.0 - 0.55 * envergure) + 0.035 * sin(envergure * 34.0) * smoothstep(0.55, 0.9, envergure);
  float aile = smoothstep(avant + flou, avant - flou, q.x) * smoothstep(avant - corde - flou, avant - corde + flou, q.x)
    * smoothstep(1.0 + flou, 1.0 - flou, envergure);
  return max(max(corps, queue), aile);
}
`;

// `pos` est le repère 1200×800 de la peinture, y vers le bas.
const couleur = ({ lunes, plumes, arbres }) => /* glsl */`
float t = corbeauxTemps;
const vec2 versUv = vec2(1.0 / ${LARGEUR}.0, -1.0 / ${HAUTEUR}.0);
vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
vec2 bras = pos - corbeauxSceau.xy;
float loin = length(bras);
float eau = texture2D(corbeauxEau, vMapUv).r;
float dehors = smoothstep(corbeauxSceau.z, corbeauxSceau.z + 12.0, loin);
float rafale = corbeauxBruit(vec2(t * 0.35, 4.0));
vec2 ou = vec2(0.0);

// Les arbres : le pied tient, la cime se balance et les rameaux frémissent.
for (int n = 0; n < ${arbres}; n++) {
  vec4 arbre = corbeauxArbres[n];
  float portee = corbeauxPortees[n];
  float libre = smoothstep(portee, portee * 0.7, distance(pos, arbre.zw)) * smoothstep(4.0, portee, distance(pos, arbre.xy));
  if (libre > 0.0) {
    float phase = float(n) * 1.9;
    ou += libre * (0.5 + rafale) * (vec2(3.0, 1.4) * sin(t * 0.9 + phase)
      + vec2(0.9, 0.8) * sin(t * 2.3 + phase + pos.yx * 0.045));
  }
}
// Les plumes tournent autour de leur hampe, prise dans la neige.
for (int n = 0; n < ${plumes}; n++) {
  vec4 plume = corbeauxPlumes[n];
  float libre = smoothstep(32.0, 24.0, distance(pos, plume.xy));
  if (libre > 0.0) {
    float souffle = smoothstep(0.35, 0.8, corbeauxBruit(vec2(t * 0.45 + float(n) * 3.7, 11.0)));
    float angle = libre * (0.05 * sin(t * 1.1 + float(n) * 2.0) + souffle * 0.08 * sin(t * 7.0 + float(n)));
    vec2 hampe = pos - plume.zw;
    ou += vec2(-hampe.y, hampe.x) * angle;
  }
}
vec4 corbeauxCouleur = texture2D(map, vMapUv + ou * dehors * versUv);
if (eau > 0.01) {
  // Deux copies décalées d'une demi-période : le courant avance sans saut.
  float phase = t / ${CORBEAUX_CYCLE.toFixed(1)} + corbeauxBruit(pos * 0.015) * 0.7;
  float a = fract(phase), b = fract(phase + 0.5);
  vec2 remous = (vec2(corbeauxBruit(pos * 0.06 + vec2(0.0, -t * 0.7)), corbeauxBruit(pos * 0.06 + vec2(9.0, -t * 0.6))) - 0.5) * 6.0;
  vec2 course = vec2(0.0, -${CORBEAUX_COURSE.toFixed(1)});
  vec2 versA = vMapUv + (course * (a - 0.5) * eau + remous) * versUv;
  vec2 versB = vMapUv + (course * (b - 0.5) * eau + remous) * versUv;
  // Une copie qui déborde sur la glace rend la main à la peinture.
  vec3 couleA = mix(corbeauxCouleur.rgb, texture2D(map, versA).rgb, texture2D(corbeauxEau, versA).r);
  vec3 couleB = mix(corbeauxCouleur.rgb, texture2D(map, versB).rgb, texture2D(corbeauxEau, versB).r);
  corbeauxCouleur.rgb = mix(corbeauxCouleur.rgb, mix(couleA, couleB, abs(2.0 * a - 1.0)) * vec3(0.72, 0.86, 1.0), eau);
  float ride = corbeauxBruit(vec2(pos.x * 0.22 + remous.x * 0.35, pos.y * 0.07 - t * 1.6));
  float ride2 = corbeauxBruit(vec2(pos.x * 0.34 - 5.0, pos.y * 0.13 - t * 2.4 + remous.y * 0.3));
  float brillance = eau * smoothstep(0.38, 0.85, ride * ride2 * 1.7);
  corbeauxLueur += vec3(0.4, 0.62, 0.85) * brillance * 0.09;
}
float clair = dot(corbeauxCouleur.rgb, vec3(0.3, 0.59, 0.11));
float neige = smoothstep(0.07, 0.17, clair) * (1.0 - eau) * dehors;

// La poudreuse : des voiles étirés filent avec le vent.
vec2 vent = vec2(dot(pos, vec2(0.94, 0.34)), dot(pos, vec2(-0.34, 0.94)));
float voile = corbeauxBruit(vec2(vent.x * 0.009 - t * 0.55, vent.y * 0.05 + 0.6 * sin(vent.x * 0.012 + t * 0.3)))
  * corbeauxBruit(vec2(vent.x * 0.004 - t * 0.2, vent.y * 0.011 + 7.0));
corbeauxLueur += vec3(0.62, 0.78, 1.0) * smoothstep(0.32, 0.7, voile) * (0.3 + 0.7 * neige) * dehors * (0.03 + 0.05 * rafale);
// Quelques cristaux scintillent.
vec2 grain = floor(pos / 5.0);
float eclat = corbeauxHasard(grain);
corbeauxLueur += vec3(0.7, 0.85, 1.0) * neige * step(0.988, eclat) * smoothstep(2.0, 0.4, distance(pos, (grain + 0.5) * 5.0))
  * pow(0.5 + 0.5 * sin(t * (0.8 + fract(eclat * 91.0)) + eclat * 6283.0), 12.0) * 0.5;

// L'ombre d'un corbeau : chaque passage prend un autre chemin.
float vol = floor(t / ${CORBEAUX_VOL.toFixed(1)});
float passage = (t - vol * ${CORBEAUX_VOL.toFixed(1)} - 6.0) / ${CORBEAUX_PASSAGE.toFixed(1)};
if (passage > 0.0 && passage < 1.0) {
  float sens = mod(vol, 2.0) * 2.0 - 1.0;
  float pente = (corbeauxHasard(vec2(vol, 3.0)) - 0.5) * 0.9;
  vec2 cap = normalize(vec2(-sens, pente));
  vec2 oiseau = vec2(600.0, 400.0) + cap * (passage - 0.5) * 1600.0 + vec2(0.0, 26.0 * sin(passage * 6.0));
  vec2 q = pos - oiseau;
  q = vec2(dot(q, cap), dot(q, vec2(-cap.y, cap.x))) / 112.0;
  // Trois battements, puis il plane.
  float bat = 0.86 + 0.14 * sin(passage * 40.0) * smoothstep(0.62, 0.5, passage);
  if (dot(q, q) < 1.7) corbeauxCouleur.rgb *= 1.0 - 0.7 * corbeauxSilhouette(q, bat);
}

if (loin < corbeauxSceau.z + 40.0) {
  float tour = mod(t, ${CORBEAUX_TOUR.toFixed(1)});
  for (int n = 0; n < ${lunes}; n++) {
    vec3 lune = corbeauxLunes[n];
    float depuis = tour - 0.6 - float(n) * 0.95;
    float eveil = smoothstep(0.0, 0.7, depuis) * mix(1.0, 0.0, smoothstep(9.0, 12.6, tour));
    float portee = distance(pos, lune.xy) / lune.z;
    float nacre = 0.75 + 0.5 * corbeauxBruit(pos * 0.12 + vec2(t * 0.3, float(n) * 4.0));
    corbeauxLueur += corbeauxCouleur.rgb * vec3(0.8, 0.95, 1.1) * smoothstep(1.05, 0.85, portee) * (0.08 + 1.1 * eveil) * nacre;
    corbeauxLueur += vec3(0.35, 0.6, 1.0) * (clair + 0.02) * exp(-portee * portee * 0.3) * eveil * 0.5;
  }
  // Le tour bouclé, l'œil s'ouvre et l'onde traverse les plumes.
  float reveil = smoothstep(8.2, 8.8, tour) * smoothstep(12.8, 11.0, tour);
  float iris = distance(pos, corbeauxOeil.xy) / corbeauxOeil.z;
  corbeauxLueur += vec3(0.4, 0.72, 1.0) * (smoothstep(1.0, 0.5, iris) * 0.5 + exp(-iris * iris * 0.25) * 0.09) * reveil;
  float onde = exp(-pow((loin - (tour - 8.6) * 85.0) / 20.0, 2.0)) * step(8.6, tour) * smoothstep(corbeauxSceau.z, corbeauxSceau.z - 40.0, loin);
  corbeauxLueur += vec3(0.5, 0.75, 1.0) * clair * onde * 1.3;
}
diffuseColor *= corbeauxCouleur;
`;

/** Branche l'eau, le sceau, les plumes, le vent et l'ombre sur la matière de la table. */
export function installerCorbeauxVivants(material, zones) {
  const { lunes, plumes, arbres } = zones;
  const masque = masqueEau(zones.ruisseaux);
  const versVecteurs = (liste) => liste.map((zone) => new THREE.Vector4(...zone));
  const uniforms = {
    corbeauxEau: { value: masque },
    corbeauxTemps: { value: 0 },
    corbeauxSceau: { value: new THREE.Vector3(...zones.sceau) },
    corbeauxOeil: { value: new THREE.Vector3(...zones.oeil) },
    corbeauxLunes: { value: lunes.map((lune) => new THREE.Vector3(...lune)) },
    corbeauxPlumes: { value: versVecteurs(plumes) },
    corbeauxArbres: { value: arbres.map((arbre) => new THREE.Vector4(...arbre.slice(0, 4))) },
    corbeauxPortees: { value: arbres.map((arbre) => arbre[4]) },
  };
  const tailles = { lunes: lunes.length, plumes: plumes.length, arbres: arbres.length };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${declarations(tailles)}`)
      .replace('#include <map_fragment>', couleur(tailles))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += corbeauxLueur;');
  };
  material.customProgramCacheKey = () => `corbeaux-vivants-${Object.values(tailles).join('-')}`;
  return {
    animer(temps) { uniforms.corbeauxTemps.value = temps; },
    dispose() { masque.dispose(); },
  };
}
