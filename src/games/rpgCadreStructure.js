import { couleursSablier, degrade, enUrl, meler, refletsChrome, svg } from './rpgCadreSablier.js';

/**
 * Le cadre d'une Structure posée, un par niveau : fer, bronze, vieil or, or
 * poli serti de gemmes, or émaillé et couronné, puis or blanc et diamants.
 * Même procédé que les cartes : un SVG percé, posé sur l'illustration et mis en
 * cache par couleur et par niveau.
 */
/** Dès ce niveau, le cadre reçoit le reflet qui passe sur les mythiques. */
export const RPG_STRUCTURE_NIVEAU_BRILLANT = 4;

const NUIT = '#0d0808';
const DIAMANT = '#dff6ff';
const OR_POLI = [[0, '#fff6cf'], [0.1, '#e9b949'], [0.2, '#8a5a16'], [0.24, '#fff3bd'], [0.38, '#d79a2b'], [0.5, '#6d4516'], [0.56, '#fff6cf'], [0.72, '#e0a63a'], [0.86, '#80551d'], [1, '#ffe9a0']];
const METAUX = {
  1: [[0, '#8b8f96'], [0.3, '#4a4e55'], [0.55, '#2c2f35'], [0.75, '#6d7279'], [1, '#33363c']],
  2: [[0, '#e6a873'], [0.25, '#96592b'], [0.5, '#4f2b12'], [0.75, '#c07b41'], [1, '#5f3516']],
  3: [[0, '#f3d58a'], [0.25, '#b98a35'], [0.5, '#6d4715'], [0.75, '#dcad52'], [1, '#7c5319']],
  4: OR_POLI,
  5: OR_POLI,
  6: [[0, '#ffffff'], [0.12, '#ffe9a8'], [0.22, '#c98d25'], [0.26, '#ffffff'], [0.42, '#ffd977'], [0.5, '#b87a1c'], [0.55, '#ffffff'], [0.74, '#ffe39a'], [0.88, '#c98d25'], [1, '#ffffff']],
};
const LARGEUR = { 1: 26, 2: 32, 3: 38, 4: 42, 5: 46, 6: 50 };

const cadre = (retrait, rayon) => {
  const [x, y, d, b] = [retrait, retrait, 500 - retrait, 625 - retrait];
  return `M${x + rayon} ${y}H${d - rayon}L${d} ${y + rayon}V${b - rayon}L${d - rayon} ${b}H${x + rayon}L${x} ${b - rayon}V${y + rayon}Z`;
};
const contour = (d, epaisseur, peinture, reste = '') => `<path d="${d}" fill="none" stroke="${peinture}" stroke-width="${epaisseur}"${reste}/>`;
const lisere = (d, largeur) => contour(d, largeur + 7, NUIT) + contour(d, largeur, 'url(#metal)');

/** Une pierre taillée en losange, dans sa monture. */
const gemme = (x, y, r, teinte) => `<path d="M${x} ${y - r - 7}L${x + r + 7} ${y}L${x} ${y + r + 7}L${x - r - 7} ${y}Z" fill="url(#metal)" stroke="${NUIT}" stroke-width="4"/>`
  + `<path d="M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z" fill="${teinte}"/>`
  + `<path d="M${x} ${y - r}L${x + r} ${y}H${x}Z" fill="#fff" opacity=".35"/><path d="M${x} ${y - r}L${x - r} ${y}H${x}Z" fill="#fff" opacity=".75"/>`;

/** L'équerre d'un angle, dessinée en haut à gauche puis retournée. */
const auxAngles = (contenu) => ['', 'translate(500 0) scale(-1 1)', 'translate(0 625) scale(1 -1)', 'translate(500 625) scale(-1 -1)']
  .map((place) => `<g transform="${place}">${contenu}</g>`).join('');
const EQUERRE = 'M4 4H132L112 58Q66 66 58 112L4 132Z';
const VOLUTE = 'M58 112Q60 60 112 58M74 128Q72 104 88 100T100 78 128 74';
/** Le fronton : un cartouche au NIV.5, une couronne au NIV.6. */
const CARTOUCHE = 'M150 4H350L326 62Q288 66 250 92 212 66 174 62Z';
const COURONNE = 'M134 4H366L344 70 312 58 296 96 268 74 250 116 232 74 204 96 188 58 156 70Z';

function dessin([a, b], niveau) {
  const large = LARGEUR[niveau];
  const dehors = cadre(4, 22);
  const dedans = cadre(large, 14);
  const milieu = cadre((large + 4) / 2, 18);
  const pierre = niveau === 6 ? DIAMANT : meler(a, '#ffffff', 0.85);
  const fronton = niveau === 6 ? COURONNE : niveau === 5 ? CARTOUCHE : '';
  const email = degrade('email', niveau >= 5
    ? [...refletsChrome(a, 0), ...refletsChrome(b, 0.5)]
    : [[0, meler(a, '#120d12', 0.85)], [1, meler(b, '#0c090c', 0.6)]], 'x1="0" y1="0" x2="1" y2="1"');
  return svg(`<defs>${degrade('metal', METAUX[niveau], 'x1="0" y1="0" x2="1" y2="1"')}${email}</defs>`
    + `<path d="${dehors}${dedans}" fill="url(#metal)" fill-rule="evenodd"/>`
    + (niveau >= 2 ? contour(milieu, large * 0.42, NUIT) + contour(milieu, large * 0.42 - 5, 'url(#email)') : '')
    // Un rang de perles court dans l'émail.
    + (niveau >= 3 ? contour(milieu, niveau >= 5 ? 8 : 6, niveau === 6 ? '#ffffff' : '#ffe9b0', ' stroke-linecap="round" stroke-dasharray=".1 19"') : '')
    + lisere(dehors, 5) + lisere(dedans, niveau >= 3 ? 6 : 4)
    + (niveau === 1 ? '' : niveau === 2
      ? auxAngles(`<path d="M4 4H84L66 40 40 66 4 84Z" fill="url(#metal)" stroke="${NUIT}" stroke-width="5"/><circle cx="33" cy="33" r="9" fill="#ffd9ae" stroke="${NUIT}" stroke-width="4"/>`)
      : auxAngles(`<path d="${EQUERRE}" fill="url(#metal)" stroke="${NUIT}" stroke-width="6"/>`
        + (niveau >= 5 ? contour(VOLUTE, 11, NUIT) + contour(VOLUTE, 5, 'url(#metal)') : '')
        + (niveau >= 4 ? gemme(44, 44, niveau === 6 ? 25 : 20, pierre) : `<path d="M18 100V18H100" fill="none" stroke="${NUIT}" stroke-width="4" opacity=".6"/><circle cx="44" cy="44" r="11" fill="#fff0c0" stroke="${NUIT}" stroke-width="4"/>`)))
    + (niveau >= 4 ? gemme(large / 2 + 3, 290, niveau === 6 ? 17 : 13, pierre) + gemme(497 - large / 2, 290, niveau === 6 ? 17 : 13, pierre) : '')
    + (niveau === 4 ? gemme(250, 26, 17, pierre) : '')
    + (fronton ? `<path d="${fronton}" fill="url(#metal)" stroke="${NUIT}" stroke-width="6"/>${gemme(250, 40, niveau === 6 ? 25 : 21, meler(a, '#ffffff', 0.85))}` : '')
    + (niveau === 6 ? gemme(190, 32, 13, pierre) + gemme(310, 32, 13, pierre) : ''));
}

/** Là où court le reflet : le métal, jamais l'illustration. */
const zone = (niveau) => svg(`<path d="${cadre(4, 22)}${cadre(LARGEUR[niveau], 14)}" fill="#fff" fill-rule="evenodd"/>${auxAngles(`<path d="${EQUERRE}" fill="#fff"/>`)}`
  + (niveau >= 5 ? `<path d="${niveau === 6 ? COURONNE : CARTOUCHE}" fill="#fff"/>` : ''));

const cache = new Map();
/** `{ cadre, zone }`, prêts pour `background-image` et `mask` ; `zone` vaut
 * `null` tant que le cadre ne brille pas. */
export function cadreStructure(carte, niveau) {
  niveau = Math.max(1, Math.min(6, Number(niveau) || 1)); // le cadre diamant coiffe aussi les niveaux IA 7 à 10
  const couleurs = couleursSablier(carte);
  const cle = [...couleurs, niveau].join('|');
  if (!cache.has(cle)) {
    cache.set(cle, { cadre: enUrl(dessin(couleurs, niveau)), zone: niveau >= RPG_STRUCTURE_NIVEAU_BRILLANT ? enUrl(zone(niveau)) : null });
  }
  return cache.get(cle);
}
