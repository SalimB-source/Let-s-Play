/**
 * SSR entry used by scripts/i18n-smoke.mjs.
 *
 * Renders every route in every language and reports any page that throws.
 * This is the guard against the class of bug that blanked the News page: a
 * translation key added to one language only (see commit ff6d390).
 */
import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import Layout from '../src/components/Layout';
import Home from '../src/pages/Home';
import News from '../src/pages/News';
import Actus from '../src/pages/Actus';
import CinemaNews from '../src/pages/CinemaNews';
import TechNews from '../src/pages/TechNews';
import EsportsNews from '../src/pages/EsportsNews';
import Calendar from '../src/pages/Calendar';
import Physint from '../src/pages/Physint';
import MetroidRavenous from '../src/pages/MetroidRavenous';
import WarDogs from '../src/pages/WarDogs';
import ZeldaOcarina from '../src/pages/ZeldaOcarina';
import Onimusha from '../src/pages/Onimusha';
import OnimushaMillion from '../src/pages/OnimushaMillion';
import Reviews from '../src/pages/Reviews';
import TestArticle from '../src/pages/TestArticle';
import QuizzesPage from '../src/quizzes/QuizzesPage';
import QuizPage from '../src/quizzes/QuizPage';
import Dossiers from '../src/pages/Dossiers';
import NotFound from '../src/pages/NotFound';
import Auth from '../src/pages/Auth';
import Games from '../src/pages/Games';
import CommunityPage from '../src/community/CommunityPage';
import MirageRushPage from '../src/games/MirageRushPage';
import ViceCityRushPage from '../src/games/ViceCityRushPage';
import LiveQuizPage from '../src/quizzes/live/LiveQuizPage';
import { AuthProvider } from '../src/auth/AuthContext';
import { translations } from '../src/i18n/translations';
import { gameTests } from '../src/reviewsData';

export { translations };

export const ROUTES = [
  ['/quizz/direct', LiveQuizPage],
  ['/', Home],
  ['/actus', Actus],
  ['/news', News],
  ['/news/cinema', CinemaNews],
  ['/news/tech', TechNews],
  ['/news/esports', EsportsNews],
  ['/calendrier', Calendar],
  ['/news/physint', Physint],
  ['/news/metroid-ravenous', MetroidRavenous],
  ['/news/wardogs', WarDogs],
  ['/news/zelda-ocarina', ZeldaOcarina],
  ['/reviews/onimusha', Onimusha],
  ['/news/onimusha-million', OnimushaMillion],
  ['/reviews', Reviews],
  ...gameTests.filter((test) => !test.legacy).map((test) => [test.route, TestArticle, '/reviews/:slug']),
  ['/dossiers', Dossiers],
  ['/auth', Auth],
  ['/jeu', Games],
  ['/communaute', CommunityPage],
  ['/jeu/mirage-rush', MirageRushPage],
  ['/jeu/vice-city-rush', ViceCityRushPage],
  ['/quizz', QuizzesPage],
  ['/quizz/culture-gaming', QuizPage, '/quizz/:slug'],
  ['/quizz/films-cultes', QuizPage, '/quizz/:slug'],
  ['/quizz/super-heros-cinema', QuizPage, '/quizz/:slug'],
  ['/quizz/series-cultes', QuizPage, '/quizz/:slug'],
  ['/unknown-page', NotFound],
];

export const LANGS = Object.keys(translations);

export function renderAll(lang) {
  // Le site est publié en français : plus rien ne lit la langue dans
  // `localStorage`. Les vérifications continuent pourtant de rendre chaque
  // route en FR / EN / AR, via la prop `lang` du provider — c'est la couverture
  // qui garde le dictionnaire anglais utilisable comme filet de sécurité du
  // français.
  return ROUTES.map(([path, Page, pattern]) => {
    try {
      const html = renderToString(
        React.createElement(
          LanguageProvider,
          { lang },
          React.createElement(
            AuthProvider,
            null,
            React.createElement(
              MemoryRouter,
              { initialEntries: [path] },
              React.createElement(
                Layout,
                null,
                React.createElement(
                  Routes,
                  null,
                  React.createElement(Route, { path: pattern || path, element: React.createElement(Page) })
                )
              )
            )
          )
        )
      );
      return { lang, path, ok: true, length: html.length };
    } catch (error) {
      return { lang, path, ok: false, error: error.message };
    }
  });
}
