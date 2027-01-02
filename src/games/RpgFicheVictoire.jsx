import { useRef } from 'react';
import { gardienDeLEnquete } from './rpgEnqueteTours.js';
import RpgBoosterEclats from './RpgBoosterEclats.jsx';
import { BarreEtages } from './RpgConqueteCarte.jsx';
import { RPG_STORY_DECORS, poseHistoire } from './rpgStoryCast.js';
import './rpg-fiche-victoire.css';

const BASE_URL = import.meta.env?.BASE_URL ?? '/';

/** Le temps de la récolte après l'arrivée de la fiche : ce qui s'ouvre
 * par-dessus (la montée de niveau) attend qu'elle soit finie. */
export const DUREE_RECOLTE = 3600;

/** La tour gravie : éteinte, elle s'allume étage par étage depuis sa base. */
function TourAllumee({ tourId, vaincus, total, gagne }) {
  const src = `${BASE_URL}sablier-conquete/tours/${tourId}.webp`;
  const reste = (n) => `${Math.round((1 - n / total) * 100)}%`;
  return (
    <span className={`rpg-victoire__tour${gagne ? ' is-gagne' : ''}`} aria-hidden="true" data-tour-allumee={vaincus}
      style={{ '--avant': reste(gagne ? vaincus - 1 : vaincus), '--apres': reste(vaincus) }}>
      <img src={src} alt="" draggable="false" onError={(event) => { event.currentTarget.parentElement.hidden = true; }} />
      <img className="rpg-victoire__tour-feu" src={src} alt="" draggable="false" />
    </span>
  );
}

/** La fiche de victoire : le gardien vaincu en grand, ce qu'il avoue, ce que
 * la victoire rapporte, puis la suite. Seul le milieu défile : l'illustration
 * et les boutons restent visibles à toutes les tailles.
 * En `defaite`, le gardien garde sa pose de combat et ne livre ni aveu ni
 * indice : ils se gagnent.
 * En `recolte`, la fiche se joue : le gardien tombe, les crédits jaillissent et
 * se comptent, l'étage s'allume sur la tour. Les boutons répondent tout de
 * suite. Le rythme est tenu par les animations CSS ; sons et éclats les suivent. */
export default function RpgFicheVictoire({ titre, texte, image, secours, surtitre = null, ascension = null, etage = null, defaite = false, recolte = false, tourId = null, etageGagne = false, onPlaySfx, children, actions }) {
  const eclatsRef = useRef(null);
  const gardien = etage ? gardienDeLEnquete(etage.id) : null;
  const surAnimation = ({ animationName, target }) => {
    const eclats = eclatsRef.current;
    if (animationName === 'rpg-victoire-choc') { onPlaySfx?.('destruction_hit'); eclats?.emettre('duel', target.parentElement, { centre: true }); }
    if (animationName === 'rpg-victoire-gain') { onPlaySfx?.('piece_or'); eclats?.emettre('butin', target); }
    if (animationName === 'rpg-victoire-etage') { onPlaySfx?.('coffre_coup'); eclats?.emettre('revelation', target.parentElement, { rarete: 'rare' }); }
  };
  return (
    <>
      {recolte && <RpgBoosterEclats ref={eclatsRef} />}
      <header className="rpg-victoire__scene" onAnimationStart={recolte ? surAnimation : undefined}>
        {gardien?.personnage ? (
          <>
            <img src={`${BASE_URL}${RPG_STORY_DECORS[gardien.decor].fichier}`} alt="" draggable="false" />
            {recolte && <img className="rpg-victoire__vaincu" src={poseHistoire(gardien.personnage, 'duel', BASE_URL)} alt="" draggable="false" />}
            <img className="rpg-victoire__gardien" src={poseHistoire(gardien.personnage, defaite ? 'duel' : 'apres', BASE_URL)} alt="" draggable="false" />
          </>
        ) : (
          <img className="rpg-victoire__adversaire" src={image} alt="" draggable="false"
            onError={(event) => { if (secours && event.currentTarget.getAttribute('src') !== secours) event.currentTarget.src = secours; }} />
        )}
        {recolte && <i className="rpg-victoire__choc" aria-hidden="true" />}
        <div className="rpg-victoire__titre">
          {ascension?.total > 0 && tourId && !defaite && <TourAllumee tourId={tourId} vaincus={ascension.vaincus} total={ascension.total} gagne={etageGagne && ascension.vaincus > 0} />}
          {surtitre && <small>{surtitre}</small>}
          <h2 id="rpg-fin-duel-titre">{titre}</h2>
          {ascension && (
            <div className="rpg-victoire__ascension" role="img" aria-label={`${ascension.vaincus} étages déblayés sur ${ascension.total}`}>
              <BarreEtages vaincus={ascension.vaincus} total={ascension.total} />
            </div>
          )}
        </div>
      </header>
      <div className="rpg-victoire__corps" onAnimationStart={recolte ? surAnimation : undefined}>
        {gardien && !defaite ? (
          <section className="rpg-victoire__aveu" data-aveu-gardien={etage.id} aria-label={`${etage.nom} vous parle`}>
            <strong>{etage.nom}</strong>
            <blockquote>« {gardien.battu} »</blockquote>
            <p><b>Indice trouvé</b> {gardien.indice}</p>
          </section>
        ) : <p className="rpg-victoire__texte">{texte}</p>}
        {children}
      </div>
      <footer className="rpg-victoire__suite">{actions}</footer>
    </>
  );
}

/** D'où viennent les crédits, et combien quand il y a plusieurs sources. */
export function LigneCredits({ libelle, montant = null, butin = false }) {
  return (
    <span className={`rpg-overlay__gain${butin ? ' rpg-overlay__gain--butin' : ''}`}>
      <span>{libelle}</span>
      {montant !== null && <b>+{montant}</b>}
    </span>
  );
}

/** Ce qu'il restait de vie à l'adversaire quand le duel s'est perdu. */
export function VieAdverse({ pv, pvMax }) {
  const maximum = Math.max(pv, Number(pvMax) || 0);
  return (
    <div className="rpg-victoire__vie">
      <div><span>Vie adverse</span><b>{pv} / {maximum} PV</b></div>
      <span className="rpg-victoire__vie-piste" aria-hidden="true"><i style={{ width: `${(pv / maximum) * 100}%` }} /></span>
    </div>
  );
}
