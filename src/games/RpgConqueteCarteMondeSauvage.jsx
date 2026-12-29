import { useEffect, useLayoutEffect, useRef, useState, useId } from 'react';
import { creditsLisible } from './rpgCredits.js';
import { etatLieuConquete, prochaineTourCarte, prerequisTourCarte } from './rpgConqueteCarte.js';
import { MonumentCarte } from './RpgConqueteCarte.jsx';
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
  cheminMondeSauvage,
} from './rpgConqueteCarteMondeSauvage.js';

const ETATS = { conquise: 'Conquise', disponible: 'Disponible', 'en-cours': 'En cours', verrouillee: 'Verrouillée' };

function IconeCarte({ type }) {
  const chemins = {
    carte: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15',
    cible: 'M12 2v4m0 12v4M2 12h4m12 0h4M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
    liste: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
    retour: 'M20 12H4m6-6-6 6 6 6',
    fleche: 'M4 12h16m-6-6 6 6-6 6',
    cadenas: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5V10Zm7 4v3',
    coche: 'm5 12 4 4L19 6',
    plus: 'M12 5v14M5 12h14',
    moins: 'M5 12h14',
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={chemins[type] ?? chemins.carte} /></svg>;
}

/** Carte indépendante : débarquement côtier, Sylve, prédateurs, puis eaux
 * intérieures. Les repères et le tracé sont toujours alignés sur le fond 4K. */
export default function RpgConqueteCarteMondeSauvage({
  bilan,
  selection,
  onSelect,
  onOpen,
  pleinEcran = false,
  onExit,
  onBackToBabEl,
  onToggleFullscreen,
}) {
  const entrees = (bilan?.tours ?? []).filter(({ tour }) => RPG_MONDE_SAUVAGE_TOUR_IDS.includes(tour.id));
  const prochaine = prochaineTourCarte(entrees);
  const active = entrees.find(({ tour }) => tour.id === selection) ?? prochaine ?? entrees[0] ?? null;
  const lieu = active && RPG_CONQUETE_LIEUX_MONDE_SAUVAGE[active.tour.id];
  const viewportRef = useRef(null);
  const terrainRef = useRef(null);
  const gesteRef = useRef(null);
  const clicBloqueRef = useRef(false);
  const aideId = useId();
  const [liste, setListe] = useState(false);
  const [ficheOuverte, setFicheOuverte] = useState(false);
  const [zoom, setZoom] = useState(1);

  useLayoutEffect(() => {
    if (!active || !lieu || liste) return;
    const viewport = viewportRef.current, terrain = terrainRef.current;
    if (!viewport || !terrain) return;
    viewport.scrollLeft = Math.max(0, lieu.x / 100 * terrain.offsetWidth - viewport.clientWidth / 2);
    viewport.scrollTop = Math.max(0, lieu.y / 100 * terrain.offsetHeight - viewport.clientHeight / 2);
  }, [active?.tour.id, lieu?.x, lieu?.y, liste, pleinEcran, zoom]);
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
  const choisir = (id, ouvrir = false) => {
    onSelect?.(id);
    if (ouvrir) {
      setListe(false);
      setFicheOuverte(true);
    }
  };
  const retourBabEl = () => {
    setFicheOuverte(false);
    setListe(false);
    onBackToBabEl?.();
  };
  const largeurTerrain = Math.round(1100 * zoom);
  const pointerDown = (event) => {
    if (event.button !== 0 || event.target.closest('button')) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    gesteRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop, bouge: false };
    clicBloqueRef.current = false;
    viewport.setPointerCapture?.(event.pointerId);
  };
  const pointerMove = (event) => {
    const geste = gesteRef.current;
    const viewport = viewportRef.current;
    if (!geste || geste.pointerId !== event.pointerId || !viewport) return;
    const dx = event.clientX - geste.x, dy = event.clientY - geste.y;
    if (Math.hypot(dx, dy) > 5) geste.bouge = true;
    if (geste.bouge) {
      viewport.scrollLeft = geste.left - dx;
      viewport.scrollTop = geste.top - dy;
    }
  };
  const pointerUp = (event) => {
    const viewport = viewportRef.current;
    if (gesteRef.current?.pointerId !== event.pointerId) return;
    clicBloqueRef.current = gesteRef.current.bouge;
    gesteRef.current = null;
    if (viewport?.hasPointerCapture?.(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
  };

  return <section
    className={`rpg-atlas rpg-atlas--monde-sauvage${pleinEcran ? ' rpg-atlas--plein-ecran' : ''}`}
    aria-label="Carte de l’expédition du Monde sauvage"
    data-map-monde-sauvage="oui"
    onKeyDown={(event) => {
      if (event.key === 'Escape') {
        if (ficheOuverte || liste) {
          event.preventDefault();
          event.stopPropagation();
          setFicheOuverte(false);
          setListe(false);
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
      {pleinEcran && <button type="button" className="rpg-atlas__sortie" aria-label="Retourner à l’Atlas de Bab El" onClick={retourBabEl}><IconeCarte type="retour" /></button>}
      <div className="rpg-atlas__titre"><IconeCarte type="carte" /><span><small>EXPÉDITION · APRÈS BAB EL</small><strong>Le Monde sauvage</strong></span></div>
      <div className="rpg-atlas__outils" role="group" aria-label="Navigation de l’expédition">
        {onToggleFullscreen && <button type="button" aria-label={pleinEcran ? 'Réduire la carte' : 'Agrandir la carte'} onClick={onToggleFullscreen}><IconeCarte type="carte" /></button>}
        <button type="button" onClick={() => { setListe((value) => !value); setFicheOuverte(false); }} aria-pressed={liste} aria-label={liste ? 'Afficher la carte du Monde sauvage' : 'Afficher la liste des tours du Monde sauvage'}><IconeCarte type={liste ? 'carte' : 'liste'} /><span>{liste ? 'Carte' : 'Liste'}</span></button>
        <button type="button" onClick={retourBabEl} aria-label="Retourner à l’Atlas de Bab El"><IconeCarte type="retour" /><span>Bab El</span></button>
        <button type="button" aria-label="Recentrer sur mon expédition" onClick={() => { setListe(false); setFicheOuverte(false); choisir(prochaine?.tour.id ?? active.tour.id); }}><IconeCarte type="cible" /><span>Mon expédition</span></button>
      </div>
    </div>
    <div className="rpg-atlas__corps">
      <div className="rpg-atlas__monde rpg-atlas__monde--sauvage">
        <div className="rpg-atlas__viewport rpg-monde-sauvage__viewport" ref={viewportRef}
          tabIndex={liste ? -1 : 0} hidden={liste && !pleinEcran} role="region"
          aria-label="Explorer la carte du Monde sauvage" aria-describedby={aideId}
          onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp}
          onClickCapture={(event) => { if (clicBloqueRef.current) { event.preventDefault(); event.stopPropagation(); clicBloqueRef.current = false; } }}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            const delta = { ArrowLeft: [-120, 0], ArrowRight: [120, 0], ArrowUp: [0, -100], ArrowDown: [0, 100] }[event.key];
            if (delta) { event.preventDefault(); event.currentTarget.scrollBy({ left: delta[0], top: delta[1] }); }
            if (event.key === '+' || event.key === '=') { event.preventDefault(); setZoom((value) => Math.min(1.3, Math.round((value + .1) * 100) / 100)); }
            if (event.key === '-') { event.preventDefault(); setZoom((value) => Math.max(.85, Math.round((value - .1) * 100) / 100)); }
          }}>
          <div ref={terrainRef} className="rpg-atlas__terrain rpg-monde-sauvage__terrain"
            style={{ width: `max(100%, ${largeurTerrain}px)`, aspectRatio: `${RPG_CARTE_MONDE_SAUVAGE_LARGEUR} / ${RPG_CARTE_MONDE_SAUVAGE_HAUTEUR}` }}>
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
            {entrees.map((entree, index) => {
              const repere = RPG_CONQUETE_LIEUX_MONDE_SAUVAGE[entree.tour.id];
              const statut = etatLieuConquete(entree);
              return <button type="button" key={entree.tour.id}
                className={`rpg-atlas-lieu is-${statut}${active.tour.id === entree.tour.id ? ' is-selectionne' : ''}`}
                style={{ left: `${repere.x}%`, top: `${repere.y}%`, '--lieu-couleur': repere.couleur }}
                data-conquete-selection={entree.tour.id}
                aria-pressed={active.tour.id === entree.tour.id}
                aria-expanded={active.tour.id === entree.tour.id && ficheOuverte}
                aria-controls={`${aideId}-fiche`}
                aria-label={`${entree.tour.nom} — ${ETATS[statut]} — ${entree.resume.vaincus} sur ${entree.resume.total} étages`}
                onClick={() => choisir(entree.tour.id, true)}>
                <span className="rpg-atlas-lieu__socle" />
                <MonumentCarte tourId={entree.tour.id} />
                <span className="rpg-atlas-lieu__numero" aria-hidden="true">{entree.terminee ? <IconeCarte type="coche" /> : !entree.ouverte ? <IconeCarte type="cadenas" /> : String(index + 2).padStart(2, '0')}</span>
                <span className="rpg-atlas-lieu__nom">{repere.nom}<small>{entree.resume.vaincus}/{entree.resume.total} <span>étages</span></small></span>
              </button>;
            })}
            <aside id={`${aideId}-fiche`} className="rpg-atlas-fiche rpg-monde-sauvage__fiche" hidden={!ficheOuverte}
              aria-label={`Détails de la tour ${active.tour.nom}`} data-tour-fiche={active.tour.id}
              style={{ left: `${lieu.x}%`, top: `calc(${lieu.y}% + 52px)`, '--lieu-couleur': lieu.couleur }}>
              <header className="rpg-atlas-fiche__entete">
                <div className="rpg-atlas-fiche__region"><span />{lieu.region}</div>
                <button type="button" className="rpg-atlas-fiche__retour" aria-label={`Fermer la fiche de ${active.tour.nom}`} onClick={() => { setFicheOuverte(false); viewportRef.current?.focus?.({ preventScroll: true }); }}><IconeCarte type="retour" /></button>
              </header>
              <div className="rpg-atlas-fiche__principal">
                <div className="rpg-atlas-fiche__visuel"><MonumentCarte tourId={active.tour.id} /><span className={`rpg-atlas-fiche__etat is-${etat}`}>{!active.ouverte && <IconeCarte type="cadenas" />}{ETATS[etat]}</span></div>
                <div className="rpg-atlas-fiche__texte" aria-live="polite" aria-atomic="true">
                  <small>EXPÉDITION {String(RPG_MONDE_SAUVAGE_TOUR_IDS.indexOf(active.tour.id) + 1).padStart(2, '0')} / 03</small>
                  <h3>{active.tour.nom}</h3><p>{active.tour.resume}</p>
                </div>
              </div>
              <div className="rpg-atlas-fiche__progression"><span>Ascension</span><b>{active.resume.vaincus} / {active.resume.total}</b></div>
              <div className="rpg-atlas-fiche__jauge" role="progressbar" aria-label={`Étages déblayés de ${active.tour.nom}`} aria-valuenow={active.resume.vaincus} aria-valuemin={0} aria-valuemax={active.resume.total}><span style={{ width: `${active.resume.total ? active.resume.vaincus / active.resume.total * 100 : 0}%` }} /></div>
              {active.gains && <div className="rpg-atlas-fiche__butin"><span>◈</span><div><strong>{creditsLisible(active.gains.reste)} crédits</strong><small>{active.gains.reste > 0 ? 'de progression à conquérir' : 'de progression restant · tout est encaissé'}</small></div></div>}
              {!active.ouverte && <p className="rpg-atlas-fiche__verrou">Terminez {prerequis?.nom ?? 'la tour précédente'} pour ouvrir ce chemin.</p>}
              <button className="rpg-atlas-fiche__jouer" type="button" data-tour={active.tour.id} disabled={!active.ouverte}
                onClick={() => { if (active.ouverte) onOpen?.(active.tour.id); }}>{!active.ouverte ? 'Chemin verrouillé' : active.terminee ? 'Revisiter la tour' : active.resume.vaincus ? 'Reprendre l’ascension' : 'Explorer la tour'}<IconeCarte type={active.ouverte ? 'fleche' : 'cadenas'} /></button>
            </aside>
          </div>
        </div>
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
        {!liste && <>
          <div className="rpg-atlas__zoom rpg-monde-sauvage__zoom" role="group" aria-label="Zoom de la carte">
            <button type="button" aria-label="Dézoomer la carte" disabled={zoom <= .85} onClick={() => setZoom((value) => Math.max(.85, Math.round((value - .1) * 100) / 100))}><IconeCarte type="moins" /></button>
            <output>{Math.round(zoom * 100)}%</output>
            <button type="button" aria-label="Zoomer la carte" disabled={zoom >= 1.3} onClick={() => setZoom((value) => Math.min(1.3, Math.round((value + .1) * 100) / 100))}><IconeCarte type="plus" /></button>
          </div>
          <div className="rpg-atlas__defilements" aria-label="Défilement de la carte">
            <button type="button" className="rpg-atlas__defilement is-gauche" aria-label="Défiler la carte vers la gauche" onClick={() => viewportRef.current?.scrollBy({ left: -300, behavior: 'smooth' })}><IconeCarte type="fleche" /></button>
            <button type="button" className="rpg-atlas__defilement is-droite" aria-label="Défiler la carte vers la droite" onClick={() => viewportRef.current?.scrollBy({ left: 300, behavior: 'smooth' })}><IconeCarte type="fleche" /></button>
            <button type="button" className="rpg-atlas__defilement is-haut" aria-label="Défiler la carte vers le haut" onClick={() => viewportRef.current?.scrollBy({ top: -260, behavior: 'smooth' })}><IconeCarte type="fleche" /></button>
            <button type="button" className="rpg-atlas__defilement is-bas" aria-label="Défiler la carte vers le bas" onClick={() => viewportRef.current?.scrollBy({ top: 260, behavior: 'smooth' })}><IconeCarte type="fleche" /></button>
          </div>
        </>}
        <p id={aideId} className="rpg-atlas__aide">Trajet continu : débarquement côtier → Sylve → Canopée → eaux intérieures. Glissez pour explorer, puis choisissez une tour.</p>
      </div>
    </div>
    <footer className="rpg-atlas__legende">
      <span><i className="is-disponible" /> Disponible</span><span><i className="is-en-cours" /> En cours</span>
      <span><i className="is-conquise" /> Conquise</span><span><i className="is-verrouillee" /> Verrouillée</span>
      <strong>{entrees.filter((entree) => entree.terminee).length} / 3 tours conquises</strong>
    </footer>
  </section>;
}
