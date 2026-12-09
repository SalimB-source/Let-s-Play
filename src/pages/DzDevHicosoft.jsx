import React, { useRef, useState } from 'react';
import '../dz-dev.css';
import { Link } from 'react-router-dom';
import { youTubeEmbedUrl } from '../lib/videoPlayback';

const base = import.meta.env.BASE_URL;
const videoId = 'aTs0zhm6Leg';

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

/**
 * Le trailer du studio, ouvert sur un bouton de lecture jaune.
 *
 * Le `<video>` natif garde ses `controls` (pointer, durée, son) : le bouton
 * n'est qu'une invite posée sur l'affiche, jamais le seul moyen de lire. Il
 * s'efface dès que la lecture démarre, et revient à la pause, en fin de
 * séquence, ou simplement au survol du cadre pendant la lecture pour mettre en
 * pause. Le libellé dit toujours l'action du clic — « Lire », « Pause »,
 * « Reprendre » ou « Revoir ». L'état venant des événements du média et non du
 * clic, la barre native et le clavier gardent le bouton synchronisé.
 */
function StudioTrailer() {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);

  // Le libellé décrit toujours l’action du clic : « Pause » tant que la
  // séquence tourne (le bouton réapparaît au survol), puis « Reprendre » ou
  // « Revoir » une fois arrêtée.
  const label = playing ? 'Pause' : ended ? 'Revoir l’extrait' : started ? 'Reprendre l’extrait' : 'Lire l’extrait';

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setEnded(false);
      // `play()` peut être refusé (politique navigateur, média absent) : on
      // n’en fait pas un cas d’erreur, le lecteur natif reste sous le bouton.
      const startedRead = video.play();
      if (startedRead && startedRead.catch) startedRead.catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  }

  return (
    <figure className="dzdev-article-video wrap">
      <div className={playing ? 'dzdev-video-frame dzdev-video-frame--poster is-playing' : 'dzdev-video-frame dzdev-video-frame--poster'}>
        <video
          ref={videoRef}
          controls
          playsInline
          preload="none"
          poster={`${base}videos/hicosoft-eulogy-poster.jpg`}
          aria-label="Extrait cinématique de Eulogy: Cries of War"
          onPlay={() => { setPlaying(true); setStarted(true); }}
          onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); setEnded(true); }}
        >
          <source src={`${base}videos/hicosoft-studio-feature-1080p.mp4`} type="video/mp4" />
          Votre navigateur ne prend pas en charge la lecture de cette vidéo.
        </video>
        {/* Voile foncé : sans lui, l'affiche claire du studio mange le libellé. */}
        <span className="dzdev-video-scrim" aria-hidden="true" />
        <button
          type="button"
          className="dzdev-video-play"
          onClick={toggle}
          aria-label={playing ? 'Mettre l’extrait cinématique en pause' : `${label} de Eulogy: Cries of War`}
        >
          <span className="dzdev-video-play-badge" aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
          <span className="dzdev-video-play-label">{label}</span>
        </button>
      </div>
      <figcaption>L’extrait cinématique de <i>Eulogy: Cries of War</i>, le projet annoncé du studio · 39 s.</figcaption>
    </figure>
  );
}

export default function DzDevHicosoft() {
  return (
    <main className="dzdev-page dzdev-article">
      <header className="dzdev-article-hero wrap">
        <div className="section-label"><span>DZ GAME DEV / PORTRAIT 01</span><span>INDUSTRIE ALGÉRIENNE</span></div>
        <div className="dzdev-article-hero-grid">
          <div className="dzdev-article-hero-copy">
            <p className="eyebrow"><span className="live-dot" /> STUDIO DE DÉVELOPPEMENT · ALGER</p>
            <h1>HICOSOFT<br /><em>STUDIO.</em></h1>
            <p className="dzdev-article-dek">À Chéraga, dans la région d’Alger, HicoSoft Studio rassemble développement, game design et art autour de jeux pensés depuis l’Algérie.</p>
            <div className="dzdev-byline"><span>PORTRAIT DZ GAME DEV Nº 01</span><span>HICOSOFT STUDIO</span></div>
          </div>
          <dl className="dzdev-article-facts">
            <div><dt>Siège</dt><dd>Chéraga, Alger</dd></div>
            <div><dt>Métiers</dt><dd>Dev · Game design · Art</dd></div>
            <div><dt>Projet</dt><dd>Eulogy: Cries of War</dd></div>
            <div><dt>Moteur</dt><dd>Unreal Engine 5</dd></div>
            <div><dt>Portrait</dt><dd>Nº 01</dd></div>
          </dl>
        </div>
      </header>

      <StudioTrailer />

      <nav className="dzdev-toc wrap" aria-label="Sommaire de l’article">
        <span className="dzdev-toc-label">SOMMAIRE</span>
        <ol>
          <li><a href="#portrait-1"><b>01</b>UN STUDIO, TROIS MÉTIERS</a></li>
          <li><a href="#portrait-2"><b>02</b>PROJET ANNONCÉ</a></li>
          <li><a href="#portrait-3"><b>03</b>LE REPORTAGE LET’S PLAY</a></li>
        </ol>
      </nav>

      <article className="dzdev-story wrap">
        <p className="dzdev-story-lead">HicoSoft Studio est un studio de jeux vidéo indépendant basé à Alger. Son site présente trois pôles de production : le développement, le game design et l’art — de la programmation des systèmes à la création des mécaniques et de l’univers visuel.</p>

        <section className="dzdev-story-section" id="portrait-1">
          <p className="dzdev-kicker">01 — UN STUDIO, TROIS MÉTIERS</p>
          <h2>FAIRE TENIR<br /><em>LE MONDE ENSEMBLE.</em></h2>
          <p>La présentation officielle de HicoSoft décrit le développement comme le versant technique du jeu, le game design comme la conception des règles et de l’expérience, et l’art comme la création de ses éléments visuels. Ces trois sections travaillent à fabriquer des expériences cohérentes, du fonctionnement à l’identité artistique.</p>
          <p>Le studio est établi à Chéraga, à Alger. Son site officiel présente cette adresse et ses activités de création de jeux vidéo, aux côtés de ses autres services numériques.</p>
          <a className="dzdev-source-link" href="https://www.hicosoftstudio.com/games" target="_blank" rel="noreferrer">Voir la présentation officielle du studio <Arrow /></a>
        </section>

        <section className="dzdev-project-panel" id="portrait-2">
          <p className="dzdev-kicker">02 — PROJET ANNONCÉ</p>
          <h2>EULOGY:<br /><em>CRIES OF WAR.</em></h2>
          <p>Dans une publication sur sa page LinkedIn officielle, HicoSoft présente <i>Eulogy: Cries of War</i> comme un jeu d’action-aventure fantastique à la troisième personne. Le studio indique que le projet s’inspire des mythologies nord-africaines et du patrimoine culturel amazigh, et partage un extrait cinématique réalisé sous Unreal Engine 5, visible en tête de ce portrait. La séquence est explicitement signalée comme du travail en cours.</p>
          <a className="dzdev-source-link" href="https://www.linkedin.com/company/hicosoft-studio/" target="_blank" rel="noreferrer">Suivre les publications de HicoSoft Studio <Arrow /></a>
        </section>

        <section className="dzdev-story-section dzdev-reportage" id="portrait-3">
          <p className="dzdev-kicker">03 — LE REPORTAGE LET’S PLAY</p>
          <h2>LES COULISSES<br /><em>DU STUDIO.</em></h2>
          <p>Let’s Play a déjà consacré un épisode à HicoSoft Studio. Publié le 19 septembre 2025, le reportage présente les outils de production, le projet GOYA tel qu’il y est nommé, les défis locaux et le public visé. Il donne la parole à l’équipe et complète ce premier portrait par une visite en vidéo.</p>
          <div className="dzdev-video-frame">
            <iframe
              src={youTubeEmbedUrl(videoId)}
              title="Inside HicoSoft Studio — reportage Let’s Play Official"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <a className="dzdev-source-link" href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer">Voir l’épisode sur YouTube <Arrow /></a>
          <p className="dzdev-existing-feature">Pour une lecture plus longue du reportage et de l’épisode consacré à GOYA, retrouvez aussi le <Link to="/dossiers/goya-hicosoft">dossier HicoSoft déjà publié sur Let’s Play</Link>.</p>
        </section>

        <footer className="dzdev-article-footer">
          <Link className="button button-ghost" to="/dz-dev">← Retour à Dz Game Dev</Link>
          <Link className="dzdev-article-next" to="/dz-dev/jana-games">
            Portrait suivant : Jana Games <Arrow />
          </Link>
        </footer>
      </article>
    </main>
  );
}
