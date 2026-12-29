/**
 * La Place du Souk, animée par la carte graphique dans la scène 3D.
 *
 * - les toiles des étals se gonflent sous la brise ;
 * - l'eau descend dans les deux rigoles ;
 * - les lanternes vacillent et la fumée des brûle-parfums monte ;
 * - un reflet fait lentement le tour du laiton et des zelliges du médaillon.
 *
 * Le dallage et les marchandises ne bougent pas. Les zones viennent de
 * `rpgDecorsAnimes.js` (repère 1200×800).
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Durée (s) d'un tour du reflet sur le médaillon. */
export const SOUK_TOUR = 16;
/** Distance (repère 1200×800) et durée (s) d'un cycle de l'eau. */
export const SOUK_COURSE = 60;
export const SOUK_CYCLE = 5;

/** Rouge : les toiles. Bleu : l'eau. */
function masqueSouk({ toiles, rigoles }) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR / 2;
  canvas.height = HAUTEUR / 2;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(0.5, 0.5);
  context.lineJoin = 'round';
  // Les bords des toiles restent tendus par leurs cordes : seul le milieu gonfle.
  for (const coins of toiles) {
    const trace = new Path2D(`M${coins.map((coin) => coin.join(' ')).join('L')}Z`);
    context.save();
    context.fillStyle = 'rgb(255, 0, 0)';
    context.fill(trace);
    context.clip(trace);
    context.globalCompositeOperation = 'difference';
    context.strokeStyle = 'rgb(31, 0, 0)';
    for (let i = 8; i > 0; i -= 1) { context.lineWidth = i * 7; context.stroke(trace); }
    context.restore();
  }
  context.fillStyle = 'rgb(0, 0, 255)';
  rigoles.forEach(([x0, x1]) => context.fillRect(x0, 0, x1 - x0, HAUTEUR));
  return new THREE.CanvasTexture(canvas);
}

const declarations = (lanternes, fumees) => /* glsl */`
uniform sampler2D soukMasque;
uniform float soukTemps;
uniform vec3 soukMedaillon;
uniform vec3 soukLanternes[${lanternes}];
uniform vec4 soukFumees[${fumees}];
vec3 soukLueur = vec3(0.0);
float soukHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float soukBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(soukHasard(i), soukHasard(i + vec2(1.0, 0.0)), f.x),
    mix(soukHasard(i + vec2(0.0, 1.0)), soukHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
// Hauteur de la toile : deux ondes de brise, plus une bouffée irrégulière.
float soukToile(vec2 p, float t) {
  return sin(p.x * 21.0 + p.y * 9.0 - t * 1.9) * 0.5 + sin(p.y * 24.0 - p.x * 8.0 - t * 1.3) * 0.3
    + (soukBruit(p * 6.0 - vec2(t * 0.5, t * 0.2)) - 0.5) * 1.1;
}
`;

const couleur = (lanternes, fumees) => /* glsl */`
vec3 soukZone = texture2D(soukMasque, vMapUv).rgb;
float t = soukTemps;
vec2 plan = vMapUv * vec2(1.5, 1.0);
vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
vec2 uvSouk = vMapUv;
float pli = 0.0;
if (soukZone.r > 0.01) {
  float brise = 0.55 + 0.45 * sin(t * 0.37 + plan.x * 2.0);
  float ici = soukToile(plan, t);
  vec2 pente = vec2(soukToile(plan + vec2(0.012, 0.0), t) - ici, soukToile(plan + vec2(0.0, 0.012), t) - ici) / 0.012;
  uvSouk += pente * 0.0005 * brise * soukZone.r * vec2(0.67, 1.0);
  pli = dot(pente, vec2(-0.6, 0.8)) * 0.03 * brise * soukZone.r;
}
// La fumée peinte ondoie sur elle-même.
for (int n = 0; n < ${fumees}; n++) {
  vec2 axe = soukFumees[n].zw - soukFumees[n].xy;
  float s = clamp(dot(pos - soukFumees[n].xy, axe) / dot(axe, axe), 0.0, 1.0);
  float ecart = distance(pos, soukFumees[n].xy + axe * s);
  float zone = smoothstep(34.0, 12.0, ecart) * smoothstep(0.02, 0.3, s) * smoothstep(1.0, 0.85, s);
  uvSouk += zone * vec2(sin(s * 9.0 - t * 1.6), cos(s * 7.0 - t * 1.2)) * vec2(0.0035, 0.004);
}
vec4 soukCouleur = texture2D(map, uvSouk);
soukCouleur.rgb *= clamp(1.0 + pli, 0.55, 1.6);
if (soukZone.b > 0.5) {
  // Deux copies décalées d'une demi-période : l'eau descend sans saut.
  float phase = t / ${SOUK_CYCLE.toFixed(1)} + soukBruit(plan * 6.0) * 0.3;
  float a = fract(phase), b = fract(phase + 0.5);
  vec2 onde = vec2(sin(plan.y * 40.0 + t * 2.2), 0.0) * 0.0009;
  vec2 course = vec2(0.0, ${(SOUK_COURSE / HAUTEUR).toFixed(5)});
  vec3 eau = mix(texture2D(map, vMapUv + onde + course * (a - 0.5)).rgb, texture2D(map, vMapUv + onde + course * (b - 0.5)).rgb, abs(2.0 * a - 1.0));
  // Filets de lumière étirés par le courant, plus fins que l'eau peinte.
  float serpente = plan.x + 0.0035 * sin(plan.y * 31.0 + t * 1.3) + 0.0025 * sin(plan.y * 67.0 + t * 2.1);
  float filet = 1.0 - abs(2.0 * soukBruit(vec2(serpente * 130.0, plan.y * 9.0 + t * 1.1)) - 1.0);
  float coupe = soukBruit(vec2(serpente * 70.0 + 9.0, plan.y * 19.0 + t * 1.9));
  soukCouleur.rgb = eau * 1.15;
  soukLueur += vec3(0.12, 0.36, 0.4) * pow(filet, 7.0) * smoothstep(0.35, 0.8, coupe) * 0.5;
}
float clair = dot(soukCouleur.rgb, vec3(0.3, 0.59, 0.11));

// Le reflet qui fait le tour du médaillon n'accroche que le laiton et l'émail.
vec2 rayonnant = plan - soukMedaillon.xy;
float rayon = length(rayonnant) / soukMedaillon.z;
if (rayon < 1.02) {
  float angle = atan(rayonnant.y, rayonnant.x) + t * ${((2 * Math.PI) / SOUK_TOUR).toFixed(5)};
  float reflet = pow(0.5 + 0.5 * cos(angle * 2.0 + rayon * 1.4), 10.0);
  float laiton = smoothstep(0.03, 0.12, soukCouleur.r - soukCouleur.b);
  float email = smoothstep(0.02, 0.14, soukCouleur.b - soukCouleur.r);
  float bord = smoothstep(1.02, 0.98, rayon);
  soukLueur += soukCouleur.rgb * (vec3(1.0, 0.82, 0.5) * laiton * 1.5 + vec3(0.5, 0.9, 1.0) * email * 1.3) * reflet * bord;
  vec2 grille = plan * 150.0;
  float grain = soukHasard(floor(grille));
  soukLueur += vec3(1.0, 0.92, 0.7) * step(0.97, grain) * smoothstep(0.34, 0.0, length(fract(grille) - 0.5)) * bord * (laiton + email)
    * pow(0.5 + 0.5 * sin(t * (0.7 + (grain - 0.97) * 40.0) + grain * 900.0), 10.0) * 0.6;
}
for (int n = 0; n < ${lanternes}; n++) {
  vec3 lanterne = soukLanternes[n];
  float loin = distance(pos, lanterne.xy) / lanterne.z;
  float vacille = 0.45 + 0.85 * soukBruit(vec2(t * 3.6 + float(n) * 7.0, 3.0));
  soukLueur += soukCouleur.rgb * vec3(1.0, 0.6, 0.24) * vacille * exp(-loin * loin * 1.7) * 0.75;
}
// Volutes neuves, du brûle-parfum vers le bout de la fumée peinte.
for (int n = 0; n < ${fumees}; n++) {
  vec2 axe = soukFumees[n].zw - soukFumees[n].xy;
  float longueur = length(axe);
  vec2 dir = axe / longueur;
  vec2 rel = pos - soukFumees[n].xy;
  float s = dot(rel, dir) / longueur;
  if (s > 0.0 && s < 1.25) {
    float travers = dot(rel, vec2(-dir.y, dir.x)) + sin(s * 7.0 - t * 1.1 + float(n) * 2.0) * 9.0 * s + (soukBruit(vec2(s * 5.0 - t * 0.7, float(n))) - 0.5) * 18.0 * s;
    float corps = exp(-pow(travers / (4.0 + 15.0 * s), 2.0));
    float volute = smoothstep(0.25, 0.8, soukBruit(vec2(s * 6.0 - t * 0.9, travers * 0.09 + float(n) * 5.0)));
    soukCouleur.rgb = mix(soukCouleur.rgb, vec3(0.34, 0.35, 0.4), corps * volute * smoothstep(0.0, 0.1, s) * smoothstep(1.25, 0.5, s) * 0.55);
  }
}
diffuseColor *= soukCouleur;
`;

/** Branche la brise, l'eau et les lanternes sur la matière de la table. */
export function installerSoukVivant(material, zones) {
  const masque = masqueSouk(zones);
  const { lanternes, fumees, medaillon: [x, y, r] } = zones;
  const uniforms = {
    soukMasque: { value: masque }, soukTemps: { value: 0 },
    // Repère texture à l'échelle de la hauteur : v monte, l'image descend.
    soukMedaillon: { value: new THREE.Vector3((x / LARGEUR) * 1.5, 1 - y / HAUTEUR, r / HAUTEUR) },
    soukLanternes: { value: lanternes.map((lanterne) => new THREE.Vector3(...lanterne)) },
    soukFumees: { value: fumees.map((fumee) => new THREE.Vector4(...fumee)) },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${declarations(lanternes.length, fumees.length)}`)
      .replace('#include <map_fragment>', couleur(lanternes.length, fumees.length))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += soukLueur;');
  };
  material.customProgramCacheKey = () => `souk-vivant-${lanternes.length}-${fumees.length}`;
  return {
    animer(temps) { uniforms.soukTemps.value = temps; },
    dispose() { masque.dispose(); },
  };
}
