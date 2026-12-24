/**
 * Les Plaines de Yōtei, animées par la carte graphique dans la scène 3D.
 *
 * - des rafales traversent la plaine en diagonale : les hautes herbes se
 *   couchent sur leur passage et leurs plumets argentés s'éclairent ;
 * - le feuillage du ginkgo et de l'érable frémit, plus vite et moins loin ;
 * - la rafale laisse un voile de lumière à peine visible sur les dalles.
 *
 * Les rochers, les lanternes, le sabre, le chapeau et le shamisen ne bougent
 * pas. Les zones viennent de `rpgDecorsAnimes.js` (repère 1200×800).
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Durée (s) entre deux rafales au même endroit. */
export const PLAINE_RAFALE = 6.5;

/** Rouge : les herbes. Vert : les feuillages. Noir : ce qui reste immobile. */
function masquePlaine({ herbes, feuillages, fixes }) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR / 2;
  canvas.height = HAUTEUR / 2;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(0.5, 0.5);
  context.lineJoin = 'round';
  for (const contour of herbes) {
    const trace = new Path2D(contour);
    context.save();
    context.clip(trace);
    context.fillStyle = '#f00';
    context.fill(trace);
    // Le pied des herbes tient au sol : le mouvement s'éteint vers le bord.
    context.strokeStyle = 'rgba(0, 0, 0, .3)';
    for (const largeur of [44, 32, 20, 10]) { context.lineWidth = largeur; context.stroke(trace); }
    context.restore();
  }
  const tache = ([x, y, rx, ry], couleur, plein) => {
    const degrade = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    degrade.addColorStop(0, `rgba(${couleur}, 1)`);
    degrade.addColorStop(plein, `rgba(${couleur}, 1)`);
    degrade.addColorStop(1, `rgba(${couleur}, 0)`);
    context.save();
    context.translate(x, y);
    context.scale(rx, ry);
    context.fillStyle = degrade;
    context.fillRect(-1, -1, 2, 2);
    context.restore();
  };
  feuillages.forEach((zone) => tache(zone, '0, 255, 0', 0.6));
  fixes.forEach((zone) => tache(zone, '0, 0, 0', 0.8));
  return new THREE.CanvasTexture(canvas);
}

const DECLARATIONS = /* glsl */`
uniform sampler2D plaineMasque;
uniform float plaineTemps;
float plaineHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float plaineBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(plaineHasard(i), plaineHasard(i + vec2(1.0, 0.0)), f.x),
    mix(plaineHasard(i + vec2(0.0, 1.0)), plaineHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
`;

const COULEUR = /* glsl */`
float t = plaineTemps;
vec2 plan = vMapUv * vec2(1.5, 1.0);
vec2 vent = vec2(0.94, 0.34);
// Le front de la rafale ondule : il n'arrive jamais partout en même temps.
float front = dot(plan, vent) * 1.15 + (plaineBruit(plan * 3.0 + t * 0.05) - 0.5) * 0.55;
float cycle = fract(t / ${PLAINE_RAFALE.toFixed(1)} - front);
float rafale = smoothstep(0.0, 0.16, cycle) * (1.0 - smoothstep(0.16, 0.62, cycle));
float grain = plaineBruit(plan * 26.0);
vec2 zone = texture2D(plaineMasque, vMapUv).rg;
// L'herbe se couche dans le vent, puis se relève en tremblant.
float penche = rafale * 0.012 + sin(t * 2.1 + plan.x * 17.0 + plan.y * 9.0 + grain * 2.0) * (0.0016 + 0.0026 * rafale);
vec2 ecart = vent * penche * zone.r;
ecart += vec2(sin(t * 3.7 + plan.y * 41.0 + grain * 4.0), cos(t * 3.1 + plan.x * 37.0 + grain * 3.0))
  * (0.0011 + 0.0021 * rafale) * zone.g;
vec2 uvVent = vMapUv - ecart * vec2(0.6667, 1.0);
// Un point pris sur un rocher ou une lanterne est rendu à sa place.
vec2 zoneVent = texture2D(plaineMasque, uvVent).rg;
uvVent = mix(vMapUv, uvVent, smoothstep(0.0, 0.2, max(zoneVent.r, zoneVent.g)));
vec4 plaineCouleur = texture2D(map, uvVent);
float clair = smoothstep(0.1, 0.6, dot(plaineCouleur.rgb, vec3(0.3, 0.5, 0.2)));
plaineCouleur.rgb *= 1.0 + zone.r * (rafale * (0.22 + 0.55 * clair) - 0.06) + zone.g * rafale * 0.16;
plaineCouleur.rgb += vec3(0.05, 0.042, 0.026) * rafale * clair * zone.r;
plaineCouleur.rgb *= 1.0 + 0.07 * rafale * (1.0 - max(zone.r, zone.g));
diffuseColor *= plaineCouleur;
`;

/** Branche le vent des plaines sur la matière de la table. */
export function installerPlaineVivante(material, zones) {
  const masque = masquePlaine(zones);
  const uniforms = { plaineMasque: { value: masque }, plaineTemps: { value: 0 } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${DECLARATIONS}`)
      .replace('#include <map_fragment>', COULEUR);
  };
  material.customProgramCacheKey = () => 'plaine-vivante';
  return {
    animer(temps) { uniforms.plaineTemps.value = temps; },
    dispose() { masque.dispose(); },
  };
}
