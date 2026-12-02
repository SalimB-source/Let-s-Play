import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { GTA_ALBUM_PLAYLIST } from '../lib/gtaAlbumPlaylist';
import { pauseAllPlayback, youTubeEmbedUrl, youTubeWatchUrl } from '../lib/videoPlayback';
import '../home-album-playlist.css';

function PlaylistDialog({ copy, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    pauseAllPlayback();
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const { videoId, playlistId, title, channel } = GTA_ALBUM_PLAYLIST;
  return createPortal(
    <dialog
      ref={dialogRef}
      className="home-album-dialog"
      aria-labelledby="home-album-dialog-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="home-album-dialog-head">
        <div><span>{copy.kicker}</span><strong id="home-album-dialog-title">{title}</strong></div>
        <button ref={closeRef} type="button" className="home-album-dialog-close" onClick={onClose} aria-label={copy.close}>×</button>
      </div>
      <div className="home-album-dialog-player">
        <iframe
          src={youTubeEmbedUrl(videoId, { playlistId })}
          title={`${title} — ${channel}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      <div className="home-album-dialog-foot">
        <span>{channel} · YouTube</span>
        <a href={youTubeWatchUrl(videoId, playlistId)} target="_blank" rel="noreferrer">{copy.watch} <span aria-hidden="true">↗</span></a>
      </div>
    </dialog>, document.body,
  );
}

export default function HomeAlbumPlaylist() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const copy = t.home.albumPlaylist;
  const close = () => {
    setOpen(false);
    // Focus returns to the control that opened the dialog, including on Escape.
    requestAnimationFrame(() => triggerRef.current?.focus());
  };
  return (
    <>
      <button ref={triggerRef} type="button" className="home-album-trigger" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
        <span className="home-album-record" aria-hidden="true"><span className="home-album-record-label"><b>GTA</b><strong>VI</strong><small>THE ALBUM</small></span></span>
        <span className="home-album-trigger-copy"><small>{copy.kicker}</small><strong>{copy.cta}</strong><span>{copy.play} <b aria-hidden="true">▶</b></span></span>
      </button>
      {open && <PlaylistDialog copy={copy} onClose={close} />}
    </>
  );
}
