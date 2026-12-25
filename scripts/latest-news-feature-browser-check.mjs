/*
 * Mise en avant News dans Chromium : langues, thèmes, tactile, lien réel,
 * doublons et repli d'image. Vérifie Actus inchangé et le recalcul en dev.
 * npm run check:latest-news
 * LATEST_NEWS_CHROMIUM=/chemin/chromium npm run check:latest-news
 * LATEST_NEWS_CASE=320-ar npm run check:latest-news
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { build, createServer } from 'vite';
import { chromium } from 'playwright';
import serverlessChromium, { inflate } from '@sparticuz/chromium';
import { resolvePublishedDailyNews, latestPublishedNewsPlugin } from './lib/latest-published-news.mjs';
import { listings as english } from '../src/news/localized/en/index.js';
import { listings as arabic } from '../src/news/localized/ar/index.js';

const root = process.cwd();
const latest = await resolvePublishedDailyNews(root);
assert.ok(latest, 'une actu publiée est nécessaire pour le contrôle navigateur');
const translated = { en: english[latest.story.to], ar: arabic[latest.story.to] };
for (const lang of ['en', 'ar']) assert.ok(translated[lang]?.title && translated[lang]?.dek && translated[lang]?.imageAlt, `${lang} : métadonnées traduites`);
const labels = {
  fr: { kicker: 'DERNIÈRE ACTU', read: 'LIRE L’ARTICLE' },
  en: { kicker: 'LATEST NEWS', read: 'READ THE ARTICLE' },
  ar: { kicker: 'أحدث خبر', read: 'اقرأ المقال' },
};
const titleFor = (lang) => {
  const fields = translated[lang];
  return fields ? [fields.title, fields.accent].filter(Boolean).join(' ') : latest.story.title;
};

const require = createRequire(import.meta.url);
const env = { ...process.env };
let executablePath = process.env.LATEST_NEWS_CHROMIUM;
if (!executablePath && process.platform === 'linux') {
  executablePath = await serverlessChromium.executablePath();
  const archive = path.resolve(path.dirname(require.resolve('@sparticuz/chromium')), '../bin/al2023.tar.br');
  const libraryDir = path.join(await inflate(archive), 'lib');
  env.LD_LIBRARY_PATH = [libraryDir, env.LD_LIBRARY_PATH].filter(Boolean).join(':');
}

const server = await createServer({ logLevel: 'error', server: { host: '0.0.0.0', port: 0, allowedHosts: true } });
let browser;
try {
  await server.listen();
  const address = `http://127.0.0.1:${server.httpServer.address().port}`;
  const base = server.config.base;
  browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
    env,
  });
  const cases = [
    { width: 1440, height: 900, lang: 'fr', theme: 'dark' },
    { width: 1280, height: 900, lang: 'ar', theme: 'light' },
    { width: 768, height: 1024, lang: 'en', theme: 'light' },
    { width: 844, height: 390, lang: 'fr', theme: 'light', mobile: true },
    { width: 600, height: 960, lang: 'en', theme: 'dark', mobile: true },
    { width: 390, height: 844, lang: 'fr', theme: 'dark', mobile: true },
    { width: 320, height: 720, lang: 'en', theme: 'light', mobile: true, brokenImage: true },
    { width: 390, height: 844, lang: 'ar', theme: 'dark', mobile: true },
    { width: 320, height: 720, lang: 'ar', theme: 'light', mobile: true },
  ];
  const selected = process.env.LATEST_NEWS_CASE
    ? cases.filter(({ width, lang }) => `${width}-${lang}` === process.env.LATEST_NEWS_CASE)
    : cases;
  assert.ok(selected.length, 'aucune configuration ne correspond à LATEST_NEWS_CASE');

  for (const check of selected) {
    const { width, height, lang, theme, mobile, brokenImage } = check;
    const context = await browser.newContext({
      viewport: { width, height }, isMobile: Boolean(mobile), hasTouch: Boolean(mobile), reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await context.addInitScript(({ language, color }) => {
      try {
        localStorage.setItem('letsplay-lang', language);
        localStorage.setItem('lp-theme', color);
      } catch { /* Les iframes bloquées peuvent avoir une origine opaque. */ }
    }, { language: lang, color: theme });
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      // L'image officielle peut être distante (URL absolue) ou locale (chemin
      // relatif) : dans les deux cas, la panne simulée doit déclencher le
      // repli SVG de la carte, pas laisser le lecteur sur une image cassée.
      if (brokenImage && latest.story.fallbackImage && (url.pathname.endsWith(`/${latest.story.image}`) || url.href === latest.story.image)) {
        return route.fulfill({ status: 404, body: '' });
      }
      if (url.origin === address) return route.continue();
      if (url.href === latest.story.image || url.href === latest.story.fallbackImage) {
        return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><rect width="1280" height="720" fill="#4f3494"/></svg>' });
      }
      return route.abort();
    });

    try {
      for (const route of ['actus', 'news']) {
        await page.goto(`${address}${base}${route}`, { waitUntil: 'domcontentloaded' });
        if (route === 'actus') {
          await page.locator('.actus-grid').waitFor();
          const cards = await page.locator('.actus-card').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
          assert.deepEqual(cards, ['news', 'reviews', 'dossiers', 'dz-dev'].map((value) => `${base}${value}`));
          assert.equal(await page.locator('.latest-news-feature').count(), 0, 'aucun bandeau News sur Actus');
          continue;
        }
        const feature = page.locator('.latest-news-feature');
        await feature.waitFor();
        await page.waitForFunction(({ wanted, language, color }) => (
          document.documentElement.lang === language
          && document.documentElement.dir === (language === 'ar' ? 'rtl' : 'ltr')
          && document.documentElement.dataset.theme === color
          && document.querySelector('.latest-news-feature h2')?.textContent === wanted
        ), { wanted: titleFor(lang), language: lang, color: theme });
        assert.equal(await feature.locator('.latest-news-feature-kicker').textContent(), labels[lang].kicker);
        assert.match(await feature.locator('.latest-news-feature-action').textContent(), new RegExp(labels[lang].read));
        assert.equal(await feature.locator('time').getAttribute('datetime'), latest.isoDate);
        assert.equal(await feature.locator('time').textContent(), latest.date);
        assert.equal(await feature.locator('img').getAttribute('alt'), translated[lang]?.imageAlt || latest.story.alt);
        assert.equal(await feature.locator('p').textContent(), translated[lang]?.dek || latest.story.excerpt);
        assert.equal(await feature.locator('a').getAttribute('href'), `${base}${latest.story.to.slice(1)}`);
        await page.waitForFunction(() => {
          const img = document.querySelector('.latest-news-feature img');
          return img?.complete && img.naturalWidth > 0;
        });
        if (brokenImage && latest.story.fallbackImage) {
          assert.equal(await feature.locator('img').getAttribute('data-fallback'), 'true', 'l’image de secours est utilisée');
        }
        const geometry = await feature.evaluate((element) => {
          const rect = (selector) => {
            const box = element.querySelector(selector).getBoundingClientRect();
            return { left: box.left, right: box.right, top: box.top, bottom: box.bottom, width: box.width, height: box.height };
          };
          const outside = [...element.querySelectorAll('a, h2, p, .latest-news-feature-meta, .latest-news-feature-action')]
            .filter((node) => node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1)
            .map((node) => node.className || node.tagName);
          const parse = (value) => {
            const values = value.match(/[\d.]+/g).map(Number);
            return [values[0], values[1], values[2], values[3] ?? 1];
          };
          const background = parse(getComputedStyle(element).backgroundColor);
          const contrast = (selector) => {
            const foreground = parse(getComputedStyle(element.querySelector(selector)).color);
            const composite = foreground.slice(0, 3).map((v, i) => v * foreground[3] + background[i] * (1 - foreground[3]));
            const luminance = (rgb) => rgb.reduce((sum, value, i) => {
              const v = value / 255;
              return sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
            }, 0);
            const a = luminance(composite), b = luminance(background.slice(0, 3));
            return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          };
          return {
            media: rect('.latest-news-feature-media'), copy: rect('.latest-news-feature-copy'), outside,
            overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
            titleContrast: contrast('h2'), bodyContrast: contrast('p'),
          };
        });
        assert.equal(geometry.overflow, false, `${route}: pas de défilement horizontal`);
        assert.deepEqual(geometry.outside, [], `${route}: aucun texte débordant`);
        // Sur téléphone (≤ 600 px), la une s'empile : image en haut, texte
        // dessous, chacun sur toute la largeur. Au-delà, côte à côte.
        if (width <= 600) {
          assert.ok(geometry.media.width > 200 && geometry.copy.width > 200, `${route}: image et texte en pleine largeur`);
          assert.ok(geometry.media.bottom <= geometry.copy.top + 1, `${route}: image au-dessus du texte sur téléphone`);
        } else {
          assert.ok(geometry.media.width > 60 && geometry.copy.width > 100, `${route}: deux colonnes utilisables`);
          assert.ok(geometry.media.top < geometry.copy.bottom && geometry.copy.top < geometry.media.bottom, `${route}: image et texte côte à côte`);
          assert.ok(lang === 'ar' ? geometry.media.left >= geometry.copy.right - 1 : geometry.media.right <= geometry.copy.left + 1,
            `${route}: ordre adapté au sens de lecture`);
        }
        assert.ok(geometry.titleContrast >= 4.5, `${route}: contraste du titre ${geometry.titleContrast}`);
        assert.ok(geometry.bodyContrast >= 4.5, `${route}: contraste du résumé ${geometry.bodyContrast}`);

        const cards = await page.locator('#actus-du-jour .news-carousel-card').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
        const remaining = latest.listing.filter((item) => item.to !== latest.story.to).slice(0, 3);
        assert.deepEqual(cards, remaining.map((item) => `${base}${item.to.slice(1)}`), 'trois autres actus au maximum, sans doublon');
        assert.equal(cards.length + 1, Math.min(4, latest.listing.length), 'quatre actus au maximum, bandeau compris');
        assert.equal(await page.locator('.news-hub-card').count(), 4, 'les quatre univers restent accessibles');
        assert.equal(await page.locator('.news-headlines-all').getAttribute('href'), `${base}news/articles`);
        if (width === 1440 && lang === 'fr') {
          for (const nextLang of ['en', 'ar', 'fr']) {
            await page.locator('.lang-switch-nav .lang-switch-button').click();
            await page.locator(`.lang-switch-nav .lang-switch-option[lang="${nextLang}"]`).click();
            await page.waitForFunction(({ language, wanted }) => document.documentElement.lang === language
              && document.querySelector('.latest-news-feature h2')?.textContent === wanted,
            { language: nextLang, wanted: titleFor(nextLang) });
            assert.equal(await feature.locator('.latest-news-feature-kicker').textContent(), labels[nextLang].kicker);
          }
        }
        await feature.locator('a').focus();
        assert.equal(await feature.locator('a').evaluate((node) => node === document.activeElement), true, 'lien accessible au clavier');
        await page.keyboard.press('Enter');
        await page.waitForURL(`${address}${base}${latest.story.to.slice(1)}`);
        await page.locator('.article-body').waitFor();
        assert.ok(await page.locator('h1').count(), 'le lien mène à un article, pas à une 404');
        if (width === 1440 && lang === 'fr') {
          const extra = latest.listing.filter((item) => item.to !== latest.story.to).slice(3);
          if (extra.length) {
            await page.goto(`${address}${base}news/articles`, { waitUntil: 'domcontentloaded' });
            await page.locator('.news-archive').waitFor();
            const archived = await page.locator('.news-archive .news-carousel-card').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
            for (const item of extra) assert.ok(archived.includes(`${base}${item.to.slice(1)}`), `${item.to} reste dans les archives`);
          }
        }
      }
      assert.deepEqual(errors, [], 'aucune erreur JavaScript');
      console.log(`OK ${width} × ${height} · ${lang} · ${theme}`);
    } finally {
      await context.close();
    }
  }

  // Le plafond de quatre reste vrai quelle que soit la taille de l'édition,
  // y compris si moins d'articles ont été publiés.
  for (const count of [0, 1, 3, 4, 7]) {
    const listing = count ? [latest.story, ...Array.from({ length: count - 1 }, (_, index) => ({
      ...latest.story, to: `/news/fiche-test-${index + 1}`, title: `ACTU ${index + 1}`,
    }))] : [];
    const payload = count ? { ...latest, listing } : null;
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    let intercepted = false;
    try {
      await context.addInitScript(() => localStorage.setItem('letsplay-lang', 'fr'));
      await context.route('**/*', (route) => {
        const url = new URL(route.request().url());
        if (url.origin === address && url.pathname.endsWith('/@id/__x00__virtual:latest-published-news')) {
          intercepted = true;
          return route.fulfill({ status: 200, contentType: 'application/javascript', body: `export const latestPublishedNews = ${JSON.stringify(payload)};` });
        }
        return url.origin === address ? route.continue() : route.abort();
      });
      const page = await context.newPage();
      await page.goto(`${address}${base}news`, { waitUntil: 'domcontentloaded' });
      await page.locator('.news-hub-section').waitFor();
      assert.ok(intercepted, 'édition de test chargée');
      assert.equal(await page.locator('#actus-du-jour .latest-news-feature').count(), Number(count > 0));
      const cards = await page.locator('#actus-du-jour .news-carousel-card').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
      assert.deepEqual(cards, listing.slice(1, 4).map((item) => `${base}${item.to.slice(1)}`), `${count} articles publiés : une et trois cartes au plus`);
    } finally {
      await context.close();
    }
  }
  console.log('OK limite de quatre actus pour des éditions de 0, 1, 3, 4 et 7 articles');

  // Un projet miniature teste le vrai serveur Vite : un fichier daté mais non
  // enregistré reste invisible, puis le spread publié actualise la une sans
  // modifier le composant ; une correction d'article est aussi rechargée.
  const fixture = await fs.mkdtemp(path.join(os.tmpdir(), 'latest-news-vite-'));
  let fixtureServer;
  try {
    await fs.mkdir(path.join(fixture, 'src/pages'), { recursive: true });
    await fs.mkdir(path.join(fixture, 'src/news/daily'), { recursive: true });
    await fs.writeFile(path.join(fixture, 'package.json'), '{"type":"module"}');
    await fs.writeFile(path.join(fixture, 'index.html'), '<div id="state"></div><script type="module" src="/src/main.js"></script>');
    await fs.writeFile(path.join(fixture, 'src/main.js'), "import { latestPublishedNews } from 'virtual:latest-published-news'; document.querySelector('#state').textContent = latestPublishedNews.story.title;");
    const makeEdition = (date, title) => `export const editionIsoDate = '${date}'; export const dailyStories = { story: { lead: 'BODY_MUST_STAY_OUT_OF_FEATURE' } }; export const dailyNewsListing = [{to:'/news/story', title: ${JSON.stringify(title)}}];`;
    await fs.writeFile(path.join(fixture, 'src/news/daily/2027-01-01.js'), makeEdition('2027-01-01', 'Old edition'));
    const nextFile = path.join(fixture, 'src/news/daily/2027-01-02.js');
    await fs.writeFile(nextFile, makeEdition('2027-01-02', 'New edition'));
    const registry = path.join(fixture, 'src/pages/CurrentNews.jsx');
    const source = (published) => `import { dailyStories as previous } from '../news/daily/2027-01-01';\nimport { dailyStories as next } from '../news/daily/2027-01-02';\nconst stories = { ${published ? '...next,' : ''} ...previous };`;
    await fs.writeFile(registry, source(false));
    fixtureServer = await createServer({ configFile: false, root: fixture, logLevel: 'error', plugins: [latestPublishedNewsPlugin()], server: { host: '0.0.0.0', port: 0, allowedHosts: true } });
    await fixtureServer.listen();
    const fixtureAddress = `http://127.0.0.1:${fixtureServer.httpServer.address().port}`;
    const page = await browser.newPage();
    await page.goto(fixtureAddress);
    await page.waitForFunction(() => document.querySelector('#state')?.textContent === 'Old edition');
    // L'ancien et le nouveau fichier utilisent volontairement la même clé :
    // l'objet stories réel donne ici la priorité au dernier spread.
    await fs.writeFile(registry, source(true).replace('...next, ...previous', '...previous, ...next'));
    await page.waitForFunction(() => document.querySelector('#state')?.textContent === 'New edition', null, { timeout: 15000 });
    await fs.writeFile(nextFile, makeEdition('2027-01-02', 'Updated edition'));
    await page.waitForFunction(() => document.querySelector('#state')?.textContent === 'Updated edition', null, { timeout: 15000 });
    await page.close();
    const built = await build({ configFile: false, root: fixture, logLevel: 'error', plugins: [latestPublishedNewsPlugin()], build: { write: false } });
    const outputs = Array.isArray(built) ? built.flatMap((entry) => entry.output) : built.output;
    const code = outputs.filter((entry) => entry.type === 'chunk').map((entry) => entry.code).join('\n');
    assert.match(code, /Updated edition/, 'le build sélectionne lui aussi la nouvelle édition');
    assert.doesNotMatch(code, /BODY_MUST_STAY_OUT_OF_FEATURE/, 'les corps des articles ne partent pas dans le bandeau');
    console.log('OK publication, modification et build Vite sans corps d’articles');
  } finally {
    await fixtureServer?.close();
    await fs.rm(fixture, { recursive: true, force: true });
  }
} finally {
  await browser?.close();
  await server.close();
}
