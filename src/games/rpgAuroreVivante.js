/**
 * Les Îles célestes, animées par la carte graphique dans la scène 3D.
 *
 * - une aurore boréale ondule : la glace la reflète en grand, la neige n'en
 *   prend qu'une teinte ; les traits de givre du sceau l'accrochent ;
 * - les nuages dérivent dans le vide, de part et d'autre de l'île ;
 * - les sapins frémissent, la neige scintille, les lanternes vacillent.
 *
 * Les rochers, la glace et les pierres levées ne bougent pas. Les zones
 * viennent de `rpgDecorsAnimes.js` (repère 1200×800).
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Distance (repère 1200×800) et durée (s) d'un cycle de dérive des nuages. */
export const NUAGES_COURSE = 46;
export const NUAGES_CYCLE = 14;

/** Rouge : les sapins. Vert : la glace. Bleu : le ciel sous l'île. */
function masqueAurore({ sapins, glace, cieux }) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR / 2;
  canvas.height = HAUTEUR / 2;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(0.5, 0.5);
  context.globalCompositeOperation = 'lighter';
  context.lineJoin = 'round';
  // Remplissage puis bord dégradé vers l'intérieur, en couches translucides.
  const nappe = (contour, canal, bord) => {
    const trace = new Path2D(contour);
    context.save();
    context.globalCompositeOperation = 'lighter';
    context.fillStyle = canal(255);
    context.fill(trace);
    context.clip(trace);
    context.globalCompositeOperation = 'difference';
    context.strokeStyle = canal(50);
    for (let i = 5; i > 0; i -= 1) { context.lineWidth = (bord * 2 * i) / 5; context.stroke(trace); }
    context.restore();
  };
  nappe(glace, (v) => `rgb(0, ${v}, 0)`, 26);
  cieux.forEach((contour) => nappe(contour, (v) => `rgb(0, 0, ${v})`, 14));
  for (const [x, y, r] of sapins) {
    const degrade = context.createRadialGradient(x, y, 0, x, y, r);
    degrade.addColorStop(0, 'rgba(255, 0, 0, 0)');
    degrade.addColorStop(0.6, 'rgba(255, 0, 0, .9)');
    degrade.addColorStop(1, 'rgba(255, 0, 0, 0)');
    context.fillStyle = degrade;
    context.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  return new THREE.CanvasTexture(canvas);
}

const declarations = (lanternes) => /* glsl */`
uniform sampler2D auroreMasque;
uniform float auroreTemps;
uniform vec3 auroreLanternes[${lanternes}];
vec3 auroreLueur = vec3(0.0);
float auroreHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float auroreBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(auroreHasard(i), auroreHasard(i + vec2(1.0, 0.0)), f.x),
    mix(auroreHasard(i + vec2(0.0, 1.0)), auroreHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
// Un rideau : une frange nette et ondulante, puis un voile qui s'étire en rayons.
vec3 auroreRideau(vec2 p, float graine, float t, vec3 bas, vec3 haut) {
  float onde = 0.13 * sin(p.x * 3.1 + t * 0.21 + graine) + 0.06 * sin(p.x * 7.3 - t * 0.33 + graine * 2.0)
    + 0.1 * (auroreBruit(vec2(p.x * 2.2 - t * 0.07, graine)) - 0.5);
  float d = p.y - onde;
  float voile = smoothstep(-0.03, 0.02, d) * exp(-max(d, 0.0) * 4.6);
  float rayons = 0.45 + 0.55 * auroreBruit(vec2(p.x * 26.0 + t * 0.35 + d * 2.0, graine + t * 0.12));
  float souffle = 0.25 + 0.75 * smoothstep(0.25, 0.75, auroreBruit(vec2(p.x * 1.7 + t * 0.1, graine * 3.0 + t * 0.05)));
  return mix(bas, haut, smoothstep(0.02, 0.36, d)) * voile * rayons * souffle;
}
`;

const couleur = (lanternes) => /* glsl */`
vec3 auroreZone = texture2D(auroreMasque, vMapUv).rgb;
float t = auroreTemps;
vec2 plan = vMapUv * vec2(1.5, 1.0);
vec2 frisson = vec2(sin(t * 1.3 + plan.y * 17.0), cos(t * 1.1 + plan.x * 19.0)) * 0.0022 * auroreZone.r;
vec4 auroreCouleur = texture2D(map, vMapUv + frisson * vec2(0.8, 1.2));
if (auroreZone.b > 0.01) {
  // Deux copies décalées d'une demi-période : les nuages dérivent sans saut.
  float phase = t / ${NUAGES_CYCLE.toFixed(1)} + auroreBruit(plan * 3.0) * 0.5;
  float a = fract(phase), b = fract(phase + 0.5);
  vec2 course = vec2(0.35 * ${(NUAGES_COURSE / LARGEUR).toFixed(5)}, ${(NUAGES_COURSE / HAUTEUR).toFixed(5)}) * auroreZone.b;
  vec2 uvA = vMapUv - course * (a - 0.5), uvB = vMapUv - course * (b - 0.5);
  vec3 cielA = mix(auroreCouleur.rgb, texture2D(map, uvA).rgb, smoothstep(0.0, 0.3, texture2D(auroreMasque, uvA).b));
  vec3 cielB = mix(auroreCouleur.rgb, texture2D(map, uvB).rgb, smoothstep(0.0, 0.3, texture2D(auroreMasque, uvB).b));
  vec3 ciel = mix(cielA, cielB, abs(2.0 * a - 1.0));
  ciel *= 0.75 + 0.6 * auroreBruit(plan * vec2(4.0, 3.0) + vec2(-t * 0.03, t * 0.08));
  auroreCouleur.rgb = mix(auroreCouleur.rgb, ciel, smoothstep(0.0, 0.3, auroreZone.b));
}
// L'aurore traverse l'île en biais ; la glace la trouble à peine.
vec2 biais = mat2(0.94, 0.34, -0.34, 0.94) * (plan - vec2(0.75, 0.5));
biais += (vec2(auroreBruit(plan * 9.0), auroreBruit(plan * 9.0 + 17.0)) - 0.5) * 0.03 * auroreZone.g;
float lent = t * 0.7;
vec3 aurore = auroreRideau(biais + vec2(0.0, 0.34), 1.7, lent, vec3(0.08, 1.0, 0.5), vec3(0.22, 0.3, 0.95))
  + auroreRideau(biais + vec2(0.3, 0.02), 5.1, lent * 1.15, vec3(0.05, 0.9, 0.72), vec3(0.5, 0.22, 0.95)) * 0.85
  + auroreRideau(biais - vec2(0.2, 0.3), 9.4, lent * 0.9, vec3(0.12, 1.0, 0.42), vec3(0.6, 0.2, 0.8)) * 0.75;
float clair = dot(auroreCouleur.rgb, vec3(0.3, 0.59, 0.11));
// Reflet franc sur la glace, givre qui l'accroche, simple teinte sur la neige.
auroreLueur += aurore * auroreZone.g * (0.17 + 0.85 * smoothstep(0.12, 0.5, clair));
auroreLueur += aurore * (1.0 - auroreZone.g) * (0.02 + 0.22 * clair);
// La neige scintille par points.
vec2 grille = plan * 210.0;
float grain = auroreHasard(floor(grille));
float point = smoothstep(0.35, 0.0, length(fract(grille) - 0.5));
auroreLueur += vec3(0.75, 0.9, 1.0) * step(0.988, grain) * point * smoothstep(0.16, 0.45, clair)
  * pow(0.5 + 0.5 * sin(t * (0.8 + grain * 90.0 - 88.0) + grain * 900.0), 8.0) * 0.8;
for (int n = 0; n < ${lanternes}; n++) {
  vec3 lanterne = auroreLanternes[n];
  float loin = distance(vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0), lanterne.xy) / lanterne.z;
  float vacille = 0.6 + 0.7 * auroreBruit(vec2(t * 4.1 + float(n) * 7.0, 3.0));
  auroreLueur += auroreCouleur.rgb * vec3(1.0, 0.55, 0.2) * vacille * exp(-loin * loin * 1.6) * 0.5;
}
diffuseColor *= auroreCouleur;
`;

/** Branche l'aurore, les nuages et les lanternes sur la matière de la table. */
export function installerAuroreVivante(material, zones) {
  const masque = masqueAurore(zones);
  const uniforms = {
    auroreMasque: { value: masque }, auroreTemps: { value: 0 },
    auroreLanternes: { value: zones.lanternes.map((lanterne) => new THREE.Vector3(...lanterne)) },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${declarations(zones.lanternes.length)}`)
      .replace('#include <map_fragment>', couleur(zones.lanternes.length))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += auroreLueur;');
  };
  material.customProgramCacheKey = () => `aurore-vivante-${zones.lanternes.length}`;
  return {
    animer(temps) { uniforms.auroreTemps.value = temps; },
    dispose() { masque.dispose(); },
  };
}
