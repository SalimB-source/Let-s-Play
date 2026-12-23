import React, { lazy, use } from 'react';
import { useParams } from 'react-router-dom';
import ArticleView from '../components/ArticleView';
import { articleDataUrl } from '../lib/articleDataUrl';

// Secours : le registre complet. Il sert en développement (les fichiers
// `article-data` n'existent qu'après le build), dans la version PC, hors ligne
// si le fichier manque, et pour une adresse inconnue (page introuvable).
const FullArchive = lazy(() => import('./CurrentNews'));

const requests = new Map();

/** Données d'une actu, ou `null` si le fichier n'est pas disponible. */
function loadArticle(key) {
  if (!requests.has(key)) {
    requests.set(key, fetch(articleDataUrl(import.meta.env.BASE_URL, key, __BUILD_ID__))
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => (data?.story ? data : null))
      // Hébergeur qui répond par la page d'accueil, coupure réseau…
      .catch(() => null));
  }
  return requests.get(key);
}

/** Page d'une actu : ne télécharge que le texte de l'article ouvert. */
export default function ArticlePage({ slug, slugPrefix = '' }) {
  const routeSlug = useParams().slug;
  const key = slug || `${slugPrefix}${routeSlug}`;
  const data = use(loadArticle(key));
  if (!data) return <FullArchive slug={key} />;
  return <ArticleView articleKey={key} data={data} />;
}
