import React from 'react';
import { Link } from 'react-router-dom';
import { trailerFlagLabel, trailerFlagTitle } from '../articleTrailers';
import { getArticleSentiment, sentimentMeta } from '../lib/articleSentiment';
import { useLanguage } from '../i18n/LanguageContext';
import { Arrow } from './Arrow';
import CoverImage from './CoverImage';
// La carte embarque ses styles : elle sert aussi à l'accueil et en fin d'article.
import '../news-view-toggle.css';
import '../news-carousel.css';
import '../news-article.css';

/** Carte commune aux actualités du jour et à l’archive de tous les articles. */
export default function NewsCard({ story, readLabel = story.read || 'Lire l’article' }) {
  const { t } = useLanguage();
  const meta = sentimentMeta(getArticleSentiment(story));
  // Libellé du sentiment dans la langue de lecture (icône identique).
  const sentiment = { ...meta, label: t?.article?.sentiment?.[meta.id] || meta.label };
  const media = t?.media;
  const trailerFlag = trailerFlagLabel(story.to, media);

  return (
    <div className="news-grid-cell">
      <Link className="news-carousel-card" to={story.to}>
        <div className="news-carousel-image">
          {story.image ? (
            <CoverImage image={story.image} fallbackImage={story.fallbackImage} alt={story.alt || story.title} loading="lazy" />
          ) : null}
          <span className="news-feature-badge">{story.badge}</span>
          {trailerFlag ? (
            <span className="news-trailer-flag" title={trailerFlagTitle(story.to, media)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              {trailerFlag}
            </span>
          ) : null}
          <span className="news-feature-arrow" aria-hidden="true">↗</span>
          <span className={`news-sentiment ${sentiment.color}`} title={sentiment.label} aria-label={sentiment.label}>
            {sentiment.emoji}
          </span>
        </div>
        <div className="news-carousel-copy">
          <span className="news-kicker">{story.kicker}</span>
          <h2>{story.title}</h2>
          <p>{story.excerpt}</p>
          <span className="read-link">{readLabel} <Arrow /></span>
        </div>
      </Link>
    </div>
  );
}
