import { useEffect, useState } from 'react';
import { assetsJeu } from '../updates/assets-jeu.js';
import { libelleTaille } from '../updates/maj-desktop.js';
import './rpg-mise-a-jour.css';
import './rpg-assets-jeu.css';

/**
 * Les images et les sons du jeu, gardés sur le PC ou le téléphone.
 *
 * Hors des versions installées, rien ne s'affiche. La pastille suit le
 * téléchargement au menu ; pendant une partie elle s'efface (feuille de style),
 * le téléchargement continue. Le panneau ne s'ouvre que pour demander l'accord
 * du joueur quand le téléphone n'est pas en Wi-Fi.
 */
function useAssetsJeu(magasin) {
  const [etat, setEtat] = useState(magasin.getEtat);
  useEffect(() => magasin.abonner(setEtat), [magasin]);
  const pourcent = etat.octetsTotal ? Math.floor((etat.octetsFaits / etat.octetsTotal) * 100) : 0;
  return { ...etat, pourcent, reste: etat.octetsTotal - etat.octetsFaits };
}

function Progression({ pourcent }) {
  return (
    <div
      className="rpg-maj__progression"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pourcent}
      aria-label="Téléchargement des fichiers du jeu"
    >
      <span style={{ width: `${pourcent}%` }} />
    </div>
  );
}

export default function RpgAssetsJeu({ magasin = assetsJeu() }) {
  const { phase, pourcent, reste } = useAssetsJeu(magasin);

  useEffect(() => {
    if (!magasin.disponible) return undefined;
    const verifier = () => { void magasin.verifier(); };
    verifier();
    window.addEventListener('online', verifier);
    return () => window.removeEventListener('online', verifier);
  }, [magasin]);

  if (!magasin.disponible) return null;

  if (phase === 'telechargement') {
    return (
      <div className="rpg-maj__pastille rpg-assets-jeu__pastille" role="status">
        <span className="rpg-maj__glyphe" aria-hidden="true">⧗</span>
        <span>Fichiers du jeu : {pourcent} %</span>
        <span className="rpg-maj__pastille-barre" aria-hidden="true"><span style={{ width: `${pourcent}%` }} /></span>
      </div>
    );
  }

  if (phase !== 'attente') return null;
  return (
    <div className="rpg-maj rpg-assets-jeu__demande" role="dialog" aria-modal="true" aria-labelledby="rpg-assets-jeu-titre">
      <div className="rpg-maj__panneau">
        <h2 className="rpg-maj__titre" id="rpg-assets-jeu-titre">Télécharger les fichiers du jeu ?</h2>
        <p className="rpg-maj__texte">
          Les images et les sons (<strong>{libelleTaille(reste)}</strong>) resteront sur votre téléphone :
          le jeu charge plus vite et consomme moins de données ensuite. Le Wi-Fi est conseillé.
        </p>
        <div className="rpg-maj__actions">
          <button type="button" className="rpg-maj__bouton rpg-maj__bouton--ok" onClick={() => magasin.telecharger()} autoFocus>
            Télécharger
          </button>
          <button type="button" className="rpg-maj__bouton" onClick={() => magasin.suspendre()}>Pas maintenant</button>
        </div>
        <p className="rpg-maj__pied">Vous pourrez le faire plus tard dans les Paramètres.</p>
      </div>
    </div>
  );
}

const STATUTS = {
  repos: 'En attente', verification: 'Vérification…', attente: 'À télécharger',
  pause: 'En pause', complet: 'À jour', erreur: 'Interrompu',
};

/** La carte des Paramètres : avancement, pause, reprise, suppression. */
export function RpgAssetsJeuCarte({ magasin = assetsJeu() }) {
  const { phase, erreur, pourcent, reste, octetsFaits, octetsTotal } = useAssetsJeu(magasin);
  const [confirmation, setConfirmation] = useState(false);
  if (!magasin.disponible) return null;

  const enCours = phase === 'telechargement';
  return (
    <section className="rpg-settings__card rpg-maj-carte" aria-label="Fichiers du jeu">
      <div className="rpg-settings__card-head">
        <div>
          <span className="rpg-settings__eyebrow">SUR CET APPAREIL</span>
          <h3>Fichiers du jeu</h3>
        </div>
        <span className={`rpg-settings__status${phase === 'complet' ? ' is-on' : ''}`}>
          {enCours ? `${pourcent} %` : STATUTS[phase]}
        </span>
      </div>
      <p className="rpg-settings__desc">
        {phase === 'complet' && `Les images et les sons (${libelleTaille(octetsTotal)}) sont sur cet appareil. Seuls les fichiers modifiés seront repris.`}
        {enCours && `${libelleTaille(octetsFaits)} sur ${libelleTaille(octetsTotal)}. Vous pouvez jouer pendant le téléchargement.`}
        {(phase === 'pause' || phase === 'attente') && `Il reste ${libelleTaille(reste)} à télécharger. En attendant, le jeu les charge en ligne.`}
        {phase === 'erreur' && (erreur === 'espace'
          ? `Il manque de la place sur cet appareil : libérez ${libelleTaille(reste)}, puis réessayez.`
          : 'Le téléchargement a été interrompu. Vérifiez votre connexion et réessayez : il reprendra où il en était.')}
        {(phase === 'repos' || phase === 'verification') && 'Recherche des fichiers à télécharger…'}
      </p>
      {enCours && <Progression pourcent={pourcent} />}
      <div className="rpg-maj-carte__actions">
        {['pause', 'attente', 'erreur'].includes(phase) && (
          <button type="button" className="rpg-maj__bouton rpg-maj__bouton--ok" onClick={() => magasin.telecharger()}>
            {phase === 'erreur' ? 'Réessayer' : 'Télécharger'}
          </button>
        )}
        {enCours && <button type="button" className="rpg-maj__bouton" onClick={() => magasin.suspendre()}>Mettre en pause</button>}
        {octetsFaits > 0 && !enCours && phase !== 'verification' && (confirmation ? (
          <>
            <button type="button" className="rpg-maj__bouton" onClick={() => { setConfirmation(false); void magasin.supprimer(); }}>
              Supprimer {libelleTaille(octetsFaits)}
            </button>
            <button type="button" className="rpg-maj__bouton" onClick={() => setConfirmation(false)}>Garder</button>
          </>
        ) : <button type="button" className="rpg-maj__bouton" onClick={() => setConfirmation(true)}>Supprimer</button>)}
      </div>
    </section>
  );
}
