import { createPortal } from 'react-dom';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  RPG_CONQUETE_RECIT_SCENES,
  RPG_CONQUETE_RECIT_TITRE,
  RPG_CONQUETE_RECIT_MONDE,
  RPG_CONQUETE_RECIT_PROMESSE,
  prochaineSceneConquete,
  resumeRecitConquete,
  sceneConqueteParId,
} from './rpgConqueteRecit.js';
import { cardArt } from './rpgCardArt.js';
import { MS_PAR_CARACTERE, mouvementReduit } from './rpgStoryLecture.js';
import { RPG_STORY_TOURS } from './rpgStoryTours.js';
import { echosDeScene, enqueteDeTour, epilogueAvecChoix, optionDuChoixTour, tourAttendChoix } from './rpgEnqueteTours.js';
import RpgEnigmeTour from './RpgEnigmeTour.jsx';
import './rpg-conquete-recit.css';

const BASE_URL = import.meta.env?.BASE_URL ?? '/';
const VISUELS_SCENE = Object.freeze({
  'atlas-10-sommet': 'archonte-du-sablier-noir',
});
const cheminsIllustrationsScene = (sceneId, nombre = 2) => Object.freeze(
  Array.from({ length: nombre }, (_, index) => {
    const nom = `${sceneId}-${String(index + 1).padStart(2, '0')}.webp`;
    return Object.freeze({
      desktop: `${BASE_URL}sablier-conquete/recit/${nom}`,
      mobile: `${BASE_URL}sablier-conquete/recit/mobile/${nom}`,
    });
  }),
);
const ILLUSTRATIONS_SCENE = Object.freeze({
  'atlas-01-entree': cheminsIllustrationsScene('atlas-01-entree'),
  'atlas-01-sommet': cheminsIllustrationsScene('atlas-01-sommet'),
  'atlas-02-entree': cheminsIllustrationsScene('atlas-02-entree'),
  'atlas-02-sommet': cheminsIllustrationsScene('atlas-02-sommet'),
  'atlas-03-entree': cheminsIllustrationsScene('atlas-03-entree'),
  'atlas-03-sommet': cheminsIllustrationsScene('atlas-03-sommet'),
  'atlas-04-entree': cheminsIllustrationsScene('atlas-04-entree'),
  'atlas-04-sommet': cheminsIllustrationsScene('atlas-04-sommet'),
  'atlas-05-entree': cheminsIllustrationsScene('atlas-05-entree'),
  'atlas-05-sommet': cheminsIllustrationsScene('atlas-05-sommet'),
  'atlas-06-entree': cheminsIllustrationsScene('atlas-06-entree'),
  'atlas-06-sommet': cheminsIllustrationsScene('atlas-06-sommet'),
  'atlas-07-entree': cheminsIllustrationsScene('atlas-07-entree'),
  'atlas-07-sommet': cheminsIllustrationsScene('atlas-07-sommet'),
  'atlas-08-entree': cheminsIllustrationsScene('atlas-08-entree'),
  'atlas-08-sommet': cheminsIllustrationsScene('atlas-08-sommet'),
  'atlas-09-entree': cheminsIllustrationsScene('atlas-09-entree'),
  'atlas-09-sommet': cheminsIllustrationsScene('atlas-09-sommet'),
  'atlas-10-entree': cheminsIllustrationsScene('atlas-10-entree'),
  'atlas-10-sommet': cheminsIllustrationsScene('atlas-10-sommet'),
  'atlas-11-entree': cheminsIllustrationsScene('atlas-11-entree'),
  'atlas-11-sommet': cheminsIllustrationsScene('atlas-11-sommet'),
  'atlas-12-entree': cheminsIllustrationsScene('atlas-12-entree'),
  'atlas-12-denouement': cheminsIllustrationsScene('atlas-12-denouement'),
});

function tourParId(id) {
  return RPG_STORY_TOURS.find((tour) => tour.id === id) ?? null;
}

function conditionDuProchainFragment(scene) {
  if (!scene) return 'L’histoire est terminée.';
  const tour = tourParId(scene.tourId);
  if (!tour) return 'La prochaine scène apparaîtra dans la Conquête.';
  if (scene.moment === 'sommet') return `Terminez tous les combats de ${tour.nom} pour lire cette scène.`;
  const index = RPG_STORY_TOURS.findIndex((entree) => entree.id === tour.id);
  const prerequise = tour.deblocage?.tour
    ? tourParId(tour.deblocage.tour)
    : RPG_STORY_TOURS[index - 1];
  return prerequise
    ? `Terminez ${prerequise.nom} pour débloquer ${tour.nom}.`
    : `La première scène de ${tour.nom} est prête.`;
}

function sceneDuSommet(tourId) {
  return RPG_CONQUETE_RECIT_SCENES.find((scene) => scene.tourId === tourId && scene.moment === 'sommet');
}

function visuelDeScene(scene) {
  const tour = tourParId(scene?.tourId);
  const etage = tour?.etages.find((entree) => entree.id === scene?.etageId);
  const personnageId = etage?.avatar ?? VISUELS_SCENE[scene?.id] ?? null;
  const miniature = `${BASE_URL}sablier-tours/${tour?.miniature ?? 'tour-des-listes.jpg'}`;
  return {
    src: personnageId ? cardArt(personnageId) : miniature,
    miniature,
    type: personnageId ? 'personnage' : 'tour',
    illustrations: ILLUSTRATIONS_SCENE[scene?.id] ?? null,
  };
}

/** Sur téléphone, le panneau défile : la question doit apparaître d'elle-même. */
function montrerChoix(element) {
  element?.scrollIntoView?.({ block: 'end' });
}

function texteDeScene(scene, choixTours) {
  return [
    scene.narration,
    ...[...scene.dialogues, ...echosDeScene(scene.id, choixTours)].map((ligne) => `${ligne.interlocuteur.toLocaleUpperCase('fr-FR')}\n${ligne.texte}`),
  ].join('\n\n');
}

function useMachineAEcrire(texte, cleLecture, active = true, onPlaySfx = null) {
  const [visibles, setVisibles] = useState(0);
  const minuteurRef = useRef(null);
  const onPlaySfxRef = useRef(onPlaySfx);
  onPlaySfxRef.current = onPlaySfx;
  const reduit = mouvementReduit();

  useEffect(() => {
    if (!active) {
      setVisibles(0);
      return undefined;
    }
    if (reduit || texte.length === 0) {
      setVisibles(texte.length);
      return undefined;
    }

    let caractere = 0;
    // Une frappe par petit groupe de caractères : assez régulière pour suivre
    // l’écriture, mais bien plus douce qu’un clic à chaque lettre.
    let prochainTic = Math.min(8, texte.length);
    setVisibles(0);
    const minuteur = window.setInterval(() => {
      caractere = Math.min(texte.length, caractere + 2);
      if (caractere >= prochainTic) {
        try { onPlaySfxRef.current?.('typewriter_key'); } catch { /* le récit reste lisible si l’audio échoue */ }
        prochainTic += 8;
      }
      setVisibles(caractere);
      if (caractere >= texte.length) {
        window.clearInterval(minuteur);
        if (minuteurRef.current === minuteur) minuteurRef.current = null;
      }
    }, MS_PAR_CARACTERE * 2);
    minuteurRef.current = minuteur;
    return () => {
      window.clearInterval(minuteur);
      if (minuteurRef.current === minuteur) minuteurRef.current = null;
    };
  }, [cleLecture, texte, active, reduit]);

  return {
    visibles,
    termine: visibles >= texte.length,
    toutAfficher: () => {
      if (minuteurRef.current !== null) {
        window.clearInterval(minuteurRef.current);
        minuteurRef.current = null;
      }
      setVisibles(texte.length);
    },
  };
}

function LecteurFragmentConquete({ scene, index, total, dejaLue, fin, choix, choixTours, onFermer, onLire, onChoisirFin, onPlaySfx }) {
  const titreRef = useRef(null);
  const cleLectureRef = useRef(scene.id);
  const [modesImagesEnErreur, setModesImagesEnErreur] = useState({});
  const visuel = visuelDeScene(scene);
  // Le texte est figé à l'ouverture : un choix fait ici ne relance pas la lecture.
  const [texte] = useState(() => texteDeScene(scene, choixTours));
  const lecture = useMachineAEcrire(texte, scene.id, true, onPlaySfx);
  const caracteresVisibles = cleLectureRef.current === scene.id ? lecture.visibles : 0;
  const illustrations = visuel.illustrations;
  const nombreIllustrations = illustrations?.length ?? 0;
  const indexIllustration = nombreIllustrations
    ? Math.min(nombreIllustrations - 1, Math.floor((caracteresVisibles / Math.max(texte.length, 1)) * nombreIllustrations))
    : 0;
  const couchesImages = (illustrations?.length ? illustrations : [null]).map((illustration, index) => {
    const cleImage = `${scene.id}-${index}`;
    const mode = modesImagesEnErreur[cleImage] ?? (illustration ? 'illustration' : 'visuel');
    return {
      cle: cleImage,
      index,
      active: index === indexIllustration,
      mode,
      src: mode === 'illustration' ? illustration.desktop : mode === 'miniature' ? visuel.miniature : visuel.src,
      mobileSrc: mode === 'illustration' ? illustration.mobile : null,
      type: mode === 'illustration' ? 'scene' : mode === 'miniature' ? 'tour' : visuel.type,
    };
  });
  const texteEpilogue = fin ? (scene.choixFinal ? epilogueAvecChoix(fin.epilogue, choixTours) : fin.epilogue) : '';
  const epilogue = useMachineAEcrire(texteEpilogue, `${scene.id}-${fin?.id ?? 'sans-fin'}`, Boolean(fin) && lecture.termine, onPlaySfx);
  const texteEnCours = !lecture.termine;
  const epilogueEnCours = Boolean(fin) && lecture.termine && !epilogue.termine;
  const percent = total ? ((index + 1) / total) * 100 : 0;

  useEffect(() => {
    titreRef.current?.focus?.({ preventScroll: true });
  }, [scene.id]);
  useEffect(() => {
    cleLectureRef.current = scene.id;
  }, [scene.id]);
  useEffect(() => {
    if (!illustrations?.length || typeof window === 'undefined' || typeof window.Image !== 'function') return undefined;
    const largeurMobile = Boolean(window.matchMedia?.('(max-width: 899px)')?.matches);
    const imagesPrechargees = illustrations.map((illustration) => {
      const image = new window.Image();
      image.decoding = 'async';
      image.src = largeurMobile ? illustration.mobile : illustration.desktop;
      return image;
    });
    return () => imagesPrechargees.forEach((image) => {
      image.onload = null;
      image.onerror = null;
    });
  }, [scene.id, illustrations]);

  const passerEcriture = () => {
    if (texteEnCours) lecture.toutAfficher();
    else if (epilogueEnCours) epilogue.toutAfficher();
  };

  const gererClavier = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onFermer();
      return;
    }
    if (event.key !== 'Tab') return;
    const boutons = [...event.currentTarget.querySelectorAll('button:not(:disabled)')];
    const premier = boutons[0];
    const dernier = boutons.at(-1);
    if (!premier || !dernier) return;
    if (event.shiftKey && (document.activeElement === premier || document.activeElement === titreRef.current)) {
      event.preventDefault();
      dernier.focus();
    } else if (!event.shiftKey && document.activeElement === dernier) {
      event.preventDefault();
      premier.focus();
    }
  };

  return (
    <div
      className="rpg-conquete-lecture"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`rpg-conquete-lecture-titre-${scene.id}`}
      aria-describedby={`rpg-conquete-lecture-texte-description-${scene.id}`}
      data-conquete-lecture
      data-fragment={scene.id}
      onKeyDown={gererClavier}
    >
      {couchesImages.map((image) => (
        <picture key={image.cle}>
          {image.mobileSrc && <source media="(max-width: 899px)" srcSet={image.mobileSrc} data-conquete-mobile-source />}
          <img
            data-conquete-image-layer
            data-conquete-image-layer-index={image.index + 1}
            data-conquete-illustration={image.active ? '' : undefined}
            data-illustration-index={image.active ? image.index + 1 : undefined}
            data-illustration-count={image.active ? couchesImages.length : undefined}
            data-conquete-desktop-src={image.mode === 'illustration' ? image.src : undefined}
            data-conquete-mobile-src={image.mobileSrc ?? undefined}
            className={`rpg-conquete-lecture__image rpg-conquete-lecture__image--${image.type}${image.active ? ' rpg-conquete-lecture__image--active' : ''}`}
            src={image.src}
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="async"
            onError={() => {
              if (image.mode === 'illustration' || image.mode === 'visuel') {
                setModesImagesEnErreur((modes) => ({
                  ...modes,
                  [image.cle]: image.mode === 'illustration' ? 'visuel' : 'miniature',
                }));
              }
            }}
          />
        </picture>
      ))}
      <span className="rpg-conquete-lecture__progression" style={{ '--lecture-avancee': `${percent}%` }} aria-hidden="true" />

      <div className="rpg-conquete-lecture__cadre">
        <header className="rpg-conquete-lecture__entete">
          <div className="rpg-conquete-lecture__marque">
            <span>HISTOIRE DE CONQUÊTE</span>
            <strong>{RPG_CONQUETE_RECIT_MONDE}</strong>
          </div>
          <div className="rpg-conquete-lecture__compteur" role="progressbar" aria-label="Progression de l’histoire"
            aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + 1}>
            <strong>{String(index + 1).padStart(2, '0')}<span> / {String(total).padStart(2, '0')}</span></strong>
            <i><b style={{ width: `${percent}%` }} /></i>
          </div>
          <button type="button" className="rpg-conquete-lecture__fermer" onClick={onFermer}
            aria-label="Fermer l’histoire et revenir à la Conquête">×</button>
        </header>

        <main className="rpg-conquete-lecture__contenu">
          <article className="rpg-conquete-lecture__panneau" data-typewriter={lecture.termine ? 'termine' : 'en-cours'}>
            <div className="rpg-conquete-lecture__surtitre">
              <span>TOUR {String(scene.chapitre).padStart(2, '0')} · {scene.moment === 'sommet' ? 'LE SOMMET' : 'DÉBUT'}</span>
              <span>{scene.lieu}</span>
            </div>
            <h1 id={`rpg-conquete-lecture-titre-${scene.id}`} ref={titreRef} tabIndex={-1}>{scene.titre}</h1>
            <div className="rpg-conquete-lecture__texte"
              data-conquete-texte data-caracteres-visibles={lecture.visibles} data-caracteres-total={texte.length} aria-hidden="true">
              {texte.slice(0, lecture.visibles)}
              {!lecture.termine && <span className="rpg-conquete-lecture__curseur" aria-hidden="true">▍</span>}
            </div>
            <p id={`rpg-conquete-lecture-texte-description-${scene.id}`} className="rpg-conquete-lecture__sr-only">{texte}</p>

            {choix && lecture.termine && !fin && (scene.choixFinal ? !dejaLue : true) && (
              <section ref={montrerChoix} className="rpg-conquete-lecture__choix" role="group" aria-label={choix.question}>
                <h2>{choix.question}</h2>
                <div>
                  {choix.options.map((option) => (
                    <button type="button" key={option.id} onClick={() => onChoisirFin(scene.id, option.id)}>
                      <strong>{option.titre}</strong><span>{option.consequence}</span>
                    </button>
                  ))}
                </div>
                <small>{scene.choixFinal ? 'Ce choix change seulement la fin.' : 'Ce choix est définitif et change la suite de l’histoire.'} Il ne change ni les combats ni les récompenses.</small>
              </section>
            )}

            {fin && lecture.termine && (
              <section className="rpg-conquete-lecture__epilogue" data-fin-conquete={fin.id}>
                <span>ÉPILOGUE · {fin.titre.toUpperCase()}</span>
                <p data-conquete-epilogue data-caracteres-visibles={epilogue.visibles} data-caracteres-total={texteEpilogue.length} aria-hidden="true">
                  {texteEpilogue.slice(0, epilogue.visibles)}
                  {!epilogue.termine && <span className="rpg-conquete-lecture__curseur" aria-hidden="true">▍</span>}
                </p>
                <p className="rpg-conquete-lecture__sr-only">{texteEpilogue}</p>
              </section>
            )}
          </article>
        </main>

        <footer className="rpg-conquete-lecture__pied">
          <p>{texteEnCours ? 'Le texte s’affiche progressivement.' : epilogueEnCours ? 'Votre choix est enregistré.' : 'Lire l’histoire ne change pas les combats ni votre progression.'}</p>
          <div className="rpg-conquete-lecture__actions">
            {(texteEnCours || epilogueEnCours) && (
              <button type="button" className="rpg-conquete-lecture__secondaire" data-conquete-passer-ecriture onClick={passerEcriture}>
                {texteEnCours ? 'Afficher le texte complet' : 'Afficher l’épilogue complet'}
              </button>
            )}
            {lecture.termine && !scene.choixFinal && !choix && !dejaLue && (
              <button type="button" className="rpg-conquete-lecture__principal" data-conquete-sauvegarder
                onClick={() => { onLire(scene.id); onFermer(); }}>
                Marquer comme lu <span aria-hidden="true">→</span>
              </button>
            )}
            {lecture.termine && !scene.choixFinal && (choix ? fin && epilogue.termine : dejaLue) && (
              <button type="button" className="rpg-conquete-lecture__principal" onClick={() => { if (!dejaLue) onLire(scene.id); onFermer(); }}>
                Retourner à la Conquête <span aria-hidden="true">→</span>
              </button>
            )}
            {lecture.termine && scene.choixFinal && dejaLue && fin && epilogue.termine && (
              <button type="button" className="rpg-conquete-lecture__principal" onClick={onFermer}>
                Terminer l’histoire <span aria-hidden="true">→</span>
              </button>
            )}
            {lecture.termine && scene.choixFinal && dejaLue && !fin && (
              <button type="button" className="rpg-conquete-lecture__principal" onClick={onFermer}>
                Retourner à la Conquête <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function RpgConqueteRecit({ progression, tourOuverteId = null, choixDemande = 0, chroniqueMasquee = false, onFermerChronique = null, onLireScene, onChoisirTour = null, onPlaySfx = null, sauvegardeOk = true }) {
  const [ouverteId, setOuverteId] = useState(null);
  const [journalOuvert, setJournalOuvert] = useState(false);
  const focusRetourRef = useRef(null);
  const tourAutoOuverteRef = useRef(null);
  const titreChroniqueRef = useRef(null);
  const chroniqueRef = useRef(null);
  // Le Sablier peut être en plein écran natif sur `.rpg-battle`. Un portail
  // posé sur body resterait derrière cet élément et le lecteur semblerait ne
  // pas s’ouvrir : ancrer la scène dans la coque si elle existe.
  const hotePortail = typeof document === 'undefined'
    ? null
    : chroniqueRef.current?.closest?.('.rpg-battle') ?? document.body;
  const ouvertePrecedenteRef = useRef(null);
  const resume = resumeRecitConquete(progression);
  const recit = progression?.recitConquete ?? { scenesVues: [], choixFin: null };
  const scenesVues = new Set(recit.scenesVues ?? []);
  const sceneDisponible = prochaineSceneConquete(progression);
  const sceneSuivante = resume.prochaine;
  const sceneOuverte = sceneConqueteParId(ouverteId);
  const sceneDejaLue = Boolean(sceneOuverte && scenesVues.has(sceneOuverte.id));
  const finChoisie = recit.choixFin;
  const choixTours = recit.choixTours ?? {};
  // Le sommet d'une tour à énigme pose sa propre question ; le dénouement garde la sienne.
  const enqueteOuverte = sceneOuverte?.moment === 'sommet' ? enqueteDeTour(sceneOuverte.tourId) : null;
  const choix = sceneOuverte?.choixFinal ?? enqueteOuverte?.choix ?? null;
  const fin = sceneOuverte?.choixFinal?.options.find((option) => option.id === finChoisie)
    ?? (enqueteOuverte ? optionDuChoixTour(sceneOuverte.tourId, choixTours[sceneOuverte.tourId]) : null);
  const choisir = (sceneId, optionId) => {
    if (sceneOuverte?.choixFinal) lire(sceneId, optionId);
    else onChoisirTour?.(sceneOuverte.tourId, optionId);
  };
  const ouvrirChoixTour = (tourId, commande) => ouvrirScene(sceneDuSommet(tourId).id, commande);
  const visuelProchain = sceneDisponible ? visuelDeScene(sceneDisponible) : null;
  const indexSceneOuverte = sceneOuverte ? RPG_CONQUETE_RECIT_SCENES.findIndex((scene) => scene.id === sceneOuverte.id) : -1;

  useLayoutEffect(() => {
    const etaitOuverte = Boolean(ouvertePrecedenteRef.current);
    ouvertePrecedenteRef.current = ouverteId;
    if (!etaitOuverte || ouverteId) return;
    const origine = focusRetourRef.current;
    if (origine?.isConnected) origine.focus?.();
    else titreChroniqueRef.current?.focus?.();
    focusRetourRef.current = null;
  }, [ouverteId]);

  useEffect(() => {
    if (!ouverteId) return undefined;
    const overflowPrecedent = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflowPrecedent; };
  }, [ouverteId]);

  const ouvrirScene = (sceneId, commande) => {
    focusRetourRef.current = commande ?? document.activeElement;
    setOuverteId(sceneId);
  };
  const fermerScene = () => setOuverteId(null);
  const lire = (sceneId, choixFin = null) => onLireScene?.(sceneId, choixFin);

  // Une scène ne se lance jamais à l'entrée du mode. À l'ouverture d'une
  // tour, on joue seulement son prochain fragment disponible; une scène
  // déjà lue ou appartenant à une autre tour reste dans la chronique.
  useEffect(() => {
    if (!tourOuverteId) {
      tourAutoOuverteRef.current = null;
      return;
    }
    if (tourAutoOuverteRef.current === tourOuverteId) return;
    tourAutoOuverteRef.current = tourOuverteId;
    const sommet = sceneDuSommet(tourOuverteId);
    const choixEnAttente = tourAttendChoix(tourOuverteId, progression) && !scenesVues.has(sommet.id);
    const aJouer = sceneDisponible?.tourId === tourOuverteId ? sceneDisponible : choixEnAttente ? sommet : null;
    if (!aJouer) return;
    const retour = chroniqueRef.current?.parentElement?.querySelector('.rpg-story__detail .rpg-story__back')
      ?? document.activeElement;
    focusRetourRef.current = retour;
    setOuverteId(aJouer.id);
  }, [sceneDisponible, tourOuverteId]);

  // La fiche d'un étage peut demander directement le choix de sa tour.
  useEffect(() => {
    if (choixDemande && tourOuverteId) ouvrirChoixTour(tourOuverteId);
  }, [choixDemande]);

  // Ouverte par-dessus les étages d'une tour, la chronique prend le focus et
  // le rend à sa commande en se refermant.
  const enFenetre = Boolean(onFermerChronique) && !chroniqueMasquee;
  useEffect(() => {
    if (!enFenetre) return undefined;
    const commande = document.activeElement;
    titreChroniqueRef.current?.focus?.();
    return () => { if (commande?.isConnected) commande.focus?.(); };
  }, [enFenetre]);

  return (
    <>
      <section ref={chroniqueRef} className={`rpg-conquete-chronique${enFenetre ? ' rpg-conquete-chronique--fenetre' : ''}`} aria-labelledby="rpg-conquete-chronique-titre"
        data-conquete-chronique hidden={chroniqueMasquee}
        aria-hidden={ouverteId || chroniqueMasquee ? 'true' : undefined}
        inert={ouverteId || chroniqueMasquee ? true : undefined}
        role={enFenetre ? 'dialog' : undefined} aria-modal={enFenetre ? 'true' : undefined}
        onKeyDown={enFenetre ? (event) => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onFermerChronique(); } } : undefined}>
        {enFenetre && <button type="button" className="rpg-conquete-chronique__fermer" onClick={onFermerChronique}>← Retour aux étages</button>}
        <header className="rpg-conquete-chronique__entete">
          <div>
            <span className="rpg-conquete-chronique__surtitre">HISTOIRE DE CONQUÊTE · {RPG_CONQUETE_RECIT_MONDE.toUpperCase()}</span>
            <h2 id="rpg-conquete-chronique-titre" ref={titreChroniqueRef} tabIndex={-1}>{RPG_CONQUETE_RECIT_TITRE}</h2>
            <p>{RPG_CONQUETE_RECIT_PROMESSE}</p>
          </div>
          <div className="rpg-conquete-chronique__compteur" role="progressbar"
            aria-label="Scènes de l’histoire lues" aria-valuemin={0} aria-valuemax={resume.total} aria-valuenow={resume.lues}>
            <strong>{resume.lues}<span> / {resume.total}</span></strong>
            <small>scènes lues</small>
            <span className="rpg-conquete-chronique__barre"><i style={{ width: `${resume.total ? (resume.lues / resume.total) * 100 : 0}%` }} /></span>
          </div>
        </header>

        <div className="rpg-conquete-chronique__prochain" data-scene-a-decouvrir={sceneDisponible?.id ?? undefined}>
          {visuelProchain && <img className={`rpg-conquete-chronique__prochain-image rpg-conquete-chronique__prochain-image--${visuelProchain.type}`}
            src={visuelProchain.illustrations?.[0]?.desktop ?? visuelProchain.src} alt="" aria-hidden="true" loading="lazy" />}
          <div className="rpg-conquete-chronique__prochain-voile" aria-hidden="true" />
          <div className="rpg-conquete-chronique__prochain-contenu">
            <span className="rpg-conquete-chronique__repere">
              {resume.terminee ? 'CHOIX ENREGISTRÉ' : 'SCÈNE SUIVANTE'}
            </span>
            <strong>{resume.terminee ? 'Votre choix a été enregistré.' : sceneSuivante?.titre ?? 'Toutes les routes sont tracées'}</strong>
            <small>{resume.terminee ? 'La progression et les duels restent rejouables.' : sceneDisponible ? `${sceneDisponible.lieu} · ${conditionDuProchainFragment(sceneDisponible)}` : conditionDuProchainFragment(sceneSuivante)}</small>
          </div>
          {sceneDisponible && <button type="button" className="rpg-conquete-chronique__bouton"
            onClick={(event) => ouvrirScene(sceneDisponible.id, event.currentTarget)}>
            Lire la scène <span aria-hidden="true">→</span>
          </button>}
          {!sceneDisponible && !resume.terminee && <span className="rpg-conquete-chronique__verrou" aria-label="Scène verrouillée">◌</span>}
        </div>

        {tourOuverteId && <RpgEnigmeTour tourId={tourOuverteId} progression={progression} detail onChoisir={(event) => ouvrirChoixTour(tourOuverteId, event.currentTarget)} />}

        {!sauvegardeOk && <p className="rpg-conquete-chronique__alerte" role="status">
          La sauvegarde locale est indisponible : cette scène restera lisible ici, mais sa lecture ne sera peut-être pas conservée.
        </p>}

        <details className="rpg-conquete-chronique__journal" open={journalOuvert} onToggle={(event) => setJournalOuvert(event.currentTarget.open)}>
          <summary>Relire les scènes déjà lues <span>({resume.lues})</span></summary>
          {resume.lues > 0 ? (
            <ol>
              {RPG_CONQUETE_RECIT_SCENES.filter((scene) => scenesVues.has(scene.id)).map((scene) => (
                <li key={scene.id}>
                  <button type="button" aria-current={ouverteId === scene.id ? 'true' : undefined}
                    onClick={(event) => ouvrirScene(scene.id, event.currentTarget)}>
                    <span>{String(scene.chapitre).padStart(2, '0')}</span>
                    <strong>{scene.titre}</strong>
                    <small>{scene.lieu}</small>
                  </button>
                </li>
              ))}
            </ol>
          ) : <p>Les scènes apparaîtront au fil des tours conquises.</p>}
        </details>
      </section>

      {sceneOuverte && hotePortail && createPortal(
        <LecteurFragmentConquete
          key={sceneOuverte.id}
          scene={sceneOuverte}
          index={Math.max(0, indexSceneOuverte)}
          total={RPG_CONQUETE_RECIT_SCENES.length}
          dejaLue={sceneDejaLue}
          fin={fin}
          choix={choix}
          choixTours={choixTours}
          onFermer={fermerScene}
          onLire={lire}
          onChoisirFin={choisir}
          onPlaySfx={onPlaySfx}
        />,
        hotePortail,
      )}
    </>
  );
}
