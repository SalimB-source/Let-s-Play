// Rendu des pages réellement utilisées par le test écrit de Chaft.
import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import { AuthProvider } from '../src/auth/AuthContext';
import Reviews from '../src/pages/Reviews';
import Actus from '../src/pages/Actus';
import TestArticle from '../src/pages/TestArticle';
import Onimusha from '../src/pages/Onimusha';
import ReviewArticleContent, { reviewImagePositions } from '../src/components/ReviewArticleContent';
import SEO from '../src/components/SEO';
import { gameTests, getTest } from '../src/reviewsData';
import { getArticleGallery } from '../src/articleGalleries';
import { searchContent } from '../src/search/searchIndex';

export { gameTests, getTest, getArticleGallery, searchContent, reviewImagePositions };

export function renderReviewContent(sections, gallery) {
  return renderToString(<LanguageProvider lang="fr"><main><ReviewArticleContent sections={sections} gallery={gallery} /></main></LanguageProvider>);
}
export { loadArticleListings, loadArticleBody, hasArticleBody } from '../src/news/localized/load';
export { getListingTranslation, getBodyTranslation, searchTextFor, normalizeArticleKey } from '../src/news/localized/index';
export { isCompleteReviewTranslation, localizeReview, localizeReviewFeature } from '../src/news/localized/reviews';

export function ReviewsInteractive({ lang = 'fr' }) {
  return (
    <LanguageProvider lang={lang}>
      <AuthProvider>
        <MemoryRouter initialEntries={['/reviews']}>
          <Routes>
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/reviews/:slug" element={<TestArticle />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

// Le contrôle monte aussi le vrai composant SEO : ses métadonnées sont posées
// dans un effet côté client, donc un rendu HTML serveur ne suffit pas.
export function ReviewSeo({ path, lang = 'fr' }) {
  return (
    <LanguageProvider lang={lang}>
      <MemoryRouter initialEntries={[path]}><SEO /></MemoryRouter>
    </LanguageProvider>
  );
}

export function renderReviewPage(path, lang = 'fr') {
  return renderToString(
    <LanguageProvider lang={lang}>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/actus" element={<Actus />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/reviews/onimusha" element={<Onimusha />} />
            <Route path="/reviews/:slug" element={<TestArticle />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  );
}
