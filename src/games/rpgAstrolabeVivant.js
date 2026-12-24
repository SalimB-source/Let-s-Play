/**
 * La Table des Heures, animée par la carte graphique dans la scène 3D.
 *
 * - les anneaux peints de l'astrolabe tournent lentement, chacun à son rythme ;
 *   celui qui porte `cran` avance par petits à-coups, comme une horloge ;
 * - un reflet doux glisse sur le bronze et les étoiles d'or scintillent ;
 * - les flammes peintes des bougies tremblent.
 *
 * Le bois et les objets ne bougent pas. Les zones viennent de
 * `rpgDecorsAnimes.js` (repère 1200×800).
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Durée (s) entre deux crans d'un anneau d'horlogerie. */
export const ASTROLABE_CRAN = 2;
const TOUR = Math.PI * 2;

/** L'angle (radians) d'un anneau à l'instant `t`. */
export function angleAnneau({ vitesse = 0, cran = 0 }, t) {
  if (!cran) return (vitesse * t) % TOUR;
  const rang = Math.floor(t / ASTROLABE_CRAN);
  // Le cran part vite et se pose en douceur, puis l'anneau attend.
  const elan = Math.min(1, ((t / ASTROLABE_CRAN) - rang) / 0.3);
  return (cran * (rang + 1 - (1 - elan) ** 3)) % TOUR;
}

const declarations = (anneaux, flammes) => /* glsl */`
uniform float astroTemps;
uniform vec2 astroCentre;
uniform vec4 astroAnneaux[${anneaux}];
uniform vec3 astroFlammes[${flammes}];
vec3 astroLueur = vec3(0.0);
float astroDisque = 0.0;
float astroHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float astroBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(astroHasard(i), astroHasard(i + vec2(1.0, 0.0)), f.x),
    mix(astroHasard(i + vec2(0.0, 1.0)), astroHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
`;

// `plan` est le repère 1200×800 de la peinture, y vers le bas.
const couleur = (anneaux, flammes) => /* glsl */`
vec2 plan = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
vec4 astroCouleur = texture2D(map, vMapUv);
vec2 bras = plan - astroCentre;
float portee = length(bras);
for (int n = 0; n < ${anneaux}; n++) {
  vec4 anneau = astroAnneaux[n];
  // Fondu de deux unités dans la rainure sombre qui sépare les anneaux.
  float dedans = smoothstep(anneau.x, anneau.x + 2.0, portee) * (1.0 - smoothstep(anneau.y - 2.0, anneau.y, portee));
  if (dedans > 0.0) {
    vec2 tourne = astroCentre + vec2(bras.x * anneau.z + bras.y * anneau.w, bras.y * anneau.z - bras.x * anneau.w);
    vec3 peint = texture2D(map, vec2(tourne.x / ${LARGEUR}.0, 1.0 - tourne.y / ${HAUTEUR}.0)).rgb;
    float eclat = max(peint.r, max(peint.g, peint.b));
    float metal = smoothstep(0.02, 0.14, peint.r - peint.b);
    float reflet = pow(0.5 + 0.5 * cos(2.0 * atan(bras.y, bras.x) - astroTemps * 0.22 + float(n) * 0.9), 4.0);
    peint *= 1.0 + metal * reflet * 0.42;
    float etoile = pow(astroBruit(tourne * 0.11 + astroTemps * 0.55), 3.0);
    astroLueur += peint * smoothstep(0.22, 0.5, eclat) * etoile * 0.9 * dedans;
    astroCouleur.rgb = mix(astroCouleur.rgb, peint, dedans);
  }
  astroDisque = max(astroDisque, dedans);
}
for (int n = 0; n < ${flammes}; n++) {
  vec3 flamme = astroFlammes[n];
  float force = 1.0 - smoothstep(0.35, 1.0, distance(plan, flamme.xy) / flamme.z);
  if (force > 0.0) {
    float decale = float(n) * 7.3;
    vec2 souffle = vec2(astroBruit(vec2(plan.x * 0.09 + decale, plan.y * 0.09 + astroTemps * 3.1)),
      astroBruit(vec2(plan.x * 0.09 + 31.0, plan.y * 0.09 + decale + astroTemps * 2.6))) - 0.5;
    vec2 ou = plan + souffle * flamme.z * 0.42 * force;
    vec3 feu = texture2D(map, vec2(ou.x / ${LARGEUR}.0, 1.0 - ou.y / ${HAUTEUR}.0)).rgb;
    float vacille = 0.55 + 0.75 * astroBruit(vec2(astroTemps * 4.3 + decale, decale));
    astroCouleur.rgb = mix(astroCouleur.rgb, feu, force);
    astroLueur += feu * smoothstep(0.3, 0.9, feu.r) * vacille * 0.7 * force;
  }
}
diffuseColor *= astroCouleur;
`;

/** Branche l'astrolabe et les bougies sur la matière de la table. */
export function installerAstrolabeVivant(material, { centre, anneaux, flammes }) {
  const uniforms = {
    astroTemps: { value: 0 },
    astroCentre: { value: new THREE.Vector2(...centre) },
    astroAnneaux: { value: anneaux.map(({ r0, r1 }) => new THREE.Vector4(r0, r1, 1, 0)) },
    astroFlammes: { value: flammes.map((flamme) => new THREE.Vector3(...flamme)) },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${declarations(anneaux.length, flammes.length)}`)
      .replace('#include <map_fragment>', couleur(anneaux.length, flammes.length))
      // Le grain gravé resterait figé sous les anneaux qui tournent.
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, astroDisque));')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += astroLueur;');
  };
  material.customProgramCacheKey = () => `astrolabe-vivant-${anneaux.length}-${flammes.length}`;
  return {
    animer(temps) {
      uniforms.astroTemps.value = temps;
      anneaux.forEach((anneau, i) => {
        const angle = angleAnneau(anneau, temps);
        uniforms.astroAnneaux.value[i].z = Math.cos(angle);
        uniforms.astroAnneaux.value[i].w = Math.sin(angle);
      });
    },
    dispose() {},
  };
}
