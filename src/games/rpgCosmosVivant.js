/**
 * La Galaxie des Heures, animée par la carte graphique dans la scène 3D.
 *
 * - la galaxie peinte tourne lentement au fond du puits, sous l'anneau ;
 * - un rayon d'heure parcourt l'anneau et allume les incrustations d'or ;
 * - les cristaux respirent, les nébuleuses des bords dérivent, des étoiles
 *   scintillent.
 *
 * Le ciel brille de sa propre lumière : ni les lampes ni les ombres des ruines
 * ne tombent dessus. La pierre, les couronnes et la statue ne bougent pas.
 * La carte de hauteurs porte aussi les zones : rouge = hauteur, vert = ciel,
 * bleu = cristaux.
 */
import * as THREE from 'three';

/** Durées (s) d'un tour de galaxie et d'un tour du rayon d'heure. */
export const COSMOS_TOUR = 180;
export const COSMOS_HEURE = 24;

/** Angle de la galaxie, toujours dans [0, 2π[ : aucune dérive après des heures. */
export function angleCosmos(secondes, duree = COSMOS_TOUR) {
  const t = Number.isFinite(secondes) ? Math.max(0, secondes) : 0;
  return ((t / duree) % 1) * Math.PI * 2;
}

const DECLARATIONS = /* glsl */`
uniform sampler2D cosmosZones;
uniform float cosmosTemps;
uniform float cosmosAngle;
uniform float cosmosHeure;
uniform vec2 cosmosRayons;
vec3 cosmosLueur = vec3(0.0);
vec3 cosmosFond = vec3(0.0);
float cosmosCiel = 0.0;
float cosmosHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float cosmosBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(cosmosHasard(i), cosmosHasard(i + vec2(1.0, 0.0)), f.x),
    mix(cosmosHasard(i + vec2(0.0, 1.0)), cosmosHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
// Une étoile sur neuf cases environ, chacune à son rythme.
float cosmosEtoiles(vec2 p, float t) {
  vec2 i = floor(p), f = fract(p);
  float tirage = cosmosHasard(i);
  vec2 centre = 0.25 + 0.5 * vec2(cosmosHasard(i + 7.3), cosmosHasard(i + 19.1));
  vec2 d = abs(f - centre);
  float eclat = exp(-dot(d, d) * 420.0) + 0.45 * exp(-d.x * 11.0 - d.y * 90.0) + 0.45 * exp(-d.y * 11.0 - d.x * 90.0);
  float battement = pow(0.5 + 0.5 * sin(t * (0.5 + tirage * 4.0) + tirage * 90.0), 6.0);
  return step(0.89, tirage) * eclat * battement;
}
`;

const COULEUR = /* glsl */`
float t = cosmosTemps;
vec2 plan = vMapUv * vec2(1.5, 1.0);
vec3 zones = texture2D(cosmosZones, vMapUv).rgb;
vec2 puits = (vMapUv - 0.5) / cosmosRayons;
float rho = length(puits);
float co = cos(cosmosAngle), si = sin(cosmosAngle);
vec2 tourne = vec2(co * puits.x - si * puits.y, si * puits.x + co * puits.y);
vec4 cosmosPeint = texture2D(map, vMapUv);
// Le bord noir du puits reste en place : la couture disparaît dans l'ombre.
vec3 galaxie = texture2D(map, 0.5 + tourne * cosmosRayons).rgb;
float dedans = 1.0 - smoothstep(0.95, 0.985, rho);
float ciel = zones.g;
cosmosCiel = ciel;
float bord = ciel * step(1.0, rho);
// Dans le vide des bords, le gaz ondule sans jamais entraîner une ruine.
vec2 derive = vec2(cosmosBruit(plan * 4.0 + t * 0.06) - 0.5, cosmosBruit(plan * 4.0 + 31.0 - t * 0.05) - 0.5) * 0.012;
float libre = bord * texture2D(cosmosZones, vMapUv + derive).g;
vec3 gaz = texture2D(map, vMapUv + derive * libre).rgb * (0.86 + 0.5 * cosmosBruit(plan * 3.0 + vec2(t * 0.07, -t * 0.05)));
vec3 fond = mix(mix(cosmosPeint.rgb, gaz, libre), galaxie, dedans);
// Profondeur : l'anneau porte son ombre sur le ciel, du côté de la lumière.
float ombre = smoothstep(0.86, 1.02, length(puits - vec2(0.03, -0.035)));
fond *= 1.0 - 0.6 * ombre * step(rho, 1.0);
// Le cœur respire ; les bras restent un peu en retrait, derrière les cartes.
fond *= 1.0 + dedans * (-0.12 + 0.3 * exp(-rho * rho * 26.0) * (0.5 + 0.5 * sin(t * 0.55)));
vec2 grille = mix(plan * 26.0, 0.5 + tourne * 11.0 + 40.0, dedans);
fond += vec3(0.62, 0.78, 1.0) * cosmosEtoiles(grille, t) * (0.6 * dedans + 0.7 * bord);
cosmosFond = fond;
// Le rayon d'heure : une tête vive et une traîne, sur l'or de l'anneau.
float angle = atan(puits.x, puits.y);
float retard = fract((cosmosHeure - angle) / 6.2831853);
float passage = exp(-retard * 9.0) + exp(-(1.0 - retard) * 60.0);
float anneau = smoothstep(0.99, 1.01, rho) * (1.0 - smoothstep(1.13, 1.16, rho));
vec3 vu = sqrt(cosmosPeint.rgb);
float dore = smoothstep(0.07, 0.24, vu.r - vu.b);
cosmosLueur += vec3(1.0, 0.62, 0.2) * anneau * passage * (0.04 + 1.0 * dore);
// Les constellations gravées dans les dalles veillent, à peine.
cosmosLueur += vec3(0.9, 0.6, 0.25) * dore * (1.0 - ciel) * (1.0 - anneau) * 0.05 * (0.5 + 0.5 * sin(t * 0.7 + plan.x * 5.0 + plan.y * 3.0));
float souffle = 0.5 + 0.5 * sin(t * 0.9 + cosmosBruit(floor(plan * 7.0)) * 6.28);
cosmosLueur += vec3(0.16, 0.42, 1.0) * zones.b * (0.12 + 0.6 * souffle);
diffuseColor *= cosmosPeint;
`;

/** Branche la vie de la Galaxie sur la matière de la table. */
export function installerCosmosVivant(material, { rayons }, imageZones) {
  const zones = new THREE.Texture(imageZones);
  zones.needsUpdate = true;
  const uniforms = {
    cosmosZones: { value: zones }, cosmosTemps: { value: 0 }, cosmosAngle: { value: 0 }, cosmosHeure: { value: 0 },
    // Repère 1200×800 vers repère texture.
    cosmosRayons: { value: new THREE.Vector2(rayons[0] / 1200, rayons[1] / 800) },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${DECLARATIONS}`)
      .replace('#include <map_fragment>', COULEUR)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += cosmosLueur;')
      // Le ciel ne reçoit ni ombre ni reflet : il remplace la couleur éclairée.
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, cosmosFond, cosmosCiel);\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey = () => 'cosmos-vivant';
  return {
    animer(temps) {
      uniforms.cosmosTemps.value = temps;
      uniforms.cosmosAngle.value = angleCosmos(temps);
      uniforms.cosmosHeure.value = angleCosmos(temps, COSMOS_HEURE);
    },
    dispose() { zones.dispose(); },
  };
}
