import { useEffect, useId, useRef, useState } from 'react';
import { gardienDeLEnquete } from './rpgEnqueteTours.js';
import { RPG_STORY_DECORS, poseHistoire } from './rpgStoryCast.js';
import './rpg-enquete-tours.css';

const BASE_URL = import.meta.env?.BASE_URL ?? '/';

/** La figure détourée du gardien ou, à défaut, sa peinture. */
function imageGardien(gardien, situation = null) {
  return gardien.peinture ? `${BASE_URL}${gardien.peinture}` : poseHistoire(gardien.personnage, situation, BASE_URL);
}

/** Le face-à-face avant un duel de Conquête : une réplique par appui, et
 * toujours une sortie directe vers le duel. */
export default function RpgDialogueGardien({ demande, onCombattre, onAnnuler, onReplique = null }) {
  const dialogueRef = useRef(null);
  const suiteRef = useRef(null);
  const [rang, setRang] = useState(0);
  const titreId = useId();
  const gardien = demande ? gardienDeLEnquete(demande.etage.id) : null;

  useEffect(() => {
    if (!demande) return undefined;
    setRang(0);
    const dialogue = dialogueRef.current;
    const overflowAvant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (dialogue?.showModal) dialogue.showModal();
    else dialogue?.setAttribute('open', ''); // Environnements sans API dialog (tests).
    suiteRef.current?.focus();
    return () => {
      dialogue?.close?.();
      document.body.style.overflow = overflowAvant;
    };
  }, [demande]);

  if (!demande || !gardien) return null;
  const ligne = gardien.avant[Math.min(rang, gardien.avant.length - 1)];
  const derniere = rang >= gardien.avant.length - 1;
  const decor = gardien.peinture ?? RPG_STORY_DECORS[gardien.decor].fichier;
  const avancer = () => {
    if (derniere) { onCombattre(demande); return; }
    onReplique?.();
    setRang(rang + 1);
  };
  return (
    <dialog ref={dialogueRef} className={`rpg-gardien${gardien.peinture ? ' rpg-gardien--peinture' : ''}${ligne.ombre ? ' rpg-gardien--ombre' : ''}`} aria-modal="true" aria-labelledby={titreId}
      data-dialogue-gardien={demande.etage.id} onCancel={(event) => { event.preventDefault(); onAnnuler(); }}
      onClick={(event) => { if (!derniere && !event.target.closest('button')) avancer(); }}>
      <img className="rpg-gardien__decor" src={`${BASE_URL}${decor}`} alt="" draggable="false" />
      <img className={`rpg-gardien__figure${ligne.interlocuteur === demande.etage.nom ? ' is-parle' : ''}`}
        src={imageGardien(gardien, derniere ? 'duel' : null)} alt="" draggable="false" />
      <header className="rpg-gardien__tete">
        <h2 id={titreId}>{demande.tour.nom} · Étage {demande.index + 1}</h2>
        <button type="button" onClick={onAnnuler}>Retour</button>
      </header>
      <div className="rpg-gardien__bulle">
        <div aria-live="polite" aria-atomic="true">
          <strong>{ligne.interlocuteur}</strong>
          <p key={rang}>{ligne.texte}</p>
        </div>
        <footer>
          {!derniere && <button type="button" data-gardien-passer onClick={() => onCombattre(demande)}>Passer</button>}
          <button type="button" ref={suiteRef} className="rpg-gardien__suite" data-gardien-suite onClick={avancer}>{derniere ? 'Commencer le duel' : 'Suite'}</button>
        </footer>
      </div>
    </dialog>
  );
}

/** Sur l'écran de victoire : le gardien battu lâche son indice. */
export function RpgAveuGardien({ etage }) {
  const gardien = gardienDeLEnquete(etage.id);
  if (!gardien) return null;
  return (
    <section className="rpg-aveu" data-aveu-gardien={etage.id} aria-label={`${etage.nom} vous parle`}>
      <img className={gardien.peinture ? 'is-peinture' : undefined} src={imageGardien(gardien, 'apres')} alt="" draggable="false" />
      <div>
        <strong>{etage.nom}</strong>
        <p>« {gardien.battu} »</p>
        <small><b>Indice trouvé</b> {gardien.indice}</small>
      </div>
    </section>
  );
}
