import React, { useState } from 'react';
import VideoThumb from './VideoThumb';
import { youTubeEmbedUrl } from '../lib/videoPlayback';
import { trailerBadgeLabel, trailerKindLabel, trailerWatchUrl } from '../articleTrailers';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * Bandes-annonces et teasers d'un article actu, intégrés au corps du texte.
 *
 * Le lecteur est celui du site : l'embed passe par `youTubeEmbedUrl()`
 * (donc `enablejsapi=1`) et le coordinateur « une seule vidéo à la fois »
 * (`src/lib/videoPlayback.js`) le met en pause dès qu'un autre lecteur
 * démarre — aucune exception pour les bandes-annonces.
 *
 * Quand un article a plusieurs vidéos (une bande-annonce et un teaser, deux
 * bandes-annonces d'un même film…), le sélecteur sous le lecteur affiche les
 * miniatures YouTube via `VideoThumb` : la fabrique d'URL et la chaîne de repli
 * restent celles de `src/lib/videoThumbnails.js`.
 *
 * Une vidéo d'illustration (saison précédente, film précédent) porte un
 * `note` : il est affiché sous le lecteur, pour que le lecteur ne croie pas
 * voir des images de ce qui n'existe pas encore. Un article sans aucune vidéo
 * officielle ne rend rien : la mention `pending` reste interne.
 *
 * @param {object} props
 * @param {string} props.label sujet affiché dans l'en-tête du bloc
 * @param {string} [props.meta] badge à droite de l'en-tête (studio, diffuseur)
 * @param {Array<{id?: string, src?: string, playlistId?: string, kind: string, title: string, channel: string, note?: string}>} [props.items]
 * @param {string} [props.credit] ligne de mention sous le bloc
 * @param {string} [props.pending] note interne d'absence de vidéo, jamais affichée
 */
export default function ArticleTrailer({ label, meta, items = [], credit, pending }) {
  // Libellés d'interface traduits ; la nature de la vidéo (bande-annonce,
  // teaser…) vient aussi du dictionnaire, avec la table historique en repli.
  const { t: ui } = useLanguage();
  const media = ui?.media || {};
  const text = (key, fallback) => media[key] || fallback;
  const KIND_KEYS = { trailer: 'kindTrailer', teaser: 'kindTeaser', extrait: 'kindExtract', coulisses: 'kindBehind', replay: 'kindReplay', presentation: 'kindPresentation', playlist: 'kindPlaylist' };
  const BADGE_KEYS = { trailer: 'badgeTrailer', teaser: 'badgeTeaser', extrait: 'badgeExtract', coulisses: 'badgeBehind', replay: 'badgeReplay', presentation: 'badgePresentation', playlist: 'badgePlaylist' };
  const kindFor = (kind) => text(KIND_KEYS[kind] || 'kindTrailer', trailerKindLabel(kind));
  const badgeFor = (kind) => text(BADGE_KEYS[kind] || 'badgeTrailer', trailerBadgeLabel(kind));
  const [index, setIndex] = useState(0);
  const videos = items.filter((item) => item && (item.id || item.src));
  const current = videos[Math.min(index, videos.length - 1)] || null;

  // Sans vidéo officielle, l'article n'affiche rien : ni bloc vide, ni
  // mention d'absence (choix éditorial du 24.12.2026). `pending` reste dans
  // les données pour le suivi interne, il n'est jamais rendu.
  if (!current) return null;

  const kind = kindFor(current.kind);

  return (
    <figure className="article-trailer">
      <div className="section-label">
        <span><b>{kind}</b> / {label}</span>
        {meta ? <span>{meta}</span> : null}
      </div>

      <div className="article-trailer-frame">
        {current.id ? (
          <iframe
            key={current.id}
            src={youTubeEmbedUrl(current.id, { playlistId: current.playlistId })}
            title={`${current.title} — ${current.channel}`}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <video key={current.src} src={current.src} title={`${current.title} — ${current.channel}`} controls preload="metadata" playsInline />
        )}
      </div>

      <figcaption className="article-trailer-caption">
        <span className="article-trailer-badge"><span className="live-dot" /> {badgeFor(current.kind)}</span>
        <strong className="article-trailer-title">{current.title}</strong>
        <em className="article-trailer-channel">{current.channel}</em>
        <a className="arrow-link" href={current.id ? trailerWatchUrl(current.id, current.playlistId) : current.src} target="_blank" rel="noreferrer">{current.id ? text('watchOnYouTube', 'Voir sur YouTube') : text('watchVideo', 'Voir la vidéo')} <span aria-hidden="true">↗</span></a>
      </figcaption>

      {current.note ? <p className="article-trailer-note">{current.note}</p> : null}

      {videos.length > 1 ? (
        <div className="article-trailer-picker" role="group" aria-label={text('chooseVideo', 'Choisir une autre vidéo officielle')}>
          {videos.map((item, i) => (
            <button
              type="button"
              key={item.id}
              className={i === index ? 'article-trailer-choice is-active' : 'article-trailer-choice'}
              onClick={() => setIndex(i)}
              aria-pressed={i === index}
            >
              <VideoThumb
                id={item.id}
                alt={`${item.title} — ${item.channel}`}
                fallbackLabel={kindFor(item.kind)}
                className="article-trailer-thumb"
              />
              <span className="article-trailer-choice-copy">
                <b>{kindFor(item.kind)}</b>
                <small>{item.channel}</small>
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {credit ? <p className="article-trailer-credit">{credit}</p> : null}
    </figure>
  );
}
