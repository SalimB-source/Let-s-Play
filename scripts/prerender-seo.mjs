/**
 * Écrit une vraie page HTML par route éditoriale dans `dist/`.
 *
 * Le site est une application React : sans ce passage, les robots qui
 * n'exécutent pas le JavaScript (aperçus WhatsApp et Facebook, notamment)
 * lisent partout le titre et l'image de l'accueil. Chaque page reçoit ici ses
 * propres métadonnées et, pour un article, son texte français. React démarre
 * ensuite normalement et retire `#contenu-statique` (voir `src/main.jsx`).
 */
import { subheadingComesFirst } from '../src/lib/subheadingOrder.js';
import { articleDataUrl } from '../src/lib/articleDataUrl.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

export const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const plainTitle = (title) => title.replace(/ — Let’s Play$/, '');

/** Phrases d'un contenu structuré (dossier, page dédiée), dans l'ordre, sans les
 * libellés courts, les liens ni les repères de mise en forme. */
export function longTexts(value, seen = new Set()) {
  if (typeof value === 'string') {
    const text = value.replace(/\*/g, '').trim();
    if (text.length < 60 || /^https?:/.test(text) || seen.has(text)) return [];
    seen.add(text);
    return [text];
  }
  if (!value || typeof value !== 'object') return [];
  return Object.values(value).flatMap((item) => longTexts(item, seen));
}

/** Mêmes champs et même ordre que le corps d'article de `CurrentNews.jsx`. */
export function staticBody(meta, story, paragraphs = [], route = '') {
  const block = (tag, text) => (text ? `<${tag}>${escapeHtml(text)}</${tag}>` : '');
  const content = story
    ? [
      block('h1', `${story.title} ${story.accent || ''}`.trim()), block('p', story.dek), block('p', story.lead), block('p', story.intro),
      block('h2', story.h2), block('p', story.p1), block('blockquote', story.quote),
      ...(subheadingComesFirst(route) ? [block('h2', story.h2b), block('p', story.p2)] : [block('p', story.p2), block('h2', story.h2b)]),
      block('p', story.p3), block('p', story.p4), block('p', story.takeText),
    ]
    : [block('h1', plainTitle(meta.title)), block('p', meta.description), ...paragraphs.map((text) => block('p', text))];
  return `<main id="contenu-statique" style="max-width:720px;margin:0 auto;padding:24px;">${content.join('')}</main>`;
}

export function renderPage(template, { route, meta, story, paragraphs, siteUrl, image, dataUrl }) {
  const canonical = `${siteUrl}${route}`;
  let html = template;
  const replace = (pattern, value) => {
    if (!pattern.test(html)) throw new Error(`Balise introuvable dans index.html : ${pattern}`);
    // Fonction de remplacement : un « $ » du texte n'est pas interprété.
    html = html.replace(pattern, () => value);
  };
  const metaTag = (attribute, name, content) => replace(
    new RegExp(`<meta ${attribute}="${name}"[^>]*>`),
    `<meta ${attribute}="${name}" content="${escapeHtml(content)}" />`,
  );
  replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  metaTag('name', 'description', meta.description);
  metaTag('property', 'og:type', meta.type || 'website');
  metaTag('property', 'og:title', meta.title);
  metaTag('property', 'og:description', meta.description);
  metaTag('property', 'og:url', canonical);
  metaTag('property', 'og:image', image);
  metaTag('name', 'twitter:title', meta.title);
  metaTag('name', 'twitter:description', meta.description);
  metaTag('name', 'twitter:image', image);
  replace(/<div id="root">/, `${staticBody(meta, story, paragraphs, route)}\n    <div id="root">`);
  // Le texte de l'article part en même temps que le code, sans attendre React.
  if (dataUrl) replace(/<\/head>/, `  <link rel="preload" as="fetch" crossorigin href="${escapeHtml(dataUrl)}" />\n  </head>`);
  return html;
}

/** Filet de sécurité : une édition ajoutée avec l'ancienne adresse GitHub Pages
 * est publiée avec l'adresse officielle. */
export const withOfficialUrl = (xml, siteUrl) => xml.replaceAll('https://salimb-source.github.io/Let-s-Play', siteUrl);

async function main() {
  const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  const vite = await createServer({
    root, appType: 'custom', logLevel: 'error',
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { pageMeta, routeAliases, SITE_URL, absoluteAsset } = await vite.ssrLoadModule('/src/components/SEO.jsx');
    const { stories, articleData } = await vite.ssrLoadModule('/src/pages/CurrentNews.jsx');
    const { getDossier } = await vite.ssrLoadModule('/src/dossiersData.js');
    const { translations } = await vite.ssrLoadModule('/src/i18n/translations.js');
    const news = translations.fr.news;
    // Articles qui ont leur propre composant : leur texte vit dans le dictionnaire.
    const dedicated = { '/news/physint': news.article, '/news/metroid-ravenous': news.metroid, '/news/wardogs': news.wardogs, '/news/zelda-ocarina': news.zelda };
    const bodyOf = (route) => dedicated[route] || (route.startsWith('/dossiers/') ? getDossier(route.slice('/dossiers/'.length)) : null);
    // Un fichier par actu, lu par src/pages/ArticlePage.jsx.
    for (const key of Object.keys(stories)) {
      const file = path.join(dist, 'article-data', `${key}.json`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(articleData(key)));
    }
    const { buildId } = JSON.parse(fs.readFileSync(path.join(dist, 'version.json'), 'utf8'));
    const base = /src="([^"]*\/)assets\//.exec(template)[1];
    let articles = 0;
    let pages = 0;
    const routes = [
      ...Object.entries(pageMeta).map(([route, meta]) => [route, meta, route]),
      ...Object.entries(routeAliases).map(([alias, route]) => [alias, pageMeta[route], route]),
    ];
    for (const [file, meta, route] of routes) {
      if (file === '/') continue;
      const story = route.startsWith('/news/') ? stories[route.slice('/news/'.length)] : null;
      const html = renderPage(template, { route, meta, story, paragraphs: longTexts(bodyOf(route)).filter((text) => text !== meta.description), siteUrl: SITE_URL, image: absoluteAsset(meta.image), dataUrl: story && articleDataUrl(base, route.slice('/news/'.length), buildId) });
      const directory = path.join(dist, file);
      fs.mkdirSync(directory, { recursive: true });
      fs.writeFileSync(path.join(directory, 'index.html'), html);
      pages += 1;
      if (story) articles += 1;
    }
    const sitemap = path.join(dist, 'sitemap.xml');
    fs.writeFileSync(sitemap, withOfficialUrl(fs.readFileSync(sitemap, 'utf8'), SITE_URL));
    console.log(`Pages statiques : ${pages} routes, dont ${articles} articles avec leur texte.`);
  } finally {
    await vite.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
