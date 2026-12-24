/**
 * La Cour de l'Empereur, animée par la carte graphique dans la scène 3D.
 *
 * - l'eau descend dans les deux ruisseaux, autour des pierres ;
 * - des carpes koï tournent dans les bassins, sous les nénuphars ;
 * - les cerisiers et les pins frémissent, les six lanternes vacillent ;
 * - une lueur d'or parcourt le chrysanthème, pétale après pétale.
 *
 * Les dalles, le gravier et les rochers ne bougent pas. Les pétales qui volent
 * sont les particules du thème. Les zones viennent de `rpgDecorsAnimes.js`
 * (repère 1200×800).
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Durée (s) d'un tour de la lueur sur les seize pétales. */
export const COUR_TOUR = 12;
/** Distance (repère 1200×800) et durée (s) d'un cycle du courant. */
export const COUR_COURSE = 44;
export const COUR_CYCLE = 5;

/** Rouge : les feuillages. Bleu : l'eau libre, sans nénuphars ni pierres. */
function masqueCour({ arbres, ruisseaux }) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR;
  canvas.height = HAUTEUR;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, LARGEUR, HAUTEUR);
  context.globalCompositeOperation = 'lighter';
  context.fillStyle = 'rgb(0, 0, 255)';
  ruisseaux.forEach((contour) => context.fill(new Path2D(contour), 'evenodd'));
  for (const [x, y, rx, ry] of arbres) {
    const degrade = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    degrade.addColorStop(0, 'rgba(255, 0, 0, .25)');
    degrade.addColorStop(0.6, 'rgb(255, 0, 0)');
    degrade.addColorStop(1, 'rgba(255, 0, 0, 0)');
    context.save();
    context.translate(x, y);
    context.scale(rx, ry);
    context.fillStyle = degrade;
    context.fillRect(-1, -1, 2, 2);
    context.restore();
  }
  return new THREE.CanvasTexture(canvas);
}

const declarations = (lanternes, carpes) => /* glsl */`
uniform sampler2D courMasque;
uniform float courTemps;
uniform vec3 courSceau;
uniform vec3 courLanternes[${lanternes}];
uniform vec4 courBassins[${carpes}];
uniform vec2 courCarpes[${carpes}];
vec3 courLueur = vec3(0.0);
float courHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float courBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(courHasard(i), courHasard(i + vec2(1.0, 0.0)), f.x),
    mix(courHasard(i + vec2(0.0, 1.0)), courHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec3 courCourant(vec2 uv, vec3 ici) {
  return mix(ici, texture2D(map, uv).rgb, step(0.5, texture2D(courMasque, uv).b));
}
`;

const couleur = (lanternes, carpes) => /* glsl */`
vec3 courZone = texture2D(courMasque, vMapUv).rgb;
float t = courTemps;
vec2 plan = vMapUv * vec2(1.5, 1.0);
vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
float bouffee = 0.5 + 0.5 * courBruit(vec2(plan.x * 2.0 - t * 0.35, plan.y * 1.5));
vec2 frisson = vec2(sin(t * 1.5 + plan.y * 19.0 + plan.x * 7.0), 0.6 * cos(t * 1.2 + plan.x * 23.0)) * 0.0024
  + vec2(sin(t * 3.1 + plan.x * 61.0), cos(t * 2.7 + plan.y * 57.0)) * 0.0007;
vec4 courCouleur = texture2D(map, vMapUv + frisson * bouffee * courZone.r * (1.0 - courZone.b) * vec2(0.67, 1.0));
if (courZone.b > 0.5) {
  // Deux copies décalées d'une demi-période : le courant descend sans saut.
  float phase = t / ${COUR_CYCLE.toFixed(1)} + courBruit(plan * 5.0) * 0.4;
  float a = fract(phase), b = fract(phase + 0.5);
  vec2 onde = vec2(sin(plan.y * 47.0 + t * 1.8), cos(plan.x * 60.0 + t * 1.4)) * 0.0011;
  vec2 course = vec2(0.0, ${(COUR_COURSE / HAUTEUR).toFixed(5)});
  vec3 eau = mix(courCourant(vMapUv + onde + course * (a - 0.5), courCouleur.rgb), courCourant(vMapUv + onde + course * (b - 0.5), courCouleur.rgb), abs(2.0 * a - 1.0));
  courCouleur.rgb = eau * 1.12;
  // Les carpes : un corps fuselé qui ondule et suit sa ronde dans le bassin.
  for (int n = 0; n < ${carpes}; n++) {
    vec4 bassin = courBassins[n];
    float sens = courCarpes[n].x;
    float ronde = t * 0.23 * sens + courCarpes[n].y * 6.2832 + 0.5 * sin(t * 0.17 + float(n) * 2.0);
    vec2 ici = bassin.xy + vec2(cos(ronde), sin(ronde)) * bassin.zw;
    vec2 cap = normalize(vec2(-sin(ronde) * bassin.z, cos(ronde) * bassin.w) * sens);
    vec2 rel = pos - ici;
    if (dot(rel, rel) < 700.0) {
      vec2 corps = vec2(dot(rel, cap), dot(rel, vec2(-cap.y, cap.x))) / 14.0;
      float queue = clamp((1.0 - corps.x) * 0.5, 0.0, 1.4);
      corps.y += sin(corps.x * 3.2 + t * 5.0 + float(n)) * 0.2 * queue * queue;
      float flanc = 0.3 * sqrt(max(0.0, 1.0 - corps.x * corps.x)) * mix(1.0, 0.55, clamp(-corps.x, 0.0, 1.0));
      float nageoire = 0.42 * smoothstep(-0.8, -1.5, corps.x) * step(-1.5, corps.x) + 0.2 * smoothstep(0.28, 0.0, abs(corps.x - 0.3));
      float peau = smoothstep(0.07, -0.05, abs(corps.y) - flanc);
      float voile = smoothstep(0.08, -0.04, abs(corps.y) - max(flanc, nageoire));
      float tache = smoothstep(0.42, 0.58, courBruit(corps * vec2(2.6, 3.0) + float(n) * 9.0));
      vec3 robe = mix(vec3(0.62, 0.13, 0.025), vec3(0.6, 0.55, 0.48), mod(float(n), 2.0) < 0.5 ? tache : 1.0 - tache);
      courCouleur.rgb = mix(courCouleur.rgb, robe, voile * 0.3 + peau * 0.5);
    }
  }
  // Filets de lune étirés par le courant.
  float serpente = plan.x + 0.006 * sin(plan.y * 24.0 + t * 0.9) + 0.003 * sin(plan.y * 59.0 + t * 1.7);
  float filet = 1.0 - abs(2.0 * courBruit(vec2(serpente * 85.0, plan.y * 11.0 + t * 0.9)) - 1.0);
  float coupe = courBruit(vec2(serpente * 50.0 + 9.0, plan.y * 22.0 + t * 1.5));
  courLueur += vec3(0.16, 0.36, 0.42) * pow(filet, 7.0) * smoothstep(0.4, 0.85, coupe) * 0.4;
}
// La lueur passe d'un pétale au suivant ; seul l'or du sceau l'accroche.
vec2 rayonnant = plan - courSceau.xy;
float rayon = length(rayonnant) / courSceau.z;
if (rayon < 1.02) {
  float petale = floor((atan(rayonnant.x, rayonnant.y) / 6.28319 + 0.53125) * 16.0) / 16.0;
  float retard = fract(t / ${COUR_TOUR.toFixed(1)} - petale);
  float allume = smoothstep(0.0, 0.03, retard) * exp(-retard * 7.0);
  float anneau = smoothstep(0.76, 0.8, rayon);
  float vague = pow(0.5 + 0.5 * sin(rayon * 26.0 - t * 1.3 + courBruit(plan * 9.0) * 2.0), 3.0);
  float dorure = smoothstep(0.025, 0.11, courCouleur.r - courCouleur.b) * smoothstep(1.02, 0.99, rayon);
  courLueur += courCouleur.rgb * vec3(1.0, 0.78, 0.4) * dorure * (0.15 + mix(3.2 * allume, 0.9 * vague + 0.9 * allume, anneau));
}
for (int n = 0; n < ${lanternes}; n++) {
  vec3 lanterne = courLanternes[n];
  float loin = distance(pos, lanterne.xy + vec2(0.0, 8.0)) / lanterne.z;
  float vacille = 0.45 + 0.8 * courBruit(vec2(t * 3.1 + float(n) * 7.0, 3.0));
  courLueur += courCouleur.rgb * vec3(1.0, 0.62, 0.27) * vacille * exp(-loin * loin * 1.8) * 0.7;
}
diffuseColor *= courCouleur;
`;

/** Branche l'eau, les carpes et les feuillages sur la matière de la table. */
export function installerCourVivante(material, zones) {
  const masque = masqueCour(zones);
  const { lanternes, carpes, sceau: [x, y, r] } = zones;
  const uniforms = {
    courMasque: { value: masque }, courTemps: { value: 0 },
    // Repère texture à l'échelle de la hauteur : v monte, l'image descend.
    courSceau: { value: new THREE.Vector3((x / LARGEUR) * 1.5, 1 - y / HAUTEUR, r / HAUTEUR) },
    courLanternes: { value: lanternes.map((lanterne) => new THREE.Vector3(...lanterne)) },
    courBassins: { value: carpes.map(({ bassin }) => new THREE.Vector4(...bassin)) },
    courCarpes: { value: carpes.map(({ sens, depart }) => new THREE.Vector2(sens, depart)) },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      // Après la déclaration de `map`, que le courant relit.
      .replace('#include <map_pars_fragment>', `#include <map_pars_fragment>\n${declarations(lanternes.length, carpes.length)}`)
      .replace('#include <map_fragment>', couleur(lanternes.length, carpes.length))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += courLueur;');
  };
  material.customProgramCacheKey = () => `cour-vivante-${lanternes.length}-${carpes.length}`;
  return {
    animer(temps) { uniforms.courTemps.value = temps; },
    dispose() { masque.dispose(); },
  };
}
