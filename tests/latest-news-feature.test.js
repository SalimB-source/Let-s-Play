import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { orderedPublishedEditions, selectLatestPublishedNews } from '../src/news/daily/selectLatestNews.js';
import { publishedRegistrationSteps, resolvePublishedDailyNews } from '../scripts/lib/latest-published-news.mjs';

const edition = (isoDate, keys) => ({
  editionIsoDate: isoDate,
  dailyStories: Object.fromEntries(keys.map((key) => [key, { title: key }])),
  dailyNewsListing: keys.map((key) => ({ to: `/news/${key}`, title: key, image: `${key}.jpg` })),
});

function mockLoaders(modules, loaded) {
  return Object.fromEntries(Object.entries(modules).map(([name, value]) => [
    `./${name}.js`, async () => { loaded.push(name); return value; },
  ]));
}

test('la date la plus récente prime, avec ordre éditorial stable en cas d’égalité', async () => {
  const loaded = [];
  const modules = {
    '2026-12-08': edition('2026-12-08', ['older']),
    '2027-01-01-gaming': edition('2027-01-01', ['first', 'second']),
    '2027-01-01-cinema-tech': edition('2027-01-01', ['cinema/third']),
    '2027-01-02': edition('2027-01-02', ['draft']),
  };
  const names = ['2026-12-08', '2027-01-01-gaming', '2027-01-01-cinema-tech'];
  const latest = await selectLatestPublishedNews(names, mockLoaders(modules, loaded));
  assert.equal(latest.isoDate, '2027-01-01');
  assert.equal(latest.date, '01.01.2027');
  assert.equal(latest.story.to, '/news/first');
  assert.deepEqual(latest.listing.map((item) => item.to), ['/news/first', '/news/second', '/news/cinema/third']);
  assert.deepEqual(loaded, ['2027-01-01-gaming', '2027-01-01-cinema-tech'], 'ni les archives ni le brouillon ne sont chargés');
  assert.deepEqual(orderedPublishedEditions(['2027-02-30', 'bad', ...names, names[0]]).map(({ name }) => name), [
    '2027-01-01-gaming', '2027-01-01-cinema-tech', '2026-12-08',
  ]);
});

test('aucune carte ne mène à une clé absente, réservée ou écrasée dans le registre', async () => {
  const e = edition('2027-01-01', ['gaming', 'present', 'overridden', 'tech/valid']);
  e.dailyNewsListing.unshift({ to: '/news/missing', title: 'Missing' }, { to: '/reviews/not-a-news', title: 'Review' });
  e.dailyNewsListing.push({ ...e.dailyNewsListing[5] });
  const latest = await selectLatestPublishedNews(['2027-01-01'], mockLoaders({ '2027-01-01': e }, []),
    (_name, key) => key !== 'present' && key !== 'overridden');
  assert.deepEqual(latest.listing.map((item) => item.to), ['/news/tech/valid']);
  assert.equal(latest.story.to, '/news/tech/valid');
});

test('édition vide : repli sur la dernière date publiée contenant un article', async () => {
  const modules = {
    '2027-01-02': edition('2027-01-02', []),
    '2027-01-01': edition('2027-01-01', ['previous']),
  };
  const latest = await selectLatestPublishedNews(Object.keys(modules), mockLoaders(modules, []));
  assert.equal(latest.story.to, '/news/previous');
  assert.equal(await selectLatestPublishedNews([], {}), null);
  await assert.rejects(() => selectLatestPublishedNews(['2027-01-02'], {}), /introuvable/);
  await assert.rejects(() => selectLatestPublishedNews(['2027-01-02'], mockLoaders({
    '2027-01-02': edition('2027-01-01', ['wrong-date']),
  }, [])), /Date incohérente/);
});

test('le registre tient compte des spreads réels, pas des commentaires ni des imports inutilisés', () => {
  const source = `
    import { dailyStories as newer } from '../news/daily/2027-01-03';
    import { dailyStories as draft } from '../news/daily/2027-01-04';
    import { dailyStories as older } from '../news/daily/2027-01-02.js';
    // ...draft
    const note = '...draft';
    const stories = { ...newer, ...older, 'inline': { title: 'existing' } };
    stories['alias'] = stories.inline;
    export default () => <div>{note}</div>;
  `;
  assert.deepEqual(publishedRegistrationSteps(source), [
    { kind: 'edition', name: '2027-01-03' },
    { kind: 'edition', name: '2027-01-02' },
    { kind: 'inline', key: 'inline' },
    { kind: 'inline', key: 'alias' },
  ]);
  assert.throws(() => publishedRegistrationSteps("const stories = { ...unknown };"), /Spread inconnu/);
});

test('la publication d’une nouvelle édition change la une automatiquement, sans exposer les brouillons', async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'latest-news-feature-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.mkdir(path.join(root, 'src/pages'), { recursive: true });
  await fs.mkdir(path.join(root, 'src/news/daily'), { recursive: true });
  await fs.writeFile(path.join(root, 'package.json'), '{"type":"module"}');
  for (const [name, value] of Object.entries({
    '2027-01-01': edition('2027-01-01', ['older', 'shared']),
    '2027-01-02': edition('2027-01-02', ['shared', 'newer']),
    '2027-01-03': edition('2027-01-03', ['future']),
  })) {
    await fs.writeFile(path.join(root, `src/news/daily/${name}.js`),
      Object.entries(value).map(([key, data]) => `export const ${key} = ${JSON.stringify(data)};`).join('\n'));
  }
  const file = path.join(root, 'src/pages/CurrentNews.jsx');
  const source = (futureSpread) => `
    import { dailyStories as recent } from '../news/daily/2027-01-02';
    import { dailyStories as old } from '../news/daily/2027-01-01';
    import { dailyStories as future } from '../news/daily/2027-01-03';
    const stories = { ${futureSpread ? '...future,' : ''} ...recent, ...old, 'newer': {} };
  `;
  await fs.writeFile(file, source(false));
  const before = await resolvePublishedDailyNews(root);
  // « shared » est écrasé par l'ancienne édition et « newer » par une entrée
  // manuelle : on ne crée pas de lien qui afficherait un autre article.
  assert.equal(before.story.to, '/news/older');
  assert.equal(before.isoDate, '2027-01-01');
  await fs.writeFile(file, source(true));
  const after = await resolvePublishedDailyNews(root);
  assert.equal(after.story.to, '/news/future');
  assert.equal(after.isoDate, '2027-01-03');
});

test('la une réelle suit les éditions publiées et conserve les métadonnées de carte', async () => {
  const root = process.cwd();
  const latest = await resolvePublishedDailyNews(root);
  const source = await fs.readFile(path.join(root, 'src/pages/CurrentNews.jsx'), 'utf8');
  const names = publishedRegistrationSteps(source).filter((step) => step.kind === 'edition').map((step) => step.name);
  assert.equal(latest.isoDate, orderedPublishedEditions(names)[0].isoDate);
  assert.equal(latest.story.to, latest.listing[0].to);
  assert.ok(latest.story.image && latest.story.alt && latest.story.excerpt);
  assert.ok((await fs.readFile(path.join(root, 'public/sitemap.xml'), 'utf8')).includes(`${latest.story.to}</loc>`));
});
