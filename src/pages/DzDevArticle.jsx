import React from 'react';
import '../dz-dev.css';
import { Link, Navigate, useParams } from 'react-router-dom';
import { youTubeEmbedUrl } from '../lib/videoPlayback';
import { DZ_DEV_ARTICLES, DZ_DEV_ARTICLE_META, dzDevNextArticle } from '../dzDevArticlesData';

const base = import.meta.env.BASE_URL;

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

/**
 * Portrait « Dz Game Dev » générique — rend un article à partir de
 * `dzDevArticlesData.js`. Un slug inconnu renvoie à l’annuaire plutôt que
 * d’afficher une page vide. Le portrait HicoSoft reste sur mesure et n’entre
 * jamais ici (sa route statique est classée avant `/dz-dev/:slug`).
 */
export default function DzDevArticle() {
  const { slug } = useParams();
  const article = DZ_DEV_ARTICLES[slug];
  const meta = DZ_DEV_ARTICLE_META[slug];
  const next = dzDevNextArticle(slug);

  if (!article || !meta) return <Navigate to="/dz-dev" replace />;

  return (
    <main className="dzdev-page dzdev-article">
      <header className="dzdev-article-hero wrap">
        <div className="section-label">
          <span>DZ GAME DEV / PORTRAIT {meta.num}</span>
          <span>INDUSTRIE ALGÉRIENNE</span>
        </div>
        <div className="dzdev-article-hero-grid">
          <div className="dzdev-article-hero-copy">
            <p className="eyebrow"><span className="live-dot" /> {article.eyebrow}</p>
            <h1>{article.titleA}<br /><em>{article.titleB}</em></h1>
            <p className="dzdev-article-dek">{article.dek}</p>
            <div className="dzdev-byline">
              <span>PORTRAIT DZ GAME DEV Nº {meta.num}</span>
              <span>{meta.label.toUpperCase()}</span>
            </div>
          </div>
          <dl className="dzdev-article-facts">
            {article.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {article.video && (
        <figure className="dzdev-article-video wrap">
          <div className="dzdev-video-frame">
            <iframe
              src={youTubeEmbedUrl(article.video.id)}
              title={article.video.caption}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <figcaption>{article.video.caption}</figcaption>
        </figure>
      )}

      {article.banner && (
        <figure className="dzdev-article-banner wrap">
          <img src={`${base}${article.banner.src}`} alt={article.banner.alt} loading="lazy" />
          {article.banner.caption && <figcaption>{article.banner.caption}</figcaption>}
        </figure>
      )}

      <nav className="dzdev-toc wrap" aria-label="Sommaire de l’article">
        <span className="dzdev-toc-label">SOMMAIRE</span>
        <ol>
          {article.sections.map((section, index) => (
            <li key={section.kicker}>
              <a href={`#portrait-${index + 1}`}>
                <b>{String(index + 1).padStart(2, '0')}</b>
                {section.kicker}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <article className="dzdev-story wrap">
        <p className="dzdev-story-lead">{article.lead}</p>

        {article.sections.map((section, index) => (
          <section
            key={section.kicker}
            id={`portrait-${index + 1}`}
            className={section.panel ? 'dzdev-project-panel' : 'dzdev-story-section'}
          >
            <p className="dzdev-kicker">{String(index + 1).padStart(2, '0')} — {section.kicker}</p>
            <h2>{section.titleA}<br /><em>{section.titleB}</em></h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph.slice(0, 48)}>{paragraph}</p>)}
            {section.quote && (
              <blockquote className="dzdev-quote" lang={section.quote.lang}>
                <p>« {section.quote.text} »</p>
                <span className="dzdev-quote-source">{section.quote.source}</span>
              </blockquote>
            )}
            {section.links?.map((link) => (
              <a key={link.href} className="dzdev-source-link" href={link.href} target="_blank" rel="noreferrer">
                {link.label} <Arrow />
              </a>
            ))}
          </section>
        ))}

        <footer className="dzdev-article-footer">
          <Link className="button button-ghost" to="/dz-dev">← Retour à Dz Game Dev</Link>
          {next ? (
            <Link className="dzdev-article-next" to={next.path}>
              Portrait suivant : {next.label} <Arrow />
            </Link>
          ) : (
            <span>FIN DU PORTRAIT {meta.num}</span>
          )}
        </footer>
      </article>
    </main>
  );
}
