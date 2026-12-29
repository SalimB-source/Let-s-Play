import { useEffect, useLayoutEffect, useRef, useState, useId } from 'react';
import { creditsLisible } from './rpgCredits.js';
import { RPG_CONQUETE_LIEUX, RPG_CARTE_LARGEUR, RPG_CARTE_HAUTEUR, RPG_CARTE_ZOOM_MAX,
  RPG_CARTE_PEINTURE, RPG_CONQUETE_REGIONS,
  prochaineTourCarte, prerequisTourCarte, etatLieuConquete, zoomCarteBorne, cheminCarte } from './rpgConqueteCarte.js';
import { cleProgression } from '../lib/progressionScope.js';
import { dureeAnimation, rpgAnimationsReduites } from './rpgAnimations.js';
import { RPG_CARTE_DEBLOCAGES_CLE, RPG_CARTE_DEBLOCAGE_DUREE, etatDeblocagesCarte,
  nouveauxDeblocagesCarte, lireDeblocagesCarte, enregistrerDeblocagesCarte } from './rpgConqueteDeblocage.js';
import './rpg-conquete-carte.css';

const ETATS = { conquise: 'Conquise', disponible: 'Disponible', 'en-cours': 'En cours', verrouillee: 'Verrouillée' };
function AtlasIcon({ type, ...props }) {
  const chemins = { plus: 'M12 5v14M5 12h14', moins: 'M5 12h14', cible: 'M12 2v4m0 12v4M2 12h4m12 0h4M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
    ecran: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
    carte: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15',
    cadenas: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5V10Zm7 4v3',
    coche: 'm5 12 4 4L19 6', liste: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
    retour: 'M20 12H4m6-6-6 6 6 6', fermer: 'M18 6 6 18M6 6l12 12',
    fleche: 'M4 12h16m-6-6 6 6-6 6' };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={chemins[type] ?? chemins.carte} /></svg>;
}

/** Rendus fixes des vraies maquettes : même architecture, aucun contexte WebGL
 * ni mouvement sur la carte. Voir scripts/generate-conquete-towers.mjs.
 */
export function MonumentCarte({ tourId }) {
  return <img className="rpg-atlas-monument"
    src={`${import.meta.env.BASE_URL}sablier-conquete/tours/${tourId}.webp`}
    width="320" height="384" alt="" aria-hidden="true" draggable="false" decoding="async" loading="lazy"
    data-tower-model={tourId} data-tower-detruite="non" />;
}

export default function RpgConqueteCarte({ bilan, selection, onSelect, onOpen, onOpenExpedition, pleinEcran = false, onExit, onToggleFullscreen }) {
  // L’Atlas de Bab El garde ses douze repères et ses règles historiques ; les
  // trois nouvelles tours vivent sur leur carte dédiée après les Souverains.
  const tours = (bilan?.tours ?? []).filter(({ tour }) => RPG_CONQUETE_LIEUX[tour.id]);
  const expeditionDisponible = Boolean(bilan?.tours?.some(({ tour, terminee }) => tour.id === 'tour-des-souverains' && terminee));
  const prochaine = prochaineTourCarte(tours);
  const active = tours.find(t => t.tour.id === selection) ?? prochaine ?? tours[0];
  const lieu = active && RPG_CONQUETE_LIEUX[active.tour.id];
  const ficheRef = useRef(null), atlasRef = useRef(null), zoomActionRef = useRef(null);
  const [ficheOuverte, setFicheOuverte] = useState(false), [ficheDecalageX, setFicheDecalageX] = useState(0);
  const terrainRef = useRef(null);
  const viewportRef = useRef(null), points = useRef(new Map()), geste = useRef(null), clicBloque = useRef(false);
  const ancreZoom = useRef(null), initialisee = useRef(false);
  const [dimensions, setDimensions] = useState({ largeur: 0, hauteur: 0 }), [zoom, setZoom] = useState(RPG_CARTE_ZOOM_MAX), [liste, setListe] = useState(false);
  const { largeur, hauteur } = dimensions;
  const minimum = RPG_CARTE_ZOOM_MAX;
  const echelleRemplissage = Math.max(largeur / RPG_CARTE_LARGEUR, hauteur / RPG_CARTE_HAUTEUR);
  const zoomRef = useRef(zoom); zoomRef.current = zoom;
  const minimumRef = useRef(minimum); minimumRef.current = minimum;
  const aideId = useId();
  const precedentDeblocage = useRef(null);
  const [debloquages, setDebloquages] = useState([]);
  const [mouvementReduit, setMouvementReduit] = useState(false);
  const porteeDeblocages = cleProgression(RPG_CARTE_DEBLOCAGES_CLE);
  const signatureDeblocages = JSON.stringify(etatDeblocagesCarte(tours));
  const deblocage = debloquages[0] ?? null;
  useEffect(() => {
    if (!tours.length) return;
    const etat = JSON.parse(signatureDeblocages);
    const memeJoueur = precedentDeblocage.current?.portee === porteeDeblocages;
    const avant = memeJoueur ? precedentDeblocage.current.etat : lireDeblocagesCarte();
    const ajouts = nouveauxDeblocagesCarte(avant, etat).filter(id => RPG_CONQUETE_LIEUX[id]);
    precedentDeblocage.current = { portee: porteeDeblocages, etat };
    enregistrerDeblocagesCarte(etat);
    setDebloquages(file => [...new Set([...(memeJoueur ? file : []), ...ajouts])].filter(id => etat[id]));
  }, [signatureDeblocages, porteeDeblocages]);
  useEffect(() => {
    if (!deblocage) return;
    setMouvementReduit(rpgAnimationsReduites());
    const timer = window.setTimeout(() => setDebloquages(file => file[0] === deblocage ? file.slice(1) : file), dureeAnimation(RPG_CARTE_DEBLOCAGE_DUREE));
    return () => window.clearTimeout(timer);
  }, [deblocage]);


  useEffect(() => {
    const viewport = viewportRef.current;
    const mesurer = () => { if (viewport?.clientWidth) setDimensions({ largeur: viewport.clientWidth, hauteur: viewport.clientHeight }); };
    mesurer();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(mesurer) : null;
    if (viewport) observer?.observe(viewport);
    window.addEventListener('resize', mesurer);
    return () => { observer?.disconnect(); window.removeEventListener('resize', mesurer); };
  }, []);

  const bornerDefilement = (gauche, haut, echelle = zoomRef.current) => {
    const v = viewportRef.current;
    const t = terrainRef.current;
    if (!v) return { left: gauche, top: haut };
    const ox = t?.offsetLeft ?? 0;
    const oy = t?.offsetTop ?? 0;
    const minX = RPG_CARTE_PEINTURE.x * echelle + ox;
    const minY = RPG_CARTE_PEINTURE.y * echelle + oy;
    const maxX = (RPG_CARTE_PEINTURE.x + RPG_CARTE_PEINTURE.largeur) * echelle + ox - v.clientWidth;
    const maxYCarte = (RPG_CARTE_PEINTURE.y + RPG_CARTE_PEINTURE.hauteur) * echelle + oy - v.clientHeight;
    const ficheVisible = ficheOuverte && ficheRef.current && !ficheRef.current.hidden;
    const maxYFiche = ficheVisible ? ficheRef.current.offsetTop + ficheRef.current.offsetHeight + oy + 12 - v.clientHeight : -Infinity;
    const maxY = Math.max(maxYCarte, maxYFiche);
    return {
      left: maxX < minX ? (minX + maxX) / 2 : Math.min(maxX, Math.max(minX, gauche)),
      top: maxY < minY ? (minY + maxY) / 2 : Math.min(maxY, Math.max(minY, haut)),
    };
  };
  const appliquerDefilement = (gauche, haut, echelle = zoomRef.current) => {
    const v = viewportRef.current;
    if (!v) return;
    const borne = bornerDefilement(gauche, haut, echelle);
    v.scrollLeft = borne.left;
    v.scrollTop = borne.top;
  };
  const centrer = (id, nouvelleEchelle = zoomRef.current) => {
    const position = RPG_CONQUETE_LIEUX[id];
    if (!position) return;
    ancreZoom.current = { x: position.x * RPG_CARTE_LARGEUR / 100, y: position.y * RPG_CARTE_HAUTEUR / 100, centre: true };
    const zoomChange = nouvelleEchelle !== zoomRef.current;
    setZoom(nouvelleEchelle);
    const viewport = viewportRef.current;
    if (viewport) {
      appliquerDefilement(
        position.x * RPG_CARTE_LARGEUR * nouvelleEchelle / 100 - viewport.clientWidth / 2 + (terrainRef.current?.offsetLeft ?? 0),
        position.y * RPG_CARTE_HAUTEUR * nouvelleEchelle / 100 - viewport.clientHeight / 2 + (terrainRef.current?.offsetTop ?? 0),
        nouvelleEchelle,
      );
    }
    if (!zoomChange) ancreZoom.current = null;
  };
  const defiler = (dx, dy) => {
    const v = viewportRef.current;
    if (!v) return;
    const cible = bornerDefilement(v.scrollLeft + dx, v.scrollTop + dy);
    v.scrollTo({ left: cible.left, top: cible.top, behavior: rpgAnimationsReduites() ? 'auto' : 'smooth' });
  };
  useLayoutEffect(() => {
    if (!largeur) return;
    if (!initialisee.current) {
      initialisee.current = true;
      centrer(active?.tour.id, RPG_CARTE_ZOOM_MAX);
    } else if (zoomRef.current < minimum) {
      setZoom(minimum);
    } else {
      const v = viewportRef.current;
      if (v) appliquerDefilement(v.scrollLeft, v.scrollTop);
    }
  }, [largeur, hauteur, minimum, pleinEcran]);
  useLayoutEffect(() => {
    const a = ancreZoom.current, v = viewportRef.current;
    if (!a || !v) return;
    appliquerDefilement(
      a.x * zoom - (a.centre ? v.clientWidth / 2 : a.localX) + (terrainRef.current?.offsetLeft ?? 0),
      a.y * zoom - (a.centre ? v.clientHeight / 2 : a.localY) + (terrainRef.current?.offsetTop ?? 0),
      zoom,
    );
    ancreZoom.current = null;
  });
  useLayoutEffect(() => {
    const viewport = viewportRef.current, fiche = ficheRef.current;
    if (!ficheOuverte || liste || !viewport || !fiche || fiche.hidden) {
      setFicheDecalageX(0);
      return;
    }
    const marker = viewport.querySelector(`[data-conquete-selection="${active.tour.id}"]`);
    if (!marker) return;
    let frame = null;
    const demanderFrame = window.requestAnimationFrame?.bind(window) ?? ((callback) => window.setTimeout(callback, 0));
    const annulerFrame = window.cancelAnimationFrame?.bind(window) ?? window.clearTimeout.bind(window);
    const ajuster = () => {
      if (frame !== null) annulerFrame(frame);
      frame = demanderFrame(() => {
        frame = null;
        let vue = viewport.getBoundingClientRect(), ancre = marker.getBoundingClientRect(), boite = fiche.getBoundingClientRect();
        const marge = 12;
        const decalageHorizontal = () => {
          const centre = ancre.left + ancre.width / 2, gaucheCentre = centre - boite.width / 2;
          const gaucheMin = vue.left + marge, gaucheMax = Math.max(gaucheMin, vue.right - marge - boite.width);
          return Math.min(gaucheMax, Math.max(gaucheMin, gaucheCentre)) - gaucheCentre;
        };
        let decalage = vue.width && boite.width ? decalageHorizontal() : 0;
        if (Math.abs(decalage) > .5) {
          appliquerDefilement(viewport.scrollLeft - decalage, viewport.scrollTop);
          vue = viewport.getBoundingClientRect(); ancre = marker.getBoundingClientRect(); boite = fiche.getBoundingClientRect();
          decalage = decalageHorizontal();
        }
        setFicheDecalageX(actuel => Math.abs(actuel - decalage) > .5 ? decalage : actuel);
        const debordHaut = vue.top + marge - boite.top;
        const debordBas = boite.bottom - (vue.bottom - marge);
        if (debordHaut > 0) appliquerDefilement(viewport.scrollLeft, viewport.scrollTop - debordHaut);
        else if (debordBas > 0) appliquerDefilement(viewport.scrollLeft, viewport.scrollTop + debordBas);
      });
    };
    viewport.addEventListener('scroll', ajuster, { passive: true });
    window.addEventListener('resize', ajuster);
    ajuster();
    return () => {
      viewport.removeEventListener('scroll', ajuster);
      window.removeEventListener('resize', ajuster);
      if (frame !== null) annulerFrame(frame);
    };
  }, [ficheOuverte, active?.tour.id, liste, zoom, largeur, hauteur]);

  const changerZoom = (valeur, clientX, clientY) => {
    const v = viewportRef.current;
    if (!v) return;
    const rect = v.getBoundingClientRect();
    const localX = clientX == null ? v.clientWidth / 2 : clientX - rect.left;
    const localY = clientY == null ? v.clientHeight / 2 : clientY - rect.top;
    const valeurBornee = zoomCarteBorne(valeur, minimumRef.current);
    if (valeurBornee === zoomRef.current) return;
    ancreZoom.current = { x: (v.scrollLeft + localX - (terrainRef.current?.offsetLeft ?? 0)) / zoomRef.current, y: (v.scrollTop + localY - (terrainRef.current?.offsetTop ?? 0)) / zoomRef.current, localX, localY };
    zoomRef.current = valeurBornee;
    setZoom(valeurBornee);
  };
  zoomActionRef.current = changerZoom;
  useEffect(() => {
    const v = viewportRef.current;
    const molette = (event) => {
      event.preventDefault();
      if (minimumRef.current >= RPG_CARTE_ZOOM_MAX - .001) {
        const facteur = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? v.clientHeight : 1;
        appliquerDefilement(v.scrollLeft + event.deltaX * facteur, v.scrollTop + event.deltaY * facteur);
        return;
      }
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? v.clientHeight : 1);
      zoomActionRef.current(zoomRef.current * Math.exp(-Math.max(-180, Math.min(180, delta)) * .002), event.clientX, event.clientY);
    };
    v?.addEventListener('wheel', molette, { passive: false });
    return () => v?.removeEventListener('wheel', molette);
  }, []);
  useEffect(() => {
    if (!pleinEcran) return;
    const ancien = document.body.style.overflow;
    const focusAvant = document.activeElement;
    document.body.style.overflow = 'hidden';
    viewportRef.current?.focus?.({ preventScroll: true });
    return () => { document.body.style.overflow = ancien; if (focusAvant?.isConnected) focusAvant.focus?.({ preventScroll: true }); };
  }, [pleinEcran]);
  const fermerFiche = () => { setFicheOuverte(false); setListe(false); viewportRef.current?.focus?.({ preventScroll: true }); };
  const choisir = (id, recentrer = false, lireFiche = false) => {
    onSelect?.(id);
    if (lireFiche) { setListe(false); setFicheOuverte(true); }
    if (recentrer) {
      if (liste && !pleinEcran) {
        const planifier = window.requestAnimationFrame?.bind(window) ?? ((callback) => window.setTimeout(callback, 0));
        planifier(() => centrer(id, RPG_CARTE_ZOOM_MAX));
      } else centrer(id, RPG_CARTE_ZOOM_MAX);
    }
  };
  const pointerDown = (e) => {
    if (!points.current.size) clicBloque.current = false;
    if (e.button !== 0 || e.target.closest('.rpg-atlas__zoom')) return;
    points.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (points.current.size === 1) geste.current = { x: e.clientX, y: e.clientY, distance: null, bouge: false };
    else {
      const [a, b] = [...points.current.values()];
      geste.current.distance = Math.hypot(a.x - b.x, a.y - b.y);
      geste.current.bouge = true;
    }
  };
  const pointerMove = (e) => {
    if (!points.current.has(e.pointerId)) return;
    const ancien = points.current.get(e.pointerId);
    points.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const ensemble = [...points.current.values()];
    if (ensemble.length > 1 || Math.hypot(e.clientX - geste.current.x, e.clientY - geste.current.y) > 5) {
      geste.current.bouge = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (ensemble.length === 2) {
      const distance = Math.hypot(ensemble[0].x - ensemble[1].x, ensemble[0].y - ensemble[1].y);
      if (geste.current.distance) changerZoom(zoomRef.current * distance / geste.current.distance, (ensemble[0].x + ensemble[1].x) / 2, (ensemble[0].y + ensemble[1].y) / 2);
      geste.current.distance = distance; geste.current.bouge = true;
    } else if (geste.current) {
      if (Math.hypot(e.clientX - geste.current.x, e.clientY - geste.current.y) > 5) geste.current.bouge = true;
      appliquerDefilement(viewportRef.current.scrollLeft - (e.clientX - ancien.x), viewportRef.current.scrollTop - (e.clientY - ancien.y));
    }
  };
  const pointerUp = (e) => {
    points.current.delete(e.pointerId);
    clicBloque.current = Boolean(geste.current?.bouge);
    if (!points.current.size) geste.current = null;
    else if (geste.current) geste.current.distance = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  useEffect(() => {
    if (ficheOuverte) ficheRef.current?.querySelector('button')?.focus?.({ preventScroll: true });
  }, [ficheOuverte, active?.tour.id]);
  useEffect(() => {
    if (!deblocage || !largeur) return;
    // Montrer le nouveau lieu sans ouvrir sa fiche ni changer la sélection.
    setListe(false); setFicheOuverte(false);
    centrer(deblocage, RPG_CARTE_ZOOM_MAX);
  }, [deblocage, largeur]);
  const prerequis = active ? prerequisTourCarte(tours, active.tour.id) : null;
  if (!active || !lieu) return null;
  return <section ref={atlasRef} className={`rpg-atlas${pleinEcran ? ' rpg-atlas--plein-ecran' : ''}`} aria-label="Carte interactive des tours de Bab El"
    onKeyDown={e => {
      if (e.key === 'Escape') {
        if (ficheOuverte || liste) { e.preventDefault(); e.stopPropagation(); fermerFiche(); }
        else if (pleinEcran) { e.preventDefault(); e.stopPropagation(); onExit?.(); }
        return;
      }
      if (!pleinEcran) return;
      if (e.key === 'Tab') {
        const controles = [...atlasRef.current.querySelectorAll('button:not(:disabled), [tabindex="0"]')].filter(el => el.getClientRects().length && !el.closest('[hidden]'));
        const premier = controles[0], dernier = controles.at(-1);
        if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier?.focus(); }
        if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier?.focus(); }
      }
    }}>
    <div className="rpg-atlas__barre">
      {pleinEcran && <button type="button" className="rpg-atlas__sortie" aria-label="Retour au menu" onClick={onExit}><AtlasIcon type="retour" /></button>}
      <div className="rpg-atlas__titre"><AtlasIcon type="carte" /><span><small>LE MONDE DU SABLIER</small><strong>Les terres de Bab El</strong></span></div>
      <div className="rpg-atlas__outils" role="group" aria-label="Navigation de la carte">
        {onToggleFullscreen && <button type="button" aria-label={pleinEcran ? 'Réduire la carte' : 'Agrandir la carte'} onClick={onToggleFullscreen}><AtlasIcon type="ecran" /></button>}
        <button type="button" onClick={() => { setListe(!liste); setFicheOuverte(false); }} aria-pressed={liste} aria-label={liste ? 'Afficher la carte' : 'Afficher la liste des tours'}><AtlasIcon type={liste ? 'carte' : 'liste'} /><span>{liste ? 'Carte' : 'Liste'}</span></button>
        <button type="button" aria-label="Recentrer sur mon ascension" onClick={() => { setListe(false); setFicheOuverte(false); choisir(prochaine?.tour.id ?? active.tour.id, true); }}><AtlasIcon type="cible" /><span>Mon ascension</span></button>
        {expeditionDisponible && onOpenExpedition && <button type="button" data-open-monde-sauvage aria-label="Ouvrir l’Atlas du Monde sauvage" onClick={onOpenExpedition}><AtlasIcon type="fleche" /><span>Monde sauvage</span></button>}
      </div>
    </div>
    <div className="rpg-atlas__deblocage-annonce" role="status" aria-live="polite" aria-atomic="true">
      {deblocage && <span key={deblocage} className="rpg-atlas__deblocage-message"><AtlasIcon type="coche" /><span><small>TOUR DÉBLOQUÉE</small><strong>{tours.find(e => e.tour.id === deblocage)?.tour.nom}</strong></span></span>}
    </div>
    <div className="rpg-atlas__corps">
      <div className="rpg-atlas__monde">
        <div className="rpg-atlas__viewport" ref={viewportRef} style={{ '--atlas-hauteur-monde': `${RPG_CARTE_HAUTEUR * zoom}px` }} tabIndex={liste ? -1 : 0} hidden={liste && !pleinEcran}
          role="region" aria-label="Explorer la carte" aria-describedby={aideId}
          onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp}
          onClickCapture={e => { if (clicBloque.current) { e.preventDefault(); e.stopPropagation(); clicBloque.current = false; } }}
          onKeyDown={e => { if (e.target !== e.currentTarget) return; const delta = { ArrowLeft: [-100, 0], ArrowRight: [100, 0], ArrowUp: [0, -100], ArrowDown: [0, 100] }[e.key]; if (delta) { e.preventDefault(); appliquerDefilement(e.currentTarget.scrollLeft + delta[0], e.currentTarget.scrollTop + delta[1]); } if (e.key === '+' || e.key === '=') { e.preventDefault(); changerZoom(zoom * 1.2); } if (e.key === '-') { e.preventDefault(); changerZoom(zoom / 1.2); } }}>
          <div ref={terrainRef} className="rpg-atlas__terrain" data-vue-ensemble={zoom < .6 ? 'oui' : 'non'} style={{ width: `${RPG_CARTE_LARGEUR * zoom}px`, height: `${RPG_CARTE_HAUTEUR * zoom}px` }}>
            <div className="rpg-atlas__fond" aria-hidden="true" />
            <img className="rpg-atlas__peinture" src={`${import.meta.env.BASE_URL}sablier-conquete/carte-bab-el.webp?v=carte-bab-el-4k`} alt="" draggable="false"
              width={RPG_CARTE_PEINTURE.largeur} height={RPG_CARTE_PEINTURE.hauteur}
              style={{ left: `${RPG_CARTE_PEINTURE.x / RPG_CARTE_LARGEUR * 100}%`, top: `${RPG_CARTE_PEINTURE.y / RPG_CARTE_HAUTEUR * 100}%`, width: `${RPG_CARTE_PEINTURE.largeur / RPG_CARTE_LARGEUR * 100}%`, height: `${RPG_CARTE_PEINTURE.hauteur / RPG_CARTE_HAUTEUR * 100}%` }} />
            <svg className="rpg-atlas__chemins" viewBox={`0 0 ${RPG_CARTE_LARGEUR} ${RPG_CARTE_HAUTEUR}`} aria-hidden="true">
              {RPG_CONQUETE_REGIONS.map((region) => <g key={region.id} className="rpg-atlas__region">
                <rect x={region.x / 100 * RPG_CARTE_LARGEUR} y={region.y / 100 * RPG_CARTE_HAUTEUR} width={region.w / 100 * RPG_CARTE_LARGEUR} height={region.h / 100 * RPG_CARTE_HAUTEUR} rx="22" />
              </g>)}
              {tours.map(entree => {
                const precedent = prerequisTourCarte(tours, entree.tour.id);
                const a = precedent && RPG_CONQUETE_LIEUX[precedent.id], b = RPG_CONQUETE_LIEUX[entree.tour.id];
                return a && b ? <path key={entree.tour.id} d={cheminCarte(a, b)} pathLength={deblocage === entree.tour.id && !mouvementReduit ? 1000 : undefined} className={`${entree.terminee ? 'is-conquis' : entree.ouverte ? 'is-ouvert' : ''}${deblocage === entree.tour.id && !mouvementReduit ? ' is-deblocage' : ''}`} /> : null;
              })}
            </svg>
            {RPG_CONQUETE_REGIONS.map((region) => <span key={region.id} className="rpg-atlas__region-nom" style={{ left: `${region.x + region.w / 2}%`, top: `${region.y + 1.5}%` }}>{region.nom}</span>)}
            <span className="rpg-atlas__mer" aria-hidden="true" style={{ left: `${(3 / 100 * RPG_CARTE_PEINTURE.largeur + RPG_CARTE_PEINTURE.x) / RPG_CARTE_LARGEUR * 100}%`, top: `${(34 / 100 * RPG_CARTE_PEINTURE.hauteur + RPG_CARTE_PEINTURE.y) / RPG_CARTE_HAUTEUR * 100}%` }}>LA MER DES ÉCHOS</span>
            <span className="rpg-atlas__rose" aria-hidden="true" style={{ right: `${(1 - (RPG_CARTE_PEINTURE.x + RPG_CARTE_PEINTURE.largeur - RPG_CARTE_PEINTURE.largeur * 0.04) / RPG_CARTE_LARGEUR) * 100}%`, bottom: `${(1 - (RPG_CARTE_PEINTURE.y + RPG_CARTE_PEINTURE.hauteur - RPG_CARTE_PEINTURE.hauteur * 0.06) / RPG_CARTE_HAUTEUR) * 100}%` }}>N<span>✦</span>S</span>
            {tours.map((entree, i) => {
              const repere = RPG_CONQUETE_LIEUX[entree.tour.id];
              if (!repere) return null;
              const etat = etatLieuConquete(entree);
              return <button type="button" key={entree.tour.id}
                className={`rpg-atlas-lieu is-${etat}${active.tour.id === entree.tour.id ? ' is-selectionne' : ''}${deblocage === entree.tour.id ? ' is-debloquee' : ''}${mouvementReduit ? ' is-mouvement-reduit' : ''}`}
                style={{ left: `${repere.x}%`, top: `${repere.y}%`, '--lieu-couleur': repere.couleur }}
                data-conquete-selection={entree.tour.id} aria-pressed={active.tour.id === entree.tour.id}
                aria-expanded={active.tour.id === entree.tour.id && ficheOuverte} aria-controls={`${aideId}-fiche`}
                aria-label={`${entree.tour.nom} — ${ETATS[etat]} — ${entree.resume.vaincus} sur ${entree.resume.total} étages`}
                onClick={() => choisir(entree.tour.id, false, true)}>
                {deblocage === entree.tour.id && <span key={deblocage} className="rpg-atlas-deblocage" data-deblocage-tour={deblocage} aria-hidden="true">
                  <i className="rpg-atlas-deblocage__halo" /><i className="rpg-atlas-deblocage__onde" />
                  <span className="rpg-atlas-deblocage__cadenas"><span className="rpg-atlas-deblocage__demi is-gauche"><AtlasIcon type="cadenas" /></span><span className="rpg-atlas-deblocage__demi is-droite"><AtlasIcon type="cadenas" /></span><i /><i /></span>
                  <span className="rpg-atlas-deblocage__eclats">{Array.from({ length: 8 }, (_, j) => <i key={j} style={{ '--eclat-angle': `${j * 45}deg` }} />)}</span>
                </span>}
                <span className="rpg-atlas-lieu__socle" />
                <MonumentCarte tourId={entree.tour.id} />
                <span className="rpg-atlas-lieu__numero" aria-hidden="true">{entree.terminee ? <AtlasIcon type="coche" /> : !entree.ouverte ? <AtlasIcon type="cadenas" /> : String(i + 1).padStart(2, '0')}</span>
                <span className="rpg-atlas-lieu__nom">{repere.nom}<small>{entree.resume.vaincus}/{entree.resume.total} <span>étages</span></small></span>
              </button>;
            })}
            <aside id={`${aideId}-fiche`} ref={ficheRef} hidden={!ficheOuverte} className="rpg-atlas-fiche" aria-label={`Détails de la tour ${active.tour.nom}`} data-tour-fiche={active.tour.id}
              style={{ left: `${lieu.x}%`, top: `calc(${lieu.y}% + 52px)`, '--lieu-couleur': lieu.couleur, '--atlas-fiche-decalage-x': `${ficheDecalageX}px` }}>
              <header className="rpg-atlas-fiche__entete">
                <div className="rpg-atlas-fiche__region"><span />{lieu.region}</div>
                <button type="button" className="rpg-atlas-fiche__retour" aria-label={`Fermer la fiche de ${active.tour.nom}`} onClick={fermerFiche}><AtlasIcon type="fermer" /></button>
              </header>
              <div className="rpg-atlas-fiche__principal">
                <div className="rpg-atlas-fiche__visuel"><MonumentCarte tourId={active.tour.id} /><span className={`rpg-atlas-fiche__etat is-${etatLieuConquete(active)}`}>{!active.ouverte && <AtlasIcon type="cadenas" />}{ETATS[etatLieuConquete(active)]}</span></div>
                <div className="rpg-atlas-fiche__texte" aria-live="polite" aria-atomic="true">
                  <small>TOUR {String(tours.indexOf(active) + 1).padStart(2, '0')} / {String(tours.length).padStart(2, '0')}</small>
                  <h3>{active.tour.nom}</h3><p>{active.tour.resume}</p>
                </div>
              </div>
              <div className="rpg-atlas-fiche__progression"><span>Ascension</span><b>{active.resume.vaincus} / {active.resume.total}</b></div>
              <div className="rpg-atlas-fiche__jauge" role="progressbar" aria-label={`Étages déblayés de ${active.tour.nom}`} aria-valuenow={active.resume.vaincus} aria-valuemin={0} aria-valuemax={active.resume.total}><span style={{ width: `${active.resume.total ? active.resume.vaincus / active.resume.total * 100 : 0}%` }} /></div>
              {active.gains && <div className="rpg-atlas-fiche__butin"><span>◈</span><div><strong>{creditsLisible(active.gains.reste)} crédits</strong><small>{active.gains.reste > 0 ? 'de progression à conquérir' : 'de progression restant · tout est encaissé'}</small></div></div>}
              {!active.ouverte && <p className="rpg-atlas-fiche__verrou">Terminez {prerequis?.nom ?? 'la tour précédente'} pour ouvrir ce chemin.</p>}
              <button className="rpg-atlas-fiche__jouer" type="button" data-tour={active.tour.id} data-tour-libre={active.tour.id} disabled={!active.ouverte}
                onClick={() => { if (active.ouverte) onOpen?.(active.tour.id); }}>{!active.ouverte ? 'Chemin verrouillé' : active.terminee ? 'Revisiter la tour' : active.resume.vaincus ? 'Reprendre l’ascension' : 'Explorer la tour'}<AtlasIcon type={active.ouverte ? 'fleche' : 'cadenas'} /></button>
            </aside>
          </div>
        </div>
        {liste && <div className="rpg-atlas__liste" role="group" aria-label="Toutes les tours de Bab El">
          {tours.map((entree, i) => {
            const etat = etatLieuConquete(entree);
            return <button type="button" key={entree.tour.id} className={`is-${etat}`} aria-pressed={active.tour.id === entree.tour.id} onClick={() => choisir(entree.tour.id, true, true)}><b>{String(i + 1).padStart(2, '0')}</b><span><strong>{entree.tour.nom}</strong><small>{ETATS[etat]} · {entree.resume.vaincus}/{entree.resume.total} étages</small></span><AtlasIcon type={!entree.ouverte ? 'cadenas' : entree.terminee ? 'coche' : 'fleche'} /></button>;
          })}
        </div>}
        {!liste && <div className="rpg-atlas__defilements" aria-label="Défilement de la carte">
          <button type="button" className="rpg-atlas__defilement is-gauche" aria-label="Défiler la carte vers la gauche" onClick={() => defiler(-320, 0)}><AtlasIcon type="fleche" /></button>
          <button type="button" className="rpg-atlas__defilement is-droite" aria-label="Défiler la carte vers la droite" onClick={() => defiler(320, 0)}><AtlasIcon type="fleche" /></button>
          <button type="button" className="rpg-atlas__defilement is-haut" aria-label="Défiler la carte vers le haut" onClick={() => defiler(0, -320)}><AtlasIcon type="fleche" /></button>
          <button type="button" className="rpg-atlas__defilement is-bas" aria-label="Défiler la carte vers le bas" onClick={() => defiler(0, 320)}><AtlasIcon type="fleche" /></button>
        </div>}
        <p id={aideId} className="rpg-atlas__aide">Glissez pour explorer · Utilisez les flèches pour déplacer la carte · Choisissez une tour</p>
      </div>
    </div>
    <footer className="rpg-atlas__legende"><span><i className="is-disponible" /> Disponible</span><span><i className="is-en-cours" /> En cours</span><span><i className="is-conquise" /> Conquise</span><span><i className="is-verrouillee" /> Verrouillée</span><strong>{bilan.terminees} / {tours.length} tours conquises</strong></footer>
  </section>;
}
