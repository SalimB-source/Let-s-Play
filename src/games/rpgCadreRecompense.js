/**
 * Le cadre des récompenses de niveau : la même famille de dessin que la face
 * « Sablier » (`rpgCadreSablier.js`) — liseré d'or, chambre arrondie, bandeau
 * octogonal — avec l'illustration sur toute la hauteur et le nom au pied.
 * Une couleur par sorte de récompense, donc cinq images en tout.
 */
const TEINTES = {
  paquet: ['#8e2a22', '#4a1512'],
  alternative: ['#5b2f9c', '#2a1450'],
  cadre: ['#2b6cb0', '#14365f'],
  titre: ['#8a6a35', '#43311a'],
  rang: ['#2d7f78', '#133f41'],
};
const NUIT = '#0d0808';
const EXTERIEUR = 'M36 8H464Q492 8 492 36V589Q492 617 464 617H36Q8 617 8 589V36Q8 8 36 8Z';
const FENETRE = 'M36 34H464V400C464 452 426 478 338 500H162C74 478 36 452 36 400Z';
const BANDEAU = 'M4 474 30 456H470L496 474V576L470 594H30L4 576Z';
const OR = '<linearGradient id="or" x2="1" y2="1"><stop stop-color="#fff0b8"/><stop offset=".22" stop-color="#d9a648"/><stop offset=".5" stop-color="#80551d"/><stop offset=".74" stop-color="#e6bb62"/><stop offset="1" stop-color="#6d4516"/></linearGradient>';
const trait = (d, epaisseur, dore) => `<path d="${d}" fill="none" stroke="${NUIT}" stroke-width="${epaisseur + dore}"/><path d="${d}" fill="none" stroke="url(#or)" stroke-width="${dore}"/>`;

const dessin = ([a, b]) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 625" preserveAspectRatio="none"><defs>${OR}<linearGradient id="fond" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`
  + `<path d="${EXTERIEUR}${FENETRE}" fill="url(#fond)" fill-rule="evenodd"/>${trait(EXTERIEUR, 6, 9)}${trait(FENETRE, 6, 6)}`
  + `<path d="${BANDEAU}" fill="${b}" stroke="${NUIT}" stroke-width="12"/><path d="${BANDEAU}" fill="none" stroke="url(#or)" stroke-width="6"/></svg>`;

const CADRES_RECOMPENSE = Object.freeze(Object.fromEntries(Object.entries(TEINTES)
  .map(([sorte, teintes]) => [sorte, `url("data:image/svg+xml,${encodeURIComponent(dessin(teintes))}")`])));

/** Le cadre d'une sorte de récompense, prêt pour `background-image`. */
export const cadreRecompense = (sorte) => CADRES_RECOMPENSE[sorte] ?? CADRES_RECOMPENSE.paquet;

/** Le corps du nom, en centièmes de la largeur : le plus grand qui tient sur deux lignes. */
export function corpsNomRecompense(nom) {
  const mots = nom.split(' ');
  let ligne = nom.length;
  for (let i = 1; i < mots.length; i += 1) {
    ligne = Math.min(ligne, Math.max(mots.slice(0, i).join(' ').length, mots.slice(i).join(' ').length));
  }
  return Math.min(12.5, 86 / (Math.max(1, ligne) * 0.74));
}
