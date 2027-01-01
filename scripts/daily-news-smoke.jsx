import { dailyStories as dailyStories20270101 } from '../src/news/daily/2027-01-01';
import { dailyStories as dailyStories20261231 } from '../src/news/daily/2026-12-31';
import { dailyStories as dailyStories20261230 } from '../src/news/daily/2026-12-30';
import { dailyStories as dailyStories20261229 } from '../src/news/daily/2026-12-29';
import { dailyStories as dailyStories20261228 } from '../src/news/daily/2026-12-28';
import { dailyStories as dailyStories20261227 } from '../src/news/daily/2026-12-27';
import { dailyStories as dailyStories20261226 } from '../src/news/daily/2026-12-26';
import { dailyStories as dailyStories20261225 } from '../src/news/daily/2026-12-25';
import { dailyStories as dailyStories20261224 } from '../src/news/daily/2026-12-24';
import { dailyStories as dailyStories20261223 } from '../src/news/daily/2026-12-23';
import { dailyStories as dailyStories20261222 } from '../src/news/daily/2026-12-22';
import { dailyStories as dailyStories20261221 } from '../src/news/daily/2026-12-21';
import { dailyStories as dailyStories20261220 } from '../src/news/daily/2026-12-20';
import { dailyStories as dailyStories20261217 } from '../src/news/daily/2026-12-17';
import { dailyStories as dailyStories20261216 } from '../src/news/daily/2026-12-16';
import { dailyStories as dailyStories20261215 } from '../src/news/daily/2026-12-15';
import { dailyStories as dailyStories20261214 } from '../src/news/daily/2026-12-14';
import { dailyStories as dailyStories20261213 } from '../src/news/daily/2026-12-13';
import { dailyStories as dailyStories20261210 } from '../src/news/daily/2026-12-10';
import { dailyStories as dailyStories20261209 } from '../src/news/daily/2026-12-09';
import { dailyStories as dailyStories20261208 } from '../src/news/daily/2026-12-08';
import { dailyStories as dailyStories20261207 } from '../src/news/daily/2026-12-07';
import { dailyStories as dailyStories20261206 } from '../src/news/daily/2026-12-06';
import { dailyStories as dailyStories20261205 } from '../src/news/daily/2026-12-05';
import { dailyStories as dailyStories20261204 } from '../src/news/daily/2026-12-04';
import { dailyStories as dailyStories20261203 } from '../src/news/daily/2026-12-03';
import { dailyStories as dailyStories20261202 } from '../src/news/daily/2026-12-02';
import { dailyStories as dailyStories20261201 } from '../src/news/daily/2026-12-01';
import { dailyStories as dailyStories20261130 } from '../src/news/daily/2026-11-30';
import { dailyStories as dailyStories20261129 } from '../src/news/daily/2026-11-29';
import { dailyStories as dailyStories20261127 } from '../src/news/daily/2026-11-27';
import { dailyStories as dailyStories20261128 } from '../src/news/daily/2026-11-28';
import { dailyStories as dailyStories20261125 } from '../src/news/daily/2026-11-25';
import { dailyStories as dailyStories20261123 } from '../src/news/daily/2026-11-23';
import { dailyStories as dailyStories20261121 } from '../src/news/daily/2026-11-21';
import { dailyStories as dailyStories20261120 } from '../src/news/daily/2026-11-20';
import { dailyStories as dailyStories20261119 } from '../src/news/daily/2026-11-19';
import { dailyStories as dailyStories20261118 } from '../src/news/daily/2026-11-18';
import { dailyStories as dailyStories20261117 } from '../src/news/daily/2026-11-17';
import { dailyStories as dailyStories20261116 } from '../src/news/daily/2026-11-16';
import { dailyStories as dailyStories20261115 } from '../src/news/daily/2026-11-15';
import { dailyStories as dailyStories20261114 } from '../src/news/daily/2026-11-14';
import { dailyStories as dailyStories20261113 } from '../src/news/daily/2026-11-13';
import { dailyStories as dailyStories20261112 } from '../src/news/daily/2026-11-12';
import { dailyStories as dailyStories20261111 } from '../src/news/daily/2026-11-11';
import { dailyStories as dailyStories20261110 } from '../src/news/daily/2026-11-10';
import { dailyStories as dailyStories20261109 } from '../src/news/daily/2026-11-09';
import { dailyStories as dailyStories20261108 } from '../src/news/daily/2026-11-08';
// Rendu réel des éditions quotidiennes, via les routes publiques du site.
// L'édition actuelle (05.11.2026) est importée par les pages du site ; les
// éditions précédentes le sont sous alias : le script de contrôle
// (scripts/daily-news-check.mjs) rejoue chaque édition, de l'ouverture du hub
// Actus jusqu'à la carte de tête de l'accueil, en passant par les archives.
import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import { AuthProvider } from '../src/auth/AuthContext';
import Home from '../src/pages/Home';
import News from '../src/pages/News';
import AllNews from '../src/pages/AllNews';
import GamingNews from '../src/pages/GamingNews';
import CinemaNews from '../src/pages/CinemaNews';
import TechNews from '../src/pages/TechNews';
import EsportsNews from '../src/pages/EsportsNews';
import CurrentNews from '../src/pages/CurrentNews';
import ArticleTrailer from '../src/components/ArticleTrailer';
import { dailyStories as cultureTechStories20261029 } from '../src/news/daily/2026-10-29-cinema-tech';
import { dailyStories as gamingStories20261029 } from '../src/news/daily/2026-10-29-gaming';
import { dailyStories } from '../src/news/daily/2026-10-18';
import { dailyStories as dailyStories20261011 } from '../src/news/daily/2026-10-11';
import { dailyStories as dailyStories20261014 } from '../src/news/daily/2026-10-14';
import { dailyStories as dailyStories20261015 } from '../src/news/daily/2026-10-15';
import { dailyStories as dailyStories20261016 } from '../src/news/daily/2026-10-16';
import { dailyStories as dailyStories20261017 } from '../src/news/daily/2026-10-17';
import { dailyStories as dailyStories20261101 } from '../src/news/daily/2026-11-01';
import { dailyStories as dailyStories20261102 } from '../src/news/daily/2026-11-02';
import { dailyStories as dailyStories20261103 } from '../src/news/daily/2026-11-03';
import { dailyStories as dailyStories20261104 } from '../src/news/daily/2026-11-04';
import { dailyStories as dailyStories20261105 } from '../src/news/daily/2026-11-05';
import { searchContent, searchIndex } from '../src/search/searchIndex';
import { localizeListing } from '../src/news/localized/index.js';

export { LanguageProvider } from '../src/i18n/LanguageContext';
export { React, ArticleTrailer, searchContent, searchIndex, localizeListing };

// Toutes les clés d'article des éditions quotidiennes, du plus récent au plus
// ancien — l'ordre de l'archive et des hubs en dépend.
export const editionKeys = {
  '2027-01-01': Object.keys(dailyStories20270101),
  '2026-12-31': Object.keys(dailyStories20261231),
  '2026-12-30': Object.keys(dailyStories20261230),
  '2026-12-29': Object.keys(dailyStories20261229),
  '2026-12-28': Object.keys(dailyStories20261228),
  '2026-12-27': Object.keys(dailyStories20261227),
  '2026-12-26': Object.keys(dailyStories20261226),
  '2026-12-25': Object.keys(dailyStories20261225),
  '2026-12-24': Object.keys(dailyStories20261224),
  '2026-12-23': Object.keys(dailyStories20261223),
  '2026-12-22': Object.keys(dailyStories20261222),
  '2026-12-21': Object.keys(dailyStories20261221),
  '2026-12-20': Object.keys(dailyStories20261220),
  '2026-12-17': Object.keys(dailyStories20261217),
  '2026-12-16': Object.keys(dailyStories20261216),
  '2026-12-15': Object.keys(dailyStories20261215),
  '2026-12-14': Object.keys(dailyStories20261214),
  '2026-12-13': Object.keys(dailyStories20261213),
  '2026-12-10': Object.keys(dailyStories20261210),
  '2026-12-09': Object.keys(dailyStories20261209),
  '2026-12-08': Object.keys(dailyStories20261208),
  '2026-12-07': Object.keys(dailyStories20261207),
  '2026-12-06': Object.keys(dailyStories20261206),
  '2026-12-05': Object.keys(dailyStories20261205),
  '2026-12-04': Object.keys(dailyStories20261204),
  '2026-12-03': Object.keys(dailyStories20261203),
  '2026-12-02': Object.keys(dailyStories20261202),
  '2026-12-01': Object.keys(dailyStories20261201),
  '2026-11-30': Object.keys(dailyStories20261130),
  '2026-11-29': Object.keys(dailyStories20261129),
  '2026-11-27': Object.keys(dailyStories20261127),
  '2026-11-28': Object.keys(dailyStories20261128),
  '2026-11-25': Object.keys(dailyStories20261125),
  '2026-11-23': Object.keys(dailyStories20261123),
  '2026-11-21': Object.keys(dailyStories20261121),
  '2026-11-20': Object.keys(dailyStories20261120),
  '2026-11-19': Object.keys(dailyStories20261119),
  '2026-11-18': Object.keys(dailyStories20261118),
  '2026-11-17': Object.keys(dailyStories20261117),
  '2026-11-16': Object.keys(dailyStories20261116),
  '2026-11-15': Object.keys(dailyStories20261115),
  '2026-11-14': Object.keys(dailyStories20261114),
  '2026-11-13': Object.keys(dailyStories20261113),

  '2026-11-12': Object.keys(dailyStories20261112),
  '2026-11-11': Object.keys(dailyStories20261111),
  '2026-11-10': Object.keys(dailyStories20261110),
  '2026-11-09': Object.keys(dailyStories20261109),

  '2026-11-08': Object.keys(dailyStories20261108),
  '2026-11-05': Object.keys(dailyStories20261105),
  '2026-11-04': Object.keys(dailyStories20261104),
  '2026-11-03': Object.keys(dailyStories20261103),
  '2026-11-02': Object.keys(dailyStories20261102),
  '2026-11-01': Object.keys(dailyStories20261101),
  '2026-10-29': [...Object.keys(gamingStories20261029), ...Object.keys(cultureTechStories20261029)],
  '2026-10-18': Object.keys(dailyStories),
  '2026-10-17': Object.keys(dailyStories20261017),
  '2026-10-16': Object.keys(dailyStories20261016),
  '2026-10-15': Object.keys(dailyStories20261015),
  '2026-10-14': Object.keys(dailyStories20261014),
  '2026-10-11': Object.keys(dailyStories20261011),
};

export function NewsArchiveFlow() {
  return (
    <LanguageProvider lang="fr">
      <MemoryRouter initialEntries={['/news']}>
        <Routes>
          <Route path="/news" element={<News />} />
          <Route path="/news/articles" element={<AllNews />} />
        </Routes>
      </MemoryRouter>
    </LanguageProvider>
  );
}

const pages = [
  ['/', Home],
  ['/news', News],
  ['/news/articles', AllNews],
  ['/news/gaming', GamingNews],
  ['/news/cinema', CinemaNews],
  ['/news/tech', TechNews],
  ['/news/esports', EsportsNews],
  ...Object.values(editionKeys).flat().map((key) => {
    const prefix = key.startsWith('cinema/') ? 'cinema/' : key.startsWith('tech/') ? 'tech/' : key.startsWith('esports/') ? 'esports/' : '';
    return [`/news/${key}`, CurrentNews, `/news/${prefix}:slug`, { slug: key, ...(prefix ? { slugPrefix: prefix } : {}) }];
  }),
];

export function renderPages(lang = 'fr') {
  return pages.map(([route, Page, pattern = route, props = {}]) => ({
    route,
    html: renderToString(
      <LanguageProvider lang={lang}>
        <AuthProvider>
          <MemoryRouter initialEntries={[route]}>
            <Routes><Route path={pattern} element={<Page {...props} />} /></Routes>
          </MemoryRouter>
        </AuthProvider>
      </LanguageProvider>,
    ),
  }));
}

// Exercise the same lazy body/listing/media loaders used by the article UI.
export { loadArticleListings, loadArticleBody } from '../src/news/localized/load';
export { getTrailerTranslation } from '../src/articleTrailers';
