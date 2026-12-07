import React, { useEffect, useRef, useState } from 'react';
import '../review-video.css';
import { useLanguage } from '../i18n/LanguageContext';
import { reviewCopy } from '../reviewCopy';
import { pauseAllPlayback, youTubeEmbedUrl, youTubeWatchUrl } from '../lib/videoPlayback';

/**
 * Un test vidéo avec une affiche locale, puis le lecteur YouTube à la demande.
 * Le lien partagé peut viser un passage précis ; la vidéo complète reste
 * accessible séparément, même si l'intégration YouTube ne fonctionne pas.
 */
export default function ReviewVideo({ video, name, poster, posterCredit, id, className = '' }) {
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
    if (activated) frameRef.current?.focus();
  }, [activated]);

  const play = () => {
    pauseAllPlayback();
    setActivated(true);
  };

  return (
    <figure className={`review-video ${className}`.trim()} id={id}>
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
            aria-label={`${copy.videoPlay} — ${name}${start ? `, ${copy.videoStartsAt} ${time}` : ''}`}
          >
            <img src={poster} alt="" loading="lazy" decoding="async" />
            <span className="review-video-play" aria-hidden="true">▶</span>
            <span className="review-video-poster-label">{copy.videoPlay}</span>
          </button>
        )}
      </div>
      <figcaption className="review-video-caption">
        <div className="review-video-meta">
          <span>{copy.videoReview} · <bdi dir="ltr">{video.channel}</bdi></span>
          {start > 0 && <span>{copy.videoStartsAt} <bdi dir="ltr">{time}</bdi></span>}
          {posterCredit && <span>{posterCredit}</span>}
        </div>
        <div className="review-video-links">
          {start > 0 && <a href={sharedUrl} target="_blank" rel="noopener noreferrer">{copy.videoYoutubeAt} · <bdi dir="ltr">{time}</bdi> <span aria-hidden="true">↗</span></a>}
          <a href={watchUrl} target="_blank" rel="noopener noreferrer">{copy.videoYoutubeFull} <span aria-hidden="true">↗</span></a>
        </div>
      </figcaption>
    </figure>
  );
}
