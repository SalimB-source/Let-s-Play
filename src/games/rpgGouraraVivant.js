/**
 * La Caravane de Gourara, animée par la carte graphique dans la scène 3D.
 *
 * - l'eau des deux foggaras coule d'un peigne de pierre à l'autre ;
 * - l'aiguille de la boussole hésite, puis s'affole et fait un tour complet ;
 * - les palmes balancent au vent du soir, la poussière rouge court au sol ;
 * - les trois lanternes vacillent et les huit ambres s'allument à tour de rôle.
 *
 * L'aiguille est absente de la peinture : c'est une image détourée
 * (`plateau-caravane-de-gourara-aiguille.webp`) posée sur le pivot. Les zones
 * viennent de `rpgDecorsAnimes.js` (repère 1200×800).
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Distance (repère 1200×800) et durée (s) d'un cycle de courant. */
export const GOURARA_COURSE = 52;
export const GOURARA_CYCLE = 4;
/** Durée (s) d'un tour complet des huit ambres. */
export const GOURARA_TOUR = 20;
/** Période (s) de l'affolement de l'aiguille, et durée de son tour. */
export const GOURARA_AFFOLEMENT = 24;
const TOUR_AIGUILLE = 5;
/** Demi-côté de l'image de l'aiguille, dans le repère de la peinture. */
const AIGUILLE_CADRE = 307 / 3.2;

/** L'angle (radians) de l'aiguille, autour du cap peint. */
export function angleAiguille(t) {
  const hesite = 0.09 * Math.sin(t * 0.55) + 0.05 * Math.sin(t * 1.7 + 1) + 0.02 * Math.sin(t * 5.3);
  const debut = GOURARA_AFFOLEMENT - TOUR_AIGUILLE;
  const s = Math.max(0, ((t % GOURARA_AFFOLEMENT) - debut) / TOUR_AIGUILLE);
  // Le tour part doucement, puis se pose sans à-coup sur le cap.
  return hesite + Math.PI * 2 * s * s * s * (s * (s * 6 - 15) + 10);
}

/** Bleu : l'eau libre, sans les palmes qui la surplombent. */
function masqueGourara({ eau }) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR;
  canvas.height = HAUTEUR;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, LARGEUR, HAUTEUR);
  context.lineJoin = 'round';
  // L'eau ralentit contre la pierre : bord dégradé vers l'intérieur.
  for (const contour of eau) {
    const trace = new Path2D(contour);
    context.save();
    context.globalCompositeOperation = 'lighter';
    context.fillStyle = 'rgb(0, 0, 255)';
    context.fill(trace, 'evenodd');
    context.clip(trace, 'evenodd');
    context.globalCompositeOperation = 'difference';
    context.strokeStyle = 'rgb(0, 0, 50)';
    for (let i = 5; i > 0; i -= 1) { context.lineWidth = i * 2; context.stroke(trace); }
    context.restore();
  }
  return new THREE.CanvasTexture(canvas);
}

const declarations = (palmes, lanternes, ambres) => /* glsl */`
uniform sampler2D gouraraMasque;
uniform sampler2D gouraraAiguille;
uniform float gouraraTemps;
uniform vec2 gouraraPivot;
uniform vec2 gouraraCap;
uniform vec4 gouraraPalmes[${palmes}];
uniform vec3 gouraraLanternes[${lanternes}];
uniform vec3 gouraraAmbres[${ambres}];
vec3 gouraraLueur = vec3(0.0);
float gouraraHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gouraraBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(gouraraHasard(i), gouraraHasard(i + vec2(1.0, 0.0)), f.x),
    mix(gouraraHasard(i + vec2(0.0, 1.0)), gouraraHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec4 gouraraFleche(vec2 bras) {
  vec2 p = vec2(bras.x * gouraraCap.x + bras.y * gouraraCap.y, bras.y * gouraraCap.x - bras.x * gouraraCap.y) / ${(AIGUILLE_CADRE * 2).toFixed(3)};
  if (max(abs(p.x), abs(p.y)) > 0.499) return vec4(0.0);
  return texture2D(gouraraAiguille, vec2(p.x + 0.5, 0.5 - p.y));
}
`;

// `pos` est le repère 1200×800 de la peinture, y vers le bas.
const couleur = (palmes, lanternes, ambres) => /* glsl */`
float gouraraEau = texture2D(gouraraMasque, vMapUv).b;
float t = gouraraTemps;
const vec2 versUv = vec2(1.0 / ${LARGEUR}.0, -1.0 / ${HAUTEUR}.0);
vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
vec2 bras = pos - gouraraPivot;
float loin = length(bras);
float rafale = 0.45 + 0.55 * smoothstep(0.25, 0.75, gouraraBruit(vec2(pos.x * 0.004 - t * 0.3, pos.y * 0.003)));
vec2 ou = vec2(0.0);
// Chaque palme plie d'autant plus qu'elle est loin du tronc.
for (int n = 0; n < ${palmes}; n++) {
  vec4 palme = gouraraPalmes[n];
  vec2 tige = pos - palme.xy;
  float portee = length(tige) / palme.z;
  if (portee < 1.12) {
    float tient = smoothstep(0.0, 0.55, portee) * smoothstep(1.12, 0.88, portee);
    float angle = atan(tige.y, tige.x);
    float balance = sin(t * 1.2 + palme.w) + 0.55 * sin(t * 2.2 + palme.w * 1.7 + angle * 2.0) + 0.35 * sin(t * 3.9 + angle * 5.0);
    ou += tient * rafale * (vec2(-tige.y, tige.x) * 0.022 * balance + vec2(1.4, 0.7) * sin(t * 0.9 + palme.w));
  }
}
vec4 gouraraCouleur = texture2D(map, vMapUv + ou * versUv);

if (gouraraEau > 0.01) {
  // Deux copies décalées d'une demi-période : l'eau descend sans saut.
  float phase = t / ${GOURARA_CYCLE.toFixed(1)} + gouraraBruit(pos * 0.02) * 0.5;
  float a = fract(phase), b = fract(phase + 0.5);
  vec2 remous = vec2(gouraraBruit(pos * 0.07 + vec2(0.0, -t * 1.1)), gouraraBruit(pos * 0.07 + vec2(9.0, -t * 0.9))) - 0.5;
  vec2 course = vec2(0.0, -${GOURARA_COURSE.toFixed(1)}) * gouraraEau;
  vec2 uvA = vMapUv + (course * (a - 0.5) + remous * 5.0 * gouraraEau) * versUv;
  vec2 uvB = vMapUv + (course * (b - 0.5) + remous * 5.0 * gouraraEau) * versUv;
  vec3 eauA = mix(gouraraCouleur.rgb, texture2D(map, uvA).rgb, smoothstep(0.0, 0.3, texture2D(gouraraMasque, uvA).b));
  vec3 eauB = mix(gouraraCouleur.rgb, texture2D(map, uvB).rgb, smoothstep(0.0, 0.3, texture2D(gouraraMasque, uvB).b));
  gouraraCouleur.rgb = mix(gouraraCouleur.rgb, mix(eauA, eauB, abs(2.0 * a - 1.0)), smoothstep(0.0, 0.25, gouraraEau));
  // Reflets du soir, étirés dans le sens du courant.
  vec2 fil = vec2(pos.x * 0.13, (pos.y - t * 30.0) * 0.035) + remous * 1.3;
  float ride = 1.0 - abs(2.0 * gouraraBruit(fil) - 1.0);
  float pli = 1.0 - abs(2.0 * gouraraBruit(fil * 2.2 + 7.0) - 1.0);
  gouraraLueur += vec3(0.42, 0.62, 0.56) * pow(ride * 0.6 + pli * 0.4, 5.0) * gouraraEau * 0.28;
}
float clair = dot(gouraraCouleur.rgb, vec3(0.3, 0.59, 0.11));

// La poussière rouge court au ras du sol, surtout loin des cartes.
float bord = smoothstep(180.0, 400.0, abs(bras.x));
vec2 vent = vec2(dot(pos, vec2(0.92, 0.39)), dot(pos, vec2(-0.39, 0.92)));
vent.y += 8.0 * sin(vent.x * 0.012 - t * 0.45);
float voile = gouraraBruit(vec2(vent.x * 0.008 - t * 0.5, vent.y * 0.024)) * gouraraBruit(vec2(vent.x * 0.02 - t, vent.y * 0.075 + 5.0));
gouraraCouleur.rgb += vec3(0.4, 0.22, 0.13) * smoothstep(0.2, 0.7, voile) * (0.12 + clair) * rafale * (0.12 + 0.7 * bord) * (1.0 - gouraraEau);

if (loin < 160.0) {
  // Un reflet de laiton fait le tour de la rose des vents.
  float laiton = smoothstep(0.03, 0.12, gouraraCouleur.g - gouraraCouleur.b);
  gouraraLueur += gouraraCouleur.rgb * laiton * smoothstep(110.0, 104.0, loin)
    * pow(0.5 + 0.5 * cos(2.0 * atan(bras.y, bras.x) - t * 0.5), 8.0) * 0.7;
}
for (int n = 0; n < ${ambres}; n++) {
  vec3 ambre = gouraraAmbres[n];
  float dedans = 1.0 - smoothstep(0.75, 1.05, distance(pos, ambre.xy) / ambre.z);
  float rang = fract(t / ${GOURARA_TOUR.toFixed(1)} - float(n) / ${ambres}.0);
  gouraraLueur += gouraraCouleur.rgb * dedans * smoothstep(0.08, 0.3, gouraraCouleur.r - gouraraCouleur.b)
    * (0.12 + 1.6 * smoothstep(0.0, 0.03, rang) * smoothstep(0.26, 0.05, rang));
}
for (int n = 0; n < ${lanternes}; n++) {
  vec3 lanterne = gouraraLanternes[n];
  float portee = distance(pos, lanterne.xy) / lanterne.z;
  float vacille = 0.5 + 0.7 * gouraraBruit(vec2(t * 3.8 + float(n) * 7.3, float(n) * 5.0));
  gouraraLueur += gouraraCouleur.rgb * vec3(1.0, 0.72, 0.36) * smoothstep(0.35, 0.8, gouraraCouleur.r) * exp(-portee * portee * 1.4) * vacille * 1.1;
  gouraraLueur += vec3(1.0, 0.5, 0.18) * clair * exp(-portee * portee * 0.12) * vacille * 0.3;
}

// L'aiguille : son ombre d'abord, puis le laiton.
if (loin < ${(AIGUILLE_CADRE * 1.05).toFixed(1)}) {
  float ombre = gouraraFleche(bras - vec2(4.0, 5.0)).a * 0.6 + gouraraFleche(bras - vec2(5.5, 6.5)).a * 0.4;
  vec4 fleche = gouraraFleche(bras);
  gouraraCouleur.rgb *= 1.0 - 0.72 * ombre;
  gouraraLueur *= 1.0 - 0.72 * ombre;
  gouraraCouleur.rgb = mix(gouraraCouleur.rgb, fleche.rgb * vec3(1.75, 1.62, 1.3), fleche.a);
  gouraraLueur = mix(gouraraLueur, fleche.rgb * 0.22, fleche.a);
}
diffuseColor *= gouraraCouleur;
`;

/** Branche l'eau, l'aiguille, les palmes et les lanternes sur la matière de la table. */
export function installerGouraraVivant(material, zones) {
  const { palmes, lanternes, ambres } = zones;
  const masque = masqueGourara(zones);
  const image = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}${zones.imageAiguille}`);
  image.colorSpace = THREE.SRGBColorSpace;
  image.anisotropy = 4;
  const uniforms = {
    gouraraMasque: { value: masque },
    gouraraAiguille: { value: image },
    gouraraTemps: { value: 0 },
    gouraraPivot: { value: new THREE.Vector2(...zones.pivot) },
    gouraraCap: { value: new THREE.Vector2(1, 0) },
    gouraraPalmes: { value: palmes.map((palme) => new THREE.Vector4(...palme)) },
    gouraraLanternes: { value: lanternes.map((lanterne) => new THREE.Vector3(...lanterne)) },
    gouraraAmbres: { value: ambres.map((ambre) => new THREE.Vector3(...ambre)) },
  };
  const tailles = [palmes.length, lanternes.length, ambres.length];
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${declarations(...tailles)}`)
      .replace('#include <map_fragment>', couleur(...tailles))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gouraraLueur;');
  };
  material.customProgramCacheKey = () => `gourara-vivant-${tailles.join('-')}`;
  return {
    animer(temps) {
      uniforms.gouraraTemps.value = temps;
      const angle = angleAiguille(temps);
      uniforms.gouraraCap.value.set(Math.cos(angle), Math.sin(angle));
    },
    dispose() { masque.dispose(); image.dispose(); },
  };
}
