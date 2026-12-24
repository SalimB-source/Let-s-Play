/**
 * Le Sablier renversé, animé par la carte graphique dans la scène 3D.
 *
 * - les deux rivières de sable remontent leur lit, semées de grains brillants ;
 * - les trois engrenages entiers tournent, avec leur ombre portée ;
 * - dans l'emblème, le sable remonte du bas vers le haut du sablier ;
 * - les six gemmes s'allument à tour de rôle, comme un cadran ;
 * - les lampes vacillent et les éclats de verre jettent des reflets.
 *
 * Les roues sont absentes de la peinture : une seule image détourée
 * (`plateau-sablier-renverse-roue.webp`) est posée sur les trois axes. Les
 * zones viennent de `rpgDecorsAnimes.js` (repère 1200×800).
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Distance (repère 1200×800) et durée (s) d'un cycle de sable. */
export const SABLIER_COURSE = 60;
export const SABLIER_CYCLE = 5;
/** Durée (s) d'un tour complet des six gemmes. */
export const SABLIER_TOUR = 18;
/** Côté de l'image de la roue, en rayons de roue. */
const ROUE_CADRE = 2.4;

/** Pente horizontale du lit au rang `y`, d'après l'axe relevé tous les `pas`. */
export function penteCourant(axe, y) {
  const pas = HAUTEUR / (axe.length - 1);
  const milieu = (rang) => axe[Math.max(0, Math.min(axe.length - 1, rang))];
  const pente = (rang) => (milieu(rang + 1) - milieu(rang - 1)) / (2 * pas);
  const rang = Math.min(axe.length - 1.001, Math.max(0, y / pas));
  const bas = Math.floor(rang);
  return pente(bas) + (pente(bas + 1) - pente(bas)) * (rang - bas);
}

/** Rouge : la pente du lit (128 = vertical). Vert : le verre. Bleu : le sable. */
function masqueSablier({ rivieres, axes, eclats }) {
  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR / 2;
  canvas.height = HAUTEUR / 2;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(0.5, 0.5);
  axes.forEach((axe, cote) => {
    for (let y = 0; y < HAUTEUR; y += 2) {
      const rouge = Math.round(128 + Math.max(-1, Math.min(1, penteCourant(axe, y))) * 127);
      context.fillStyle = `rgb(${rouge}, 0, 0)`;
      context.fillRect(cote * LARGEUR / 2, y, LARGEUR / 2, 2);
    }
  });
  context.globalCompositeOperation = 'lighter';
  context.lineJoin = 'round';
  // Le sable ralentit contre les berges : bord dégradé vers l'intérieur.
  for (const contour of rivieres) {
    const trace = new Path2D(contour);
    context.save();
    context.fillStyle = 'rgb(0, 0, 255)';
    context.fill(trace, 'evenodd');
    context.clip(trace, 'evenodd');
    context.globalCompositeOperation = 'difference';
    context.strokeStyle = 'rgb(0, 0, 50)';
    for (let i = 5; i > 0; i -= 1) { context.lineWidth = i * 5; context.stroke(trace); }
    context.restore();
  }
  for (const [x, y, r] of eclats) {
    const degrade = context.createRadialGradient(x, y, 0, x, y, r);
    degrade.addColorStop(0, 'rgb(0, 255, 0)');
    degrade.addColorStop(0.7, 'rgba(0, 255, 0, .8)');
    degrade.addColorStop(1, 'rgba(0, 255, 0, 0)');
    context.fillStyle = degrade;
    context.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  return new THREE.CanvasTexture(canvas);
}

const declarations = (roues, lampes, gemmes) => /* glsl */`
uniform sampler2D sableMasque;
uniform sampler2D sableRoue;
uniform float sableTemps;
uniform vec3 sableRoues[${roues}];
uniform vec2 sableTours[${roues}];
uniform vec3 sableLampes[${lampes}];
uniform vec3 sableGemmes[${gemmes}];
vec3 sableLueur = vec3(0.0);
float sableHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sableBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(sableHasard(i), sableHasard(i + vec2(1.0, 0.0)), f.x),
    mix(sableHasard(i + vec2(0.0, 1.0)), sableHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec4 sableDent(vec2 bras, vec2 tour, float rayon) {
  vec2 p = vec2(bras.x * tour.x + bras.y * tour.y, bras.y * tour.x - bras.x * tour.y) / (rayon * ${ROUE_CADRE.toFixed(1)});
  if (max(abs(p.x), abs(p.y)) > 0.499) return vec4(0.0);
  return texture2D(sableRoue, vec2(p.x + 0.5, 0.5 - p.y));
}
`;

// `pos` est le repère 1200×800 de la peinture, y vers le bas.
const couleur = (roues, lampes, gemmes) => /* glsl */`
vec3 sableZone = texture2D(sableMasque, vMapUv).rgb;
float t = sableTemps;
vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
vec4 sableCouleur = texture2D(map, vMapUv);
if (sableZone.b > 0.01) {
  // Deux copies décalées d'une demi-période : le sable remonte sans saut.
  vec2 lit = normalize(vec2((sableZone.r * 255.0 - 128.0) / 127.0, 1.0));
  float phase = t / ${SABLIER_CYCLE.toFixed(1)} + sableBruit(pos * 0.012) * 0.5;
  float a = fract(phase), b = fract(phase + 0.5);
  vec2 course = lit * ${SABLIER_COURSE.toFixed(1)} * sableZone.b / vec2(${LARGEUR}.0, -${HAUTEUR}.0);
  vec2 uvA = vMapUv + course * (a - 0.5), uvB = vMapUv + course * (b - 0.5);
  vec3 sableA = mix(sableCouleur.rgb, texture2D(map, uvA).rgb, smoothstep(0.0, 0.35, texture2D(sableMasque, uvA).b));
  vec3 sableB = mix(sableCouleur.rgb, texture2D(map, uvB).rgb, smoothstep(0.0, 0.35, texture2D(sableMasque, uvB).b));
  sableCouleur.rgb = mix(sableA, sableB, abs(2.0 * a - 1.0));
  // Des bouffées de lumière et des grains remontent plus vite que la nappe.
  vec2 suivi = vec2(pos.x, pos.y + t * 20.0);
  float ride = sableBruit(suivi * vec2(0.05, 0.026)) * 0.6 + sableBruit(suivi * vec2(0.12, 0.07) + 17.0) * 0.4;
  sableCouleur.rgb *= 1.0 + (ride - 0.5) * 0.45 * sableZone.b;
  vec2 grille = vec2(pos.x, pos.y + t * 26.0) * 0.42;
  float grain = sableHasard(floor(grille));
  sableLueur += vec3(1.0, 0.8, 0.42) * step(0.965, grain) * smoothstep(0.5, 0.05, length(fract(grille) - 0.5))
    * (0.5 + 0.5 * sin(t * 2.3 + grain * 700.0)) * smoothstep(0.1, 0.6, sableZone.b) * 0.85;
}

float clair = dot(sableCouleur.rgb, vec3(0.3, 0.59, 0.11));
float or = smoothstep(0.03, 0.12, sableCouleur.r - sableCouleur.b);
vec2 ecart = pos - vec2(${LARGEUR / 2}.0, ${HAUTEUR / 2}.0);
float loin = length(ecart);
if (loin < 178.0) {
  // Un reflet de laiton fait le tour de la bague.
  float bague = smoothstep(122.0, 128.0, loin) * smoothstep(178.0, 172.0, loin);
  sableLueur += sableCouleur.rgb * or * bague * pow(0.5 + 0.5 * cos(atan(ecart.y, ecart.x) - t * 0.3), 7.0) * 0.8;
  // Le sable de l'emblème : une onde lumineuse le parcourt de bas en haut.
  float ampoule = step(abs(ecart.x), 41.0) * smoothstep(-52.0, -46.0, ecart.y) * smoothstep(77.0, 74.0, ecart.y);
  float coeur = ampoule * smoothstep(abs(ecart.y) * 0.62 + 5.0, abs(ecart.y) * 0.62 + 1.0, abs(ecart.x));
  float onde = 0.5 + 0.5 * sin(ecart.y * 0.085 + t * 1.5);
  sableLueur += sableCouleur.rgb * or * coeur * (0.12 + 0.6 * onde * onde);
  // Le filet qui remonte par le col, puis les grains qui s'éparpillent en haut.
  float filet = smoothstep(2.4, 0.6, abs(ecart.x + sin(ecart.y * 0.3 + t * 3.0) * 0.5)) * smoothstep(44.0, 34.0, ecart.y) * smoothstep(-14.0, -4.0, ecart.y);
  sableLueur += vec3(1.0, 0.72, 0.32) * filet * (0.3 + 0.7 * sableBruit(vec2(3.0, ecart.y * 0.28 + t * 7.0)));
  vec2 semis = vec2(ecart.x, ecart.y + t * 11.0) * 0.3;
  float poussiere = sableHasard(floor(semis));
  float haut = smoothstep(-48.0, -54.0, ecart.y) * smoothstep(-76.0, -66.0, ecart.y) * smoothstep(40.0, 30.0, abs(ecart.x));
  sableLueur += vec3(1.0, 0.75, 0.35) * step(0.9, poussiere) * smoothstep(0.42, 0.1, length(fract(semis) - 0.5)) * haut * 0.7;
}
for (int n = 0; n < ${gemmes}; n++) {
  vec3 gemme = sableGemmes[n];
  float dedans = 1.0 - smoothstep(0.75, 1.0, distance(pos, gemme.xy) / gemme.z);
  float rang = fract(t / ${SABLIER_TOUR.toFixed(1)} - float(n) / ${gemmes}.0);
  float allume = smoothstep(0.0, 0.05, rang) * smoothstep(0.3, 0.08, rang);
  sableLueur += sableCouleur.rgb * dedans * (0.08 + 1.1 * allume);
}
for (int n = 0; n < ${lampes}; n++) {
  vec3 lampe = sableLampes[n];
  float force = 1.0 - smoothstep(0.1, 1.0, distance(pos, lampe.xy) / lampe.z);
  if (force > 0.0) {
    float decale = float(n) * 7.3;
    float vacille = 0.45 + 0.8 * sableBruit(vec2(t * 4.1 + decale, decale));
    sableLueur += sableCouleur.rgb * smoothstep(0.2, 0.75, sableCouleur.r) * or * vacille * force * 0.85;
  }
}
// Un éclair froid glisse sur les éclats de verre.
float biais = pos.x * 0.03 + pos.y * 0.045 - t * 1.1 + sableBruit(pos * 0.012) * 6.0;
sableLueur += vec3(0.55, 0.8, 1.0) * sableZone.g * (1.0 - or) * smoothstep(0.14, 0.4, clair) * pow(0.5 + 0.5 * sin(biais), 14.0) * 0.8;

// Les engrenages : l'ombre d'abord, puis le laiton, du plus bas au plus haut.
for (int n = 0; n < ${roues}; n++) {
  vec3 roue = sableRoues[n];
  vec2 bras = pos - roue.xy;
  if (dot(bras, bras) < roue.z * roue.z * 1.9) {
    float ombre = sableDent(bras - vec2(3.0, 5.0), sableTours[n], roue.z).a;
    vec4 dent = sableDent(bras, sableTours[n], roue.z);
    sableCouleur.rgb *= 1.0 - 0.6 * ombre;
    float reflet = pow(0.5 + 0.5 * cos(2.0 * atan(bras.y, bras.x) + 1.7), 3.0);
    sableCouleur.rgb = mix(sableCouleur.rgb, dent.rgb * (0.86 + 0.42 * reflet), dent.a);
    sableLueur *= 1.0 - dent.a;
  }
}
diffuseColor *= sableCouleur;
`;

/** Branche le sable, les engrenages et l'emblème sur la matière de la table. */
export function installerSablierVivant(material, zones) {
  const { roues, lampes, gemmes } = zones;
  const masque = masqueSablier(zones);
  const image = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}${zones.imageRoue}`);
  image.colorSpace = THREE.SRGBColorSpace;
  image.anisotropy = 4;
  const uniforms = {
    sableMasque: { value: masque },
    sableRoue: { value: image },
    sableTemps: { value: 0 },
    sableRoues: { value: roues.map(({ x, y, r }) => new THREE.Vector3(x, y, r)) },
    sableTours: { value: roues.map(() => new THREE.Vector2(1, 0)) },
    sableLampes: { value: lampes.map((lampe) => new THREE.Vector3(...lampe)) },
    sableGemmes: { value: gemmes.map((gemme) => new THREE.Vector3(...gemme)) },
  };
  const tailles = [roues.length, lampes.length, gemmes.length];
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${declarations(...tailles)}`)
      .replace('#include <map_fragment>', couleur(...tailles))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += sableLueur;');
  };
  material.customProgramCacheKey = () => `sablier-vivant-${tailles.join('-')}`;
  return {
    animer(temps) {
      uniforms.sableTemps.value = temps;
      roues.forEach(({ vitesse }, i) => {
        const angle = (vitesse * temps) % (Math.PI * 2);
        uniforms.sableTours.value[i].set(Math.cos(angle), Math.sin(angle));
      });
    },
    dispose() { masque.dispose(); image.dispose(); },
  };
}
