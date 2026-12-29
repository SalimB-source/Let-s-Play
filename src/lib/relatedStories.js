const section = (key) => (/^(cinema|tech|esports)\//.exec(key)?.[1] || 'gaming');

/** « 22.12.2026 » → « 20261222 », comparable comme du texte. */
const sortableDate = (date) => String(date || '').split('.').reverse().join('');

/** Articles les plus récents, la rubrique de l'article ouvert passant devant. */
export function relatedListings(stories, currentKey, limit = 3) {
  const current = stories[currentKey];
  const currentSection = section(currentKey);
  const seen = new Set([current]);
  return Object.entries(stories)
    .filter(([, story]) => {
      // Un alias pointe vers le même objet : une seule carte par article.
      if (seen.has(story)) return false;
      seen.add(story);
      return Boolean(story.thumbnail || story.image);
    })
    .sort(([keyA, a], [keyB, b]) => (
      Number(section(keyB) === currentSection) - Number(section(keyA) === currentSection)
      || sortableDate(b.date).localeCompare(sortableDate(a.date))
    ))
    .slice(0, limit)
    .map(([key, story]) => ({
      to: `/news/${key}`,
      image: story.thumbnail || story.image,
      fallbackImage: story.fallbackImage,
      alt: story.imageAlt,
      badge: story.category,
      kicker: [story.date, story.sourceName].filter(Boolean).join(' · '),
      title: `${story.title} ${story.accent || ''}`.trim(),
      excerpt: story.dek,
      sentiment: story.sentiment,
    }));
}
