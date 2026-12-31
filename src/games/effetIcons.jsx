import { rpgCarteEvolution } from './rpgEvolution.js';
import { estDefenseur } from './rpgDefenseur.js';
import { rpgPossedeEffetEsquive } from './rpgEsquiveEffet.js';
/**
 * Les icônes d'effets en React — le pendant vivant d'`effetIcons.js`.
 *
 * Le sprite (37 symboles validés) s'injecte **une fois** par surface avec
 * `<EffetsSprite />` ; ensuite chaque icône n'est qu'un `<use>` sans coût.
 * Deux grammaires, comme sur la preview validée :
 * - les **pastilles** (`<PastillesCarte />`) : les mots-clés d'une fiche,
 *   icône + libellé, sous la ligne de type — l'aperçu n'imprime plus la
 *   règle : **chaque mot-clé porte son « ? » et ouvre sa bulle au survol**
 *   (au toucher et au focus clavier aussi) ;
 * - les **badges** (`<IconesCarte />`) : l'icône seule, posée sur les faces
 *   de cartes (table, main, catalogue) où il n'y a pas la place du mot ;
 * - l'**interlignage** : une icône devant chaque ligne de règle (voir
 *   `RpgCardRules.jsx`, qui s'appuie sur `iconePourLigne`) — réservé aux
 *   surfaces de lecture (grille du catalogue, guide), où le texte reste
 *   écrit en entier.
 */
import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  EFFETS_SPRITE,
  EFFET_ICONE,
  couleurProtection,
  couleursProtectionCarte,
  effetsDetailles,
  effetsEpuisesPourEntite,
  effetsFurieInactifs,
  estEffetPonctuel,
  pastillesPourCarte,
  iconePourLigne,
  definitionCourtePastille,
} from './effetIcons.js';
import { pierreEffet, plaqueEffet, plaqueNue, PLAQUE_COTE, ELEMENT_TEINTES } from './effetPlaques.js';
import { tailleBadgesMoba } from './rpgMobaBadgeFit.js';
import { ajustementIconesCarte, largeurReferenceBadges } from './rpgEffectBadgeFit.js';

export { ELEMENT_TEINTES };

/**
 * La plaque **nue** d'un repère de carte : le même dessin que les pierres
 * d'effets, sans pictogramme. La pastille de couleur la porte en **hexagone**,
 * le disque de coût en **losange** — les trois repères d'une carte partagent
 * ainsi la même taille et la même facture, seule la silhouette dit ce qu'on
 * regarde (`effetPlaques.js`, `plaqueNue`).
 */
export function PlaqueForme({ forme = 'hexagone', bases = undefined, className = '' }) {
  return (
    <svg
      className={`rpg-plaque-forme${className ? ` ${className}` : ''}`}
      viewBox={`0 0 ${PLAQUE_COTE} ${PLAQUE_COTE}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: plaqueNue({ forme, bases }) }}
    />
  );
}
import './effet-icons.css';

/**
 * Les pierres déjà dessinées, une entrée par (effet, élément repoussé).
 * Le balisage est une constante du module : entre deux rendus, rien ne change —
 * une carte qui s'anime ne redessine donc pas ses emblèmes.
 */
const PIERRES_DESSINEES = new Map();
function pierreDessinee(cle, protectionContre) {
  const marque = `${cle}|${protectionContre ?? ''}`;
  let pierre = PIERRES_DESSINEES.get(marque);
  if (pierre === undefined) {
    pierre = pierreEffet(cle, { protectionContre });
    PIERRES_DESSINEES.set(marque, pierre);
  }
  return pierre;
}

/** Le sprite des 37 symboles, à monter une fois par écran (menu, duel, guide). */
export function EffetsSprite() {
  // Le contenu est une constante du module — aucun texte venu de l'extérieur.
  return (
    <div
      aria-hidden="true"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
      dangerouslySetInnerHTML={{ __html: EFFETS_SPRITE }}
    />
  );
}

/**
 * Une pierre d'effet : `<EffetIcone cle="butin" />` ou `cle="i-butin"`.
 *
 * Le symbole ne flotte plus sur le texte : il se pose sur sa **pierre** —
 * forme et teinte selon la famille de l'effet (voir `effetPlaques.js`), avec
 * le biseau, le liseré sombre et le pictogramme blanc des emblèmes de héros.
 * Une Protection élémentaire teinte sa pierre de l'élément qu'elle repousse.
 */
export function EffetIcone({ cle, size = 18, className = '', style = undefined, protectionContre = undefined }) {
  if (!cle) return null;
  const plaque = plaqueEffet(cle);
  return (
    <svg
      className={`rpg-effet-icone${className ? ` ${className}` : ''}`}
      width={size}
      height={size}
      viewBox={`0 0 ${PLAQUE_COTE} ${PLAQUE_COTE}`}
      preserveAspectRatio="xMidYMid meet"
      style={style}
      // Les attributs disent la famille à l'extérieur (tests, revue, CSS) : la
      // pierre elle-même est dessinée dans le module, jamais devinée en CSS.
      data-plaque={plaque.famille}
      data-forme={plaque.forme}
      data-pierre={plaque.pierre}
      data-symbole={plaque.symbole}
      data-protection-contre={protectionContre}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: pierreDessinee(cle, protectionContre) }}
    />
  );
}

/**
 * L'icône d'une pastille. Une Protection élémentaire se teinte de l'élément
 * qu'elle repousse ; une Protection double montre donc deux boucliers, un
 * par couleur. Le Sable n'a pas de teinte propre : son icône garde l'or.
 */
function IconePastille({ pastille, size = 20 }) {
  const contres = pastille.cle === 'protection' ? (pastille.contres ?? []) : [];
  if (!contres.length) return <EffetIcone cle={pastille.cle} size={size} />;
  return (
    <span className="rpg-protection-icones">
      {contres.map((contre) => {
        const couleur = couleurProtection(contre);
        return (
          <EffetIcone
            key={contre}
            cle="protection"
            size={size}
            protectionContre={contre}
            style={couleur ? { color: couleur } : undefined}
          />
        );
      })}
    </span>
  );
}

/**
 * Le libellé complet d'une pastille : « Furie 3 », « Protection Braise »…
 * Une pastille dont la valeur est masquée (le Harakiri) se lit d'un seul
 * mot : le nombre reste dans la donnée, pas dans le nom affiché.
 */
export const pastilleTexte = (pastille) => (
  pastille.cle !== 'bouclier' && pastille.valeur != null && !pastille.valeurMasquee
    ? `${pastille.label} ${pastille.valeur}`
    : pastille.label
);

const PROTECTION_LIBELLES = {
  braise: 'Braise',
  eau: 'Eau',
  sable: 'Sable',
  neige: 'Neige',
  tenebres: 'Ténèbres',
};

/**
 * La teinte élémentaire d'une Protection, portée par la pastille ou le badge
 * entier : le CSS s'en sert pour le glyphe, les mots « Protection <élément> »
 * et le cercle qui entoure l'icône. Le Sable n'écrit aucune variable et garde
 * donc l'or ordinaire.
 */
function styleProtectionPastille(pastille) {
  if (pastille?.cle !== 'protection') return undefined;
  const couleur = (pastille.contres ?? []).map(couleurProtection).find(Boolean);
  return couleur ? { '--rpg-protection-couleur': couleur } : undefined;
}

/**
 * Le nom d'une pastille. Un bouclier simple prend directement sa couleur ;
 * un bouclier double colore chaque élément séparément (« Bouclier Eau »
 * en bleu, « Neige » en bleu clair).
 */
function LibellePastille({ pastille }) {
  const texte = pastilleTexte(pastille);
  const contres = pastille.cle === 'protection' ? (pastille.contres ?? []) : [];
  if (contres.length === 1) {
    const couleur = couleurProtection(contres[0]);
    return couleur ? <span style={{ color: couleur }}>{texte}</span> : texte;
  }
  if (contres.length < 2) return texte;
  return (
    <>
      {contres.map((contre, index) => {
        const couleur = couleurProtection(contre);
        const separateur = index === 0 ? '' : (index === contres.length - 1 ? ' et ' : ', ');
        const libelle = `${index === 0 ? 'Bouclier ' : ''}${PROTECTION_LIBELLES[contre] ?? contre}`;
        return (
          <span key={contre}>
            {separateur}
            <span style={couleur ? { color: couleur } : undefined}>{libelle}</span>
          </span>
        );
      })}
    </>
  );
}

/**
 * La bulle d'une pastille : ce que fait l'effet, posée au-dessus du mot (ou
 * dessous, faute de place). Elle est rendue **hors** de la fiche (portail) :
 * les aperçus rognent ce qui dépasse, la bulle, elle, ne doit jamais l'être.
 * En plein écran, elle suit l'élément affiché en grand.
 */
function BulleEffet({ id, ancre, titre, description, onAncreMasquee }) {
  const bulleRef = useRef(null);
  const [position, setPosition] = useState(null);
  useLayoutEffect(() => {
    const bulle = bulleRef.current;
    if (!bulle || !ancre) return;
    const placer = (event) => {
      const cible = ancre.getBoundingClientRect();
      const boite = bulle.getBoundingClientRect();
      const largeurVue = window.innerWidth || document.documentElement.clientWidth || 1024;
      const hauteurVue = window.innerHeight || document.documentElement.clientHeight || 768;
      if (event?.type === 'scroll') {
        // Une bulle portée par un portail ne doit pas flotter sur le plateau
        // une fois sa pastille entièrement sortie de la fiche défilante.
        let masque = cible.bottom <= 0 || cible.top >= hauteurVue || cible.right <= 0 || cible.left >= largeurVue;
        for (let parent = ancre.parentElement; parent && !masque; parent = parent.parentElement) {
          const style = window.getComputedStyle(parent);
          const rect = parent.getBoundingClientRect();
          const coupe = (valeur) => /^(auto|scroll|hidden|clip)$/.test(valeur);
          masque = (coupe(style.overflowY) && (cible.bottom <= rect.top || cible.top >= rect.bottom))
            || (coupe(style.overflowX) && (cible.right <= rect.left || cible.left >= rect.right));
        }
        if (masque) { onAncreMasquee(); return; }
      }
      const marge = 8;
      const left = Math.max(marge, Math.min(cible.left + (cible.width / 2) - (boite.width / 2), largeurVue - boite.width - marge));
      const haut = cible.top - boite.height - marge;
      const bas = cible.bottom + marge;
      // Si les deux côtés manquent de place, garder la bulle dans l'écran
      // plutôt que de la laisser déborder sous une fiche en paysage.
      const dessous = haut < marge && (bas + boite.height <= hauteurVue - marge || cible.top < hauteurVue - cible.bottom);
      const top = Math.max(marge, Math.min(dessous ? bas : haut, hauteurVue - boite.height - marge));
      setPosition((ancienne) => ancienne?.left === left && ancienne?.top === top && ancienne?.dessous === dessous
        ? ancienne : { left, top, dessous });
    };
    placer();
    // Le portail est fixe : il ne suit pas spontanément le défilement d'une
    // fiche ni un changement d'orientation. Capturer aussi les scrolls internes.
    window.addEventListener('scroll', placer, true);
    window.addEventListener('resize', placer);
    return () => {
      window.removeEventListener('scroll', placer, true);
      window.removeEventListener('resize', placer);
    };
  }, [ancre, description, onAncreMasquee]);
  if (typeof document === 'undefined') return null;
  const hote = document.fullscreenElement ?? document.body;
  return createPortal(
    <span
      ref={bulleRef}
      id={id}
      role="tooltip"
      className={`rpg-pastille-bulle${position?.dessous ? ' is-dessous' : ''}`}
      style={position ? { left: `${position.left}px`, top: `${position.top}px` } : { left: '-9999px', top: '0px', visibility: 'hidden' }}
    >
      <strong>{titre}</strong>
      {description}
    </span>,
    hote,
  );
}

/**
 * Une pastille qui s'explique : survolée (ou touchée, ou atteinte au clavier),
 * elle ouvre la bulle de ce que fait son effet. Le toucher ne traverse pas :
 * il n'ouvre ni ne referme la fiche qui l'accueille.
 *
 * Le mot seul s'écrit sur la pastille : son explication reste dans la bulle.
 * Un « ? » cerclé au bout du mot — et le curseur d'aide — annoncent que la
 * description se lit au survol : l'aperçu d'une carte n'imprime plus la règle,
 * ses mots-clés sont la seule porte vers elle.
 */
export function PastilleEffet({ pastille, epuise = false, inactif = false }) {
  const id = useId();
  const ancreRef = useRef(null);
  const [survolee, setSurvolee] = useState(false);
  const [epinglee, setEpinglee] = useState(false);
  const fermerBulle = useCallback(() => { setSurvolee(false); setEpinglee(false); }, []);
  const texte = pastilleTexte(pastille);
  const explication = pastille.description ? String(pastille.description) : '';
  const ouverte = Boolean(explication) && (survolee || epinglee);
  const mentionEtat = epuise
    ? (pastille.cle === 'tenacite' ? 'déjà utilisée' : pastille.cle === 'bouclier' ? 'tombé' : 'déjà utilisé')
    : inactif ? 'Furie non active' : '';
  return (
    <span
      ref={ancreRef}
      className={`rpg-pastille${epuise ? ' is-epuisee' : ''}${inactif ? ' is-inactif' : ''}${explication ? ' rpg-pastille--explicable' : ''}${ouverte ? ' is-ouverte' : ''}`}
      role="listitem"
      tabIndex={explication ? 0 : undefined}
      aria-describedby={ouverte ? id : undefined}
      aria-label={explication
        ? `${texte}${mentionEtat ? ` — ${mentionEtat}` : ''} : ${explication}`
        : undefined}
      data-pastille={pastille.cle}
      data-effet-epuise={epuise ? 'true' : undefined}
      data-effet-inactif={inactif ? 'true' : undefined}
      data-protection-contre={pastille.contres?.length ? pastille.contres.join(' ') : undefined}
      style={styleProtectionPastille(pastille)}
      // La souris ouvre au survol ; le doigt, lui, ouvre et referme d'un toucher
      // (son survol émulé ne doit pas laisser la bulle collée).
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setSurvolee(true); }}
      onPointerLeave={(event) => { if (event.pointerType === 'mouse') { setSurvolee(false); setEpinglee(false); } }}
      onFocus={(event) => { if (event.currentTarget.matches?.(':focus-visible')) setSurvolee(true); }}
      onBlur={() => { setSurvolee(false); setEpinglee(false); }}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        event.stopPropagation();
        event.preventDefault();
        setEpinglee((valeur) => !valeur);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && ouverte) {
          event.stopPropagation();
          setSurvolee(false);
          setEpinglee(false);
        } else if (explication && (event.key === 'Enter' || event.key === ' ')) {
          // Après Échap, rouvrir sans devoir quitter puis retrouver la pastille.
          event.stopPropagation();
          event.preventDefault();
          if (ouverte) { setSurvolee(false); setEpinglee(false); }
          else setEpinglee(true);
        }
      }}
    >
      <IconePastille pastille={pastille} size={20} />
      <LibellePastille pastille={pastille} />
      {ouverte && <BulleEffet id={id} ancre={ancreRef.current} titre={<LibellePastille pastille={pastille} />} description={explication} onAncreMasquee={fermerBulle} />}
    </span>
  );
}

/**
 * Les pastilles d'une fiche : icône + libellé, dans l'ordre de lecture.
 * À poser sous la ligne de type (fiche, aperçu, catalogue, guide). Chaque
 * pastille dit ce qu'elle fait au survol — le texte imprimé de la carte
 * d'abord, le glossaire à défaut (`effetsDetailles`). `pastilles` permet de
 * passer une lecture déjà faite. Dans les aperçus, une règle déjà expliquée
 * par sa pastille n'est pas réimprimée ; les précisions inédites le restent.
 */
export function PastillesCarte({
  carte,
  pastilles: lues = null,
  className = '',
  effetsEpuises = [],
  // `null` : hors de la table, les gains conditionnels ne sont pas encore là.
  // Une preview en Furie passe explicitement la liste vide pour les réveiller.
  effetsInactifs = null,
}) {
  const pastilles = lues ?? effetsDetailles(carte).pastilles;
  const epuises = new Set(effetsEpuises ?? []);
  const inactifs = new Set(effetsInactifs ?? effetsFurieInactifs(carte));
  if (!pastilles.length) return null;
  return (
    <span
      className={`rpg-pastilles${className ? ` ${className}` : ''}`}
      role="list"
      aria-label="Mots-clés et effets"
    >
      {pastilles.map((pastille) => (
        <PastilleEffet
          key={pastille.cle}
          pastille={pastille}
          epuise={epuises.has(pastille.cle)}
          inactif={inactifs.has(pastille.cle)}
        />
      ))}
    </span>
  );
}

/** « À distance » s'imprime parmi les mots-clés sans être un effet : elle n'a de
 * pastille que là où l'on explique les mots écrits sur la carte. */
export const PASTILLE_DISTANCE = Object.freeze({
  cle: 'distance', icone: 'i-coup-rapide', label: 'À distance', valeur: null,
  description: 'Se place à l’arrière et attaque de loin. Peut viser une créature avec Envol. Seul un Défenseur peut la protéger.',
});

/** Les mots-clés d'une carte agrandie, chacun dans son encadré avec ce qu'il
 * veut dire : rien à survoler ni à toucher pour lire une définition. */
export function DefinitionsMotsCles({ pastilles, effetsEpuises = [], effetsInactifs = [] }) {
  if (!pastilles.length) return null;
  return (
    <dl className="rpg-mots-cles__liste" aria-label="Mots-clés">
      {pastilles.map((pastille) => {
        const etat = effetsEpuises.includes(pastille.cle) ? 'épuisé' : effetsInactifs.includes(pastille.cle) ? 'inactif' : null;
        return (
          <div key={pastille.cle} className={`rpg-mots-cles__encadre${etat ? ' is-eteint' : ''}`} data-mot-cle={pastille.cle}>
            <dt><IconePastille pastille={pastille.cle === 'distance' ? { ...pastille, cle: 'coupRapide' } : pastille} size={22} /><LibellePastille pastille={pastille} />{etat && <small> — {etat}</small>}</dt>
            <dd>{definitionCourtePastille(pastille)}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/** La carte dont la parade est le bouclier de lumière (la Dame aux ailes d'or). */
function estBouclierDeLumiere(carte) {
  return (carte?.effet?.type ?? carte?.arrivee?.type) === 'bouclier-lumiere';
}

/**
 * Les badges d'une face de carte : la pierre d'emblème seule, à l'intérieur
 * du cadre (`effet-icons.css`).
 * `entite` (sur la table) ajoute ses états vivants — infiltration accordée,
 * esquive courante, bouclier en place ou tombé — aux mots-clés imprimés de la
 * fiche ; `effetsEpuises` / `effetsInactifs` servent aux surfaces qui n'ont pas
 * d'entité (l'aperçu) mais savent déjà quels mots sont éteints.
 */

export function IconesCarte({ carte, entite = null, className = '', effetsEpuises = null, effetsInactifs = null, effetsActives = null }) {
  carte = rpgCarteEvolution(carte, entite);
  // La pierre Défenseur suit l'état en jeu, comme la silhouette de la carte.
  const pastilles = pastillesPourCarte(carte)
    .filter((pastille) => !estEffetPonctuel(pastille.cle))
    .filter((pastille) => pastille.cle !== 'defenseur' || !entite || estDefenseur(entite));
  const ajouter = (cle, label, valeur = null, details = {}) => {
    if (!cle || pastilles.some((pastille) => pastille.cle === cle)) return;
    pastilles.push({ cle, icone: EFFET_ICONE[cle] ?? 'i-degats', label, valeur, ...details });
  };
  if (entite) {
    if (entite.infiltration) ajouter('infiltration', 'Infiltration');
    if (entite.volDeVie) ajouter('volDeVie', 'Vol de vie');
    if (entite.envol && !carte?.envol) ajouter('envol', 'Envol');
    if (entite.coupRapide && !carte?.coupRapide) ajouter('coupRapide', 'Attaque ciblée');
    if (entite.coupCritique && !carte?.coupCritique) ajouter('coupCritique', 'Coup critique');
    if (estDefenseur(entite)) ajouter('defenseur', 'Défenseur');
    if (entite.defensePreparee) ajouter('blocage', 'Défense');
    if (entite.overkill) ajouter('overkill', 'Overkill');
    if (entite.fauchage) ajouter('fauchage', 'Fauchage');
    if (rpgPossedeEffetEsquive(entite, carte)) ajouter('esquive', 'Esquive', null);
    if (entite.contreAttaque && !carte?.contreAttaque) ajouter('contreAttaque', 'Contre-attaque');
    if (entite.bouclier) ajouter('bouclier', 'Bouclier', Number(entite.bouclier) || null);
    // Une parade prêtée (Parade de verre, Hache de la banquise) ne s'imprime
    // pas sur la fiche : une fois tombée, son icône reste — grisée — pour que
    // le joueur voie ce qu'il vient de perdre plutôt qu'un vide inexpliqué. Le
    // bouclier de lumière, lui, garde son égide dorée et sa propre lecture : il
    // ne se déguise pas en bouclier ordinaire une fois touché.
    else if (entite.bouclierEpuise === true && !estBouclierDeLumiere(carte)) {
      ajouter('bouclier', 'Bouclier');
    }
    if (entite.protection) {
      const contres = [...new Set([entite.protection?.contre].flat(Infinity).filter(Boolean))];
      const labels = { braise: 'Braise', eau: 'Eau', sable: 'Sable', neige: 'Neige', tenebres: 'Ténèbres' };
      const label = contres.length
        ? `Bouclier ${contres.map((contre) => labels[contre] ?? contre).join(' et ')}`
        : 'Bouclier';
      ajouter('protection', label, null, { contres });
    }
    if (entite.tenaciteDisponible) ajouter('tenacite', 'Tenacité');
    if (entite.degradation?.toursRestants > 0) {
      ajouter('degradationActive', 'Dégradée — subit -1/-1 au début de son tour, sans descendre sous 1 PV ni 1 de défense ; tours restants :', entite.degradation.toursRestants);
    }
    if (entite.poison?.toursRestants > 0) {
      ajouter('poisonActif', 'Empoisonnée — perd 1 PV au début de son tour ; tours restants :', entite.poison.toursRestants);
    }
  }
  // L'aperçu n'a pas d'entité : la page lui transmet les listes qu'elle a déjà
  // calculées pour ses pastilles, pour que la pierre soit éteinte au même
  // moment que le mot qu'elle ouvre.
  const epuises = new Set([...effetsEpuisesPourEntite(carte, entite), ...(effetsEpuises ?? [])]);
  const inactifs = new Set([...effetsFurieInactifs(carte, entite), ...(effetsInactifs ?? [])]);
  const colonneRef = useRef(null);
  const nombreBadges = pastilles.reduce((total, pastille) => total
    + (pastille.cle === 'protection' && pastille.contres?.length > 1 ? pastille.contres.length : 1), 0);
  useLayoutEffect(() => {
    const colonne = colonneRef.current;
    if (!colonne || !className.includes('rpg-card-icones--colonne')) return undefined;
    // Le mulligan MOBA pose ses badges à côté de la face, dans son wrapper.
    const cadre = colonne.closest('.rpg-card, .rpg-hand__card, .rpg-mulligan__card, .rpg-hover-card-preview__face, .rpg-card-catalogue__art, .rpg-atelier__carte-art, .moba__mulligan-item');
    // Sur un écu, les pierres s'arrêtent au-dessus des chiffres ; au-delà de
    // trois, elles passent sur deux colonnes plutôt que de les recouvrir.
    const face = [...(colonne.parentElement?.children ?? [])].find((enfant) => enfant.classList.contains('rpg-face-moderne'));
    const ecu = face?.dataset.forme === 'ecu';
    const double = ecu && nombreBadges > 3;
    colonne.classList.toggle('is-ecu-double', double);
    if (!cadre) return undefined;
    const carteMoba = colonne.closest('.moba__real-slot .rpg-card');
    const nettoyer = () => {
      colonne.classList.remove('is-moba-compact-overflow');
      for (const propriete of ['--moba-effect-size', '--moba-effect-columns', '--moba-effect-rows', '--rpg-plaque-taille', 'top', 'gap']) {
        colonne.style.removeProperty(propriete);
      }
    };
    const recalculer = () => {
      nettoyer();
      const hauteurLibre = cadre.clientHeight - (ecu ? cadre.clientWidth * .47 : 0);
      // Le MOBA compact garde sa grille à deux colonnes quand elle est utile.
      if (carteMoba && !ecu && nombreBadges > 3 && window.matchMedia?.('(max-width: 700px), (hover: none) and (pointer: coarse)').matches) {
        const taille = tailleBadgesMoba(colonne, carteMoba);
        // Si un repère occupe presque toute la face, le calcul commun peut
        // remonter la colonne au lieu de la laisser déborder sous le cadre.
        const tailleMoba = taille && cadre.clientWidth > 0
          ? Math.min(taille.taille, Math.floor(cadre.clientWidth * .26 * 100) / 100)
          : taille?.taille;
        if (taille !== null && (cadre.clientHeight === 0 || colonne.offsetTop + taille.lignes * tailleMoba <= cadre.clientHeight - 2)) {
          colonne.style.setProperty('--moba-effect-size', `${tailleMoba}px`);
          colonne.style.setProperty('--moba-effect-columns', taille.colonnes);
          colonne.style.setProperty('--moba-effect-rows', taille.lignes);
          colonne.classList.add('is-moba-compact-overflow');
          return;
        }
      }
      const badges = [...colonne.children].filter((badge) => badge.offsetHeight > 0);
      if (!badges.length) return;
      // Une face paysage a la hauteur d'une carte 4:5 normale. La largeur
      // du bloc ne doit pas augmenter la taille maximale de ses pierres.
      const largeurReference = largeurReferenceBadges({
        largeur: cadre.clientWidth,
        hauteurExterieure: cadre.offsetHeight,
        bordures: cadre.offsetWidth - cadre.clientWidth,
        paysage: cadre.matches('.rpg-card[data-largeur-cases]'),
      });
      const tailleSouhaitee = double ? Math.min(badges[0].offsetHeight, cadre.clientWidth * .18) : badges[0].offsetHeight;
      const ajustement = ajustementIconesCarte({
        largeur: largeurReference,
        hauteur: hauteurLibre,
        haut: colonne.offsetTop,
        taille: tailleSouhaitee,
        nombre: double ? Math.ceil(badges.length / 2) : badges.length,
        espace: parseFloat(window.getComputedStyle(colonne).rowGap) || 0,
      });
      if (!ajustement) {
        if (double) colonne.style.setProperty('--rpg-plaque-taille', `${tailleSouhaitee}px`);
        return;
      }
      colonne.style.setProperty('--rpg-plaque-taille', `${ajustement.taille}px`);
      colonne.style.top = `${ajustement.haut}px`;
      colonne.style.gap = `${ajustement.espace}px`;
    };
    recalculer();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(recalculer) : null;
    observer?.observe(cadre);
    window.addEventListener('resize', recalculer);
    return () => { observer?.disconnect(); window.removeEventListener('resize', recalculer); nettoyer(); };
  }, [nombreBadges, className, entite?.id, estDefenseur(entite ?? carte)]);
  const texteBadge = (pastille) => (
    `${pastilleTexte(pastille)}${epuises.has(pastille.cle)
      ? (pastille.cle === 'tenacite' ? ' (déjà utilisée)' : ' (tombé)')
      : inactifs.has(pastille.cle) ? ' (Furie non active)' : ''}`
  );
  if (!pastilles.length) return null;
  const rendreBadge = (pastilleBadge, key) => (
    <span
      key={`${key}-${effetsActives?.[pastilleBadge.cle] ?? 0}`}
      className={`rpg-card-icone${effetsActives?.[pastilleBadge.cle] ? ' is-defense-active' : ''}${epuises.has(pastilleBadge.cle) ? ' is-epuisee' : ''}${inactifs.has(pastilleBadge.cle) ? ' is-inactif' : ''}`}
      data-effet={pastilleBadge.cle}
      data-effet-epuise={epuises.has(pastilleBadge.cle) ? 'true' : undefined}
      data-effet-inactif={inactifs.has(pastilleBadge.cle) ? 'true' : undefined}
      data-protection-contre={pastilleBadge.contres?.length ? pastilleBadge.contres.join(' ') : undefined}
      style={styleProtectionPastille(pastilleBadge)}
    >
      <IconePastille pastille={pastilleBadge} size={18} />
      {pastilleBadge.valeur != null && !pastilleBadge.valeurMasquee && <small>{pastilleBadge.valeur}</small>}
    </span>
  );
  return (
    <span
      ref={colonneRef}
      className={`rpg-card-icones${className ? ` ${className}` : ''}`}
      aria-label={`Effets : ${pastilles.map(texteBadge).join(', ')}`}
    >
      {pastilles.flatMap((pastille) => (
        pastille.cle === 'protection' && pastille.contres?.length > 1
          // Deux éléments, deux cercles : chacun porte sa propre couleur.
          ? pastille.contres.map((contre) => rendreBadge(
            { ...pastille, contres: [contre] },
            `${pastille.cle}-${contre}`,
          ))
          : [rendreBadge(pastille, pastille.cle)]
      ))}
    </span>
  );
}

/** L'icône qui précède une ligne de règle (ou rien, si la ligne n'en porte pas). */
export function IconeLigneRegle({ carte, ligne, epuise = false }) {
  const cle = iconePourLigne(carte, ligne);
  if (!cle) return null;
  const classeIcone = `rpg-effet-icone--ligne${epuise ? ' is-epuisee' : ''}`;
  if (cle === 'protection') {
    const contres = couleursProtectionCarte(carte);
    if (contres.length) {
      return (
        <span className="rpg-protection-icones rpg-protection-icones--ligne">
          {contres.map((contre) => {
            const couleur = couleurProtection(contre);
            return (
              <EffetIcone
                key={contre}
                cle="protection"
                size={18}
                className={classeIcone}
                protectionContre={contre}
                style={couleur ? { color: couleur } : undefined}
              />
            );
          })}
        </span>
      );
    }
  }
  return <EffetIcone cle={cle} size={18} className={classeIcone} />;
}
