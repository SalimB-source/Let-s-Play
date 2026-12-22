// Les tests utilisent le même registre et les mêmes chargements que les actus,
// mais leur corps contient des sections et des listes plutôt que p1/p2/p3.
//
// Contrat d'affichage, identique à celui des actus : un test sans traduction
// complète reste lisible EN FRANÇAIS, avec la mention « Version française ».
// `localizeReview` renvoie donc le test français (`translated: false`) plutôt
// que `null` : une page vide n'a jamais aidé un lecteur arabophone.
import { SITE_LANG } from '../../i18n/languages.js';
import { getBodyTranslation, getListingTranslation, REVIEW_LISTING_FIELDS } from './index.js';

const REVIEW_TEXT_FIELDS = [
  'accent', 'eyebrow', 'dateLong', 'genre', 'coverKicker', 'coverAlt', 'imageCredit',
  'byline', 'testContextLabel', 'testContext', 'testContextSourceLabel', 'excerpt', 'dek', 'lead',
  'verdictTitle', 'verdictText', 'verdictBody',
];
const hasText = (value) => typeof value === 'string' && Boolean(value.trim());

// Un champ absent ne doit pas discrètement faire réapparaître du français au
// milieu d’un nouveau test : une traduction incomplète est signalée comme telle.
export function isCompleteReviewTranslation(review, fields) {
  if (!review || !fields) return false;
  // Certains tests n'ont pas de date, de note ou de vidéo : seuls les champs
  // présents dans l'original doivent être traduits, sans en inventer.
  if (!REVIEW_TEXT_FIELDS.filter((field) => hasText(review[field])).every((field) => hasText(fields[field]))) return false;
  if (!['title', 'imageAlt'].every((field) => hasText(fields[field]))) return false;
  if (review.video && !hasText(fields.videoLabel)) return false;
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

/**
 * Test dans la langue demandée.
 *
 *   - `translated: true` : la traduction complète est chargée ;
 *   - `translated: false` : pas de traduction (ou incomplète) — le test reste
 *     celui du français, et la page affiche « Version française ».
 */
export function localizeReview(review, lang) {
  if (!review || !lang || lang === SITE_LANG) {
    return review ? { ...review, translated: true, contentLang: SITE_LANG } : review;
  }
  const fields = review.localized ? getBodyTranslation(review.route, lang) : null;
  if (!isCompleteReviewTranslation(review, fields)) {
    return { ...review, translated: false, contentLang: SITE_LANG };
  }
  const translated = Object.fromEntries(REVIEW_TEXT_FIELDS.filter((field) => hasText(review[field])).map((field) => [field, fields[field]]));
  return {
    ...review,
    ...translated,
    headingName: fields.title,
    alt: fields.imageAlt,
    // Les identifiants d’ancrage sont structurels, pas des textes à traduire.
    sections: fields.sections.map((section, i) => ({
      ...section,
      ...(review.sections[i].id ? { id: review.sections[i].id } : {}),
    })),
    pros: fields.pros,
    cons: fields.cons,
    video: review.video ? { ...review.video, label: fields.videoLabel } : undefined,
    translated: true,
    contentLang: lang,
  };
}

/**
 * Carte d'un test : les métadonnées sont dans l'index léger de la langue.
 * Une carte qui n'a pas de traduction garde le français — elle ne disparaît
 * pas de la liste pour autant.
 */
export function localizeReviewFeature(feature, review, lang) {
  if (!review) return null;
  if (!review.localized || !lang || lang === SITE_LANG) return { ...feature, review };
  const fields = getListingTranslation(review.route, lang);
  if (!fields || !REVIEW_LISTING_FIELDS.every((field) => hasText(fields[field]))) return { ...feature, review };
  return {
    ...feature,
    kicker: fields.kicker,
    detail: fields.detail,
    scoreScope: fields.scoreScope,
    review: { ...review, headingName: fields.title, accent: fields.accent, excerpt: fields.dek, alt: fields.imageAlt, byline: fields.byline },
  };
}
