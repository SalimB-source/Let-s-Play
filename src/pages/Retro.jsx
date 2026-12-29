import React from 'react';
import '../dz-dev.css';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { youTubeEmbedUrl } from '../lib/videoPlayback';
import { RETRO_ARTICLES, RETRO_ORDER } from '../retroData';

const base = import.meta.env.BASE_URL;

const LABELS = {
  fr: { eyebrow: 'JEUX · CONSOLES · ÉMULATION', h1A: 'RÉTRO', h1B: 'ARCHIVES.', dek: 'Les jeux anciens, les consoles qui les ont portés et les outils qui les font revivre aujourd’hui : émulateurs, recompilations, préservation.', index: 'ARTICLES', back: '← Retour à Rétro', next: 'Article suivant', sources: 'SOURCES OFFICIELLES', read: 'LIRE L’ARTICLE', sommaire: 'SOMMAIRE', count: 'ARTICLES' },
  en: { eyebrow: 'GAMES · CONSOLES · EMULATION', h1A: 'RETRO', h1B: 'ARCHIVES.', dek: 'Classic games, the consoles that carried them and the tools that bring them back today: emulators, recompilations, preservation.', index: 'ARTICLES', back: '← Back to Retro', next: 'Next article', sources: 'OFFICIAL SOURCES', read: 'READ THE ARTICLE', sommaire: 'CONTENTS', count: 'ARTICLES' },
  ar: { eyebrow: 'ألعاب · أجهزة · محاكاة', h1A: 'ريترو', h1B: 'أرشيف.', dek: 'ألعاب الماضي والأجهزة التي حملتها، والأدوات التي تعيدها إلى الحياة اليوم: المحاكيات وإعادة التجميع والحفاظ على التراث.', index: 'المقالات', back: '→ العودة إلى ريترو', next: 'المقال التالي', sources: 'المصادر الرسمية', read: 'اقرأ المقال', sommaire: 'المحتويات', count: 'مقالات' },
};

function useRetroLang() {
  const { lang } = useLanguage();
  const key = lang === 'en' || lang === 'ar' ? lang : 'fr';
  return { key, dir: key === 'ar' ? 'rtl' : 'ltr', L: LABELS[key] };
}

function titleWords(title) {
  const [a, ...rest] = title.split(' ');
  return { a, b: rest.join(' ') };
}

function RetroIndex() {
  const { key, dir, L } = useRetroLang();
  return (
    <main className="dzdev-page" lang={key} dir={dir}>
      <header className="dzdev-hero wrap">
        <div className="dzdev-hero-copy">
          <p className="eyebrow"><span className="live-dot" /> {L.eyebrow}</p>
          <h1>{L.h1A} <em>{L.h1B}</em></h1>
          <p className="dzdev-hero-dek">{L.dek}</p>
        </div>
        <div className="dzdev-hero-index" aria-label={`${RETRO_ORDER.length} ${L.count}`}>
          <span>{L.index}</span>
          <strong>{String(RETRO_ORDER.length).padStart(2, '0')}</strong>
        </div>
      </header>

      <section className="dzdev-directory wrap" id="articles">
        <ul className="dzdev-actor-list">
          {RETRO_ORDER.map((slug) => {
            const article = RETRO_ARTICLES[slug];
            const copy = article[key];
            return (
              <li key={slug}>
                <Link className="dzdev-actor" to={`/retro/${slug}`}>
                  {article.thumb && (
                    <span className="dzdev-actor-image">
                      <img src={`${base}${article.thumb.src}`} alt={article.thumb.alt[key]} loading="lazy" />
                    </span>
                  )}
                  <span className="dzdev-actor-top">
                    <b className="dzdev-actor-index">{article.num}</b>
                    <span className="dzdev-actor-type">{copy.category}</span>
                  </span>
                  <h4>{copy.title}</h4>
                  <p>{copy.dek}</p>
                  <span className="dzdev-actor-link">{L.read} <span aria-hidden="true">↗</span></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}

function RetroArticle({ slug }) {
  const { key, dir, L } = useRetroLang();
  const article = RETRO_ARTICLES[slug];
  const copy = article[key];
  const index = RETRO_ORDER.indexOf(slug);
  const nextSlug = RETRO_ORDER[index + 1];
  const next = nextSlug ? { slug: nextSlug, copy: RETRO_ARTICLES[nextSlug][key] } : null;
  const hero = titleWords(copy.title);

  return (
    <main className="dzdev-page dzdev-article" lang={key} dir={dir}>
      <header className="dzdev-article-hero wrap">
        <div className="section-label">
          <span>RÉTRO / ARTICLE {article.num}</span>
          <span>{article.readTime[key]}</span>
        </div>
        <div className="dzdev-article-hero-grid">
          <div className="dzdev-article-hero-copy">
            <p className="eyebrow"><span className="live-dot" /> {copy.category}</p>
            <h1>{hero.a}<br /><em>{hero.b}</em></h1>
            <p className="dzdev-article-dek">{copy.dek}</p>
          </div>
        </div>
      </header>

      {article.media?.length > 0 && (
        <div className="wrap">
          {article.media.map((item) => (
            <figure key={item.type === 'video' ? item.id : item.src} className={item.type === 'video' ? 'dzdev-article-video' : 'dzdev-article-banner'}>
              {item.type === 'video' ? (
                <div className="dzdev-video-frame">
                  <iframe
                    src={youTubeEmbedUrl(item.id)}
                    title={item.caption[key]}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              ) : (
                <img src={`${base}${item.src}`} alt={item.alt[key]} loading="lazy" />
              )}
              <figcaption>{item.caption[key]} <span className="dzdev-quote-source">{item.credit[key]}</span></figcaption>
            </figure>
          ))}
        </div>
      )}

      <article className="dzdev-story wrap">
        <nav className="dzdev-toc" aria-label={L.sommaire}>
          <span className="dzdev-toc-label">{L.sommaire}</span>
          <ol>
            {copy.sections.map((section, i) => (
              <li key={section.h.join(' ')}>
                <a href={`#retro-${i + 1}`}>
                  <b>{String(i + 1).padStart(2, '0')}</b>
                  {section.h.join(' ')}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {copy.sections.map((section, i) => {
          return (
            <section key={section.h.join(' ')} id={`retro-${i + 1}`} className="dzdev-story-section">
              <p className="dzdev-kicker">{String(i + 1).padStart(2, '0')}</p>
              <h2>{section.h[0]}<br /><em>{section.h.slice(1).join(' ')}</em></h2>
              {section.p.map((paragraph) => <p key={paragraph.slice(0, 48)}>{paragraph}</p>)}
            </section>
          );
        })}

        {article.sources?.length > 0 && (
          <section className="dzdev-story-section" aria-label={L.sources}>
            <p className="dzdev-kicker">{L.sources}</p>
            {article.sources.map((source) => (
              <a key={source.href} className="dzdev-source-link" href={source.href} target="_blank" rel="noreferrer">
                {source.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </section>
        )}

        <footer className="dzdev-article-footer">
          <Link className="button button-ghost" to="/retro">{L.back}</Link>
          {next ? (
            <Link className="dzdev-article-next" to={`/retro/${next.slug}`}>
              {L.next} : {next.copy.title} <span aria-hidden="true">↗</span>
            </Link>
          ) : (
            <span>{article.num} / {String(RETRO_ORDER.length).padStart(2, '0')}</span>
          )}
        </footer>
      </article>
    </main>
  );
}

export default function Retro() {
  const { slug } = useParams();
  if (!slug) return <RetroIndex />;
  if (!RETRO_ARTICLES[slug]) return <Navigate to="/retro" replace />;
  return <RetroArticle slug={slug} />;
}
