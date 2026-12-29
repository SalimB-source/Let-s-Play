import { useEffect, useRef, useId } from 'react';
import { RPG_CHARGEMENT_ETAGE_MS, illustrationEcranChargementEtage, conseilChargementEtage } from './rpgChargementEtage.js';
import './rpg-chargement-etage.css';

/** Le menu reste monté derrière le dialogue : annuler retrouve l'étage choisi.
 * Un seul minuteur par demande, indépendant des rerenders et du réseau.
 */
export default function RpgChargementEtage({ demande, onPret, onAnnuler }) {
  const dialogueRef = useRef(null);
  const callbacks = useRef({ onPret, onAnnuler });
  callbacks.current = { onPret, onAnnuler };
  const titreId = useId(), conseilId = useId();
  useEffect(() => {
    if (!demande) return undefined;
    const dialogue = dialogueRef.current;
    const focusAvant = document.activeElement;
    const overflowAvant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (dialogue.showModal) dialogue.showModal();
    else dialogue.setAttribute('open', ''); // Environnements sans API dialog (tests).
    dialogue.querySelector('button')?.focus();
    const timer = window.setTimeout(() => callbacks.current.onPret?.(demande), RPG_CHARGEMENT_ETAGE_MS);
    return () => {
      window.clearTimeout(timer);
      dialogue.close?.();
      document.body.style.overflow = overflowAvant;
      if (focusAvant?.isConnected) focusAvant.focus?.({ preventScroll: true });
    };
  }, [demande]);
  if (!demande) return null;
  const { tour, etage, index } = demande;
  return <dialog ref={dialogueRef} className="rpg-chargement-etage" aria-modal="true" aria-labelledby={titreId} aria-describedby={conseilId}
    data-chargement-etage={etage.id} onCancel={event => { event.preventDefault(); callbacks.current.onAnnuler?.(); }}>
    <section className="rpg-chargement-etage__carte" style={{ '--chargement-duree': `${RPG_CHARGEMENT_ETAGE_MS}ms` }}>
      <figure className="rpg-chargement-etage__illustration">
        <img src={illustrationEcranChargementEtage(etage)} alt="" width="1600" height="900" loading="eager" fetchPriority="high" draggable="false"
          onError={event => { const image = event.currentTarget; if (image.dataset.repli) { image.hidden = true; return; } image.dataset.repli = 'oui'; image.src = `${import.meta.env.BASE_URL}sablier-de-bab-el-combat.jpg`; }} />
        <figcaption>{tour.nom} · Étage {index + 1} / {tour.etages.length}</figcaption>
      </figure>
      <div className="rpg-chargement-etage__texte">
        <span className="rpg-chargement-etage__surtitre">PRÉPARATION DU DUEL · 3 SECONDES</span>
        <h2 id={titreId}>{etage.nom}</h2>
        <p id={conseilId} className="rpg-chargement-etage__conseil"><strong>{tour.regle ? `Règle de la semaine : ${tour.regle.nom}` : 'Conseil de jeu'}</strong>{tour.regle?.texte ?? conseilChargementEtage(etage.id)}</p>
        <div className="rpg-chargement-etage__jauge" aria-hidden="true"><span /></div>
        <footer><span role="status">Le duel va commencer…</span><button type="button" onClick={() => callbacks.current.onAnnuler?.()}>Annuler</button></footer>
      </div>
    </section>
  </dialog>;
}
