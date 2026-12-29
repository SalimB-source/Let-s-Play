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
import { illustrationChargementEtage } from './rpgChargementEtage.js';
import { MS_PAR_CARACTERE, mouvementReduit } from './rpgStoryLecture.js';
import { RPG_CONQUETE_TOURS } from './rpgStoryTours.js';
import { echosDeScene, enqueteDeTour, epilogueAvecChoix, optionDuChoixTour, tourAttendChoix } from './rpgEnqueteTours.js';
import { objetDeTour, objetsRequis } from './rpgObjetsTours.js';
import RpgEnigmeTour from './RpgEnigmeTour.jsx';
import RpgVisuelGardien from './RpgVisuelGardien.jsx';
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
  return RPG_CONQUETE_TOURS.find((tour) => tour.id === id) ?? null;
}

function conditionDuProchainFragment(scene, etagesVaincus = []) {
  if (!scene) return 'L’histoire est terminée.';
  const tour = tourParId(scene.tourId);
  if (!tour) return 'La prochaine scène apparaîtra dans la Conquête.';
  if (scene.moment === 'sommet') return `Terminez tous les combats de ${tour.nom} pour lire cette scène.`;
  const manquants = objetsRequis(tour.id, etagesVaincus).filter((objet) => !objet.gagne);
  if (manquants.length) {
    return `Pour entrer dans ${tour.nom}, il vous manque : ${manquants.map((objet) => objet.nom).join(' et ')}.`;
  }
  const index = RPG_CONQUETE_TOURS.findIndex((entree) => entree.id === tour.id);
  const prerequiseId = tour.deblocage?.tour ?? objetDeTour(tour.id)?.requiert?.[0] ?? RPG_CONQUETE_TOURS[index - 1]?.id;
  const prerequise = prerequiseId ? tourParId(prerequiseId) : null;
  return prerequise
    ? `Terminez ${prerequise.nom} pour débloquer ${tour.nom}.`
    : `La première scène de ${tour.nom} est prête.`;
}

function visuelDeScene(scene) {
  const tour = tourParId(scene?.tourId);
  const etage = tour?.etages.find((entree) => entree.id === scene?.etageId);
  const personnageId = etage?.avatar ?? VISUELS_SCENE[scene?.id] ?? null;
  const miniature = tour?.miniature?.startsWith('sablier-conquete/tours/')
    ? `${BASE_URL}${tour.miniature}?v=monde-sauvage-miniatures-2`
    : `${BASE_URL}sablier-tours/${tour?.miniature ?? 'tour-des-listes.jpg'}`;
  return {
    src: personnageId ? cardArt(personnageId) : miniature,
    miniature,
    type: personnageId ? 'personnage' : 'tour',
    illustrations: ILLUSTRATIONS_SCENE[scene?.id] ?? null,
  };
}

function sceneDuSommet(tourId) {
  return RPG_CONQUETE_RECIT_SCENES.find((scene) => scene.tourId === tourId && scene.moment === 'sommet');
}

// « L’Oublié » et « L’OUBLIÉ », « Daimyō » et « Daimyo » : la même créature.
const cleNom = (nom) => nom.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const GARDIENS = RPG_CONQUETE_TOURS.flatMap((tour) => tour.etages.map((etage) => ({ tour, etage })));
const GARDIENS_PAR_NOM = new Map(GARDIENS.map((gardien) => [cleNom(gardien.etage.nom), gardien]));

/** La créature à montrer à chaque étape : celle qui parle. Le gardien de la
 * scène ouvre le récit ; quand le héros ou l’Atlas parle, l’image reste. */
function gardiensDesEtapes(scene, etapes) {
  let courant = GARDIENS.find(({ etage }) => etage.id === scene.etageId);
  return etapes.map(({ interlocuteur }) => {
    courant = (interlocuteur && GARDIENS_PAR_NOM.get(cleNom(interlocuteur))) || courant;
    return courant;
  });
}

/** Des sous-titres, pas un pavé : une ou deux phrases à la fois. */
function decouper(texte) {
  // Chaque paragraphe garde ses propres passages : une tour, un souvenir.
  return texte.split('\n\n').flatMap((paragraphe) => (paragraphe.match(/[^.!?…]+[.!?…]+(?:\s»)?/g) ?? [paragraphe]).reduce((groupes, phrase) => {
    const dernier = groupes.at(-1);
    if (dernier && dernier.length + phrase.length <= 120) groupes[groupes.length - 1] = `${dernier} ${phrase.trim()}`;
    else groupes.push(phrase.trim());
    return groupes;
  }, [])).map((passage) => ({ texte: passage }));
}

function repliquesDeScene(scene, choixTours) {
  const echos = echosDeScene(scene.id, choixTours);
  // Au dénouement, les témoins parlent avant le dernier mot de l'Atlas.
  return [...decouper(scene.narration), ...(scene.choixFinal ? [...echos, ...scene.dialogues] : [...scene.dialogues, ...echos])];
}

function useMachineAEcrire(texte, cleLecture, active = true, onPlaySfx = null) {
  const [frappe, setFrappe] = useState({ cle: null, nombre: 0 });
  // Une nouvelle réplique part de zéro dès son premier rendu : sans la clé,
  // la longueur de la précédente la montrerait entière un instant.
  const visibles = frappe.cle === cleLecture ? Math.min(frappe.nombre, texte.length) : 0;
  const setVisibles = (nombre) => setFrappe({ cle: cleLecture, nombre });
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

function LecteurFragmentConquete({ scene, dejaLue, fin, choix, choixTours, onFermer, onLire, onChoisirFin, onPlaySfx }) {
  const titreRef = useRef(null);
  const [rang, setRang] = useState(0);
  const [modesImagesEnErreur, setModesImagesEnErreur] = useState({});
  const visuel = visuelDeScene(scene);
  // Les répliques sont figées à l'ouverture : un choix fait ici ne les change pas.
  const [repliques] = useState(() => repliquesDeScene(scene, choixTours));
  const texteFin = fin ? (scene.choixFinal ? epilogueAvecChoix(fin.epilogue, choixTours) : fin.epilogue) : '';
  const etapes = [...repliques, ...(fin ? decouper(texteFin).map((etape) => ({ ...etape, epilogue: true })) : [])];
  const questionPosee = Boolean(choix) && !fin && !(scene.choixFinal && dejaLue);
  // La question prend la suite de la dernière réplique ; y répondre ouvre l'épilogue à la même place.
  const surQuestion = questionPosee && rang >= etapes.length;
  const etape = etapes[Math.min(rang, etapes.length - 1)];
  const lecture = useMachineAEcrire(etape.texte, `${scene.id}-${rang}-${fin?.id ?? ''}`, !surQuestion, onPlaySfx);
  const auBout = !questionPosee && rang >= etapes.length - 1;
  const finie = auBout && lecture.termine;
  const gardiens = gardiensDesEtapes(scene, etapes);
  const gardienVisible = gardiens[Math.min(rang, etapes.length - 1)];
  // La progression des sous-titres fait respirer les deux illustrations du
  // fragment, sans mélanger leurs URL mobile et desktop.
  const texteScene = repliques.reduce((somme, entree) => somme + entree.texte.length, 0);
  const avantReplique = repliques.slice(0, Math.min(rang, repliques.length))
    .reduce((somme, entree) => somme + entree.texte.length, 0);
  const dansReplique = etape?.epilogue ? texteScene : lecture.visibles;
  const imageCourante = visuel.illustrations?.length
    ? Math.min(visuel.illustrations.length - 1,
      Math.floor(((avantReplique + dansReplique) / Math.max(texteScene, 1)) * visuel.illustrations.length))
    : -1;
  // L'image de la réplique suivante se charge d'avance, sous l'image courante.
  const gardiensMontes = [...new Set(gardiens.slice(0, rang + 2))];
  // La commande pressée disparaît avec la question ou sa réponse : le focus revient au titre.
  useEffect(() => {
    titreRef.current?.focus?.({ preventScroll: true });
  }, [scene.id, surQuestion, fin?.id]);
  const avancer = () => {
    if (surQuestion) return;
    if (!lecture.termine) lecture.toutAfficher();
    else if (!auBout) setRang(rang + 1);
  };
  /** Droit à la question, ou à la dernière réplique affichée en entier. */
  const passer = () => {
    if (questionPosee) setRang(etapes.length);
    else if (auBout) lecture.toutAfficher();
    else { setRang(etapes.length - 1); setToutAfficher(true); }
  };
  const [toutAfficher, setToutAfficher] = useState(false);
  useEffect(() => {
    if (!toutAfficher) return;
    lecture.toutAfficher();
    setToutAfficher(false);
  }, [toutAfficher]);

  const gererClavier = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onFermer();
      return;
    }
    if (['Enter', ' ', 'ArrowRight'].includes(event.key) && event.target.tagName !== 'BUTTON') {
      event.preventDefault();
      avancer();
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
      data-conquete-lecture
      data-fragment={scene.id}
      onKeyDown={gererClavier}
      onClick={(event) => { if (!event.target.closest('button')) avancer(); }}
    >
      {gardiensMontes.map((gardien) => (
        <div key={gardien.etage.id} data-conquete-image-layer={gardien.etage.id}
          className={`rpg-conquete-lecture__image${gardien === gardienVisible ? ' rpg-conquete-lecture__image--active' : ''}`}>
          <RpgVisuelGardien tour={gardien.tour} etage={gardien.etage} />
          {visuel.illustrations?.map((illustration, index) => {
            const cleImage = `${scene.id}-${index}`;
            const mode = modesImagesEnErreur[cleImage] ?? 'illustration';
            const image = {
              index,
              mobileSrc: mode === 'illustration' ? illustration.mobile : null,
              src: mode === 'illustration' ? illustration.desktop : mode === 'visuel' ? visuel.src : visuel.miniature,
            };
            return <picture key={cleImage}>
              {image.mobileSrc && <source media="(max-width: 899px) and (orientation: portrait)" srcSet={image.mobileSrc} data-conquete-mobile-source />}
              <img
                className={`rpg-conquete-lecture__illustration${index === imageCourante ? ' rpg-conquete-lecture__illustration--active' : ''}`}
                data-conquete-image-layer-index={index + 1}
                data-conquete-illustration={index === imageCourante ? '' : undefined}
                data-illustration-index={index === imageCourante ? index + 1 : undefined}
                data-illustration-count={index === imageCourante ? visuel.illustrations.length : undefined}
                data-conquete-desktop-src={mode === 'illustration' ? image.src : undefined}
                data-conquete-mobile-src={image.mobileSrc ?? undefined}
                src={image.src} alt="" aria-hidden="true" loading="eager" decoding="async" draggable="false"
                onError={() => setModesImagesEnErreur((modes) => ({
                  ...modes,
                  [cleImage]: mode === 'illustration' ? 'visuel' : 'miniature',
                }))}
              />
            </picture>;
          })}
        </div>
      ))}
      <header className="rpg-conquete-lecture__entete">
        <div>
          <h1 id={`rpg-conquete-lecture-titre-${scene.id}`} ref={titreRef} tabIndex={-1}>{scene.titre}</h1>
          <span>{scene.lieu}</span>
        </div>
        <button type="button" className="rpg-conquete-lecture__fermer" onClick={onFermer}
          aria-label="Fermer l’histoire et revenir à la Conquête">×</button>
      </header>

      <div className="rpg-conquete-lecture__bande">
        {surQuestion ? (
          <section className="rpg-conquete-lecture__choix" role="group" aria-label={choix.question}>
            <p className="rpg-conquete-lecture__question">{choix.question}</p>
            <div>
              {choix.options.map((option) => (
                <button type="button" key={option.id} onClick={() => onChoisirFin(scene.id, option.id)}>
                  <strong>{option.titre}</strong><span>{option.consequence}</span>
                </button>
              ))}
            </div>
            <small>Ce choix est définitif.</small>
          </section>
        ) : (
          <div key={rang} className="rpg-conquete-lecture__replique" data-fin-conquete={etape.epilogue ? fin.id : undefined}>
            {etape.interlocuteur && <strong>{etape.interlocuteur}</strong>}
            {/* Le texte à venir garde sa place : les lignes ne sautent pas pendant l'écriture. */}
            <p data-conquete-texte data-caracteres-visibles={lecture.visibles} data-caracteres-total={etape.texte.length} aria-hidden="true">
              {etape.texte.slice(0, lecture.visibles)}<span>{etape.texte.slice(lecture.visibles)}</span>
            </p>
          </div>
        )}
        <p className="rpg-conquete-lecture__sr-only" aria-live="polite">
          {surQuestion ? '' : `${etape.interlocuteur ? `${etape.interlocuteur} : ` : ''}${etape.texte}`}
        </p>
        {!surQuestion && (
          <footer className="rpg-conquete-lecture__actions">
            {!finie && <button type="button" className="rpg-conquete-lecture__secondaire" data-conquete-passer-ecriture onClick={passer}>Passer</button>}
            {finie ? (
              <button type="button" className="rpg-conquete-lecture__principal" data-conquete-sauvegarder={dejaLue ? undefined : ''}
                onClick={() => { if (!dejaLue) onLire(scene.id); onFermer(); }}>Continuer</button>
            ) : (
              <button type="button" className="rpg-conquete-lecture__principal" data-conquete-suite onClick={avancer}>Suite</button>
            )}
          </footer>
        )}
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
  const gardienProchain = sceneDisponible ? gardiensDesEtapes(sceneDisponible, [{}])[0] : null;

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
    const aJouer = prochaineSceneConquete(progression, tourOuverteId) ?? (choixEnAttente ? sommet : null);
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
          {gardienProchain && <img className="rpg-conquete-chronique__prochain-image"
            src={illustrationChargementEtage(gardienProchain.etage)} alt="" aria-hidden="true" loading="lazy" />}
          <div className="rpg-conquete-chronique__prochain-voile" aria-hidden="true" />
          <div className="rpg-conquete-chronique__prochain-contenu">
            <span className="rpg-conquete-chronique__repere">
              {resume.terminee ? 'CHOIX ENREGISTRÉ' : 'SCÈNE SUIVANTE'}
            </span>
            <strong>{resume.terminee ? 'Votre choix a été enregistré.' : sceneSuivante?.titre ?? 'Toutes les routes sont tracées'}</strong>
            <small>{resume.terminee ? 'La progression et les duels restent rejouables.' : sceneDisponible ? `${sceneDisponible.lieu} · ${conditionDuProchainFragment(sceneDisponible, progression?.etagesVaincus)}` : conditionDuProchainFragment(sceneSuivante, progression?.etagesVaincus)}</small>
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
