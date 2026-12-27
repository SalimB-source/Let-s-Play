import './rpg-desktop-login.css';
import './rpg-accueil-invite.css';

/** Première page d'un visiteur sans compte : jouer d'abord, s'inscrire ensuite. */
export default function RpgAccueilInvite({ dejaVenu = false, telechargement = true, onJouer, onChoisirVersion, onConnexion }) {
  return (
    <div className="rpg-desktop-login">
      <main className="rpg-desktop-login__carte rpg-accueil-invite">
        <p className="rpg-desktop-login__surtitre">Duel de cartes tactique</p>
        <h1 className="rpg-desktop-login__titre">Le Sablier de Bab El</h1>
        <p className="rpg-desktop-login__accroche">
          {dejaVenu
            ? 'Votre partie vous attend sur cet appareil. Créez un compte pour la retrouver partout.'
            : 'Achetez vos cartes, posez vos créatures et faites tomber votre premier gardien. Aucun compte n’est nécessaire.'}
        </p>
        <div className="rpg-desktop-login__actions">
          <button type="button" className="rpg-desktop-login__btn rpg-desktop-login__btn--primary" data-invite-jouer onClick={onJouer}>
            {dejaVenu ? 'Continuer sans compte' : 'Jouer mon premier duel'}
          </button>
          {dejaVenu && (
            <button type="button" className="rpg-desktop-login__btn rpg-desktop-login__btn--secondary" onClick={() => onConnexion('signup')}>
              Créer un compte
            </button>
          )}
          <button type="button" className="rpg-desktop-login__btn rpg-desktop-login__btn--secondary" data-invite-connexion onClick={() => onConnexion('signin')}>
            J’ai déjà un compte
          </button>
        </div>
        {telechargement && (
          <button type="button" className="rpg-desktop-login__lien rpg-accueil-invite__version" onClick={onChoisirVersion}>
            Installer le jeu sur Windows ou Android
          </button>
        )}
      </main>
    </div>
  );
}
