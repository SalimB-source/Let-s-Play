import RpgCardStatIcon from './RpgCardStatIcon.jsx';

/** Les PV à montrer : ceux de l'entité dès qu'on peut l'entamer, sinon ceux que
 * la carte imprime. Un Site encore protégé montre donc les PV de son éveil. */
function pvAffiches(carte, entite) {
  const expose = Boolean(entite && (entite.siteEveille || entite.faillePvInitialises));
  const pv = expose ? entite.pv : carte?.site?.pv ?? entite?.pv ?? carte?.def;
  return { expose, pv, blesse: expose && entite.pv < (entite.pvMax ?? entite.pv) };
}

/** PV d'un Site, dans le bouclier bleu des créatures.
 * `pose` : sur la table, `main` : en main, sinon sur la carte agrandie. */
export default function RpgPvSite({ carte, entite = null, pose = false, main = false }) {
  // Une Structure est hors d'atteinte : elle n'a pas de PV à montrer.
  if (carte?.structure) return null;
  const { expose, pv, blesse } = pvAffiches(carte, entite);
  const valeur = <><RpgCardStatIcon type="defense" /><span className="rpg-stat-value">{pv}</span></>;
  if (main) return (
    <span className="rpg-hand__stats rpg-hand__stats--site" aria-label={`${pv} PV`}>
      <span className="rpg-hand__stat rpg-hand__stat--def">{valeur}</span>
    </span>
  );
  return (
    <span
      className={`rpg-card__foot${pose ? ' rpg-card__foot--site' : ''}`}
      title={!pose ? undefined : expose ? `${pv} PV` : `${pv} PV à son éveil`}
      aria-hidden="true"
    >
      <span className={`rpg-card__pt${blesse ? ' is-wounded' : ''}`}>{valeur}</span>
    </span>
  );
}
