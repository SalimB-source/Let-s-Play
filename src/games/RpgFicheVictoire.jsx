import { gardienDeLEnquete } from './rpgEnqueteTours.js';
import { BarreEtages } from './RpgConqueteCarte.jsx';
import { RPG_STORY_DECORS, poseHistoire } from './rpgStoryCast.js';
import './rpg-fiche-victoire.css';

const BASE_URL = import.meta.env?.BASE_URL ?? '/';

/** La fiche de victoire : le gardien vaincu en grand, ce qu'il avoue, ce que
 * la victoire rapporte, puis la suite. Seul le milieu défile : l'illustration
 * et les boutons restent visibles à toutes les tailles. */
export default function RpgFicheVictoire({ titre, texte, image, secours, surtitre = null, ascension = null, etage = null, children, actions }) {
  const gardien = etage ? gardienDeLEnquete(etage.id) : null;
  return (
    <>
      <header className="rpg-victoire__scene">
        {gardien?.personnage ? (
          <>
            <img src={`${BASE_URL}${RPG_STORY_DECORS[gardien.decor].fichier}`} alt="" draggable="false" />
            <img className="rpg-victoire__gardien" src={poseHistoire(gardien.personnage, 'apres', BASE_URL)} alt="" draggable="false" />
          </>
        ) : (
          <img className="rpg-victoire__adversaire" src={image} alt="" draggable="false"
            onError={(event) => { if (secours && event.currentTarget.getAttribute('src') !== secours) event.currentTarget.src = secours; }} />
        )}
        <div className="rpg-victoire__titre">
          {surtitre && <small>{surtitre}</small>}
          <h2 id="rpg-fin-duel-titre">{titre}</h2>
          {ascension && (
            <div className="rpg-victoire__ascension" role="img" aria-label={`${ascension.vaincus} étages déblayés sur ${ascension.total}`}>
              <BarreEtages vaincus={ascension.vaincus} total={ascension.total} />
            </div>
          )}
        </div>
      </header>
      <div className="rpg-victoire__corps">
        {gardien ? (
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
