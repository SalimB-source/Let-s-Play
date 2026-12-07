import React, { useRef } from 'react';
import '../dossier-article.css';
import '../news-article.css'; // galerie de captures : grille en colonnes
import { Link } from 'react-router-dom';
import useChapterVideo from '../lib/useChapterVideo';
import { youTubeEmbedUrl } from '../lib/videoPlayback';
import ArticleGallery from '../components/ArticleGallery';
import { getArticleGallery } from '../articleGalleries';
import ArticleLanguageNotice from '../components/ArticleLanguageNotice';
import { useLanguage } from '../i18n/LanguageContext';
import { SITE_LANG } from '../i18n/languages.js';
import { getDossier } from '../dossiersData.js';
import { useLocalizedDossier } from '../news/localized/useLocalizedArticle';

/**
 * Page d’un DOSSIER — un seul gabarit pour les neuf dossiers du site.
 *
 * Le texte ne vit plus ici : il est dans `src/dossiersData.js` (français), et
 * ses traductions dans `src/news/localized/<langue>/dossiers/<slug>.js`. Cette
 * page ne fait que mettre en forme des champs, ce qui la rend traduisible —
 * l’ancienne version, avec ses phrases écrites en dur dans le JSX, ne pouvait
 * pas l’être.
 *
 * Deux notations de la donnée :
 *   - `*texte*` → un titre d’œuvre (jeu, film, émission), rendu en <em> ;
 *   - dans un libellé de statistique, `|` sépare deux lignes.
 *
 * Les titres (`h1`, `h2`) sont des tableaux de deux lignes : la seconde est
 * mise en avant en cyan. La page est aussi le seul endroit où le bandeau de
 * langue apparaît, avec le même contrat que les actus : un dossier non traduit
 * reste lisible en français et le dit.
 */

function Arrow() { return <span aria-hidden="true">↗</span>; }

/** « voici *un jeu* et *un autre* » → texte avec <em> autour des titres. */
function rich(text, keyPrefix = 'r') {
  if (typeof text !== 'string') return null;
  const parts = text.split('*');
  if (parts.length === 1) return text;
  return parts.map((part, i) => (i % 2 === 1
    ? <em key={`${keyPrefix}-${i}`}>{part}</em>
    : <React.Fragment key={`${keyPrefix}-${i}`}>{part}</React.Fragment>));
}

/** Deux lignes de titre : la seconde (accent) passe en cyan. */
function Lines({ lines }) {
  const safe = Array.isArray(lines) ? lines.filter(Boolean) : [];
  if (!safe.length) return null;
  const [first, ...rest] = safe;
  if (!rest.length) return rich(first, 'l0');
  return (
    <>
      {rich(first, 'l0')}
      <br />
      <em>{rest.map((line, i) => (
        <React.Fragment key={i}>
          {i > 0 ? <br /> : null}
          {rich(line.replace(/^\*|\*$/g, ''), `l${i + 1}`)}
        </React.Fragment>
      ))}</em>
    </>
  );
}

/** Libellé de statistique : `|` = saut de ligne. */
function StatLabel({ lines }) {
  const safe = (Array.isArray(lines) ? lines : [lines]).filter(Boolean).flatMap((line) => String(line).split('|'));
  return safe.map((line, i) => (
    <React.Fragment key={i}>
      {i > 0 ? <br /> : null}
      {line.trim()}
    </React.Fragment>
  ));
}

function Block({ block }) {
  const heading = (
    <h2><Lines lines={block.h2} /></h2>
  );
  const paragraphs = (block.ps || []).map((p, i) => <p key={i}>{rich(p, `b${i}`)}</p>);

  if (block.type === 'dark') {
    return (
      <div className="dossier-dark-panel">
        {block.kicker ? <p className="dossier-kicker">{block.kicker}</p> : null}
        {heading}
        {paragraphs}
      </div>
    );
  }

  if (block.type === 'stat') {
    return (
      <div className="dossier-section-grid dossier-section-grid-reverse">
        <div>
          {block.kicker ? <p className="dossier-kicker">{block.kicker}</p> : null}
          {heading}
          {paragraphs}
        </div>
        {block.stat ? (
          <aside className="dossier-stat-card">
            <strong>{block.stat.value}</strong>
            <span><StatLabel lines={block.stat.label} /></span>
            <b>{block.stat.foot}</b>
          </aside>
        ) : null}
      </div>
    );
  }

  return (
    <div className="dossier-section-grid">
      {block.quote ? <aside className="dossier-pullquote">{block.quote}</aside> : null}
      <div>
        {block.kicker ? <p className="dossier-kicker">{block.kicker}</p> : null}
        {heading}
        {paragraphs}
      </div>
    </div>
  );
}

export default function DossierPage({ slug }) {
  const base = getDossier(slug);
  const { lang, t, setLang } = useLanguage();
  const dossier = useLocalizedDossier(base, lang);
  const videoRef = useRef(null);
  const { seekTo } = useChapterVideo(videoRef);

  if (!base || !dossier) return null;

  const gallery = dossier.galleryKey ? getArticleGallery(dossier.galleryKey, lang) : null;
  const sidebar = dossier.sidebar || {};
  const chapterLabel = (time, label) => (t?.dossiers?.chapterAria
    ? t.dossiers.chapterAria.replace('{time}', time).replace('{label}', label)
    : `Lire la vidéo du dossier à ${time} : ${label}`);

  return (
    <article className="dossier-article" lang={dossier.contentLang}>
      <header className="dossier-hero wrap">
        <div className="section-label">
          <span><b>{dossier.label?.dossier || 'DOSSIER'}</b> / {dossier.label?.section}</span>
          <span>{dossier.label?.meta}</span>
        </div>
        <div className="dossier-hero-copy">
          <p className="eyebrow"><span className="live-dot" /> {dossier.eyebrow}</p>
          <h1><Lines lines={dossier.h1} /></h1>
          <p className="dossier-dek">{rich(dossier.dek, 'dek')}</p>
          <div className="dossier-byline">
            {(dossier.byline || []).map((line, i) => <span key={i}>{line}</span>)}
          </div>
        </div>
      </header>

      <section className="dossier-reading wrap">
        <div className="dossier-video-block">
          <div className="dossier-video hud-frame" ref={videoRef}>
            <iframe src={youTubeEmbedUrl(dossier.videoId)} title={dossier.videoTitle} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
          </div>
          <ArticleLanguageNotice
            translated={dossier.translated}
            onReadOriginal={() => setLang(SITE_LANG)}
          />
          <p className="dossier-video-note">{rich(dossier.videoNote, 'note')}</p>
          {gallery ? <ArticleGallery {...gallery} /> : null}
        </div>

        <aside className="dossier-sidebar">
          <div className="dossier-sidebar-inner">
            <p className="dossier-kicker">{sidebar.kicker}</p>
            <h3>{sidebar.title}</h3>
            {(dossier.chapters || []).length ? (
              <ol className="chapter-list">
                {dossier.chapters.map(([time, seconds, label]) => (
                  <li key={time}>
                    <button type="button" onClick={() => seekTo(seconds)} aria-label={chapterLabel(time, label)}>
                      <time>{time}</time>
                      <span>{label}</span>
                      <span aria-hidden="true">▸</span>
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="chapter-list">
                <button type="button" onClick={() => seekTo(0)} aria-label={sidebar.watchAria || sidebar.button}>
                  <time>00:00</time>
                  <span>{dossier.videoTitle?.split(' — ')[0] || dossier.eyebrow}</span>
                  <span aria-hidden="true">▸</span>
                </button>
              </div>
            )}
            {sidebar.note ? <p className="dossier-video-note">{rich(sidebar.note, 'snote')}</p> : null}
            <a className="button button-yellow dossier-sidebar-button" href={`https://www.youtube.com/watch?v=${dossier.videoId}`} target="_blank" rel="noreferrer">{sidebar.button} <Arrow /></a>
          </div>
        </aside>

        <div className="dossier-main-column">
          <div className="dossier-intro">
            <p className="dossier-kicker">{dossier.intro?.kicker}</p>
            <p className="dossier-lead">{rich(dossier.intro?.lead, 'lead')}</p>
            {(dossier.intro?.ps || []).map((p, i) => <p key={i}>{rich(p, `intro${i}`)}</p>)}
          </div>

          {(dossier.blocks || []).map((block, i) => <Block key={i} block={block} />)}
        </div>
      </section>

      <section className="dossier-take wrap">
        <div>
          <p className="eyebrow"><span className="live-dot" /> {dossier.take?.eyebrow}</p>
          <h2><Lines lines={dossier.take?.h2} /></h2>
        </div>
        <p>{rich(dossier.take?.p, 'take')}</p>
      </section>

      <section className="dossier-next wrap">
        <div>
          <p className="dossier-kicker">{dossier.next?.kicker}</p>
          <h2><Lines lines={dossier.next?.h2} /></h2>
        </div>
        <Link className="button button-ghost" to={dossier.next?.to || '/dossiers'}>{dossier.next?.label} <Arrow /></Link>
      </section>
    </article>
  );
}
