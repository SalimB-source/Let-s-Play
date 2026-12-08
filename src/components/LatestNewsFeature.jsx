import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeListing } from '../news/localized/index.js';
import { useArticleListingsReady } from '../news/localized/useLocalizedArticle.js';
import { Arrow } from './Arrow';
import '../latest-news-feature.css';

const COPY = {
  fr: { label: 'DERNIÈRE ACTU', read: 'LIRE L’ARTICLE', fallback: 'VERSION FRANÇAISE' },
  en: { label: 'LATEST NEWS', read: 'READ THE ARTICLE', fallback: 'FRENCH VERSION' },
  ar: { label: 'أحدث خبر', read: 'اقرأ المقال', fallback: 'النسخة الفرنسية' },
};

const imageUrl = (image) => (/^(?:https?:\/\/|\/)/i.test(image) ? image : `${import.meta.env.BASE_URL}${image}`);

export default function LatestNewsFeature({ latest }) {
  const { lang } = useLanguage();
  const ready = useArticleListingsReady(lang);
  const story = latest?.story;
  const localized = useMemo(() => (story ? localizeListing(story, lang) : null), [story, lang, ready]);
  const copy = COPY[lang] || COPY.fr;

  if (!latest || !localized) return null;

  const frenchFallback = lang !== 'fr' && !localized.translated;
  return (
    <article className="latest-news-feature">
      <Link className="latest-news-feature-link" to={localized.to} aria-label={`${copy.read} : ${localized.title}`}>
        <div className="latest-news-feature-media">
          <div className="latest-news-feature-image">
            {localized.image && (
              <img
                src={imageUrl(localized.image)}
                alt={localized.alt || localized.title}
                loading="eager"
                decoding="async"
                onError={(event) => {
                  if (localized.fallbackImage && event.currentTarget.dataset.fallback !== 'true') {
                    event.currentTarget.dataset.fallback = 'true';
                    event.currentTarget.src = imageUrl(localized.fallbackImage);
                  }
                }}
              />
            )}
          </div>
        </div>
        <div className="latest-news-feature-copy">
          <span className="latest-news-feature-kicker">{copy.label}</span>
          <h2 lang={frenchFallback ? 'fr' : undefined}>{localized.title}</h2>
          <p lang={frenchFallback ? 'fr' : undefined}>{localized.excerpt}</p>
          <div className="latest-news-feature-meta">
            <time dateTime={latest.isoDate} dir="ltr">{latest.date}</time>
            {localized.badge && <span>{localized.badge}</span>}
          </div>
          {ready && frenchFallback && <span className="latest-news-feature-fallback">{copy.fallback}</span>}
          <span className="latest-news-feature-action">{copy.read} <Arrow /></span>
        </div>
      </Link>
    </article>
  );
}
