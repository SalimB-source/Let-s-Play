import React from 'react';
import '../dz-dev.css';
import { Link, Navigate, useParams } from 'react-router-dom';
import ArticleView from '../components/ArticleView';
import { useLanguage } from '../i18n/LanguageContext';
import { RETRO_ARTICLES, RETRO_ORDER } from '../retroData';

const base = import.meta.env.BASE_URL;
// Image locale (chemin relatif au site) ou distante (https) : seul le premier reçoit le préfixe.
const imageUrl = (src) => (/^https?:\/\//i.test(src) ? src : `${base}${src}`);

const LABELS = {
  fr: { eyebrow: 'JEUX · CONSOLES · ÉMULATION', h1A: 'RÉTRO', h1B: 'ARCHIVES.', dek: 'Les jeux anciens, les consoles qui les ont portés et les outils qui les font revivre aujourd’hui.', index: 'ARTICLES', read: 'LIRE L’ARTICLE' },
  en: { eyebrow: 'GAMES · CONSOLES · EMULATION', h1A: 'RETRO', h1B: 'ARCHIVES.', dek: 'Classic games, the consoles that carried them and the tools that bring them back today.', index: 'ARTICLES', read: 'READ THE ARTICLE' },
  ar: { eyebrow: 'ألعاب · أجهزة · محاكاة', h1A: 'ريترو', h1B: 'أرشيف.', dek: 'ألعاب الماضي والأجهزة التي حملتها، والأدوات التي تعيدها إلى الحياة اليوم.', index: 'المقالات', read: 'اقرأ المقال' },
};

// Les articles sont écrits en français : ArticleView charge la traduction de la
// langue active (src/news/localized/<langue>/retro/) et l'affiche avec son
// bandeau habituel. Les cartes de l'index prennent le texte de la langue active.
function storyFor(slug) {
  const article = RETRO_ARTICLES[slug];
  const fr = article.fr;
  return {
    ...fr,
    date: article.date,
    image: article.image,
    imageAlt: fr.imageAlt,
    video: article.video || undefined,
    videoOfficial: article.videoOfficial,
    videoTitle: article.video ? fr.videoTitle : undefined,
    source: fr.source,
    sourceDetail: fr.sourceDetail,
    to: `/news/retro/${slug}`,
  };
}

function RetroIndex() {
  const { lang } = useLanguage();
  const key = lang === 'en' || lang === 'ar' ? lang : 'fr';
  const L = LABELS[key];
  const dir = key === 'ar' ? 'rtl' : 'ltr';
  return (
    <main className="dzdev-page" lang={key} dir={dir}>
      <header className="dzdev-hero wrap">
        <div className="dzdev-hero-copy">
          <p className="eyebrow"><span className="live-dot" /> {L.eyebrow}</p>
          <h1>{L.h1A} <em>{L.h1B}</em></h1>
          <p className="dzdev-hero-dek">{L.dek}</p>
        </div>
        <div className="dzdev-hero-index" aria-label={`${RETRO_ORDER.length} ${L.index}`}>
          <span>{L.index}</span>
          <strong>{String(RETRO_ORDER.length).padStart(2, '0')}</strong>
        </div>
      </header>

      <section className="dzdev-directory wrap" id="articles">
        <ul className="dzdev-actor-list">
          {RETRO_ORDER.map((slug) => {
            const article = RETRO_ARTICLES[slug];
            const copy = article[key] || article.fr;
            return (
              <li key={slug}>
                <Link className="dzdev-actor" to={`/retro/${slug}`}>
                  {article.image && (
                    <span className="dzdev-actor-image">
                      <img src={imageUrl(article.image)} alt={copy.imageAlt} loading="lazy" />
                    </span>
                  )}
                  <span className="dzdev-actor-top">
                    <b className="dzdev-actor-index">{article.num}</b>
                    <span className="dzdev-actor-type">{copy.category}</span>
                  </span>
                  <h4>{copy.title} {copy.accent}</h4>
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

export default function Retro() {
  const { slug } = useParams();
  if (!slug) return <RetroIndex />;
  if (!RETRO_ARTICLES[slug]) return <Navigate to="/retro" replace />;
  const story = storyFor(slug);
  const data = {
    story,
    footerSource: { href: RETRO_ARTICLES[slug].sourceUrl },
    galleries: {},
    trailer: null,
  };
  return <ArticleView articleKey={`retro/${slug}`} data={data} />;
}
