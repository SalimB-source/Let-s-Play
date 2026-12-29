import { AtlasIcon } from './RpgConqueteCarte.jsx';
import './rpg-accueil-invite.css';

/** Sur la fiche de fin de duel d'un visiteur : l'invitation à s'inscrire sur Let's Play.
 * Sans `onCreer`, le bouton est déjà le premier des actions de la fiche. */
export default function RpgInviteCompte({ victoire = false, onCreer = null }) {
  return (
    <aside className="rpg-invite-compte" data-invite-compte>
      <p>
        <strong>{victoire ? "Continuez l’aventure sur Let's Play" : "Gardez votre progression sur Let's Play"}</strong>
        <span>Avec un compte gratuit, vos cartes, vos crédits et vos étages vous suivent sur tous vos appareils.</span>
      </p>
      {onCreer && <button type="button" className="rpg-btn rpg-inscription" data-fin-action="inscription" onClick={onCreer}><span>S’inscrire sur Let's Play</span><AtlasIcon type="fleche" /></button>}
    </aside>
  );
}
