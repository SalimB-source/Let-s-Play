import { familleCarteAtelier, normaliserRechercheAtelier } from './rpgAtelierLecture.js';
import { equipementRetire } from './rpgEquipementsRetires.js';
import RpgCadreCarte from './RpgCadreCarte.jsx';
import RpgElementCarte from './RpgElementCarte.jsx';
import { cardArt } from './rpgCardArt.js';
import { cardArtEcrite } from './rpgCardArtEcrite.js';
/**
 * L'atelier de création et d'édition de deck — `src/games/RpgDeckAtelier.jsx`
 * ----------------------------------------------------------------------------
 * L'atelier couvre tout l'écran du jeu : la collection et le deck, rien d'autre.
 *
 *  - Ordinateur, tablette couchée et téléphone couché : la collection à gauche,
 *    le deck à droite, toujours visible.
 *  - Téléphone debout : une vue à la fois. La barre du bas montre les cartes déjà
 *    prises et passe de la collection au deck ; les deux gardent leur défilement.
 *
 * Toucher une carte ouvre sa fiche. Les commandes vivent sous la carte, jamais
 * sur l'illustration : « Ajouter », puis « − 1/2 + ». « Compléter » remplit les
 * places restantes sans retirer une carte du joueur.
 *
 * La collection ne montre au départ que les cartes utilisables : possédées, et
 * compatibles avec les deux éléments du deck. « Voir tout » lève cette limite.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  RPG_DUEL_CARDS,
  RPG_ELEMENTS,
  cardById,
  cardColorCost,
  cardColors,
  cardCopyLimit,
  cardCost,
  cardFrameClass,
  cardFrameColor,
  cardMotifClass,
  cardTypeLine,
  carteJouableSansTerrain,
} from './rpgCards.js';
import { classeBouclier } from './rpgBouclier.js';
import { carteReveleePar, plafondVisible } from './rpgCollection.js';
import { suggestionsNomsDeck } from './rpgDeckAuto.js';
import {
  RPG_COURBE_PALIERS,
  RPG_DECK_NOM_MAX,
  RPG_DECK_TAILLE,
  compteExemplaires,
  courbeDeMana,
  nouvelIdDeckMaison,
  peutAjouterCarte,
  repartitionCouleurs,
  rpgValiderDeckMaison,
} from './rpgDeckBuilder.js';
import { ElementEmblem } from './rpgEmblemes.jsx';
import { rpgStructureDuDeck } from './rpgStructuresNiveaux.js';
import { RpgChoixStructure } from './RpgStructureNiveau.jsx';

const GLYPHS = { braise: '🔥', eau: '💧', sable: '⏳', neige: '❄️', tenebres: '💀', neutre: '◇' };
const COULEUR_LABELS = { braise: 'Braise', eau: 'Eau', sable: 'Sable', neige: 'Neige', tenebres: 'Ténèbres' };
const RARETE_ORDRE = { commune: 0, inhabituelle: 1, rare: 2, mythique: 3 };

/** Les familles d’un deck de duel pour l’affichage groupé optionnel. */
const GROUPES = [
  { id: 'creature', titre: 'Créatures', accepte: (c) => ['creature', 'hero'].includes(familleCarteAtelier(c)) },
  { id: 'magie', titre: 'Magies', accepte: (c) => familleCarteAtelier(c) === 'magie' },
  { id: 'arme', titre: 'Armes', accepte: (c) => familleCarteAtelier(c) === 'arme' },
  { id: 'site', titre: 'Sites légendaires', accepte: (c) => familleCarteAtelier(c) === 'site' },
];

const TYPES_FILTRE = [
  { id: 'tous', label: 'Tous' },
  ...[['creature', 'Créatures'], ['hero', 'Héros'],
    ['site', 'Sites'], ['magie', 'Magies'], ['arme', 'Armes']]
    .map(([id, label]) => ({ id, label, test: (c) => familleCarteAtelier(c) === id })),
];

const RARETES_FILTRE = [
  { id: 'toutes', label: 'Toutes' },
  { id: 'commune', label: 'Communes' },
  { id: 'inhabituelle', label: 'Inhabituelles' },
  { id: 'rare', label: 'Rares' },
  { id: 'mythique', label: 'Mythiques' },
];

const TRIS = [
  { id: 'cout', label: 'Coût ↑' },
  { id: 'cout-desc', label: 'Coût ↓' },
  { id: 'nom', label: 'Nom A→Z' },
  { id: 'rarete', label: 'Rareté' },
];

/**
 * Médaillon de coût, posé en haut à droite
 * des cartes de la collection et à l'extrémité droite des barres du deck.
 */
function Cout({ carte }) {
  if (carte.cost == null) return null;
  const exigences = Object.entries(cardColorCost(carte)).map(([couleur, n]) => `${n} ${COULEUR_LABELS[couleur] ?? couleur}`).join(' et ');
  const couleurs = cardColors(carte);
  const modificateur = couleurs.length > 1
    ? 'hybride'
    : (couleurs[0] ?? 'neutre');
  return (
    <span
      className={`rpg-atelier__cout rpg-atelier__cout--${modificateur}`}
      aria-label={`Coût ${cardCost(carte)} or${exigences ? `, dont ${exigences}` : ''}`}
    >
      <b>{cardCost(carte)}</b>
    </span>
  );
}

function trierCatalogue(liste, tri) {
  return [...liste].sort((a, b) => {
    if (tri === 'nom') return a.name.localeCompare(b.name, 'fr');
    if (tri === 'rarete') {
      const ecart = (RARETE_ORDRE[b.rarity] ?? 0) - (RARETE_ORDRE[a.rarity] ?? 0);
      if (ecart !== 0) return ecart;
    }
    if (tri === 'cout-desc') {
      const ecart = (cardCost(b) ?? -1) - (cardCost(a) ?? -1);
      if (ecart !== 0) return ecart;
      return a.name.localeCompare(b.name, 'fr');
    }
    const ecartCout = (cardCost(a) ?? Infinity) - (cardCost(b) ?? Infinity);
    if (ecartCout !== 0) return ecartCout;
    return a.name.localeCompare(b.name, 'fr');
  });
}

function memeRecette(a, b) {
  if (a.length !== b.length) return false;
  const triA = [...a].sort();
  const triB = [...b].sort();
  return triA.every((id, i) => id === triB[i]);
}

/** Une seule vue à la fois : téléphone debout, ou fenêtre très étroite. Même seuil que la feuille de style. */
const UNE_VUE = '(max-width: 560px), (max-width: 900px) and (orientation: portrait)';

export function RpgDeckAtelier({
  deckInitial = null,
  nomInitial = 'Deck maison',
  nomParDefaut = null,
  cardIdsInitiaux = null,
  boxArtInitial = '',
  structureInitiale = null,
  couleursInitiales = [],
  vueInitiale = 'cartes',
  neuf = false,
  collection = [],
  exemplaires = null,
  artUrl,
  renderCatalogueFace = null,
  onOpenCardPreview = null,
  completer = null,
  onEnregistrer,
  onAnnuler,
  onSupprimer = null,
  surSfx = () => {},
}) {
  const libelleDefaut = nomParDefaut ?? nomInitial ?? 'Deck maison';

  const idsDepart = useMemo(
    () => (deckInitial?.cardIds ? [...deckInitial.cardIds] : (cardIdsInitiaux ? [...cardIdsInitiaux] : [])),
    // Le point de départ est figé à l'ouverture : il sert à savoir si le deck a changé.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deckInitial],
  );
  const nomDepart = deckInitial?.nom ?? libelleDefaut;
  const boxArtDepart = deckInitial?.boxArt ?? boxArtInitial ?? '';
  // Sans choix, la Structure suit l'élément principal des cartes du deck.
  const structureDepart = deckInitial?.structureId ?? structureInitiale;

  const [nom, setNom] = useState(nomDepart);
  const [nomTouche, setNomTouche] = useState(() => Boolean(deckInitial?.nom));
  const [cardIds, setCardIds] = useState(idsDepart);
  const [boxArt, setBoxArt] = useState(boxArtDepart);
  const [structureChoisie, setStructureChoisie] = useState(structureDepart);

  // Filtres de la collection.
  const [couleursActives, setCouleursActives] = useState(() => new Set(couleursInitiales));
  const [typeFiltre, setTypeFiltre] = useState('tous');
  const [coutsActifs, setCoutsActifs] = useState(() => new Set());
  const [rareteFiltre, setRareteFiltre] = useState('toutes');
  const [voirTout, setVoirTout] = useState(() => collection.length === 0);
  const [recherche, setRecherche] = useState('');
  const [rechercheOuverte, setRechercheOuverte] = useState(false);
  const [tri, setTri] = useState('cout');
  const [filtresOuverts, setFiltresOuverts] = useState(false);

  // Vue du téléphone debout, avec le défilement de chaque liste.
  const [estMobile, setEstMobile] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const requete = window.matchMedia(UNE_VUE);
    const actualiser = () => setEstMobile(requete.matches);
    actualiser();
    requete.addEventListener?.('change', actualiser);
    return () => requete.removeEventListener?.('change', actualiser);
  }, []);
  const [vueMobile, setVueMobile] = useState(vueInitiale);
  const cartesRef = useRef(null);
  const listeDeckRef = useRef(null);
  const defilements = useRef({ cartes: 0, deck: 0 });
  const changerVueMobile = (vue) => {
    if (vue === vueMobile) return;
    defilements.current[vueMobile] = (vueMobile === 'cartes' ? cartesRef : listeDeckRef).current?.scrollTop ?? 0;
    surSfx('menu');
    setFiltresOuverts(false);
    setVueMobile(vue);
  };
  useEffect(() => {
    const ref = vueMobile === 'cartes' ? cartesRef : listeDeckRef;
    if (ref.current) ref.current.scrollTop = defilements.current[vueMobile];
  }, [vueMobile]);

  // Message bref, posé au-dessus des listes ; il s'efface seul.
  const [statut, setStatut] = useState('');
  useEffect(() => {
    if (!statut) return undefined;
    const minuteur = setTimeout(() => setStatut(''), 4500);
    return () => clearTimeout(minuteur);
  }, [statut]);

  const [confirmerSuppression, setConfirmerSuppression] = useState(false);
  const [confirmerVider, setConfirmerVider] = useState(false);

  // Fenêtre ouverte par-dessus l'atelier : 'nommage', 'quitter' ou aucune.
  const [fenetre, setFenetre] = useState(null);
  const [nomPropose, setNomPropose] = useState('');
  const [erreur, setErreur] = useState('');
  const fenetreRef = useRef(null);
  const retourFocus = useRef(null);
  const ouvrirFenetre = (id) => {
    retourFocus.current = document.activeElement;
    setErreur('');
    setFenetre(id);
  };
  const fermerFenetre = useCallback(() => setFenetre(null), []);
  useEffect(() => {
    if (fenetre) fenetreRef.current?.querySelector('input, button')?.focus();
    else if (retourFocus.current) { retourFocus.current.focus?.(); retourFocus.current = null; }
  }, [fenetre]);
  const clavierFenetre = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      fermerFenetre();
    }
    if (event.key !== 'Tab') return;
    const cibles = [...event.currentTarget.querySelectorAll('input:not(:disabled), button:not(:disabled)')];
    const premier = cibles[0];
    const dernier = cibles.at(-1);
    if (event.shiftKey && document.activeElement === premier) {
      event.preventDefault();
      dernier?.focus();
    } else if (!event.shiftKey && document.activeElement === dernier) {
      event.preventDefault();
      premier?.focus();
    }
  };

  const collectionSet = useMemo(() => new Set(collection), [collection]);
  const compte = useMemo(() => compteExemplaires(cardIds), [cardIds]);
  const validation = useMemo(() => rpgValiderDeckMaison(cardIds, collection, exemplaires), [cardIds, collection, exemplaires]);
  const courbe = useMemo(() => courbeDeMana(cardIds), [cardIds]);
  const couleursDeck = useMemo(() => repartitionCouleurs(cardIds), [cardIds]);
  const manquantes = RPG_DECK_TAILLE - cardIds.length;
  // Un deck plein n'éteint pas les « + » : ils disent alors quoi faire.
  const plein = manquantes <= 0;

  const sale = useMemo(() => {
    const nomCompare = (nom.trim() || libelleDefaut);
    const nomOrigine = (nomDepart.trim() || libelleDefaut);
    return nomCompare !== nomOrigine || boxArt !== boxArtDepart
      || structureChoisie !== structureDepart || !memeRecette(cardIds, idsDepart);
  }, [nom, libelleDefaut, nomDepart, boxArt, boxArtDepart, structureChoisie, structureDepart, cardIds, idsDepart]);

  const basculerDansSet = (setter, valeur) => {
    surSfx('menu');
    setter((actuel) => {
      const suivant = new Set(actuel);
      if (suivant.has(valeur)) suivant.delete(valeur);
      else suivant.add(valeur);
      return suivant;
    });
  };

  const reinitialiserFiltres = () => {
    surSfx('annuler');
    setCouleursActives(new Set());
    setTypeFiltre('tous');
    setCoutsActifs(new Set());
    setRareteFiltre('toutes');
    setVoirTout(false);
    setRecherche('');
    setTri('cout');
  };

  const nombreFiltres = coutsActifs.size
    + (typeFiltre !== 'tous' ? 1 : 0)
    + (rareteFiltre !== 'toutes' ? 1 : 0)
    + (tri !== 'cout' ? 1 : 0)
    + (voirTout ? 1 : 0);
  const filtresActifs = nombreFiltres > 0 || couleursActives.size > 0 || recherche.trim() !== '';

  const cartesCatalogue = useMemo(() => RPG_DUEL_CARDS.filter(carteJouableSansTerrain), []);
  // Une famille sans carte dans le catalogue n’a pas de bouton.
  const typesPresents = useMemo(() => TYPES_FILTRE.filter(({ test }) => !test || cartesCatalogue.some(test)), [cartesCatalogue]);

  // Un deck accepte deux éléments. Quand il les a, les cartes d'un troisième
  // sortent de la grille, sauf si le joueur demande cet élément.
  const identite = useMemo(() => {
    const siennes = couleursDeck.map(({ couleur }) => couleur);
    return siennes.length === 2 && [...couleursActives].every((couleur) => siennes.includes(couleur)) ? siennes : null;
  }, [couleursDeck, couleursActives]);

  const cartesFiltrees = useMemo(() => {
    const requete = normaliserRechercheAtelier(recherche);
    const specType = TYPES_FILTRE.find((entree) => entree.id === typeFiltre);
    const retenues = cartesCatalogue.filter((carte) => {
      const couleurs = cardColors(carte);
      if (!voirTout) {
        if (!collectionSet.has(carte.id)) return false;
        if (identite && !couleurs.every((couleur) => identite.includes(couleur))) return false;
      }
      if (couleursActives.size > 0) {
        if (!couleurs.some((couleur) => couleursActives.has(couleur))) return false;
        // Deux éléments choisis : seulement les cartes qui tiennent dans ce duo.
        if (couleursActives.size === 2 && !couleurs.every((couleur) => couleursActives.has(couleur))) return false;
      }
      if (specType?.test && !specType.test(carte)) return false;
      if (coutsActifs.size > 0) {
        const cout = cardCost(carte);
        if (cout == null) return false;
        if (!coutsActifs.has(cout >= 7 ? 7 : cout)) return false;
      }
      if (rareteFiltre !== 'toutes' && carte.rarity !== rareteFiltre) return false;
      if (requete) {
        const texte = normaliserRechercheAtelier(`${carte.name} ${cardTypeLine(carte)} ${carte.text ?? ''}`);
        if (!texte.includes(requete)) return false;
      }
      return true;
    });
    return trierCatalogue(retenues, tri);
  }, [cartesCatalogue, collectionSet, voirTout, identite, couleursActives, typeFiltre, coutsActifs, rareteFiltre, recherche, tri]);

  const entreesDeck = useMemo(() => {
    const entrees = [];
    for (const [id, nombre] of compte) {
      const carte = cardById(id);
      if (carte) entrees.push({ carte, nombre });
    }
    return entrees.sort((a, b) => (cardCost(a.carte) ?? Infinity) - (cardCost(b.carte) ?? Infinity) || a.carte.name.localeCompare(b.carte.name, 'fr'));
  }, [compte]);

  // Le deck se lit par familles, chacune triée par coût.
  const deckParGroupe = useMemo(() => {
    const groupes = GROUPES.map((groupe) => ({ ...groupe, entrees: entreesDeck.filter(({ carte }) => groupe.accepte(carte)) }));
    const rangees = new Set(groupes.flatMap(({ entrees }) => entrees));
    const autres = entreesDeck.filter((entree) => !rangees.has(entree));
    return [...groupes, { id: 'autre', titre: 'À remplacer', entrees: autres }]
      .filter(({ entrees }) => entrees.length)
      .map((groupe) => ({ ...groupe, total: groupe.entrees.reduce((somme, { nombre }) => somme + nombre, 0) }));
  }, [entreesDeck]);

  const emblemeEffectif = (boxArt && cardById(boxArt) ? boxArt : null) ?? entreesDeck[0]?.carte.id ?? null;

  const ajouter = (carte) => {
    const avis = peutAjouterCarte(carte.id, cardIds, collection, exemplaires);
    if (!avis.ok) {
      surSfx('erreur');
      setStatut(plein ? 'Deck plein : retirez une carte pour en ajouter une autre.' : avis.raison);
      return;
    }
    surSfx('pioche');
    setConfirmerVider(false);
    const couleurs = new Set([...couleursDeck.map(({ couleur }) => couleur), ...cardColors(carte)]);
    setStatut(couleurs.size > 2 && couleursDeck.length <= 2
      ? 'Troisième élément : un deck en accepte deux au plus.'
      : '');
    setCardIds((ids) => [...ids, carte.id]);
  };

  const retirerUne = (cardId) => {
    surSfx('menu');
    setStatut('');
    setCardIds((ids) => {
      const index = ids.lastIndexOf(cardId);
      return index < 0 ? ids : [...ids.slice(0, index), ...ids.slice(index + 1)];
    });
  };

  const completerLeDeck = () => {
    const resultat = completer(cardIds, [...couleursActives]);
    const ajoutees = resultat.cardIds.length - cardIds.length;
    if (!ajoutees) {
      surSfx('erreur');
      setStatut(couleursDeck.length > 2
        ? 'Retirez d’abord un élément : un deck en accepte deux au plus.'
        : 'Aucune autre carte de votre collection ne va avec ce deck.');
      return;
    }
    surSfx('apparition');
    setCardIds(resultat.cardIds);
    const reste = RPG_DECK_TAILLE - resultat.cardIds.length;
    setStatut(`${ajoutees} carte${ajoutees > 1 ? 's' : ''} ajoutée${ajoutees > 1 ? 's' : ''}.${reste > 0 ? ` Il en manque ${reste} dans votre collection.` : ''}`);
    if (estMobile) changerVueMobile('deck');
  };

  const viderDeck = () => {
    if (!cardIds.length) return;
    if (!confirmerVider) {
      surSfx('menu');
      setConfirmerVider(true);
      return;
    }
    surSfx('annuler');
    setCardIds([]);
    setBoxArt('');
    setConfirmerVider(false);
    if (estMobile) changerVueMobile('cartes');
  };

  const suggestions = useMemo(
    () => suggestionsNomsDeck(cardIds, { cartes: cartesCatalogue }),
    [cardIds, cartesCatalogue],
  );

  const enregistrer = (retenu) => {
    const resultat = onEnregistrer({
      id: deckInitial?.id ?? nouvelIdDeckMaison(),
      creeLe: deckInitial?.creeLe,
      nom: retenu,
      cardIds,
      boxArt: boxArt && cardIds.includes(boxArt) ? boxArt : null,
      structureId: structureChoisie,
    });
    if (resultat?.ok === false) {
      const raison = resultat.raison || 'Enregistrement impossible.';
      surSfx('erreur');
      setErreur(raison);
      setStatut(raison);
      return;
    }
    surSfx('apparition');
    setFenetre(null);
  };

  // Un deck qui a déjà son nom s'enregistre d'un seul geste ; un nouveau deck
  // passe par les propositions de noms.
  const demanderEnregistrement = () => {
    if (nomTouche && nom.trim()) {
      enregistrer(nom.trim());
      return;
    }
    surSfx('menu');
    setNomPropose(suggestions[0] || libelleDefaut);
    ouvrirFenetre('nommage');
  };
  const confirmerNom = () => enregistrer(nomPropose.trim() || suggestions[0] || libelleDefaut);

  const demanderFermeture = () => {
    // Un deck composé par le jeu et jamais enregistré se perdrait aussi.
    if (sale || neuf) {
      surSfx('menu');
      ouvrirFenetre('quitter');
      return;
    }
    surSfx('annuler');
    onAnnuler();
  };

  const supprimer = () => {
    if (!confirmerSuppression) {
      surSfx('menu');
      setConfirmerSuppression(true);
      return;
    }
    surSfx('defaite');
    onSupprimer(deckInitial.id);
  };

  const libelleSauver = validation.ok ? 'Enregistrer' : 'Enregistrer le brouillon';
  const maxCourbe = Math.max(1, courbe.max);
  const resumeCourbe = courbe.paliers.map((palier) => `${palier.label} or : ${palier.nombre}`).join(', ');

  const champNom = (
    <input
      className="rpg-atelier__nom"
      type="text"
      value={nom}
      maxLength={RPG_DECK_NOM_MAX}
      placeholder={libelleDefaut}
      aria-label="Nom du deck"
      onChange={(event) => { setNom(event.target.value); setNomTouche(true); }}
    />
  );
  const boutonRetour = (
    <button type="button" className="rpg-atelier__retour" aria-label="Fermer l’atelier" title="Retour aux decks" onClick={demanderFermeture}>
      <span aria-hidden="true">←</span>
    </button>
  );
  const boutonCompleter = completer && manquantes > 0 && (
    <button type="button" className="rpg-atelier__secondaire rpg-atelier__completer" onClick={completerLeDeck}
      disabled={!cardIds.length && !couleursActives.size}
      title={!cardIds.length && !couleursActives.size ? 'Ajoutez une carte ou choisissez un élément d’abord' : 'Remplir les places restantes avec votre collection'}>
      Compléter
    </button>
  );
  const jauge = (
    <span className={`rpg-atelier__total${manquantes === 0 ? ' is-full' : manquantes < 0 ? ' is-over' : ''}`}>
      <span><b>{cardIds.length}</b> / {RPG_DECK_TAILLE}<span className="rpg-atelier__total-mot"> cartes</span></span>
      <i aria-hidden="true"><i style={{ width: `${Math.min(100, Math.round((cardIds.length / RPG_DECK_TAILLE) * 100))}%` }} /></i>
    </span>
  );

  const rendreLigneDeck = ({ carte, nombre }) => {
    const ajout = peutAjouterCarte(carte.id, cardIds, collection, exemplaires);
    return (
      <li key={carte.id} className="rpg-atelier__ligne" data-card-id={carte.id} style={{ '--frame': cardFrameColor(carte) }}>
        <button type="button" className="rpg-atelier__ligne-ouvrir" aria-label={`Voir ${carte.name}`} onClick={() => onOpenCardPreview?.(carte)}>
          {artUrl && <img src={artUrl(carte.id)} alt="" loading="lazy" />}
          <Cout carte={carte} />
          <span className="rpg-atelier__ligne-nom">
            <strong>{carte.name}</strong>
            {equipementRetire(carte.id) && <small>Retiré du jeu · à remplacer</small>}
          </span>
        </button>
        <span className="rpg-atelier__ligne-compte">
          <button type="button" onClick={() => retirerUne(carte.id)} aria-label={`Retirer un exemplaire de ${carte.name}`}>−</button>
          <b className="rpg-atelier__ligne-qte" aria-label={`${nombre} exemplaire${nombre > 1 ? 's' : ''}`}>{nombre}</b>
          <button type="button" disabled={!ajout.ok && !plein} aria-disabled={!ajout.ok || undefined} title={ajout.ok ? undefined : ajout.raison}
            onClick={() => ajouter(carte)} aria-label={`Ajouter un exemplaire de ${carte.name}`}>+</button>
        </span>
      </li>
    );
  };

  const rendreCarte = (carte) => {
    const possedee = collectionSet.has(carte.id);
    const dansLeDeck = compte.get(carte.id) ?? 0;
    const limite = possedee ? plafondVisible(collection, carte.id, exemplaires) : 0;
    const avis = peutAjouterCarte(carte.id, cardIds, collection, exemplaires);
    const auPlafond = possedee && limite > 0 && dansLeDeck >= limite;
    const origineInfo = !possedee ? carteReveleePar(carte.id) : null;
    const origine = origineInfo
      ? (typeof origineInfo === 'string' ? origineInfo : (origineInfo.etage || origineInfo.tour || 'Histoire'))
      : null;
    const classes = [
      'rpg-atelier__carte',
      'rpg-card-catalogue__card',
      !possedee && 'is-locked',
      dansLeDeck > 0 && 'is-picked',
      auPlafond && 'is-full',
    ].filter(Boolean).join(' ');
    return (
      <li key={carte.id} className={classes} data-card-id={carte.id}
        style={{ '--frame': cardFrameColor(carte), '--rpg-frame-color': cardFrameColor(carte) }}>
        <span className={`rpg-atelier__carte-art rpg-card-catalogue__art ${cardFrameClass(carte)} ${cardMotifClass(carte)} ${classeBouclier(carte)}`}>
          {renderCatalogueFace
            ? renderCatalogueFace(carte, { exemplaires: limite, verrouillee: !possedee })
            : <><img className="rpg-art-ecrit" src={cardArtEcrite(carte, artUrl?.(carte.id) ?? cardArt(carte.id))} alt={`Illustration de ${carte.name}`} loading="lazy" /><RpgCadreCarte carte={carte} /><Cout carte={carte} /><RpgElementCarte carte={carte} /></>}
          <button
            type="button"
            className="rpg-atelier__carte-ouvrir rpg-card-catalogue__ouvrir"
            aria-label={`Agrandir ${carte.name}${!possedee ? ', carte verrouillée' : ''}${dansLeDeck > 0 ? `, ${dansLeDeck} exemplaire${dansLeDeck > 1 ? 's' : ''} dans le deck` : ''}`}
            onClick={() => onOpenCardPreview?.(carte)}
          />
        </span>
        <span className="rpg-atelier__carte-commandes">
          {dansLeDeck > 0 && (
            <>
              <button type="button" className="rpg-atelier__carte-retrait" aria-label={`Retirer un exemplaire de ${carte.name}`}
                onClick={() => retirerUne(carte.id)}>−</button>
              <b className="rpg-atelier__carte-nombre" aria-hidden="true">{dansLeDeck}/{limite || cardCopyLimit(carte)}</b>
            </>
          )}
          <button
            type="button"
            className="rpg-atelier__carte-ajout"
            disabled={!possedee || auPlafond || (!avis.ok && !plein)}
            aria-disabled={!avis.ok || undefined}
            title={avis.ok ? undefined : (origine ? `Verrouillée · ${origine}` : avis.raison)}
            aria-label={`Ajouter un exemplaire de ${carte.name}`}
            onClick={() => ajouter(carte)}
          >
            {dansLeDeck > 0 ? '+' : possedee ? 'Ajouter' : 'Verrouillée'}
          </button>
        </span>
      </li>
    );
  };

  const choix = (entrees, valeur, choisir) => entrees.map((entree) => (
    <button key={entree.id} type="button" className={`rpg-atelier__toggle${valeur === entree.id ? ' is-on' : ''}`}
      aria-pressed={valeur === entree.id} onClick={() => { surSfx('menu'); choisir(entree.id); }}>
      {entree.label}
    </button>
  ));

  return (
    <section className="rpg-atelier" aria-label="Atelier de création de deck" data-mobile-view={vueMobile}>
      <header className="rpg-atelier__tete">
        {boutonRetour}
        {champNom}
        {jauge}
        <button type="button" className={`rpg-atelier__principal rpg-atelier__mobile-sauver${validation.ok ? ' is-ready' : ''}`}
          disabled={!cardIds.length} aria-label={libelleSauver} onClick={demanderEnregistrement}>
          {validation.ok ? 'Enregistrer' : 'Brouillon'}
        </button>
      </header>

      <div className="rpg-atelier__panneaux" inert={fenetre ? true : undefined}>
        <div id="rpg-atelier-biblio" className="rpg-atelier__biblio" aria-label="Bibliothèque des cartes">
          <div className="rpg-atelier__toolbar" role="region" aria-label="Filtres de la collection">
            {boutonRetour}
            <div className="rpg-atelier__toggles--couleurs" role="group" aria-label="Filtrer par élément">
              {RPG_ELEMENTS.map((couleur) => (
                <button
                  key={couleur}
                  type="button"
                  className={`rpg-atelier__toggle rpg-atelier__toggle--pip rpg-atelier__toggle--${couleur}${couleursActives.has(couleur) ? ' is-on' : ''}`}
                  aria-pressed={couleursActives.has(couleur)}
                  aria-label={`Couleur ${COULEUR_LABELS[couleur]}`}
                  title={COULEUR_LABELS[couleur]}
                  data-glyphe={GLYPHS[couleur]}
                  onClick={() => basculerDansSet(setCouleursActives, couleur)}
                >
                  <ElementEmblem element={couleur} />
                </button>
              ))}
            </div>
            <button type="button" className={`rpg-atelier__toggle rpg-atelier__toggle--recherche${rechercheOuverte || recherche ? ' is-on' : ''}`}
              aria-label="Rechercher une carte" aria-expanded={rechercheOuverte} aria-controls="rpg-atelier-recherche"
              onClick={() => { surSfx('menu'); if (rechercheOuverte) setRecherche(''); setRechercheOuverte((ouverte) => !ouverte); }}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
            </button>
            <label id="rpg-atelier-recherche" className={`rpg-atelier__search${rechercheOuverte ? ' is-open' : ''}`}>
              <span className="sr-only">Rechercher une carte</span>
              <input type="search" value={recherche} placeholder="Nom, type ou effet"
                onChange={(event) => setRecherche(event.target.value)} />
              {recherche && (
                <button type="button" className="rpg-atelier__search-clear" onClick={() => setRecherche('')} aria-label="Effacer la recherche">✕</button>
              )}
            </label>
            <button
              type="button"
              className={`rpg-atelier__toggle rpg-atelier__toggle--filtres${(filtresOuverts || nombreFiltres > 0) ? ' is-on' : ''}`}
              aria-expanded={filtresOuverts}
              aria-controls="rpg-atelier-filtres-avances"
              onClick={() => { surSfx('menu'); setFiltresOuverts((ouvert) => !ouvert); }}
            >
              Filtres{nombreFiltres > 0 ? ` (${nombreFiltres})` : ''}
            </button>
          </div>

          {filtresOuverts && (
            <div id="rpg-atelier-filtres-avances" className="rpg-atelier__filtres-avances" role="region" aria-label="Filtres avancés">
              <div role="group" aria-label="Filtrer par coût en or">
                <span>Coût</span>
                {RPG_COURBE_PALIERS.map((cout) => (
                  <button key={cout} type="button" className={`rpg-atelier__toggle rpg-atelier__toggle--cout${coutsActifs.has(cout) ? ' is-on' : ''}`}
                    aria-pressed={coutsActifs.has(cout)} aria-label={`Coût ${cout === 7 ? '7+' : cout}`}
                    onClick={() => basculerDansSet(setCoutsActifs, cout)}>
                    {cout === 7 ? '7+' : cout}
                  </button>
                ))}
              </div>
              <div role="group" aria-label="Filtrer par type"><span>Type</span>{choix(typesPresents, typeFiltre, setTypeFiltre)}</div>
              <div role="group" aria-label="Filtrer par rareté"><span>Rareté</span>{choix(RARETES_FILTRE, rareteFiltre, setRareteFiltre)}</div>
              <div role="group" aria-label="Trier la collection"><span>Tri</span>{choix(TRIS, tri, setTri)}</div>
              <div className="rpg-atelier__filtres-fin">
                <label className="rpg-atelier__voir-tout">
                  <input type="checkbox" checked={voirTout} onChange={(event) => { surSfx('menu'); setVoirTout(event.target.checked); }} />
                  Voir aussi les cartes que je ne peux pas jouer
                </label>
                <button type="button" className="rpg-atelier__toggle rpg-atelier__toggle--reset" disabled={!filtresActifs} onClick={reinitialiserFiltres}>Tout effacer</button>
                <button type="button" className="rpg-atelier__toggle rpg-atelier__toggle--voir" onClick={() => setFiltresOuverts(false)}>
                  Voir {cartesFiltrees.length} carte{cartesFiltrees.length > 1 ? 's' : ''}
                </button>
              </div>
            </div>
          )}

          <ul className="rpg-atelier__cartes" aria-label="Cartes de la collection" ref={cartesRef}
            onScroll={(event) => { defilements.current.cartes = event.currentTarget.scrollTop; }}>
            {cartesFiltrees.map(rendreCarte)}
            {cartesFiltrees.length === 0 && (
              <li className="rpg-atelier__vide">
                <span>Aucune carte ne correspond.</span>
                {filtresActifs && (
                  <button type="button" className="rpg-atelier__toggle" onClick={reinitialiserFiltres}>Effacer les filtres</button>
                )}
              </li>
            )}
          </ul>
        </div>

        <aside id="rpg-atelier-deck" className="rpg-atelier__deck" aria-label="Composition du deck">
          <div className="rpg-atelier__state">
            <div className="rpg-atelier__identite">
              {champNom}
              {jauge}
            </div>
            <figure className="rpg-atelier__courbe" aria-label={`Courbe des coûts — ${resumeCourbe}`}>
              {courbe.paliers.map(({ cout, label, nombre }) => (
                <div key={cout} className="rpg-atelier__barre" data-cout={cout} aria-hidden="true">
                  <b>{nombre || ''}</b>
                  <i style={{ height: `${nombre ? Math.max(12, Math.round((nombre / maxCourbe) * 100)) : 0}%` }} />
                  <small>{label}</small>
                </div>
              ))}
            </figure>
            {cardIds.length > 0 && (
              <div className={`rpg-atelier__verdict ${validation.ok ? 'is-valid' : 'is-invalid'}`} role="status">
                {validation.ok
                  ? 'Deck prêt à jouer'
                  : manquantes > 0 && validation.raisons.length === 1
                    ? `Encore ${manquantes} carte${manquantes > 1 ? 's' : ''} à choisir`
                    : <ul>{validation.raisons.map((raison) => <li key={raison}>{raison}</li>)}</ul>}
              </div>
            )}
          </div>

          <div className="rpg-atelier__liste" ref={listeDeckRef}
            onScroll={(event) => { defilements.current.deck = event.currentTarget.scrollTop; }}>
            {cardIds.length === 0 ? (
              <div className="rpg-atelier__vide">
                <strong>Votre deck est vide</strong>
                <span>Ajoutez des cartes de votre collection.{completer ? ' Dès la première, « Compléter » peut choisir les autres.' : ''}</span>
              </div>
            ) : deckParGroupe.map((groupe) => (
              <section key={groupe.id} className="rpg-atelier__groupe" data-groupe={groupe.id}>
                <h4><span>{groupe.titre}</span><b>{groupe.total}</b></h4>
                <ul>{groupe.entrees.map(rendreLigneDeck)}</ul>
              </section>
            ))}

            <div className="rpg-atelier__reglages">
              <RpgChoixStructure
                choisie={rpgStructureDuDeck(cardIds, structureChoisie)}
                onChoisir={(id) => { surSfx('menu'); setStructureChoisie(id); }}
                onOpenCard={onOpenCardPreview}
                artUrl={artUrl}
              />
              {cardIds.length > 0 && (
                <label className="rpg-atelier__couverture">
                  {artUrl && emblemeEffectif && <img src={artUrl(emblemeEffectif)} alt="" />}
                  <span>Image du deck
                    <select value={boxArt} onChange={(event) => setBoxArt(event.target.value)}>
                      <option value="">Automatique</option>
                      {entreesDeck.map(({ carte }) => <option key={carte.id} value={carte.id}>{carte.name}</option>)}
                    </select>
                  </span>
                </label>
              )}
              <div className="rpg-atelier__outils">
                {cardIds.length > 0 && (
                  <button type="button" className={`rpg-atelier__outil${confirmerVider ? ' is-armed' : ''}`} onClick={viderDeck}>
                    {confirmerVider ? 'Confirmer : tout retirer' : 'Vider le deck'}
                  </button>
                )}
                {deckInitial?.id && onSupprimer && (
                  <button type="button" className={`rpg-atelier__outil${confirmerSuppression ? ' is-armed' : ''}`} onClick={supprimer}>
                    {confirmerSuppression ? 'Confirmer la suppression' : 'Supprimer le deck'}
                  </button>
                )}
              </div>
            </div>
          </div>

          <footer className="rpg-atelier__actions">
            {boutonCompleter}
            <button type="button" className={`rpg-atelier__principal rpg-atelier__btn-done${validation.ok ? ' is-ready' : ''}`}
              disabled={!cardIds.length} onClick={demanderEnregistrement}>
              {libelleSauver}
            </button>
          </footer>
        </aside>
      </div>

      <div className="rpg-atelier__mobile-barre" inert={fenetre ? true : undefined}>
        <button type="button" className="rpg-atelier__mobile-deck"
          aria-controls={vueMobile === 'cartes' ? 'rpg-atelier-deck' : 'rpg-atelier-biblio'}
          aria-label={vueMobile === 'cartes' ? `Voir mon deck : ${cardIds.length} sur ${RPG_DECK_TAILLE} cartes` : 'Ajouter des cartes'}
          onClick={() => changerVueMobile(vueMobile === 'cartes' ? 'deck' : 'cartes')}>
          {vueMobile === 'cartes' ? (
            <>
              <span className="rpg-atelier__mobile-piles" aria-hidden="true">
                {[...compte.keys()].slice(-5).map((id) => <img key={id} src={artUrl?.(id)} alt="" />)}
              </span>
              <span>Voir mon deck</span>
            </>
          ) : <span>Ajouter des cartes</span>}
        </button>
        {boutonCompleter}
      </div>

      {statut && !fenetre && <p className="rpg-atelier__statut" role="status" aria-live="polite">{statut}</p>}

      {fenetre && (
        <div className="rpg-atelier__voile">
          <div className={`rpg-atelier__fenetre rpg-atelier__${fenetre}`} role="dialog" aria-modal="true"
            aria-labelledby="rpg-atelier-fenetre-titre" ref={fenetreRef} onKeyDown={clavierFenetre}>
            {fenetre === 'nommage' ? (
              <>
                <h3 id="rpg-atelier-fenetre-titre">Nom du deck</h3>
                {erreur && <p className="rpg-atelier__erreur" role="alert">{erreur}</p>}
                <input type="text" aria-label="Nom du deck" value={nomPropose} maxLength={RPG_DECK_NOM_MAX}
                  placeholder={suggestions[0] ?? libelleDefaut}
                  onChange={(event) => setNomPropose(event.target.value)}
                  onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); confirmerNom(); } }} />
                {suggestions.length > 0 && (
                  <ul className="rpg-atelier__nommage-suggestions" aria-label="Suggestions de noms">
                    {suggestions.map((idee) => (
                      <li key={idee}>
                        <button type="button" className={nomPropose === idee ? 'is-on' : ''} aria-pressed={nomPropose === idee}
                          onClick={() => { surSfx('menu'); setNomPropose(idee); }}>{idee}</button>
                      </li>
                    ))}
                  </ul>
                )}
                {!validation.ok && <p>Ce brouillon sera jouable une fois le deck complété.</p>}
                <div className="rpg-atelier__fenetre-actions">
                  <button type="button" className="rpg-atelier__secondaire" onClick={() => { surSfx('annuler'); fermerFenetre(); }}>Retour</button>
                  <button type="button" className="rpg-atelier__principal" onClick={confirmerNom}>Enregistrer</button>
                </div>
              </>
            ) : (
              <>
                <h3 id="rpg-atelier-fenetre-titre">Quitter sans enregistrer ?</h3>
                <p>Vos derniers changements seront perdus.</p>
                <div className="rpg-atelier__fenetre-actions">
                  <button type="button" className="rpg-atelier__secondaire" onClick={() => { surSfx('annuler'); fermerFenetre(); }}>Continuer le deck</button>
                  <button type="button" className="rpg-atelier__secondaire is-danger" onClick={() => { surSfx('annuler'); onAnnuler(); }}>Quitter</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default RpgDeckAtelier;
