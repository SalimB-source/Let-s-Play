/**
 * Le Cimetière des noms effacés, animé par la carte graphique dans la scène 3D.
 *
 * - la lune gravée croît et décroît : la clarté gagne la pierre nue, puis se
 *   retire dans le croissant ;
 * - la brume violette coule dans les deux fossés et déborde entre les murets ;
 * - des feux follets verts errent près des tombes ;
 * - les lampes à huile vacillent, l'herbe et les cyprès frissonnent, l'ombre
 *   des nuages passe.
 *
 * Les zones viennent de `rpgDecorsAnimes.js` (repère 1200×800). Les couleurs
 * du shader sont linéaires : 0,05 y est déjà un gris sombre bien visible.
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Durée (s) d'une lunaison du sceau, et d'un tour des huit perles. */
export const CIMETIERE_LUNAISON = 36;
export const CIMETIERE_TOUR = 24;

/** Position du terminateur : -1 seul le croissant luit, 1 pleine lune. */
export const phaseLune = (t) => -Math.cos((t / CIMETIERE_LUNAISON) * Math.PI * 2);

const declarations = (cypres, lampes, perles, follets) => /* glsl */`
uniform float cimTemps;
uniform float cimPhase;
uniform vec2 cimSceau;
uniform vec3 cimLune;
uniform vec4 cimCypres[${cypres}];
uniform vec3 cimLampes[${lampes}];
uniform vec3 cimPerles[${perles}];
uniform vec3 cimFollets[${follets}];
vec3 cimLueur = vec3(0.0);
float cimHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float cimBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(cimHasard(i), cimHasard(i + vec2(1.0, 0.0)), f.x),
    mix(cimHasard(i + vec2(0.0, 1.0)), cimHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
float cimNappe(vec2 p) {
  return cimBruit(p) * 0.55 + cimBruit(p * 2.1 + 4.0) * 0.3 + cimBruit(p * 4.3 + 9.0) * 0.15;
}
`;

// `pos` est le repère 1200×800 de la peinture, y vers le bas.
const couleur = (cypres, lampes, perles, follets) => /* glsl */`
float t = cimTemps;
const vec2 versUv = vec2(1.0 / ${LARGEUR}.0, -1.0 / ${HAUTEUR}.0);
vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
vec2 bras = pos - cimSceau;
float loin = length(bras);
float ecart = abs(bras.x);
float rafale = 0.4 + 0.6 * smoothstep(0.3, 0.75, cimBruit(vec2(pos.x * 0.004 - t * 0.28, pos.y * 0.004)));
vec2 ou = vec2(0.0);

// L'herbe des bords, au-delà des murets, plie sous la brise.
float herbe = smoothstep(478.0, 492.0, ecart);
ou += herbe * rafale * vec2(2.0, 0.7) * (sin(t * 1.5 + pos.x * 0.05 + pos.y * 0.03) + 0.5 * sin(t * 3.1 + pos.y * 0.11));
// Les cyprès, vus de dessus, tournent à peine autour de leur cime.
for (int n = 0; n < ${cypres}; n++) {
  vec4 arbre = cimCypres[n];
  vec2 branche = pos - arbre.xy;
  float portee = length(branche) / arbre.z;
  if (portee < 1.15) {
    float tient = smoothstep(1.15, 0.92, portee);
    ou += tient * rafale * (vec2(-branche.y, branche.x) * 0.03 * sin(t * 1.1 + arbre.w + portee * 3.0)
      + vec2(2.0, 0.8) * (1.0 - portee * 0.6) * sin(t * 0.8 + arbre.w));
  }
}
vec4 cimCouleur = texture2D(map, vMapUv + ou * versUv);

// L'ombre des nuages passe lentement devant la lune.
cimCouleur.rgb *= 0.86 + 0.22 * cimBruit(vec2(pos.x * 0.0035 - t * 0.05, pos.y * 0.004 + t * 0.012));
float clair = dot(cimCouleur.rgb, vec3(0.3, 0.59, 0.11));

// La brume : un fleuve dans chaque fossé, des langues par les brèches.
float fosse = exp(-pow((ecart - 528.0) / 34.0, 2.0));
float breche = smoothstep(330.0, 560.0, ecart) * exp(-pow((pos.y - 440.0) / 75.0, 2.0));
float bord = smoothstep(430.0, 600.0, ecart);
vec2 derive = vec2(pos.x * 0.014 + 0.5 * sin(t * 0.13 + pos.y * 0.009), pos.y * 0.0065 - t * 0.075);
float brume = cimNappe(derive + 0.6 * cimBruit(derive * 1.8 + t * 0.05));
brume = smoothstep(0.36, 0.8, brume);
cimCouleur.rgb = mix(cimCouleur.rgb, vec3(0.105, 0.1, 0.17), brume * min(0.75, 0.52 * fosse + 0.42 * breche + 0.16 * bord));

if (loin < 212.0) {
  // La lunaison : le terminateur traverse la pierre depuis le croissant.
  vec2 lune = (pos - cimLune.xy) / cimLune.z;
  vec2 axe = vec2(0.78, -0.62);
  float travers = dot(lune, axe), haut = dot(lune, vec2(-axe.y, axe.x));
  float corde = sqrt(max(0.0, 1.0 - haut * haut));
  float disque = smoothstep(1.0, 0.97, length(lune));
  float allume = disque * smoothstep(0.16, -0.16, travers - cimPhase * 1.2 * corde);
  float croissant = smoothstep(105.0, 103.0, loin) * smoothstep(0.98, 1.0, length(lune));
  // Seul le relief clair du croissant luit, pas le fond de pierre.
  croissant *= smoothstep(-0.1, 0.35, -travers) + 0.45;
  cimLueur += cimCouleur.rgb * vec3(0.8, 0.95, 1.2) * (croissant * (0.75 + 0.2 * sin(t * 0.6)) + allume * 1.0);
  cimLueur += vec3(0.05, 0.065, 0.1) * allume * (0.35 + 0.4 * cimBruit(pos * 0.06 + t * 0.06));
}
for (int n = 0; n < ${perles}; n++) {
  vec3 perle = cimPerles[n];
  float portee = distance(pos, perle.xy) / perle.z;
  float rang = fract(t / ${CIMETIERE_TOUR.toFixed(1)} - float(n) / ${perles}.0);
  float eveil = smoothstep(0.0, 0.03, rang) * smoothstep(0.28, 0.05, rang);
  cimLueur += cimCouleur.rgb * smoothstep(1.05, 0.85, portee) * (0.05 + 0.8 * eveil);
  cimLueur += vec3(0.25, 0.8, 0.5) * clair * exp(-portee * portee * 0.4) * eveil * 0.6;
}
for (int n = 0; n < ${lampes}; n++) {
  vec3 lampe = cimLampes[n];
  float portee = distance(pos, lampe.xy) / lampe.z;
  float vacille = 0.45 + 0.8 * cimBruit(vec2(t * 3.8 + float(n) * 7.3, float(n) * 5.0));
  cimLueur += cimCouleur.rgb * smoothstep(0.25, 0.7, cimCouleur.r) * exp(-portee * portee * 1.2) * vacille * 1.2;
  cimLueur += vec3(1.0, 0.52, 0.2) * clair * exp(-portee * portee * 0.045) * vacille * 0.75;
}
// Les feux follets : ils errent, pâlissent, puis se rallument plus loin.
for (int n = 0; n < ${follets}; n++) {
  vec3 follet = cimFollets[n];
  float a = t * 0.21 + follet.z * 6.2832;
  vec2 ici = follet.xy + vec2(44.0 * sin(a) + 14.0 * sin(a * 2.7 + 1.0), 34.0 * cos(a * 1.3) + 10.0 * sin(a * 3.1));
  float vie = smoothstep(0.1, 0.6, sin(t * 0.33 + follet.z * 9.0) * 0.5 + 0.5) * (0.8 + 0.2 * sin(t * 5.0 + follet.z * 20.0));
  vec2 vers = pos - ici;
  float d = length(vers * vec2(1.0, 0.8));
  cimLueur += vie * (vec3(0.55, 1.0, 0.75) * exp(-d * d / 11.0) * 1.1 + vec3(0.12, 0.5, 0.3) * exp(-d * d / 90.0) * 0.5
    + vec3(0.3, 1.0, 0.6) * clair * exp(-d * d / 1300.0) * 0.9);
}
diffuseColor *= cimCouleur;
`;

/** Branche la lune, la brume, les feux et les lampes sur la matière de la table. */
export function installerCimetiereVivant(material, zones) {
  const { cypres, lampes, perles, follets } = zones;
  const versVecteurs = (liste) => liste.map((zone) => new THREE.Vector3(...zone));
  const uniforms = {
    cimTemps: { value: 0 },
    cimPhase: { value: -1 },
    cimSceau: { value: new THREE.Vector2(...zones.sceau) },
    cimLune: { value: new THREE.Vector3(...zones.lune) },
    cimCypres: { value: cypres.map((arbre) => new THREE.Vector4(...arbre)) },
    cimLampes: { value: versVecteurs(lampes) },
    cimPerles: { value: versVecteurs(perles) },
    cimFollets: { value: versVecteurs(follets) },
  };
  const tailles = [cypres.length, lampes.length, perles.length, follets.length];
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${declarations(...tailles)}`)
      .replace('#include <map_fragment>', couleur(...tailles))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += cimLueur;');
  };
  material.customProgramCacheKey = () => `cimetiere-vivant-${tailles.join('-')}`;
  return {
    animer(temps) {
      uniforms.cimTemps.value = temps;
      uniforms.cimPhase.value = phaseLune(temps);
    },
    dispose() {},
  };
}
