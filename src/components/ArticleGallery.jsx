import { officialSourceUrl } from '../lib/articleSources';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { baseUrl as base } from '../data';
import { pauseAllPlayback } from '../lib/videoPlayback';
import { useLanguage } from '../i18n/LanguageContext';

// Les visuels officiels publiés par les éditeurs (page de lancement SpaceX,
// blog Microsoft, newsroom Meta, figures de brevets…) sont des URL absolues et
// passent telles quelles ; les captures déposées dans public/screenshots/
// prennent le préfixe du baseUrl — même règle que les images de couverture
// des pages actus.
const imageUrl = (src) => (/^https?:\/\//i.test(src) ? src : `${base}${src}`);

// Une capture peut arriver avec plusieurs sources de la MÊME image, de la
// meilleure qualité à la plus sûre (`youTubeFrameSources` : maxres1 → sd1 →
// hq1). La grille et la visionneuse descendent cette échelle quand une qualité
// manque chez YouTube, plutôt que d'afficher un cadre vide. Une capture à
// source unique se comporte exactement comme avant.
const sourcesOf = (item) => (Array.isArray(item.sources) && item.sources.length ? item.sources : [item.src]);

function GalleryImage({ item, ...rest }) {
  const [index, setIndex] = useState(0);
  const imgRef = useRef(null);
  // Un changement de source est TOUJOURS un progrès, jamais un retour en
  // arrière : deux signaux peuvent arriver pour la même image (`error`, puis
  // la relecture de taille) et seul le premier doit compter.
  const advancedTo = useRef(0);
  const list = sourcesOf(item);
  // Tous les hooks sont déclarés avant le moindre retour : le nombre de hooks
  // ne doit pas dépendre de l'état de chargement.
  useEffect(() => { setIndex(0); advancedTo.current = 0; }, [item.src, item.sources]);

  const advance = () => {
    const next = Math.min(advancedTo.current + 1, list.length);
    if (next === advancedTo.current) return;
    advancedTo.current = next;
    setIndex(next);
  };

  // Une image peut se révéler absente sans `error` : YouTube répond 200 avec un
  // **placeholder gris 120×90** quand une qualité n'a jamais été générée
  // (`maxres1.jpg` d'une vidéo non HD). La taille réelle est donc relue après
  // chaque rendu, comme le fait `VideoThumb` pour les miniatures.
  const looksMissing = () => {
    const img = imgRef.current;
    return Boolean(img) && img.complete === true && img.naturalWidth > 0 && img.naturalWidth <= 120;
  };
  useEffect(() => { if (looksMissing()) advance(); }, [index, item.src]);

  if (index >= list.length) {
    return <span className="article-gallery-fallback" role="img" aria-label={rest.alt} />;
  }
  return (
    <img
      {...rest}
      ref={imgRef}
      src={imageUrl(list[index])}
      // Un vrai chargement ne change rien ; un placeholder gris, si.
      onLoad={() => { if (looksMissing()) advance(); }}
      onError={advance}
    />
  );
}

const pad = (value) => String(value).padStart(2, '0');

// Galerie de captures d'écran / photogrammes intégrée au corps des articles.
// props : label (sujet affiché dans l'en-tête), meta (badge à droite),
// items [{ src, alt, caption, full? }] et credit (ligne de mention sous la
// grille). Avec trois visuels ou plus, la première capture s'étale sur toute
// la largeur ; les suivantes se partagent la ligne en deux colonnes.
// `layout: 'columns'` (dossiers et tests) change la règle : toutes les captures
// restent en deux colonnes, et une capture orpheline (nombre impair) occupe
// seule la dernière ligne, sans case vide.
//
// Chaque capture est cliquable : elle ouvre la visionneuse (lightbox), qui
// affiche le visuel en grand, sans recadrage, avec sa légende et un compteur.
// `item.full` permet de servir une version plus grande dans la visionneuse que
// dans la grille ; à défaut, c'est `item.src` qui est repris. La visionneuse
// se comporte comme le lecteur modal des tests (src/components/VideoModal.jsx) :
// fermeture au clic sur le fond, au bouton ou avec Échap, défilement de la page
// verrouillé, et les lecteurs vidéo de la page mis en pause à l'ouverture
// (règle « une seule vidéo à la fois »). S'y ajoutent la navigation au clavier
// (flèches, Début / Fin) et le balayage au doigt sur téléphone.
export default function ArticleGallery({ label, meta, kind = 'captures', layout, items = [], credit, creditSources = [], renderInline }) {
  // Libellés d'interface (en-tête, visionneuse, commandes) traduits : les
  // légendes et crédits, eux, sont des DONNÉES éditoriales et restent tels quels.
  const { t: ui } = useLanguage();
  const media = ui?.media || {};
  const text = (key, fallback) => media[key] || fallback;
  const fill = (template, values) => String(template || '').replace(/\{(\w+)\}/g, (m, key) => (values[key] ?? m));
  const officialCreditSources = creditSources.flatMap(source => {
    const href = officialSourceUrl(source.href);
    return href ? [{ href, label: new URL(href).hostname }] : [];
  });
  const total = items.length;
  const [openIndex, setOpenIndex] = useState(null);
  const isOpen = openIndex !== null;
  // Bouton-vignette à l'origine de l'ouverture : le focus lui revient à la
  // fermeture, pour ne pas renvoyer le lecteur au clavier en haut de page.
  const returnFocusRef = useRef(null);
  const closeRef = useRef(null);
  const touchStartRef = useRef(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback((delta) => {
    setOpenIndex((current) => (current === null ? current : (current + delta + total) % total));
  }, [total]);

  const openAt = (index) => (event) => {
    returnFocusRef.current = event.currentTarget;
    setOpenIndex(index);
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    // La visionneuse recouvre la page : on coupe les lecteurs qui tournent
    // derrière elle, comme le fait le lecteur modal des tests.
    pauseAllPlayback();
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
      else if (event.key === 'Home') { event.preventDefault(); setOpenIndex(0); }
      else if (event.key === 'End') { event.preventDefault(); setOpenIndex(total - 1); }
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      returnFocusRef.current?.focus?.();
    };
  }, [isOpen, close, step, total]);

  // Balayage horizontal sur téléphone : au-delà de 48 px, on change de visuel.
  const onTouchStart = (event) => {
    const touch = event.changedTouches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (event) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || total < 2) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  };

  if (!total) return null;

  const current = isOpen ? items[openIndex] : null;
  const headingWord = kind === 'visuals' ? text('visuals', 'VISUELS') : text('captures', 'CAPTURES');
  const layoutClass = layout === 'portrait' ? ' article-gallery-portrait'
    : layout === 'columns' ? ' article-gallery-columns' : '';

  const picture = (i) => {
    const item = items[i];
    if (!item) return null;
    return (
      <figure className="article-gallery-item" key={i}>
        <button
          type="button"
          className="article-gallery-open"
          onClick={openAt(i)}
          aria-haspopup="dialog"
          aria-label={fill(text('zoom', 'Agrandir le visuel {n} sur {total} : {alt}'), { n: i + 1, total, alt: item.alt })}
        >
          <GalleryImage item={item} alt={item.alt} loading="lazy" decoding="async" />
          <span className="article-gallery-zoom" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" width="15" height="15">
              <circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.4 15.4 21 21M10.5 7.8v5.4M7.8 10.5h5.4" />
            </svg>
          </span>
        </button>
        {item.caption ? <figcaption>{item.caption}</figcaption> : null}
      </figure>
    );
  };

  const creditLine = credit || officialCreditSources.length ? (
    <figcaption className="article-gallery-credit">
      {credit}
      {officialCreditSources.length ? (
        <span className="article-gallery-sources">
          {' '}{text('creditSources', 'Sources des visuels :')} {officialCreditSources.map((source, index) => (
            <React.Fragment key={source.href}>
              {index ? ', ' : ''}<a href={source.href} target="_blank" rel="noreferrer">{source.label}</a>
            </React.Fragment>
          ))}.
        </span>
      ) : null}
    </figcaption>
  ) : null;

  const viewer = isOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="article-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={fill(text('galleryLabel', '{label} — visuel {n} sur {total}'), { label, n: openIndex + 1, total })}
          onClick={close}
        >
          <div
            className="article-lightbox-box"
            onClick={(event) => event.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <div className="article-lightbox-head">
              <div>
                <span className="article-lightbox-kicker">{headingWord} / {label}</span>
                {meta ? <strong>{meta}</strong> : null}
              </div>
              <button type="button" ref={closeRef} className="article-lightbox-close" onClick={close} aria-label={text('closeViewer', 'Fermer la visionneuse')}>✕</button>
            </div>
            <div className="article-lightbox-stage">
              <GalleryImage
                item={current.full ? { ...current, src: current.full, sources: null } : current}
                alt={current.alt}
              />
              {total > 1 ? (
                <>
                  <button type="button" className="article-lightbox-nav article-lightbox-prev" onClick={() => step(-1)} aria-label={text('previous', 'Visuel précédent')}>‹</button>
                  <button type="button" className="article-lightbox-nav article-lightbox-next" onClick={() => step(1)} aria-label={text('next', 'Visuel suivant')}>›</button>
                </>
              ) : null}
            </div>
            <div className="article-lightbox-foot">
              <span className="article-lightbox-caption">{current.caption || current.alt}</span>
              <span className="article-lightbox-count" dir="ltr">{pad(openIndex + 1)} / {pad(total)}</span>
            </div>
          </div>
        </div>,
        document.body,
      );

  // Les reviews placent chaque image au fil de la lecture, sans créer trois
  // visionneuses indépendantes : les flèches et le compteur couvrent toujours
  // l'ensemble des visuels et le focus revient au bouton qui a ouvert l'image.
  if (renderInline) {
    const inlineItem = (i) => (
      <figure className="article-gallery article-gallery-inline" key={i}>
        <div className="article-gallery-grid">{picture(i)}</div>
        {i === 0 ? creditLine : null}
      </figure>
    );
    return <>{renderInline(inlineItem, total)}{viewer}</>;
  }

  return (
    <figure className={`article-gallery${layoutClass}`}>
      <div className="section-label">
        <span><b>{headingWord}</b> / {label}</span>
        {meta ? <span>{meta}</span> : null}
      </div>
      <div className="article-gallery-grid">{items.map((_, i) => picture(i))}</div>
      {creditLine}
      {viewer}
    </figure>
  );
}
