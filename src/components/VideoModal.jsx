import React, { useEffect, useRef, useState } from 'react';
import { videoEmbedUrl, videoWatchUrl } from '../reviewsData';
import { pauseAllPlayback } from '../lib/videoPlayback';

// Lecteur modal : fermeture au bouton, au clic sur le fond ou avec Échap.
export default function VideoModal({ video, title, kicker, watchLabel, closeLabel, onClose, returnFocusRef }){
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const [readyId, setReadyId] = useState(null);
  const videoId = video?.id;

  useEffect(() => {
    if (!videoId) return undefined;
    const returnTo = returnFocusRef?.current || document.activeElement;
    const previousOverflow = document.body.style.overflow;

    // Couper les lecteurs derrière la modale AVANT de monter la nouvelle iframe,
    // sinon la commande de pause pourrait aussi arrêter son propre autoplay.
    pauseAllPlayback();
    setReadyId(videoId);
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'Tab') {
        const focusable = [...dialogRef.current.querySelectorAll('button:not([disabled]), iframe, a[href]')];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    const onFocusIn = (event) => {
      if (dialogRef.current && !dialogRef.current.contains(event.target)) closeRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocusIn);
      document.body.style.overflow = previousOverflow;
      if (returnTo?.isConnected) returnTo.focus();
    };
  }, [videoId, onClose, returnFocusRef]);

  if (!videoId) return null;

  return (
    <div ref={dialogRef} className="video-modal" role="dialog" aria-modal="true" aria-label={`${kicker} — ${title}`} onClick={onClose}>
      <div className="video-modal-box hud-frame" onClick={(event) => event.stopPropagation()}>
        <div className="video-modal-head">
          <div>
            <span className="video-modal-kicker">{kicker}</span>
            <strong><bdi dir="ltr">{title}</bdi></strong>
          </div>
          <button ref={closeRef} className="video-modal-close" type="button" onClick={onClose} aria-label={closeLabel}>✕</button>
        </div>
        <div className="video-modal-player">
          {readyId === videoId && (
            <iframe
              src={videoEmbedUrl(videoId, true)}
              title={`${title} — ${kicker}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          )}
        </div>
        <div className="video-modal-foot">
          <span>{video.label} · <bdi dir="ltr">{video.channel}</bdi></span>
          <a className="arrow-link" href={videoWatchUrl(videoId)} target="_blank" rel="noopener noreferrer">{watchLabel} <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>
  );
}
