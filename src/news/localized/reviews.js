// Les tests utilisent le même registre et les mêmes chargements que les actus,
// mais leur corps contient des sections et des listes plutôt que p1/p2/p3.
import { SITE_LANG } from '../../i18n/languages.js';
import { getBodyTranslation, getListingTranslation, REVIEW_LISTING_FIELDS } from './index.js';

const REVIEW_TEXT_FIELDS = [
  'accent', 'eyebrow', 'dateLong', 'genre', 'coverKicker', 'imageCredit',
  'byline', 'testContextLabel', 'testContext', 'excerpt', 'dek', 'lead',
  'verdictTitle', 'verdictText',
];
const hasText = (value) => typeof value === 'string' && Boolean(value.trim());

// Un champ absent ne doit pas discrètement faire réapparaître du français au
// milieu d’un nouveau test : une traduction incomplète est signalée comme telle.
export function isCompleteReviewTranslation(review, fields) {
  if (!review || !fields) return false;
  if (![...REVIEW_TEXT_FIELDS, 'title', 'imageAlt', 'videoLabel'].every((field) => hasText(fields[field]))) return false;
  if (!Array.isArray(fields.sections) || fields.sections.length !== review.sections.length) return false;
  if (!review.sections.every((source, i) => {
    const section = fields.sections[i];
    if (!section) return false;
    if (source.h2 && !hasText(section.h2)) return false;
    if (source.ps && (!Array.isArray(section.ps) || section.ps.length !== source.ps.length || !section.ps.every(hasText))) return false;
    if (source.pull && (!hasText(section.pull?.text) || !hasText(section.pull?.by))) return false;
    return true;
  })) return false;
  if (!['pros', 'cons'].every((key) => Array.isArray(fields[key]) && fields[key].length === review[key].length && fields[key].every(hasText))) return false;
  if (review.galleryKey) {
    const gallery = fields.gallery;
    if (!gallery || ![gallery.label, gallery.meta, gallery.credit].every(hasText)) return false;
    if (!Array.isArray(gallery.items) || gallery.items.length !== review.galleryItemCount || !gallery.items.every((item) => hasText(item.alt) && hasText(item.caption))) return false;
    if (!Array.isArray(gallery.creditSources) || gallery.creditSources.length !== review.gallerySourceCount || !gallery.creditSources.every((source) => hasText(source.label))) return false;
  }
  return true;
}

/** Test intégral, ou null si une traduction obligatoire manque / se charge. */
export function localizeReview(review, lang) {
  if (!review || !review.localized || !lang || lang === SITE_LANG) return review;
  const fields = getBodyTranslation(review.route, lang);
  if (!isCompleteReviewTranslation(review, fields)) return null;
  const translated = Object.fromEntries(REVIEW_TEXT_FIELDS.map((field) => [field, fields[field]]));
  return {
    ...review,
    ...translated,
    headingName: fields.title,
    alt: fields.imageAlt,
    sections: fields.sections,
    pros: fields.pros,
    cons: fields.cons,
    video: { ...review.video, label: fields.videoLabel },
  };
}

/** Carte d'un test : les métadonnées sont dans l'index léger de la langue. */
export function localizeReviewFeature(feature, review, lang) {
  if (!review) return null;
  if (!review.localized || !lang || lang === SITE_LANG) return { ...feature, review };
  const fields = getListingTranslation(review.route, lang);
  if (!fields || !REVIEW_LISTING_FIELDS.every((field) => hasText(fields[field]))) return null;
  return {
    ...feature,
    kicker: fields.kicker,
    detail: fields.detail,
    scoreScope: fields.scoreScope,
    review: { ...review, headingName: fields.title, excerpt: fields.dek, alt: fields.imageAlt, byline: fields.byline },
  };
}
