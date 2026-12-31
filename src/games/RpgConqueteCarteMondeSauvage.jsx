import { useEffect, useLayoutEffect, useMemo, useRef, useState, useId } from 'react';
import { creditsLisible } from './rpgCredits.js';
import { etatLieuConquete, prochaineTourCarte, prerequisTourCarte, RPG_CARTE_ZOOM_MAX, zoomCarteBorne } from './rpgConqueteCarte.js';
import { AtlasIcon, MonumentCarte } from './RpgConqueteCarte.jsx';
import RpgObjetsTours from './RpgObjetsTours.jsx';
import './rpg-conquete-carte.css';
import './rpg-conquete-carte-monde-sauvage.css';
import {
  RPG_CARTE_MONDE_SAUVAGE_FICHIER,
  RPG_CARTE_MONDE_SAUVAGE_HAUTEUR,
  RPG_CARTE_MONDE_SAUVAGE_LARGEUR,
  RPG_CARTE_MONDE_SAUVAGE_REVISION,
  RPG_CONQUETE_LIEUX_MONDE_SAUVAGE,
  RPG_MONDE_SAUVAGE_DEBARQUEMENT,
  RPG_MONDE_SAUVAGE_SEGMENTS,
  RPG_MONDE_SAUVAGE_TOUR_IDS,
  RPG_MONDE_SAUVAGE_TRAJET,
  cheminMondeSauvage,
} from './rpgConqueteCarteMondeSauvage.js';

const ETATS = { conquise: 'Conquise', disponible: 'Disponible', 'en-cours': 'En cours', verrouillee: 'Verrouillée' };
const LARGEUR_CANEVA = 1100;
const HAUTEUR_CANEVA = LARGEUR_CANEVA * RPG_CARTE_MONDE_SAUVAGE_HAUTEUR / RPG_CARTE_MONDE_SAUVAGE_LARGEUR;

/** Même cadrage « voir toute la carte » que Bab El, ajusté aux cinq jalons
 * du Monde sauvage et à la taille fixe des repères sur petit écran. */
function vueEnsembleMondeSauvage(largeur, hauteur) {
  const points = RPG_MONDE_SAUVAGE_TRAJET.map(({ x, y }) => ({ x: x * LARGEUR_CANEVA / 100, y: y * HAUTEUR_CANEVA / 100 }));
  const xs = points.map(({ x }) => x), ys = points.map(({ y }) => y);
  const gauche = Math.min(...xs), droite = Math.max(...xs), haut = Math.min(...ys), bas = Math.max(...ys);
  const largeurRepere = largeur <= 600 ? 112 : largeur <= 850 ? 122 : 146;
  const hauteurRepere = largeur <= 600 ? 122 : largeur <= 850 ? 132 : 154;
  const margeHorizontale = largeurRepere / 2 + 18;
  const margeHaut = hauteurRepere * .72 + 18;
  const margeBas = hauteurRepere * .28 + 42 + 18;
  const zoom = largeur && hauteur ? Math.max(.1, Math.min(
    (largeur - margeHorizontale * 2) / Math.max(1, droite - gauche),
    (hauteur - margeHaut - margeBas) / Math.max(1, bas - haut),
    RPG_CARTE_ZOOM_MAX * 1.5,
  )) : 1;
  return {
    zoom,
    x: (gauche + droite) / 2,
    y: (haut + bas) / 2 + (margeBas - margeHaut) / (2 * zoom),
  };
}

function IconeCarte({ type }) {
  const chemins = {
    carte: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15',
    cible: 'M12 2v4m0 12v4M2 12h4m12 0h4M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
    liste: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
    retour: 'M20 12H4m6-6-6 6 6 6',
    ecran: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
    fleche: 'M4 12h16m-6-6 6 6-6 6',
    cadenas: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5V10Zm7 4v3',
    coche: 'm5 12 4 4L19 6',
    plus: 'M12 5v14M5 12h14',
    moins: 'M5 12h14',
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={chemins[type] ?? chemins.carte} /></svg>;
}

/** Carte indépendante : débarquement côtier, Sylve, prédateurs, puis eaux
 * intérieures et sanctuaire du large. Les repères et le tracé sont toujours alignés sur le fond 4K. */
export default function RpgConqueteCarteMondeSauvage({
  bilan,
  selection,
  onSelect,
  onOpen,
  objets = [],
  pleinEcran = false,
  onExit,
  onBackToBabEl,
  onChooseMap,
  onToggleFullscreen,
}) {
  const entrees = (bilan?.tours ?? []).filter(({ tour }) => RPG_MONDE_SAUVAGE_TOUR_IDS.includes(tour.id));
  const prochaine = prochaineTourCarte(entrees);
  const active = entrees.find(({ tour }) => tour.id === selection) ?? prochaine ?? entrees[0] ?? null;
  const lieu = active && RPG_CONQUETE_LIEUX_MONDE_SAUVAGE[active.tour.id];
  const viewportRef = useRef(null), terrainRef = useRef(null);
  const points = useRef(new Map()), geste = useRef(null), clicBloque = useRef(false);
  const ancreZoom = useRef(null), zoomActionRef = useRef(null);
  const suitEnsemble = useRef(true);
  const aideId = useId();
  const [panneau, setPanneau] = useState(null);
  const liste = panneau === 'tours';
  const [dimensions, setDimensions] = useState({ largeur: 0, hauteur: 0 });
  const [zoom, setZoom] = useState(1);
  const ensemble = useMemo(() => vueEnsembleMondeSauvage(dimensions.largeur, dimensions.hauteur), [dimensions.largeur, dimensions.hauteur]);
  const minimum = ensemble.zoom;
  const maximum = Math.max(RPG_CARTE_ZOOM_MAX, minimum * 1.5);
  const vueEntiere = zoom <= minimum + .001;
  const zoomRef = useRef(zoom); zoomRef.current = zoom;
  const bornesRef = useRef(null); bornesRef.current = { minimum, maximum };

  useEffect(() => {
    const viewport = viewportRef.current;
    const mesurer = () => {
      if (viewport?.clientWidth) setDimensions({ largeur: viewport.clientWidth, hauteur: viewport.clientHeight });
    };
    mesurer();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(mesurer) : null;
    if (viewport) observer?.observe(viewport);
    window.addEventListener('resize', mesurer);
    return () => { observer?.disconnect(); window.removeEventListener('resize', mesurer); };
  }, []);

  const bornerDefilement = (gauche, haut) => {
    const viewport = viewportRef.current, terrain = terrainRef.current;
    if (!viewport || !terrain) return { left: gauche, top: haut };
    return {
      left: Math.min(Math.max(0, gauche), Math.max(0, terrain.offsetWidth - viewport.clientWidth)),
      top: Math.min(Math.max(0, haut), Math.max(0, terrain.offsetHeight - viewport.clientHeight)),
    };
  };
  const appliquerDefilement = (gauche, haut) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const borne = bornerDefilement(gauche, haut);
    viewport.scrollLeft = borne.left;
    viewport.scrollTop = borne.top;
  };
  const cadrer = (x, y, nouvelleEchelle) => {
    ancreZoom.current = { x, y, centre: true };
    zoomRef.current = nouvelleEchelle;
    setZoom(nouvelleEchelle);
    if (nouvelleEchelle === zoom) recadrer();
  };
  const recadrer = () => {
    const ancre = ancreZoom.current, viewport = viewportRef.current;
    if (!ancre || !viewport?.clientWidth || zoom !== zoomRef.current) return;
    appliquerDefilement(
      ancre.x * zoomRef.current - (ancre.centre ? viewport.clientWidth / 2 : ancre.localX) + (terrainRef.current?.offsetLeft ?? 0),
      ancre.y * zoomRef.current - (ancre.centre ? viewport.clientHeight / 2 : ancre.localY) + (terrainRef.current?.offsetTop ?? 0),
    );
    ancreZoom.current = null;
  };
  const voirEnsemble = () => {
    suitEnsemble.current = true;
    cadrer(ensemble.x, ensemble.y, minimum);
  };
  const centrer = (id) => {
    const position = RPG_CONQUETE_LIEUX_MONDE_SAUVAGE[id];
    if (!position || suitEnsemble.current) return;
    cadrer(position.x * LARGEUR_CANEVA / 100, position.y * HAUTEUR_CANEVA / 100, zoomRef.current);
  };
  useLayoutEffect(() => {
    if (!dimensions.largeur) return;
    if (suitEnsemble.current) voirEnsemble();
    else {
      const viewport = viewportRef.current;
      const borne = zoomCarteBorne(zoomRef.current, minimum, maximum);
      if (borne !== zoomRef.current) { zoomRef.current = borne; setZoom(borne); }
      if (viewport) appliquerDefilement(viewport.scrollLeft, viewport.scrollTop);
    }
  }, [dimensions.largeur, dimensions.hauteur, pleinEcran]);
  useLayoutEffect(recadrer);

  const changerZoom = (valeur, clientX, clientY) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const rect = viewport.getBoundingClientRect();
    const localX = clientX == null ? viewport.clientWidth / 2 : clientX - rect.left;
    const localY = clientY == null ? viewport.clientHeight / 2 : clientY - rect.top;
    const valeurBornee = zoomCarteBorne(valeur, bornesRef.current.minimum, bornesRef.current.maximum);
    if (valeurBornee === zoomRef.current) return;
    ancreZoom.current = {
      x: (viewport.scrollLeft + localX - (terrainRef.current?.offsetLeft ?? 0)) / zoomRef.current,
      y: (viewport.scrollTop + localY - (terrainRef.current?.offsetTop ?? 0)) / zoomRef.current,
      localX,
      localY,
    };
    suitEnsemble.current = valeurBornee <= bornesRef.current.minimum + .001;
    zoomRef.current = valeurBornee;
    setZoom(valeurBornee);
  };
  const pointActif = () => {
    const viewport = viewportRef.current;
    const repere = viewport?.querySelector(`[data-conquete-selection="${active?.tour.id}"]`)?.getBoundingClientRect();
    const vue = viewport?.getBoundingClientRect();
    if (!repere || !vue) return [];
    const x = repere.left + repere.width / 2, y = repere.top + repere.height / 2;
    return x > vue.left && x < vue.right && y > vue.top && y < vue.bottom ? [x, y] : [];
  };
  zoomActionRef.current = changerZoom;
  useEffect(() => {
    const viewport = viewportRef.current;
    const molette = (event) => {
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1);
      zoomActionRef.current?.(zoomRef.current * Math.exp(-Math.max(-180, Math.min(180, delta)) * .002), event.clientX, event.clientY);
    };
    viewport?.addEventListener('wheel', molette, { passive: false });
    return () => viewport?.removeEventListener('wheel', molette);
  }, []);
  useEffect(() => {
    if (!pleinEcran || typeof document === 'undefined') return undefined;
    const focusAvant = document.activeElement;
    const debordementAvant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    viewportRef.current?.focus?.({ preventScroll: true });
    return () => {
      document.body.style.overflow = debordementAvant;
      if (focusAvant?.isConnected) focusAvant.focus?.({ preventScroll: true });
    };
  }, [pleinEcran]);

  if (!active || !lieu) return null;
  const prerequis = prerequisTourCarte(bilan?.tours ?? [], active.tour.id);
  const etat = etatLieuConquete(active);
  const largeurTerrain = Math.round(LARGEUR_CANEVA * zoom);
  const choisir = (id, recentrer = false) => {
    onSelect?.(id);
    setPanneau(null);
    if (recentrer) centrer(id);
  };
  const retourBabEl = () => {
    setPanneau(null);
    onBackToBabEl?.();
  };
  const pointerDown = (event) => {
    if (!points.current.size) clicBloque.current = false;
    if (event.button !== 0 || event.target.closest('.rpg-atlas__outils')) return;
    points.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (points.current.size === 1) geste.current = { x: event.clientX, y: event.clientY, distance: null, bouge: false };
    else {
      const [a, b] = [...points.current.values()];
      geste.current.distance = Math.hypot(a.x - b.x, a.y - b.y);
      geste.current.bouge = true;
    }
  };
  const pointerMove = (event) => {
    if (!points.current.has(event.pointerId) || !geste.current) return;
    const viewport = viewportRef.current;
    const ancien = points.current.get(event.pointerId);
    points.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const ensemblePoints = [...points.current.values()];
    if (ensemblePoints.length > 1 || Math.hypot(event.clientX - geste.current.x, event.clientY - geste.current.y) > 5) {
      geste.current.bouge = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    if (ensemblePoints.length === 2) {
      const distance = Math.hypot(ensemblePoints[0].x - ensemblePoints[1].x, ensemblePoints[0].y - ensemblePoints[1].y);
      if (geste.current.distance) changerZoom(zoomRef.current * distance / geste.current.distance,
        (ensemblePoints[0].x + ensemblePoints[1].x) / 2, (ensemblePoints[0].y + ensemblePoints[1].y) / 2);
      geste.current.distance = distance;
      geste.current.bouge = true;
    } else if (geste.current && viewport) {
      appliquerDefilement(viewport.scrollLeft - (event.clientX - ancien.x), viewport.scrollTop - (event.clientY - ancien.y));
    }
  };
  const pointerUp = (event) => {
    points.current.delete(event.pointerId);
    clicBloque.current = Boolean(geste.current?.bouge);
    if (!points.current.size) geste.current = null;
    else if (geste.current) geste.current.distance = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return <section
    className={`rpg-atlas rpg-atlas--monde-sauvage${pleinEcran ? ' rpg-atlas--plein-ecran' : ''}`}
    aria-label="Carte de l’expédition du Monde sauvage"
    data-map-monde-sauvage="oui"
    onKeyDown={(event) => {
      if (event.key === 'Escape') {
        if (panneau) {
          event.preventDefault();
          event.stopPropagation();
          setPanneau(null);
          viewportRef.current?.focus?.({ preventScroll: true });
        } else if (pleinEcran) {
          event.preventDefault();
          event.stopPropagation();
          onExit?.();
        }
        return;
      }
      if (!pleinEcran || event.key !== 'Tab') return;
      const controles = [...event.currentTarget.querySelectorAll('button:not(:disabled), [tabindex="0"]')]
        .filter((element) => element.getClientRects().length && !element.closest('[hidden]'));
      const premier = controles[0], dernier = controles.at(-1);
      if (event.shiftKey && document.activeElement === premier) { event.preventDefault(); dernier?.focus(); }
      if (!event.shiftKey && document.activeElement === dernier) { event.preventDefault(); premier?.focus(); }
    }}>
    <div className="rpg-atlas__barre">
      {pleinEcran && <button type="button" className="rpg-atlas__sortie" aria-label="Retourner à l’Atlas de Bab El" onClick={retourBabEl}><AtlasIcon type="retour" /></button>}
      <div className="rpg-atlas__titre"><AtlasIcon type="carte" /><span><small>EXPÉDITION · APRÈS BAB EL</small><strong>Le Monde sauvage</strong></span></div>
      {onChooseMap && <button type="button" className="rpg-atlas__changer-carte" onClick={onChooseMap}>Choisir la carte</button>}
    </div>
    <div className="rpg-atlas__corps">
      <div className="rpg-atlas__monde rpg-atlas__monde--sauvage">
        <div className="rpg-atlas__viewport rpg-monde-sauvage__viewport" ref={viewportRef}
          tabIndex={panneau ? -1 : 0} hidden={panneau && !pleinEcran} role="region"
          aria-label="Explorer la carte du Monde sauvage" aria-describedby={aideId}
          onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp}
          onClickCapture={(event) => { if (clicBloque.current) { event.preventDefault(); event.stopPropagation(); clicBloque.current = false; } }}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            const delta = { ArrowLeft: [-100, 0], ArrowRight: [100, 0], ArrowUp: [0, -100], ArrowDown: [0, 100] }[event.key];
            if (delta) { event.preventDefault(); appliquerDefilement(event.currentTarget.scrollLeft + delta[0], event.currentTarget.scrollTop + delta[1]); }
            if (event.key === '+' || event.key === '=') { event.preventDefault(); changerZoom(zoomRef.current * 1.2); }
            if (event.key === '-') { event.preventDefault(); changerZoom(zoomRef.current / 1.2); }
          }}>
          <div ref={terrainRef} className="rpg-atlas__terrain rpg-monde-sauvage__terrain"
            data-vue-ensemble={vueEntiere ? 'oui' : 'non'} data-zoom={zoom}
            style={{ width: `${largeurTerrain}px`, aspectRatio: `${RPG_CARTE_MONDE_SAUVAGE_LARGEUR} / ${RPG_CARTE_MONDE_SAUVAGE_HAUTEUR}` }}>
            <img className="rpg-atlas__peinture rpg-monde-sauvage__peinture"
              src={`${import.meta.env.BASE_URL}${RPG_CARTE_MONDE_SAUVAGE_FICHIER}?v=${RPG_CARTE_MONDE_SAUVAGE_REVISION}`}
              alt="" aria-hidden="true" draggable="false" decoding="async" fetchPriority="high"
              width={RPG_CARTE_MONDE_SAUVAGE_LARGEUR} height={RPG_CARTE_MONDE_SAUVAGE_HAUTEUR}
              data-map-background={RPG_CARTE_MONDE_SAUVAGE_FICHIER} />
            <svg className="rpg-atlas__chemins rpg-monde-sauvage__chemins" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {RPG_MONDE_SAUVAGE_SEGMENTS.map((segment) => {
                const destination = entrees.find(({ tour }) => tour.id === segment.vers);
                const segmentEtat = destination ? etatLieuConquete(destination) : 'verrouillee';
                return <path key={segment.id} d={cheminMondeSauvage(segment.depart, segment.arrivee)}
                  className={`is-${segmentEtat === 'conquise' ? 'conquis' : segmentEtat === 'disponible' || segmentEtat === 'en-cours' ? 'ouvert' : 'verrouillee'}`}
                  data-trajet-segment={segment.id} data-trajet-vers={segment.vers} />;
              })}
            </svg>
            <span className="rpg-monde-sauvage__debarquement" aria-hidden="true"
              style={{ left: `${RPG_MONDE_SAUVAGE_DEBARQUEMENT.x}%`, top: `${RPG_MONDE_SAUVAGE_DEBARQUEMENT.y}%` }}>
              <i /><b>01</b><small>DÉBARQUEMENT</small>
            </span>
            {entrees.map((entree) => {
              const repere = RPG_CONQUETE_LIEUX_MONDE_SAUVAGE[entree.tour.id];
              const statut = etatLieuConquete(entree);
              return <button type="button" key={entree.tour.id}
                className={`rpg-atlas-lieu is-${statut}${active.tour.id === entree.tour.id ? ' is-selectionne' : ''}`}
                style={{ left: `${repere.x}%`, top: `${repere.y}%`, '--lieu-couleur': repere.couleur }}
                data-conquete-selection={entree.tour.id}
                aria-pressed={active.tour.id === entree.tour.id}
                aria-controls={`${aideId}-fiche`}
                aria-label={`${entree.tour.nom} — ${ETATS[statut]} — ${entree.resume.vaincus} sur ${entree.resume.total} étages`}
                onClick={() => choisir(entree.tour.id)}>
                <span className="rpg-atlas-lieu__socle" />
                <MonumentCarte tourId={entree.tour.id} />
                {(entree.terminee || !entree.ouverte) && <span className="rpg-atlas-lieu__statut" aria-hidden="true">
                  <IconeCarte type={entree.terminee ? 'coche' : 'cadenas'} />
                </span>}
                <span className="rpg-atlas-lieu__nom">{repere.nom}<small>{entree.resume.vaincus}/{entree.resume.total} <span>étages</span></small></span>
              </button>;
            })}
          </div>
        </div>
        {panneau === 'objets' && <div className="rpg-atlas__liste rpg-atlas__liste--objets rpg-monde-sauvage__objets">
          <RpgObjetsTours objets={objets} />
        </div>}
        <div className="rpg-atlas__outils" role="group" aria-label="Navigation de la carte">
          {(!vueEntiere || (prochaine && prochaine.tour.id !== active.tour.id)) && <button type="button" data-atlas-control="recentrer"
            aria-label="Recentrer sur mon expédition" title="Mon expédition"
            onClick={() => choisir(prochaine?.tour.id ?? active.tour.id, true)}><AtlasIcon type="cible" /></button>}
          {!vueEntiere && <button type="button" data-atlas-control="vue-ensemble" aria-label="Voir toute la carte" title="Voir toute la carte"
            onClick={() => { setPanneau(null); voirEnsemble(); }}><AtlasIcon type="moins" /></button>}
          <button type="button" data-atlas-control="zoom" aria-label="Zoomer la carte" title="Zoomer"
            disabled={zoom >= maximum - .001} onClick={() => { setPanneau(null); changerZoom(zoom * 1.5, ...pointActif()); }}><AtlasIcon type="plus" /></button>
          <button type="button" data-atlas-control="liste" onClick={() => setPanneau(liste ? null : 'tours')} aria-pressed={liste}
            title={liste ? 'Carte' : 'Liste des tours'} aria-label={liste ? 'Afficher la carte' : 'Afficher la liste des tours'}>
            <AtlasIcon type={liste ? 'carte' : 'liste'} />
          </button>
          <button type="button" data-atlas-control="objets" onClick={() => setPanneau(panneau === 'objets' ? null : 'objets')}
            aria-pressed={panneau === 'objets'} title="Objets des tours"
            aria-label={panneau === 'objets' ? 'Fermer les objets des tours' : 'Afficher les objets des tours'}><AtlasIcon type="objet" /></button>
          {onBackToBabEl && <button type="button" data-atlas-control="bab-el" aria-label="Retourner à l’Atlas de Bab El" title="Atlas de Bab El"
            onClick={retourBabEl}><AtlasIcon type="retour" /></button>}
          {onToggleFullscreen && <button type="button" data-atlas-control="plein-ecran"
            aria-label={pleinEcran ? 'Réduire la carte' : 'Agrandir la carte'} title={pleinEcran ? 'Réduire la carte' : 'Agrandir la carte'}
            onClick={onToggleFullscreen}><AtlasIcon type="ecran" /></button>}
        </div>
        <aside id={`${aideId}-fiche`} className="rpg-atlas-fiche rpg-monde-sauvage__fiche"
          aria-label={`Détails de la tour ${active.tour.nom}`} data-tour-fiche={active.tour.id}
          style={{ '--lieu-couleur': lieu.couleur }}>
          <div className="rpg-atlas-fiche__visuel"><MonumentCarte tourId={active.tour.id} /></div>
          <div className="rpg-atlas-fiche__texte" aria-live="polite" aria-atomic="true">
            <small>EXPÉDITION {String(RPG_MONDE_SAUVAGE_TOUR_IDS.indexOf(active.tour.id) + 1).padStart(2, '0')} / {String(RPG_MONDE_SAUVAGE_TOUR_IDS.length).padStart(2, '0')} · {lieu.region}</small>
            <h3>{active.tour.nom}</h3>
            <span className={`rpg-atlas-fiche__etat is-${etat}`}>{!active.ouverte && <IconeCarte type="cadenas" />}{ETATS[etat]}</span>
            <p>{active.tour.resume}</p>
          </div>
          <div className="rpg-atlas-fiche__suivi">
            <div className="rpg-atlas-fiche__progression"><span>Ascension</span><b>{active.resume.vaincus} / {active.resume.total} étages</b></div>
            <div className="rpg-atlas-fiche__jauge" role="progressbar" aria-label={`Étages déblayés de ${active.tour.nom}`} aria-valuenow={active.resume.vaincus} aria-valuemin={0} aria-valuemax={active.resume.total}><span style={{ width: `${active.resume.total ? active.resume.vaincus / active.resume.total * 100 : 0}%` }} /></div>
            {active.gains && <p className="rpg-atlas-fiche__butin"><span aria-hidden="true">◈</span> {active.gains.reste > 0 ? `${creditsLisible(active.gains.reste)} crédits à conquérir` : 'Tous les crédits sont encaissés'}</p>}
            {!active.ouverte && <p className="rpg-atlas-fiche__verrou">Terminez {prerequis?.nom ?? 'la tour précédente'} pour ouvrir ce chemin.</p>}
            <button className="rpg-atlas-fiche__jouer" type="button" data-tour={active.tour.id} data-tour-jouer={active.tour.id}
              aria-label={`${!active.ouverte ? 'Tour verrouillée' : active.terminee ? 'Rejouer' : active.resume.vaincus ? 'Reprendre' : 'Jouer'} : ${active.tour.nom}`}
              disabled={!active.ouverte} onClick={() => { if (active.ouverte) onOpen?.(active.tour.id); }}>
              {!active.ouverte ? 'Tour verrouillée' : active.terminee ? 'Rejouer la tour' : active.resume.vaincus ? 'Reprendre la tour' : 'Jouer la tour'}
              <IconeCarte type={active.ouverte ? 'fleche' : 'cadenas'} />
            </button>
          </div>
        </aside>
        {liste && <div className="rpg-atlas__liste rpg-monde-sauvage__liste" role="group" aria-label="Tours du Monde sauvage">
          {entrees.map((entree, index) => {
            const statut = etatLieuConquete(entree);
            const repere = RPG_CONQUETE_LIEUX_MONDE_SAUVAGE[entree.tour.id];
            return <button type="button" key={entree.tour.id} className={`is-${statut}`} aria-pressed={active.tour.id === entree.tour.id}
              onClick={() => choisir(entree.tour.id, true)}>
              <b>{String(index + 2).padStart(2, '0')}</b><span><strong>{entree.tour.nom}</strong><small>{ETATS[statut]} · {entree.resume.vaincus}/{entree.resume.total} étages · {repere.region}</small></span>
              <IconeCarte type={!entree.ouverte ? 'cadenas' : entree.terminee ? 'coche' : 'fleche'} />
            </button>;
          })}
        </div>}
        <p id={aideId} className="rpg-atlas__aide">Glissez ou utilisez les flèches pour déplacer la carte, pincez ou utilisez la molette pour zoomer, puis choisissez une tour. Le trajet continu relie le débarquement à la Sylve, à la Canopée, puis aux eaux intérieures.</p>
      </div>
    </div>
    <footer className="rpg-atlas__legende">
      <span><i className="is-disponible" /> Disponible</span><span><i className="is-en-cours" /> En cours</span>
      <span><i className="is-conquise" /> Conquise</span><span><i className="is-verrouillee" /> Verrouillée</span>
      <strong>{entrees.filter((entree) => entree.terminee).length} / {RPG_MONDE_SAUVAGE_TOUR_IDS.length} tours conquises</strong>
    </footer>
  </section>;
}
