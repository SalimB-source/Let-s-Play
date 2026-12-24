/**
 * La Fosse de l'Oubliée, animée par la carte graphique dans la scène 3D.
 *
 * - la paupière de pierre du sceau s'entrouvre, l'œil regarde, cligne et se
 *   rendort ;
 * - la chaîne du sceau tourne très lentement dans sa gorge ;
 * - l'eau noire des deux canaux luit, des gouttes y tombent du haut du puits ;
 * - la brume violette glisse au-dessus des canaux et rampe sur les bords ;
 * - les cristaux respirent et les trois bougies vacillent.
 *
 * Les zones viennent de `rpgDecorsAnimes.js` (repère 1200×800).
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Période (s) de l'éveil de l'œil. */
export const FOSSE_EVEIL = 26;
/** Durée (s) d'un tour des huit cristaux du sceau. */
export const FOSSE_TOUR = 22;

const palier = (a, b, t) => {
  const s = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return s * s * (3 - 2 * s);
};

/** L'ouverture de la paupière, de 0 (close) à 1. */
export function ouvertureOeil(t) {
  const s = t % FOSSE_EVEIL;
  const cligne = 1 - palier(13.4, 13.55, s) * (1 - palier(13.6, 13.85, s));
  return palier(8, 10.6, s) * (1 - palier(17, 18.6, s)) * cligne;
}

/** Le regard : à gauche, à droite, puis droit vers la table. */
export function regardOeil(t) {
  const s = t % FOSSE_EVEIL;
  return -palier(10.8, 11.2, s) + 2 * palier(12.3, 12.8, s) - palier(14.6, 15.2, s);
}

/** Rouge : l'eau noire. */
function masqueFosse({ canaux }) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR;
  canvas.height = HAUTEUR;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, LARGEUR, HAUTEUR);
  // Fondu vers la pierre : le bord est rogné, puis adouci en demi-teintes.
  context.lineJoin = 'round';
  for (const contour of canaux) {
    const trace = new Path2D(contour);
    context.fillStyle = '#f00';
    context.fill(trace);
    for (const [epaisseur, teinte] of [[7, '#a00'], [4, '#500'], [2, '#000']]) {
      context.lineWidth = epaisseur;
      context.strokeStyle = teinte;
      context.stroke(trace);
    }
  }
  return new THREE.CanvasTexture(canvas);
}

const declarations = (cristaux, bougies, gouttes) => /* glsl */`
uniform sampler2D fosseMasque;
uniform float fosseTemps;
uniform float fosseOuverture;
uniform float fosseRegard;
uniform vec2 fosseSceau;
uniform vec4 fosseOeil;
uniform vec3 fosseCristaux[${cristaux}];
uniform vec3 fosseBougies[${bougies}];
uniform vec3 fosseGouttes[${gouttes}];
vec3 fosseLueur = vec3(0.0);
float fosseHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float fosseBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(fosseHasard(i), fosseHasard(i + vec2(1.0, 0.0)), f.x),
    mix(fosseHasard(i + vec2(0.0, 1.0)), fosseHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fosseNappe(vec2 p) {
  return fosseBruit(p) * 0.55 + fosseBruit(p * 2.1 + 4.0) * 0.3 + fosseBruit(p * 4.3 + 9.0) * 0.15;
}
`;

// `pos` est le repère 1200×800 de la peinture, y vers le bas.
const couleur = (cristaux, bougies, gouttes) => /* glsl */`
float t = fosseTemps;
const vec2 versUv = vec2(1.0 / ${LARGEUR}.0, -1.0 / ${HAUTEUR}.0);
vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
float eau = texture2D(fosseMasque, vMapUv).r;
vec2 bras = pos - fosseSceau;
float loin = length(bras);
vec2 ou = vec2(0.0);

// La chaîne tourne d'un bloc ; sa gorge, sombre et unie, cache le raccord.
float gorge = smoothstep(109.0, 112.0, loin) * smoothstep(152.0, 149.0, loin);
if (gorge > 0.0) {
  float angle = t * 0.035 + 0.03 * sin(t * 0.35);
  float c = cos(angle), s = sin(angle);
  ou = vec2(c * bras.x + s * bras.y, c * bras.y - s * bras.x) - bras;
}

// L'eau noire ondule à peine ; les gouttes y font des ronds.
float ronds = 0.0;
if (eau > 0.01) {
  for (int n = 0; n < ${gouttes}; n++) {
    vec3 goutte = fosseGouttes[n];
    float age = fract(t / 7.0 + goutte.z);
    float rayon = age * 7.0 * 13.0;
    float d = distance(pos, goutte.xy);
    ronds += sin((d - rayon) * 0.9) * exp(-pow((d - rayon) / 5.0, 2.0)) * exp(-age * 7.0) * 2.2;
  }
  ou += eau * (vec2(fosseBruit(pos * 0.05 + vec2(0.0, -t * 0.35)), fosseBruit(pos * 0.05 + vec2(7.0, -t * 0.3))) - 0.5) * 9.0
    + eau * ronds * 3.0;
}
vec4 fosseCouleur = texture2D(map, vMapUv + ou * versUv);
if (gorge > 0.0 && gorge < 1.0) fosseCouleur = mix(texture2D(map, vMapUv), fosseCouleur, gorge);

// L'œil : la paupière peinte se resserre vers le haut, le globe apparaît dessous.
vec2 dansOeil = (pos - fosseOeil.xy) / fosseOeil.z;
float fuseau = 1.0 - dansOeil.x * dansOeil.x;
if (fosseOuverture > 0.001 && fuseau > 0.0 && abs(dansOeil.y) < 1.0) {
  float close = fosseOeil.y + 14.6 * pow(fuseau, 1.6);
  float haut = fosseOeil.y - 5.0 - 46.0 * pow(fuseau, 0.8);
  float bordOuvert = close - fosseOuverture * 32.0 * pow(fuseau, 0.9);
  if (pos.y > haut && pos.y < close + 1.0) {
    float source = haut + (pos.y - haut) * (close - haut) / max(bordOuvert - haut, 1.0);
    vec3 paupiere = texture2D(map, vMapUv + vec2(0.0, min(source, close) - pos.y) * versUv).rgb;
    vec2 iris = pos - vec2(fosseOeil.x + fosseRegard * 19.0, fosseOeil.y - 0.5);
    float rayon = length(iris);
    float rayons = fosseBruit(vec2(atan(iris.y, iris.x) * 7.0, rayon * 0.12 + 3.0));
    float disque = smoothstep(18.5, 16.5, rayon);
    float pupille = smoothstep(0.0, 1.6, abs(iris.x) - 3.6 * sqrt(max(0.0, 1.0 - pow(iris.y / 14.5, 2.0)))) ;
    float ombre = smoothstep(0.0, 13.0, pos.y - bordOuvert) * (0.35 + 0.65 * fuseau);
    // Le blanc de l'œil est une pierre polie, presque noire.
    vec3 globe = (vec3(0.055, 0.05, 0.075) + 0.03 * fosseBruit(pos * 0.3)) * (0.35 + 0.65 * ombre);
    vec3 feu = mix(vec3(0.62, 0.36, 1.0), vec3(0.25, 0.08, 0.5), smoothstep(5.0, 18.0, rayon) * 0.8) * (0.55 + 0.7 * rayons);
    globe = mix(globe, feu * 0.45 * pupille, disque);
    float ouvre = smoothstep(-0.8, 0.8, pos.y - bordOuvert) * smoothstep(close + 1.0, close - 0.6, pos.y);
    fosseCouleur.rgb = mix(paupiere, globe, ouvre);
    fosseLueur += ouvre * disque * pupille * feu * (0.35 + 0.65 * ombre) * 0.75;
    // Un reflet mouillé reste fixe pendant que l'iris bouge.
    fosseLueur += ouvre * vec3(0.55, 0.6, 0.75) * exp(-dot(pos - fosseOeil.xy + vec2(9.0, 9.0), pos - fosseOeil.xy + vec2(9.0, 9.0)) / 9.0);
  }
}
float clair = dot(fosseCouleur.rgb, vec3(0.3, 0.59, 0.11));

// Le regard éclaire la pierre autour de lui.
fosseLueur += vec3(0.42, 0.22, 0.85) * clair * fosseOuverture * exp(-loin * loin / 6500.0) * 0.55;

if (eau > 0.01) {
  // Reflets froids étirés sur l'eau, et ronds des gouttes.
  vec2 fil = vec2(pos.x * 0.09, pos.y * 0.022 - t * 0.12);
  float ride = 1.0 - abs(2.0 * fosseBruit(fil + 0.8 * fosseBruit(pos * 0.03 - t * 0.1)) - 1.0);
  fosseLueur += eau * (vec3(0.3, 0.36, 0.5) * pow(ride, 5.0) * 0.05 + vec3(0.5, 0.55, 0.75) * max(ronds, 0.0) * 0.12);
}

// La brume violette : dense sur les canaux, en lambeaux le long des murs.
float bord = smoothstep(300.0, 520.0, abs(bras.x));
float bas = smoothstep(500.0, 800.0, pos.y);
vec2 derive = vec2(pos.x * 0.011 + 0.4 * sin(t * 0.11 + pos.y * 0.008), pos.y * 0.0075 + t * 0.055);
float brume = smoothstep(0.42, 0.78, fosseNappe(derive + 0.5 * fosseBruit(derive * 1.7 - t * 0.04)));
fosseCouleur.rgb = mix(fosseCouleur.rgb, vec3(0.062, 0.042, 0.115), brume * (0.42 * eau + 0.34 * bord * (0.45 + 0.55 * bas)));

// La clarté qui tombe du haut du puits, en haut à gauche, respire à peine.
fosseLueur += fosseCouleur.rgb * vec3(0.85, 0.95, 1.15) * exp(-dot(pos - vec2(290.0, 60.0), pos - vec2(290.0, 60.0)) / 60000.0)
  * (0.1 + 0.16 * fosseBruit(vec2(t * 0.25, 2.0)));

// Tout ce qui est violet dans la peinture est cristal ou lueur : il respire.
float violet = smoothstep(0.03, 0.14, min(fosseCouleur.r, fosseCouleur.b) - fosseCouleur.g) * (1.0 - eau) * step(160.0, loin);
float souffle = 0.5 + 0.5 * sin(t * 0.9 + floor(pos.x / 90.0) * 2.1 + floor(pos.y / 90.0) * 1.3);
fosseLueur += fosseCouleur.rgb * violet * step(206.0, loin) * souffle * 0.7;
for (int n = 0; n < ${cristaux}; n++) {
  vec3 cristal = fosseCristaux[n];
  float portee = distance(pos, cristal.xy) / cristal.z;
  float rang = fract(t / ${FOSSE_TOUR.toFixed(1)} - float(n) / ${cristaux}.0);
  float eveil = max(smoothstep(0.0, 0.03, rang) * smoothstep(0.26, 0.05, rang), fosseOuverture * 0.8);
  fosseLueur += fosseCouleur.rgb * smoothstep(1.05, 0.8, portee) * violet * (0.15 + 1.5 * eveil);
  fosseLueur += vec3(0.45, 0.2, 0.85) * clair * exp(-portee * portee * 0.35) * eveil * 0.45;
}
for (int n = 0; n < ${bougies}; n++) {
  vec3 bougie = fosseBougies[n];
  float portee = distance(pos, bougie.xy) / bougie.z;
  float vacille = 0.45 + 0.8 * fosseBruit(vec2(t * 3.6 + float(n) * 7.3, float(n) * 5.0));
  fosseLueur += vec3(1.0, 0.75, 1.0) * exp(-portee * portee * 9.0) * vacille * 0.4;
  fosseLueur += vec3(0.75, 0.38, 0.95) * clair * exp(-portee * portee * 0.09) * vacille * 0.24;
}
diffuseColor *= fosseCouleur;
`;

/** Branche l'œil, la chaîne, l'eau, la brume et les lueurs sur la matière de la table. */
export function installerFosseVivante(material, zones) {
  const { cristaux, bougies, gouttes } = zones;
  const masque = masqueFosse(zones);
  const versVecteurs = (liste) => liste.map((zone) => new THREE.Vector3(...zone));
  const uniforms = {
    fosseMasque: { value: masque },
    fosseTemps: { value: 0 },
    fosseOuverture: { value: 0 },
    fosseRegard: { value: 0 },
    fosseSceau: { value: new THREE.Vector2(...zones.sceau) },
    fosseOeil: { value: new THREE.Vector4(...zones.oeil, 0) },
    fosseCristaux: { value: versVecteurs(cristaux) },
    fosseBougies: { value: versVecteurs(bougies) },
    fosseGouttes: { value: versVecteurs(gouttes) },
  };
  const tailles = [cristaux.length, bougies.length, gouttes.length];
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${declarations(...tailles)}`)
      .replace('#include <map_fragment>', couleur(...tailles))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += fosseLueur;');
  };
  material.customProgramCacheKey = () => `fosse-vivante-${tailles.join('-')}`;
  return {
    animer(temps) {
      uniforms.fosseTemps.value = temps;
      uniforms.fosseOuverture.value = ouvertureOeil(temps);
      uniforms.fosseRegard.value = regardOeil(temps);
    },
    dispose() { masque.dispose(); },
  };
}
