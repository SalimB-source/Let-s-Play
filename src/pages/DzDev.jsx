import React from 'react';
import '../dz-dev.css';
import { Link } from 'react-router-dom';

const base = import.meta.env.BASE_URL;

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

/*
 * Annuaire « DZ Game Dev » — studios, créateurs et communautés du jeu vidéo
 * algérien. Une seule source de vérité : le compte du hero, le libellé de la
 * section et la grille découlent de cette liste.
 * `to` = lien interne (portrait sur le site), `href` = lien externe.
 * `image` / `imageAlt` : vignette réelle tirée du site, du logo, du jeu ou
 * de l'événement de chaque acteur (aucun visuel généré).
 */
const ACTORS = [
  {
    name: 'Jana Games',
    type: 'STUDIO · SÉTIF',
    description:
      'Fondé en 2014 par Seifeddine Wassim Haddar. Acteur historique de la scène indépendante algérienne.',
    image: `${base}images/dz-dev/jana-logo.jpg`,
    imageAlt: 'Logo de Jana Games',
    logo: true,
    to: '/dz-dev/jana-games',
    linkLabel: 'LIRE LE PORTRAIT',
  },
  {
    name: 'Ahras Studio',
    type: 'STUDIO · ALGÉRIE',
    description:
      'Fondé début 2025 par Fatma Meheni pour éditer des jeux made in Algeria — la mission poursuit aujourd’hui sous la bannière Last Lion Studio.',
    image: `${base}images/dz-dev/ahras-studio.jpg`,
    imageAlt: 'Fatma Meheni, fondatrice d’Ahras Studio, photographiée sur le plateau d’AL24 News',
    to: '/dz-dev/ahras-studio',
    linkLabel: 'LIRE LE PORTRAIT',
  },
  {
    name: 'Xerise',
    type: 'STUDIO INDÉPENDANT · ALGÉRIE',
    description:
      'Studio indépendant cité parmi les acteurs algériens du jeu vidéo, actif sur PC et mobile.',
    image: `${base}images/dz-dev/xerise-logo.png`,
    imageAlt: 'Logo de Xerise',
    logo: true,
    to: '/dz-dev/xerise',
    linkLabel: 'LIRE LE PORTRAIT',
  },
  {
    name: 'HicoSoft Studio',
    type: 'STUDIO INDÉPENDANT · ALGÉRIE',
    description:
      'Studio indépendant basé en Algérie, actif sur les jeux et les assets pour mobile, PC et console.',
    image: `${base}images/dz-dev/hicosoft-studio.jpg`,
    imageAlt: 'Affiche du jeu Eulogy: Cries of War de HicoSoft Studio',
    to: '/dz-dev/hicosoft',
    linkLabel: 'LIRE LE PORTRAIT',
  },
  {
    name: 'Dztfix Studio',
    type: 'STUDIO · ALGÉRIE',
    description:
      'Développeur algérien actif sur PC, avec une expérience de distribution sur catalogue.',
    image: `${base}images/dz-dev/dztfix-logo.png`,
    imageAlt: 'Logo de Dztfix Studio',
    logo: true,
    to: '/dz-dev/dztfix',
    linkLabel: 'LIRE LE PORTRAIT',
  },
  {
    name: 'Micro Club / AGC',
    type: 'COMMUNAUTÉ & GAME JAM · USTHB, ALGER',
    description:
      'Communauté étudiante de l’USTHB et organisatrice de l’Algeria Game Challenge — formation et mise en réseau des jeunes créateurs.',
    image: `${base}images/dz-dev/micro-club-agc.jpg`,
    imageAlt: 'Bannière de l’Algeria Game Challenge, organisée par Micro Club / AGC à l’USTHB',
    href: 'http://microclub.info',
    linkLabel: 'VISITER LE SITE',
  },
  {
    name: 'RewindScape — Nidal',
    type: 'DEV INDÉPENDANT · ALGÉRIE',
    description:
      'Nidal, 19 ans, développe seul RewindScape : un plateforme 3D où Andy, un enfant des années 90, rembobine un jeu inachevé pour s’en échapper. Windows et Android.',
    image: `${base}images/dz-dev/rewindscape.png`,
    imageAlt: 'Écran-titre du jeu RewindScape de Nidal',
    to: '/dz-dev/rewindscape',
    linkLabel: 'LIRE LE PORTRAIT',
  },
];

const actorCount = String(ACTORS.length).padStart(2, '0');
// Portraits = acteurs dotés d’un article sur le site ; le reste sont des
// fiches externes (liens vers les sites des acteurs).
const portraitCount = ACTORS.filter((actor) => actor.to).length;
const sheetCount = ACTORS.length - portraitCount;

export default function DzDev() {
  return (
    <main className="dzdev-page">
      <header className="dzdev-hero wrap">
        <div className="dzdev-hero-copy">
          <p className="eyebrow"><span className="live-dot" /> SCÈNE ALGÉRIENNE / INDEX OUVERT</p>
          <h1>DZ <em>GAME DEV</em></h1>
          <p className="dzdev-hero-dek">Les studios, créateurs et communautés algériens du jeu vidéo, répertoriés au fil des portraits.</p>
          <a className="button button-yellow" href="#annuaire">Parcourir les portraits <Arrow /></a>
        </div>
        <div className="dzdev-hero-index" aria-label={`${ACTORS.length} acteurs référencés`}>
          <span>ACTEURS RÉFÉRENCÉS</span>
          <strong>{actorCount}</strong>
          <b>{portraitCount} PORTRAITS · {sheetCount} FICHE{sheetCount > 1 ? 'S' : ''}</b>
        </div>
      </header>

      <section className="dzdev-directory wrap" id="annuaire">
        <div className="section-label"><span>ANNUAIRE / ALGÉRIE</span><span>{actorCount} — ACTEURS</span></div>
        <div className="dzdev-section-heading">
          <div>
            <p className="dzdev-kicker">LES PREMIERS VISAGES</p>
            <h2>STUDIOS<br /><em>À DÉCOUVRIR.</em></h2>
          </div>
          <p>Un répertoire appelé à grandir : chaque fiche met en lumière une équipe, ses jeux et son parcours.</p>
        </div>

        <Link className="dzdev-feature" to="/dz-dev/hicosoft" aria-label="Lire le portrait de HicoSoft Studio">
          <div className="dzdev-feature-image">
            <img src={`${base}hicosoft-studio-lets-play.jpg`} alt="Vignette officielle du reportage Let’s Play consacré à HicoSoft Studio" loading="lazy" />
            <span className="dzdev-image-tag">PORTRAIT 01 · ALGER</span>
          </div>
          <div className="dzdev-feature-copy">
            <p className="dzdev-kicker">STUDIO ALGÉRIEN / CHÉRAGA</p>
            <h3>HicoSoft<br /><em>Studio</em></h3>
            <p>Une équipe basée à Alger, entre développement, game design et direction artistique. Son projet annoncé, <i>Eulogy: Cries of War</i>, puise dans les mythologies nord-africaines et le patrimoine amazigh.</p>
            <span className="dzdev-read-link">DÉCOUVRIR LE PORTRAIT <Arrow /></span>
          </div>
        </Link>

        <div className="dzdev-list-heading">
          <div>
            <p className="dzdev-kicker">STUDIOS, CRÉATEURS &amp; COMMUNAUTÉS</p>
            <h3>TOUS LES<br /><em>ACTEURS.</em></h3>
          </div>
          <p>De Sétif à l’USTHB : les studios, créateurs et communautés qui font vivre le jeu vidéo algérien.</p>
        </div>

        <ul className="dzdev-actor-list">
          {ACTORS.map((actor, index) => {
            const content = (
              <>
                <span className="dzdev-actor-image">
                  <img src={actor.image} alt={actor.imageAlt} loading="lazy" className={actor.logo ? 'is-logo' : undefined} />
                </span>
                <span className="dzdev-actor-top">
                  <b className="dzdev-actor-index">{String(index + 1).padStart(2, '0')}</b>
                  <span className="dzdev-actor-type">{actor.type}</span>
                </span>
                <h4>{actor.name}</h4>
                <p>{actor.description}</p>
                <span className="dzdev-actor-link">{actor.linkLabel} <Arrow /></span>
              </>
            );
            return (
              <li key={actor.name}>
                {actor.to ? (
                  <Link className="dzdev-actor" to={actor.to}>{content}</Link>
                ) : (
                  <a className="dzdev-actor" href={actor.href} target="_blank" rel="noreferrer">{content}</a>
                )}
              </li>
            );
          })}
        </ul>

        <div className="dzdev-next-note">
          <span className="live-dot" aria-hidden="true" />
          <p><strong>Le répertoire grandit.</strong> D’autres studios, développeurs et communautés algériens rejoindront cette page au fil des prochains portraits.</p>
        </div>
      </section>
    </main>
  );
}
