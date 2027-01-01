import { dailyNewsListing as news20270101, editionDate } from '../news/daily/2027-01-01';
import { dailyNewsListing as news20261231 } from '../news/daily/2026-12-31';
import { dailyNewsListing as news20261230 } from '../news/daily/2026-12-30';
import { dailyNewsListing as news20261229 } from '../news/daily/2026-12-29';
import { dailyNewsListing as news20261228 } from '../news/daily/2026-12-28';
import { dailyNewsListing as news20261227 } from '../news/daily/2026-12-27';
import { dailyNewsListing as news20261226 } from '../news/daily/2026-12-26';
import { dailyNewsListing as news20261225 } from '../news/daily/2026-12-25';
import { dailyNewsListing as news20261224 } from '../news/daily/2026-12-24';
import { dailyNewsListing as news20261213 } from '../news/daily/2026-12-13';
import { dailyNewsListing as esportsNews20261224 } from '../news/esports/2026-12-24-rattrapage';
import React, { useEffect, useState, useMemo } from 'react';
import '../news-view-toggle.css';
import '../news-carousel.css';
import '../news-article.css';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useLocalizedListings } from '../news/localized/useLocalizedArticle.js';
import { Arrow } from '../components/ReleasesCalendar';
import { getArticleViews, normalizeArticleId, formatViews } from '../lib/articleViews';
import { getArticleSentiment, sentimentMeta } from '../lib/articleSentiment';
import { trailerFlagLabel, trailerFlagTitle } from '../articleTrailers';
import NewsFeaturedStory from '../components/NewsFeaturedStory';
import CoverImage from '../components/CoverImage';
import { isEsportsRoute } from '../news/esports';

// Page des actus ESPORTS — quatrième zone du hub `/news`, au même gabarit que
// les pages gaming, cinéma et tech : une mise en avant, puis la grille des
// actus. Les nouvelles cartes renvoient vers `/news/esports/<slug>` (route
// générique servie par CurrentNews avec le préfixe `esports/`) ; les actus
// esport plus anciennes gardent leur route d'origine (src/news/esports.js).
export default function EsportsNews() {
  const { t, lang } = useLanguage();
  const [showAll, setShowAll] = useState(false);
  const [viewsMap, setViewsMap] = useState({});

  const copy = {
    en: {
      section: 'ESPORTS NEWS',
      updated: `Updated ${editionDate}`,
      today: 'FEATURED STORY',
      read: 'READ THE STORY',
      seeAll: 'See all news',
      showLess: 'Show fewer news',
      ctaEyebrow: 'TOURNAMENTS, TEAMS, FINALS',
      ctaH2a: 'WANT MORE',
      ctaH2b: 'ESPORTS?',
      ctaBtn: 'Back to hub',
      back: 'Back to hub',
    },
    fr: {
      section: 'ACTUS ESPORTS',
      updated: `Mis à jour le ${editionDate}`,
      today: 'À LA UNE',
      read: 'LIRE L’ARTICLE',
      seeAll: 'Voir toutes les actus',
      showLess: 'Réduire les actus',
      ctaEyebrow: 'TOURNOIS, ÉQUIPES, FINALES',
      ctaH2a: 'ENVIE DE',
      ctaH2b: 'ESPORTS ?',
      ctaBtn: 'Retour au hub',
      back: 'Retour au hub',
    },
    ar: {
      section: 'أخبار الرياضات الإلكترونية',
      updated: `آخر تحديث ${editionDate}`,
      today: 'الخبر الرئيسي',
      read: 'اقرأ المقال',
      seeAll: 'عرض كل الأخبار',
      showLess: 'عرض أقل',
      ctaEyebrow: 'بطولات، فرق، نهائيات',
      ctaH2a: 'المزيد',
      ctaH2b: 'من الرياضات الإلكترونية',
      ctaBtn: 'العودة',
      back: 'العودة إلى الأخبار',
    },
  }[lang] || {
    section: 'ACTUS ESPORTS',
    updated: `Mis à jour le ${editionDate}`,
    today: 'À LA UNE',
    read: 'LIRE L’ARTICLE',
    seeAll: 'Voir toutes les actus',
    showLess: 'Réduire les actus',
    ctaEyebrow: 'TOURNOIS, ÉQUIPES, FINALES',
    ctaH2a: 'ENVIE DE',
    ctaH2b: 'ESPORTS ?',
    ctaBtn: 'Retour au hub',
    back: 'Retour au hub',
  };

  // Les éditions les plus récentes ouvrent la page. Chaque nouvelle édition
  // ajoute sa ligne en tête ; seules les actus esport sont gardées.
  // Source brute, en français : traduite plus bas par `useLocalizedListings`.
  const rawArticles = useMemo(() => [
    ...news20270101,
    ...news20261231,
    ...news20261230,
    ...news20261229,
    ...news20261228,
    ...news20261227,
    ...news20261226,
    ...news20261225,
    ...news20261224,
    // Actus esport du 13 au 18.12.2026, ajoutées au lancement de la rubrique.
    ...esportsNews20261224,
    ...news20261213,
  ].filter((story) => isEsportsRoute(story.to)).map((story) => ({ ...story, read: copy.read })), [copy.read]);
  // Cartes dans la langue de lecture : titre et chapô traduits quand ils
  // existent (src/news/localized/), français sinon.
  const articles = useLocalizedListings(rawArticles, lang);

  useEffect(() => {
    const ids = articles.map((a) => normalizeArticleId(a.to));
    let cancelled = false;
    getArticleViews(ids).then((map) => { if (!cancelled) setViewsMap(map); });
    return () => { cancelled = true; };
  }, [articles]);

  const visibleArticles = showAll ? articles : articles.slice(0, 12);
  const [topStory, ...gridArticles] = visibleArticles;

  const renderBadges = (article) => {
    const sentimentId = getArticleSentiment(article);
    const meta = sentimentMeta(sentimentId);
    const views = viewsMap[normalizeArticleId(article.to)] ?? null;
    const trailerFlag = trailerFlagLabel(article.to, t?.media);
    return (
      <>
        <span className="news-feature-badge">{article.badge}</span>
        {trailerFlag ? (
          <span className="news-trailer-flag" title={trailerFlagTitle(article.to, t?.media)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            {trailerFlag}
          </span>
        ) : null}
        <span className="news-feature-arrow">↗</span>
        <span className={`news-sentiment ${meta.color}`} title={meta.label} aria-label={meta.label}>{meta.emoji}</span>
        {views != null && (
          <span className="news-views" aria-label={`${views} vues`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" /><circle cx="12" cy="12" r="3.2" /></svg>
            {formatViews(views)}
          </span>
        )}
      </>
    );
  };

  const renderStoryImage = (story, loading = 'lazy') => (
    <CoverImage image={story.image} fallbackImage={story.fallbackImage} alt={story.alt} loading={loading} />
  );

  return (
    <>
      {/* Lien retour vers le hub */}
      <div className="news-hub-back wrap">
        <Link className="arrow-link" to="/news">{copy.back} <Arrow /></Link>
      </div>

      <section className="news-carousel-section wrap" data-reveal>
        <div className="section-label"><span>{copy.section}</span><span>{copy.updated}</span></div>
        <NewsFeaturedStory
          story={topStory}
          todayLabel={copy.today}
          renderStoryImage={renderStoryImage}
          renderBadges={renderBadges}
        />
        <div className="news-carousel is-grid">
          {gridArticles.map((article) => (
            <div className="news-grid-cell" key={article.to}>
              <Link className="news-carousel-card" to={article.to}>
                <div className="news-carousel-image">
                  {renderStoryImage(article)}
                  {renderBadges(article)}
                </div>
                <div className="news-carousel-copy">
                  <span className="news-kicker">{article.kicker}</span>
                  <h2>{article.title}</h2>
                  <p>{article.excerpt}</p>
                  <span className="read-link">{article.read} <Arrow /></span>
                </div>
              </Link>
            </div>
          ))}
        </div>
        {articles.length > 12 && (
          <div className="news-all-actions">
            <button type="button" className="button button-yellow" onClick={() => setShowAll((c) => !c)}>
              {showAll ? copy.showLess : copy.seeAll} <Arrow />
            </button>
          </div>
        )}
      </section>

      <section className="cta wrap">
        <div>
          <p className="eyebrow"><span className="live-dot" /> {copy.ctaEyebrow}</p>
          <h2>{copy.ctaH2a} <em>{copy.ctaH2b}</em></h2>
        </div>
        <Link className="button button-yellow" to="/news">{copy.ctaBtn} <Arrow /></Link>
      </section>
    </>
  );
}
