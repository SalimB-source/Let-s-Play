import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { relatedListings } from '../src/lib/relatedStories.js';
import { renderPage, staticBody, withOfficialUrl } from '../scripts/prerender-seo.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const SITE = 'https://www.letsplay-dz.com';

test('adresse officielle : aucune trace de l’ancienne dans les balises lues par les robots', () => {
  for (const file of ['index.html', 'public/robots.txt', 'public/sitemap.xml', 'src/components/SEO.jsx']) {
    assert.doesNotMatch(read(file), /salimb-source\.github\.io/, file);
  }
});

test('page statique : métadonnées et texte de l’article, échappés', () => {
  const html = renderPage(read('index.html'), {
    route: '/news/exemple', siteUrl: SITE, image: `${SITE}/a.jpg`,
    meta: { title: 'Prix <50 $& — Let’s Play', description: 'Un "résumé"', type: 'article' },
    story: { title: 'TITRE', accent: 'ACCENT', dek: 'Chapô', p1: 'Corps <script>' },
  });
  assert.match(html, /<title>Prix &lt;50 \$&amp; — Let’s Play<\/title>/);
  assert.ok(html.includes(`<link rel="canonical" href="${SITE}/news/exemple" />`));
  assert.ok(html.includes(`<meta property="og:image" content="${SITE}/a.jpg" />`));
  assert.ok(html.includes('<h1>TITRE ACCENT</h1>') && html.includes('Corps &lt;script&gt;'));
  assert.ok(html.includes('<div id="root">'));
});

test('compteur de vues : aucun nombre inventé quand la donnée manque', () => {
  assert.doesNotMatch(read('src/lib/articleViews.js'), /fallbackBaseViews|hash/);
});

test('articles liés : rubrique d’abord, plus récents, sans l’article ouvert ni ses alias', () => {
  const open = { title: 'A', date: '02.12.2026', image: 'a' };
  const stories = {
    a: open, alias: open,
    'cinema/film': { title: 'F', date: '20.12.2026', image: 'f' },
    vieux: { title: 'V', date: '30.11.2026', image: 'v' },
    neuf: { title: 'N', date: '10.12.2026', image: 'n' },
  };
  assert.deepEqual(relatedListings(stories, 'a').map((card) => card.to), ['/news/neuf', '/news/vieux', '/news/cinema/film']);
});

test('sitemap : chaque adresse a son titre et sa description, sans doublon', async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({
    appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  try {
    const { pageMeta, routeAliases } = await vite.ssrLoadModule('/src/components/SEO.jsx');
    const routes = [...read('public/sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, url]) => url.replace(SITE, ''));
    assert.equal(new Set(routes).size, routes.length, 'adresse en double');
    assert.deepEqual(routes.filter((route) => !pageMeta[route]?.title || !pageMeta[route]?.description), []);
    assert.deepEqual(routes.filter((route) => routeAliases[route]), [], 'adresse secondaire');
  } finally {
    await vite.close();
  }
});

test('sitemap publié : l’ancienne adresse est remplacée au build', () => {
  assert.equal(withOfficialUrl('<loc>https://salimb-source.github.io/Let-s-Play/news/a</loc>', SITE), `<loc>${SITE}/news/a</loc>`);
});

test('intertitre des actus : avant p2 pour les articles listés, avant p3 pour les autres', async () => {
  const { subheadingKeys, subheadingComesFirst } = await import('../src/lib/subheadingOrder.js');
  const news = read('src/components/ArticleView.jsx');
  assert.ok(subheadingKeys.length > 0);
  assert.equal(subheadingComesFirst('/news/cinema/joker-folie-a-deux'), true);
  assert.equal(subheadingComesFirst('wolverine-exclu-ps5'), false);
  assert.match(news, /subheadingComesFirst\(key\)/);
  const story = { title: 'T', h2: 'A', p1: 'un', p2: 'deux', h2b: 'B', p3: 'trois' };
  const order = (route) => staticBody({}, story, [], route).match(/<(h2|p)>[^<]*/g).join(' ');
  assert.equal(order('/news/cinema/joker-folie-a-deux'), '<h2>A <p>un <h2>B <p>deux <p>trois');
  assert.equal(order('/news/exemple'), '<h2>A <p>un <p>deux <h2>B <p>trois');
});

test('page d’actu : aucune archive chargée d’office, données écrites en JSON pur', async () => {
  for (const file of ['src/pages/ArticlePage.jsx', 'src/components/ArticleView.jsx', 'src/components/RelatedStories.jsx']) {
    assert.doesNotMatch(read(file), /from ['"][^'"]*(news\/daily|CurrentNews|articleGalleries|articleSources)/, file);
  }
  assert.match(read('src/main.jsx'), /const CurrentNews = lazy\(\(\) => import\('\.\/pages\/ArticlePage'\)\)/);
  const { createServer } = await import('vite');
  const vite = await createServer({
    appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  try {
    const { stories, articleData } = await vite.ssrLoadModule('/src/pages/CurrentNews.jsx');
    for (const key of Object.keys(stories)) {
      const data = articleData(key);
      const plain = JSON.parse(JSON.stringify(data));
      assert.deepEqual(plain.story, data.story, key);
      assert.deepEqual(plain.galleries, data.galleries, key);
      assert.deepEqual(plain.trailer, data.trailer, key);
      assert.equal(plain.related.length, 3, key);
    }
    assert.equal(articleData('cinema/nexiste-pas'), null);
  } finally {
    await vite.close();
  }
});
