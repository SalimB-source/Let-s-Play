import { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../auth/AuthContext';
import { LoginForm } from './RpgDesktopLogin';
import RpgAccueilInvite from './RpgAccueilInvite.jsx';
import RpgAssetsJeu from './RpgAssetsJeu.jsx';
import { InviteSablierContext, inviteDejaVenu, noterInvite, oublierInvite } from './inviteSablier.js';
import { ecouterPlantages, mesurer } from './sablierMesure.js';

/** La coque PC et l'APK sont déjà le jeu installé : rien à leur proposer. */
const dejaInstalle = () => typeof window !== 'undefined' && Boolean(window.letsPlayDesktop || window.LetsPlayAndroid);

/**
 * La porte du Sablier. Elle ne monte aucun écran du jeu avant que la session
 * soit restaurée : la progression se range sous le bon propriétaire.
 *
 * Avec `invite` (route solo), un visiteur sans compte peut jouer tout de suite ;
 * sa progression reste sur l'appareil et rejoint son compte à la première
 * connexion (`progressionScope.js`). Sans `invite` (duel en ligne), le compte
 * reste obligatoire.
 */
export default function RpgConnexionRequise({ children, invite = false }) {
  return (
    <>
      {/* Versions PC et Android : les fichiers du jeu se téléchargent dès
          l'ouverture, sans attendre l'accueil ni la connexion. */}
      <RpgAssetsJeu />
      <PorteDuSablier invite={invite}>{children}</PorteDuSablier>
    </>
  );
}

function PorteDuSablier({ children, invite }) {
  const auth = useContext(AuthContext);
  const attente = !auth || auth.loading;
  const connecte = Boolean(auth?.session?.user);
  // `ecran` : accueil, jeu ou connexion. `depuisJeu` : le formulaire a été
  // ouvert pendant une partie, son retour ramène au jeu.
  const [etat, setEtat] = useState({ ecran: 'accueil', mode: 'signin', depuisJeu: false, premierDuel: false, entreeDirecte: true });

  useEffect(() => ecouterPlantages(), []);
  useEffect(() => {
    if (attente) return;
    if (!connecte) { if (invite) mesurer('accueil_vu'); return; }
    // Un visiteur vient de rejoindre un compte, par e-mail ou par Google.
    if (inviteDejaVenu()) { mesurer('compte_rejoint'); oublierInvite(); }
    mesurer('retour');
  }, [attente, connecte, invite]);

  const contexte = useMemo(() => ({
    premierDuel: etat.premierDuel,
    entreeDirecte: etat.entreeDirecte,
    ouvrirConnexion: (mode = 'signup') => {
      if (mode === 'signup') mesurer('inscription_debut');
      setEtat((courant) => ({ ...courant, ecran: 'connexion', mode, depuisJeu: true, premierDuel: false }));
    },
  }), [etat.premierDuel, etat.entreeDirecte]);

  if (attente) {
    return <div className="rpg-desktop-login__chargement" role="status">Chargement du compte…</div>;
  }
  if (connecte) return children;
  if (!invite) return <LoginForm connexionObligatoire />;

  const jouer = (entreeDirecte) => {
    noterInvite();
    mesurer('jeu_invite');
    mesurer('retour');
    setEtat((courant) => ({ ...courant, ecran: 'jeu', premierDuel: true, entreeDirecte }));
  };
  if (etat.ecran === 'jeu') {
    return <InviteSablierContext.Provider value={contexte}>{children}</InviteSablierContext.Provider>;
  }
  if (etat.ecran === 'connexion') {
    return (
      <LoginForm
        connexionObligatoire
        modeInitial={etat.mode}
        libelleRetour={etat.depuisJeu ? 'Revenir au jeu' : 'Retour'}
        onRetour={() => setEtat((courant) => ({ ...courant, ecran: courant.depuisJeu ? 'jeu' : 'accueil', entreeDirecte: true }))}
      />
    );
  }
  return (
    <RpgAccueilInvite
      dejaVenu={inviteDejaVenu()}
      telechargement={!dejaInstalle()}
      onJouer={() => jouer(true)}
      onChoisirVersion={() => jouer(false)}
      onConnexion={(mode) => {
        if (mode === 'signup') mesurer('inscription_debut');
        setEtat((courant) => ({ ...courant, ecran: 'connexion', mode, depuisJeu: false }));
      }}
    />
  );
}
