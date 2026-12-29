import React, { useEffect, useRef, useState } from 'react';
import '../review-video.css';
import { useLanguage } from '../i18n/LanguageContext';
import { reviewCopy } from '../reviewCopy';
import { pauseAllPlayback, youTubeEmbedUrl, youTubeWatchUrl } from '../lib/videoPlayback';
import VideoThumb from './VideoThumb';

/**
 * Un test vidéo avec sa miniature YouTube (et une affiche locale de repli),
 * puis le lecteur à la demande.
 * Le lien partagé peut viser un passage précis ; la vidéo complète reste
 * accessible séparément, même si l'intégration YouTube ne fonctionne pas.
 * `onActivate` permet au conteneur d'agrandir le lecteur sur petit écran.
 */
export default function ReviewVideo({ video, name, poster, posterCredit, posterLoading = 'lazy', id, className = '', onActivate }) {
  const { lang } = useLanguage();
  const copy = reviewCopy(lang);
  const [activated, setActivated] = useState(false);
  const frameRef = useRef(null);
  const start = Number.isFinite(video.sharedAt) && video.sharedAt > 0 ? Math.floor(video.sharedAt) : 0;
  const time = `${Math.floor(start / 60)}:${String(start % 60).padStart(2, '0')}`;
  const watchUrl = youTubeWatchUrl(video.id);
  const sharedUrl = start ? `${watchUrl}&t=${start}s` : watchUrl;

  useEffect(() => {
    // Le bouton qui avait le focus est remplacé par le lecteur après activation.
    // Sur téléphone le lecteur peut s'agrandir au-delà du bord de l'écran :
    // le recentrer si nécessaire pour que ses commandes restent accessibles.
    const frame = frameRef.current;
    if (!activated || !frame) return;
    frame.focus({ preventScroll: true });
    const bounds = frame.getBoundingClientRect();
    const viewportHeight = window.visualViewport?.height || window.innerHeight;
    if ((bounds.top < 0 || bounds.bottom > viewportHeight) && typeof frame.scrollIntoView === 'function') {
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      frame.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reducedMotion ? 'instant' : 'smooth' });
    }
  }, [activated]);

  const play = () => {
    pauseAllPlayback();
    setActivated(true);
    onActivate?.();
  };

  return (
    <figure className={`review-video${activated ? ' is-activated' : ''} ${className}`.trim()} id={id}>
      <div className="review-video-frame">
        {activated ? (
          <iframe
            ref={frameRef}
            src={youTubeEmbedUrl(video.id, { start, autoplay: true })}
            title={`${name} — ${copy.videoReview} (${video.channel})`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            className="review-video-poster"
            type="button"
            onClick={play}
            style={poster ? { backgroundImage: `url("${poster}")` } : undefined}
            aria-label={`${copy.videoPlay} — ${name}${start ? `, ${copy.videoStartsAt} ${time}` : ''}`}
          >
            <VideoThumb id={video.id} alt="" loading={posterLoading} aria-hidden="true" />
            <span className="review-video-play" aria-hidden="true">▶</span>
            <span className="review-video-poster-label">{copy.videoPlay}</span>
          </button>
        )}
      </div>
      <figcaption className="review-video-caption">
        <div className="review-video-meta">
          <span>{copy.videoReview} · <bdi dir="ltr">{video.channel}</bdi></span>
          {start > 0 && <span>{copy.videoStartsAt} <bdi dir="ltr">{time}</bdi></span>}
          {posterCredit && <span>{copy.videoFallback} · {posterCredit}</span>}
        </div>
        <div className="review-video-links">
          {start > 0 && <a href={sharedUrl} target="_blank" rel="noopener noreferrer">{copy.videoYoutubeAt} · <bdi dir="ltr">{time}</bdi> <span aria-hidden="true">↗</span></a>}
          <a href={watchUrl} target="_blank" rel="noopener noreferrer">{copy.videoYoutubeFull} <span aria-hidden="true">↗</span></a>
        </div>
      </figcaption>
    </figure>
  );
}
