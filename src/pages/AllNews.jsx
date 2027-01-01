import { dailyNewsListing as news20270101 } from '../news/daily/2027-01-01';
import { dailyNewsListing as news20261231 } from '../news/daily/2026-12-31';
import { dailyNewsListing as news20261230 } from '../news/daily/2026-12-30';
import { dailyNewsListing as news20261229 } from '../news/daily/2026-12-29';
import { dailyNewsListing as news20261228 } from '../news/daily/2026-12-28';
import { dailyNewsListing as news20261227 } from '../news/daily/2026-12-27';
import { dailyNewsListing as news20261226 } from '../news/daily/2026-12-26';
import { dailyNewsListing as news20261225 } from '../news/daily/2026-12-25';
import { dailyNewsListing as news20261224 } from '../news/daily/2026-12-24';
import { dailyNewsListing as esportsNews20261224 } from '../news/esports/2026-12-24-rattrapage';
import { dailyNewsListing as news20261223 } from '../news/daily/2026-12-23';
import { dailyNewsListing as news20261222 } from '../news/daily/2026-12-22';
import { dailyNewsListing as news20261221 } from '../news/daily/2026-12-21';
import { dailyNewsListing as news20261220 } from '../news/daily/2026-12-20';
import { dailyNewsListing as news20261217 } from '../news/daily/2026-12-17';
import { dailyNewsListing as news20261216 } from '../news/daily/2026-12-16';
import { dailyNewsListing as news20261215 } from '../news/daily/2026-12-15';
import { dailyNewsListing as news20261214 } from '../news/daily/2026-12-14';
import { dailyNewsListing as news20261213 } from '../news/daily/2026-12-13';
import { dailyNewsListing as news20261210 } from '../news/daily/2026-12-10';
import { dailyNewsListing as news20261209 } from '../news/daily/2026-12-09';
import { dailyNewsListing as news20261208 } from '../news/daily/2026-12-08';
import { dailyNewsListing as news20261207 } from '../news/daily/2026-12-07';
import { dailyNewsListing as news20261206 } from '../news/daily/2026-12-06';
import { dailyNewsListing as news20261205 } from '../news/daily/2026-12-05';
import { dailyNewsListing as news20261204 } from '../news/daily/2026-12-04';
import { dailyNewsListing as news20261203 } from '../news/daily/2026-12-03';
import { dailyNewsListing as news20261202 } from '../news/daily/2026-12-02';
import { dailyNewsListing as news20261201 } from '../news/daily/2026-12-01';
import { dailyNewsListing as news20261130 } from '../news/daily/2026-11-30';
import { dailyNewsListing as news20261129 } from '../news/daily/2026-11-29';
import { dailyNewsListing as news20261128 } from '../news/daily/2026-11-28';
import { dailyNewsListing as news20261127 } from '../news/daily/2026-11-27';
import { dailyNewsListing as news20261125 } from '../news/daily/2026-11-25';
import { dailyNewsListing as news20261123 } from '../news/daily/2026-11-23';
import { dailyNewsListing as news20261121 } from '../news/daily/2026-11-21';
import { dailyNewsListing as news20261120 } from '../news/daily/2026-11-20';
import { dailyNewsListing as news20261119 } from '../news/daily/2026-11-19';
import { dailyNewsListing as news20261118 } from '../news/daily/2026-11-18';
import { dailyNewsListing as news20261117 } from '../news/daily/2026-11-17';
import { dailyNewsListing as news20261116 } from '../news/daily/2026-11-16';
import { dailyNewsListing as news20261115 } from '../news/daily/2026-11-15';
import { dailyNewsListing as news20261114 } from '../news/daily/2026-11-14';
import { dailyNewsListing as news20261113 } from '../news/daily/2026-11-13';
import { dailyNewsListing as news20261112 } from '../news/daily/2026-11-12';
import { dailyNewsListing as news20261111 } from '../news/daily/2026-11-11';
import { dailyNewsListing as news20261110 } from '../news/daily/2026-11-10';
import { dailyNewsListing as news20261109 } from '../news/daily/2026-11-09';
import { dailyNewsListing as news20261108 } from '../news/daily/2026-11-08';
import { dailyNewsListing as news20261105 } from '../news/daily/2026-11-05';
import { dailyNewsListing as news20261104 } from '../news/daily/2026-11-04';
import { dailyNewsListing as news20261103 } from '../news/daily/2026-11-03';
import { dailyNewsListing as edition20261101 } from '../news/daily/2026-11-01';
import { dailyNewsListing as news20261102 } from '../news/daily/2026-11-02';
import React, { useMemo } from 'react';
import '../news-view-toggle.css';
import '../news-carousel.css';
import '../news-article.css';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useLocalizedListings } from '../news/localized/useLocalizedArticle.js';
import { searchIndex } from '../search/searchIndex';
import { dailyNewsListing as cultureTechNews20261029 } from '../news/daily/2026-10-29-cinema-tech';
import { dailyNewsListing as gamingNews20261029 } from '../news/daily/2026-10-29-gaming';
import { dailyNewsListing } from '../news/daily/2026-10-18';
import { dailyNewsListing as dailyNewsListing20261011 } from '../news/daily/2026-10-11';
import { dailyNewsListing as dailyNewsListing20261014 } from '../news/daily/2026-10-14';
import { dailyNewsListing as dailyNewsListing20261015 } from '../news/daily/2026-10-15';
import { dailyNewsListing as dailyNewsListing20261016 } from '../news/daily/2026-10-16';
import { dailyNewsListing as dailyNewsListing20261017 } from '../news/daily/2026-10-17';
import { Arrow } from '../components/Arrow';
import NewsCard from '../components/NewsCard';
import { archiveFallbackImages } from '../lib/archiveFallbackImages';
import { isEsportsRoute } from '../news/esports';

// Catalogues existants de la rédaction, sans doublons de routes.
export const allNewsArticles = [...new Map(
  searchIndex.filter((item) => item.type === 'news').map((item) => [item.route, item]),
).values()];

// Réutiliser les données éditoriales lorsqu’elles sont disponibles : mêmes
// titres, badges, dates/sources, miniatures et sentiments que les cartes Actus.
const newsListingByRoute = new Map(
  [...news20270101, ...news20261231, ...news20261230, ...news20261229, ...news20261228, ...news20261227, ...news20261226, ...news20261225, ...news20261224, ...esportsNews20261224, ...news20261223, ...news20261222, ...news20261221, ...news20261220, ...news20261217, ...news20261216, ...news20261215, ...news20261214, ...news20261213, ...news20261210, ...news20261209, ...news20261208, ...news20261207, ...news20261206, ...news20261205, ...news20261204, ...news20261203, ...news20261202, ...news20261201, ...news20261130, ...news20261129, ...news20261128, ...news20261127, ...news20261125, ...news20261123, ...news20261121, ...news20261120, ...news20261119, ...news20261118, ...news20261117, ...news20261116, ...news20261115, ...news20261114, ...news20261113, ...news20261112, ...news20261111, ...news20261110, ...news20261109, ...news20261108, ...news20261105, ...news20261104, ...news20261103, ...news20261102, ...edition20261101, ...dailyNewsListing20261011, ...dailyNewsListing20261014, ...dailyNewsListing20261015, ...dailyNewsListing20261016, ...dailyNewsListing20261017, ...dailyNewsListing, ...gamingNews20261029, ...cultureTechNews20261029].map((story) => [story.to, story]),
);

const COPY = {
  fr: { back: 'Retour aux actus', label: 'ACTUALITÉS · ARCHIVES', title: 'TOUS LES', accent: 'ARTICLES.', count: 'articles', read: 'Lire l’article', gaming: 'Gaming', cinema: 'Cinéma & séries', tech: 'Tech', esports: 'Esports' },
  en: { back: 'Back to news', label: 'NEWS · ARCHIVE', title: 'ALL THE', accent: 'ARTICLES.', count: 'articles', read: 'Read article', gaming: 'Gaming', cinema: 'Cinema & series', tech: 'Tech', esports: 'Esports' },
  ar: { back: 'العودة إلى الأخبار', label: 'الأخبار · الأرشيف', title: 'جميع', accent: 'المقالات.', count: 'مقالات', read: 'اقرأ المقال', gaming: 'الألعاب', cinema: 'السينما والمسلسلات', tech: 'التقنية', esports: 'الرياضات الإلكترونية' },
};

export default function AllNews() {
  const { lang } = useLanguage();
  const copy = COPY[lang] || COPY.fr;
  // Archive : mêmes cartes que le hub (données éditoriales quand elles
  // existent), puis titre et chapô dans la langue de lecture quand la
  // traduction est disponible. `useMemo` garde la liste stable entre deux
  // rendus — la grille ne se reconstruit pas à chaque frappe.
  const listing = useMemo(() => allNewsArticles.map((article) => ({
    to: article.route,
    image: article.image,
    fallbackImage: archiveFallbackImages[article.route],
    alt: article.title,
    title: article.title,
    excerpt: article.description,
    ...newsListingByRoute.get(article.route),
  })), []);
  const localizedArticles = useLocalizedListings(listing, lang);

  return (
    <div className="search-page news-archive wrap">
      <section className="search-hero">
        <div className="section-label">
          <span>{copy.label}</span>
          <span>{allNewsArticles.length} {copy.count}</span>
        </div>
        <h1>{copy.title}<br /><em>{copy.accent}</em></h1>
        <Link className="arrow-link" to="/news">{copy.back} <Arrow /></Link>
      </section>

      <div className="news-carousel is-grid" data-reveal>
        {localizedArticles.map((story, index) => {
          const route = allNewsArticles[index].route;
          const category = route.startsWith('/news/cinema/') ? copy.cinema : route.startsWith('/news/tech/') ? copy.tech : isEsportsRoute(route) ? copy.esports : copy.gaming;
          return <NewsCard key={route} story={{ ...story, badge: story.badge || category, kicker: story.kicker || category }} readLabel={copy.read} />;
        })}
      </div>
    </div>
  );
}
