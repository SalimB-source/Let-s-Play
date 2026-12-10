import RpgCadreCarte from './RpgCadreCarte.jsx';
import { conseilsBooster, sonRevelationBooster } from './rpgBoosterConseils.js';
/**
 * La cérémonie d'ouverture — les cinq cartes d'un paquet, retournées une à une.
 *
 * C'est le seul moment du Souk qui doit faire plaisir : les cartes se
 * retournent l'une après l'autre — trois communes ou inhabituelles, la **rare
 * garantie**, puis la cinquième carte, celle qui peut être mythique —, chaque
 * carte tamponnée **Nouvelle**, **2ᵉ exemplaire** (la copie se garde et se joue
 * à deux en deck) ou **+22 ◈** (le doublon est remboursé), puis le total
 * encaissé et le bouton **« Tout ranger dans la collection »**.
 *
 * Elle est montée par l'écran du Souk **et par la page** pour le paquet qu'un
 * palier offre (`rpgProfil.js`) : dans les deux cas l'ouverture a déjà eu lieu
 * (`useSablierBourse.js` a rangé les cartes — et, pour un achat, débité le solde
 * — avant d'afficher quoi que ce soit). Fermer l'onglet en plein retournement ne
 * coûte donc rien, et « Tout ranger » ne fait que refermer la cérémonie.
 *
 * Un paquet **offert** (`ouverture.offert`) est le même paquet, sans caisse : le
 * sachet porte le niveau qui vient de sonner au lieu du prix, et la légende dit
 * qu'aucun crédit n'a été dépensé.
 *
 * **Tout révéler** termine la séquence à tout instant. `prefers-reduced-motion`
 * présente immédiatement toutes les cartes, sans sortie ni flottement.
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './rpg-souk.css';
import './rpg-bouclier.css';
import { classeBouclier } from './rpgBouclier.js';
import { cardById, cardFrameClass, cardRarityInfo, cardTypeLine } from './rpgCards.js';
import { TAMPON_CARTE, etatDeCarteRevelee as etatDeCarte, rayonParId } from './rpgBoosters.js';
import { creditsLisible } from './rpgCredits.js';
import RpgCreditIcon from './RpgCreditIcon.jsx';
import RpgCardCopyBadge from './RpgCardCopyBadge.jsx';

/** Une gravure vectorielle : pas de dépendance à la police emoji du mobile. */
function RuneSablier() {
  return (
    <svg className="rpg-souk__rune-sablier" viewBox="0 0 48 64" aria-hidden="true" focusable="false">
      <path d="M8 5h32M8 59h32M12 6v8c0 8 8 12 12 18-4 6-12 10-12 18v8M36 6v8c0 8-8 12-12 18 4 6 12 10 12 18v8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="m16 17 8 12 8-12ZM15 53l9-12 9 12Z" fill="currentColor" opacity=".8" />
      <path d="M24 33v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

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
      ? ', deuxième exemplaire gardé : deux copies jouables en deck'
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
          <img src={cardArt(carte)} alt="" width="176" height="238" />
          <RpgCadreCarte carte={carte} />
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
  // Le coffret se lit d'un seul coup ; seul le paquet a une chorégraphie.
  const une_a_une = cartes.length > 0 && cartes.length <= 6;
  const [mouvementReduit, setMouvementReduit] = useState(
    () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  );
  const [phase, setPhase] = useState(() => une_a_une && !mouvementReduit ? 'scelle' : 'termine');
  const [indicesReveles, setIndicesReveles] = useState(() => phase === 'termine' ? cartes.map((_, i) => i) : []);
  const revelesRef = useRef(new Set(indicesReveles));
  const focusRevelationRef = useRef(false);
  const revelees = indicesReveles.length;
  const [annonceRevelation, setAnnonceRevelation] = useState('');
  const [passee, setPassee] = useState(false);
  const [page, setPage] = useState(0);
  const nombrePages = Math.max(1, Math.ceil(cartes.length / 5));
  const pageCourante = Math.min(page, nombrePages - 1);
  const cartesPage = cartes.slice(pageCourante * 5, pageCourante * 5 + 5);
  const sceneRef = useRef(null);
  const paquetRef = useRef(null);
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

  useEffect(() => { setPage(0); }, [ouverture]);

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!media) return undefined;
    const suivre = () => setMouvementReduit(media.matches);
    suivre();
    media.addEventListener?.('change', suivre);
    return () => media.removeEventListener?.('change', suivre);
  }, []);

  // Timers annulés au démontage, à « Tout révéler » et si le système réduit le mouvement.
  useEffect(() => {
    if (mouvementReduit) {
      revelesRef.current = new Set(cartes.map((_, i) => i));
      setIndicesReveles([...revelesRef.current]);
      setPhase('termine');
      return undefined;
    }
    const suivante = { scelle: ['ouverture', 450], ouverture: ['sortie', 600], sortie: ['revelation', 1300] }[phase];
    if (!suivante) return undefined;
    const timer = setTimeout(() => setPhase(suivante[0]), suivante[1]);
    return () => clearTimeout(timer);
  }, [phase, mouvementReduit, cartes.length]);

  useEffect(() => {
    if (phase !== 'revelation') return undefined;
    if (revelees >= cartes.length) {
      // Le dernier retournement finit avant d'activer le rangement.
      const timer = setTimeout(() => setPhase('termine'), 400);
      return () => clearTimeout(timer);
    }
    // Le joueur choisit maintenant quelle carte retourner, et quand.
    return undefined;
  }, [phase, revelees, cartes.length]);

  // Chaque carte part du vrai centre du sachet, même avec plusieurs lignes
  // sur téléphone. Les wrappers séparent sortie, retournement et flottement.
  useLayoutEffect(() => {
    if (phase !== 'sortie') return undefined;
    const placer = () => {
      const paquet = paquetRef.current?.getBoundingClientRect();
      if (!paquet) return;
      sceneRef.current?.querySelectorAll('.rpg-souk__carte-place').forEach((place) => {
        // offset* reste indépendant de la transformation animée en cours.
        const scene = sceneRef.current.getBoundingClientRect();
        place.style.setProperty('--depart-x', `${paquet.left + paquet.width / 2 - scene.left - place.offsetLeft - place.offsetWidth / 2}px`);
        place.style.setProperty('--depart-y', `${paquet.top + paquet.height * .25 - scene.top - place.offsetTop - place.offsetHeight / 2}px`);
      });
    };
    placer();
    window.addEventListener('resize', placer);
    return () => window.removeEventListener('resize', placer);
  }, [phase]);

  // Le son de l'ouverture : le papier du sachet cède au moment où le sceau se
  // brise, avant que les cartes ne partent.
  useEffect(() => {
    if (phase !== 'ouverture') return;
    sonRef.current?.('page_turn');
  }, [phase]);

  useEffect(() => {
    if (!focusRevelationRef.current) return;
    const racine = sceneRef.current?.closest('[data-souk-ceremonie]');
    const cible = phase === 'termine' ? racine?.querySelector('[data-souk-ceremonie-ranger]')
      : racine?.querySelector('[data-booster-retourner]:not(:disabled)');
    cible?.focus({ preventScroll: true });
    if (phase === 'termine') focusRevelationRef.current = false;
  }, [indicesReveles, phase]);

  if (!ouverture) return null;
  const toutRevele = phase === 'termine';
  const total = ouverture.remboursement ?? 0;
  // Les deuxièmes exemplaires gardés ne rapportent pas de crédits : sans ce
  // compte, un paquet de doublons utiles se résumait à « 0 nouvelle ».
  const gardees = cartes.filter((detail) => etatDeCarte(detail) === 'exemplaire').length;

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
  };

  /** Tout révéler termine immédiatement les mouvements d'entrée. */
  const toutReveler = () => {
    const cachees = cartes.filter((_, i) => !revelesRef.current.has(i));
    if (cachees.length) onPlaySfx?.(sonRevelationBooster(cachees));
    focusRevelationRef.current = true;
    setPassee(true);
    revelesRef.current = new Set(cartes.map((_, i) => i));
    setIndicesReveles([...revelesRef.current]);
    setPhase('termine');
  };

  return (
    <div className={`rpg-souk__ceremonie${une_a_une ? ' is-paquet-anime' : ''}${passee ? ' is-passee' : ''}`} data-souk-ceremonie data-souk-phase={phase} data-souk-ceremonie-paquet={ouverture.paquets ?? 1} data-souk-ceremonie-offert={offert || undefined} data-souk-ceremonie-coffre={coffre || undefined} data-souk-ceremonie-niveau={niveau ? (ouverture.vers ?? null) : undefined}>
      <div className="rpg-souk__ceremonie-nappe" aria-hidden="true" />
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
          <p className="rpg-souk__ceremonie-aide">Touchez une carte pour la retourner. Clic droit ou appui long sur une carte révélée pour lire sa fiche.</p>
        </header>

        <div className="rpg-souk__ouverture-scene" ref={sceneRef}>
          {une_a_une && phase !== 'termine' && (
            <div className="rpg-souk__sachet-ancre" ref={paquetRef} aria-hidden="true">
              <div className="rpg-souk__sachet">
                <div className="rpg-souk__sachet-lueur" />
                <div className="rpg-souk__sachet-corps">
                  {vitrine && <img src={cardArt(vitrine)} alt="" />}
                  <span className="rpg-souk__sachet-marque">{lancement ? 'CADEAU' : coffre ? 'COFFRE' : niveau ? `NIVEAU ${ouverture.vers ?? ''}` : 'LE SOUK'}</span>
                  <span className="rpg-souk__sachet-rune"><RuneSablier /></span>
                  <span className="rpg-souk__sachet-legende">CINQ CARTES · UN DESTIN</span>
                </div>
                <div className="rpg-souk__sachet-languette"><span>LET’S PLAY · LE SOUK</span></div>
                <div className="rpg-souk__sachet-eclats">
                  {Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--eclat': i }} />)}
                </div>
              </div>
            </div>
          )}
          <ul className="rpg-souk__ceremonie-cartes" data-souk-ceremonie-revelees={revelees}>
            {cartesPage.map((detail, index) => (
              <li key={`${detail.id}-${pageCourante * 5 + index}`} className="rpg-souk__carte-place" data-booster-eclat={!passee && indicesReveles.includes(pageCourante * 5 + index) ? (detail.carte ?? cardById(detail.id))?.rarity : undefined} style={{ '--rang': index }}>
                {!indicesReveles.includes(pageCourante * 5 + index) && <button type="button" className="rpg-souk__retourner"
                  data-booster-retourner={pageCourante * 5 + index} disabled={phase !== 'revelation'}
                  aria-label={`Retourner la carte ${pageCourante * 5 + index + 1}`} onClick={() => revelerCarte(pageCourante * 5 + index)}>
                  <span>Retourner</span>
                </button>}
                <div className="rpg-souk__carte-flotte">
                  <div className={`rpg-souk__carte-retourne${indicesReveles.includes(pageCourante * 5 + index) ? ' is-revelee' : ''}`}>
                    <CarteRevelee detail={detail} cardArt={cardArt} index={index} visible={indicesReveles.includes(pageCourante * 5 + index)} />
                    <div className="rpg-souk__carte-verso" data-souk-carte-dos={!indicesReveles.includes(pageCourante * 5 + index) ? pageCourante * 5 + index : undefined} aria-hidden="true">
                      <span className="rpg-souk__carte-verso-cadre">
                        <span>LE SOUK</span><b><RuneSablier /></b><span>LET’S PLAY</span>
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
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
                {gardees ? <> {'·'} {gardees} deuxième{gardees > 1 ? 's' : ''} exemplaire{gardees > 1 ? 's' : ''} gardé{gardees > 1 ? 's' : ''}</> : ''}
                {total ? <> {'·'} {total} <RpgCreditIcon /> rendus par les doublons</> : ''}
              </>
            ) : phase === 'scelle' || phase === 'ouverture' ? 'Le sceau se brise…'
              : phase === 'sortie' ? 'Le Souk dévoile ses trésors…' : `${revelees} / ${cartes.length} retournées — à vous de choisir`}
          </p>
          {nombrePages > 1 && (
            <nav className="rpg-souk__ceremonie-pages" aria-label="Pages des cartes">
              <button type="button" className="rpg-menu-button" onClick={() => setPage(pageCourante - 1)} disabled={pageCourante === 0} aria-label="Cartes précédentes">←</button>
              <span role="status">{pageCourante + 1} / {nombrePages}</span>
              <button type="button" className="rpg-menu-button" onClick={() => setPage(pageCourante + 1)} disabled={pageCourante >= nombrePages - 1} aria-label="Cartes suivantes">→</button>
            </nav>
          )}
          {!toutRevele && (
            <button type="button" className="rpg-menu-button" data-souk-ceremonie-passer onClick={toutReveler}>
              Tout révéler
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
    </div>
  );
}
