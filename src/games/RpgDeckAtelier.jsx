import { familleCarteAtelier, normaliserRechercheAtelier } from './rpgAtelierLecture.js';
import { equipementRetire } from './rpgEquipementsRetires.js';
import RpgCadreCarte from './RpgCadreCarte.jsx';
/**
 * L'atelier de création et d'édition de deck — `src/games/RpgDeckAtelier.jsx`
 * ----------------------------------------------------------------------------
 * Inspiré de l'atelier de deck de MTG Arena : un espace plein écran scindé en
 * deux colonnes lisibles et pratiques, sans double défilement.
 *
 *  - À gauche (~73 %), la collection filtrable sur une seule barre d'outils
 *    (recherche instantanée, médaillons d'éléments circulaires, « Possédées »,
 *    « Filtres ») et une grille de faces illustrées comme dans le catalogue,
 *    surmontées de losanges d'exemplaires (`◆` dans le deck, `◇` en stock).
 *    La fiche s'ouvre au clic ; l'ajout et le retrait utilisent « + » et « − ».
 *  - À droite (~27 %), la colonne du deck : boîtier miniature + titre éditable
 *    + compteur `N / 20 cartes` + mini-courbe de mana intégrée en tête, pile
 *    verticale de barres horizontales triées par coût (`1x` · Nom · Coût) au
 *    centre, et bouton principal doré/orangé « Enregistrer » ancré en bas.
 *  - Sur mobile, ces panneaux deviennent deux vues exclusives « Cartes » et
 *    « Mon deck » avec leurs défilements préservés et une barre d'action fixe.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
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
  ...[['creature', 'Créat.'], ['hero', 'Héros'], 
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

/** Pips élémentaires compacts : un symbole teinté par exigence colorée du coût. */
function Pip({ element }) {
  return (
    <i
      className={`rpg-atelier__pip rpg-atelier__pip--${element}`}
      title={COULEUR_LABELS[element] ?? element}
      aria-hidden="true"
    >
      {GLYPHS[element] ?? GLYPHS.neutre}
    </i>
  );
}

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

/** Losanges d'exemplaires façon MTG Arena au-dessus de chaque carte. */
function LosangesExemplaires({ quotaMax, limitePossedee, dansLeDeck }) {
  const total = Math.max(1, Math.min(4, quotaMax || 1));
  return (
    <span
      className="rpg-atelier__losanges"
      aria-hidden="true"
      title={`${dansLeDeck} dans le deck · ${limitePossedee} en stock (max ${total})`}
    >
      {Array.from({ length: total }, (_, index) => {
        const etat = index < dansLeDeck
          ? 'is-pris'
          : index < limitePossedee
            ? 'is-dispo'
            : 'is-manquant';
        return <i key={index} className={`rpg-atelier__losange ${etat}`} />;
      })}
    </span>
  );
}

export function RpgDeckAtelier({
  deckInitial = null,
  nomInitial = 'Deck maison',
  nomParDefaut = null,
  cardIdsInitiaux = null,
  boxArtInitial = '',
  structureInitiale = null,
  collection = [],
  exemplaires = null,
  artUrl,
  renderCatalogueFace = null,
  onOpenCardPreview = null,
  onEnregistrer,
  onAnnuler,
  onSupprimer = null,
  surSfx = () => {},
}) {
  const libelleDefaut = nomParDefaut ?? nomInitial ?? 'Deck maison';

  const idsDepart = useMemo(
    () => (deckInitial?.cardIds ? [...deckInitial.cardIds] : (cardIdsInitiaux ? [...cardIdsInitiaux] : [])),
    [deckInitial, cardIdsInitiaux],
  );
  const nomDepart = deckInitial?.nom ?? libelleDefaut;
  const boxArtDepart = deckInitial?.boxArt ?? boxArtInitial ?? '';

  const [nom, setNom] = useState(nomDepart);
  const [nomTouche, setNomTouche] = useState(() => Boolean(deckInitial?.nom));
  const [cardIds, setCardIds] = useState(idsDepart);
  const [boxArt, setBoxArt] = useState(boxArtDepart);
  // Sans choix, la Structure suit l'élément principal des cartes du deck.
  const structureDepart = deckInitial?.structureId ?? structureInitiale;
  const [structureChoisie, setStructureChoisie] = useState(structureDepart);

  // Filtres de la bibliothèque.
  const [couleursActives, setCouleursActives] = useState(() => new Set());
  const [typeFiltre, setTypeFiltre] = useState('tous');
  const [coutsActifs, setCoutsActifs] = useState(() => new Set());
  const [rareteFiltre, setRareteFiltre] = useState('toutes');
  const [seulementPossedees, setSeulementPossedees] = useState(false);
  const [estMobile, setEstMobile] = useState(false);
  const filtrePossedeesChoisi = useRef(false);
  // L'atelier sur téléphone démarre dans les cartes réellement utilisables.
  // Une préférence changée à la main (ou « Tout effacer ») reste prioritaire.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mobile = window.matchMedia('(max-width: 960px)');
    const actualiser = () => {
      setEstMobile(mobile.matches);
      if (mobile.matches && !filtrePossedeesChoisi.current) setSeulementPossedees(true);
    };
    actualiser();
    mobile.addEventListener?.('change', actualiser);
    return () => mobile.removeEventListener?.('change', actualiser);
  }, []);
  const [vueMobile, setVueMobile] = useState('cartes');
  const cartesRef = useRef(null);
  const listeDeckRef = useRef(null);
  const defilements = useRef({ cartes: 0, deck: 0 });
  const changerVueMobile = (vue) => {
    if (vue === vueMobile) return;
    defilements.current[vueMobile] = (vueMobile === 'cartes' ? cartesRef : listeDeckRef).current?.scrollTop ?? 0;
    surSfx('menu');
    setVueMobile(vue);
  };
  useEffect(() => {
    const ref = vueMobile === 'cartes' ? cartesRef : listeDeckRef;
    if (ref.current) ref.current.scrollTop = defilements.current[vueMobile];
  }, [vueMobile]);
  const [recherche, setRecherche] = useState('');
  const [tri, setTri] = useState('cout');
  const [filtresAvances, setFiltresAvances] = useState(false);

  // Mode d'affichage de la colonne du deck : pile MTGA par coût (défaut) ou par famille.
  const [modeListeDeck, setModeListeDeck] = useState('cout');
  const [courbeMobileOuverte, setCourbeMobileOuverte] = useState(false);

  // Retours visuels & confirmations en deux temps.
  const [statut, setStatut] = useState('');
  const [confirmerSuppression, setConfirmerSuppression] = useState(false);
  const [confirmerVider, setConfirmerVider] = useState(false);
  const [confirmerAbandon, setConfirmerAbandon] = useState(false);

  // Nommage à l'enregistrement.
  const [nommageOuvert, setNommageOuvert] = useState(false);
  const [nomPropose, setNomPropose] = useState('');
  const champNommageRef = useRef(null);
  const sauvegardeMobileRef = useRef(null);
  const nommagePrecedent = useRef(false);

  useEffect(() => {
    if (nommageOuvert) champNommageRef.current?.focus();
    else if (nommagePrecedent.current && estMobile) sauvegardeMobileRef.current?.focus();
    nommagePrecedent.current = nommageOuvert;
  }, [nommageOuvert, estMobile]);

  const clavierNommage = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setNommageOuvert(false);
    }
    if (event.key !== 'Tab' || !estMobile) return;
    const boutons = [...event.currentTarget.querySelectorAll('input:not(:disabled), button:not(:disabled)')];
    const premier = boutons[0];
    const dernier = boutons.at(-1);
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
    filtrePossedeesChoisi.current = true;
    setSeulementPossedees(false);
    setRecherche('');
    setTri('cout');
  };

  const nombreFiltresAvances = coutsActifs.size
    + (typeFiltre !== 'tous' ? 1 : 0)
    + (rareteFiltre !== 'toutes' ? 1 : 0)
    + (tri !== 'cout' ? 1 : 0);

  const filtresActifs = couleursActives.size > 0
    || nombreFiltresAvances > 0
    || seulementPossedees
    || recherche.trim() !== '';

  const cartesCatalogue = useMemo(
    () => RPG_DUEL_CARDS.filter(carteJouableSansTerrain),
    [],
  );

  const cartesPossedeesTotal = useMemo(
    () => cartesCatalogue.filter((c) => collectionSet.has(c.id)).length,
    [cartesCatalogue, collectionSet],
  );

  const cartesFiltrees = useMemo(() => {
    const requete = normaliserRechercheAtelier(recherche);
    const specType = TYPES_FILTRE.find((entree) => entree.id === typeFiltre);
    const retenues = cartesCatalogue.filter((carte) => {
      if (seulementPossedees && !collectionSet.has(carte.id)) return false;
      if (couleursActives.size > 0) {
        const couleurs = cardColors(carte);
        if (!couleurs.some((couleur) => couleursActives.has(couleur))) return false;
      }
      if (specType?.test && !specType.test(carte)) return false;
      if (coutsActifs.size > 0) {
        const cout = cardCost(carte);
        if (cout == null) return false;
        const palier = cout >= 7 ? 7 : cout;
        if (!coutsActifs.has(palier)) return false;
      }
      if (rareteFiltre !== 'toutes' && carte.rarity !== rareteFiltre) return false;
      if (requete) {
        const texte = normaliserRechercheAtelier(`${carte.name} ${cardTypeLine(carte)} ${carte.text ?? ''}`);
        if (!texte.includes(requete)) return false;
      }
      return true;
    });
    return trierCatalogue(retenues, tri);
  }, [cartesCatalogue, collectionSet, seulementPossedees, couleursActives, typeFiltre, coutsActifs, rareteFiltre, recherche, tri]);

  const entreesDeckParCout = useMemo(() => {
    const entrees = [];
    for (const [id, nombre] of compte) {
      const carte = cardById(id);
      if (carte) entrees.push({ carte, nombre });
    }
    return entrees.sort((a, b) => (cardCost(a.carte) ?? Infinity) - (cardCost(b.carte) ?? Infinity) || a.carte.name.localeCompare(b.carte.name, 'fr'));
  }, [compte]);

  const deckParGroupe = useMemo(() => GROUPES.map((groupe) => {
    const entrees = entreesDeckParCout.filter(({ carte }) => groupe.accepte(carte));
    const total = entrees.reduce((somme, entree) => somme + entree.nombre, 0);
    return { ...groupe, entrees, total };
  }), [entreesDeckParCout]);

  const statsTypes = useMemo(() => {
    const map = Object.fromEntries(deckParGroupe.map((g) => [g.id, g.total]));
    return {
      creatures: map.creature ?? 0,
      magies: map.magie ?? 0,
      armes: map.arme ?? 0,
      sites: map.site ?? 0,
      coutMoyen: courbe.moyenne ? courbe.moyenne.toFixed(1) : '0.0',
    };
  }, [deckParGroupe, courbe.moyenne]);

  const cartesEmbleme = useMemo(() => {
    const vues = new Set();
    const liste = [];
    for (const id of cardIds) {
      if (vues.has(id)) continue;
      const carte = cardById(id);
      if (carte && carte.kind !== 'terrain') {
        vues.add(id);
        liste.push(carte);
      }
    }
    return liste;
  }, [cardIds]);

  const emblemeEffectif = useMemo(() => {
    if (boxArt && cardById(boxArt)) return boxArt;
    if (cartesEmbleme[0]?.id) return cartesEmbleme[0].id;
    return cartesCatalogue[0]?.id ?? '';
  }, [boxArt, cartesEmbleme, cartesCatalogue]);

  const couleurDominanteDeck = couleursDeck[0]?.couleur ?? 'sable';

  const ajouter = (carte) => {
    const avis = peutAjouterCarte(carte.id, cardIds, collection, exemplaires);
    if (!avis.ok) {
      surSfx('erreur');
      setStatut(avis.raison);
      return;
    }
    surSfx('pioche');
    setConfirmerVider(false);
    setConfirmerAbandon(false);
    setStatut('');
    setCardIds((ids) => [...ids, carte.id]);
  };

  const retirerUne = (cardId) => {
    const index = cardIds.lastIndexOf(cardId);
    if (index < 0) return;
    surSfx('menu');
    setConfirmerAbandon(false);
    setStatut('');
    setCardIds((ids) => [...ids.slice(0, index), ...ids.slice(index + 1)]);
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
    setStatut('Le deck a été vidé.');
  };

  const suggestions = useMemo(
    () => suggestionsNomsDeck(cardIds, boxArt || null),
    [cardIds, boxArt],
  );

  const demanderEnregistrement = () => {
    // Sur mobile, le formulaire vit dans le panneau deck : le rendre visible
    // même si l'enregistrement a été demandé depuis la collection.
    if (estMobile) {
      if (vueMobile === 'cartes') defilements.current.cartes = cartesRef.current?.scrollTop ?? 0;
      setVueMobile('deck');
    }
    surSfx('menu');
    const prerempli = nomTouche && nom.trim()
      ? nom.trim()
      : (deckInitial?.nom?.trim() || suggestions[0] || libelleDefaut);
    setStatut('');
    setNomPropose(prerempli);
    setNommageOuvert(true);
  };

  const confirmerEnregistrement = () => {
    const retenu = nomPropose.trim() || suggestions[0] || libelleDefaut;
    const resultat = onEnregistrer({
      id: deckInitial?.id ?? nouvelIdDeckMaison(),
      creeLe: deckInitial?.creeLe,
      nom: retenu,
      cardIds,
      boxArt: boxArt && cardIds.includes(boxArt) ? boxArt : null,
      structureId: structureChoisie,
    });
    if (resultat?.ok === false) {
      surSfx('erreur');
      setStatut(resultat.raison || 'Enregistrement impossible.');
      return;
    }
    surSfx('apparition');
    setNommageOuvert(false);
  };

  const demanderFermeture = () => {
    if (sale && !confirmerAbandon) {
      surSfx('menu');
      setConfirmerAbandon(true);
      setStatut('Modifications non enregistrées : recliquez sur « Fermer » pour quitter.');
      return;
    }
    surSfx('annuler');
    onAnnuler();
  };

  const supprimer = () => {
    if (!deckInitial?.id || !onSupprimer) return;
    if (!confirmerSuppression) {
      surSfx('menu');
      setConfirmerSuppression(true);
      return;
    }
    surSfx('defaite');
    onSupprimer(deckInitial.id);
  };

  const maxCourbe = Math.max(1, courbe.max);
  const resumeCourbe = courbe.paliers.map((palier) => `${palier.label} or : ${palier.nombre}`).join(', ');

  /** Une barre horizontale de carte dans la colonne de droite (style MTG Arena). */
  const rendreLigneDeck = ({ carte, nombre }) => {
    const ajoutLigne = peutAjouterCarte(carte.id, cardIds, collection, exemplaires);
    return (
      <li
        key={carte.id}
        className="rpg-atelier__ligne"
        data-card-id={carte.id}
        style={{ '--frame': cardFrameColor(carte) }}
      >
        {artUrl && (
          <img
            className="rpg-atelier__ligne-art"
            src={artUrl(carte.id)}
            alt=""
            loading="lazy"
          />
        )}
        <button
          type="button"
          className="rpg-atelier__ligne-ouvrir"
          aria-label={`Voir ${carte.name}`}
          onClick={() => onOpenCardPreview?.(carte)}
        />
        <span className="rpg-atelier__ligne-qte" aria-hidden="true">{nombre}x</span>
        <span className="rpg-atelier__ligne-nom">
          <strong>{carte.name}</strong>{equipementRetire(carte.id) && <small>Retiré du jeu · à remplacer</small>}
        </span>
        <span className="rpg-atelier__ligne-compte">
          <button
            type="button"
            onClick={() => retirerUne(carte.id)}
            aria-label={`Retirer un exemplaire de ${carte.name}`}
            title="Retirer un exemplaire"
          >
            −
          </button>
          <b className="sr-only">×{nombre}</b>
          <button
            type="button"
            disabled={!ajoutLigne.ok}
            title={ajoutLigne.ok ? 'Ajouter un exemplaire' : ajoutLigne.raison}
            onClick={() => ajouter(carte)}
            aria-label={`Ajouter un exemplaire de ${carte.name}`}
          >
            +
          </button>
        </span>
        <Cout carte={carte} />
      </li>
    );
  };

  return (
    <section className="rpg-atelier" aria-label="Atelier de création de deck" data-mobile-view={vueMobile}>
      <nav className="rpg-atelier__mobile-tabs" aria-label="Vues de l’atelier">
        <button type="button" className={vueMobile === 'cartes' ? 'is-active' : ''}
          aria-pressed={vueMobile === 'cartes'} aria-controls="rpg-atelier-biblio"
          onClick={() => changerVueMobile('cartes')}>Cartes</button>
        <button type="button" className={vueMobile === 'deck' ? 'is-active' : ''}
          aria-pressed={vueMobile === 'deck'} aria-controls="rpg-atelier-deck"
          onClick={() => changerVueMobile('deck')}>Mon deck <b>{cardIds.length}/{RPG_DECK_TAILLE}</b></button>
      </nav>
      <div className="rpg-atelier__panneaux">
        {/* ═══ COLONNE GAUCHE : BARRE DE FILTRES MTGA + COLLECTION LISIBLE ═══ */}
        <div id="rpg-atelier-biblio" className="rpg-atelier__biblio" aria-label="Bibliothèque des cartes">
          <div className="rpg-atelier__toolbar rpg-atelier__toolbar--simple" role="region" aria-label="Filtres de la collection">
            <button
              type="button"
              className={`rpg-menu-link rpg-atelier__fermer${confirmerAbandon ? ' is-armed' : ''}`}
              onClick={demanderFermeture}
              title="Retourner à l’étagère des decks"
            >
              {confirmerAbandon ? '✕ Fermer sans sauver ?' : '← Fermer'}
            </button>

            <label className="rpg-atelier__search">
              <svg className="rpg-atelier__search-icone" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5 21 21" />
              </svg>
              <span className="sr-only">Rechercher une carte</span>
              <input
                type="search"
                value={recherche}
                onChange={(event) => setRecherche(event.target.value)}
                placeholder="Rechercher nom, type, effet…"
              />
              {recherche && (
                <button
                  type="button"
                  className="rpg-atelier__search-clear"
                  onClick={() => setRecherche('')}
                  aria-label="Effacer la recherche"
                >
                  ✕
                </button>
              )}
            </label>

            <div className="rpg-atelier__toggles rpg-atelier__toggles--couleurs" role="group" aria-label="Filtrer par couleur">
              {RPG_ELEMENTS.map((couleur) => (
                <button
                  key={couleur}
                  type="button"
                  className={`rpg-atelier__toggle rpg-atelier__toggle--pip rpg-atelier__toggle--${couleur}${couleursActives.has(couleur) ? ' is-on' : ''}`}
                  aria-pressed={couleursActives.has(couleur)}
                  aria-label={`Couleur ${COULEUR_LABELS[couleur]}`}
                  title={COULEUR_LABELS[couleur]}
                  onClick={() => basculerDansSet(setCouleursActives, couleur)}
                >
                  <ElementEmblem element={couleur} />
                </button>
              ))}
            </div>

            <div className="rpg-atelier__toggles rpg-atelier__toggles--fin">
              <button
                type="button"
                className={`rpg-atelier__toggle${seulementPossedees ? ' is-on' : ''}`}
                aria-pressed={seulementPossedees}
                onClick={() => { surSfx('menu'); filtrePossedeesChoisi.current = true; setSeulementPossedees((v) => !v); }}
              >
                Possédées
              </button>
              <button
                type="button"
                className={`rpg-atelier__toggle rpg-atelier__toggle--filtres${(filtresAvances || nombreFiltresAvances > 0) ? ' is-on' : ''}`}
                aria-expanded={filtresAvances}
                aria-controls="rpg-atelier-filtres-avances"
                onClick={() => { surSfx('menu'); setFiltresAvances((v) => !v); }}
              >
                {nombreFiltresAvances > 0 ? `Filtres (${nombreFiltresAvances})` : 'Filtres'}
              </button>
            </div>

            <div className="rpg-atelier__meta-biblio" aria-live="polite">
              <span><b>{cartesFiltrees.length}</b> / {cartesCatalogue.length} cartes</span>
              <span className="rpg-atelier__meta-sep" aria-hidden="true">·</span>
              <span className="rpg-atelier__legende-losanges" aria-hidden="true">
                <i className="rpg-atelier__losange is-pris" /> deck
                <i className="rpg-atelier__losange is-dispo" /> stock ({cartesPossedeesTotal})
              </span>
            </div>
          </div>

          {filtresActifs && <div className="rpg-atelier__filtres-actifs" role="group" aria-label="Filtres actifs">
            {recherche.trim() && <button type="button" onClick={() => setRecherche('')} aria-label="Retirer la recherche">Recherche : {recherche.trim()} ×</button>}
            {[...couleursActives].map(c => <button type="button" key={c} onClick={() => basculerDansSet(setCouleursActives, c)} aria-label={`Retirer le filtre ${COULEUR_LABELS[c]}`}>{COULEUR_LABELS[c]} ×</button>)}
            {typeFiltre !== 'tous' && <button type="button" onClick={() => setTypeFiltre('tous')} aria-label="Retirer le filtre de type">{TYPES_FILTRE.find(t => t.id === typeFiltre)?.label} ×</button>}
            {[...coutsActifs].sort((a, b) => a - b).map(c => <button type="button" key={`cout-${c}`} onClick={() => basculerDansSet(setCoutsActifs, c)} aria-label={`Retirer le coût ${c === 7 ? '7+' : c}`}>{c === 7 ? '7+' : c} or ×</button>)}
            {rareteFiltre !== 'toutes' && <button type="button" onClick={() => setRareteFiltre('toutes')} aria-label="Retirer le filtre de rareté">{RARETES_FILTRE.find(r => r.id === rareteFiltre)?.label} ×</button>}
            {seulementPossedees && <button type="button" onClick={() => { filtrePossedeesChoisi.current = true; setSeulementPossedees(false); }} aria-label="Retirer le filtre possédées">Possédées ×</button>}
            {tri !== 'cout' && <button type="button" onClick={() => setTri('cout')} aria-label="Rétablir le tri par coût croissant">{TRIS.find(t => t.id === tri)?.label} ×</button>}
            <button type="button" className="rpg-atelier__effacer-filtres" onClick={reinitialiserFiltres}>Réinitialiser les filtres</button>
          </div>}

          {filtresAvances && (
            <div id="rpg-atelier-filtres-avances" className="rpg-atelier__filtres-avances" role="region" aria-label="Filtres avancés">
              <div className="rpg-atelier__toggles" role="group" aria-label="Filtrer par coût en or">
                <span className="rpg-atelier__filtres-label">Coût</span>
                {RPG_COURBE_PALIERS.map((cout) => {
                  const libelle = cout === 7 ? '7+' : String(cout);
                  return (
                    <button
                      key={cout}
                      type="button"
                      className={`rpg-atelier__toggle rpg-atelier__toggle--cout${coutsActifs.has(cout) ? ' is-on' : ''}`}
                      aria-pressed={coutsActifs.has(cout)}
                      aria-label={`Coût ${libelle}`}
                      onClick={() => basculerDansSet(setCoutsActifs, cout)}
                    >
                      {libelle}
                    </button>
                  );
                })}
              </div>
              <div className="rpg-atelier__toggles" role="group" aria-label="Filtrer par type">
                <span className="rpg-atelier__filtres-label">Type</span>
                {TYPES_FILTRE.map((entree) => (
                  <button
                    key={entree.id}
                    type="button"
                    className={`rpg-atelier__toggle${typeFiltre === entree.id ? ' is-on' : ''}`}
                    aria-pressed={typeFiltre === entree.id}
                    onClick={() => { surSfx('menu'); setTypeFiltre(entree.id); }}
                  >
                    {entree.label}
                  </button>
                ))}
              </div>
              <div className="rpg-atelier__toggles" role="group" aria-label="Filtrer par rareté">
                <span className="rpg-atelier__filtres-label">Rareté</span>
                {RARETES_FILTRE.map((entree) => (
                  <button
                    key={entree.id}
                    type="button"
                    className={`rpg-atelier__toggle${rareteFiltre === entree.id ? ' is-on' : ''}`}
                    aria-pressed={rareteFiltre === entree.id}
                    onClick={() => { surSfx('menu'); setRareteFiltre(entree.id); }}
                  >
                    {entree.label}
                  </button>
                ))}
              </div>
              <div className="rpg-atelier__toggles" role="group" aria-label="Trier la collection">
                <span className="rpg-atelier__filtres-label">Tri</span>
                {TRIS.map((entree) => (
                  <button
                    key={entree.id}
                    type="button"
                    className={`rpg-atelier__toggle${tri === entree.id ? ' is-on' : ''}`}
                    aria-pressed={tri === entree.id}
                    onClick={() => { surSfx('menu'); setTri(entree.id); }}
                  >
                    {entree.label}
                  </button>
                ))}
              </div>
              {filtresActifs && (
                <button type="button" className="rpg-atelier__toggle rpg-atelier__toggle--reset" onClick={reinitialiserFiltres}>
                  Tout effacer
                </button>
              )}
            </div>
          )}

          <p className="rpg-atelier__astuce">
            Touchez une carte pour la lire · utilisez « + » pour l’ajouter et « − » pour la retirer.
          </p>

          <ul className="rpg-atelier__cartes" aria-label="Cartes du catalogue" ref={cartesRef}
            onScroll={(event) => { defilements.current.cartes = event.currentTarget.scrollTop; }}>
            {cartesFiltrees.map((carte) => {
              const possedee = collectionSet.has(carte.id);
              const dansLeDeck = compte.get(carte.id) ?? 0;
              const quotaMax = cardCopyLimit(carte);
              const limite = plafondVisible(collection, carte.id, exemplaires);
              const avis = peutAjouterCarte(carte.id, cardIds, collection, exemplaires);
              const origineInfo = !possedee ? carteReveleePar(carte.id) : null;
              const origine = origineInfo
                ? (typeof origineInfo === 'string' ? origineInfo : (origineInfo.etage || origineInfo.tour || 'Histoire'))
                : null;
              const auPlafond = possedee && limite > 0 && dansLeDeck >= limite;

              const classes = [
                'rpg-atelier__carte',
                'rpg-card-catalogue__card',
                !possedee && 'is-locked',
                dansLeDeck > 0 && 'is-picked',
                auPlafond && 'is-full',
              ].filter(Boolean).join(' ');

              return (
                <li
                  key={carte.id}
                  className={classes}
                  data-card-id={carte.id}
                  style={{ '--frame': cardFrameColor(carte), '--rpg-frame-color': cardFrameColor(carte) }}
                >
                  <LosangesExemplaires
                    quotaMax={quotaMax}
                    limitePossedee={possedee ? limite : 0}
                    dansLeDeck={dansLeDeck}
                  />

                  <span className={`rpg-atelier__carte-art rpg-card-catalogue__art ${cardFrameClass(carte)} ${cardMotifClass(carte)} ${classeBouclier(carte)}`}>
                    {renderCatalogueFace
                      ? renderCatalogueFace(carte, { exemplaires: possedee ? limite : 0, verrouillee: !possedee })
                      : <><img src={artUrl?.(carte.id)} alt={`Illustration de ${carte.name}`} loading="lazy" /><RpgCadreCarte carte={carte} /><Cout carte={carte} /></>}
                    <button
                      type="button"
                      className="rpg-atelier__carte-ouvrir rpg-card-catalogue__ouvrir"
                      aria-label={`Agrandir ${carte.name}${!possedee ? ', carte verrouillée' : ''}${dansLeDeck > 0 ? `, ${dansLeDeck} exemplaire${dansLeDeck > 1 ? 's' : ''} dans le deck` : ''}`}
                      onClick={() => onOpenCardPreview?.(carte)}
                    />
                  </span>
                  <button
                    type="button"
                    className="rpg-atelier__carte-ajout"
                    disabled={!avis.ok}
                    title={avis.ok ? `Ajouter un exemplaire de ${carte.name}` : `${carte.name} — ${origine ? `Verrouillée · ${origine}` : avis.raison}`}
                    aria-label={`Ajouter un exemplaire de ${carte.name}`}
                    onClick={() => ajouter(carte)}
                  >
                    +
                  </button>

                  {dansLeDeck > 0 && (
                    <button
                      type="button"
                      className="rpg-atelier__carte-retrait"
                      aria-label={`Retirer un exemplaire de ${carte.name}`}
                      title="Retirer un exemplaire"
                      onClick={(event) => { event.stopPropagation(); retirerUne(carte.id); }}
                    >
                      −
                    </button>
                  )}
                </li>
              );
            })}
            {cartesFiltrees.length === 0 && (
              <li className="rpg-atelier__vide">
                <span>Aucune carte ne correspond à ces filtres.</span>
                {filtresActifs && (
                  <button type="button" className="rpg-atelier__toggle rpg-atelier__toggle--reset" onClick={reinitialiserFiltres}>
                    Réinitialiser les filtres
                  </button>
                )}
              </li>
            )}
          </ul>
        </div>

        {/* ═══ COLONNE DROITE : BOÎTIER + PILE DE CARTES MTGA + CTA BAS ═══ */}
        <aside id="rpg-atelier-deck" className="rpg-atelier__deck" aria-label="Composition du deck">
          <div className="rpg-atelier__state">
            <div className="rpg-atelier__boite-entete">
              <div
                className={`rpg-atelier__couverture rpg-atelier__couverture--${couleurDominanteDeck}`}
                aria-hidden="true"
              >
                {artUrl && emblemeEffectif && (
                  <img src={artUrl(emblemeEffectif)} alt="" />
                )}
                <span className="rpg-atelier__couverture-embleme">
                  <ElementEmblem element={couleurDominanteDeck} />
                </span>
              </div>

              <div className="rpg-atelier__identite">
                <label className="rpg-atelier__champ rpg-atelier__champ--nom">
                  <span className="sr-only">Nom du deck</span>
                  <input
                    type="text"
                    value={nom}
                    maxLength={RPG_DECK_NOM_MAX}
                    placeholder={libelleDefaut}
                    aria-label="Nom du deck"
                    onChange={(event) => {
                      setNom(event.target.value);
                      setNomTouche(true);
                    }}
                  />
                </label>

                <div className="rpg-atelier__compteur">
                  <div className={`rpg-atelier__total${cardIds.length === RPG_DECK_TAILLE ? ' is-full' : cardIds.length > RPG_DECK_TAILLE ? ' is-over' : ''}`}>
                    <span><b>{cardIds.length}</b> / {RPG_DECK_TAILLE} cartes</span>
                    {couleursDeck.length > 0 && (
                      <span className="rpg-atelier__mini-couleurs" aria-label={`Couleurs : ${couleursDeck.map((c) => COULEUR_LABELS[c.couleur]).join(', ')}`}>
                        {couleursDeck.map(({ couleur }) => <Pip key={couleur} element={couleur} />)}
                      </span>
                    )}
                  </div>
                  <div className="rpg-atelier__jauge" aria-hidden="true">
                    <i style={{ width: `${Math.min(100, Math.round((cardIds.length / RPG_DECK_TAILLE) * 100))}%` }} />
                  </div>
                </div>
              </div>

              <button type="button" className="rpg-atelier__mobile-courbe"
                aria-expanded={courbeMobileOuverte} aria-controls="rpg-atelier-courbe"
                onClick={() => setCourbeMobileOuverte((ouverte) => !ouverte)}>
                Courbe des coûts {courbeMobileOuverte ? '−' : '+'}
              </button>
              <figure id="rpg-atelier-courbe" className={`rpg-atelier__courbe${courbeMobileOuverte ? ' is-mobile-open' : ''}`}
                aria-label={`Courbe des coûts — ${resumeCourbe}`} title={`Courbe des coûts : ${resumeCourbe}`}>
                <figcaption className="sr-only">Courbe des coûts</figcaption>
                <div className="rpg-atelier__barres" aria-hidden="true">
                  {courbe.paliers.map(({ cout, label, nombre }) => {
                    const hauteur = nombre ? Math.max(16, Math.round((nombre / maxCourbe) * 100)) : 0;
                    return (
                      <div key={cout} className="rpg-atelier__barre" data-cout={cout}>
                        <b>{nombre}</b>
                        <span><i style={{ height: `${hauteur}%` }} /></span>
                        <small>{label}</small>
                      </div>
                    );
                  })}
                </div>
              </figure>
            </div>

            <RpgChoixStructure
              choisie={rpgStructureDuDeck(cardIds, structureChoisie)}
              conseillee={rpgStructureDuDeck(cardIds)}
              onChoisir={(id) => { surSfx('menu'); setConfirmerAbandon(false); setStructureChoisie(id); }}
              onOpenCard={onOpenCardPreview}
              artUrl={artUrl}
            />

            <div className="rpg-atelier__resume-deck">
              <p className="rpg-atelier__mini-stats">
                <span title="Créatures et héros">⚔ <b>{statsTypes.creatures}</b> créat.</span>
                <span aria-hidden="true">·</span>
                <span title="Magies, hors armes magiques">✦ <b>{statsTypes.magies}</b> magies</span>
                <span aria-hidden="true">·</span>
                <span title="Armes">🗡 <b>{statsTypes.armes}</b> armes</span>
                <span title="Sites légendaires">⌛ <b>{statsTypes.sites}</b> sites</span>
                <span aria-hidden="true">·</span>
                <span title="Coût imprimé moyen des cartes ayant un coût">Ø <b>{statsTypes.coutMoyen}</b></span>
              </p>

              <p className={`rpg-atelier__verdict ${validation.ok ? 'is-valid' : 'is-invalid'}`} role="status">
                {validation.ok
                  ? '✓ Deck complet, prêt à jouer'
                  : validation.raisons[0]}
              </p>
              {!validation.ok && <div className="rpg-atelier__validation-aide">
                {validation.raisons.length > 1 && <details>
                  <summary>Voir les {validation.raisons.length} points à corriger</summary>
                  <ul>{validation.raisons.map((raison, i) => <li key={i}>{raison}</li>)}</ul>
                </details>}
                <p>Vous pouvez enregistrer un brouillon sans perdre vos cartes. Il sera jouable une fois ces points corrigés.</p>
              </div>}
            </div>

            <details className="rpg-atelier__options">
              <summary>Couverture du boîtier</summary>
              <label className="rpg-atelier__champ">
                <span className="sr-only">Carte emblème</span>
                <select
                  aria-label="Carte emblématique du boîtier"
                  value={boxArt}
                  onChange={(event) => setBoxArt(event.target.value)}
                  disabled={cartesEmbleme.length === 0}
                >
                  <option value="">Automatique (première carte)</option>
                  {cartesEmbleme.map((carte) => (
                    <option key={carte.id} value={carte.id}>{carte.name}</option>
                  ))}
                </select>
              </label>
            </details>
          </div>

          <div className="rpg-atelier__deck-barre">
            <div className="rpg-atelier__vue-switch" role="group" aria-label="Organisation de la liste du deck">
              <button
                type="button"
                className={`rpg-atelier__vue-btn${modeListeDeck === 'cout' ? ' is-on' : ''}`}
                aria-pressed={modeListeDeck === 'cout'}
                onClick={() => { surSfx('menu'); setModeListeDeck('cout'); }}
              >
                Par coût
              </button>
              <button
                type="button"
                className={`rpg-atelier__vue-btn${modeListeDeck === 'type' ? ' is-on' : ''}`}
                aria-pressed={modeListeDeck === 'type'}
                onClick={() => { surSfx('menu'); setModeListeDeck('type'); }}
              >
                Par type
              </button>
            </div>

            <div className="rpg-atelier__outils">
              <button
                type="button"
                className={`rpg-atelier__outil rpg-atelier__outil--danger${confirmerVider ? ' is-armed' : ''}`}
                disabled={cardIds.length === 0}
                onClick={viderDeck}
              >
                {confirmerVider ? 'Vider — confirmer ?' : 'Vider'}
              </button>
            </div>
          </div>

          {statut && !nommageOuvert && (
            <p className="rpg-atelier__statut" role="status" aria-live="polite">{statut}</p>
          )}

          <div className="rpg-atelier__liste" ref={listeDeckRef}
            onScroll={(event) => { defilements.current.deck = event.currentTarget.scrollTop; }}>
            {cardIds.length === 0 ? (
              <div className="rpg-atelier__vide rpg-atelier__vide--deck">
                <strong>Votre deck est vide</strong>
                <span>Cliquez sur une carte à gauche pour la lire, sur « + » pour l’ajouter ou sur « − » pour en retirer un exemplaire.</span>
              </div>
            ) : modeListeDeck === 'cout' ? (
              <ul className="rpg-atelier__pile" aria-label="Cartes du deck triées par coût">
                {entreesDeckParCout.map(rendreLigneDeck)}
              </ul>
            ) : (
              deckParGroupe.filter((g) => g.entrees.length > 0).map((groupe) => (
                <section key={groupe.id} className="rpg-atelier__groupe" data-groupe={groupe.id}>
                  <h4>
                    <span>{groupe.titre}</span>
                    <b>{groupe.total}</b>
                  </h4>
                  <ul>
                    {groupe.entrees.map(rendreLigneDeck)}
                  </ul>
                </section>
              ))
            )}
          </div>

          <footer className="rpg-atelier__actions">
            {nommageOuvert ? (
              <>
                <div className="rpg-atelier__nommage-backdrop" aria-hidden="true" />
                <div className="rpg-atelier__nommage" role={estMobile ? 'dialog' : 'region'}
                  aria-modal={estMobile || undefined} aria-label="Nommer le deck"
                  onKeyDown={clavierNommage}>
                  <h3>Comment s’appelle ce deck ?</h3>
                  <p className="rpg-atelier__nommage-aide">
                    Choisissez une proposition inspirée de vos cartes, ou écrivez votre propre titre.
                  </p>
                  {statut && <p className="rpg-atelier__statut" role="alert">{statut}</p>}
                  <label className="rpg-atelier__champ rpg-atelier__champ--nom">
                    <span className="sr-only">Nom du deck</span>
                    <input
                      ref={champNommageRef}
                      type="text"
                      value={nomPropose}
                      maxLength={RPG_DECK_NOM_MAX}
                      placeholder={suggestions[0] ?? libelleDefaut}
                      onChange={(event) => setNomPropose(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                          confirmerEnregistrement();
                        }
                      }}
                    />
                  </label>
                  {suggestions.length > 0 && (
                    <ul className="rpg-atelier__nommage-suggestions" aria-label="Suggestions de noms">
                      {suggestions.map((idee) => (
                        <li key={idee}>
                          <button
                            type="button"
                            className={nomPropose === idee ? 'is-on' : ''}
                            onClick={() => { surSfx('menu'); setNomPropose(idee); }}
                          >
                            {idee}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="rpg-atelier__nommage-actions">
                    <button
                      type="button"
                      className="rpg-menu-button rpg-menu-button--primary rpg-atelier__btn-done"
                      onClick={confirmerEnregistrement}
                    >
                      Enregistrer
                    </button>
                    <button
                      type="button"
                      className="rpg-menu-button"
                      onClick={() => { surSfx('annuler'); setNommageOuvert(false); }}
                    >
                      Retour
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={`rpg-menu-button rpg-menu-button--primary rpg-atelier__btn-done${validation.ok ? ' is-ready' : ''}`}
                  onClick={demanderEnregistrement}
                >
                  {validation.ok
                    ? 'Enregistrer'
                    : 'Enregistrer le brouillon'}
                </button>
                <div className="rpg-atelier__actions-secondaires">
                  <button type="button" className="rpg-menu-button rpg-atelier__btn-secondaire" onClick={demanderFermeture}>
                    {confirmerAbandon ? 'Quitter sans sauver ?' : 'Annuler'}
                  </button>
                  {deckInitial?.id && onSupprimer && (
                    <button
                      type="button"
                      className="rpg-menu-button rpg-atelier__btn-secondaire rpg-atelier__danger"
                      onClick={supprimer}
                    >
                      {confirmerSuppression ? 'Confirmer suppression' : 'Supprimer'}
                    </button>
                  )}
                </div>
              </>
            )}
          </footer>
        </aside>
      </div>
      {!nommageOuvert && (
        <div className="rpg-atelier__mobile-barre" aria-label="Actions du deck">
          <button type="button" className="rpg-atelier__mobile-compteur"
            onClick={() => changerVueMobile('deck')} aria-label={`Voir mon deck : ${cardIds.length} sur ${RPG_DECK_TAILLE} cartes`}>
            <span>Mon deck</span><b>{cardIds.length}/{RPG_DECK_TAILLE}</b>
          </button>
          <button type="button" className="rpg-atelier__mobile-sauver" ref={sauvegardeMobileRef}
            onClick={demanderEnregistrement}>
            Enregistrer
          </button>
        </div>
      )}
    </section>
  );
}

export default RpgDeckAtelier;
