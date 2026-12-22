import React from 'react';
import '../written-review.css';
import '../news-article.css';
import { Link, useParams } from 'react-router-dom';
import { getTest, scoreTier, scoreLabel, videoEmbedUrl, videoWatchUrl } from '../reviewsData';
import { useLanguage } from '../i18n/LanguageContext';
import { SITE_LANG } from '../i18n/languages.js';
import ArticleLanguageNotice from '../components/ArticleLanguageNotice';
import Comments from '../components/Comments';
import ReviewArticleContent from '../components/ReviewArticleContent';
import EditorialAttribution from '../components/EditorialAttribution';
import ReviewVideo from '../components/ReviewVideo';
import { getArticleGallery } from '../articleGalleries';
import { useLocalizedStory } from '../news/localized/useLocalizedArticle';
import { hasArticleBody } from '../news/localized/load.js';
import { localizeReview } from '../news/localized/reviews';
import { reviewCopy } from '../reviewCopy';
import NotFound from './NotFound';

function Arrow(){ return <span aria-hidden="true">↗</span>; }
function Check(){ return <span aria-hidden="true">✓</span>; }
function Cross(){ return <span aria-hidden="true">–</span>; }

function OfficialVideo({ review, copy }) {
  // Certaines vidéos d'archives ont été publiées par la presse, et non par
  // l'éditeur : conserver la chaîne sans les étiqueter « vidéo officielle ».
  const badge = ['IGN', 'GameTrailers', 'GameSpot'].includes(review.video.channel) ? copy.videoShort : copy.videoKicker;
  return (
    <figure className="article-video article-video--trailer">
      <div className="article-video-frame hud-frame">
        <iframe
          src={videoEmbedUrl(review.video.id)}
          title={`${review.name} — ${review.video.label} (${review.video.channel})`}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      <figcaption>
        <span className="article-video-badge"><span className="live-dot" /> {badge}</span>
        <strong className="article-video-title">{review.name}</strong>
        <em className="article-video-sub">{review.video.label} · {review.video.channel}</em>
        <a className="arrow-link" href={videoWatchUrl(review.video.id)} target="_blank" rel="noreferrer">{copy.watchOnYoutube} <Arrow/></a>
      </figcaption>
    </figure>
  );
}

const COVER_NAMES = {
  'gta-6-technique': 'GTA 6',
  'zelda-ocarina-of-time-remake': 'OCARINA OF TIME',
  'rayman-legends-retold': 'RAYMAN RETOLD',
  'phantom-blade-zero': 'PHANTOM BLADE ZERO',
  'ace-combat-8-wings-of-theve': 'ACE COMBAT 8',
  'call-of-duty-modern-warfare-4': 'MODERN WARFARE 4',
  wolverine: 'WOLVERINE',
  orbitals: 'ORBITALS',
  'zero-company': 'ZERO COMPANY',
  onimusha: 'ONIMUSHA',
  dawnwalker: 'DAWNWALKER',
  'boomerang-x': 'BOOMERANG X',
  resonance: 'RESONANCE',
  duskfade: 'DUSKFADE',
  'metal-gear-solid-vol2': 'MGS VOL. 2',
  'marvel-tokon': 'MARVEL TŌKON',
};

export default function TestArticle(){
  const { slug } = useParams();
  const original = getTest(slug);
  const { t, lang, pending, setLang } = useLanguage();
  // Le même chargeur paresseux que les articles d'actualité enregistre le
  // corps du test. Un test pas encore traduit s'affiche en français, avec la
  // mention « Version française » — jamais un écran d'attente définitif.
  const { loading } = useLocalizedStory(original?.localized ? original : null, lang);
  if (!original) return <NotFound />;
  const c = t.reviews.article;
  const written = reviewCopy(lang);
  const a = localizeReview(original, lang);
  // Un test sans fichier de traduction n’attend rien : il s’affiche tout de
  // suite en français, avec le bandeau. Seul un test réellement traduit attend
  // le chargement de son corps.
  const hasBody = Boolean(original.localized) && hasArticleBody(original.route, lang);
  const waiting = hasBody && (loading || pending);
  if (!a) return (
    <main className="review-translation-status wrap" role="status" aria-live="polite" aria-busy={waiting}>
      <p>{waiting ? written.loading : written.unavailable}</p>
      <Link className="arrow-link" to="/reviews">{written.review} <Arrow /></Link>
    </main>
  );
  const hasScore = Number.isFinite(a.score);
  const tier = hasScore ? scoreTier(a.score) : null;
  const gallery = getArticleGallery(a.galleryKey || slug, a.contentLang || lang);

  return <>
    {a.contentLang !== undefined ? (
      <div className="wrap">
        <ArticleLanguageNotice
          translated={a.translated}
          // Si le contenu affiché est déjà dans la langue demandée, il ne fait
          // pas semblant d’attendre : le bandeau annonce ce qui est à l’écran.
          state={waiting ? 'loading' : 'ready'}
          onReadOriginal={() => setLang(SITE_LANG)}
        />
      </div>
    ) : null}
    <section className="article-hero wrap" data-review-slug={a.slug}>
      <div className="section-label">
        <span><b>{written.review}</b> / {a.genre}</span>
        <span>{[a.dateLong, a.studio.split(' · ')[0]].filter(Boolean).join(' · ')}</span>
      </div>
      <div className={`article-heading${a.compactHeading ? ' article-heading-compact' : ''}${a.tightHeading ? ' article-heading-tight' : ''}`}>
        <div>
          <p className="eyebrow"><span className="live-dot" /> {a.eyebrow}</p>
          <h1>{a.headingName || a.name}<br/><em>{a.accent}</em></h1>
          <p className="article-dek">{a.dek}</p>
          <div className="article-byline"><span>{a.byline || c.byline}</span><span>{a.readTime || 7} {c.readLabel}</span><span className="article-platforms">{a.platforms}</span></div>
        </div>
        <div className="article-cover hud-frame">
          <img src={a.coverImage || a.image} alt={a.coverImage ? a.coverAlt : a.alt} style={a.imagePosition ? { objectPosition: a.imagePosition } : undefined} />
          <div><small>{a.coverKicker}</small><strong>{COVER_NAMES[a.slug] || a.name}</strong>{a.imageCredit && <small className="review-hero-image-credit">{a.imageCredit}</small>}</div>
        </div>
      </div>
    </section>

    <main className="article-layout article-layout-test wrap">
      <article className="article-body">
        <p className="article-lead">{a.lead}</p>
        {a.sourceUrl && <EditorialAttribution text={reviewCopy(a.contentLang).sourceAttribution} label="ActuGaming" href={a.sourceUrl} />}

        {a.testContext && (
          <div className="review-test-context" role="note">
            <strong>{a.testContextLabel || 'CONDITIONS DU TEST'}</strong>
            <p>{a.testContext}</p>
            {a.testContextSource && <a href={a.testContextSource} target="_blank" rel="noreferrer">{a.testContextSourceLabel} <Arrow /></a>}
          </div>
        )}

        {a.reviewVideo && (
          <ReviewVideo
            key={a.slug}
            id="review-video"
            className="review-video--article"
            video={a.reviewVideo}
            name={a.name}
            poster={a.image}
            posterCredit={a.imageCredit}
          />
        )}
        {/* Si un test dispose aussi de sa propre review vidéo, sa bande-annonce
            reste accessible après le texte plutôt que d'empiler deux lecteurs. */}
        {a.video && !a.reviewVideo && <OfficialVideo review={a} copy={c} />}

        <ReviewArticleContent sections={a.sections} gallery={gallery} />

        {a.video && a.reviewVideo && <OfficialVideo review={a} copy={c} />}

        <div className="proscons">
          <div className="pc-col pc-pros">
            <h3><Check /> {c.pros}</h3>
            <ul>{a.pros.map((p, i) => <li key={i}>{p}</li>)}</ul>
          </div>
          <div className="pc-col pc-cons">
            <h3><Cross /> {c.cons}</h3>
            <ul>{a.cons.map((p, i) => <li key={i}>{p}</li>)}</ul>
          </div>
        </div>

        {a.verdictBody && (
          <section className="review-verdict-body">
            <h2>{c.verdict}</h2>
            <p>{a.verdictBody}</p>
          </section>
        )}

      </article>

      <aside className={`article-aside article-aside-test${hasScore ? '' : ' article-aside-test--unscored'}`}>
        {hasScore && (
          <div className={`review-score-card review-score-card-${tier}${a.verdictTitle ? '' : ' review-score-card--number-only'}`}>
            <span>{a.sourceUrl ? reviewCopy(a.contentLang).sourceScore : c.scoreLabel}</span>
            <strong>{scoreLabel(a.score, lang)}<i>/10</i></strong>
            {a.verdictTitle && <em>{a.verdictTitle}</em>}
          </div>
        )}
        <div className="aside-card aside-card-accent">
          <span className="aside-kicker">{a.sourceUrl ? reviewCopy(a.contentLang).sourceVerdict : c.verdict}{hasScore && !a.sourceUrl && ` · ${scoreLabel(a.score, lang)}/10`}</span>
          {a.verdictTitle && <strong>{a.verdictTitle}</strong>}
          <p>{a.verdictText}</p>
          <Link className="arrow-link" to="/reviews">{c.back} <Arrow/></Link>
        </div>
      </aside>
    </main>

    <Comments />

    <section className="cta wrap">
      <div>
        <p className="eyebrow"><span className="live-dot" /> {c.ctaEyebrow}</p>
        <h2>{c.ctaA}<br/><em>{c.ctaB}</em></h2>
      </div>
      <Link className="button button-yellow" to="/reviews">{c.backButton} <Arrow/></Link>
    </section>
  </>;
}
