import React, { useMemo } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useLocalizedListings } from '../news/localized/useLocalizedArticle.js';
import { relatedListings } from '../lib/relatedStories';
import NewsCard from './NewsCard';

/** Trois articles récents, d'abord de la même rubrique, en fin de lecture. */
export default function RelatedStories({ stories, currentKey, title }) {
  const { lang, t } = useLanguage();
  const related = useMemo(() => relatedListings(stories, currentKey), [stories, currentKey]);
  const cards = useLocalizedListings(related, lang);
  if (!cards.length) return null;

  return (
    <section className="related-stories wrap" aria-label={title}>
      <h2>{title}</h2>
      <div className="news-carousel is-grid">
        {cards.map((story) => <NewsCard key={story.to} story={story} readLabel={t?.article?.readStory} />)}
      </div>
    </section>
  );
}
