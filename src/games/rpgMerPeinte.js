/**
 * La mer peinte des plateaux côtiers (Navire Pirate, Ruines de Tipaza), animée
 * par la carte graphique dans la scène 3D.
 *
 * L'eau de la peinture coule dans le sens de la houle, des lames plus claires
 * la traversent et l'écume enfle à leur passage. Les contours viennent de
 * `rpgDecorsAnimes.js` : coque, rochers et canons ne bougent pas. Le calque SVG
 * équivalent ne sert plus que de repli, quand la 3D n'est pas disponible.
 *
 * Le Navire Pirate, lui, navigue : toute la coque glisse de gauche à droite et
 * prend du roulis, l'eau s'étire entre elle et le bord de la table.
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Distance parcourue par l'eau pendant un cycle (repère 1200×800) et sa durée. */
export const MER_COURSE = 58;
export const MER_CYCLE = 5.2;

/** Débattement latéral maximal du navire, dans le repère 1200×800. */
export const NAVIRE_ECART = 20;

/**
 * La route du navire : écart latéral (repère 1200×800), lacet (écart de plus
 * par unité de hauteur) et roulis (pente du pont). Les périodes ne tombent
 * jamais ensemble : le balancement ne se répète pas à l'identique. `elan` est
 * la vitesse latérale, ramenée à peu près entre -1 et 1.
 */
export function balancementNavire(t) {
  return {
    ecart: 15 * Math.sin(t * 0.62) + 5 * Math.sin(t * 1.07 + 1.1),
    lacet: 0.009 * Math.sin(t * 0.47 + 0.6),
    // La coque penche en retard sur sa glissade.
    roulis: 0.05 * Math.sin(t * 0.62 - 0.9) + 0.018 * Math.sin(t * 1.33),
    elan: (9.3 * Math.cos(t * 0.62) + 5.35 * Math.cos(t * 1.07 + 1.1)) / 13,
  };
}

/** Direction de la houle (unitaire, repère image, y vers le bas). */
export function directionMer({ dx = 0, dy = 130 }) {
  const norme = Math.hypot(dx, dy) || 1;
  return { x: dx / norme, y: dy / norme };
}

/** Blanc dans l'eau, noir ailleurs ; le bord est adouci vers l'intérieur. */
function masqueMer(mers) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR / 2;
  canvas.height = HAUTEUR / 2;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(0.5, 0.5);
  for (const { contour } of mers) {
    const trace = new Path2D(contour);
    context.fillStyle = '#fff';
    context.fill(trace, 'evenodd');
    // Traits noirs translucides sur la côte : l'eau ralentit près du bord.
    context.strokeStyle = 'rgba(0, 0, 0, .34)';
    for (const largeur of [22, 15, 9, 4]) { context.lineWidth = largeur; context.stroke(trace); }
  }
  return new THREE.CanvasTexture(canvas);
}

const DECLARATIONS = /* glsl */`
uniform sampler2D merMasque;
uniform float merTemps;
uniform vec2 merGauche;
uniform vec2 merDroite;
float merForce = 0.0;
float merHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float merBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(merHasard(i), merHasard(i + vec2(1.0, 0.0)), f.x),
    mix(merHasard(i + vec2(0.0, 1.0)), merHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
`;

// Deux copies de l'eau glissent avec une demi-période d'écart ; chacune est
// invisible quand elle se recale : le courant ne saute et ne recule jamais.
const COULEUR = /* glsl */`
vec4 merFixe = texture2D(map, vMapUv);
merForce = texture2D(merMasque, vMapUv).r;
if (merForce > 0.004) {
  vec2 sens = vMapUv.x < 0.5 ? merGauche : merDroite;
  vec2 plan = vMapUv * vec2(1.5, 1.0);
  float grain = merBruit(plan * 5.0);
  float phase = merTemps / ${MER_CYCLE.toFixed(1)} + grain * 0.6;
  float a = fract(phase), b = fract(phase + 0.5);
  vec2 remous = vec2(sin(plan.y * 46.0 + merTemps * 1.9 + grain * 5.0), cos(plan.x * 52.0 - merTemps * 1.6 + grain * 4.0)) * 0.0028;
  vec2 course = sens * vec2(${(MER_COURSE / LARGEUR).toFixed(5)}, ${(MER_COURSE / HAUTEUR).toFixed(5)});
  vec2 uvA = vMapUv + (remous - course * (a - 0.5)) * merForce;
  vec2 uvB = vMapUv + (remous - course * (b - 0.5)) * merForce;
  // Un point pris hors de l'eau (rocher, coque) est remplacé par la peinture.
  vec3 eauA = mix(merFixe.rgb, texture2D(map, uvA).rgb, smoothstep(0.0, 0.25, texture2D(merMasque, uvA).r));
  vec3 eauB = mix(merFixe.rgb, texture2D(map, uvB).rgb, smoothstep(0.0, 0.25, texture2D(merMasque, uvB).r));
  vec3 eau = mix(eauA, eauB, abs(2.0 * a - 1.0));
  // Les lames : des crêtes irrégulières qui avancent et font gonfler l'écume.
  float lame = sin(dot(plan, sens) * 26.0 - merTemps * 1.7 + merBruit(plan * 4.0 + merTemps * 0.1) * 7.0 + merBruit(plan * 13.0) * 2.5);
  float ecume = smoothstep(0.12, 0.5, dot(eau, vec3(0.3, 0.5, 0.2)));
  eau *= 1.0 + lame * (0.17 + 0.2 * ecume);
  eau += vec3(0.012, 0.03, 0.034) * pow(max(lame, 0.0), 3.0);
  merFixe.rgb = mix(merFixe.rgb, eau, smoothstep(0.0, 0.3, merForce));
}
diffuseColor *= merFixe;
`;

const NAVIRE_COMMUN = /* glsl */`
uniform vec3 navireRoute;
uniform vec2 navireEchelle;
// Entier sur la coque et les canons, nul au bord de la table.
float navireTenue(float x) { return 1.0 - smoothstep(472.0, 600.0, abs(x - 600.0)); }
`;

// Les sommets glissent avec la coque : peinture, relief et ombrage bougent
// ensemble. Près du bord de la vue (téléphone), le maillage reste en place et
// c'est la peinture qui glisse, sinon un vide s'ouvrirait.
const NAVIRE_UV = /* glsl */`
#include <uv_vertex>
vec2 navirePos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
float navirePoids = navireTenue(navirePos.x);
float navireEcart = navirePoids * (navireRoute.x + navireRoute.y * (400.0 - navirePos.y));
float navireMaille = smoothstep(0.0, 0.16, 1.0 - abs(position.x) / navireEchelle.y);
vMapUv.x -= navireEcart * (1.0 - navireMaille) / ${LARGEUR}.0;
#ifdef USE_BUMPMAP
  vBumpMapUv.x -= navireEcart * (1.0 - navireMaille) / ${LARGEUR}.0;
#endif
`;

const navireCouleur = (feux) => /* glsl */`
{
  vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
  // L'écume gonfle du côté où la coque pousse l'eau.
  float cote = sign(pos.x - 600.0);
  float pousse = max(0.0, cote * navireElan) * smoothstep(90.0, 0.0, abs(abs(pos.x - 600.0) - 440.0));
  merFixe.rgb += merFixe.rgb * merForce * pousse * smoothstep(0.08, 0.4, merFixe.g) * 0.7;
  // Le pont prend et perd la lumière avec le roulis.
  merFixe.rgb *= 1.0 - (1.0 - smoothstep(0.0, 0.2, merForce)) * navireRoute.z * (pos.x - 600.0) / 400.0 * 2.2;
  // Le halo des fanaux suit la coque.
  for (int n = 0; n < ${feux}; n++) {
    float portee = distance(pos, navireFeux[n]) / 62.0;
    float vacille = 0.55 + 0.7 * merBruit(vec2(merTemps * 2.6 + float(n) * 7.3, float(n) * 5.0));
    navireLueur += vec3(1.0, 0.42, 0.1) * exp(-portee * portee * 3.6) * vacille * 0.13;
  }
}
diffuseColor *= merFixe;
`;

/**
 * Branche la mer sur la matière de la table ; renvoie de quoi la faire vivre.
 * Avec `navire`, la coque bouge aussi ; ses `feux` la suivent.
 */
export function installerMerPeinte(material, mers, navire = null) {
  const masque = masqueMer(mers);
  // Repère texture : v monte, alors que l'image descend.
  const sens = mers.map(directionMer).map(({ x, y }) => new THREE.Vector2(x, -y));
  const uniforms = {
    merMasque: { value: masque }, merTemps: { value: 0 },
    merGauche: { value: sens[0] }, merDroite: { value: sens[1] ?? sens[0] },
  };
  if (navire) Object.assign(uniforms, {
    navireRoute: { value: new THREE.Vector3() },
    // Largeur de la peinture et demi-largeur du maillage, en unités de scène.
    navireEchelle: { value: new THREE.Vector2(1, 1) },
    navireElan: { value: 0 },
    navireFeux: { value: navire.feux.map(([x, y]) => new THREE.Vector2(x, y)) },
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${DECLARATIONS}`)
      .replace('#include <map_fragment>', COULEUR)
      // Le grain gravé dans la peinture ne doit pas rester figé sous les vagues.
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, merForce));');
    if (!navire) return;
    const { length } = navire.feux;
    shader.fragmentShader = shader.fragmentShader
      .replace('uniform vec2 merDroite;', `uniform vec2 merDroite;\nuniform vec3 navireRoute;\nuniform float navireElan;\nuniform vec2 navireFeux[${length}];\nvec3 navireLueur = vec3(0.0);`)
      .replace('diffuseColor *= merFixe;', navireCouleur(length))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += navireLueur;');
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${NAVIRE_COMMUN}`)
      .replace('#include <uv_vertex>', NAVIRE_UV)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
transformed.x += navireEcart * navireMaille * navireEchelle.x / ${LARGEUR}.0;
// Ce qui dépasse du pont penche avec le roulis ; le pont, lui, reste dans le cadre.
transformed.x += position.z * navirePoids * navireRoute.z * 0.8;`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
objectNormal = normalize(objectNormal + vec3(navirePoids * navireRoute.z * 1.6, 0.0, 0.0));`);
  };
  material.customProgramCacheKey = () => (navire ? `mer-navire-${navire.feux.length}` : 'mer-peinte');
  return {
    /** `route` : celle que suivent aussi les créatures (`rpgCreaturesNavire.js`). */
    animer(temps, route = null) {
      uniforms.merTemps.value = temps;
      if (!navire) return;
      const { ecart, lacet, roulis, elan } = route ?? balancementNavire(temps);
      uniforms.navireRoute.value.set(ecart, lacet, roulis);
      uniforms.navireElan.value = elan;
    },
    /** Taille de la peinture et du maillage dans la scène, à chaque mise en page. */
    mesurer(largeurPeinture, largeurMaillage) {
      uniforms.navireEchelle?.value.set(largeurPeinture, largeurMaillage / 2);
    },
    dispose() { masque.dispose(); },
  };
}
