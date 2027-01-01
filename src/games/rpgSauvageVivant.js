/**
 * Les trois plateaux du Monde sauvage, animés par la carte graphique dans la
 * scène 3D. Un seul module : le vent et le courant sont communs, chaque terrain
 * ajoute ses propres événements.
 *
 * - la Sylve : les ruisseaux dévalent, les lucioles errent et l'ombre des
 *   feuilles glisse sur les dalles ; les huit jades s'allument, puis la sève
 *   monte des racines aux feuilles et son onde réveille les champignons et les
 *   pierres levées ;
 * - la Canopée : la lave coule, des yeux s'ouvrent dans les fourrés, un œuf
 *   remue ; les crocs rougeoient un à un, puis le tyran ouvre l'œil et rugit :
 *   le sol ondule, les feuilles plient, les griffures s'embrasent ;
 * - le Sous-Bois : l'ombre d'un colosse traverse le gué ; à chacun de ses huit
 *   pas la table tremble, l'eau des empreintes se ride et un ambre s'allume,
 *   puis une lumière remonte la spirale du fossile.
 *
 * Les zones viennent de `rpgDecorsAnimes.js` (repère 1200×800), les masques de
 * la carte de relief : vert pour les feuillages, bleu pour l'eau et la lave
 * (`tools/make-plateaux-sauvages-relief.py`). Couleurs du shader linéaires.
 */
import * as THREE from 'three';

const LARGEUR = 1200, HAUTEUR = 800;
/** Durée (s) du cycle de chaque terrain : un seul grand événement par cycle. */
export const SAUVAGE_CYCLES = Object.freeze({ sylve: 22, predateurs: 20, colosses: 28 });
/** Instant (s) du rugissement dans son cycle. */
export const SAUVAGE_RUGISSEMENT = 11;
/** Premier pas du colosse, durée d'une foulée (s), nombre de pas. */
export const SAUVAGE_PAS = Object.freeze({ depart: 3, foulee: 1.6, nombre: 8 });

const nombre = (valeur) => Number(valeur).toFixed(3);
const vec = (valeurs) => `vec${valeurs.length}(${valeurs.map(nombre).join(', ')})`;
/** Suite d'appels dépliée : ni boucle ni tableau, compris de tous les pilotes. */
const pour = (liste, ligne) => liste.map((zone, n) => ligne(zone, nombre(n))).join('\n');

const COMMUN = /* glsl */`
uniform sampler2D sauvageZones;
uniform float sauvageTemps;
vec3 sauvageLueur = vec3(0.0);
const vec2 SAUVAGE_UV = vec2(1.0 / ${LARGEUR}.0, -1.0 / ${HAUTEUR}.0);
float sauvageHasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sauvageBruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(sauvageHasard(i), sauvageHasard(i + vec2(1.0, 0.0)), f.x),
    mix(sauvageHasard(i + vec2(0.0, 1.0)), sauvageHasard(i + vec2(1.0, 1.0)), f.x), f.y);
}
float sauvageCloche(float x) { return exp(-x * x); }
// Les mailles de lumière au fond de l'eau : l'arête entre deux cellules mouvantes.
float sauvageMaille(vec2 p, float temps) {
  vec2 i = floor(p), f = fract(p);
  float pres = 8.0, second = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = vec2(float(x), float(y));
    vec2 h = vec2(sauvageHasard(i + c), sauvageHasard(i + c + 31.7));
    float d = length(c + 0.5 + 0.42 * sin(temps + 6.283 * h) - f);
    second = min(second, max(pres, d));
    pres = min(pres, d);
  }
  return 1.0 - smoothstep(0.0, 0.42, second - pres);
}
// Une copie du courant qui déborde sur la rive rend la main à la peinture.
vec3 sauvageCoule(vec2 uv, vec3 ici) { return mix(ici, texture2D(map, uv).rgb, step(0.45, texture2D(sauvageZones, uv).b)); }
// Deux copies décalées d'une demi-période : le courant descend sans saut.
vec3 sauvageCourant(vec2 pos, vec2 onde, vec3 ici, float course, float cycle) {
  float phase = sauvageTemps / cycle + sauvageBruit(pos * 0.013) * 0.6;
  float a = fract(phase), b = fract(phase + 0.5);
  vec3 un = sauvageCoule(vMapUv + (onde - vec2(0.0, course * (a - 0.5))) * SAUVAGE_UV, ici);
  vec3 deux = sauvageCoule(vMapUv + (onde - vec2(0.0, course * (b - 0.5))) * SAUVAGE_UV, ici);
  return mix(un, deux, abs(2.0 * a - 1.0));
}
`;

// `pos` : repère 1200×800 de la peinture, y vers le bas. `ou` : décalage de lecture.
const DEBUT = /* glsl */`
float t = sauvageTemps;
vec2 pos = vec2(vMapUv.x * ${LARGEUR}.0, (1.0 - vMapUv.y) * ${HAUTEUR}.0);
vec3 zones = texture2D(sauvageZones, vMapUv).rgb;
float feuille = zones.g;
float liquide = zones.b;
float marge = smoothstep(290.0, 360.0, abs(pos.x - 600.0));
vec2 ou = vec2(0.0);
// Les rafales traversent la table ; elles couchent et éclaircissent les feuilles.
float rafale = smoothstep(0.35, 0.8, sauvageBruit(vec2(pos.x * 0.0042 - t * 0.42, pos.y * 0.0035 + t * 0.1)));
`;
const vent = (force) => /* glsl */`
if (feuille > 0.01) {
  float souffle = ${nombre(force)} * (0.35 + 1.1 * rafale);
  ou += feuille * souffle * (vec2(3.2, 1.3) * sin(t * 1.15 + pos.y * 0.021 + pos.x * 0.008)
    + vec2(0.9, 0.9) * sin(t * vec2(3.3, 2.8) + pos.yx * vec2(0.085, 0.078)));
}
`;
const LECTURE = /* glsl */`
vec4 peint = texture2D(map, vMapUv + ou * SAUVAGE_UV);
float clair = dot(peint.rgb, vec3(0.3, 0.59, 0.11));
sauvageLueur += peint.rgb * feuille * rafale * 0.5;
`;

const sylve = ({ sceau, tronc, jades, champignons, spirales, lucioles }) => /* glsl */`
${vent(1)}
${LECTURE}
float tour = mod(t, ${nombre(SAUVAGE_CYCLES.sylve)});
if (liquide > 0.02) {
  vec2 onde = (vec2(sauvageBruit(pos * 0.07 + vec2(0.0, -t * 1.4)), sauvageBruit(pos * 0.07 + vec2(9.0, -t * 1.1))) - 0.5) * 7.0;
  peint.rgb = mix(peint.rgb, sauvageCourant(pos, onde, peint.rgb, 58.0, 2.3), liquide);
  float filet = sauvageBruit(vec2(pos.x * 0.24 + onde.x * 0.3, pos.y * 0.05 - t * 2.9)) * sauvageBruit(vec2(pos.x * 0.37 + 5.0, pos.y * 0.11 - t * 4.2));
  sauvageLueur += vec3(0.5, 0.74, 0.8) * liquide * smoothstep(0.3, 0.75, filet) * 0.22;
}
// La lune passe entre les feuilles : des taches claires glissent sur les dalles.
vec2 cime = pos + vec2(sin(t * 0.5), cos(t * 0.37)) * 16.0 + vec2(t * 3.0, 0.0);
float jour = sauvageBruit(cime * 0.017) * 0.65 + sauvageBruit(cime * 0.045 + sin(t * 0.8) * 0.3) * 0.35;
peint.rgb *= mix(1.0, 0.74 + 0.72 * smoothstep(0.36, 0.68, jour), (1.0 - marge) * 0.85 + 0.15);

vec2 bras = pos - ${vec(sceau.slice(0, 2))};
float loin = length(bras);
float bronze = smoothstep(0.004, 0.035, peint.r - peint.b);
float repos = 1.0 - smoothstep(17.5, 21.0, tour);
// La sève : des pointes de racines au tronc, puis du tronc aux feuilles.
float monte = (tour - 8.4) * 0.52 - 1.1;
if (loin < ${nombre(sceau[2])}) {
  vec2 pied = pos - ${vec(tronc)};
  float chemin = length(pied) / (pied.y > 0.0 ? 165.0 : 275.0) * (pied.y > 0.0 ? -1.0 : 1.0);
  chemin += (sauvageBruit(pos * 0.05) - 0.5) * 0.14;
  float arbre = bronze * smoothstep(${nombre(sceau[2] * 0.83)}, ${nombre(sceau[2] * 0.78)}, loin);
  float plein = smoothstep(monte + 0.04, monte - 0.12, chemin) * repos;
  float front = sauvageCloche((chemin - monte) * 9.0) * step(8.0, tour) * repos;
  float frisson = 0.75 + 0.25 * sin(t * 2.1 + pos.x * 0.06 + pos.y * 0.04);
  vec3 seve = mix(vec3(0.95, 0.72, 0.22), vec3(0.3, 1.0, 0.52), smoothstep(-0.1, 0.75, chemin));
  sauvageLueur += seve * arbre * (plein * 0.2 * frisson + front * 0.85) * (0.4 + clair * 5.0);
  // Un souffle parcourt la tresse de bronze du cercle.
  float tresse = bronze * smoothstep(${nombre(sceau[2] * 0.83)}, ${nombre(sceau[2] * 0.87)}, loin);
  sauvageLueur += vec3(0.9, 0.75, 0.35) * tresse * pow(0.5 + 0.5 * sin(atan(bras.y, bras.x) * 2.0 - t * 0.7), 6.0) * 0.1;
}
// Les huit jades, l'un après l'autre.
${pour(jades, ([x, y, r], n) => `{
  float eveil = smoothstep(0.0, 0.5, tour - 0.8 - ${n} * 0.9) * repos;
  float pres = distance(pos, vec2(${nombre(x)}, ${nombre(y)})) / ${nombre(r)};
  if (pres < 5.0) sauvageLueur += vec3(0.16, 0.9, 0.5) * eveil * (smoothstep(1.05, 0.7, pres) * (0.1 + clair * 2.2) + exp(-pres * pres * 0.35) * 0.07);
}`)}
// Arrivée aux feuilles, la sève lance son onde dans la mousse des joints.
float onde = (tour - 12.6) * 210.0;
float passe = sauvageCloche((loin - onde) / 46.0) * step(12.6, tour) * smoothstep(900.0, 250.0, onde);
float mousse = smoothstep(0.002, 0.02, peint.g - max(peint.r, peint.b) * 0.98);
sauvageLueur += vec3(0.25, 1.0, 0.5) * passe * (0.02 + mousse * 0.55) * (0.3 + clair * 4.0);
float reveil = smoothstep(13.6, 15.0, tour) * repos;
${pour(champignons, ([x, y, r], n) => `{
  float pres = distance(pos, vec2(${nombre(x)}, ${nombre(y)})) / ${nombre(r)};
  float pouls = 0.55 + 0.45 * sin(t * 1.3 + ${n} * 2.4) + 1.3 * reveil;
  if (pres < 3.2) sauvageLueur += vec3(0.2, 0.95, 0.62) * pouls * (smoothstep(0.03, 0.2, peint.g) * smoothstep(1.15, 0.8, pres) * 0.42 + exp(-pres * pres * 1.1) * 0.045);
}`)}
// Les spirales des pierres levées se tracent du cœur vers le bord.
${pour(spirales, ([x, y, r]) => `{
  vec2 ici = pos - vec2(${nombre(x)}, ${nombre(y)});
  float pres = length(ici) / ${nombre(r)};
  float trait = pow(0.5 + 0.5 * cos(atan(ici.y, ici.x) - pres * 15.0), 5.0) * smoothstep(1.0, 0.85, pres);
  float trace = smoothstep(0.0, 0.25, (tour - 13.8) * 0.5 - pres) * repos;
  if (pres < 2.2) sauvageLueur += vec3(0.2, 0.95, 0.6) * trace * (trait * 0.3 * smoothstep(0.14, 0.03, clair) + exp(-pres * pres * 1.6) * 0.035);
}`)}
// Les lucioles : elles errent, s'éteignent, se rallument ailleurs.
${pour(lucioles, ([x, y, portee], n) => `{
  float phase = ${n} * 2.399;
  vec2 vole = vec2(${nombre(x)}, ${nombre(y)}) + ${nombre(portee)} * vec2(sin(t * 0.31 + phase) + 0.4 * sin(t * 0.83 + phase * 3.0), 0.8 * cos(t * 0.27 + phase * 1.7) + 0.35 * sin(t * 0.71 + phase));
  float d = distance(pos, vole);
  if (d < 90.0) {
    float eclat = smoothstep(0.1, 0.75, sin(t * (0.9 + fract(${n} * 0.37) * 0.5) + phase));
    sauvageLueur += vec3(0.72, 1.0, 0.22) * eclat * (exp(-d * d / 7.0) * 1.3 + exp(-d * d / 110.0) * 0.16 + peint.rgb * exp(-d * d / 1700.0) * 1.9);
  }
}`)}
`;

const predateurs = ({ sceau, oeil, gueule, crocs, regards, griffures, oeufs, coulees }) => /* glsl */`
float tour = mod(t, ${nombre(SAUVAGE_CYCLES.predateurs)});
float cri = tour - ${nombre(SAUVAGE_RUGISSEMENT)};
vec2 depuis = pos - ${vec(gueule)};
float portee = length(depuis);
vec2 cap = depuis / max(portee, 1.0);
// Le rugissement : trois ondes de choc soulèvent le sol depuis la gueule.
float choc = 0.0;
if (cri > 0.0 && cri < 3.0) {
  for (int n = 0; n < 3; n++) {
    float rayon = (cri - float(n) * 0.24) * 480.0;
    choc += step(0.0, rayon) * sauvageCloche((portee - rayon) / 36.0) * (1.0 - float(n) * 0.25);
  }
  choc *= smoothstep(1000.0, 120.0, portee) * smoothstep(3.0, 1.6, cri);
  ou -= cap * choc * 17.0;
  ou += cap * feuille * 9.0 * smoothstep(0.0, 0.25, cri - portee / 480.0) * exp(-max(0.0, cri - portee / 480.0) * 2.2) * (0.8 + 0.5 * sin(t * 23.0 + pos.x * 0.1));
}
// L'air tremble au-dessus de la lave.
float bord = min(abs(pos.x - ${nombre(coulees[0])}), abs(pos.x - ${nombre(coulees[1])}));
float braise = exp(-bord * bord / 9000.0);
ou += braise * (1.0 - liquide) * vec2(sin(pos.y * 0.09 - t * 4.2 + pos.x * 0.03), cos(pos.y * 0.07 - t * 3.6)) * 0.9;
// Un œuf remue dans le nid, puis l'autre lui répond.
${pour(oeufs, ([x, y, rx, ry], n) => `{
  vec2 ici = pos - vec2(${nombre(x)}, ${nombre(y)});
  float coque = smoothstep(1.25, 0.85, length(ici / vec2(${nombre(rx)}, ${nombre(ry)})));
  float secousse = mod(t + 5.0 - ${n} * 1.3, 9.0);
  ou += vec2(-ici.y, ici.x) * coque * 0.13 * sin(secousse * 21.0) * smoothstep(0.0, 0.1, secousse) * smoothstep(1.1, 0.3, secousse);
}`)}
${vent(1)}
${LECTURE}
if (liquide > 0.01) {
  vec2 remous = (vec2(sauvageBruit(pos * 0.05 + vec2(0.0, -t * 0.35)), sauvageBruit(pos * 0.05 + vec2(7.0, -t * 0.3))) - 0.5) * 9.0;
  vec3 coule = sauvageCourant(pos, remous, peint.rgb, 34.0, 5.0);
  // Des plaques refroidies dérivent sur la coulée, le feu perce entre elles.
  float croute = sauvageBruit(vec2(pos.x * 0.09 + remous.x * 0.1, pos.y * 0.045 - t * 0.5)) * 0.6 + sauvageBruit(vec2(pos.x * 0.2, pos.y * 0.11 - t * 0.85)) * 0.4;
  float pouls = 0.8 + 0.3 * sin(t * 0.9 + pos.y * 0.012) + 0.5 * exp(-max(0.0, cri) * 1.2) * step(0.0, cri);
  peint.rgb = mix(peint.rgb, coule * mix(0.45, 1.25, smoothstep(0.3, 0.6, croute)), liquide);
  sauvageLueur += vec3(1.0, 0.24, 0.025) * liquide * smoothstep(0.38, 0.75, croute) * pouls * 0.55;
}
float foyer = 0.6 + 0.55 * sauvageBruit(vec2(t * 1.1, floor(pos.x / 600.0) * 9.0 + pos.y * 0.006));
sauvageLueur += peint.rgb * vec3(1.0, 0.42, 0.14) * braise * foyer * 1.5;
sauvageLueur += vec3(1.0, 0.45, 0.16) * choc * (0.03 + clair * 1.7);

float endort = 1.0 - smoothstep(15.0, 18.5, tour);
// Les crocs du cercle rougeoient, l'un après l'autre.
${pour(crocs, ([x, y, r], n) => `{
  float chauffe = smoothstep(0.0, 0.7, tour - 1.0 - ${n} * 1.05) * endort;
  float pres = distance(pos, vec2(${nombre(x)}, ${nombre(y)})) / ${nombre(r)};
  if (pres < 2.6) sauvageLueur += vec3(1.0, 0.3, 0.06) * chauffe * (smoothstep(0.08, 0.3, clair) * smoothstep(1.3, 0.9, pres) * 0.6 + exp(-pres * pres * 1.5) * 0.045);
}`)}
// Le tyran ouvre l'œil, et le feu lui monte à la gorge.
{
  vec2 ici = (pos - ${vec(oeil.slice(0, 2))}) / ${nombre(oeil[2])};
  float pres = length(ici);
  float ouvre = smoothstep(9.3, 10.0, tour) * endort;
  float fente = smoothstep(0.16, 0.3, abs(ici.x - 0.16 * sin(t * 1.7)) + 0.12 * abs(ici.y));
  if (pres < 9.0) sauvageLueur += vec3(1.0, 0.48, 0.05) * (0.12 + 0.88 * ouvre) * (smoothstep(1.0, 0.75, pres) * fente * 0.8 + exp(-pres * pres * 0.16) * 0.1);
  float souffle = smoothstep(-1.2, 0.1, cri) * (1.0 - smoothstep(1.3, 3.0, cri));
  vec2 gorge = (pos - ${vec(gueule)}) / vec2(74.0, 50.0);
  float dents = smoothstep(0.12, 0.3, clair);
  sauvageLueur += vec3(1.0, 0.3, 0.04) * souffle * exp(-dot(gorge, gorge) * 1.9) * (0.42 + 1.1 * dents) * (0.8 + 0.3 * sin(t * 17.0));
  // Les sillons de cuivre de sa tête s'embrasent pendant le cri.
  float cuivre = smoothstep(0.012, 0.05, peint.r - peint.b) * smoothstep(${nombre(sceau[2])}, ${nombre(sceau[2] - 8)}, distance(pos, ${vec(sceau.slice(0, 2))}));
  sauvageLueur += vec3(1.0, 0.34, 0.07) * cuivre * souffle * 0.55;
}
// Ses griffures gardent la braise du cri, puis refroidissent.
float cendre = smoothstep(0.2, 0.9, cri) * (1.0 - smoothstep(3.0, 7.5, cri));
float braisier = cendre * (0.7 + 0.5 * sauvageBruit(pos * 0.09 + t));
${pour(griffures, ([x1, y1, x2, y2]) => `{
  vec2 trait = vec2(${nombre(x2 - x1)}, ${nombre(y2 - y1)}), ici = pos - vec2(${nombre(x1)}, ${nombre(y1)});
  float le = clamp(dot(ici, trait) / dot(trait, trait), 0.0, 1.0);
  float ecart = length(ici - trait * le);
  // Large au milieu, effilée aux deux bouts, comme l'entaille peinte.
  float entaille = 1.0 - smoothstep(0.45, 1.0, ecart / (0.5 + 6.0 * sqrt(le * (1.0 - le)) * 2.0));
  sauvageLueur += braisier * (vec3(1.0, 0.3, 0.035) * entaille * (0.25 + clair * 5.0) + vec3(1.0, 0.2, 0.02) * exp(-ecart * ecart / 160.0) * 0.07);
}`)}
// Des yeux dans les fourrés : ils guettent, clignent, et fuient le rugissement.
float guette = 1.0 - smoothstep(-0.15, 0.1, cri) * (1.0 - smoothstep(6.0, 7.5, cri));
${pour(regards, ([x, y, e, angle], n) => `{
  vec2 ici = pos - vec2(${nombre(x)}, ${nombre(y)});
  if (dot(ici, ici) < 1600.0) {
    ici = vec2(ici.x * ${nombre(Math.cos(angle))} + ici.y * ${nombre(Math.sin(angle))}, ici.y * ${nombre(Math.cos(angle))} - ici.x * ${nombre(Math.sin(angle))}) / ${nombre(e)};
    float veille = mod(t + ${n} * 4.7, 11.0 + ${n} * 1.3);
    float paupiere = smoothstep(0.4, 0.9, veille) * (1.0 - smoothstep(6.2, 6.5, veille)) * guette;
    paupiere *= 1.0 - 0.95 * sauvageCloche((veille - 2.9) * 11.0) - 0.95 * sauvageCloche((veille - 4.7) * 11.0);
    float cote = sign(ici.x);
    vec2 iris = vec2(abs(ici.x) - 1.45, ici.y + 0.16 * (abs(ici.x) - 1.45));
    float amande = smoothstep(0.12, -0.12, length(iris * vec2(1.0, 1.55 / max(0.06, paupiere))) - 0.72);
    float pupille = smoothstep(0.08, 0.2, abs(iris.x - cote * 0.24 * sin(veille * 1.6)));
    sauvageLueur += mix(vec3(1.0, 0.5, 0.04), vec3(0.62, 0.95, 0.08), step(0.5, fract(${n} * 0.5))) * step(0.03, paupiere)
      * (amande * pupille * 0.85 + exp(-dot(iris, iris) * 0.9) * 0.07 * paupiere);
  }
}`)}
`;

const colosses = ({ sceau, spirale, ambres, empreintes }) => /* glsl */`
float tour = mod(t, ${nombre(SAUVAGE_CYCLES.colosses)});
float sens = mod(floor(t / ${nombre(SAUVAGE_CYCLES.colosses)}), 2.0) * 2.0 - 1.0;
// Le colosse : il entre par un bord, marche huit pas et sort par l'autre.
float marche = (tour - ${nombre(SAUVAGE_PAS.depart)}) / ${nombre(SAUVAGE_PAS.foulee)};
vec2 bete = vec2(600.0 - sens * (1180.0 - marche * 262.0), 400.0 + 46.0 * sin(marche * 0.55));
float pas = clamp(floor(marche), 0.0, ${nombre(SAUVAGE_PAS.nombre - 1)});
float frappe = (marche - pas) * ${nombre(SAUVAGE_PAS.foulee)};
float pese = step(0.0, marche) * exp(-max(0.0, frappe) * 3.4) * smoothstep(1300.0, 250.0, abs(bete.x - 600.0));
// La table tremble à peine : deux pixels, une demi-seconde.
ou += pese * vec2(0.7, 1.9) * sin(frappe * 46.0) * smoothstep(0.0, 0.04, frappe);
${vent(0.9)}
if (liquide > 0.02) {
  // L'eau dormante respire ; chaque pas y lance des cercles.
  ou += liquide * marge * vec2(sin(pos.y * 0.035 + t * 0.9 + sauvageBruit(pos * 0.02) * 4.0), cos(pos.x * 0.05 + t * 0.7)) * 1.5;
  ${pour(empreintes, ([x, y]) => `{
    float d = distance(pos, vec2(${nombre(x)}, ${nombre(y)}));
    if (d < 64.0) {
      float cercle = sin(d * 0.52 - frappe * 15.0) * smoothstep(0.0, 14.0, frappe * 62.0 - d) * exp(-frappe * 2.1) * step(0.0, marche);
      ou += vec2(pos - vec2(${nombre(x)}, ${nombre(y)})) / max(d, 1.0) * cercle * 3.4;
      sauvageLueur += vec3(0.42, 0.72, 0.74) * liquide * max(0.0, cercle) * 0.24;
      sauvageLueur += vec3(0.3, 0.55, 0.58) * liquide * pow(sauvageBruit(pos * 0.08 + vec2(t * 0.35, -t * 0.22)), 5.0) * 0.3;
    }
  }`)}
}
${LECTURE}
if (liquide > 0.02 && abs(pos.x - 600.0) > 440.0) {
  // Le jour se brise en mailles fines sur le fleuve, qui descend lentement.
  vec2 derive = vec2(pos.x, pos.y - t * 11.0) + (vec2(sauvageBruit(pos * 0.03 + t * 0.2), sauvageBruit(pos * 0.03 - t * 0.17 + 8.0)) - 0.5) * 26.0;
  float maille = sauvageMaille(derive * 0.03, t * 0.7) * sauvageMaille(derive * 0.041 + 7.3, t * -0.6 + 2.0);
  sauvageLueur += vec3(0.24, 0.72, 0.66) * liquide * maille * (0.05 + 0.2 * sauvageBruit(pos * 0.008 + t * 0.06));
  float houle = sin((abs(pos.x - 600.0) + sauvageBruit(pos * 0.02) * 30.0) * 0.16 - frappe * 12.0);
  sauvageLueur += vec3(0.35, 0.62, 0.62) * liquide * max(0.0, houle) * pese * 0.16;
}
// Les nappes de brume passent sur les berges.
float brume = sauvageBruit(vec2(pos.x * 0.006 - t * 0.09, pos.y * 0.011 + t * 0.05)) * sauvageBruit(vec2(pos.x * 0.015 - t * 0.14, pos.y * 0.02 + 5.0));
sauvageLueur += vec3(0.44, 0.58, 0.6) * smoothstep(0.22, 0.62, brume) * (0.018 + 0.085 * marge);

// L'ombre du colosse, vue d'en haut : tout est flou, il est très grand.
vec2 q = vec2((pos.x - bete.x) * sens, pos.y - bete.y) / 290.0;
if (marche > -2.5 && abs(q.x) < 2.6 && abs(q.y) < 0.8) {
  float pasGauche = sin(marche * 3.1416);
  float corps = 1.0 - smoothstep(0.86, 1.14, length(q / vec2(0.66, 0.34)));
  float avant = clamp((q.x - 0.4) / 1.35, 0.0, 1.0);
  float cou = abs(q.y - avant * avant * 0.3 * sin(marche * 1.1)) - mix(0.17, 0.06, avant);
  cou = smoothstep(0.045, -0.045, cou) * smoothstep(0.3, 0.45, q.x) * smoothstep(1.8, 1.7, q.x);
  vec2 tete = q - vec2(1.76, 0.3 * sin(marche * 1.1));
  float crane = 1.0 - smoothstep(0.75, 1.25, length(tete / vec2(0.15, 0.085)));
  float arriere = clamp((-q.x - 0.4) / 1.9, 0.0, 1.0);
  float queue = abs(q.y + arriere * arriere * 0.42 * sin(marche * 1.1 - 1.3)) - mix(0.2, 0.0, sqrt(arriere));
  queue = smoothstep(0.045, -0.045, queue) * smoothstep(-0.3, -0.45, q.x) * smoothstep(-2.3, -2.0, q.x);
  float pattes = 0.0;
  pattes = max(pattes, 1.0 - smoothstep(0.7, 1.3, length((q - vec2(0.4 + 0.13 * pasGauche, 0.34)) / vec2(0.15, 0.13))));
  pattes = max(pattes, 1.0 - smoothstep(0.7, 1.3, length((q - vec2(0.4 - 0.13 * pasGauche, -0.34)) / vec2(0.15, 0.13))));
  pattes = max(pattes, 1.0 - smoothstep(0.7, 1.3, length((q - vec2(-0.38 - 0.13 * pasGauche, 0.35)) / vec2(0.17, 0.14))));
  pattes = max(pattes, 1.0 - smoothstep(0.7, 1.3, length((q - vec2(-0.38 + 0.13 * pasGauche, -0.35)) / vec2(0.17, 0.14))));
  float ombre = max(max(corps, pattes), max(max(cou, crane), queue));
  peint.rgb *= 1.0 - 0.84 * ombre;
  sauvageLueur *= 1.0 - 0.8 * ombre;
}

float eteint = 1.0 - smoothstep(23.5, 26.5, tour);
// Un ambre par pas.
${pour(ambres, ([x, y, r], n) => `{
  float recu = tour - ${nombre(SAUVAGE_PAS.depart)} - ${n} * ${nombre(SAUVAGE_PAS.foulee)};
  float eveil = smoothstep(0.0, 0.18, recu) * eteint * (1.0 + 1.6 * exp(-max(0.0, recu) * 3.0));
  float pres = distance(pos, vec2(${nombre(x)}, ${nombre(y)})) / ${nombre(r)};
  // Éteinte, la pierre n'est qu'un brun sourd.
  peint.rgb *= mix(1.0, 0.3 + 0.7 * min(eveil, 1.0), smoothstep(1.05, 0.85, pres));
  if (pres < 5.0) sauvageLueur += vec3(1.0, 0.5, 0.08) * eveil * (smoothstep(1.05, 0.7, pres) * (0.06 + clair * 0.9) + exp(-pres * pres * 0.35) * 0.05);
}`)}
// Puis la lumière déroule la spirale, du cœur du fossile à son ouverture.
vec2 coquille = pos - ${vec(spirale.slice(0, 2))};
float rayon = length(coquille);
if (rayon < ${nombre(spirale[2])} && distance(pos, ${vec(sceau.slice(0, 2))}) < ${nombre(sceau[2])}) {
  float angle = atan(coquille.y, coquille.x) / 6.28319;
  float spire = floor(log(max(rayon, 3.0)) / ${nombre(Math.log(spirale[3]))} - angle + ${nombre(spirale[4])}) + angle;
  float tete = 1.6 + (tour - 16.0) * 0.95;
  float fossile = smoothstep(0.035, 0.14, clair);
  float traine = smoothstep(0.1, 0.0, spire - tete) * (0.16 + 0.84 * exp(-max(0.0, tete - spire) * 1.7));
  sauvageLueur += mix(vec3(1.0, 0.56, 0.16), vec3(0.45, 0.95, 0.85), 0.35 + 0.35 * sin(spire * 2.0)) * fossile * traine
    * step(16.0, tour) * eteint * (0.1 + clair * 1.5);
}
`;

const TERRAINS = { sylve, predateurs, colosses };

/** Branche le vent, l'eau ou la lave et l'événement du terrain sur la table. */
export function installerSauvageVivant(material, { terrain, ...scene }, imageZones) {
  const zones = new THREE.Texture(imageZones);
  zones.needsUpdate = true;
  const uniforms = { sauvageZones: { value: zones }, sauvageTemps: { value: 0 } };
  const couleur = `${DEBUT}${TERRAINS[terrain](scene)}\ndiffuseColor *= peint;`;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      // Après la déclaration de `map`, que le courant relit.
      .replace('#include <map_pars_fragment>', `#include <map_pars_fragment>\n${COMMUN}`)
      .replace('#include <map_fragment>', couleur)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += sauvageLueur;');
  };
  material.customProgramCacheKey = () => `sauvage-${terrain}`;
  return {
    animer(temps) { uniforms.sauvageTemps.value = temps; },
    dispose() { zones.dispose(); },
  };
}
