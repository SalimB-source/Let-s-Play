import { ELEMENT_GLYPHES } from './rpgEmblemes.jsx';

/** Vector stat symbols remain legible even on WebViews without emoji fonts. */
/**
 * L'icône d'une statistique. L'attaque prend l'**arc et sa flèche** dès que la
 * créature frappe de loin : Attaque ciblée, et « À distance » depuis que le
 * champ a deux lignes. C'est l'icône de l'ATQ qui dit la portée — la ligne de
 * la carte n'a pas d'icône d'effet : elle n'est pas un effet, c'est une place
 * sur le champ, et les deux mots-clés se lisent écrits sur la face.
 */
export default function CardStatIcon({ type, attaqueCiblee = false, distance = false, magique = false, iconeType = null }) {
  const arc = type === 'attack' && (attaqueCiblee || distance);
  const etoile = arc && magique;
  // Ni arme de tir ni nature qui convoque : c'est le TYPE de la créature — sa
  // couleur — qui frappe de loin (chant, glas, feuillet, bâton, queue, ailes).
  // L'emblème d'élément partagé (sablier, crâne, flamme, flocon, goutte)
  // remplace alors l'arc que la peinture dément. Voir rpgCartesIconeType.js.
  const nature = arc && !etoile && iconeType;
  const portee = attaqueCiblee ? 'ciblee' : 'distance';
  return <svg className="rpg-stat-icon" data-stat-icon={nature ? `type-${nature}` : arc ? (etoile ? 'etoile' : 'arc') : type}
    data-stat-arc={arc ? portee : undefined}
    viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {etoile
      ? <path data-stat-etoile="" d="M12 2.2 13.7 8.5 17.5 3.5 15.7 9.8 21.6 8.2 16.8 12 21.6 15.8 15.7 14.2 17.5 20.5 13.7 15.5 12 21.8 10.3 15.5 6.5 20.5 8.3 14.2 2.4 15.8 7.2 12 2.4 8.2 8.3 9.8 6.5 3.5 10.3 8.5Z" />
      : nature
      ? <g data-stat-nature="">{ELEMENT_GLYPHES[nature]}</g>
      : arc
      ? <>
          <path d="M2 1.5C18 .7 22.4 8.8 16.3 22.5l-2.2-.8C19.4 9.2 16.4 4 2 3.5Z" fill="currentColor" stroke="none" />
          <path data-arc-corde="" d="M2.7 2.6 15.1 21.7" strokeWidth="1.2" />
          <path data-arc-fleche="" d="M2.6 16.25 20 4.95" strokeWidth="1.6" />
          <path d="M17.4 4 22 3.65 19.5 7.2 19.5 5.3Z M.8 17.4l2.7-2.2 1.6.1-.4 1.6-2.7 1.9.2-1Z" fill="currentColor" stroke="none" />
        </>
      : type === 'attack'
        ? <><path d="M15 3h6v6L11 19l-6-6L15 3Z" /><path d="m3 11 10 10M8 16l-5 5" /></>
        : <path d="M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7l-9-4Z" />}
  </svg>;
}
