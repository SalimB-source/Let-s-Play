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
  const dragRef = useRef(null);
  const [position, setPosition] = useState(null);

  // Garder tout le lecteur visible, y compris après une rotation du téléphone.
  const clampPosition = (x, y) => {
    const rect = dialogRef.current.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(x, Math.max(0, window.innerWidth - rect.width))),
      y: Math.max(0, Math.min(y, Math.max(0, window.innerHeight - rect.height))),
    };
  };

  const startDrag = (event) => {
    if (mode !== 'minimized' || event.button !== 0) return;
    const rect = dialogRef.current.getBoundingClientRect();
    dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };
  const drag = (event) => {
    const start = dragRef.current;
    if (!start || start.id !== event.pointerId) return;
    setPosition(clampPosition(start.left + event.clientX - start.x, start.top + event.clientY - start.y));
  };
  const endDrag = (event) => {
    if (dragRef.current?.id !== event.pointerId) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const moveWithKeyboard = (event) => {
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const rect = dialogRef.current.getBoundingClientRect();
    const step = event.shiftKey ? 80 : 24;
    setPosition(clampPosition(rect.left + direction[0] * step, rect.top + direction[1] * step));
  };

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

  useEffect(() => {
    if (mode !== 'minimized') return undefined;
    const keepInView = () => setPosition((current) => {
      if (!current) return null;
      const next = clampPosition(current.x, current.y);
      return next.x === current.x && next.y === current.y ? current : next;
    });
    keepInView();
    window.addEventListener('resize', keepInView);
    return () => window.removeEventListener('resize', keepInView);
  }, [mode]);

  const { videoId, playlistId, title, channel } = GTA_ALBUM_PLAYLIST;
  return createPortal(
    <dialog
      ref={dialogRef}
      className={`home-album-dialog${mode === 'minimized' ? ' home-album-dialog--mini' : ''}`}
      aria-labelledby="home-album-dialog-title"
      style={mode === 'minimized' && position ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : undefined}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (mode === 'expanded' && event.target === event.currentTarget) onClose(); }}
    >
      <div className="home-album-dialog-head">
        {mode === 'minimized' && (
          <button type="button" className="home-album-drag" aria-label={copy.move} title={copy.move}
            onPointerDown={startDrag} onPointerMove={drag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={() => { dragRef.current = null; }} onKeyDown={moveWithKeyboard}>
            <span aria-hidden="true">⠿</span>
          </button>
        )}
        <div className="home-album-dialog-copy"><span>{copy.kicker}</span><strong id="home-album-dialog-title">{title}</strong></div>
        <div className="home-album-dialog-actions">
          {mode === 'expanded'
            ? <button ref={minimizeRef} type="button" className="home-album-dialog-control" onClick={onMinimize} aria-label={copy.minimize} title={copy.minimize}>−</button>
            : <button ref={expandRef} type="button" className="home-album-dialog-control" onClick={onExpand} aria-label={copy.expand} title={copy.expand}>□</button>}
          <button type="button" className="home-album-dialog-control home-album-dialog-close" onClick={onClose} aria-label={copy.close} title={copy.close}>×</button>
        </div>
      </div>
      <div className="home-album-dialog-player">
        <iframe
          src={youTubeEmbedUrl(videoId, { playlistId, autoplay: true })}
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
    if (mode === 'closed') {
      returnFocusRef.current = document.activeElement;
      // Couper les autres lecteurs AVANT de monter le nouvel iframe, sinon le
      // coordinateur pourrait mettre en pause son autoplay au démarrage.
      pauseAllPlayback();
    }
    setMode('minimized');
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

// Le conteneur ne bouge pas : son rectangle est stable pendant l'inclinaison.
function moveTile(event) {
  if (event.pointerType !== 'mouse' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const bounds = event.currentTarget.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const clamp = (value) => Math.max(-1, Math.min(1, value));
  const x = clamp((event.clientX - bounds.left) / bounds.width * 2 - 1);
  const y = clamp((event.clientY - bounds.top) / bounds.height * 2 - 1);
  const style = event.currentTarget.style;
  style.setProperty('--album-tile-tilt-x', `${(-y * 12).toFixed(2)}deg`);
  style.setProperty('--album-tile-tilt-y', `${(x * 12).toFixed(2)}deg`);
  style.setProperty('--album-tile-shift-x', `${(x * 4).toFixed(2)}px`);
  style.setProperty('--album-tile-shift-y', `${(y * 4).toFixed(2)}px`);
  style.setProperty('--album-tile-glare-angle', `${(x * 30).toFixed(2)}deg`);
}

function resetTile(event) {
  const style = event.currentTarget.style;
  ['--album-tile-tilt-x', '--album-tile-tilt-y', '--album-tile-shift-x', '--album-tile-shift-y', '--album-tile-glare-angle'].forEach((name) => style.removeProperty(name));
}

export default function HomeAlbumPlaylist() {
  const { t } = useLanguage();
  const { mode, open } = useContext(PlaylistContext);
  const copy = t.home.albumPlaylist;
  return (
    <button type="button" className="home-album-trigger" onClick={open} aria-haspopup="dialog" aria-expanded={mode !== 'closed'}>
      <span className="home-album-tile-wrap" aria-hidden="true" onPointerMove={moveTile} onPointerLeave={resetTile}>
        <span className="home-album-tile">
          <img className="home-album-tile-image" src={`${import.meta.env.BASE_URL}gta6-jason-lucia-hero-portrait.jpg`} alt="" decoding="async" />
          <span className="home-album-tile-play"><svg viewBox="0 0 24 24" focusable="false"><path d="M8 4.5 20 12 8 19.5Z" /></svg></span>
        </span>
      </span>
      <span className="home-album-trigger-copy"><small>{copy.kicker}</small><strong>{copy.cta}</strong><span>{copy.play} <b aria-hidden="true">▶</b></span></span>
    </button>
  );
}
