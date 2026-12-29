/**
 * Le Champ de bataille viking, animé par la carte graphique dans la scène 3D.
 *
 * - le vent couche les hautes herbes par vagues, les pieux restent plantés ;
 * - les trois bannières déchirées ondulent, les plumes tombées tressaillent ;
 * - une lueur froide court dans les entrelacs du sceau et accroche les huit
 *   ombons ; au bout du tour, elle glisse sur le Valknut et la peau du tambour
 *   résonne ;
 * - l'ombre des nuages passe sur la lice, une brume rase traîne sur la pierre.
 *
 * Aucune flamme : les étincelles et les plumes volantes gardent leurs calques
 * (`RpgBraisesVikings.jsx`, `RpgPlumesVikings.jsx`). Les zones viennent de
 * `rpgDecorsAnimes.js` (repère 1200×800). Les couleurs du shader sont linéaires.
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Durée (s) d'un cycle du sceau : le tour des entrelacs, puis le Valknut. */
export const LICE_CYCLE = 15;
export const LICE_TOUR = 8;

/** Blanc dans l'herbe, noir ailleurs et sur tout ce qui ne plie pas. */
function masqueHerbes({ herbes, pieux, obstacles }) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR / 2;
  canvas.height = HAUTEUR / 2;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(0.5, 0.5);
  for (const contour of herbes) {
    const trace = new Path2D(contour);
    context.fillStyle = '#fff';
    context.fill(trace);
    context.strokeStyle = 'rgba(0, 0, 0, .3)';
    for (const largeur of [36, 27, 18, 9]) { context.lineWidth = largeur; context.stroke(trace); }
  }
  context.lineCap = 'round';
  for (const [alpha, marge] of [[0.35, 14], [0.5, 9], [1, 4]]) {
    context.strokeStyle = context.fillStyle = `rgba(0, 0, 0, ${alpha})`;
    context.lineWidth = 18 + 2 * marge;
    for (const [x0, y0, x1, y1] of pieux) {
      context.beginPath(); context.moveTo(x0, y0); context.lineTo(x1, y1); context.stroke();
    }
    for (const [x, y, rayon] of obstacles) {
      context.beginPath(); context.arc(x, y, rayon + marge, 0, 7); context.fill();
    }
  }
  return new THREE.CanvasTexture(canvas);
}

const declarations = ({ bannieres, plumes, ombons }) => /* glsl */`
uniform sampler2D liceHerbes;
uniform float liceTemps;
uniform vec3 liceSceau;
uniform vec3 liceTambour;
uniform vec4 liceBannieres[${bannieres}];
uniform vec2 liceToiles[${bannieres}];
uniform vec4 licePlumes[${plumes}];
uniform vec3 liceOmbons[${ombons}];
vec3 liceLueur = vec3(0.0);
float liceHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float liceBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(liceHasard(i), liceHasard(i + vec2(1.0, 0.0)), f.x),
    mix(liceHasard(i + vec2(0.0, 1.0)), liceHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
`;

// `pos` est le repère 1200×800 de la peinture, y vers le bas.
const couleur = ({ bannieres, plumes, ombons }) => /* glsl */`
float t = liceTemps;
const vec2 versUv = vec2(1.0 / ${LARGEUR}.0, -1.0 / ${HAUTEUR}.0);
vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
vec2 bras = pos - liceSceau.xy;
float loin = length(bras);
float herbe = texture2D(liceHerbes, vMapUv).r;
vec2 ou = vec2(0.0);

// Les rafales : de larges vagues traversent la lice de gauche à droite.
float route = dot(pos, vec2(0.92, 0.39));
float travers = dot(pos, vec2(-0.39, 0.92));
float rafale = liceBruit(vec2(route * 0.0085 - t * 0.75, travers * 0.0045));
rafale = smoothstep(0.25, 0.85, rafale);
if (herbe > 0.0) {
  float brin = liceBruit(pos * 0.055);
  float frisson = sin(t * 5.2 + brin * 14.0 + route * 0.05) * (0.5 + rafale);
  ou -= herbe * (vec2(0.92, 0.39) * (5.5 * rafale + 1.0 * frisson) + vec2(-0.39, 0.92) * 1.1 * sin(t * 3.1 + brin * 11.0));
}

// Les bannières : la hampe tient, l'onde grandit vers les lambeaux.
float pli = 0.0;
for (int n = 0; n < ${bannieres}; n++) {
  vec4 toile = liceBannieres[n];
  vec2 chute = toile.zw - toile.xy;
  float longueur = length(chute);
  vec2 sens = chute / longueur;
  vec2 depuis = pos - toile.xy;
  float part = dot(depuis, sens) / longueur;
  float cote = abs(dot(depuis, vec2(-sens.y, sens.x)));
  float demi = liceToiles[n].x, debut = liceToiles[n].y;
  if (part > debut && part < 1.15 && cote < demi) {
    float libre = smoothstep(debut, debut + 0.6, part) * smoothstep(1.15, 1.0, part) * smoothstep(demi, demi - 14.0, cote);
    float onde = part * 8.5 - t * 2.4 + float(n) * 2.1 + cote * 0.02;
    float force = 0.6 + 0.8 * rafale;
    ou += libre * force * (vec2(-sens.y, sens.x) * 3.4 * sin(onde) + sens * 2.0 * sin(onde * 1.6 + 1.0));
    pli += libre * force * cos(onde);
  }
}
// Les plumes tournent autour de leur hampe, prise dans la terre.
for (int n = 0; n < ${plumes}; n++) {
  vec4 plume = licePlumes[n];
  float libre = smoothstep(38.0, 28.0, distance(pos, plume.xy));
  if (libre > 0.0) {
    float angle = libre * (0.04 * sin(t * 1.2 + float(n) * 2.0) + 0.06 * smoothstep(0.3, 0.9, rafale) * sin(t * 7.0 + float(n)));
    vec2 hampe = pos - plume.zw;
    ou += vec2(-hampe.y, hampe.x) * angle;
  }
}

float cycle = mod(t, ${LICE_CYCLE.toFixed(1)});
// La peau du tambour : trois coups sourds quand le Valknut s'éclaire.
vec2 peau = pos - liceTambour.xy;
float rayon = length(peau) / liceTambour.z;
float coup = 0.0;
if (rayon < 1.0) {
  for (int n = 0; n < 3; n++) {
    float depuis = cycle - ${(LICE_TOUR + 0.6).toFixed(1)} - float(n) * 0.9;
    if (depuis > 0.0) coup += sin(rayon * 11.0 - depuis * 17.0) * exp(-depuis * 4.0);
  }
  coup *= smoothstep(1.0, 0.8, rayon);
  ou += normalize(peau + 0.001) * coup * 2.2;
}

vec4 liceCouleur = texture2D(map, vMapUv + ou * versUv);
// L'herbe couchée renvoie le ciel, le creux des vagues s'assombrit.
liceCouleur.rgb *= mix(1.0, 0.74 + 0.62 * rafale, herbe);
liceCouleur.rgb *= 1.0 + 0.26 * pli + 0.22 * coup;
// L'ombre des nuages.
float nuage = liceBruit(vec2(pos.x * 0.0032 - t * 0.045, pos.y * 0.004 - t * 0.012)) * 0.7
  + liceBruit(vec2(pos.x * 0.009 - t * 0.1, pos.y * 0.011 + 5.0)) * 0.3;
liceCouleur.rgb *= mix(0.72, 1.08, smoothstep(0.3, 0.62, nuage));
float clair = dot(liceCouleur.rgb, vec3(0.3, 0.59, 0.11));

// La brume rase, étirée par le vent.
float brume = liceBruit(vec2(route * 0.006 - t * 0.16, travers * 0.016 + 0.5 * sin(route * 0.008 + t * 0.2)))
  * liceBruit(vec2(route * 0.015 - t * 0.27, travers * 0.03 + 9.0));
liceLueur += vec3(0.62, 0.78, 0.95) * smoothstep(0.24, 0.62, brume) * 0.026;

if (loin < liceSceau.z + 6.0) {
  // La lueur fait le tour des entrelacs, une traîne derrière elle.
  float part = cycle / ${LICE_TOUR.toFixed(1)};
  float angle = fract(atan(bras.x, -bras.y) / 6.2831853);
  float retard = part - angle;
  float traine = smoothstep(0.0, 0.03, retard) * exp(-retard * 7.0) * smoothstep(1.35, 1.0, part) * smoothstep(0.0, 0.05, part);
  // Elle naît et s'éteint en haut du cercle sans y laisser de coupure.
  traine *= smoothstep(0.0, 0.07, angle) * smoothstep(1.0, 0.93, angle);
  float entrelacs = smoothstep(106.0, 111.0, loin) * smoothstep(171.0, 166.0, loin);
  liceLueur += vec3(0.42, 0.74, 1.0) * traine * entrelacs * (0.02 + clair * 1.9);
  for (int n = 0; n < ${ombons}; n++) {
    vec3 ombon = liceOmbons[n];
    float portee = distance(pos, ombon.xy) / ombon.z;
    if (portee < 3.0) {
      float depuis = part - float(n) / ${ombons}.0;
      float eclat = smoothstep(0.0, 0.03, depuis) * exp(-max(depuis, 0.0) * 5.0);
      liceLueur += (liceCouleur.rgb * 2.4 + vec3(0.05, 0.09, 0.13)) * smoothstep(1.05, 0.8, portee) * eclat;
      liceLueur += vec3(0.35, 0.65, 1.0) * clair * exp(-portee * portee * 0.5) * eclat * 0.6;
    }
  }
  // Puis un reflet traverse le Valknut d'argent.
  float valknut = smoothstep(0.13, 0.24, clair) * smoothstep(102.0, 96.0, loin);
  float eveil = smoothstep(${LICE_TOUR.toFixed(1)}, ${(LICE_TOUR + 1.2).toFixed(1)}, cycle) * smoothstep(${(LICE_CYCLE - 0.4).toFixed(1)}, ${(LICE_CYCLE - 3).toFixed(1)}, cycle);
  float reflet = exp(-pow((dot(bras, vec2(0.8, 0.6)) + 130.0 - (cycle - ${LICE_TOUR.toFixed(1)}) * 80.0) / 24.0, 2.0)) * step(${LICE_TOUR.toFixed(1)}, cycle);
  liceLueur += vec3(0.5, 0.76, 1.0) * valknut * clair * (0.75 * eveil + 2.0 * reflet);
}
diffuseColor *= liceCouleur;
`;

/** Branche le vent, les bannières, le sceau et le tambour sur la matière de la table. */
export function installerLiceVivante(material, zones) {
  const { bannieres, plumes, ombons } = zones;
  const masque = masqueHerbes(zones);
  const uniforms = {
    liceHerbes: { value: masque },
    liceTemps: { value: 0 },
    liceSceau: { value: new THREE.Vector3(...zones.sceau) },
    liceTambour: { value: new THREE.Vector3(...zones.tambour) },
    liceBannieres: { value: bannieres.map((toile) => new THREE.Vector4(...toile.slice(0, 4))) },
    liceToiles: { value: bannieres.map((toile) => new THREE.Vector2(...toile.slice(4))) },
    licePlumes: { value: plumes.map((plume) => new THREE.Vector4(...plume)) },
    liceOmbons: { value: ombons.map((ombon) => new THREE.Vector3(...ombon)) },
  };
  const tailles = { bannieres: bannieres.length, plumes: plumes.length, ombons: ombons.length };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${declarations(tailles)}`)
      .replace('#include <map_fragment>', couleur(tailles))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += liceLueur;');
  };
  material.customProgramCacheKey = () => `lice-vivante-${Object.values(tailles).join('-')}`;
  return {
    animer(temps) { uniforms.liceTemps.value = temps; },
    dispose() { masque.dispose(); },
  };
}
