/**
 * Écrit une vraie page HTML par route éditoriale dans `dist/`.
 *
 * Le site est une application React : sans ce passage, les robots qui
 * n'exécutent pas le JavaScript (aperçus WhatsApp et Facebook, notamment)
 * lisent partout le titre et l'image de l'accueil. Chaque page reçoit ici ses
 * propres métadonnées et, pour un article, son texte français. React démarre
 * ensuite normalement et retire `#contenu-statique` (voir `src/main.jsx`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

export const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const plainTitle = (title) => title.replace(/ — Let’s Play$/, '');

/** Mêmes champs et même ordre que le corps d'article de `CurrentNews.jsx`. */
export function staticBody(meta, story) {
  const block = (tag, text) => (text ? `<${tag}>${escapeHtml(text)}</${tag}>` : '');
  const content = story
    ? [
      block('h1', `${story.title} ${story.accent || ''}`.trim()), block('p', story.dek), block('p', story.lead), block('p', story.intro),
      block('h2', story.h2), block('p', story.p1), block('blockquote', story.quote), block('p', story.p2),
      block('h2', story.h2b), block('p', story.p3), block('p', story.p4), block('p', story.takeText),
    ]
    : [block('h1', plainTitle(meta.title)), block('p', meta.description)];
  return `<main id="contenu-statique" style="max-width:720px;margin:0 auto;padding:24px;">${content.join('')}</main>`;
}

export function renderPage(template, { route, meta, story, siteUrl, image }) {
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
  replace(/<div id="root">/, `${staticBody(meta, story)}\n    <div id="root">`);
  return html;
}

async function main() {
  const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  const vite = await createServer({
    root, appType: 'custom', logLevel: 'error',
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { pageMeta, SITE_URL, absoluteAsset } = await vite.ssrLoadModule('/src/components/SEO.jsx');
    const { stories } = await vite.ssrLoadModule('/src/pages/CurrentNews.jsx');
    let articles = 0;
    let pages = 0;
    for (const [route, meta] of Object.entries(pageMeta)) {
      if (route === '/') continue;
      const story = route.startsWith('/news/') ? stories[route.slice('/news/'.length)] : null;
      const html = renderPage(template, { route, meta, story, siteUrl: SITE_URL, image: absoluteAsset(meta.image) });
      const directory = path.join(dist, route);
      fs.mkdirSync(directory, { recursive: true });
      fs.writeFileSync(path.join(directory, 'index.html'), html);
      pages += 1;
      if (story) articles += 1;
    }
    console.log(`Pages statiques : ${pages} routes, dont ${articles} articles avec leur texte.`);
  } finally {
    await vite.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
