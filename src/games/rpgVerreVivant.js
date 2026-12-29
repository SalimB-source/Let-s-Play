/**
 * Le Désert de Verre, animé par la carte graphique dans la scène 3D.
 *
 * - le verre en fusion coule sur les deux bords et sa lueur respire ;
 * - des reflets irisés glissent lentement sur la dalle de verre ;
 * - une décharge part du centre et court dans la rose gravée ;
 * - les cristaux luisent et scintillent, le sable poudroie sur les dunes.
 *
 * Les ruines, les dunes et la dalle ne bougent pas. Les zones viennent de
 * `rpgDecorsAnimes.js` (repère 1200×800).
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Durée (s) entre deux décharges dans la gravure. */
export const VERRE_DECHARGE = 8;
/** Distance (repère 1200×800) et durée (s) d'un cycle de coulée. */
export const VERRE_COURSE = 40;
export const VERRE_CYCLE = 7;

/** Rouge : les cristaux. Vert : la dalle. Bleu : le verre en fusion. */
function masqueVerre({ cristaux, dalle, coulees }) {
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
    context.fillStyle = canal(255);
    context.fill(trace, 'evenodd');
    context.clip(trace, 'evenodd');
    context.globalCompositeOperation = 'difference';
    context.strokeStyle = canal(50);
    for (let i = 5; i > 0; i -= 1) { context.lineWidth = (bord * 2 * i) / 5; context.stroke(trace); }
    context.restore();
  };
  nappe(dalle, (v) => `rgb(0, ${v}, 0)`, 30);
  coulees.forEach((contour) => nappe(contour, (v) => `rgb(0, 0, ${v})`, 8));
  for (const [x, y, r] of cristaux) {
    const degrade = context.createRadialGradient(x, y, 0, x, y, r);
    degrade.addColorStop(0, 'rgb(255, 0, 0)');
    degrade.addColorStop(0.65, 'rgba(255, 0, 0, .8)');
    degrade.addColorStop(1, 'rgba(255, 0, 0, 0)');
    context.fillStyle = degrade;
    context.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  return new THREE.CanvasTexture(canvas);
}

const DECLARATIONS = /* glsl */`
uniform sampler2D verreMasque;
uniform float verreTemps;
uniform vec3 verreRose;
vec3 verreLueur = vec3(0.0);
float verreHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float verreBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(verreHasard(i), verreHasard(i + vec2(1.0, 0.0)), f.x),
    mix(verreHasard(i + vec2(0.0, 1.0)), verreHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
`;

const COULEUR = /* glsl */`
vec3 verreZone = texture2D(verreMasque, vMapUv).rgb;
float t = verreTemps;
vec2 plan = vMapUv * vec2(1.5, 1.0);
vec4 verreCouleur = texture2D(map, vMapUv);
if (verreZone.b > 0.01) {
  // Deux copies décalées d'une demi-période : la coulée descend sans saut.
  float phase = t / ${VERRE_CYCLE.toFixed(1)} + verreBruit(plan * 4.0) * 0.4;
  float a = fract(phase), b = fract(phase + 0.5);
  vec2 course = vec2(0.0, ${(VERRE_COURSE / HAUTEUR).toFixed(5)}) * verreZone.b;
  vec2 uvA = vMapUv + course * (a - 0.5), uvB = vMapUv + course * (b - 0.5);
  vec3 couleA = mix(verreCouleur.rgb, texture2D(map, uvA).rgb, smoothstep(0.0, 0.35, texture2D(verreMasque, uvA).b));
  vec3 couleB = mix(verreCouleur.rgb, texture2D(map, uvB).rgb, smoothstep(0.0, 0.35, texture2D(verreMasque, uvB).b));
  verreCouleur.rgb = mix(couleA, couleB, abs(2.0 * a - 1.0));
}
float clair = dot(verreCouleur.rgb, vec3(0.3, 0.59, 0.11));
// Seul l'ambre peint s'embrase : les croûtes refroidies restent noires.
float ardeur = smoothstep(0.08, 0.5, verreCouleur.r - verreCouleur.b) * verreZone.b;
float houle = 0.55 * verreBruit(plan * vec2(9.0, 5.0) + vec2(0.0, t * 0.5)) + 0.45 * verreBruit(plan * vec2(21.0, 12.0) + vec2(t * 0.1, t * 0.9));
verreLueur += verreCouleur.rgb * vec3(1.0, 0.72, 0.42) * ardeur * (0.15 + 1.15 * smoothstep(0.25, 0.8, houle));

// Reflets irisés : des veines de lumière repliées qui glissent sur la dalle.
vec2 pli = plan * 2.6 + vec2(verreBruit(plan * 2.4 + t * 0.06), verreBruit(plan * 2.4 + 9.0 - t * 0.05)) * 1.7;
float veine = pow(1.0 - abs(sin(pli.x * 2.2 + pli.y * 1.5 + t * 0.16)), 5.0);
float halo = verreBruit(plan * 1.9 + vec2(t * 0.08, -t * 0.05));
vec3 irise = mix(vec3(0.05, 0.5, 0.46), vec3(0.62, 0.36, 0.12), smoothstep(0.3, 0.72, verreBruit(plan * 1.6 - t * 0.04 + 31.0)));
verreLueur += irise * verreZone.g * veine * smoothstep(0.25, 0.75, halo) * (0.2 + 0.5 * smoothstep(0.05, 0.35, clair));

// La décharge : un front brisé qui suit les traits clairs de la rose gravée.
vec2 ecart = plan - verreRose.xy;
float rayon = length(ecart) / verreRose.z;
float cycle = fract(t / ${VERRE_DECHARGE.toFixed(1)});
float front = cycle * 4.2;
float brise = rayon + (verreBruit(ecart * 26.0 + floor(t * 9.0)) - 0.5) * 0.16;
float passage = exp(-pow((brise - front) * 6.0, 2.0)) + 0.45 * exp(-max(front - brise, 0.0) * 2.6) * step(brise, front);
float trait = smoothstep(0.09, 0.3, clair) * smoothstep(1.06, 0.98, rayon);
float repos = 0.05 + 0.04 * sin(t * 0.8);
verreLueur += vec3(0.5, 0.95, 0.9) * trait * (repos + 0.85 * passage * smoothstep(1.0, 0.55, cycle));

// Les cristaux luisent et jettent des éclats.
float bleute = smoothstep(0.0, 0.12, verreCouleur.b - verreCouleur.r * 0.8) * verreZone.r;
verreLueur += verreCouleur.rgb * vec3(0.45, 1.0, 0.95) * bleute * (0.25 + 0.55 * verreBruit(plan * 7.0 + t * 0.5));
vec2 grille = plan * 190.0;
float grain = verreHasard(floor(grille));
verreLueur += vec3(0.8, 1.0, 0.95) * step(0.982, grain) * smoothstep(0.36, 0.0, length(fract(grille) - 0.5))
  * smoothstep(0.1, 0.35, clair) * (1.0 - verreZone.b) * (0.35 + 0.65 * verreZone.r)
  * pow(0.5 + 0.5 * sin(t * (0.8 + (grain - 0.982) * 80.0) + grain * 900.0), 8.0) * 0.8;
// Le sable court en voiles rasants sur les rives, jamais sur la dalle.
float sable = verreBruit(plan * vec2(5.0, 16.0) + vec2(-t * 0.7, t * 0.12)) * verreBruit(plan * vec2(2.0, 5.0) + vec2(-t * 0.3, 4.0));
verreCouleur.rgb += vec3(0.1, 0.07, 0.04) * smoothstep(0.28, 0.65, sable) * (1.0 - verreZone.g) * (1.0 - verreZone.b);
diffuseColor *= verreCouleur;
`;

/** Branche la coulée, les reflets et la décharge sur la matière de la table. */
export function installerVerreVivant(material, zones) {
  const masque = masqueVerre(zones);
  const [x, y, r] = zones.rose;
  const uniforms = {
    verreMasque: { value: masque }, verreTemps: { value: 0 },
    // Repère texture à l'échelle de la hauteur : v monte, l'image descend.
    verreRose: { value: new THREE.Vector3((x / LARGEUR) * 1.5, 1 - y / HAUTEUR, r / HAUTEUR) },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${DECLARATIONS}`)
      .replace('#include <map_fragment>', COULEUR)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += verreLueur;');
  };
  material.customProgramCacheKey = () => 'verre-vivant';
  return {
    animer(temps) { uniforms.verreTemps.value = temps; },
    dispose() { masque.dispose(); },
  };
}
