import RpgFaceCarte from './RpgFaceCarte.jsx';
import { conseilsBooster, sonRevelationBooster } from './rpgBoosterConseils.js';
/**
 * La cérémonie d'ouverture — une table vue d'en haut, un booster à déchirer.
 *
 * Un booster se joue en quatre temps (`data-souk-phase`) :
 *
 *   - `scelle` : le sachet décolle de la table et attend. Le joueur le déchire
 *     en glissant le long du haut, ou d'un simple toucher (`RpgBoosterSachet`) ;
 *   - `ouverture` puis `sortie` : la lumière jaillit, les cinq cartes sortent
 *     une à une et se posent sur le bois, face cachée ;
 *   - `revelation` : le joueur retourne les cartes dans l'ordre qu'il veut.
 *     Plus la carte est rare, plus elle se soulève et frappe fort la table ;
 *   - `termine` : le bilan et le bouton « Tout ranger dans la collection ».
 *
 * Le **coffret** (dix boosters) ajoute un premier acte : `coffret`, il
 * s'éveille au toucher et éclate de lumière, puis `choix`, ses boosters en
 * jaillissent et s'étalent sur la table. Celui qu'on touche décolle de sa place
 * jusqu'au centre pendant que les autres quittent la table. Chacun
 * se déchire comme un booster seul, avec `pause` entre deux. Plusieurs paquets
 * offerts d'un coup (palier, coffre de quête) passent par `choix` sans boîte.
 *
 * Elle est montée par l'écran du Souk **et par la page** pour le paquet qu'un
 * palier offre (`rpgProfil.js`) : dans les deux cas l'ouverture a déjà eu lieu
 * (`useSablierBourse.js` a rangé les cartes — et, pour un achat, débité le solde
 * — avant d'afficher quoi que ce soit). Fermer l'onglet en plein retournement ne
 * coûte donc rien, et « Tout ranger » ne fait que refermer la cérémonie.
 *
 * **Tout révéler** termine la séquence à tout instant. `prefers-reduced-motion`
 * présente immédiatement toutes les cartes, sans sachet ni éclats. Rien, avant
 * le retournement, ne trahit la rareté d'une carte cachée.
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './rpg-souk.css';
import './rpg-bouclier.css';
import './rpg-booster-table.css';
import { classeBouclier } from './rpgBouclier.js';
import { cardById, cardFrameClass, cardRarityInfo, cardTypeLine } from './rpgCards.js';
import { TAMPON_CARTE, etatDeCarteRevelee as etatDeCarte, rayonParId } from './rpgBoosters.js';
import { creditsLisible } from './rpgCredits.js';
import RpgCreditIcon from './RpgCreditIcon.jsx';
import RpgCardCopyBadge from './RpgCardCopyBadge.jsx';
import RpgBoosterEclats from './RpgBoosterEclats.jsx';
import RpgBoosterSachet, { SachetVisuel } from './RpgBoosterSachet.jsx';

const BASE = import.meta.env.BASE_URL;
const DECOR = {
  '--table-ouverture': `url("${BASE}table-ouverture.webp")`,
  '--table-ouverture-portrait': `url("${BASE}table-ouverture-portrait.webp")`,
  '--rpg-dos-de-carte': `url("${BASE}dos-de-carte.jpg")`,
};

/** Durées en ms, partagées avec `rpg-booster-table.css`. */
const PAS_SORTIE = 110;
const VOL_SORTIE = 640;
const ECLAT_COFFRET = 980;
/** Le temps que les boosters restés sur la table en soient tous sortis. */
const DEPART_BOOSTERS = 760;
/** Quand la carte retournée retouche la table, et quand son geste est fini. */
const IMPACT = { commune: 300, inhabituelle: 300, rare: 520, mythique: 1240 };
const FIN_RETOURNEMENT = { commune: 400, inhabituelle: 400, rare: 760, mythique: 1650 };
const FORCE_RARETE = { commune: 0, inhabituelle: 1, rare: 2, mythique: 3 };

/** L'inclinaison et l'échelle d'un élément à cet instant, animation comprise. */
const poseDe = (element) => {
  const [a = 1, b = 0] = (window.getComputedStyle(element).transform?.match(/^matrix\(([^)]+)\)/)?.[1] ?? '').split(',').filter(Boolean).map(Number);
  return { echelle: Math.hypot(a, b), angle: Math.atan2(b, a) * 180 / Math.PI };
};

const rareteDe = (detail) => (detail?.carte ?? cardById(detail?.id))?.rarity ?? 'commune';

/** Une carte seule, en volume : ni nom ni description ; la fiche reste au clic droit. */
function CarteRevelee({ detail, cardArt, index, visible = true }) {
  const carte = detail.carte ?? cardById(detail.id);
  if (!carte) return null;
  const rarete = cardRarityInfo(carte);
  const exemplaires = detail.exemplaires ?? 1;
  const etat = etatDeCarte(detail);
  const annonce = etat === 'remboursee'
    ? `, doublon remboursé ${detail.remboursement} crédits`
    : etat === 'exemplaire'
      ? `, exemplaire supplémentaire gardé : ${exemplaires} copies jouables en deck`
      : etat === 'deja' ? ', déjà possédée' : ', nouvelle carte';
  return (
    <article
      inert={!visible || undefined}
      aria-hidden={!visible || undefined}
      aria-label={`${carte.name}, ${rarete.label}, ${cardTypeLine(carte)} — ${exemplaires} exemplaire${exemplaires > 1 ? 's' : ''} dans la collection${annonce}`}
      title={`${carte.name} — clic droit pour ouvrir la fiche`}
      className={`rpg-souk__carte ${cardFrameClass(carte)} ${classeBouclier(carte)}${detail.doublon ? ' is-doublon' : ' is-nouvelle'} is-${etat}`}
      data-card-id={carte.id}
      data-souk-carte={visible ? carte.id : undefined}
      data-souk-carte-etat={detail.doublon ? 'doublon' : 'nouvelle'}
      data-souk-carte-etat-detail={etat}
      data-souk-carte-rarete={rarete.key}
      data-souk-carte-remboursement={detail.remboursement}
      style={{ '--rang': index % 5 }}
    >
      <div className="rpg-souk__carte-volume">
        <div className="rpg-souk__carte-art">
          <img src={cardArt(carte)} alt="" width="176" height="235" />
          <RpgFaceCarte carte={carte} haute />
        </div>
        <span className="rpg-souk__carte-reflet" aria-hidden="true" />
        <RpgCardCopyBadge nombre={exemplaires} className="rpg-souk__carte-copies" />
        <p className="rpg-souk__carte-tampon" data-souk-carte-tampon={etat}>
          {etat === 'remboursee' ? (
            <>
              +{detail.remboursement} <RpgCreditIcon />
              <span className="sr-only">crédits remboursés pour ce doublon</span>
            </>
          ) : TAMPON_CARTE[etat]}
        </p>
      </div>
    </article>
  );
}

export default function RpgBoosterOuverture({ ouverture, cardArt, onFermer, onPlaySfx, decks = [], onVoirDecks }) {
  const cartes = Array.isArray(ouverture?.cartes) ? ouverture.cartes : [];
  const nombrePages = Math.max(1, Math.ceil(cartes.length / 5));
  // Un booster par page de cinq cartes : le coffret en aligne dix.
  const plusieurs = nombrePages > 1;
  const [mouvementReduit, setMouvementReduit] = useState(
    () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  );
  const [phase, setPhase] = useState(() => {
    if (!cartes.length || mouvementReduit) return 'termine';
    if (!plusieurs) return 'scelle';
    return ouverture.coffret ? 'coffret' : 'choix';
  });
  const [indicesReveles, setIndicesReveles] = useState(() => phase === 'termine' ? cartes.map((_, i) => i) : []);
  const revelesRef = useRef(new Set(indicesReveles));
  const focusRevelationRef = useRef(false);
  const revelees = indicesReveles.length;
  const [annonceRevelation, setAnnonceRevelation] = useState('');
  const [passee, setPassee] = useState(false);
  const [page, setPage] = useState(0);
  const pageCourante = Math.min(page, nombrePages - 1);
  const cartesPage = cartes.slice(pageCourante * 5, pageCourante * 5 + 5);
  const sceneRef = useRef(null);
  const paquetRef = useRef(null);
  const eclatsRef = useRef(null);
  const minuteries = useRef(new Set());
  const finGestesRef = useRef(0);
  const [coffretOuvert, setCoffretOuvert] = useState(false);
  const [tension, setTension] = useState(false);
  const [cascade, setCascade] = useState(false);
  // Le booster pris sur la table : son rang et l'endroit exact d'où il décolle.
  const [prise, setPrise] = useState(null);
  const [tableSeVide, setTableSeVide] = useState(false);
  const choixRef = useRef(null);
  const coffretRef = useRef(null);
  const [secousse, setSecousse] = useState(0);
  const sonRef = useRef(onPlaySfx);
  sonRef.current = onPlaySfx;
  const rayon = rayonParId(ouverture?.rayonId);
  const offert = Boolean(ouverture?.offert);
  // Un paquet de coffre de quête est offert lui aussi — mais il ne vient pas
  // d'un palier de niveau. Sans cette distinction la cérémonie annoncerait
  // « Niveau — » (sans numéro) pour des cartes gagnées en jouant.
  const coffre = Boolean(ouverture?.coffre);
  const lancement = Boolean(ouverture?.lancement);
  const niveau = offert && !coffre && !lancement;
  const titre = lancement ? 'Votre cadeau de lancement' : coffre
    ? (ouverture?.coffreNom ?? 'Le coffre de quêtes')
    : niveau
      ? `Niveau ${ouverture?.vers ?? ouverture?.niveaux ?? ''} — le comptoir offre`
      : ouverture?.coffret
        ? 'Le Coffret du Souk'
        : (rayon?.titre ?? 'Le paquet du Souk');
  const vitrine = cardById(rayon?.vitrine ?? 'salem');
  const teinte = rayon?.id ?? 'souk';
  const artSachet = vitrine ? cardArt(vitrine) : null;
  const nomSachet = rayon?.nom ?? 'Souk';
  const marqueSachet = lancement ? 'Cadeau de lancement' : coffre ? 'Coffre de quêtes' : niveau ? `Niveau ${ouverture?.vers ?? ''}` : 'Cinq cartes';

  useEffect(() => { setPage(0); }, [ouverture]);

  /** Une minuterie de mise en scène : toutes tombent au démontage et à « Tout révéler ». */
  const plusTard = (action, delai) => {
    const id = setTimeout(() => { minuteries.current.delete(id); action(); }, delai);
    minuteries.current.add(id);
  };
  const oublierMinuteries = () => { minuteries.current.forEach(clearTimeout); minuteries.current.clear(); };
  useEffect(() => oublierMinuteries, []);
  const placeDe = (index) => sceneRef.current?.querySelectorAll('.rpg-souk__carte-place')[index % 5];

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!media) return undefined;
    const suivre = () => setMouvementReduit(media.matches);
    suivre();
    media.addEventListener?.('change', suivre);
    return () => media.removeEventListener?.('change', suivre);
  }, []);

  // `scelle` n'a pas d'échéance : le joueur déchire quand il veut.
  useEffect(() => {
    if (mouvementReduit) {
      oublierMinuteries();
      setTension(false);
      revelesRef.current = new Set(cartes.map((_, i) => i));
      setIndicesReveles([...revelesRef.current]);
      setPhase('termine');
      return undefined;
    }
    const suivante = { ouverture: ['sortie', 420], sortie: ['revelation', 1300] }[phase];
    if (!suivante) return undefined;
    const timer = setTimeout(() => setPhase(suivante[0]), suivante[1]);
    return () => clearTimeout(timer);
  }, [phase, mouvementReduit, cartes.length]);

  const reveleesIci = cartesPage.filter((_, i) => indicesReveles.includes(pageCourante * 5 + i)).length;
  useEffect(() => {
    if (phase !== 'revelation' || reveleesIci < cartesPage.length) return undefined;
    // Le retournement le plus long finit avant d'activer la suite.
    const timer = setTimeout(() => {
      const fini = indicesReveles.length >= cartes.length;
      // Une fois le coffret vidé, feuilleter ses pages ne rejoue aucun éclat.
      if (fini && plusieurs) setPassee(true);
      setPhase(fini ? 'termine' : 'pause');
    }, Math.max(0, finGestesRef.current - Date.now()));
    return () => clearTimeout(timer);
  }, [phase, reveleesIci, indicesReveles.length, cartes.length]);

  // Chaque carte part de la vraie ouverture du sachet, même avec plusieurs
  // lignes sur téléphone. Les wrappers séparent sortie, soulèvement et retournement.
  useLayoutEffect(() => {
    if (phase !== 'sortie') return undefined;
    const placer = () => {
      const paquet = paquetRef.current?.getBoundingClientRect();
      if (!paquet) return;
      sceneRef.current?.querySelectorAll('.rpg-souk__carte-place').forEach((place) => {
        // offset* reste indépendant de la transformation animée en cours.
        const scene = sceneRef.current.getBoundingClientRect();
        place.style.setProperty('--depart-x', `${paquet.left + paquet.width / 2 - scene.left - place.offsetLeft - place.offsetWidth / 2}px`);
        place.style.setProperty('--depart-y', `${paquet.top + paquet.height * .12 - scene.top - place.offsetTop - place.offsetHeight / 2}px`);
      });
    };
    placer();
    window.addEventListener('resize', placer);
    return () => window.removeEventListener('resize', placer);
  }, [phase]);

  // Les boosters du coffret partent tous du centre de la table, là où il était.
  useLayoutEffect(() => {
    if (phase !== 'choix' || !coffretOuvert) return;
    const scene = sceneRef.current;
    scene?.querySelectorAll('.rpg-ouverture__choix li').forEach((place) => {
      place.style.setProperty('--depart-x', `${scene.offsetWidth / 2 - place.offsetLeft - place.offsetWidth / 2}px`);
      place.style.setProperty('--depart-y', `${scene.offsetHeight / 2 - place.offsetTop - place.offsetHeight / 2}px`);
    });
  }, [phase, coffretOuvert]);

  // Le booster choisi part de sa place réelle ; les autres s'écartent de lui.
  useLayoutEffect(() => {
    const sachet = paquetRef.current, liste = choixRef.current;
    if (!prise || !sachet) return;
    const r = sachet.getBoundingClientRect();
    sachet.style.setProperty('--prise-x', `${prise.x - r.left - r.width / 2}px`);
    sachet.style.setProperty('--prise-y', `${prise.y - r.top - r.height / 2}px`);
    sachet.style.setProperty('--prise-echelle', prise.largeur / (r.width || 1));
    sachet.style.setProperty('--prise-angle', `${prise.angle}deg`);
    if (!liste) return;
    // L'en-tête et le pied changent de hauteur : la liste reste où elle était.
    const l = liste.getBoundingClientRect();
    liste.style.translate = `${prise.liste.x - l.left}px ${prise.liste.y - l.top}px`;
    const places = [...liste.children], choisie = places[prise.index];
    const portee = Math.max(l.width, l.height) * .55;
    places.forEach((place) => {
      const dx = place.offsetLeft - choisie.offsetLeft, dy = place.offsetTop - choisie.offsetTop;
      const distance = Math.hypot(dx, dy) || 1;
      place.style.setProperty('--fuite-x', `${dx / distance * portee}px`);
      place.style.setProperty('--fuite-y', `${dy / distance * portee}px`);
      place.style.setProperty('--fuite-delai', `${Math.round(Math.min(1, distance / (l.width || 1)) * 180)}ms`);
    });
  }, [prise]);

  // Les cartes touchent le bois l'une après l'autre.
  useEffect(() => {
    if (phase !== 'sortie') return;
    sonRef.current?.('cartes_posees');
    cartesPage.forEach((_, i) => plusTard(() => eclatsRef.current?.emettre('pose', placeDe(i)), i * PAS_SORTIE + VOL_SORTIE));
  }, [phase]);

  useEffect(() => {
    if (!focusRevelationRef.current) return;
    const racine = sceneRef.current?.closest('[data-souk-ceremonie]');
    const cible = phase === 'termine' ? racine?.querySelector('[data-souk-ceremonie-ranger]')
      : phase === 'pause' ? racine?.querySelector('[data-booster-suivant]')
      : racine?.querySelector('[data-booster-retourner]:not(:disabled)');
    cible?.focus({ preventScroll: true });
    if (phase === 'termine' || phase === 'pause') focusRevelationRef.current = false;
  }, [indicesReveles, phase]);

  if (!ouverture) return null;
  const toutRevele = phase === 'termine';
  // Les actes où aucun booster n'est encore en main.
  const surTable = phase === 'coffret' || phase === 'choix';
  const total = ouverture.remboursement ?? 0;
  // Les copies supplémentaires gardées ne rapportent pas de crédits : sans ce
  // compte, un paquet de doublons utiles se résumait à « 0 nouvelle ».
  const copiesConservees = cartes.filter((detail) => etatDeCarte(detail) === 'exemplaire').length;

  const conseils = toutRevele ? conseilsBooster(cartes, decks) : [];
  const dernierCadeau = !lancement || ouverture.lancementIndex >= ouverture.lancementTotal;
  const revelerCarte = (index) => {
    if (phase !== 'revelation' || revelesRef.current.has(index)) return;
    revelesRef.current.add(index);
    focusRevelationRef.current = true;
    setIndicesReveles([...revelesRef.current]);
    const carte = cartes[index].carte ?? cardById(cartes[index].id);
    setAnnonceRevelation(`${carte?.name ?? 'Carte'}, ${cardRarityInfo(carte).label}`);
    onPlaySfx?.(sonRevelationBooster([cartes[index]]));
    const rarete = rareteDe(cartes[index]);
    const place = placeDe(index);
    finGestesRef.current = Math.max(finGestesRef.current, Date.now() + (FIN_RETOURNEMENT[rarete] ?? 400));
    if (rarete === 'mythique') {
      setTension(true);
      eclatsRef.current?.emettre('tension', place);
    }
    plusTard(() => {
      eclatsRef.current?.emettre('revelation', place, { rarete });
      if (rarete === 'mythique') { setTension(false); setSecousse((n) => n + 1); }
    }, IMPACT[rarete] ?? 300);
  };

  /** Les cartes restantes du booster, de la plus commune à la plus rare. */
  const retournerLesCinq = () => {
    const restantes = cartesPage.map((detail, i) => ({ index: pageCourante * 5 + i, force: FORCE_RARETE[rareteDe(detail)] ?? 0 }))
      .filter(({ index }) => !revelesRef.current.has(index))
      .sort((a, b) => a.force - b.force);
    setCascade(true);
    restantes.forEach(({ index }, i) => plusTard(() => revelerCarte(index), i * 190));
  };

  const ouvrirCoffret = () => {
    if (phase !== 'coffret' || coffretOuvert) return;
    setCoffretOuvert(true);
    onPlaySfx?.('coffret_ouvre');
    eclatsRef.current?.emettre('charge', coffretRef.current);
    // Il vole en éclats, peints depuis sa propre image : l'intérieur ne se voit jamais.
    plusTard(() => { eclatsRef.current?.emettre('coffret', coffretRef.current, { image: coffretRef.current?.querySelector('.rpg-coffret-table__eveil') }); setSecousse((n) => n + 1); }, ECLAT_COFFRET);
    plusTard(() => setPhase('choix'), ECLAT_COFFRET + 560);
  };

  const prendreBooster = (index) => {
    onPlaySfx?.('card_draw');
    setCascade(false);
    const liste = phase === 'choix' ? choixRef.current : null;
    const place = liste?.children[index], sachet = place?.firstElementChild;
    if (sachet) {
      const r = sachet.getBoundingClientRect(), l = liste.getBoundingClientRect();
      const posePlace = poseDe(place), poseSachet = poseDe(sachet);
      // Un choix très rapide surprend les boosters en plein vol : ils repartent de là.
      const poses = [...liste.children].map((autre) => { const c = window.getComputedStyle(autre); return [autre, c.transform, c.opacity]; });
      poses.forEach(([autre, transform, opacite]) => {
        autre.style.setProperty('--fuite-pose', transform || 'none');
        autre.style.setProperty('--fuite-opacite', opacite || 1);
      });
      setPrise({
        index, x: r.left + r.width / 2, y: r.top + r.height / 2,
        largeur: sachet.offsetWidth * posePlace.echelle * poseSachet.echelle,
        angle: posePlace.angle + poseSachet.angle,
        liste: { x: l.left, y: l.top },
      });
      setTableSeVide(true);
      eclatsRef.current?.emettre('prise', sachet);
      plusTard(() => setTableSeVide(false), DEPART_BOOSTERS);
    } else setPrise(null);
    setPage(index);
    setPhase('scelle');
  };
  const boosterOuvert = (index) => indicesReveles.includes(index * 5);
  const suivant = Array.from({ length: nombrePages }, (_, i) => i).find((i) => !boosterOuvert(i)) ?? 0;

  /** Tout révéler termine immédiatement les mouvements d'entrée. */
  const toutReveler = () => {
    const cachees = cartes.filter((_, i) => !revelesRef.current.has(i));
    if (cachees.length) onPlaySfx?.(sonRevelationBooster(cachees));
    focusRevelationRef.current = true;
    oublierMinuteries();
    setTension(false);
    setPassee(true);
    if (plusieurs) setPage(0);
    revelesRef.current = new Set(cartes.map((_, i) => i));
    setIndicesReveles([...revelesRef.current]);
    setPhase('termine');
  };

  const aide = {
    coffret: 'Touchez le coffret pour l’ouvrir.',
    choix: 'Touchez un booster pour le prendre.',
    scelle: 'Glissez le long du haut pour le déchirer, ou touchez-le.',
    revelation: 'Touchez une carte pour la retourner.',
    pause: 'Clic droit ou appui long sur une carte pour lire sa fiche.',
    termine: 'Clic droit ou appui long sur une carte pour lire sa fiche.',
  }[phase] ?? '\u00a0';

  return (
    <div className={`rpg-souk__ceremonie rpg-ouverture is-paquet-anime${passee ? ' is-passee' : ''}`} style={DECOR} data-souk-ceremonie data-souk-phase={phase} data-booster-tension={tension || undefined} data-souk-ceremonie-paquet={ouverture.paquets ?? 1} data-souk-ceremonie-offert={offert || undefined} data-souk-ceremonie-coffre={coffre || undefined} data-souk-ceremonie-niveau={niveau ? (ouverture.vers ?? null) : undefined}>
      <div className="rpg-souk__ceremonie-nappe" aria-hidden="true" />
      <div className="rpg-ouverture__bougies" aria-hidden="true" />
      <section className="rpg-souk__ceremonie-corps" aria-label="Ouverture du booster">
        <header className="rpg-souk__ceremonie-tete">
          <span className="rpg-mode-menu__eyebrow" data-souk-ceremonie-offert={offert || undefined}>
            {lancement ? `CADEAU · BOOSTER ${ouverture.lancementIndex} / ${ouverture.lancementTotal}` : coffre
              ? `LE COFFRE S’OUVRE · ${ouverture.paquets ?? 1} PAQUET${(ouverture.paquets ?? 1) > 1 ? 'S' : ''}`
              : niveau
                ? `LE NIVEAU SONNE · ${ouverture.paquets ?? 1} PAQUET${(ouverture.paquets ?? 1) > 1 ? 'S' : ''} OFFERT${(ouverture.paquets ?? 1) > 1 ? 'S' : ''}`
                : ouverture.coffret ? `LE COFFRET · ${ouverture.paquets} PAQUETS` : 'LE PAQUET · 5 CARTES'}
          </span>
          <h2>{titre}</h2>
          <p>
            {lancement ? <>Offert pour le lancement — aucun crédit dépensé. Vos 15 cartes sont déjà sauvegardées.</> : coffre
              ? <>Gagné en finissant vos quêtes — aucun crédit dépensé. {ouverture.paquets > 1 ? `${ouverture.paquets} paquets d’un coup.` : 'Cinq cartes, une rare garantie, la mythique en dernière.'}</>
              : niveau
                ? <>Offert par le niveau — aucun crédit dépensé. {ouverture.paquets > 1 ? 'Un paquet par palier franchi.' : 'Cinq cartes, une rare garantie, la mythique en dernière.'}</>
                : ouverture.coffret
                ? <> {creditsLisible(ouverture.prix)} <RpgCreditIcon /> — dix paquets, une mythique assurée.</>
                : <> {creditsLisible(ouverture.prix)} <RpgCreditIcon /> — cinq cartes, une rare garantie, la mythique en dernière.</>}
          </p>
          <p className="rpg-souk__ceremonie-aide">{aide}</p>
        </header>

        <div className="rpg-souk__ouverture-scene" ref={sceneRef} data-secousse={secousse === 1 && coffretOuvert ? 'forte' : secousse ? secousse % 2 : undefined}>
          {phase === 'coffret' && (
            <button type="button" ref={coffretRef} className={`rpg-coffret-table${coffretOuvert ? ' is-ouvert' : ''}`} data-booster-coffret onClick={ouvrirCoffret} disabled={coffretOuvert} aria-label={`Ouvrir le coffret de ${nombrePages} boosters`}>
              <span className="rpg-coffret-table__ombre" aria-hidden="true" />
              <span className="rpg-coffret-table__corps" aria-hidden="true">
                <img src={`${BASE}coffret-du-souk.webp`} alt="" draggable="false" />
                <img className="rpg-coffret-table__eveil" src={`${BASE}coffret-du-souk-eveille.webp`} alt="" draggable="false" />
              </span>
            </button>
          )}
          {(phase === 'choix' || (tableSeVide && ['scelle', 'ouverture'].includes(phase))) && (
            <ul ref={choixRef} className="rpg-ouverture__choix" inert={phase !== 'choix' || undefined} aria-hidden={phase !== 'choix' || undefined} data-se-vide={phase !== 'choix' || undefined} data-depuis-coffret={coffretOuvert || undefined} style={{ '--nombre': nombrePages }}>
              {Array.from({ length: nombrePages }, (_, i) => (
                <li key={i} data-pris={(phase !== 'choix' && prise?.index === i) || undefined} style={{ '--rang': i, '--penche': `${[-5, 3, -2, 6, -4, 4, -6, 2, -3, 5][i % 10]}deg` }}>
                  <button type="button" className={`rpg-sachet rpg-souk__rayon--${teinte}`} data-booster-choisir={i} aria-label={`Prendre le booster ${i + 1} sur ${nombrePages}`} onClick={() => prendreBooster(i)}>
                    <SachetVisuel art={artSachet} nom={nomSachet} marque={marqueSachet} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {['scelle', 'ouverture', 'sortie'].includes(phase) && (
            <div className="rpg-ouverture__sachet" ref={paquetRef} data-pris-sur-table={prise ? true : undefined}>
              <RpgBoosterSachet
                key={pageCourante}
                art={artSachet}
                nom={nomSachet}
                marque={marqueSachet}
                teinte={teinte}
                ouvert={phase !== 'scelle'}
                onDebut={() => onPlaySfx?.('booster_dechire')}
                onProgres={(point) => eclatsRef.current?.emettre('dechire', point)}
                onDechire={() => {
                  const r = paquetRef.current?.getBoundingClientRect();
                  if (r) eclatsRef.current?.emettre('ouverture', { x: r.left + r.width / 2, y: r.top + r.height * .1, w: r.width, h: r.height });
                  setPhase('ouverture');
                }}
              />
            </div>
          )}
          {!surTable && <ul className="rpg-souk__ceremonie-cartes" data-souk-ceremonie-revelees={revelees}>
            {cartesPage.map((detail, index) => (
              <li key={`${detail.id}-${pageCourante * 5 + index}`} className="rpg-souk__carte-place" data-booster-carte={indicesReveles.includes(pageCourante * 5 + index) ? 'recto' : 'verso'} data-booster-eclat={!passee && indicesReveles.includes(pageCourante * 5 + index) ? (detail.carte ?? cardById(detail.id))?.rarity : undefined} style={{ '--rang': index }}>
                {!indicesReveles.includes(pageCourante * 5 + index) && <button type="button" className="rpg-souk__retourner"
                  data-booster-retourner={pageCourante * 5 + index} disabled={phase !== 'revelation'}
                  aria-label={`Retourner la carte ${pageCourante * 5 + index + 1}`} onClick={() => revelerCarte(pageCourante * 5 + index)} />}
                <div className="rpg-souk__carte-flotte">
                  <div className={`rpg-souk__carte-retourne${indicesReveles.includes(pageCourante * 5 + index) ? ' is-revelee' : ''}`}>
                    <CarteRevelee detail={detail} cardArt={cardArt} index={index} visible={indicesReveles.includes(pageCourante * 5 + index)} />
                    <div className="rpg-souk__carte-verso" data-souk-carte-dos={!indicesReveles.includes(pageCourante * 5 + index) ? pageCourante * 5 + index : undefined} aria-hidden="true" />
                  </div>
                </div>
              </li>
            ))}
          </ul>}
        </div>

        <span className="sr-only" role="status" aria-live="polite">{annonceRevelation}</span>
        {toutRevele && onVoirDecks && dernierCadeau && <details className="rpg-souk__conseils">
          <summary>Utiliser mes cartes dans un deck</summary>
          {conseils.length ? <>
            <p>Couleurs compatibles et copie disponible : des pistes à essayer, sans modifier vos decks.</p>
            {conseils.map(conseil => <p key={conseil.id}><b>{conseil.nom}</b> · {conseil.cartes.map(c => c.name).join(', ')}{' '}
              <button type="button" className="rpg-menu-button" onClick={() => onVoirDecks(conseil.id)}>Ouvrir dans l’atelier</button></p>)}
          </> : <p>Vos cartes sont disponibles dans la collection. <button type="button" className="rpg-menu-button" onClick={() => onVoirDecks(null)}>Créer un deck avec mes cartes</button></p>}
        </details>}
        <footer className="rpg-souk__ceremonie-pied">
          <p className="rpg-souk__ceremonie-bilan" role="status" data-souk-ceremonie-bilan={ouverture.nouvelles ?? 0}>
            {toutRevele ? (
              <>
                {ouverture.nouvelles ?? 0} nouvelle{(ouverture.nouvelles ?? 0) > 1 ? 's' : ''}
                {copiesConservees ? <> {'·'} {copiesConservees} exemplaire{copiesConservees > 1 ? 's' : ''} supplémentaire{copiesConservees > 1 ? 's' : ''} gardé{copiesConservees > 1 ? 's' : ''}</> : ''}
                {total ? <> {'·'} {total} <RpgCreditIcon /> rendus par les doublons</> : ''}
              </>
            ) : surTable ? `${nombrePages} boosters · ${cartes.length} cartes`
              : <>{plusieurs && <>Booster {pageCourante + 1} / {nombrePages} {'·'} </>}{reveleesIci} / {cartesPage.length} retournées</>}
          </p>
          {toutRevele && nombrePages > 1 && (
            <nav className="rpg-souk__ceremonie-pages" aria-label="Pages des cartes">
              <button type="button" className="rpg-menu-button" onClick={() => setPage(pageCourante - 1)} disabled={pageCourante === 0} aria-label="Cartes précédentes">←</button>
              <span role="status">{pageCourante + 1} / {nombrePages}</span>
              <button type="button" className="rpg-menu-button" onClick={() => setPage(pageCourante + 1)} disabled={pageCourante >= nombrePages - 1} aria-label="Cartes suivantes">→</button>
            </nav>
          )}
          {plusieurs && phase === 'revelation' && (
            <button type="button" className="rpg-menu-button" data-booster-retourner-tout onClick={retournerLesCinq} disabled={cascade}>
              Retourner les {cartesPage.length}
            </button>
          )}
          {phase === 'pause' && (
            <button type="button" className="rpg-menu-button rpg-menu-button--primary" data-booster-suivant onClick={() => prendreBooster(suivant)}>
              Booster suivant
            </button>
          )}
          {!toutRevele && (
            <button type="button" className="rpg-menu-button" data-souk-ceremonie-passer onClick={toutReveler}>
              {plusieurs ? 'Tout ouvrir' : 'Tout révéler'}
            </button>
          )}
          <button
            type="button"
            className="rpg-menu-button rpg-menu-button--primary"
            data-souk-ceremonie-ranger
            disabled={!toutRevele}
            title={toutRevele ? 'Les cartes sont déjà dans votre collection' : 'Laissez les cartes se retourner'}
            onClick={() => { onPlaySfx?.('menu'); onFermer?.(); }}
          >
            {lancement && ouverture.lancementIndex < ouverture.lancementTotal ? 'Ouvrir le booster suivant' : 'Tout ranger dans la collection'}
          </button>
        </footer>
      </section>
      {!mouvementReduit && <RpgBoosterEclats ref={eclatsRef} />}
    </div>
  );
}
