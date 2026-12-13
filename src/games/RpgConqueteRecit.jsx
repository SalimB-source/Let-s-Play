import { useEffect, useRef, useState } from 'react';
import {
  RPG_CONQUETE_RECIT_SCENES,
  RPG_CONQUETE_RECIT_TITRE,
  RPG_CONQUETE_RECIT_MONDE,
  RPG_CONQUETE_RECIT_PROMESSE,
  prochaineSceneConquete,
  resumeRecitConquete,
  sceneConqueteParId,
} from './rpgConqueteRecit.js';
import { RPG_STORY_TOURS } from './rpgStoryTours.js';
import './rpg-conquete-recit.css';

function tourParId(id) {
  return RPG_STORY_TOURS.find((tour) => tour.id === id) ?? null;
}

function conditionDuProchainFragment(scene) {
  if (!scene) return 'La chronique est complète.';
  const tour = tourParId(scene.tourId);
  if (!tour) return 'Le prochain fragment apparaîtra dans la Conquête.';
  if (scene.moment === 'sommet') return `Conquérez tous les étages de ${tour.nom} pour révéler ce fragment.`;
  const index = RPG_STORY_TOURS.findIndex((entree) => entree.id === tour.id);
  const prerequise = tour.deblocage?.tour
    ? tourParId(tour.deblocage.tour)
    : RPG_STORY_TOURS[index - 1];
  return prerequise
    ? `Terminez ${prerequise.nom} pour ouvrir la route vers ${tour.nom}.`
    : `Le premier fragment de ${tour.nom} est prêt.`;
}

export default function RpgConqueteRecit({ progression, onLireScene, sauvegardeOk = true }) {
  const [ouverteId, setOuverteId] = useState(null);
  const [journalOuvert, setJournalOuvert] = useState(false);
  const titreOuvertRef = useRef(null);
  const resume = resumeRecitConquete(progression);
  const recit = progression?.recitConquete ?? { scenesVues: [], choixFin: null };
  const scenesVues = new Set(recit.scenesVues ?? []);
  const sceneDisponible = prochaineSceneConquete(progression);
  const sceneSuivante = resume.prochaine;
  const sceneOuverte = sceneConqueteParId(ouverteId);
  const sceneDejaLue = Boolean(sceneOuverte && scenesVues.has(sceneOuverte.id));
  const finChoisie = recit.choixFin;
  const fin = sceneOuverte?.choixFinal?.options.find((option) => option.id === finChoisie) ?? null;

  useEffect(() => {
    if (ouverteId) titreOuvertRef.current?.focus?.({ preventScroll: true });
  }, [ouverteId]);

  const lire = (sceneId, choixFin = null) => {
    onLireScene?.(sceneId, choixFin);
  };

  return (
    <section className="rpg-conquete-chronique" aria-labelledby="rpg-conquete-chronique-titre" data-conquete-chronique>
      <header className="rpg-conquete-chronique__entete">
        <div>
          <span className="rpg-conquete-chronique__surtitre">CHRONIQUE DE CONQUÊTE · {RPG_CONQUETE_RECIT_MONDE.toUpperCase()}</span>
          <h2 id="rpg-conquete-chronique-titre">{RPG_CONQUETE_RECIT_TITRE}</h2>
          <p>{RPG_CONQUETE_RECIT_PROMESSE}</p>
        </div>
        <div className="rpg-conquete-chronique__compteur" role="progressbar"
          aria-label="Fragments de la chronique lus" aria-valuemin={0} aria-valuemax={resume.total} aria-valuenow={resume.lues}>
          <strong>{resume.lues}<span> / {resume.total}</span></strong>
          <small>fragments retrouvés</small>
          <span className="rpg-conquete-chronique__barre"><i style={{ width: `${resume.total ? (resume.lues / resume.total) * 100 : 0}%` }} /></span>
        </div>
      </header>

      <div className="rpg-conquete-chronique__prochain">
        <div>
          <span className="rpg-conquete-chronique__repere">
            {resume.terminee ? 'DÉNOUEMENT CHOISI' : sceneDisponible ? 'FRAGMENT À DÉCOUVRIR' : 'PROCHAIN REPÈRE'}
          </span>
          <strong>{resume.terminee ? 'La carte porte votre décision.' : sceneSuivante?.titre ?? 'Toutes les routes sont tracées'}</strong>
          <small>{resume.terminee ? 'La progression et les duels restent rejouables.' : sceneDisponible ? `${sceneDisponible.lieu} · ${conditionDuProchainFragment(sceneDisponible)}` : conditionDuProchainFragment(sceneSuivante)}</small>
        </div>
        {sceneDisponible && <button type="button" className="rpg-conquete-chronique__bouton"
          onClick={() => setOuverteId(sceneDisponible.id)}>
          Lire le fragment <span aria-hidden="true">→</span>
        </button>}
        {!sceneDisponible && !resume.terminee && <span className="rpg-conquete-chronique__verrou" aria-label="Fragment verrouillé">◌</span>}
      </div>

      {!sauvegardeOk && <p className="rpg-conquete-chronique__alerte" role="status">
        La sauvegarde locale est indisponible : ce fragment restera lisible ici, mais sa lecture ne sera peut-être pas conservée.
      </p>}

      <details className="rpg-conquete-chronique__journal" open={journalOuvert} onToggle={(event) => setJournalOuvert(event.currentTarget.open)}>
        <summary>Relire les fragments retrouvés <span>({resume.lues})</span></summary>
        {resume.lues > 0 ? (
          <ol>
            {RPG_CONQUETE_RECIT_SCENES.filter((scene) => scenesVues.has(scene.id)).map((scene) => (
              <li key={scene.id}>
                <button type="button" aria-current={ouverteId === scene.id ? 'true' : undefined}
                  onClick={() => setOuverteId(scene.id)}>
                  <span>{String(scene.chapitre).padStart(2, '0')}</span>
                  <strong>{scene.titre}</strong>
                  <small>{scene.lieu}</small>
                </button>
              </li>
            ))}
          </ol>
        ) : <p>Les fragments apparaîtront au fil des tours conquises.</p>}
      </details>

      {sceneOuverte && (
        <article className="rpg-conquete-chronique__lecture" aria-labelledby={`rpg-conquete-fragment-${sceneOuverte.id}`}>
          <div className="rpg-conquete-chronique__lecture-entete">
            <div>
              <span>FRAGMENT {String(sceneOuverte.chapitre).padStart(2, '0')} · {sceneOuverte.lieu.toUpperCase()}</span>
              <h3 id={`rpg-conquete-fragment-${sceneOuverte.id}`} ref={titreOuvertRef} tabIndex={-1}>{sceneOuverte.titre}</h3>
            </div>
            <button type="button" className="rpg-conquete-chronique__fermer" onClick={() => setOuverteId(null)} aria-label="Fermer le fragment">×</button>
          </div>
          <p className="rpg-conquete-chronique__narration">{sceneOuverte.narration}</p>
          {sceneOuverte.dialogues.length > 0 && <div className="rpg-conquete-chronique__repliques">
            {sceneOuverte.dialogues.map((ligne, index) => (
              <p key={`${sceneOuverte.id}-${index}`}><strong>{ligne.interlocuteur}</strong><span>{ligne.texte}</span></p>
            ))}
          </div>}

          {sceneOuverte.choixFinal && !sceneDejaLue ? (
            <div className="rpg-conquete-chronique__choix" role="group" aria-label={sceneOuverte.choixFinal.question}>
              <h4>{sceneOuverte.choixFinal.question}</h4>
              <div>
                {sceneOuverte.choixFinal.options.map((option) => (
                  <button type="button" key={option.id} className="rpg-conquete-chronique__fin"
                    onClick={() => lire(sceneOuverte.id, option.id)}>
                    <strong>{option.titre}</strong><span>{option.consequence}</span>
                  </button>
                ))}
              </div>
              <small>Ce choix modifie l’épilogue, pas les decks, les PV, les récompenses ou les règles.</small>
            </div>
          ) : sceneOuverte.choixFinal && fin ? (
            <div className="rpg-conquete-chronique__epilogue" data-fin-conquete={fin.id}>
              <span>ÉPILOGUE · {fin.titre.toUpperCase()}</span>
              <p>{fin.epilogue}</p>
            </div>
          ) : !sceneDejaLue ? (
            <div className="rpg-conquete-chronique__actions">
              <button type="button" className="rpg-conquete-chronique__bouton" onClick={() => lire(sceneOuverte.id)}>
                Garder ce fragment et poursuivre <span aria-hidden="true">→</span>
              </button>
              <small>Lire la chronique ne change ni l’ordre, ni la difficulté, ni le résultat des duels.</small>
            </div>
          ) : (
            <p className="rpg-conquete-chronique__lu">Fragment conservé dans l’Atlas. La Conquête continue à votre rythme.</p>
          )}
        </article>
      )}
    </section>
  );
}
