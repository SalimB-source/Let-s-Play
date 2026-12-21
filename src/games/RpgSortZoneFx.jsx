import './rpg-sort-zone-fx.css';

/**
 * Le passage d'un sort de zone sur les cases qu'il couvre : un calque par
 * portion de zone, purement décoratif (aucun geste intercepté).
 *
 * Chaque élément a sa propre mise en scène, sur la même durée :
 *  - **braise** : un mur de flammes monte du sol et embrase la zone, puis
 *    laisse des braises qui s'élèvent ;
 *  - **neige** : des éclats de glace jaillissent du sol, le givre se répand en
 *    étoile et la neige tourbillonne ;
 *  - **sable** : une rafale traverse la zone de part en part, voile de
 *    poussière et grains emportés ;
 *  - **ténèbres** : le sol s'ouvre sur un puits d'ombre, des vrilles montent,
 *    des anneaux se referment sur la zone ;
 *  - **eau** : une déferlante balaie la zone et retombe en gouttes ;
 *  - **foudre** : l'éclair d'origine.
 *
 * Les douze particules communes (`__particule`) prennent la forme de
 * l'élément (braise, flocon, grain, fumée, goutte).
 */
const FLAMMES = [6, 22, 38, 54, 70, 86, 14, 46, 78, 94];
const ECLATS = [
  { x: 10, h: 58, r: -14 }, { x: 24, h: 82, r: 6 }, { x: 38, h: 64, r: -4 },
  { x: 52, h: 92, r: 10 }, { x: 66, h: 70, r: -8 }, { x: 80, h: 86, r: 4 }, { x: 92, h: 54, r: 14 },
];
const RAFALES = [8, 18, 29, 38, 50, 61, 72, 83, 92];
const VRILLES = [12, 28, 44, 58, 72, 88];

function CouchesElement({ element }) {
  if (element === 'braise') {
    return <>
      <i className="rpg-sort-zone-fx__mur" />
      {/* Deux rangs de flammes : le premier sort du sol, le second (plus
          tardif) embrase le haut de la zone. */}
      {FLAMMES.map((x, i) => <i key={i} className="rpg-sort-zone-fx__flamme"
        style={{ '--x': `${x}%`, '--bas': i < 7 ? '-6%' : '34%', '--delai': `${(i < 7 ? 0 : 140) + (i * 53) % 160}ms`, '--h': `${(i < 7 ? 58 : 52) + ((i * 29) % 30)}%` }} />)}
    </>;
  }
  if (element === 'neige') {
    return <>
      <i className="rpg-sort-zone-fx__givre" />
      {ECLATS.map((eclat, i) => <i key={i} className="rpg-sort-zone-fx__eclat"
        style={{ '--x': `${eclat.x}%`, '--h': `${eclat.h}%`, '--r': `${eclat.r}deg`, '--delai': `${(i * 47) % 190}ms` }} />)}
    </>;
  }
  if (element === 'sable') {
    return <>
      <i className="rpg-sort-zone-fx__poussiere" />
      {RAFALES.map((y, i) => <i key={i} className="rpg-sort-zone-fx__rafale"
        style={{ '--y': `${y}%`, '--delai': `${(i * 61) % 260}ms`, '--epaisseur': `${2 + (i * 7) % 4}px` }} />)}
    </>;
  }
  if (element === 'tenebres') {
    return <>
      <i className="rpg-sort-zone-fx__puits" />
      <i className="rpg-sort-zone-fx__anneau" />
      <i className="rpg-sort-zone-fx__anneau rpg-sort-zone-fx__anneau--second" />
      {VRILLES.map((x, i) => <i key={i} className="rpg-sort-zone-fx__vrille"
        style={{ '--x': `${x}%`, '--delai': `${(i * 71) % 240}ms`, '--sens': i % 2 ? 1 : -1 }} />)}
    </>;
  }
  if (element === 'eau') {
    return <i className="rpg-sort-zone-fx__deferlante" />;
  }
  return null;
}

export default function RpgSortZoneFx({ effet }) {
  return <span className={`rpg-sort-zone-fx rpg-sort-zone-fx--${effet.element}`} aria-hidden="true"
    data-sort-zone-fx={effet.forme} data-sort-zone-camp={effet.camp} data-sort-zone-element={effet.element}
    style={{ left: effet.x, top: effet.y, width: effet.width, height: effet.height }}>
    <i className="rpg-sort-zone-fx__sceau" />
    <i className="rpg-sort-zone-fx__vague" />
    <CouchesElement element={effet.element} />
    <i className="rpg-sort-zone-fx__impact" />
    {Array.from({ length: 12 }, (_, i) => <i key={i} className="rpg-sort-zone-fx__particule"
      style={{ '--x': `${8 + (i * 37 % 84)}%`, '--y': `${12 + (i * 23 % 72)}%`, '--angle': `${i * 30}deg`, '--delai': `${i * 13}ms`,
        '--derive': `${((i * 17) % 21) - 10}px` }} />)}
  </span>;
}
