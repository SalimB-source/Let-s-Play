/**
 * L'Erg du Sahara, animé par la carte graphique dans la scène 3D.
 *
 * - le vent fait glisser les rides des dunes et pousse des voiles de sable ;
 * - les deux tentes ondulent, les palmes et leurs ombres balancent ;
 * - les deux feux de camp rougeoient et lâchent des étincelles ;
 * - au centre, le soleil gravé s'éclaire rayon après rayon et les huit
 *   turquoises lui répondent.
 *
 * Les colonnes, les jarres et les dalles ne bougent pas. Les zones viennent de
 * `rpgDecorsAnimes.js` (repère 1200×800).
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Distance (repère 1200×800) et durée (s) d'un cycle des rides de sable. */
export const ERG_COURSE = 16;
export const ERG_CYCLE = 6;
/** Durée (s) d'un tour de lumière dans le soleil gravé. */
export const ERG_TOUR = 20;

/** Rouge : les tentes. Bleu : les dunes. Les bords sont fondus vers l'intérieur. */
function masqueErg({ tentes, dunes }) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR / 2;
  canvas.height = HAUTEUR / 2;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(0.5, 0.5);
  context.lineJoin = 'round';
  const nappe = (contour, canal, bord) => {
    const trace = new Path2D(contour);
    context.save();
    context.globalCompositeOperation = 'lighter';
    context.fillStyle = canal(255);
    context.fill(trace);
    context.clip(trace);
    context.globalCompositeOperation = 'difference';
    context.strokeStyle = canal(31);
    for (let i = 8; i > 0; i -= 1) { context.lineWidth = (bord * 2 * i) / 8; context.stroke(trace); }
    context.restore();
  };
  tentes.forEach((contour) => nappe(contour, (v) => `rgb(${v}, 0, 0)`, 26));
  dunes.forEach((contour) => nappe(contour, (v) => `rgb(0, 0, ${v})`, 30));
  return new THREE.CanvasTexture(canvas);
}

const declarations = (palmes, feux, gemmes) => /* glsl */`
uniform sampler2D ergMasque;
uniform float ergTemps;
uniform vec4 ergPalmes[${palmes}];
uniform vec3 ergFeux[${feux}];
uniform vec3 ergGemmes[${gemmes}];
vec3 ergLueur = vec3(0.0);
float ergHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ergBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(ergHasard(i), ergHasard(i + vec2(1.0, 0.0)), f.x),
    mix(ergHasard(i + vec2(0.0, 1.0)), ergHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
// Hauteur de la toile : deux ondes de vent, plus une bouffée irrégulière.
float ergToile(vec2 p, float t) {
  return sin(p.x * 0.052 + p.y * 0.021 - t * 2.1) * 0.5 + sin(p.y * 0.058 - p.x * 0.019 - t * 1.4) * 0.3
    + (ergBruit(p * 0.016 - vec2(t * 0.6, t * 0.25)) - 0.5) * 1.2;
}
`;

// `pos` est le repère 1200×800 de la peinture, y vers le bas.
const couleur = (palmes, feux, gemmes) => /* glsl */`
vec3 ergZone = texture2D(ergMasque, vMapUv).rgb;
float t = ergTemps;
const vec2 versUv = vec2(1.0 / ${LARGEUR}.0, -1.0 / ${HAUTEUR}.0);
vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
vec2 ecart = pos - vec2(${LARGEUR / 2}.0, 401.5);
float loin = length(ecart);
float rafale = 0.45 + 0.55 * smoothstep(0.25, 0.75, ergBruit(vec2(pos.x * 0.004 - t * 0.32, pos.y * 0.003)));
vec2 ou = vec2(0.0);
float pli = 0.0;
if (ergZone.r > 0.01) {
  float ici = ergToile(pos, t);
  vec2 pente = (vec2(ergToile(pos + vec2(4.0, 0.0), t), ergToile(pos + vec2(0.0, 4.0), t)) - ici) / 4.0;
  ou += pente * 42.0 * rafale * ergZone.r;
  pli = dot(pente, vec2(0.6, 0.8)) * 7.0 * rafale * ergZone.r;
}
// Chaque palme plie d'autant plus qu'elle est loin du tronc.
for (int n = 0; n < ${palmes}; n++) {
  vec4 palme = ergPalmes[n];
  vec2 bras = pos - palme.xy;
  float portee = length(bras) / palme.z;
  if (portee < 1.15) {
    float tient = smoothstep(0.0, 0.55, portee) * smoothstep(1.15, 0.85, portee);
    float angle = atan(bras.y, bras.x);
    float balance = sin(t * 1.3 + palme.w) + 0.55 * sin(t * 2.3 + palme.w * 1.7 + angle * 2.0) + 0.35 * sin(t * 4.1 + angle * 5.0);
    ou += tient * rafale * (vec2(-bras.y, bras.x) * 0.026 * balance + vec2(1.5, 0.8) * sin(t * 0.9 + palme.w));
  }
}
vec4 ergCouleur = texture2D(map, vMapUv + ou * versUv);
ergCouleur.rgb *= clamp(1.0 + pli, 0.6, 1.7);

if (ergZone.b > 0.01) {
  // Deux copies décalées d'une demi-période : les rides migrent sans saut.
  float phase = t / ${ERG_CYCLE.toFixed(1)} + ergBruit(pos * 0.02) * 0.4;
  float a = fract(phase), b = fract(phase + 0.5);
  vec2 course = -vec2(0.8, 0.6) * ${ERG_COURSE.toFixed(1)} * ergZone.b;
  vec3 duneA = texture2D(map, vMapUv + (ou + course * (a - 0.5)) * versUv).rgb;
  vec3 duneB = texture2D(map, vMapUv + (ou + course * (b - 0.5)) * versUv).rgb;
  ergCouleur.rgb = mix(ergCouleur.rgb, mix(duneA, duneB, abs(2.0 * a - 1.0)), smoothstep(0.0, 0.3, ergZone.b));
}
float clair = dot(ergCouleur.rgb, vec3(0.3, 0.59, 0.11));

// Les voiles de sable courent au ras du sol, surtout aux bords.
float bord = smoothstep(190.0, 420.0, abs(ecart.x));
vec2 vent = vec2(dot(pos, vec2(0.86, 0.5)), dot(pos, vec2(-0.5, 0.86)));
vent.y += 9.0 * sin(vent.x * 0.012 - t * 0.5);
float voile = ergBruit(vec2(vent.x * 0.008 - t * 0.6, vent.y * 0.024)) * ergBruit(vec2(vent.x * 0.02 - t * 1.2, vent.y * 0.075 + 5.0));
ergCouleur.rgb += vec3(0.42, 0.3, 0.17) * smoothstep(0.2, 0.7, voile) * (0.12 + clair) * rafale * (0.12 + 0.88 * bord) * (1.0 - 0.6 * ergZone.r);
vec2 grille = vec2(vent.x - t * 62.0, vent.y) * vec2(0.13, 0.3);
float grain = ergHasard(floor(grille));
ergLueur += vec3(1.0, 0.82, 0.52) * step(0.985, grain) * smoothstep(0.45, 0.05, length(fract(grille) - 0.5)) * rafale * bord * smoothstep(0.08, 0.3, clair) * 0.4;

if (loin < 146.0) {
  // La lumière passe d'un rayon du soleil gravé à l'autre, puis gagne l'anneau.
  float tour = fract(atan(ecart.x, -ecart.y) / 6.2831853 - t / ${ERG_TOUR.toFixed(1)});
  float passage = pow(tour, 6.0) * smoothstep(1.0, 0.97, tour);
  float rayons = smoothstep(44.0, 50.0, loin) * smoothstep(97.0, 90.0, loin);
  float anneau = smoothstep(103.0, 108.0, loin) * smoothstep(146.0, 141.0, loin);
  float coeur = smoothstep(47.0, 40.0, loin) * (0.5 + 0.5 * sin(t * 0.9));
  float trait = smoothstep(0.24, 0.42, clair);
  ergLueur += vec3(1.0, 0.66, 0.24) * trait * (rayons * (0.05 + 0.8 * passage) + anneau * passage * 0.35 + coeur * 0.16);
}
for (int n = 0; n < ${gemmes}; n++) {
  vec3 gemme = ergGemmes[n];
  float dedans = 1.0 - smoothstep(0.75, 1.05, distance(pos, gemme.xy) / gemme.z);
  float rang = fract(t / ${ERG_TOUR.toFixed(1)} - float(n) / ${gemmes}.0);
  ergLueur += ergCouleur.rgb * dedans * (0.12 + 1.5 * smoothstep(0.0, 0.03, rang) * smoothstep(0.26, 0.05, rang));
}

for (int n = 0; n < ${feux}; n++) {
  vec3 feu = ergFeux[n];
  float portee = distance(pos, feu.xy) / feu.z;
  if (portee < 4.0) {
    float decale = float(n) * 7.3;
    float vacille = 0.55 + 0.6 * ergBruit(vec2(t * 3.6 + decale, decale));
    float braise = smoothstep(0.2, 0.5, ergCouleur.r - ergCouleur.b) * (1.0 - smoothstep(0.9, 1.1, portee));
    float couve = ergBruit(pos * 0.2 + vec2(decale, -t * 0.9));
    ergLueur += ergCouleur.rgb * vec3(1.3, 0.85, 0.5) * braise * (0.3 + 1.6 * couve) * vacille;
    ergLueur += vec3(1.0, 0.42, 0.12) * clair * smoothstep(4.0, 1.0, portee) * smoothstep(0.8, 1.1, portee) * vacille * 0.45;
    vec2 envol = vec2(pos.x - feu.x + sin(pos.y * 0.09 + t + decale) * 5.0, pos.y + t * 26.0) * 0.17;
    float etincelle = ergHasard(floor(envol) + decale);
    float haut = smoothstep(2.6, 0.4, abs(pos.x - feu.x) / feu.z * 2.0) * smoothstep(-3.2, -0.9, (pos.y - feu.y) / feu.z) * step(pos.y, feu.y);
    ergLueur += vec3(1.0, 0.55, 0.18) * step(0.93, etincelle) * smoothstep(0.24, 0.04, length(fract(envol) - 0.5)) * haut * 1.3;
  }
}
diffuseColor *= ergCouleur;
`;

/** Branche le vent, les feux et le soleil gravé sur la matière de la table. */
export function installerErgVivant(material, zones) {
  const { palmes, feux, gemmes } = zones;
  const masque = masqueErg(zones);
  const uniforms = {
    ergMasque: { value: masque },
    ergTemps: { value: 0 },
    ergPalmes: { value: palmes.map((palme) => new THREE.Vector4(...palme)) },
    ergFeux: { value: feux.map((feu) => new THREE.Vector3(...feu)) },
    ergGemmes: { value: gemmes.map((gemme) => new THREE.Vector3(...gemme)) },
  };
  const tailles = [palmes.length, feux.length, gemmes.length];
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${declarations(...tailles)}`)
      .replace('#include <map_fragment>', couleur(...tailles))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += ergLueur;');
  };
  material.customProgramCacheKey = () => `erg-vivant-${tailles.join('-')}`;
  return {
    animer(temps) { uniforms.ergTemps.value = temps; },
    dispose() { masque.dispose(); },
  };
}
