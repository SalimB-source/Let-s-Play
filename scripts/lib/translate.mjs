// Traduction des articles — `scripts/lib/translate.mjs`.
//
// Le site publie en FR / EN / AR, mais un article est rédigé UNE fois, en
// français (langue de référence). Ce module produit ses versions anglaise et
// arabe — à la demande (`npm run news:translate`) — et les écrit dans
// `src/news/localized/<langue>/` :
//
//   - `index.js`     — les métadonnées de liste (titre, chapô) de tous les
//                      articles, chargées avec les pages d'actualités ;
//   - `<slug>.js`    — le corps complet d'un article, chargé seulement quand un
//                      visiteur l'ouvre dans cette langue.
//
// Choix assumés :
//
//   - **un seul fournisseur** (`scripts/lib/llm.mjs`) : une seule clé à
//     configurer, une seule variable pour tout couper ;
//   - **sans clé IA, on ne traduit pas** : le site affiche alors l'article en
//     français avec la mention « Version française ». On ne fabrique jamais un
//     faux texte ;
//   - **la traduction ne bloque jamais la publication d'un article** : un échec
//     (réseau, quota, réponse hors schéma) laisse l'article en ligne, en
//     français, et une commande ultérieure le rattrape ;
//   - **les faits ne bougent pas** : noms de jeux, studios, dates et chiffres
//     sont recopiés tels quels, et le prompt l'exige explicitement.

import fs from 'node:fs';
import path from 'node:path';
import { callProvider, detectLlm } from './llm.mjs';
import { LOCALIZED_FIELDS, REVIEW_LISTING_FIELDS } from '../../src/news/localized/index.js';
import { dossierSlugs, getDossier } from '../../src/dossiersData.js';

export const TRANSLATE_LANGS = ['en', 'ar'];

const LANG_NAMES = {
  en: 'anglais (English)',
  ar: 'arabe standard moderne (العربية الفصحى)',
};

// Champs réellement traduits : les métadonnées non textuelles (dates, URLs,
// visuels) restent celles de l'article français — seuls les textes passent.
const TRANSLATABLE = LOCALIZED_FIELDS;

const STYLE = `Tu es traducteur éditorial pour « Let’s Play », média algérien de gaming, tech et pop culture.
Tu traduis un article français vers la langue demandée, sans le réécrire.

Règles absolues :
- Fidélité factuelle : aucun fait ajouté, retiré ou modifié. Noms de jeux, studios, personnes, plateformes, dates, prix et chiffres sont recopiés tels quels (les titres de jeux restent dans leur langue d’origine).
- Ton : journalisme gaming exigeant, factuel, jamais familier. Même longueur à quelques phrases près.
- Titres : « title » en MAJUSCULES (1 à 3 mots forts), « accent » est la chute et se termine TOUJOURS par un point. Ensemble, ils tiennent dans ~40 caractères pour l’anglais, ~44 pour l’arabe.
- Apostrophes typographiques (’), guillemets selon la langue, pas d’emoji, pas de markdown, texte brut.
- « p4 » garde sa question finale adressée aux lecteurs.
- « take » est le libellé de l’encadré de fin (« À RETENIR ») : rends-le dans la langue cible.
- « sourceDetail » et « credit » restent des phrases courtes et neutres.
- Si un champ est vide en français, laisse-le vide.

Réponds UNIQUEMENT par un objet JSON dont les clés sont exactement les mêmes que celles fournies.`;

function fieldsFor(story) {
  const out = {};
  for (const field of TRANSLATABLE) {
    const value = story[field];
    if (typeof value === 'string' && value.trim()) out[field] = value;
  }
  return out;
}

function buildPrompt(fields, lang) {
  return `Langue cible : ${LANG_NAMES[lang]}.

Voici les champs d’un article, en français. Traduis-les en ${LANG_NAMES[lang]} en respectant les règles, et renvoie le même objet JSON, mêmes clés, mêmes champs vides le cas échéant.

${JSON.stringify(fields, null, 2)}`;
}

function extractJson(text) {
  const cleaned = String(text).replace(/```(?:json)?/gi, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('réponse sans JSON');
  return JSON.parse(cleaned.slice(start, end + 1));
}

// Les traductions ne doivent pas dépasser le budget de titrage : on refuse une
// réponse qui déborde plutôt que de couper un titre à l’affichage.
function validateTranslated(fields, source, lang) {
  const problems = [];
  for (const [key, value] of Object.entries(fields)) {
    if (value == null) continue;
    if (typeof value !== 'string') { problems.push(`${key} : pas une chaîne`); continue; }
    if (!value.trim() && source[key]) problems.push(`${key} : vide alors que la source ne l’est pas`);
    if (/[<>]/.test(value) && !/<br\s*\/?>/i.test(value)) problems.push(`${key} : HTML non autorisé`);
  }
  const title = (fields.title || '').trim();
  const accent = (fields.accent || '').trim();
  if (!title || !accent) problems.push('title/accent manquant');
  const budget = lang === 'ar' ? 46 : 40;
  if (`${title} ${accent}`.length > budget + 8) problems.push(`titrage trop long (${`${title} ${accent}`.length} > ${budget})`);
  if (accent && !/[.!?]$/.test(accent)) problems.push('accent ne finit pas par un point');
  if (lang === 'en' && /[éèêàçœ’']{1,}/i.test(title) && /\b(LE|LA|LES|DES|DU)\b/.test(title)) {
    // garde-fou grossier : un titre resté en français
    problems.push('titre probablement resté en français');
  }
  return problems;
}

/** Traduit un article vers une langue. Résout avec les champs, ou `null`. */
export async function translateStory(story, lang, llm = detectLlm()) {
  if (!llm) return { fields: null, reason: 'pas de clé IA configurée' };
  const fields = fieldsFor(story);
  if (!fields.title || !fields.dek || !fields.lead) return { fields: null, reason: 'article source incomplet' };
  try {
    const raw = await callProvider(llm, buildPrompt(fields, lang), STYLE);
    const translated = extractJson(raw);
    // On ne garde QUE les clés fournies : un modèle bavard ne peut pas injecter
    // de champ (route, image, video…) dans l’article publié.
    const kept = {};
    for (const key of Object.keys(fields)) {
      if (typeof translated[key] === 'string') kept[key] = translated[key].trim().replace(/\s+/g, ' ');
    }
    const problems = validateTranslated(kept, fields, lang);
    if (problems.length) return { fields: null, reason: `réponse refusée (${problems.slice(0, 2).join('; ')})` };
    return { fields: kept, reason: null };
  } catch (error) {
    return { fields: null, reason: error.message };
  }
}


// ------------------------------------------------------------------ dossiers

// Un dossier n’a pas la forme d’une actu : son corps est une suite de blocs
// (section, encadré sombre, statistique). Le prompt ne fournit donc que les
// TEXTES, à plat et numérotés, et la réponse est recomposée dans la structure
// française — le traducteur ne peut ni ajouter un bloc, ni en retirer un.
const DOSSIER_STYLE = `${STYLE}

Spécificités d’un dossier :
- « *texte* » encadre un titre d’œuvre (jeu, film, émission) : recopie-le tel quel, avec ses astérisques.
- Les titres « h1 » et « h2 » sont donnés en deux lignes : rends exactement deux lignes, la seconde garde son astérisque final.
- Les libellés de statistique (« statLabel », « statFoot ») restent courts et en capitales ; « | » marque un retour à la ligne, conserve-le.
- Ne traduis jamais un nom propre de jeu, de studio ou de personne.`;

function flattenDossier(dossier) {
  const texts = {};
  const put = (key, value) => { if (typeof value === 'string' && value.trim()) texts[key] = value; };
  put('eyebrow', dossier.eyebrow);
  put('dek', dossier.dek);
  put('videoTitle', dossier.videoTitle);
  put('videoNote', dossier.videoNote);
  ['dossier', 'section', 'meta'].forEach((k) => put(`label.${k}`, dossier.label?.[k]));
  ['kicker', 'title', 'button', 'note'].forEach((k) => put(`sidebar.${k}`, dossier.sidebar?.[k]));
  (dossier.byline || []).forEach((line, i) => put(`byline.${i}`, line));
  ['kicker', 'lead'].forEach((k) => put(`intro.${k}`, dossier.intro?.[k]));
  (dossier.intro?.ps || []).forEach((p, i) => put(`intro.${i}`, p));
  (dossier.h1 || []).forEach((line, i) => put(`h1.${i}`, line));
  (dossier.chapters || []).forEach(([, , label], i) => put(`chapter.${i}`, label));
  (dossier.blocks || []).forEach((block, i) => {
    ['kicker', 'quote'].forEach((k) => put(`block.${i}.${k}`, block[k]));
    (block.h2 || []).forEach((line, j) => put(`block.${i}.h2.${j}`, line));
    (block.ps || []).forEach((p, j) => put(`block.${i}.p.${j}`, p));
    if (block.stat) {
      (block.stat.label || []).forEach((line, j) => put(`block.${i}.statLabel.${j}`, line));
      put(`block.${i}.statFoot`, block.stat.foot);
    }
  });
  put('take.eyebrow', dossier.take?.eyebrow);
  (dossier.take?.h2 || []).forEach((line, i) => put(`take.h2.${i}`, line));
  put('take.p', dossier.take?.p);
  put('next.kicker', dossier.next?.kicker);
  (dossier.next?.h2 || []).forEach((line, i) => put(`next.h2.${i}`, line));
  put('next.label', dossier.next?.label);
  return texts;
}

/** Contrôle d’un dossier traduit : mêmes clés, textes non vides, pas de HTML. */
function validateDossier(translated, source) {
  const problems = [];
  for (const key of Object.keys(source)) {
    const value = translated[key];
    if (typeof value !== 'string' || !value.trim()) { problems.push(`${key} manquant`); continue; }
    if (/[<>]/.test(value)) problems.push(`${key} : HTML non autorisé`);
    if (key.includes('h1') || key.includes('h2')) {
      if (!value.startsWith('*')) problems.push(`${key} : ligne d’accent sans astérisque`);
    }
  }
  if (Object.keys(translated).length > Object.keys(source).length) problems.push('clés en trop');
  return problems;
}

/** Recompose la structure d’un dossier à partir des textes traduits. */
export function rebuildDossier(dossier, texts) {
  const out = {};
  const pick = (key, fallback) => (typeof texts[key] === 'string' && texts[key].trim() ? texts[key] : fallback);
  out.eyebrow = pick('eyebrow', dossier.eyebrow);
  out.dek = pick('dek', dossier.dek);
  out.videoTitle = pick('videoTitle', dossier.videoTitle);
  out.videoNote = pick('videoNote', dossier.videoNote);
  out.label = {
    dossier: pick('label.dossier', dossier.label.dossier),
    section: pick('label.section', dossier.label.section),
    meta: pick('label.meta', dossier.label.meta),
  };
  out.sidebar = { ...dossier.sidebar };
  ['kicker', 'title', 'button', 'note'].forEach((k) => { if (dossier.sidebar?.[k]) out.sidebar[k] = pick(`sidebar.${k}`, dossier.sidebar[k]); });
  if (dossier.byline) out.byline = dossier.byline.map((line, i) => pick(`byline.${i}`, line));
  out.intro = {
    kicker: pick('intro.kicker', dossier.intro.kicker),
    lead: pick('intro.lead', dossier.intro.lead),
    ps: (dossier.intro.ps || []).map((p, i) => pick(`intro.${i}`, p)),
  };
  out.h1 = (dossier.h1 || []).map((line, i) => pick(`h1.${i}`, line));
  out.chapters = (dossier.chapters || []).map(([, , label], i) => pick(`chapter.${i}`, label));
  out.blocks = (dossier.blocks || []).map((block, i) => {
    const next = { ...block };
    ['kicker', 'quote'].forEach((k) => { if (block[k]) next[k] = pick(`block.${i}.${k}`, block[k]); });
    if (block.h2) next.h2 = block.h2.map((line, j) => pick(`block.${i}.h2.${j}`, line));
    if (block.ps) next.ps = block.ps.map((p, j) => pick(`block.${i}.p.${j}`, p));
    if (block.stat) next.stat = {
      ...block.stat,
      label: (block.stat.label || []).map((line, j) => pick(`block.${i}.statLabel.${j}`, line)),
      foot: pick(`block.${i}.statFoot`, block.stat.foot),
    };
    return next;
  });
  out.take = {
    eyebrow: pick('take.eyebrow', dossier.take.eyebrow),
    h2: (dossier.take.h2 || []).map((line, i) => pick(`take.h2.${i}`, line)),
    p: pick('take.p', dossier.take.p),
  };
  out.next = {
    ...dossier.next,
    kicker: pick('next.kicker', dossier.next.kicker),
    h2: (dossier.next.h2 || []).map((line, i) => pick(`next.h2.${i}`, line)),
    label: pick('next.label', dossier.next.label),
  };
  return out;
}

/** Traduit un dossier vers une langue. Résout avec les champs, ou `null`. */
export async function translateDossier(dossier, lang, llm = detectLlm()) {
  if (!llm) return { fields: null, reason: 'pas de clé IA configurée' };
  const source = flattenDossier(dossier);
  if (!source.dek || !source.lead) return { fields: null, reason: 'dossier source incomplet' };
  try {
    const raw = await callProvider(llm, `Langue cible : ${LANG_NAMES[lang]}.\n\nTraduis les textes de ce dossier. Renvoie un objet JSON dont les clés sont EXACTEMENT celles fournies.\n\n${JSON.stringify(source, null, 2)}`, DOSSIER_STYLE);
    const translated = extractJson(raw);
    const kept = {};
    for (const key of Object.keys(source)) {
      if (typeof translated[key] === 'string') kept[key] = translated[key].trim().replace(/\s+/g, ' ');
    }
    const problems = validateDossier(kept, source);
    if (problems.length) return { fields: null, reason: `réponse refusée (${problems.slice(0, 2).join('; ')})` };
    return { fields: rebuildDossier(dossier, kept), reason: null };
  } catch (error) {
    return { fields: null, reason: error.message };
  }
}

/** Écrit le contenu traduit d’un dossier (`<lang>/dossiers/<slug>.js`). */
export function writeDossierTranslation(root, slug, lang, fields) {
  if (!TRANSLATE_LANGS.includes(lang) || !fields) return null;
  const dir = path.join(root, 'src/news/localized', lang, 'dossiers');
  ensureDir(dir);
  const file = path.join(dir, `${slug}.js`);
  const body = `// Traduction ${lang} du dossier /dossiers/${slug} — générée par \`npm run news:translate\`.\n// Ne pas éditer à la main : relancer la commande.\nconst fields = ${JSON.stringify(fields, null, 2)};\nexport default fields;\n`;
  fs.writeFileSync(file, body);
  return path.relative(root, file);
}

/** Vrai si le dossier a déjà sa traduction dans cette langue. */
export function hasDossierTranslation(root, slug, lang) {
  return fs.existsSync(path.join(root, 'src/news/localized', lang, 'dossiers', `${slug}.js`));
}

/** Dossiers, du plus récent au plus ancien (ordre du hub). */
export function dossierCatalog() {
  return dossierSlugs.map((slug) => getDossier(slug)).filter(Boolean);
}

// ------------------------------------------------------------------ écriture

/** `/news/cinema/foo` → `cinema/foo` (chemin de fichier sous la langue). */
export function localizedSlug(storyOrKey) {
  const raw = typeof storyOrKey === 'string' ? storyOrKey : `/news/${storyOrKey.slug}`;
  return String(raw)
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/^\/+/, '')
    .replace(/^news\//, '')
    .replace(/\.js$/, '')
    .replace(/\/+$/, '');
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

/**
 * Écrit (ou met à jour) les traductions d'un article dans `src/news/localized/`.
 * `fieldsByLang` : `{ en: {…}, ar: {…} }` — les langues absentes sont ignorées.
 */
export function writeTranslations(root, story, fieldsByLang) {
  const slug = localizedSlug(story);
  const written = [];
  for (const [lang, fields] of Object.entries(fieldsByLang)) {
    if (!TRANSLATE_LANGS.includes(lang) || !fields) continue;
    const dir = path.join(root, 'src/news/localized', lang);
    ensureDir(dir);
    const file = path.join(dir, `${slug}.js`);
    ensureDir(path.dirname(file));
    const body = `// Traduction ${lang} de l’article /news/${slug} — générée par \`npm run news:translate\`.\n// Ne pas éditer à la main : relancer la commande.\nconst fields = ${JSON.stringify(fields, null, 2)};\nexport default fields;\n`;
    fs.writeFileSync(file, body);
    written.push(path.relative(root, file));
  }
  return written;
}

/**
 * Régénère `<lang>/index.js` — les métadonnées de liste — à partir des fichiers
 * de corps présents sur le disque. Source de vérité : le contenu des fichiers,
 * jamais un index tenu à la main.
 */
export function regenerateLocalizedIndex(root, lang) {
  const dir = path.join(root, 'src/news/localized', lang);
  const listings = {};
  if (fs.existsSync(dir)) {
    const walk = (current, prefix = '') => {
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const full = path.join(current, entry.name);
        // `media/` porte les phrases des blocs vidéo (note, crédit, mention
        // d'absence), pas un article : aucun listing à en tirer.
        if (entry.isDirectory()) {
          if (prefix === '' && entry.name === 'media') continue;
          walk(full, `${prefix}${entry.name}/`);
          continue;
        }
        if (!entry.name.endsWith('.js') || entry.name === 'index.js') continue;
        const slug = `${prefix}${entry.name.replace(/\.js$/, '')}`;
        try {
          const source = fs.readFileSync(full, 'utf8');
          const match = source.match(/const fields = (\{[\s\S]*?\});\s*\nexport default/);
          if (!match) continue;
          const fields = JSON.parse(match[1]);
          // Un fichier de `media/` (protégé plus haut) ou d'un autre format ne
          // décrit pas un article : on ne crée pas de listing fantôme.
          if (typeof fields?.title !== 'string' || !fields.title.trim()) continue;
          const isReview = slug.startsWith('reviews/');
          const entryFields = {};
          const listingFields = isReview ? REVIEW_LISTING_FIELDS : ['title', 'accent', 'dek', 'imageAlt', 'category', 'readTime'];
          for (const key of listingFields) {
            // Dans un test, le résumé de carte est distinct du chapô du corps.
            const value = isReview && key === 'dek' ? fields.excerpt : fields[key];
            if (typeof value === 'string' && value.trim()) entryFields[key] = value;
          }
          listings[isReview ? `/${slug}` : `/news/${slug}`] = entryFields;
        } catch (error) {
          console.warn(`  ⚠️ traduction illisible (${lang}/${slug}) : ${error.message}`);
        }
      }
    };
    walk(dir);
  }
  // Ordre stable : les diffs Git restent lisibles d’un run à l’autre.
  const sorted = Object.fromEntries(Object.entries(listings).sort(([a], [b]) => a.localeCompare(b)));
  const file = path.join(dir, 'index.js');
  ensureDir(dir);
  const body = `// Traductions ${lang} — métadonnées de liste (titre, chapô) de chaque article.\n// Fichier généré par \`npm run news:translate\` : ne pas éditer à la main. Le\n// corps complet de chaque article vit dans ./<slug>.js et n’est chargé qu’à son\n// ouverture.\nexport const listings = ${JSON.stringify(sorted, null, 2)};\nexport default listings;\n`;
  fs.writeFileSync(file, body);
  return Object.keys(sorted).length;
}

/** Compte les articles déjà traduits sur le disque, pour une langue. */
export function countLocalized(root, lang) {
  const dir = path.join(root, 'src/news/localized', lang);
  if (!fs.existsSync(dir)) return 0;
  let count = 0;
  const walk = (current, depth = 0) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      // `media/` n'est pas un article (voir regenerateLocalizedIndex).
      if (entry.isDirectory()) {
        if (depth === 0 && entry.name === 'media') continue;
        walk(path.join(current, entry.name), depth + 1);
        continue;
      }
      if (entry.name.endsWith('.js') && entry.name !== 'index.js') count += 1;
    }
  };
  walk(dir);
  return count;
}

/** Vrai si l’article a déjà sa traduction dans cette langue. */
export function hasTranslation(root, story, lang) {
  const file = path.join(root, 'src/news/localized', lang, `${localizedSlug(story)}.js`);
  return fs.existsSync(file);
}
