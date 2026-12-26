import { useState } from 'react';
import { bossParId } from './rpgBossTours.js';
import { GAINS, creditsLisible } from './rpgCredits.js';
import { libellePacte } from './rpgDifficulteTours.js';
import { GAINS_SEMAINE, TOTAL_SEMAINE, creditsRestantsSemaine, etageSemaineOuvert, gainsEtageSemaine, resumeTourSemaine } from './rpgTourSemaine.js';
import { AtlasIcon, BarreEtages, MonumentCarte } from './RpgConqueteCarte.jsx';
import RpgEtageMiniature from './RpgEtageMiniature.jsx';
import './rpg-tour-etages.css';
import './rpg-tour-semaine.css';

/** L'entrée vers la Tour de la semaine, sur l'accueil et sur la carte. */
export function RaccourciTourSemaine({ tour, etagesSemaine, onOuvrir, className = '' }) {
  const resume = resumeTourSemaine(tour, etagesSemaine);
  return (
    <button type="button" className={`rpg-semaine-raccourci ${className}`} data-tour-semaine={tour.semaine} onClick={onOuvrir}>
      <strong>Tour de la semaine</strong>
      {resume.complete ? <small>Conquise<span> · nouvelle tour lundi</span></small>
        : <small><span>{tour.regle.nom} · </span>{`${resume.vaincus}\u00a0/\u00a0${resume.total}`}</small>}
    </button>
  );
}

/** La grande carte de l'accueil : le prochain gardien, la règle, ce qui reste à
 * gagner. Elle prend la place des adversaires sans figure détourée. */
export function CarteTourSemaine({ tour, etagesSemaine, cardArt, onOuvrir }) {
  const { vaincus, total, complete, prochainId } = resumeTourSemaine(tour, etagesSemaine);
  const gardien = tour.etages.find((etage) => etage.id === prochainId) ?? tour.etages.at(-1);
  return (
    <button type="button" className="rpg-semaine-carte" data-tour-semaine={tour.semaine} onClick={onOuvrir}>
      <img src={cardArt(gardien.avatar)} alt="" draggable="false" />
      <strong className="rpg-semaine-carte__titre">Tour de la semaine</strong>
      <span className="rpg-semaine-carte__texte">
        <b>{complete ? 'Conquise' : tour.regle.nom}</b>
        <span>{complete ? 'Nouvelle tour lundi' : tour.regle.texte}</span>
        <span className="rpg-semaine-carte__pied">
          <span className="rpg-semaine-carte__etages" role="img" aria-label={`${vaincus} étages déblayés sur ${total}`}>
            {tour.etages.map(({ id }, i) => <i key={id} className={i < vaincus ? 'is-vaincu' : undefined} />)}
          </span>
          {!complete && <em>+{creditsLisible(creditsRestantsSemaine(tour, etagesSemaine))} crédits</em>}
        </span>
      </span>
    </button>
  );
}

/** La Tour de la semaine : même écran que les tours de Conquête, avec sa règle
 * et son butin en tête de fiche. */
export default function RpgTourSemaine({ tour, etagesSemaine = [], onRetour, onChoisir, onJouer }) {
  const resume = resumeTourSemaine(tour, etagesSemaine);
  const [choisiId, setChoisiId] = useState(resume.prochainId ?? tour.etages.at(-1).id);
  const index = Math.max(0, tour.etages.findIndex((etage) => etage.id === choisiId));
  const choisi = tour.etages[index];
  const vaincu = etagesSemaine.includes(choisi.id);
  const ouvert = etageSemaineOuvert(choisi.id, etagesSemaine);
  const pacte = libellePacte(choisi.atouts);
  const boss = bossParId(choisi.boss);
  const gain = vaincu ? GAINS.etageRejoue : gainsEtageSemaine(choisi.id).etage;

  return (
    <div className="rpg-story__detail rpg-tour-etages rpg-tour-semaine" role="region" aria-label={`Étages de ${tour.nom}`}
      onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onRetour(); } }}>
      <header className="rpg-tour-etages__tete">
        <button type="button" className="rpg-story__back" aria-label="Retour aux tours" onClick={onRetour}><AtlasIcon type="retour" /></button>
        <span className="rpg-tour-etages__tour"><MonumentCarte tourId={tour.monument} /></span>
        <div className="rpg-tour-etages__titre">
          <h2>{tour.nom}</h2>
          <small>{resume.complete ? 'Conquise' : `${resume.vaincus} / ${resume.total} étages déblayés`} · nouvelle tour lundi</small>
        </div>
      </header>

      <ol className="rpg-tour-etages__liste" aria-label="Tous les étages de la tour" style={{ '--etages': tour.etages.length }}>
        {tour.etages.map((etage, i) => {
          const gagne = etagesSemaine.includes(etage.id);
          const accessible = etageSemaineOuvert(etage.id, etagesSemaine);
          const etat = gagne ? 'déblayé' : accessible ? 'prochain défi' : 'verrouillé';
          return (
            <li key={etage.id} className={etage.id === choisi.id ? 'is-choisi' : undefined} style={{ '--rang': i }}>
              <button type="button" className={`rpg-etage ${gagne ? 'is-cleared' : accessible ? 'is-next' : 'is-locked'}`}
                data-etage={etage.id} aria-pressed={etage.id === choisi.id} aria-label={`Étage ${i + 1} : ${etage.nom}, ${etat}`}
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
        <div className="rpg-etage-fiche__texte">
          <p className="rpg-tour-semaine__regle" data-regle-semaine={tour.regle.id}>
            <small>RÈGLE DE LA SEMAINE</small><b>{tour.regle.nom}</b><span>{tour.regle.texte}</span>
          </p>
          <div aria-live="polite" aria-atomic="true">
            <small className={vaincu ? 'is-cleared' : ouvert ? 'is-next' : undefined}>ÉTAGE {index + 1} / {resume.total} · {vaincu ? 'DÉBLAYÉ' : ouvert ? 'PROCHAIN DÉFI' : 'VERROUILLÉ'}</small>
            <h3>{choisi.nom}</h3>
            <p className="rpg-etage-fiche__fonction">{choisi.fonction}</p>
            <dl>
              <div data-etage-gain={choisi.id}><dt>{vaincu ? 'Rejouer' : 'Première victoire'}</dt><dd>+{creditsLisible(gain)} crédits</dd></div>
              <div><dt>Puissance</dt><dd>{choisi.puissance}</dd></div>
              {pacte && <div data-etage-pacte={choisi.id}><dt>Pacte</dt><dd>{pacte.replace(/^Pacte\s*:\s*/, '')}</dd></div>}
              {boss && <div data-etage-boss={boss.id}><dt>Boss</dt><dd>{boss.name} · {boss.atk} / {boss.def}</dd></div>}
            </dl>
            <p className="rpg-etage-fiche__note">{choisi.note}</p>
          </div>
        </div>
        <div className="rpg-etage-fiche__suivi">
          <div className="rpg-etage-fiche__progression"><span>Ascension</span><b>{resume.vaincus} / {resume.total}</b></div>
          <div role="progressbar" aria-label="Étages déblayés cette semaine" aria-valuenow={resume.vaincus} aria-valuemin={0} aria-valuemax={resume.total}>
            <BarreEtages vaincus={resume.vaincus} total={resume.total} />
          </div>
          <p className="rpg-etage-fiche__butin" data-butin-gagne={resume.complete ? 'oui' : 'non'}>
            <span aria-hidden="true">◈</span> {resume.complete ? `${creditsLisible(TOTAL_SEMAINE)} crédits encaissés cette semaine`
              : `Butin au sommet : +${creditsLisible(GAINS_SEMAINE.butin)} crédits`}
          </p>
          <button type="button" className="rpg-etage-fiche__jouer" disabled={!ouvert} onClick={() => onJouer(choisi.id)}>
            {!ouvert ? 'Étage verrouillé' : vaincu ? 'Rejouer cet étage' : 'Jouer cet étage'}<AtlasIcon type={ouvert ? 'fleche' : 'cadenas'} />
          </button>
        </div>
      </aside>
    </div>
  );
}
