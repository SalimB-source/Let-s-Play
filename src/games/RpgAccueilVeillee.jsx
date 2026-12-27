/**
 * L'accueil du Sablier — src/games/RpgAccueilVeillee.jsx
 * -----------------------------------------------------
 * Une veillée d'armes plein écran : le héros du joueur face au prochain
 * adversaire de la Conquête, un seul gros bouton pour l'affronter, et les
 * récompenses posées sur une étagère. Le même composant sert le PC et le
 * téléphone ; `rpg-accueil-veillee.css` place les pièces.
 *
 * Présentation uniquement : verrous, quêtes et crédits viennent du parent.
 */
import { useMemo, useState } from 'react';

import RpgCreditIcon from './RpgCreditIcon.jsx';
import { creditsLisible } from './rpgCredits.js';
import { vignetteAvatar } from './rpgAvatars.js';
import {
  adversaireEnScene, boosterDuJour, cartesEnEventail, decorDuCombat, herosEnScene, prochainCombat,
} from './rpgVeillee.js';
import { CarteTourSemaine, RaccourciTourSemaine } from './RpgTourSemaine.jsx';
import './rpg-accueil-veillee.css';

const BASE_URL = import.meta.env.BASE_URL;
const GRAINS = Array.from({ length: 22 }, (_, i) => i);

export default function RpgAccueilVeillee({
  nomCompte, avatarId = null, barreXp, credits = 0, progression, derniereTour = null,
  indicationConquete, enLigne = false, texteEnLigne, cartesDuDeck = [], nomDuDeck = null,
  boostersOfferts = 0, cardArt, onReprendre = null, onCombattre, onNavigate, onVoix, onPlaySfx, children,
  tourSemaine = null, etagesSemaine = [], onOuvrirTourSemaine, onCreerCompte = null,
}) {
  const combat = useMemo(() => prochainCombat(progression, derniereTour), [progression, derniereTour]);
  const { tour, etage, rang, total, vaincus, revanche } = combat;
  const heros = herosEnScene(avatarId, etage, BASE_URL);
  const adversaire = adversaireEnScene(etage, BASE_URL, cardArt);
  // Un adversaire sans figure détourée laisse sa place à la Tour de la semaine.
  const semaineEnCarte = Boolean(tourSemaine) && adversaire.type === 'carte';
  const eventail = useMemo(() => cartesEnEventail(cartesDuDeck), [cartesDuDeck]);
  const [booster] = useState(() => boosterDuJour());
  const pseudo = nomCompte && nomCompte !== 'Vous' ? nomCompte : 'Votre profil';
  const niveau = barreXp?.niveau ?? 1;
  const debutant = (progression?.etagesVaincus?.length ?? 0) === 0;

  // Toucher un personnage le fait parler ; une figure muette répond d'un effleurement.
  const parler = (carte) => { if (!carte || !onVoix?.(carte)) onPlaySfx?.('hover'); };

  return (
    <main className="rpg-accueil" aria-label="Accueil du Sablier" data-accueil-etage={etage.id}>
      <div className="rpg-accueil__scene" aria-hidden="true">
        <img className="rpg-accueil__decor" src={decorDuCombat(tour, BASE_URL)} alt="" />
        <span className="rpg-accueil__rayons" />
        <span className="rpg-accueil__voile" />
      </div>

      <button
        type="button"
        className="rpg-accueil__perso rpg-accueil__perso--heros"
        aria-label={`Écouter ${heros.nom}`}
        onClick={() => parler(heros.carte)}
      >
        <img src={heros.src} alt="" className={heros.miroir ? 'is-miroir' : undefined} />
      </button>
      {semaineEnCarte ? (
        <CarteTourSemaine tour={tourSemaine} etagesSemaine={etagesSemaine} onOuvrir={onOuvrirTourSemaine} />
      ) : (
        <button
          type="button"
          className={`rpg-accueil__perso rpg-accueil__perso--adversaire is-${adversaire.type}`}
          aria-label={`Écouter ${etage.nom}`}
          onClick={() => parler(adversaire.carte)}
        >
          <img src={adversaire.src} alt="" className={adversaire.miroir ? 'is-miroir' : undefined} />
        </button>
      )}

      <div className="rpg-accueil__sable" aria-hidden="true">
        {GRAINS.map((i) => (
          <i key={i} style={{ '--x': `${(i * 37 + 11) % 100}%`, '--d': `${7 + (i * 5) % 8}s`, '--r': `${-((i * 13) % 15)}s`, '--g': `${2 + (i % 4)}px` }} />
        ))}
      </div>

      <div className="rpg-accueil__bandeau">
        <button type="button" className="rpg-accueil__profil" onClick={() => onNavigate('profil')} aria-label={`Voir mon profil — niveau ${niveau}`}>
          <span className="rpg-accueil__medaillon">
            <img src={vignetteAvatar(heros.id, BASE_URL)} alt="" />
            <b data-accueil-niveau={niveau}>{niveau}</b>
          </span>
          <span className="rpg-accueil__identite">
            <span className="rpg-accueil__pseudo">{pseudo}</span>
            <span className="rpg-accueil__xp"><i style={{ width: `${barreXp?.percent ?? 0}%` }} /></span>
          </span>
        </button>
        {onCreerCompte && (
          <button type="button" className="rpg-accueil__compte" data-accueil-compte onClick={onCreerCompte}>Créer un compte</button>
        )}
        <button type="button" className="rpg-accueil__bourse" onClick={() => onNavigate('souk')} aria-label={`Ouvrir le Souk — ${creditsLisible(credits)} crédits`}>
          <RpgCreditIcon />
          <span data-accueil-credits={credits}>{creditsLisible(credits)}</span>
          <span className="rpg-accueil__plus" aria-hidden="true">+</span>
        </button>
      </div>

      <section className="rpg-accueil__affiche" aria-labelledby="rpg-accueil-adversaire">
        <button type="button" className="rpg-accueil__tour" onClick={() => onNavigate('tours')} aria-label={`${tour.nom}, étage ${rang} sur ${total} — ouvrir la carte de Conquête`}>
          {tour.nom} · {revanche ? 'revanche' : `étage ${rang} sur ${total}`} <span aria-hidden="true">›</span>
        </button>
        <h2 id="rpg-accueil-adversaire">{etage.nom}</h2>
        <span className="rpg-accueil__etages" aria-hidden="true">
          {tour.etages.map(({ id }, i) => <i key={id} className={i < vaincus ? 'is-vaincu' : i === rang - 1 ? 'is-prochain' : undefined} />)}
        </span>
        {onReprendre ? (
          <button type="button" className="rpg-accueil__combattre" data-accueil-reprendre onClick={onReprendre}>
            Reprendre
          </button>
        ) : (
          <button type="button" className="rpg-accueil__combattre" data-accueil-combattre={etage.id} onClick={() => onCombattre(etage.id)}>
            {revanche ? 'Revanche' : 'Combattre'}
          </button>
        )}
        <div className="rpg-accueil__modes" role="group" aria-label="Modes de jeu">
          <button type="button" className="rpg-accueil__mode rpg-menu-button--conquete" aria-label="Jouer en Conquête" onClick={() => onNavigate('tours', 'select')}>
            <strong>Conquête</strong><small>{indicationConquete}</small>
          </button>
          <a
            className={`rpg-accueil__mode rpg-menu-button--en-ligne${enLigne ? '' : ' is-locked'}`}
            href={`${BASE_URL}jeu/sablier-de-bab-el/defi`}
            aria-label={texteEnLigne.playDuel}
            onClick={() => onPlaySfx?.('select')}
          >
            <strong>{texteEnLigne.onlineDuel}</strong><small>{enLigne ? 'PvP · contre un joueur' : 'PvP · bientôt disponible'}</small>
          </a>
          {tourSemaine && !semaineEnCarte && <RaccourciTourSemaine tour={tourSemaine} etagesSemaine={etagesSemaine} onOuvrir={onOuvrirTourSemaine} className="rpg-accueil__mode rpg-accueil__mode--semaine" />}
          {debutant && (
            <button type="button" className="rpg-accueil__mode rpg-accueil__mode--apprendre" onClick={() => onNavigate('tutoriels', 'select')}>
              <strong>Premier duel ?</strong><small>Apprendre en jouant</small>
            </button>
          )}
        </div>
      </section>

      <div className="rpg-accueil__etagere">
        <button type="button" className="rpg-accueil__tuile rpg-accueil__tuile--deck" onClick={() => onNavigate('decks')}>
          <span className="rpg-accueil__eventail" aria-hidden="true">
            {eventail.map((id, i) => <img key={id} src={cardArt(id)} alt="" style={{ '--i': i }} />)}
          </span>
          <strong>Mon deck</strong>{nomDuDeck && <small>{nomDuDeck}</small>}
        </button>
        {children}
        <button type="button" className={`rpg-accueil__tuile rpg-accueil__tuile--booster${boostersOfferts > 0 ? ' is-offert' : ''}`} onClick={() => onNavigate('souk')}>
          <img className="rpg-accueil__booster" src={`${BASE_URL}sablier-promo/${booster.paquet}`} alt="" />
          <strong>{boostersOfferts > 0 ? `${boostersOfferts} boosters offerts` : 'Boosters'}</strong>
          <small>{boostersOfferts > 0 ? 'À récupérer au Souk' : 'Ouvrir au Souk'}</small>
        </button>
      </div>
    </main>
  );
}
