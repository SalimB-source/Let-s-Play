import { useState } from 'react';
import { bossParId } from './rpgBossTours.js';
import { creditsLisible, gainsDeTour } from './rpgCredits.js';
import { libellePacte } from './rpgDifficulteTours.js';
import { etageEstDebloque, etageEstVaincu, resumeTourHistoire } from './rpgStory.js';
import { AtlasIcon, BarreEtages, MonumentCarte } from './RpgConqueteCarte.jsx';
import RpgEnigmeTour from './RpgEnigmeTour.jsx';
import RpgEtageMiniature from './RpgEtageMiniature.jsx';
import './rpg-tour-etages.css';

/** Les étages d'une tour, dans la même disposition que la carte de Conquête :
 * les gardiens à gauche, du premier palier au sommet, et la fiche de l'étage
 * choisi à la même place que la fiche de la tour. */
export default function RpgTourEtages({ tour, progression, toursPayees, onRetour, onChoisir, onJouer, onChronique, onChoixTour }) {
  const resume = resumeTourHistoire(tour.id, progression);
  const terminee = resume.vaincus >= resume.total;
  const gains = gainsDeTour(tour.id, { etagesVaincus: progression?.etagesVaincus, toursPayees });
  // Le prochain défi d'abord ; une tour conquise s'ouvre sur son maître.
  const [choisiId, setChoisiId] = useState(resume.prochainId ?? tour.etages.at(-1).id);
  const index = Math.max(0, tour.etages.findIndex((etage) => etage.id === choisiId));
  const choisi = tour.etages[index];
  const vaincu = etageEstVaincu(progression, choisi.id);
  const ouvert = etageEstDebloque(progression, choisi.id);
  const pacte = libellePacte(choisi.atouts);
  const gain = gains?.etages[index];
  const boss = bossParId(choisi.boss);

  return (
    <div className="rpg-story__detail rpg-tour-etages" role="region" aria-label={`Étages de ${tour.nom}`}
      onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onRetour(); } }}>
      <header className="rpg-tour-etages__tete">
        <button type="button" className="rpg-story__back" aria-label="Retour aux tours" onClick={onRetour}><AtlasIcon type="retour" /></button>
        <span className="rpg-tour-etages__tour"><MonumentCarte tourId={tour.id} /></span>
        <div className="rpg-tour-etages__titre">
          <h2>{tour.nom}</h2>
          <small>{terminee ? 'Tour conquise' : `${resume.vaincus} / ${resume.total} étages déblayés`}</small>
        </div>
        <button type="button" className="rpg-tour-etages__chronique" onClick={onChronique}><AtlasIcon type="livre" /><span>Chronique</span></button>
      </header>

      <ol className="rpg-tour-etages__liste" aria-label="Tous les étages de la tour" style={{ '--etages': tour.etages.length }}>
        {tour.etages.map((etage, i) => {
          const gagne = etageEstVaincu(progression, etage.id);
          const accessible = etageEstDebloque(progression, etage.id);
          const etat = gagne ? 'déblayé' : accessible ? 'prochain défi' : 'verrouillé';
          return (
            <li key={etage.id} className={etage.id === choisi.id ? 'is-choisi' : undefined} style={{ '--rang': i }}>
              <button type="button" className={`rpg-etage ${gagne ? 'is-cleared' : accessible ? 'is-next' : 'is-locked'}`}
                data-etage={etage.id} aria-pressed={etage.id === choisi.id} aria-label={`Étage ${i + 1} : ${etage.nom}, ${etat}`}
                // Un premier appui montre la fiche ; un second lance l'étage déjà choisi.
                onClick={() => { if (etage.id !== choisi.id) { onChoisir?.(); setChoisiId(etage.id); } else if (accessible) onJouer(etage.id); }}>
                <RpgEtageMiniature etage={etage} tour={tour} />
                <span className="rpg-etage__numero" aria-hidden="true">{gagne ? <AtlasIcon type="coche" /> : accessible ? i + 1 : <AtlasIcon type="cadenas" />}</span>
                <span className="rpg-etage__nom" aria-hidden="true">{etage.nom}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <aside className="rpg-etage-fiche" aria-label={`Détails de l’étage ${choisi.nom}`} data-etage-fiche={choisi.id}>
        <div className="rpg-etage-fiche__texte" aria-live="polite" aria-atomic="true">
          <small className={vaincu ? 'is-cleared' : ouvert ? 'is-next' : undefined}>ÉTAGE {index + 1} / {resume.total} · {vaincu ? 'DÉBLAYÉ' : ouvert ? 'PROCHAIN DÉFI' : 'VERROUILLÉ'}</small>
          <h3>{choisi.nom}</h3>
          <p className="rpg-etage-fiche__fonction">{choisi.fonction}</p>
          <RpgEnigmeTour tourId={tour.id} progression={progression} etageId={choisi.id} onChoisir={onChoixTour} />
          <dl>
            <div><dt>Puissance</dt><dd>{choisi.puissance}</dd></div>
            {pacte && <div data-etage-pacte={choisi.id}><dt>Pacte</dt><dd>{pacte.replace(/^Pacte\s*:\s*/, '')}</dd></div>}
            {boss && <div data-etage-boss={boss.id}><dt>Boss</dt><dd>{boss.name} · {boss.atk} / {boss.def}</dd></div>}
            {gain && <div data-etage-gain={choisi.id}><dt>{vaincu ? 'Rejouer' : 'Première victoire'}</dt><dd>+{creditsLisible(vaincu ? gain.rejoue : gain.premiere)} crédits</dd></div>}
          </dl>
          <p className="rpg-etage-fiche__note">{choisi.note}</p>
        </div>
        <div className="rpg-etage-fiche__suivi">
          <div className="rpg-etage-fiche__progression"><span>Ascension</span><b>{resume.vaincus} / {resume.total}</b></div>
          <div role="progressbar" aria-label="Étages déblayés dans cette tour" aria-valuenow={resume.vaincus} aria-valuemin={0} aria-valuemax={resume.total}>
            <BarreEtages vaincus={resume.vaincus} total={resume.total} />
          </div>
          {gains && <p className="rpg-etage-fiche__butin" data-tour-butin={tour.id} data-butin-gagne={gains.butinGagne ? 'oui' : 'non'}>
            <span aria-hidden="true">◈</span> {gains.butinGagne ? 'Butin de la tour encaissé'
              : gains.complete ? `Butin : +${creditsLisible(gains.butin)} à la prochaine victoire`
                : `Butin au sommet : +${creditsLisible(gains.butin)} crédits`}
          </p>}
          <button type="button" className="rpg-etage-fiche__jouer" disabled={!ouvert} onClick={() => onJouer(choisi.id)}>
            {!ouvert ? 'Étage verrouillé' : vaincu ? 'Rejouer cet étage' : 'Jouer cet étage'}<AtlasIcon type={ouvert ? 'fleche' : 'cadenas'} />
          </button>
        </div>
      </aside>
    </div>
  );
}
