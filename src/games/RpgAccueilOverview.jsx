import RpgModeIcon from './RpgModeIcon.jsx';
import RpgCreditIcon from './RpgCreditIcon.jsx';
import { creditsLisible } from './rpgCredits.js';

/** Présentation uniquement : toutes les actions utilisent la navigation existante. */
export function RpgAccueilOverview({ nomCompte, niveau = 1, credits = 0, onNavigate }) {
  return (
    <section className="rpg-dashboard-intro" aria-labelledby="rpg-dashboard-title">
      <div>
        <p className="rpg-dashboard-kicker">VOTRE PROCHAINE AVENTURE</p>
        <h2 id="rpg-dashboard-title">Bienvenue{nomCompte && nomCompte !== 'Vous' ? `, ${nomCompte}` : ' à Bab El'}<span>.</span></h2>
        <p>Un deck. Cinq éléments. À vous de jouer.</p>
      </div>
      <div className="rpg-dashboard-wallet" aria-label="Votre progression et vos crédits">
        <button type="button" onClick={() => onNavigate('profil')} aria-label={`Voir mon profil — niveau ${niveau}`}>
          <span className="rpg-dashboard-level" aria-hidden="true">{niveau}</span>
          <span><small>Votre profil</small><strong>Niveau {niveau}</strong></span>
        </button>
        <button type="button" onClick={() => onNavigate('souk')} aria-label={`Ouvrir le Souk — ${creditsLisible(credits)} crédits`}>
          <RpgCreditIcon /><span><small>Crédits</small><strong>{creditsLisible(credits)}</strong></span>
        </button>
      </div>
    </section>
  );
}

export function RpgAccueilRaccourcis({ onNavigate }) {
  return (
    <section className="rpg-dashboard-shortcuts" aria-label="Préparer sa prochaine partie">
      <button type="button" onClick={() => onNavigate('decks')}>
        <RpgModeIcon nom="deck" /><span><strong>Préparez votre deck</strong><small>Vos listes et votre atelier</small></span><span aria-hidden="true">↗</span>
      </button>
      <button type="button" onClick={() => onNavigate('tutoriels')}>
        <RpgModeIcon nom="tutoriel" /><span><strong>Un premier duel ?</strong><small>Découvrez les règles en jouant</small></span><span aria-hidden="true">↗</span>
      </button>
    </section>
  );
}
