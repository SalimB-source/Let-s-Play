import { useEffect, useLayoutEffect, useMemo, useRef, useState, useId } from 'react';
import { creditsLisible } from './rpgCredits.js';
import { RPG_CONQUETE_LIEUX, RPG_LIEU_SEMAINE, RPG_CARTE_LARGEUR, RPG_CARTE_HAUTEUR, RPG_CARTE_ZOOM_MAX,
  RPG_CARTE_PEINTURE, RPG_CARTE_ZOOM_NOMS, vueEnsembleCarte, largeurTourCarte,
  prochaineTourCarte, prerequisToursCarte, etatLieuConquete, zoomCarteBorne, cheminCarte } from './rpgConqueteCarte.js';
import { cleProgression } from '../lib/progressionScope.js';
import { dureeAnimation, rpgAnimationsReduites } from './rpgAnimations.js';
import { RPG_CARTE_DEBLOCAGES_CLE, RPG_CARTE_DEBLOCAGE_DUREE, etatDeblocagesCarte,
  nouveauxDeblocagesCarte, lireDeblocagesCarte, enregistrerDeblocagesCarte } from './rpgConqueteDeblocage.js';
import RpgObjetsTours, { ImageObjet } from './RpgObjetsTours.jsx';
import './rpg-conquete-carte.css';

const ETATS = { conquise: 'Conquise', disponible: 'Disponible', 'en-cours': 'En cours', verrouillee: 'Verrouillée' };
export function AtlasIcon({ type, ...props }) {
  const chemins = { plus: 'M12 5v14M5 12h14', moins: 'M5 12h14', cible: 'M12 2v4m0 12v4M2 12h4m12 0h4M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
    ecran: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
    carte: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15',
    cadenas: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5V10Zm7 4v3',
    coche: 'm5 12 4 4L19 6', liste: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
    objet: 'M5 9h14l-1.5 11h-11L5 9Zm3.5 0V7a3.5 3.5 0 0 1 7 0v2',
    livre: 'M12 6v14M12 6C10 4.5 7 4 3 4v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2',
    retour: 'M20 12H4m6-6-6 6 6 6', fermer: 'M18 6 6 18M6 6l12 12',
    fleche: 'M4 12h16m-6-6 6 6-6 6' };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={chemins[type] ?? chemins.carte} /></svg>;
}

/** Barre d'étages, un cran par étage déblayé ou à venir. */
export function BarreEtages({ vaincus, total }) {
  return <span className="rpg-atlas-barre" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} className={i < vaincus ? 'is-vaincu' : undefined} />)}</span>;
}

/** Rendus fixes des vraies maquettes : même architecture, aucun contexte WebGL
 * ni mouvement sur la carte. Voir scripts/generate-conquete-towers.mjs.
 */
export function MonumentCarte({ tourId }) {
  const revision = tourId === 'tour-de-la-sylve' ? '?v=sylve-tower-v2' : '';
  return <img className="rpg-atlas-monument"
    src={`${import.meta.env.BASE_URL}sablier-conquete/tours/${tourId}.webp${revision}`}
    width="320" height="384" alt="" aria-hidden="true" draggable="false" decoding="async" loading="lazy"
    data-tower-model={tourId} data-tower-detruite="non" />;
}

export default function RpgConqueteCarte({ bilan, selection, onSelect, onOpen, onOpenExpedition, onChooseMap, pleinEcran = false, onExit, onToggleFullscreen, semaine = null }) {
  // Bab El garde ses douze repères ; l’expédition a son propre atlas. La tour
  // de la semaine reste un raccourci isolé, hors de la progression historique.
  const tours = (bilan?.tours ?? []).filter(({ tour }) => RPG_CONQUETE_LIEUX[tour.id]);
  const expeditionDisponible = Boolean(bilan?.tours?.some(({ tour, terminee }) => tour.id === 'tour-des-souverains' && terminee));
  const [semaineChoisie, setSemaineChoisie] = useState(false);
  const surSemaine = Boolean(semaine) && semaineChoisie;
  const prochaine = prochaineTourCarte(tours);
  const active = surSemaine ? semaine : tours.find(t => t.tour.id === selection) ?? prochaine ?? tours[0];
  const lieuDe = (id) => (semaine && id === semaine.tour.id ? RPG_LIEU_SEMAINE : RPG_CONQUETE_LIEUX[id]);
  const lieu = active && lieuDe(active.tour.id);
  const atlasRef = useRef(null), zoomActionRef = useRef(null);
  const terrainRef = useRef(null);
  const viewportRef = useRef(null), points = useRef(new Map()), geste = useRef(null), clicBloque = useRef(false);
  const ancreZoom = useRef(null);
  const [dimensions, setDimensions] = useState({ largeur: 0, hauteur: 0 }), [zoom, setZoom] = useState(1), [panneau, setPanneau] = useState(null);
  // Deux panneaux au choix par-dessus la carte : la liste des tours ou les objets.
  const liste = panneau === 'tours';
  const setListe = (ouverte) => setPanneau(ouverte ? 'tours' : null);
  const { largeur, hauteur } = dimensions;
  const ensemble = useMemo(() => largeur && hauteur ? vueEnsembleCarte(largeur, hauteur) : { zoom: 1, x: 0, y: 0 }, [largeur, hauteur]);
  const minimum = ensemble.zoom, maximum = Math.max(RPG_CARTE_ZOOM_MAX, minimum * 1.5);
  const vueEntiere = zoom <= minimum + .001;
  const zoomRef = useRef(zoom); zoomRef.current = zoom;
  const bornesRef = useRef(null); bornesRef.current = { minimum, maximum };
  // La vue d'ensemble reste une vue d'ensemble quand l'écran tourne ou change de taille.
  const suitEnsemble = useRef(true);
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
    const maxY = (RPG_CARTE_PEINTURE.y + RPG_CARTE_PEINTURE.hauteur) * echelle + oy - v.clientHeight;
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
  const cadrer = (x, y, nouvelleEchelle) => {
    ancreZoom.current = { x, y, centre: true };
    zoomRef.current = nouvelleEchelle;
    setZoom(nouvelleEchelle);
    // Même zoom : aucun rendu à attendre, on déplace tout de suite.
    if (nouvelleEchelle === zoom) recadrer();
  };
  const recadrer = () => {
    const a = ancreZoom.current, v = viewportRef.current;
    // Un zoom demandé mais pas encore dessiné : attendre le rendu à la bonne taille.
    if (!a || !v || zoom !== zoomRef.current) return;
    appliquerDefilement(
      a.x * zoomRef.current - (a.centre ? v.clientWidth / 2 : a.localX) + (terrainRef.current?.offsetLeft ?? 0),
      a.y * zoomRef.current - (a.centre ? v.clientHeight / 2 : a.localY) + (terrainRef.current?.offsetTop ?? 0),
    );
    ancreZoom.current = null;
  };
  const voirEnsemble = () => { suitEnsemble.current = true; cadrer(ensemble.x, ensemble.y, minimum); };
  /** Amène une tour au centre sans changer le zoom ; en vue d'ensemble, elle est déjà visible. */
  const centrer = (id) => {
    const position = lieuDe(id);
    if (!position || suitEnsemble.current) return;
    cadrer(position.x * RPG_CARTE_LARGEUR / 100, position.y * RPG_CARTE_HAUTEUR / 100, zoomRef.current);
  };
  useLayoutEffect(() => {
    if (!largeur) return;
    if (suitEnsemble.current) voirEnsemble();
    else {
      const v = viewportRef.current, borne = zoomCarteBorne(zoomRef.current, minimum, maximum);
      if (borne !== zoomRef.current) setZoom(borne);
      if (v) appliquerDefilement(v.scrollLeft, v.scrollTop, borne);
    }
  }, [largeur, hauteur, pleinEcran]);
  useLayoutEffect(recadrer);

  const changerZoom = (valeur, clientX, clientY) => {
    const v = viewportRef.current;
    if (!v) return;
    const rect = v.getBoundingClientRect();
    const localX = clientX == null ? v.clientWidth / 2 : clientX - rect.left;
    const localY = clientY == null ? v.clientHeight / 2 : clientY - rect.top;
    const valeurBornee = zoomCarteBorne(valeur, bornesRef.current.minimum, bornesRef.current.maximum);
    if (valeurBornee === zoomRef.current) return;
    ancreZoom.current = { x: (v.scrollLeft + localX - (terrainRef.current?.offsetLeft ?? 0)) / zoomRef.current, y: (v.scrollTop + localY - (terrainRef.current?.offsetTop ?? 0)) / zoomRef.current, localX, localY };
    suitEnsemble.current = valeurBornee <= bornesRef.current.minimum + .001;
    zoomRef.current = valeurBornee;
    setZoom(valeurBornee);
  };
  /** Le bouton + grossit vers la tour choisie quand elle est à l'écran. */
  const pointActif = () => {
    const v = viewportRef.current, repere = v?.querySelector(`[data-conquete-selection="${active.tour.id}"]`)?.getBoundingClientRect(), vue = v?.getBoundingClientRect();
    if (!repere || !vue) return [];
    const x = repere.left + repere.width / 2, y = repere.top + repere.height / 2;
    return x > vue.left && x < vue.right && y > vue.top && y < vue.bottom ? [x, y] : [];
  };
  zoomActionRef.current = changerZoom;
  useEffect(() => {
    const v = viewportRef.current;
    const molette = (event) => {
      event.preventDefault();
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
  const fermerListe = () => { setListe(false); viewportRef.current?.focus?.({ preventScroll: true }); };
  const choisir = (id, recentrer = false) => {
    const versSemaine = semaine?.tour.id === id;
    setSemaineChoisie(versSemaine);
    onSelect?.(versSemaine ? null : id);
    if (recentrer) { setListe(false); centrer(id); }
  };
  const pointerDown = (e) => {
    if (!points.current.size) clicBloque.current = false;
    if (e.button !== 0 || e.target.closest('.rpg-atlas__outils')) return;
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
    if (!deblocage || !largeur) return;
    // Tout le trajet s'illumine : montrer le monde entier, sans changer la sélection.
    setListe(false);
    voirEnsemble();
  }, [deblocage, largeur]);
  if (!active || !lieu) return null;
  return <section ref={atlasRef} className={`rpg-atlas${pleinEcran ? ' rpg-atlas--plein-ecran' : ''}`} aria-label="Carte interactive des tours de Bab El"
    onKeyDown={e => {
      if (e.key === 'Escape') {
        if (panneau) { e.preventDefault(); e.stopPropagation(); fermerListe(); }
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
      <div className="rpg-atlas__titre"><AtlasIcon type="carte" /><span><small>LE MONDE DU SABLIER</small><strong>Les terres de Bab El</strong><small>{bilan.terminees} / {tours.length} tours conquises</small></span></div>
      {onChooseMap && <button type="button" className="rpg-atlas__changer-carte" onClick={onChooseMap}>Choisir la carte</button>}
    </div>
    <div className="rpg-atlas__deblocage-annonce" role="status" aria-live="polite" aria-atomic="true">
      {deblocage && <span key={deblocage} className="rpg-atlas__deblocage-message"><AtlasIcon type="coche" /><span><small>TOUR DÉBLOQUÉE</small><strong>{tours.find(e => e.tour.id === deblocage)?.tour.nom}</strong></span></span>}
    </div>
    <div className="rpg-atlas__corps">
      <div className="rpg-atlas__monde">
        <div className="rpg-atlas__viewport" ref={viewportRef} tabIndex={panneau ? -1 : 0} hidden={panneau && !pleinEcran}
          role="region" aria-label="Explorer la carte" aria-describedby={aideId}
          onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp}
          onClickCapture={e => { if (clicBloque.current) { e.preventDefault(); e.stopPropagation(); clicBloque.current = false; } }}
          onKeyDown={e => { if (e.target !== e.currentTarget) return; const delta = { ArrowLeft: [-100, 0], ArrowRight: [100, 0], ArrowUp: [0, -100], ArrowDown: [0, 100] }[e.key]; if (delta) { e.preventDefault(); appliquerDefilement(e.currentTarget.scrollLeft + delta[0], e.currentTarget.scrollTop + delta[1]); } if (e.key === '+' || e.key === '=') { e.preventDefault(); changerZoom(zoom * 1.2); } if (e.key === '-') { e.preventDefault(); changerZoom(zoom / 1.2); } }}>
          <div ref={terrainRef} className="rpg-atlas__terrain" data-vue-ensemble={vueEntiere ? 'oui' : 'non'} data-noms={zoom >= RPG_CARTE_ZOOM_NOMS ? 'tous' : 'choisie'}
            style={{ width: `${RPG_CARTE_LARGEUR * zoom}px`, height: `${RPG_CARTE_HAUTEUR * zoom}px`, marginTop: `${Math.max(0, (hauteur - RPG_CARTE_HAUTEUR * zoom) / 2)}px`, '--atlas-tour': `${largeurTourCarte(zoom)}px` }}>
            <div className="rpg-atlas__fond" aria-hidden="true" />
            <img className="rpg-atlas__peinture" src={`${import.meta.env.BASE_URL}sablier-conquete/carte-bab-el.webp?v=carte-bab-el-4k`} alt="" draggable="false"
              width={RPG_CARTE_PEINTURE.largeur} height={RPG_CARTE_PEINTURE.hauteur}
              style={{ left: `${RPG_CARTE_PEINTURE.x / RPG_CARTE_LARGEUR * 100}%`, top: `${RPG_CARTE_PEINTURE.y / RPG_CARTE_HAUTEUR * 100}%`, width: `${RPG_CARTE_PEINTURE.largeur / RPG_CARTE_LARGEUR * 100}%`, height: `${RPG_CARTE_PEINTURE.hauteur / RPG_CARTE_HAUTEUR * 100}%` }} />
            <svg className="rpg-atlas__chemins" viewBox={`0 0 ${RPG_CARTE_LARGEUR} ${RPG_CARTE_HAUTEUR}`} aria-hidden="true">
              {tours.flatMap(entree => prerequisToursCarte(tours, entree.tour.id).map(precedent => {
                const a = RPG_CONQUETE_LIEUX[precedent.tour.id], b = RPG_CONQUETE_LIEUX[entree.tour.id];
                const etatChemin = entree.terminee ? 'is-conquis' : entree.ouverte ? 'is-ouvert' : precedent.ouverte ? 'is-prochain' : '';
                return a && b ? <path key={`${precedent.tour.id}-${entree.tour.id}`} d={cheminCarte(a, b)} pathLength={deblocage === entree.tour.id && !mouvementReduit ? 1000 : undefined} className={`${etatChemin}${deblocage === entree.tour.id && !mouvementReduit ? ' is-deblocage' : ''}`} /> : null;
              }))}
            </svg>
            {[...tours, ...(semaine ? [semaine] : [])].map((entree) => {
              const repere = lieuDe(entree.tour.id);
              if (!repere) return null;
              const etat = etatLieuConquete(entree);
              return <button type="button" key={entree.tour.id}
                className={`rpg-atlas-lieu is-${etat}${active.tour.id === entree.tour.id ? ' is-selectionne' : ''}${deblocage === entree.tour.id ? ' is-debloquee' : ''}${mouvementReduit ? ' is-mouvement-reduit' : ''}${entree === semaine ? ' is-semaine' : ''}`}
                style={{ left: `${repere.x}%`, top: `${repere.y}%`, '--lieu-couleur': repere.couleur }}
                data-conquete-selection={entree.tour.id} aria-pressed={active.tour.id === entree.tour.id}
                aria-controls={`${aideId}-fiche`}
                aria-label={`${entree.tour.nom} — ${ETATS[etat]} — ${entree.resume.vaincus} sur ${entree.resume.total} étages`}
                onClick={() => choisir(entree.tour.id)}>
                {deblocage === entree.tour.id && <span key={deblocage} className="rpg-atlas-deblocage" data-deblocage-tour={deblocage} aria-hidden="true">
                  {entree.requis?.map((objet) => {
                    const depart = RPG_CONQUETE_LIEUX[objet.tourId];
                    return <span key={objet.id} className="rpg-atlas-deblocage__objet" style={{
                      '--depart-x': `${(depart.x - repere.x) / 100 * RPG_CARTE_LARGEUR * zoom}px`, '--depart-y': `${(depart.y - repere.y) / 100 * RPG_CARTE_HAUTEUR * zoom}px` }}><ImageObjet objet={objet} /></span>;
                  })}
                  <i className="rpg-atlas-deblocage__halo" /><i className="rpg-atlas-deblocage__onde" />
                  <span className="rpg-atlas-deblocage__cadenas"><span className="rpg-atlas-deblocage__demi is-gauche"><AtlasIcon type="cadenas" /></span><span className="rpg-atlas-deblocage__demi is-droite"><AtlasIcon type="cadenas" /></span><i /><i /></span>
                  <span className="rpg-atlas-deblocage__eclats">{Array.from({ length: 8 }, (_, j) => <i key={j} style={{ '--eclat-angle': `${j * 45}deg` }} />)}</span>
                </span>}
                <span className="rpg-atlas-lieu__socle" />
                <MonumentCarte tourId={entree.tour.monument ?? entree.tour.id} />
                {entree.ouverte && <BarreEtages vaincus={entree.resume.vaincus} total={entree.resume.total} />}
                <span className="rpg-atlas-lieu__nom">{repere.nom}</span>
              </button>;
            })}
          </div>
        </div>
        {liste && <div className="rpg-atlas__liste" role="group" aria-label="Toutes les tours de Bab El">
          {[...(semaine ? [semaine] : []), ...tours].map((entree) => {
            const etat = etatLieuConquete(entree);
            return <button type="button" key={entree.tour.id} className={`is-${etat}`} aria-pressed={active.tour.id === entree.tour.id} onClick={() => choisir(entree.tour.id, true)}><b>{entree === semaine ? '★' : String(tours.indexOf(entree) + 1).padStart(2, '0')}</b><span><strong>{entree.tour.nom}</strong><small>{ETATS[etat]} · {entree.resume.vaincus}/{entree.resume.total} étages</small></span><AtlasIcon type={!entree.ouverte ? 'cadenas' : entree.terminee ? 'coche' : 'fleche'} /></button>;
          })}
        </div>}
        {panneau === 'objets' && <div className="rpg-atlas__liste rpg-atlas__liste--objets"><RpgObjetsTours objets={tours.map((entree) => entree.objet)} /></div>}
        <div className="rpg-atlas__outils" role="group" aria-label="Navigation de la carte">
          {(!vueEntiere || (prochaine && prochaine.tour.id !== active.tour.id)) && <button type="button" aria-label="Recentrer sur mon ascension" title="Mon ascension" onClick={() => choisir(prochaine?.tour.id ?? active.tour.id, true)}><AtlasIcon type="cible" /></button>}
          {!vueEntiere && <button type="button" aria-label="Voir toute la carte" title="Voir toute la carte" onClick={() => { setListe(false); voirEnsemble(); }}><AtlasIcon type="moins" /></button>}
          <button type="button" aria-label="Zoomer la carte" title="Zoomer" disabled={zoom >= maximum - .001} onClick={() => { setListe(false); changerZoom(zoom * 1.5, ...pointActif()); }}><AtlasIcon type="plus" /></button>
          <button type="button" onClick={() => setListe(!liste)} aria-pressed={liste} title={liste ? 'Carte' : 'Liste des tours'} aria-label={liste ? 'Afficher la carte' : 'Afficher la liste des tours'}><AtlasIcon type={liste ? 'carte' : 'liste'} /></button>
          <button type="button" onClick={() => setPanneau(panneau === 'objets' ? null : 'objets')} aria-pressed={panneau === 'objets'} title="Objets des tours" aria-label={panneau === 'objets' ? 'Fermer les objets des tours' : 'Afficher les objets des tours'}><AtlasIcon type="objet" /></button>
          {expeditionDisponible && !onChooseMap && onOpenExpedition && <button type="button" data-open-monde-sauvage aria-label="Ouvrir l’Atlas du Monde sauvage" title="Monde sauvage" onClick={onOpenExpedition}><AtlasIcon type="fleche" /></button>}
          {onToggleFullscreen && <button type="button" aria-label={pleinEcran ? 'Réduire la carte' : 'Agrandir la carte'} title={pleinEcran ? 'Réduire la carte' : 'Agrandir la carte'} onClick={onToggleFullscreen}><AtlasIcon type="ecran" /></button>}
        </div>
        <p id={aideId} className="rpg-atlas__aide">Glissez ou utilisez les flèches pour déplacer la carte, pincez ou utilisez la molette pour zoomer, puis choisissez une tour.</p>
        <aside id={`${aideId}-fiche`} className={`rpg-atlas-fiche${surSemaine ? ' is-semaine' : ''}`} aria-label={`Détails de la tour ${active.tour.nom}`} data-tour-fiche={active.tour.id} style={{ '--lieu-couleur': lieu.couleur }}>
          <div className="rpg-atlas-fiche__visuel"><MonumentCarte tourId={active.tour.monument ?? active.tour.id} /></div>
          <div className="rpg-atlas-fiche__texte" aria-live="polite" aria-atomic="true">
            <small>{surSemaine ? 'JUSQU’À DIMANCHE' : `TOUR ${tours.indexOf(active) + 1}`} · <span className={`rpg-atlas-fiche__etat is-${etatLieuConquete(active)}`}>{ETATS[etatLieuConquete(active)]}</span></small>
            <h3>{active.tour.nom}</h3>{surSemaine ? <p><b>{active.tour.regle.nom}</b> {active.tour.regle.texte}</p> : <p>{active.tour.resume}</p>}
          </div>
          <div className="rpg-atlas-fiche__suivi">
            <div className="rpg-atlas-fiche__progression"><span>Étages</span><b>{active.resume.vaincus} / {active.resume.total}</b></div>
            <div role="progressbar" aria-label={`Étages déblayés de ${active.tour.nom}`} aria-valuenow={active.resume.vaincus} aria-valuemin={0} aria-valuemax={active.resume.total}><BarreEtages vaincus={active.resume.vaincus} total={active.resume.total} /></div>
            {!active.ouverte ? <ul className="rpg-atlas-objets" aria-label="Objets demandés pour entrer">
              {active.requis.map((objet) => <li key={objet.id} className={objet.gagne ? undefined : 'is-manquant'} data-objet-requis={objet.id}>
                <button type="button" onClick={() => choisir(objet.tourId, true)}><ImageObjet objet={objet} />
                  <span><small>{objet.gagne ? 'Objet réuni' : `Il manque · ${RPG_CONQUETE_LIEUX[objet.tourId].nom}`}</small><strong>{objet.nom}</strong></span></button>
              </li>)}
            </ul> : active.objet && <ul className="rpg-atlas-objets"><li className={active.objet.gagne ? undefined : 'is-manquant'} data-objet-tour={active.objet.id}><ImageObjet objet={active.objet} />
              <span><small>{active.objet.gagne ? 'Objet gagné' : 'Objet à gagner'}</small><strong>{active.objet.nom}</strong></span></li></ul>}
            {active.ouverte && active.gains && <p className="rpg-atlas-fiche__butin"><span aria-hidden="true">◈</span> {active.gains.reste > 0 ? `${creditsLisible(active.gains.reste)} crédits à conquérir` : 'Tous les crédits sont encaissés'}</p>}
            <button className="rpg-atlas-fiche__jouer" type="button" data-tour={active.tour.id} data-tour-libre={active.tour.id} disabled={!active.ouverte}
              onClick={() => { if (active.ouverte) onOpen?.(active.tour.id); }}>{!active.ouverte ? 'Chemin verrouillé' : active.terminee ? 'Revisiter la tour' : active.resume.vaincus ? 'Reprendre l’ascension' : 'Explorer la tour'}<AtlasIcon type={active.ouverte ? 'fleche' : 'cadenas'} /></button>
          </div>
        </aside>
      </div>
    </div>
  </section>;
}
