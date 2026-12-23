import React, { useEffect, useMemo, useState } from 'react';
import '../news-article.css';
import { Link } from 'react-router-dom';
import { baseUrl as base } from '../data';
import RelatedStories from './RelatedStories';
import { subheadingComesFirst } from '../lib/subheadingOrder';
import Comments from './Comments';
import ArticleEngagement from './ArticleEngagement';
import { youTubeEmbedUrl } from '../lib/videoPlayback';
import { incrementArticleView, getArticleViews, normalizeArticleId, formatViews } from '../lib/articleViews';
import { inferSentimentForStory, sentimentMeta } from '../lib/articleSentiment';
// Langue de lecture : l'article est écrit en français puis traduit (voir
// src/news/localized/). `useLocalizedStory` remplace le contenu par sa
// traduction quand elle existe, et laisse le français sinon — avec un bandeau
// qui le dit franchement.
import { useLanguage } from '../i18n/LanguageContext';
import { SITE_LANG } from '../i18n/languages.js';
import { useLocalizedStory } from '../news/localized/useLocalizedArticle.js';
import { getTrailerTranslation } from '../articleTrailers.js';
import ArticleLanguageNotice from './ArticleLanguageNotice';
import SpoilerAlert from './SpoilerAlert';
import ArticleGallery from './ArticleGallery';
import ArticleTrailer from './ArticleTrailer';

// Images officielles : les URLs absolues (miniatures YouTube, Focus
// Features, Variety…) passent telles quelles ; les fichiers locaux du
// site prennent le préfixe du baseUrl.
const imageUrl = (image) => (/^https?:\/\//i.test(image) ? image : `${base}${image}`);

function Arrow(){ return <span aria-hidden="true">↗</span>; }

// Remplace `{n}`, `{language}`… dans un libellé traduit.
function fillText(template, values) {
  return String(template || '').replace(/\{(\w+)\}/g, (match, key) => (values[key] ?? match));
}

/**
 * Affichage d'une actu. Ce composant ne connaît que l'article ouvert : ne pas
 * y importer d'édition (`src/news/daily/`) ni de registre complet, sinon chaque
 * lecteur téléchargerait de nouveau toutes les archives.
 *
 * `data` vient de `articleData()` dans `src/pages/CurrentNews.jsx`.
 */
export default function ArticleView({ articleKey: key, data }) {
  const { lang, t, setLang } = useLanguage();
  const baseStory = useMemo(() => ({ ...data.story, to: `/news/${key}` }), [data, key]);
  const localized = useLocalizedStory(baseStory, lang);
  const { story } = localized;
  const subheadingFirst = subheadingComesFirst(key);
  const { footerSource } = data;
  const articleId = `/news/${key}`;
  // Libellés d'article : traduction de l'interface, jamais codés en dur.
  const copy = t?.article || {};
  const sentimentId = inferSentimentForStory(story);
  const meta = { ...sentimentMeta(sentimentId), label: copy.sentiment?.[sentimentId] || sentimentMeta(sentimentId).label };
  const gallery = data.galleries[lang] || data.galleries[SITE_LANG] || null;
  // Bandes-annonces et teasers officiels des actus cinéma : la liste vit dans
  // src/articleTrailers.js, comme les galeries de captures. Une actu sans
  // vidéo officielle rend la mention « aucune bande-annonce » plutôt qu'un
  // bloc vide.
  // Bande-annonce : les libellés d'interface viennent du dictionnaire, les
  // phrases éditoriales (note, crédit, mention d'absence) de la traduction de
  // l'article. Sans traduction, la version française reste affichée.
  const rawTrailer = data.trailer;
  const trailerCopy = rawTrailer && lang !== SITE_LANG ? getTrailerTranslation(key, lang) : null;
  const trailer = rawTrailer && trailerCopy
    ? {
      ...rawTrailer,
      ...trailerCopy,
      // `items` porte la note sous le lecteur : on garde l'identifiant, le
      // genre et la chaîne de l'original, et on ne remplace que le texte.
      items: rawTrailer.items?.map((item, index) => ({
        ...item,
        ...(trailerCopy.items?.[index] || {}),
      })),
    }
    : rawTrailer;
  const [views, setViews] = useState(null);

  useEffect(() => {
    let cancelled = false;
    // Incrément global (anti-spam 30 min par navigateur) + lecture du total
    incrementArticleView(articleId).catch(() => {});
    getArticleViews([articleId]).then((map) => {
      if (!cancelled) setViews(map[normalizeArticleId(articleId)] ?? null);
    });
    // Rafraîchit le total après l'incrément (le RPC retourne déjà la valeur,
    // mais on relit pour couvrir le fallback local).
    const t = setTimeout(() => {
      getArticleViews([articleId]).then((map) => {
        if (!cancelled) setViews(map[normalizeArticleId(articleId)] ?? null);
      });
    }, 900);
    return () => { cancelled = true; clearTimeout(t); };
  }, [articleId]);

  return <>
    <section className="article-hero wrap"><div className="section-label"><span>{copy.label}</span><span>{story.date} · {story.category}</span></div><div className="article-heading"><div><p className="eyebrow"><span className="live-dot" /> {story.auto ? copy.eyebrowAuto : copy.eyebrowRewritten}</p><h1>{story.title}<br/><em>{story.accent}</em></h1><p className="article-dek">{story.dek}</p><div className="article-byline"><span>LET’S PLAY</span><span>{story.readTime || copy.readTime}</span>{views != null && <span className="article-views-inline"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" width="14" height="14"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" /><circle cx="12" cy="12" r="3.2" /></svg> {fillText(copy.views, { n: formatViews(views) })}</span>}<span className={`article-sentiment-inline ${meta.color}`} title={meta.label}>{meta.emoji} {meta.label}</span></div></div><div className="article-cover hud-frame"><img src={imageUrl(story.thumbnail || story.image)} alt={story.imageAlt} onError={(event) => { if (story.fallbackImage && event.currentTarget.dataset.thumbFallback !== 'true') { event.currentTarget.dataset.thumbFallback = 'true'; event.currentTarget.src = imageUrl(story.fallbackImage); } }} /><div><small>{story.category}</small><strong>{story.cover}</strong></div><span className={`news-sentiment ${meta.color}`} style={{ top: 12, right: 12 }} aria-label={meta.label} title={meta.label}>{meta.emoji}</span>{views != null && <span className="news-views" style={{ left: 12, bottom: 12 }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" /><circle cx="12" cy="12" r="3.2" /></svg>{formatViews(views)}</span>}</div></div></section>
    <main className="article-layout wrap">
      <article className="article-body">
        <ArticleLanguageNotice
          translated={localized.translated}
          state={localized.loading ? 'loading' : 'ready'}
          onReadOriginal={() => setLang(SITE_LANG)}
        />
        <p className="article-lead">{story.lead}</p>
        {story.intro ? <p>{story.intro}</p> : null}
        {trailer ? <ArticleTrailer {...trailer} /> : null}
        {story.video ? <section className="article-video"><div className="section-label"><span><b>{copy.video}</b> / {copy.official}</span><span>{story.category}</span></div><div className="article-video-frame"><iframe src={youTubeEmbedUrl(story.video)} title={story.videoTitle} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div><p className="article-source">{copy.officialVideo} : {story.videoTitle} · <a href={`https://www.youtube.com/watch?v=${story.video}`} target="_blank" rel="noreferrer">{copy.watchOnYouTube}</a></p></section> : null}

        <h2>{story.h2}</h2>
        <p>{story.p1}</p>

        {story.spoiler ? (
          <SpoilerAlert title={story.spoiler.title}>
            <p>{story.spoiler.content}</p>
          </SpoilerAlert>
        ) : null}

        {story.spoilers?.map((sp, i) => (
          <SpoilerAlert key={i} title={sp.title}>
            <p>{sp.content}</p>
          </SpoilerAlert>
        ))}

        {gallery ? <ArticleGallery {...gallery} /> : null}

        {story.quote ? <div className="article-pullquote"><span>“</span><p>{story.quote}</p><small>{story.quoteBy}</small></div> : null}
        {subheadingFirst && story.h2b ? <h2>{story.h2b}</h2> : null}
        {story.p2 ? <p>{story.p2}</p> : null}
        {!subheadingFirst && story.h2b ? <h2>{story.h2b}</h2> : null}
        {story.p3 ? <p>{story.p3}</p> : null}

        {story.spoiler2 ? (
          <SpoilerAlert title={story.spoiler2.title}>
            <p>{story.spoiler2.content}</p>
          </SpoilerAlert>
        ) : null}

        {story.p4 ? <p>{story.p4}</p> : null}

        {story.takeText ? <div className="article-endnote"><span className="live-dot" /><strong>{story.take}</strong><span>{story.takeText}</span></div> : null}
        {footerSource ? <p className="article-source"><a href={footerSource.href} target="_blank" rel="noreferrer">{copy.sourceOfficial || 'Consulter la source officielle'}</a></p> : null}
        {story.credit ? <p className="article-source">{story.credit}</p> : null}
      </article>

      <aside className="article-aside">
        <div className="aside-card aside-card-accent"><span className="aside-kicker">{copy.alsoRead}</span><strong>{copy.alsoReadTitle}</strong><p>{copy.alsoReadText}</p><Link className="arrow-link" to="/news">{copy.backToNews} <Arrow/></Link></div>
      </aside>
    </main>
    <RelatedStories listings={data.related} title={copy.alsoRead} />
    <ArticleEngagement articleId={`/news/${key}`} title={`${story.title} ${story.accent}`} />
    <Comments />
    <section className="cta wrap"><div><p className="eyebrow"><span className="live-dot" /> {copy.ctaEyebrow}</p><h2>{copy.ctaTitleA}<br/><em>{copy.ctaTitleB}</em></h2></div><Link className="button button-yellow" to="/news">{copy.ctaButton} <Arrow/></Link></section>
  </>;
}
