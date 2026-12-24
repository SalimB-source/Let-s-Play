// Les fichiers d'édition portent leur date de publication ISO dans leur nom.
// Aucune heure n'est connue : à date égale, on garde l'ordre du registre puis
// l'ordre éditorial du listing, au lieu d'inventer un ordre chronologique.
const EDITION_NAME = /^(\d{4}-\d{2}-\d{2})(?:-[a-z-]+)?$/;
const ARTICLE_KEY = /^(?:(?:cinema|tech|esports)\/)?[^/?#\s]+$/;
const RESERVED_KEYS = new Set(['articles', 'gaming', 'cinema', 'tech', 'esports', '.', '..']);

function validIsoDate(value) {
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

export function orderedPublishedEditions(names) {
  const seen = new Set();
  return (Array.isArray(names) ? names : [])
    .flatMap((name, order) => {
      const match = typeof name === 'string' ? EDITION_NAME.exec(name) : null;
      if (!match || !validIsoDate(match[1]) || seen.has(name)) return [];
      seen.add(name);
      return [{ name, isoDate: match[1], order }];
    })
    .sort((a, b) => (a.isoDate === b.isoDate ? a.order - b.order : a.isoDate < b.isoDate ? 1 : -1));
}

function publishedArticle(listing, stories) {
  if (!listing || typeof listing.to !== 'string' || !listing.to.startsWith('/news/')) return false;
  const key = listing.to.slice('/news/'.length);
  return ARTICLE_KEY.test(key)
    && !RESERVED_KEYS.has(key)
    && Boolean(listing.title)
    && Object.prototype.hasOwnProperty.call(stories, key);
}

/**
 * Ne parcourt que la dernière date publiée non vide (plusieurs fichiers
 * peuvent partager une date). `loaders` donne accès aux modules enregistrés ;
 * `ownsArticle` permet de vérifier qu'une clé n'a pas été remplacée plus loin
 * dans le registre des articles.
 */
export async function selectLatestPublishedNews(names, loaders, ownsArticle = () => true) {
  let latestDate = null;
  const latestListing = [];
  const seenRoutes = new Set();
  for (const { name, isoDate } of orderedPublishedEditions(names)) {
    if (latestDate && isoDate !== latestDate) break;
    const load = loaders[`./${name}.js`];
    if (typeof load !== 'function') throw new Error(`Édition publiée introuvable : ${name}`);
    const edition = await load();
    if (edition.editionIsoDate !== isoDate) {
      throw new Error(`Date incohérente pour l’édition publiée ${name}`);
    }
    const stories = edition.dailyStories || {};
    const listing = Array.isArray(edition.dailyNewsListing) ? edition.dailyNewsListing : [];
    for (const item of listing) {
      const key = typeof item?.to === 'string' ? item.to.slice('/news/'.length) : '';
      if (!publishedArticle(item, stories) || !ownsArticle(name, key) || seenRoutes.has(item.to)) continue;
      latestDate = isoDate;
      seenRoutes.add(item.to);
      latestListing.push(item);
    }
  }
  if (!latestDate) return null;
  return {
    story: latestListing[0],
    listing: latestListing,
    isoDate: latestDate,
    date: `${latestDate.slice(8, 10)}.${latestDate.slice(5, 7)}.${latestDate.slice(0, 4)}`,
  };
}
