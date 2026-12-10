import { useEffect, useLayoutEffect, useRef, useState, useId } from 'react';
import RpgStoryTowerPreview from './RpgStoryTowerPreview.jsx';
import { creditsLisible } from './rpgCredits.js';
import { RPG_CONQUETE_LIEUX, RPG_CARTE_LARGEUR, RPG_CARTE_HAUTEUR, RPG_CARTE_ZOOM_MAX,
  prochaineTourCarte, prerequisTourCarte, etatLieuConquete, zoomCarteBorne, cheminCarte } from './rpgConqueteCarte.js';
import './rpg-conquete-carte.css';

const ETATS = { conquise: 'Conquise', disponible: 'Disponible', 'en-cours': 'En cours', verrouillee: 'Verrouillée' };
function AtlasIcon({ type, ...props }) {
  const chemins = { plus: 'M12 5v14M5 12h14', moins: 'M5 12h14', cible: 'M12 2v4m0 12v4M2 12h4m12 0h4M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
    carte: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15',
    cadenas: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5V10Zm7 4v3',
    coche: 'm5 12 4 4L19 6', liste: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
    fleche: 'M4 12h16m-6-6 6 6-6 6' };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={chemins[type] ?? chemins.carte} /></svg>;
}

/** Silhouettes légères : douze repères lisibles, un seul aperçu WebGL sélectionné. */
export function MonumentCarte({ lieu, terminee }) {
  const id = useId().replace(/:/g, '');
  const nord = ['fjord', 'corbeau'].includes(lieu.type);
  const pagode = lieu.type === 'soleil';
  const pyramide = lieu.type === 'necropole';
  const couronne = lieu.type === 'souverains';
  return <svg className="rpg-atlas-monument" viewBox="0 0 100 116" aria-hidden="true">
    <defs>
      <linearGradient id={`${id}-pierre`} x1="0" x2="1"><stop stopColor="#37343c" /><stop offset=".45" stopColor={lieu.couleur} /><stop offset="1" stopColor="#51454b" /></linearGradient>
      <linearGradient id={`${id}-toit`} x2="0" y2="1"><stop stopColor={lieu.couleur} /><stop offset="1" stopColor="#252c39" /></linearGradient>
    </defs>
    <ellipse cx="50" cy="103" rx="43" ry="9" fill="#060a10" opacity=".65" />
    <path d="m9 94 41-15 41 15-41 16Z" fill="#29323a" stroke={lieu.couleur} strokeOpacity=".6" />
    {pyramide ? <><path d="m13 92 37-72 37 72-37 12Z" fill={`url(#${id}-pierre)`} stroke="#f9dc97" strokeWidth="1.2" /><path d="M50 20v84l37-12Z" fill="#201d29" opacity=".45" /><path d="m40 96 10-23 10 23" fill="#171520" /><path d="M33 58h34M26 72h48M19 85h62" stroke="#201d29" opacity=".4" /></>
      : <>
        <path d="M22 92V57l14-6v45Zm42 4V51l14 6v35Z" fill={`url(#${id}-pierre)`} stroke="#241f29" />
        <path d={terminee ? 'M34 96V49l6-11 6 10 7-20 5 18 8-9v59l-16 6Z' : 'M34 96V31l16-7 16 7v65l-16 6Z'} fill={`url(#${id}-pierre)`} stroke="#27212c" strokeWidth="1.2" />
        <path d="M50 25v76l16-5V31Z" fill="#171d29" opacity=".35" />
        {!terminee && (pagode ? <><path d="m19 39 31-21 31 21-31 7Z" fill={`url(#${id}-toit)`} stroke="#ef9b74" /><path d="m25 23 25-20 25 20-25 6Z" fill={`url(#${id}-toit)`} stroke="#ef9b74" /><path d="M50 0v9" stroke="#f8c98f" /></>
          : nord ? <><path d="m26 35 24-29 24 29-24 7Z" fill={`url(#${id}-toit)`} stroke="#d4eaf4" /><path d="m13 61 15-21 14 15m16 0 14-15 15 21" fill="#516b84" stroke="#d6e8f0" /></>
            : <><path d="M30 34V22h9v6h8v-8h8v8h8v-6h8v12L50 43Z" fill={`url(#${id}-toit)`} stroke={lieu.couleur} />
              <path d="M50 22V5m0 0 18 5-18 6" fill={lieu.couleur} stroke={lieu.couleur} strokeWidth="1.4" /></>)}
        <path d="M42 91V77q8-12 16 0v14" fill="#171720" stroke={lieu.couleur} strokeOpacity=".55" />
        {[46, 59].map(y => <g key={y}><path d={`M40 ${y}v6m17-6v6`} stroke={terminee ? '#776f7b' : '#ffe6ac'} strokeWidth="3" /><path d={`M24 ${y + 19}v5m50-5v5`} stroke="#d6b878" strokeWidth="2" /></g>)}
        {couronne && <path d="m32 24-6-13 17 5 7-14 7 14 17-5-6 13" fill="#d3b571" stroke="#ffe4a4" />}
        {lieu.type === 'sablier' && <path d="M43 45h14l-13 20h12Z" fill="none" stroke="#f9e1a6" strokeWidth="2" />}
        {lieu.type === 'corsaires' && <path d="M7 87h18l-4 9H12Zm8-1V62l16 16H15" fill="#d6bd8c" stroke="#3a2e29" />}
        {lieu.type === 'abysses' && <path d="M8 104q10-9 20 0t20 0t20 0t20 0" fill="none" stroke="#8fe5e0" strokeWidth="2" />}
      </>}
    {terminee && <path d="M47 40q-15-15 1-26T46 0" fill="none" stroke="#b2a4a1" opacity=".45" strokeWidth="7" strokeLinecap="round" />}
  </svg>;
}

export default function RpgConqueteCarte({ bilan, selection, onSelect, onOpen }) {
  const tours = bilan?.tours ?? [];
  const prochaine = prochaineTourCarte(tours);
  const active = tours.find(t => t.tour.id === selection) ?? prochaine ?? tours[0];
  const lieu = active && RPG_CONQUETE_LIEUX[active.tour.id];
  const ficheRef = useRef(null);
  const viewportRef = useRef(null), points = useRef(new Map()), geste = useRef(null), clicBloque = useRef(false);
  const ancreZoom = useRef(null), initialisee = useRef(false);
  const [largeur, setLargeur] = useState(0), [zoom, setZoom] = useState(1), [liste, setListe] = useState(false);
  const minimum = largeur ? Math.min(1, largeur / RPG_CARTE_LARGEUR) : .3;
  const zoomRef = useRef(zoom); zoomRef.current = zoom;
  const minimumRef = useRef(minimum); minimumRef.current = minimum;
  const aideId = useId();

  useEffect(() => {
    const viewport = viewportRef.current;
    const mesurer = () => { if (viewport?.clientWidth) setLargeur(viewport.clientWidth); };
    mesurer();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(mesurer) : null;
    if (viewport) observer?.observe(viewport);
    window.addEventListener('resize', mesurer);
    return () => { observer?.disconnect(); window.removeEventListener('resize', mesurer); };
  }, []);

  const centrer = (id, nouvelleEchelle = zoomRef.current) => {
    const position = RPG_CONQUETE_LIEUX[id];
    if (!position) return;
    ancreZoom.current = { x: position.x * RPG_CARTE_LARGEUR / 100, y: position.y * RPG_CARTE_HAUTEUR / 100, centre: true };
    setZoom(nouvelleEchelle);
    const viewport = viewportRef.current;
    if (viewport) {
      viewport.scrollLeft = position.x * RPG_CARTE_LARGEUR * nouvelleEchelle / 100 - viewport.clientWidth / 2;
      viewport.scrollTop = position.y * RPG_CARTE_HAUTEUR * nouvelleEchelle / 100 - viewport.clientHeight / 2;
    }
  };
  useLayoutEffect(() => {
    if (!largeur) return;
    if (!initialisee.current) {
      initialisee.current = true;
      centrer(active?.tour.id, largeur >= 700 ? minimum : Math.max(minimum, .85));
    } else if (zoomRef.current < minimum) setZoom(minimum);
  }, [largeur, minimum]);
  useLayoutEffect(() => {
    const a = ancreZoom.current, v = viewportRef.current;
    if (!a || !v) return;
    v.scrollLeft = a.x * zoom - (a.centre ? v.clientWidth / 2 : a.localX);
    v.scrollTop = a.y * zoom - (a.centre ? v.clientHeight / 2 : a.localY);
    ancreZoom.current = null;
  });

  const changerZoom = (valeur, clientX, clientY) => {
    const v = viewportRef.current;
    if (!v) return;
    const rect = v.getBoundingClientRect();
    const localX = clientX == null ? v.clientWidth / 2 : clientX - rect.left;
    const localY = clientY == null ? v.clientHeight / 2 : clientY - rect.top;
    ancreZoom.current = { x: (v.scrollLeft + localX) / zoomRef.current, y: (v.scrollTop + localY) / zoomRef.current, localX, localY };
    const valeurBornee = zoomCarteBorne(valeur, minimumRef.current);
    zoomRef.current = valeurBornee;
    setZoom(valeurBornee);
  };
  const choisir = (id, recentrer = false, lireFiche = false) => {
    onSelect?.(id);
    if (recentrer) centrer(id, Math.max(zoomRef.current, .85));
    if (lireFiche && window.matchMedia?.('(max-width: 850px)').matches) {
      window.requestAnimationFrame(() => ficheRef.current?.scrollIntoView?.({ block: 'start', behavior: 'auto' }));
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
      viewportRef.current.scrollLeft -= e.clientX - ancien.x;
      viewportRef.current.scrollTop -= e.clientY - ancien.y;
    }
  };
  const pointerUp = (e) => {
    points.current.delete(e.pointerId);
    clicBloque.current = Boolean(geste.current?.bouge);
    if (!points.current.size) geste.current = null;
    else if (geste.current) geste.current.distance = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const prerequis = active ? prerequisTourCarte(tours, active.tour.id) : null;
  if (!active || !lieu) return null;
  return <section className="rpg-atlas" aria-label="Carte interactive des tours de Bab El">
    <div className="rpg-atlas__barre">
      <div className="rpg-atlas__titre"><AtlasIcon type="carte" /><span><small>LE MONDE DU SABLIER</small><strong>Les terres de Bab El</strong></span></div>
      <div className="rpg-atlas__outils" role="group" aria-label="Navigation de la carte">
        <button type="button" onClick={() => { setListe(!liste); }} aria-pressed={liste} aria-label={liste ? 'Afficher la carte' : 'Afficher la liste des tours'}><AtlasIcon type={liste ? 'carte' : 'liste'} /><span>{liste ? 'Carte' : 'Liste'}</span></button>
        <button type="button" aria-label="Recentrer sur mon ascension" onClick={() => { setListe(false); choisir(prochaine?.tour.id ?? active.tour.id, true); }}><AtlasIcon type="cible" /><span>Mon ascension</span></button>
      </div>
    </div>
    <div className="rpg-atlas__corps">
      <div className="rpg-atlas__monde">
        <div className="rpg-atlas__viewport" ref={viewportRef} style={{ '--atlas-hauteur-monde': `${RPG_CARTE_HAUTEUR * zoom}px` }} tabIndex={liste ? -1 : 0} hidden={liste}
          role="region" aria-label="Explorer la carte" aria-describedby={aideId}
          onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp}
          onClickCapture={e => { if (clicBloque.current) { e.preventDefault(); e.stopPropagation(); clicBloque.current = false; } }}
          onKeyDown={e => { if (e.target !== e.currentTarget) return; const delta = { ArrowLeft: [-100, 0], ArrowRight: [100, 0], ArrowUp: [0, -100], ArrowDown: [0, 100] }[e.key]; if (delta) { e.preventDefault(); e.currentTarget.scrollLeft += delta[0]; e.currentTarget.scrollTop += delta[1]; } if (e.key === '+' || e.key === '=') { e.preventDefault(); changerZoom(zoom * 1.2); } if (e.key === '-') { e.preventDefault(); changerZoom(zoom / 1.2); } }}>
          <div className="rpg-atlas__terrain" data-vue-ensemble={zoom < .6 ? 'oui' : 'non'} style={{ width: `${RPG_CARTE_LARGEUR * zoom}px`, height: `${RPG_CARTE_HAUTEUR * zoom}px` }}>
            <img className="rpg-atlas__peinture" src={`${import.meta.env.BASE_URL}sablier-conquete/carte-bab-el.webp`} alt="" draggable="false" width={RPG_CARTE_LARGEUR} height={RPG_CARTE_HAUTEUR} />
            <svg className="rpg-atlas__chemins" viewBox={`0 0 ${RPG_CARTE_LARGEUR} ${RPG_CARTE_HAUTEUR}`} aria-hidden="true">
              {tours.map(entree => {
                const precedent = prerequisTourCarte(tours, entree.tour.id);
                const a = precedent && RPG_CONQUETE_LIEUX[precedent.id], b = RPG_CONQUETE_LIEUX[entree.tour.id];
                return a && b ? <path key={entree.tour.id} d={cheminCarte(a, b)} className={entree.terminee ? 'is-conquis' : entree.ouverte ? 'is-ouvert' : ''} /> : null;
              })}
            </svg>
            <span className="rpg-atlas__mer" aria-hidden="true">LA MER DES ÉCHOS</span>
            <span className="rpg-atlas__rose" aria-hidden="true">N<span>✦</span>S</span>
            {tours.map((entree, i) => {
              const repere = RPG_CONQUETE_LIEUX[entree.tour.id];
              if (!repere) return null;
              const etat = etatLieuConquete(entree);
              return <button type="button" key={entree.tour.id}
                className={`rpg-atlas-lieu is-${etat}${active.tour.id === entree.tour.id ? ' is-selectionne' : ''}`}
                style={{ left: `${repere.x}%`, top: `${repere.y}%`, '--lieu-couleur': repere.couleur }}
                data-conquete-selection={entree.tour.id} aria-pressed={active.tour.id === entree.tour.id}
                aria-label={`${entree.tour.nom} — ${ETATS[etat]} — ${entree.resume.vaincus} sur ${entree.resume.total} étages`}
                onClick={() => choisir(entree.tour.id, false, true)}>
                <span className="rpg-atlas-lieu__socle" />
                <MonumentCarte lieu={repere} terminee={entree.terminee} />
                <span className="rpg-atlas-lieu__numero" aria-hidden="true">{entree.terminee ? <AtlasIcon type="coche" /> : !entree.ouverte ? <AtlasIcon type="cadenas" /> : String(i + 1).padStart(2, '0')}</span>
                <span className="rpg-atlas-lieu__nom">{repere.nom}<small>{entree.resume.vaincus}/{entree.resume.total} <span>étages</span></small></span>
              </button>;
            })}
          </div>
        </div>
        {liste && <div className="rpg-atlas__liste" role="group" aria-label="Toutes les tours de Bab El">
          {tours.map((entree, i) => <button type="button" key={entree.tour.id} aria-pressed={active.tour.id === entree.tour.id} onClick={() => choisir(entree.tour.id, false, true)}><b>{String(i + 1).padStart(2, '0')}</b><span><strong>{entree.tour.nom}</strong><small>{ETATS[etatLieuConquete(entree)]} · {entree.resume.vaincus}/{entree.resume.total} étages</small></span><AtlasIcon type={!entree.ouverte ? 'cadenas' : entree.terminee ? 'coche' : 'fleche'} /></button>)}
        </div>}
        {!liste && <div className="rpg-atlas__zoom" role="group" aria-label="Zoom de la carte">
          <button type="button" aria-label="Dézoomer la carte" disabled={zoom <= minimum + .001} onClick={() => changerZoom(zoom / 1.2)}><AtlasIcon type="moins" /></button>
          <output aria-label="Niveau de zoom">{Math.round(zoom * 100)} %</output>
          <button type="button" aria-label="Zoomer la carte" disabled={zoom >= RPG_CARTE_ZOOM_MAX - .001} onClick={() => changerZoom(zoom * 1.2)}><AtlasIcon type="plus" /></button>
          <button type="button" aria-label="Voir toute la carte" onClick={() => centrer('tour-du-corbeau', minimum)}><AtlasIcon type="carte" /></button>
        </div>}
        <p id={aideId} className="rpg-atlas__aide">Glissez pour explorer · Pincez ou utilisez + / − pour zoomer · Choisissez une tour</p>
      </div>
      <aside ref={ficheRef} className="rpg-atlas-fiche" aria-label="Tour sélectionnée" style={{ '--lieu-couleur': lieu.couleur }}>
        <div className="rpg-atlas-fiche__region"><span />{lieu.region}</div>
        <button type="button" className="rpg-atlas-fiche__retour" onClick={() => { setListe(false); viewportRef.current?.scrollIntoView?.({ block: 'start', behavior: 'auto' }); viewportRef.current?.focus?.({ preventScroll: true }); }}><AtlasIcon type="carte" /> Retour à la carte</button>
        <div className="rpg-atlas-fiche__visuel"><MonumentCarte lieu={lieu} terminee={active.terminee} /><RpgStoryTowerPreview key={active.tour.id} tour={active.tour} detruite={active.terminee} /><span className={`rpg-atlas-fiche__etat is-${etatLieuConquete(active)}`}>{!active.ouverte && <AtlasIcon type="cadenas" />}{ETATS[etatLieuConquete(active)]}</span></div>
        <div className="rpg-atlas-fiche__texte" aria-live="polite" aria-atomic="true">
          <small>TOUR {String(tours.indexOf(active) + 1).padStart(2, '0')} / {String(tours.length).padStart(2, '0')}</small>
          <h3>{active.tour.nom}</h3><p>{active.tour.resume}</p>
          <div className="rpg-atlas-fiche__progression"><span>Ascension</span><b>{active.resume.vaincus} / {active.resume.total}</b></div>
          <div className="rpg-atlas-fiche__jauge" role="progressbar" aria-label={`Étages déblayés de ${active.tour.nom}`} aria-valuenow={active.resume.vaincus} aria-valuemin={0} aria-valuemax={active.resume.total}><span style={{ width: `${active.resume.total ? active.resume.vaincus / active.resume.total * 100 : 0}%` }} /></div>
          {active.gains && <div className="rpg-atlas-fiche__butin"><span>◈</span><div><strong>{creditsLisible(active.gains.reste)} crédits</strong><small>{active.gains.reste > 0 ? 'de progression à conquérir' : 'de progression restant · tout est encaissé'}</small></div></div>}
          {!active.ouverte && <p className="rpg-atlas-fiche__verrou">Terminez {prerequis?.nom ?? 'la tour précédente'} pour ouvrir ce chemin.</p>}
        </div>
        <button className="rpg-atlas-fiche__jouer" type="button" data-tour={active.tour.id} data-tour-libre={active.tour.id} disabled={!active.ouverte}
          onClick={() => { if (active.ouverte) onOpen?.(active.tour.id); }}>{!active.ouverte ? 'Chemin verrouillé' : active.terminee ? 'Revisiter la tour' : active.resume.vaincus ? 'Reprendre l’ascension' : 'Explorer la tour'}<AtlasIcon type={active.ouverte ? 'fleche' : 'cadenas'} /></button>
        <span className="rpg-atlas-fiche__note">Vos decks, vos cartes, votre progression.</span>
      </aside>
    </div>
    <footer className="rpg-atlas__legende"><span><i className="is-disponible" /> Disponible</span><span><i className="is-en-cours" /> En cours</span><span><i className="is-conquise" /> Conquise</span><span><i className="is-verrouillee" /> Verrouillée</span><strong>{bilan.terminees} / {tours.length} tours conquises</strong></footer>
  </section>;
}
