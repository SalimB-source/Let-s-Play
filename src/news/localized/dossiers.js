// Traduction des DOSSIERS — registre, repli et résolution par champ.
//
// Même contrat que les actus (`./index.js`) : le dossier est rédigé en français
// dans `src/dossiersData.js`, puis traduit **à la demande** par
// `npm run news:translate` (`scripts/lib/translate.mjs`), qui écrit un fichier
// par langue et par dossier :
//
//   - `src/news/localized/<langue>/dossiers/<slug>.js` — le contenu complet.
//     Il n’arrive qu’à l’ouverture de ce dossier, dans cette langue.
//
// Le visiteur français ne télécharge jamais ces fichiers. Un dossier pas encore
// traduit s’affiche quand même : dans sa version française, avec la mention
// « Version française » (`ArticleLanguageNotice`), jamais une page vide.
//
// Particularités d’un dossier par rapport à une actu :
//   - le corps est une SUITE DE BLOCS (`blocks[]` : section, encadré sombre,
//     statistique) et non des champs p1/p2/p3 : la résolution descend donc
//     bloc par bloc, paragraphe par paragraphe ;
//   - les libellés de la page (chapitrage, bouton, mention de source) font
//     partie de la donnée du dossier et sont traduits avec lui ;
//   - les photogrammes gardent leurs images : leurs textes sont dans
//     `articleGalleries.js` (`localizedArticleGalleries`), comme les actus ;
//   - les chapitres de la vidéo gardent leurs temps ; seuls les libellés
//     changent. Une liste de libellés plus courte n’est jamais appliquée :
//     le chapitrage doit rester complet ou rester français.

import { SITE_LANG } from '../../i18n/languages.js';
import { getDossier } from '../../dossiersData.js';

// Champs texte de premier niveau.
const SCALARS = ['eyebrow', 'dek', 'videoTitle', 'videoNote'];

// Sous-objets : traduction partielle acceptée, champ par champ.
const OBJECTS = ['label', 'sidebar', 'intro', 'take', 'next'];

const hasText = (value) => typeof value === 'string' && Boolean(value.trim());

const bodiesByLang = new Map();

function bucket(lang) {
  if (!bodiesByLang.has(lang)) bodiesByLang.set(lang, new Map());
  return bodiesByLang.get(lang);
}

/** Enregistre le contenu traduit d’un dossier (`registerDossier('en', slug, fields)`). */
export function registerDossier(lang, slug, fields) {
  if (!lang || !slug || !fields || typeof fields !== 'object') return;
  bucket(lang).set(slug, fields);
}

/** Contenu traduit déjà chargé, ou `null`. */
export function getDossierTranslation(slug, lang) {
  if (!lang || lang === SITE_LANG || !slug) return null;
  return bodiesByLang.get(lang)?.get(slug) || null;
}

/** Dossiers traduits déjà chargés pour une langue (contrôles). */
export function countLocalizedDossiers(lang) {
  return [...(bodiesByLang.get(lang)?.keys() || [])];
}

// ------------------------------------------------------------------ résolution

/** Deux lignes d’un titre : la seconde garde son emphase (`*accent*`). */
function mergeLines(base, translated) {
  if (!Array.isArray(translated)) return base;
  const lines = translated.filter(hasText);
  return lines.length >= 1 ? lines : base;
}

function mergeStat(base, translated) {
  if (!translated || typeof translated !== 'object') return base;
  const label = Array.isArray(translated.label) && translated.label.filter(hasText).length
    ? translated.label.filter(hasText)
    : base.label;
  return {
    value: hasText(translated.value) ? translated.value : base.value,
    label,
    foot: hasText(translated.foot) ? translated.foot : base.foot,
  };
}

/**
 * Bloc traduit. Le TYPE vient toujours du français (c’est la mise en page) ;
 * seuls les textes sont repris de la traduction.
 */
function mergeBlock(base, translated) {
  if (!translated || typeof translated !== 'object') return base;
  const out = { ...base };
  for (const field of ['kicker', 'quote']) {
    if (hasText(translated[field])) out[field] = translated[field];
  }
  if (Array.isArray(base.h2)) out.h2 = mergeLines(base.h2, translated.h2);
  if (Array.isArray(base.ps)) {
    // Un paragraphe manquant laisse sa version française à sa place : la page
    // garde son nombre de paragraphes, jamais de trou au milieu d’un bloc.
    out.ps = base.ps.map((source, i) => (hasText(translated.ps?.[i]) ? translated.ps[i] : source));
  }
  if (base.stat) out.stat = mergeStat(base.stat, translated.stat);
  return out;
}

/** Liste de libellés de chapitre : complète, ou le français. */
function mergeChapters(base, translated) {
  const labels = Array.isArray(translated) ? translated : [];
  if (labels.length !== base.length || !labels.every(hasText)) return base;
  return base.map(([time, seconds, label], i) => [time, seconds, labels[i]]);
}

/**
 * Dossier complet dans la langue demandée.
 *
 * Renvoie toujours un objet affichable :
 *   - `translated: true`, `contentLang: lang` si la traduction existe ;
 *   - sinon le dossier français, `translated: false`, `contentLang: 'fr'`.
 */
export function localizeDossier(slugOrDossier, lang) {
  const base = typeof slugOrDossier === 'string' ? getDossier(slugOrDossier) : slugOrDossier;
  if (!base) return null;
  if (!lang || lang === SITE_LANG) return { ...base, translated: true, contentLang: SITE_LANG };
  const translation = getDossierTranslation(base.slug, lang);
  if (!translation) return { ...base, translated: false, contentLang: SITE_LANG };

  const out = { ...base, translated: true, contentLang: lang };
  for (const field of SCALARS) {
    if (hasText(translation[field])) out[field] = translation[field];
  }
  for (const field of OBJECTS) {
    if (!translation[field] || typeof translation[field] !== 'object') continue;
    const merged = { ...base[field] };
    for (const [key, value] of Object.entries(translation[field])) {
      if (hasText(value)) merged[key] = value;
    }
    if (base[field].h2) merged.h2 = mergeLines(base[field].h2, translation[field].h2);
    if (base[field].byline) merged.byline = base[field].byline;
    // Les paragraphes d’introduction sont indexés : un paragraphe manquant
    // laisse sa version française à sa place.
    if (Array.isArray(base[field].ps)) {
      merged.ps = base[field].ps.map((source, i) => (hasText(translation[field].ps?.[i]) ? translation[field].ps[i] : source));
    }
    out[field] = merged;
  }
  if (Array.isArray(base.h1)) out.h1 = mergeLines(base.h1, translation.h1);
  // La signature suit la langue (« PAR LA RÉDACTION » / « BY THE EDITORIAL TEAM »),
  // la date reste identique.
  if (Array.isArray(base.byline)) {
    out.byline = Array.isArray(translation.byline) && translation.byline.length === base.byline.length
      ? base.byline.map((line, i) => (hasText(translation.byline[i]) ? translation.byline[i] : line))
      : base.byline;
  }
  out.chapters = mergeChapters(base.chapters || [], translation.chapters);
  out.blocks = base.blocks.map((block, i) => mergeBlock(block, translation.blocks?.[i]));
  return out;
}
