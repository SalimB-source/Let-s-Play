import RpgCardStatIcon from './RpgCardStatIcon.jsx';

/** PV d'une Structure ou d'un Site posé. Tant qu'un Site est protégé, ce sont
 * les PV qu'il aura à son éveil, en grisé : rien ne peut encore les entamer. */
export default function RpgPvSite({ carte, entite }) {
  const expose = Boolean(entite.siteEveille || entite.faillePvInitialises);
  const pv = expose ? entite.pv : carte?.site?.pv ?? entite.pv;
  const blesse = expose && entite.pv < (entite.pvMax ?? entite.pv);
  return (
    <footer className="rpg-card__foot rpg-card__foot--site" title={expose ? `${pv} PV` : `${pv} PV à son éveil`} aria-hidden="true">
      <span className={`rpg-card__pt${blesse ? ' is-wounded' : ''}${expose ? '' : ' is-protege'}`}>
        <RpgCardStatIcon type="defense" /><span className="rpg-stat-value">{pv}</span>
      </span>
    </footer>
  );
}
