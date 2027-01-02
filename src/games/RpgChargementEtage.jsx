import { useEffect, useRef, useId } from 'react';
import { RPG_CHARGEMENT_ETAGE_MS, conseilChargementEtage, decalageFaceAFace, illustrationEcranChargementEtage } from './rpgChargementEtage.js';
import { rpgAnimationsReduites } from './rpgAnimations.js';
import { decorDuCombat, herosEnScene } from './rpgVeillee.js';
import RpgBoosterEclats from './RpgBoosterEclats.jsx';
import './rpg-chargement-etage.css';

const BASE_URL = import.meta.env?.BASE_URL ?? '/';
/** Le doigt qui vient de lancer le duel ne doit pas passer la scène. */
const GARDE_PASSER_MS = 700;

/** L'entrée en duel : le panorama du gardien glisse vers la droite, le héros du
 * joueur surgit à gauche, les deux noms frappent, puis la vue plonge vers la
 * table (`RpgPlongee` prend le relais sur le duel).
 *
 * Le menu reste monté derrière le dialogue : annuler retrouve l'étage choisi.
 * Un seul minuteur par demande, indépendant des rerenders et du réseau ; les
 * sons et les étincelles suivent les animations CSS. Toucher la scène la passe.
 */
export default function RpgChargementEtage({ demande, avatarId = null, nomJoueur = null, onPlaySfx, onPret, onAnnuler }) {
  const dialogueRef = useRef(null);
  const eclatsRef = useRef(null);
  const chocRef = useRef(null);
  const passerRef = useRef(null);
  const callbacks = useRef({ onPret, onAnnuler, onPlaySfx });
  callbacks.current = { onPret, onAnnuler, onPlaySfx };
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
    const ouvertA = Date.now();
    const timer = window.setTimeout(() => callbacks.current.onPret?.(demande), RPG_CHARGEMENT_ETAGE_MS);
    passerRef.current = () => {
      if (Date.now() - ouvertA < GARDE_PASSER_MS) return;
      passerRef.current = null;
      window.clearTimeout(timer);
      callbacks.current.onPret?.(demande);
    };
    return () => {
      passerRef.current = null;
      window.clearTimeout(timer);
      dialogue.close?.();
      document.body.style.overflow = overflowAvant;
      if (focusAvant?.isConnected) focusAvant.focus?.({ preventScroll: true });
    };
  }, [demande]);
  if (!demande) return null;
  const { tour, etage, index } = demande;
  const heros = herosEnScene(avatarId, etage, BASE_URL);
  const reduit = rpgAnimationsReduites();
  const surAnimation = (event) => {
    if (event.animationName === 'rpg-face-choc') {
      callbacks.current.onPlaySfx?.('block_impact');
      eclatsRef.current?.emettre('duel', chocRef.current);
    }
    if (event.animationName === 'rpg-face-heros') callbacks.current.onPlaySfx?.('attackers_confirm');
  };
  return <dialog ref={dialogueRef} className={`rpg-chargement-etage${reduit ? ' is-reduit' : ''}`} aria-modal="true" aria-labelledby={titreId} aria-describedby={conseilId}
    data-chargement-etage={etage.id} onAnimationStart={surAnimation}
    onClick={event => { if (!event.target.closest('button')) passerRef.current?.(); }}
    onCancel={event => { event.preventDefault(); callbacks.current.onAnnuler?.(); }}>
    <section className="rpg-chargement-etage__carte" style={{ '--chargement-duree': `${RPG_CHARGEMENT_ETAGE_MS}ms`, '--face-decalage': `${decalageFaceAFace(etage.id) * 100}%` }}>
      <figure className="rpg-chargement-etage__illustration">
        <img src={illustrationEcranChargementEtage(etage)} alt="" width="1600" height="900" loading="eager" fetchPriority="high" draggable="false"
          onError={event => { const image = event.currentTarget; if (image.dataset.repli) { image.hidden = true; return; } image.dataset.repli = 'oui'; image.src = `${import.meta.env.BASE_URL}sablier-de-bab-el-combat.jpg`; }} />
        <figcaption>{tour.nom} · Étage {index + 1} / {tour.etages.length}</figcaption>
      </figure>
      <div className="rpg-face" aria-hidden="true">
        <div className="rpg-face__heros">
          <div className="rpg-face__pan">
            <img className="rpg-face__decor" src={decorDuCombat(tour, BASE_URL)} alt="" draggable="false" onError={event => { event.currentTarget.hidden = true; }} />
            <img className={`rpg-face__figure${heros.miroir ? ' is-miroir' : ''}`} src={heros.src} alt="" draggable="false" />
          </div>
        </div>
        <span ref={chocRef} className="rpg-face__faille" />
        <strong className="rpg-face__nom">{nomJoueur && nomJoueur !== 'Vous' ? nomJoueur : heros.nom}</strong>
      </div>
      <div className="rpg-chargement-etage__texte">
        <h2 id={titreId}>{etage.nom}</h2>
        <p id={conseilId} className="rpg-chargement-etage__conseil"><strong>{tour.regle ? `Règle de la semaine : ${tour.regle.nom}` : 'Conseil de jeu'}</strong>{tour.regle?.texte ?? conseilChargementEtage(etage.id)}</p>
        <div className="rpg-chargement-etage__jauge" aria-hidden="true"><span /></div>
        <footer><span role="status">Le duel va commencer…</span><button type="button" onClick={() => callbacks.current.onAnnuler?.()}>Annuler</button></footer>
      </div>
      {!reduit && <RpgBoosterEclats ref={eclatsRef} />}
    </section>
  </dialog>;
}

/** La fin du plongeon, par-dessus la table qui vient d'être dressée : la même
 * peinture continue de grossir et s'efface. Aucun geste n'est retenu. */
export function RpgPlongee({ plongee, onFin }) {
  if (!plongee) return null;
  return <div className="rpg-plongee" aria-hidden="true" onAnimationEnd={onFin}>
    <img src={illustrationEcranChargementEtage(plongee.etage)} alt="" draggable="false" />
  </div>;
}
