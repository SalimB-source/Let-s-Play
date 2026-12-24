/**
 * Le Village Viking, animé par la carte graphique dans la scène 3D.
 *
 * - l'eau du fjord descend des deux côtés et les glaçons flottent ;
 * - les quatre braseros rougeoient et leur lueur danse sur la neige ;
 * - la fumée sort des deux toits et part avec le vent ;
 * - au centre, le drakkar gravé tangue sur ses vagues, et une lueur froide
 *   parcourt les entrelacs d'un bouclier à l'autre ;
 * - la neige scintille.
 *
 * Les toits, les objets et les dalles ne bougent pas. Les zones viennent de
 * `rpgDecorsAnimes.js` (repère 1200×800).
 */
import * as THREE from 'three';
import { penteCourant } from './rpgSablierVivant.js';

const LARGEUR = 1200, HAUTEUR = 800;
/** Distance (repère 1200×800) et durée (s) d'un cycle de courant. */
export const VILLAGE_COURSE = 46;
export const VILLAGE_CYCLE = 5;
/** Durée (s) du tour de la lueur dans les entrelacs. */
export const VILLAGE_TOUR = 16;

/** Rouge : la pente du lit (128 = vertical). Bleu : l'eau libre, sans la glace. */
function masqueVillage({ bras, axes }) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR;
  canvas.height = HAUTEUR;
  const context = canvas.getContext('2d');
  axes.forEach((axe, cote) => {
    for (let y = 0; y < HAUTEUR; y += 1) {
      const rouge = Math.round(128 + Math.max(-1, Math.min(1, penteCourant(axe, y))) * 127);
      context.fillStyle = `rgb(${rouge}, 0, 0)`;
      context.fillRect(cote * LARGEUR / 2, y, LARGEUR / 2, 1);
    }
  });
  context.globalCompositeOperation = 'lighter';
  context.lineJoin = 'round';
  // Le courant ralentit contre la glace : bord dégradé vers l'intérieur.
  for (const contour of bras) {
    const trace = new Path2D(contour);
    context.save();
    context.fillStyle = 'rgb(0, 0, 255)';
    context.fill(trace, 'evenodd');
    context.clip(trace, 'evenodd');
    context.globalCompositeOperation = 'difference';
    context.strokeStyle = 'rgb(0, 0, 50)';
    for (let i = 5; i > 0; i -= 1) { context.lineWidth = i * 2.4; context.stroke(trace); }
    context.restore();
  }
  return new THREE.CanvasTexture(canvas);
}

const declarations = (glacons, braseros, foyers) => /* glsl */`
uniform sampler2D villageMasque;
uniform float villageTemps;
uniform vec3 villageGlacons[${glacons}];
uniform vec3 villageBraseros[${braseros}];
uniform vec2 villageFoyers[${foyers}];
vec3 villageLueur = vec3(0.0);
float villageGravure = 0.0;
float villageHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float villageBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(villageHasard(i), villageHasard(i + vec2(1.0, 0.0)), f.x),
    mix(villageHasard(i + vec2(0.0, 1.0)), villageHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
`;

// `pos` est le repère 1200×800 de la peinture, y vers le bas.
const couleur = (glacons, braseros, foyers) => /* glsl */`
vec3 villageZone = texture2D(villageMasque, vMapUv).rgb;
float t = villageTemps;
const vec2 versUv = vec2(1.0 / ${LARGEUR}.0, -1.0 / ${HAUTEUR}.0);
vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
vec2 ecart = pos - vec2(${LARGEUR / 2}.0, ${HAUTEUR / 2}.0);
float loin = length(ecart);
vec2 ou = vec2(0.0);

// Les glaçons montent, descendent et tournent un peu sur place.
for (int n = 0; n < ${glacons}; n++) {
  vec3 glacon = villageGlacons[n];
  vec2 bras = pos - glacon.xy;
  float tient = 1.0 - smoothstep(0.7, 1.35, length(bras) / glacon.z);
  if (tient > 0.0) {
    float decale = float(n) * 2.1;
    float roulis = 0.09 * sin(t * 0.7 + decale);
    ou += tient * (vec2(-bras.y, bras.x) * roulis + vec2(1.3 * sin(t * 0.53 + decale), 2.0 * cos(t * 0.8 + decale)));
  }
}
// La gravure : la houle ondule sous la coque, le drakkar tangue avec elle.
villageGravure = 1.0 - smoothstep(84.0, 94.0, loin);
if (villageGravure > 0.0) {
  float houle = smoothstep(38.0, 54.0, ecart.y);
  vec2 quille = ecart - vec2(0.0, 46.0);
  vec2 tangage = vec2(-quille.y, quille.x) * 0.032 * sin(t * 0.9) + vec2(0.0, 1.3 * sin(t * 0.9 + 1.2));
  vec2 vague = vec2(1.6 * sin(ecart.y * 0.2 + t * 1.1), 2.0 * sin(ecart.x * 0.1 - t * 1.8));
  ou += villageGravure * mix(tangage, vague, houle);
}
vec4 villageCouleur = texture2D(map, vMapUv + ou * versUv);

if (villageZone.b > 0.01) {
  // Deux copies décalées d'une demi-période : l'eau descend sans saut.
  vec2 lit = normalize(vec2((villageZone.r * 255.0 - 128.0) / 127.0, 1.0));
  float phase = t / ${VILLAGE_CYCLE.toFixed(1)} + villageBruit(pos * 0.014) * 0.6;
  float a = fract(phase), b = fract(phase + 0.5);
  vec2 remous = vec2(villageBruit(pos * 0.05 + vec2(0.0, -t * 0.9)), villageBruit(pos * 0.05 + vec2(9.0, -t * 0.7))) - 0.5;
  vec2 course = -lit * ${VILLAGE_COURSE.toFixed(1)} * villageZone.b;
  vec2 uvA = vMapUv + (course * (a - 0.5) + remous * 5.0 * villageZone.b) * versUv;
  vec2 uvB = vMapUv + (course * (b - 0.5) + remous * 5.0 * villageZone.b) * versUv;
  vec3 eauA = mix(villageCouleur.rgb, texture2D(map, uvA).rgb, smoothstep(0.0, 0.3, texture2D(villageMasque, uvA).b));
  vec3 eauB = mix(villageCouleur.rgb, texture2D(map, uvB).rgb, smoothstep(0.0, 0.3, texture2D(villageMasque, uvB).b));
  villageCouleur.rgb = mix(villageCouleur.rgb, mix(eauA, eauB, abs(2.0 * a - 1.0)), smoothstep(0.0, 0.25, villageZone.b));
  // Reflets du ciel, étirés dans le sens du courant.
  vec2 fil = vec2(pos.x * 0.085, (pos.y - t * 24.0) * 0.03) + remous * 1.4;
  float ride = 1.0 - abs(2.0 * villageBruit(fil) - 1.0);
  float pli = 1.0 - abs(2.0 * villageBruit(fil * 2.3 + 7.0) - 1.0);
  villageLueur += vec3(0.32, 0.52, 0.62) * pow(ride * 0.6 + pli * 0.4, 5.0) * villageZone.b * 0.3;
}

float clair = dot(villageCouleur.rgb, vec3(0.3, 0.59, 0.11));
if (loin < 170.0) {
  // La lueur suit les entrelacs et réveille chaque bouclier au passage.
  float tour = fract(atan(ecart.x, -ecart.y) / 6.2831853 - t / ${VILLAGE_TOUR.toFixed(1)});
  float passage = pow(tour, 5.0) * smoothstep(1.0, 0.985, tour);
  float anneau = smoothstep(97.0, 104.0, loin) * smoothstep(158.0, 150.0, loin);
  villageLueur += vec3(0.42, 0.78, 1.0) * anneau * passage * smoothstep(0.1, 0.45, clair) * 0.95;
}

for (int n = 0; n < ${braseros}; n++) {
  vec3 brasero = villageBraseros[n];
  float portee = distance(pos, brasero.xy) / brasero.z;
  if (portee < 4.0) {
    float decale = float(n) * 7.3;
    float vacille = 0.55 + 0.6 * villageBruit(vec2(t * 3.6 + decale, decale));
    // Les braises peintes couvent, chacune à son rythme.
    float braise = smoothstep(0.12, 0.45, villageCouleur.r - villageCouleur.b) * (1.0 - smoothstep(0.85, 1.05, portee));
    float couve = villageBruit(pos * 0.2 + vec2(decale, -t * 0.9));
    villageLueur += villageCouleur.rgb * vec3(1.3, 0.85, 0.5) * braise * (0.3 + 1.5 * couve) * vacille;
    // La lueur sur la neige, puis des étincelles qui s'élèvent.
    villageLueur += vec3(1.0, 0.45, 0.14) * clair * smoothstep(4.0, 0.9, portee) * smoothstep(0.75, 1.05, portee) * vacille * 0.42;
    vec2 envol = vec2(pos.x - brasero.x + sin(pos.y * 0.09 + t + decale) * 5.0, pos.y + t * 26.0) * 0.17;
    float etincelle = villageHasard(floor(envol) + decale);
    float haut = smoothstep(2.6, 0.4, abs(pos.x - brasero.x) / brasero.z * 2.2) * smoothstep(-3.6, -1.0, (pos.y - brasero.y) / brasero.z) * step(pos.y, brasero.y);
    villageLueur += vec3(1.0, 0.55, 0.18) * step(0.93, etincelle) * smoothstep(0.24, 0.04, length(fract(envol) - 0.5)) * haut * 1.3;
  }
}

// La neige accroche de petits éclats, sauf sur l'eau.
vec2 grille = pos * 0.24;
float grain = villageHasard(floor(grille));
villageLueur += vec3(0.75, 0.88, 1.0) * step(0.975, grain) * smoothstep(0.3, 0.0, length(fract(grille) - 0.5))
  * smoothstep(0.4, 0.6, clair) * (1.0 - villageZone.b)
  * pow(0.5 + 0.5 * sin(t * (0.7 + (grain - 0.975) * 50.0) + grain * 900.0), 10.0);

// La fumée des foyers part vers le haut à droite, comme sur la peinture.
for (int n = 0; n < ${foyers}; n++) {
  vec2 depart = pos - villageFoyers[n];
  float montee = dot(depart, vec2(0.72, -0.69));
  if (montee > -14.0 && montee < 135.0) {
    float travers = dot(depart, vec2(0.69, 0.72)) + sin(montee * 0.05 - t * 0.7 + float(n)) * montee * 0.09;
    float largeur = 9.0 + montee * 0.2;
    float volute = villageBruit(vec2(montee * 0.05 - t * 0.75, travers * 0.075 + float(n) * 9.0)) * 0.6
      + villageBruit(vec2(montee * 0.12 - t * 1.3, travers * 0.16 + 5.0)) * 0.4;
    float voile = exp(-travers * travers / (largeur * largeur)) * smoothstep(-14.0, 4.0, montee) * smoothstep(135.0, 25.0, montee);
    villageCouleur.rgb = mix(villageCouleur.rgb, vec3(0.62, 0.66, 0.72), voile * smoothstep(0.2, 0.65, volute) * 0.85);
  }
}
diffuseColor *= villageCouleur;
`;

/** Branche l'eau, les feux, la fumée et la gravure sur la matière de la table. */
export function installerVillageVivant(material, zones) {
  const { glacons, braseros, foyers } = zones;
  const masque = masqueVillage(zones);
  const uniforms = {
    villageMasque: { value: masque },
    villageTemps: { value: 0 },
    villageGlacons: { value: glacons.map((glacon) => new THREE.Vector3(...glacon)) },
    villageBraseros: { value: braseros.map((brasero) => new THREE.Vector3(...brasero)) },
    villageFoyers: { value: foyers.map((foyer) => new THREE.Vector2(...foyer)) },
  };
  const tailles = [glacons.length, braseros.length, foyers.length];
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${declarations(...tailles)}`)
      .replace('#include <map_fragment>', couleur(...tailles))
      // Le grain gravé resterait figé sous le drakkar qui tangue.
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, villageGravure));')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += villageLueur;');
  };
  material.customProgramCacheKey = () => `village-vivant-${tailles.join('-')}`;
  return {
    animer(temps) { uniforms.villageTemps.value = temps; },
    dispose() { masque.dispose(); },
  };
}
