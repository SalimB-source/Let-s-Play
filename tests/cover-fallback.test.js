import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { coverSources, hasBlackBars, isYouTubePlaceholder } from '../src/lib/coverSources.js';
import { archiveFallbackImages } from '../src/lib/archiveFallbackImages.js';

const YT = 'https://i.ytimg.com/vi/OED7YBF5Qa4/';

test('une couverture YouTube essaie les tailles inférieures avant l’image de secours', () => {
  assert.deepEqual(coverSources(`${YT}maxresdefault.jpg`, 'secours.svg'), [
    `${YT}maxresdefault.jpg`, `${YT}sddefault.jpg`, `${YT}hqdefault.jpg`, 'secours.svg',
  ]);
  assert.deepEqual(coverSources(`${YT}sddefault.jpg`), [`${YT}sddefault.jpg`, `${YT}hqdefault.jpg`]);
});

test('les autres couvertures passent directement au secours, sans doublon ni vide', () => {
  assert.deepEqual(coverSources('https://exemple.test/a.jpg', 'secours.svg'), ['https://exemple.test/a.jpg', 'secours.svg']);
  assert.deepEqual(coverSources('a.svg', 'a.svg'), ['a.svg']);
  assert.deepEqual(coverSources('a.jpg', undefined), ['a.jpg']);
  assert.deepEqual(coverSources(undefined, undefined), []);
});

test('le pavé gris de YouTube est reconnu, pas une vraie petite image', () => {
  assert.equal(isYouTubePlaceholder(`${YT}maxresdefault.jpg`, 120), true);
  assert.equal(isYouTubePlaceholder(`${YT}hqdefault.jpg`, 120), true);
  assert.equal(isYouTubePlaceholder(`${YT}maxresdefault.jpg`, 1280), false);
  assert.equal(isYouTubePlaceholder('logo.png', 100), false);
  assert.equal(hasBlackBars(`${YT}sddefault.jpg`), true);
  assert.equal(hasBlackBars(`${YT}maxresdefault.jpg`), false);
});

test('chaque ancienne carte de l’archive à image distante a un secours présent sur le site', () => {
  const index = fs.readFileSync('src/search/searchIndex.js', 'utf8');
  const stories = fs.readFileSync('src/pages/CurrentNews.jsx', 'utf8');
  const cards = [...index.matchAll(/'(\/news\/[\w/-]+)', '(?:[^'\\]|\\.)*', '(https?:\/\/[^']+)'\]/g)];
  assert.ok(cards.length > 10);
  for (const [, route] of cards) {
    const fallback = archiveFallbackImages[route];
    assert.ok(fallback, `${route} : ajouter l’image dans src/lib/archiveFallbackImages.js`);
    assert.ok(fs.existsSync(`public/${fallback}`), `${route} : public/${fallback} absent`);
    assert.ok(stories.includes(`fallbackImage: '${fallback}'`), `${route} : secours différent de l’article`);
  }
});

test('aucune image n’est prise directement sur un site de presse', () => {
  const press = /https?:\/\/[^'"\s]*(?:gamekult|frandroid|01net|guim\.co\.uk|ecranlarge|semafor|theverge|cnbcfm|variety\.com\/wp-content|gettyimages)[^'"\s]*\.(?:jpe?g|png|webp|gif)/i;
  for (const file of [
    'src/pages/CurrentNews.jsx', 'src/pages/GamingNews.jsx', 'src/pages/TechNews.jsx', 'src/pages/CinemaNews.jsx',
    'src/articleGalleries.js', 'src/search/searchIndex.js', 'src/components/SEO.jsx', 'src/lib/extraPageMeta.js',
  ]) {
    assert.equal(press.exec(fs.readFileSync(file, 'utf8'))?.[0], undefined, `${file} : utiliser un visuel officiel ou une image du site`);
  }
});
