import './rpg-accueil-invite.css';

/** Sur la fiche de fin de duel d'un visiteur : ce qu'un compte lui garderait. */
export default function RpgInviteCompte({ victoire = false, onCreer }) {
  return (
    <aside className="rpg-invite-compte" data-invite-compte>
      <p>
        <strong>{victoire ? 'Gardez cette victoire' : 'Gardez votre progression'}</strong>
        <span>Un compte gratuit conserve vos cartes, vos crédits et vos étages sur tous vos appareils.</span>
      </p>
      <button type="button" className="rpg-btn rpg-btn--ghost" onClick={onCreer}>Créer mon compte</button>
    </aside>
  );
}
