import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { GTA_ALBUM_PLAYLIST } from '../lib/gtaAlbumPlaylist';
import { pauseAllPlayback, youTubeEmbedUrl, youTubeWatchUrl } from '../lib/videoPlayback';
import '../home-album-playlist.css';

const PlaylistContext = createContext({ mode: 'closed', open: () => {} });

/** Le même iframe reste monté quand la fenêtre change de taille ou de page. */
function PlaylistPlayer({ copy, mode, onMinimize, onExpand, onClose }) {
  const dialogRef = useRef(null);
  const minimizeRef = useRef(null);
  const expandRef = useRef(null);

  useEffect(() => { pauseAllPlayback(); }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    // Le dialogue natif assure le piège de focus en grand. En miniature il
    // devient non modal, sans démonter ni déplacer l'iframe YouTube.
    if (mode === 'expanded') {
      dialog.showModal();
      document.body.style.overflow = 'hidden';
      minimizeRef.current?.focus();
    } else {
      dialog.show();
      expandRef.current?.focus();
    }
    return () => {
      dialog.close();
      if (mode === 'expanded') document.body.style.overflow = previousOverflow;
    };
  }, [mode]);

  const { videoId, playlistId, title, channel } = GTA_ALBUM_PLAYLIST;
  return createPortal(
    <dialog
      ref={dialogRef}
      className={`home-album-dialog${mode === 'minimized' ? ' home-album-dialog--mini' : ''}`}
      aria-labelledby="home-album-dialog-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (mode === 'expanded' && event.target === event.currentTarget) onClose(); }}
    >
      <div className="home-album-dialog-head">
        <div><span>{copy.kicker}</span><strong id="home-album-dialog-title">{title}</strong></div>
        <div className="home-album-dialog-actions">
          {mode === 'expanded'
            ? <button ref={minimizeRef} type="button" className="home-album-dialog-control" onClick={onMinimize} aria-label={copy.minimize} title={copy.minimize}>−</button>
            : <button ref={expandRef} type="button" className="home-album-dialog-control" onClick={onExpand} aria-label={copy.expand} title={copy.expand}>□</button>}
          <button type="button" className="home-album-dialog-control home-album-dialog-close" onClick={onClose} aria-label={copy.close} title={copy.close}>×</button>
        </div>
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

/** Placé autour des routes, et non dans la page d'accueil qui est démontée. */
export function AlbumPlaylistProvider({ children }) {
  const { t } = useLanguage();
  const [mode, setMode] = useState('closed');
  const returnFocusRef = useRef(null);
  const open = () => {
    if (mode === 'closed') returnFocusRef.current = document.activeElement;
    setMode('expanded');
  };
  const close = () => {
    setMode('closed');
    requestAnimationFrame(() => {
      if (returnFocusRef.current?.isConnected) returnFocusRef.current.focus();
    });
  };
  return (
    <PlaylistContext.Provider value={{ mode, open }}>
      {children}
      {mode !== 'closed' && <PlaylistPlayer copy={t.home.albumPlaylist} mode={mode} onMinimize={() => setMode('minimized')} onExpand={() => setMode('expanded')} onClose={close} />}
    </PlaylistContext.Provider>
  );
}

export default function HomeAlbumPlaylist() {
  const { t } = useLanguage();
  const { mode, open } = useContext(PlaylistContext);
  const copy = t.home.albumPlaylist;
  return (
    <button type="button" className="home-album-trigger" onClick={open} aria-haspopup="dialog" aria-expanded={mode === 'expanded'}>
      <span className="home-album-record" aria-hidden="true"><span className="home-album-record-label"><b>GTA</b><strong>VI</strong><small>THE ALBUM</small></span></span>
      <span className="home-album-trigger-copy"><small>{copy.kicker}</small><strong>{copy.cta}</strong><span>{copy.play} <b aria-hidden="true">▶</b></span></span>
    </button>
  );
}
