import React, { useCallback, useRef, useState } from 'react';
import '../written-review.css';
import { Link } from 'react-router-dom';
import { getTest, scoreTier, scoreLabel } from '../reviewsData';
import { useLanguage } from '../i18n/LanguageContext';
import { useArticleListingsReady } from '../news/localized/useLocalizedArticle';
import { localizeReviewFeature } from '../news/localized/reviews';
import { reviewCopy } from '../reviewCopy';
import VideoModal from '../components/VideoModal';
import VideoReviewCard from '../components/VideoReviewCard';
import FeaturedVideoReview from '../components/FeaturedVideoReview';
import FeaturedWrittenReview from '../components/FeaturedWrittenReview';
import { youTubeEmbedUrl } from '../lib/videoPlayback';

function Arrow(){ return <span aria-hidden="true">↗</span>; }

// Dossier « écran » de la page Tests — partenariat TCL, copy propre à la page.
const tclFeature = {
  fr: { meta: 'PARTENAIRE ÉCRAN · TCL', eyebrow: 'AVEC TCL', titleA: 'AYA NGAMEW,', titleB: 'SUR GRAND ÉCRAN.', text: 'Let’s Play teste l’expérience Aya Ngamew avec le téléviseur TCL C6K QD-Mini LED. Une session consacrée au jeu, à l’image et à ce que la technologie change réellement manette en main.', watch: 'REGARDER LA VIDÉO', title: 'Let’s Play Aya Ngamew Experience with TCL C6K QD-MiniLED' },
  en: { meta: 'DISPLAY PARTNER · TCL', eyebrow: 'WITH TCL', titleA: 'AYA NGAMEW,', titleB: 'ON THE BIG SCREEN.', text: 'Let’s Play explores the Aya Ngamew experience with the TCL C6K QD-Mini LED TV — a session about the game, the picture and what display technology changes in actual play.', watch: 'WATCH THE VIDEO', title: 'Let’s Play Aya Ngamew Experience with TCL C6K QD-MiniLED' },
  ar: { meta: 'شريك الشاشة · TCL', eyebrow: 'مع TCL', titleA: 'AYA NGAMEW،', titleB: 'على الشاشة الكبيرة.', text: 'تستكشف Let’s Play تجربة Aya Ngamew مع تلفزيون TCL C6K QD-Mini LED، في جلسة عن اللعبة والصورة وما تضيفه تقنية العرض أثناء اللعب.', watch: 'شاهد الفيديو', title: 'Let’s Play Aya Ngamew Experience with TCL C6K QD-MiniLED' },
};

// Reels YouTube Shorts — page /reviews : 4 cartes 9:16
// https://www.youtube.com/shorts/a09GGX9YN6U
// https://www.youtube.com/shorts/Qlg19ADG-DE
// https://www.youtube.com/shorts/s4pqYSfL8oU
// https://www.youtube.com/shorts/ZA_LYwNCpp0
const reels = [
  { id: 'a09GGX9YN6U', label: 'REEL 01' },
  { id: 'Qlg19ADG-DE', label: 'REEL 02' },
  { id: 's4pqYSfL8oU', label: 'REEL 03' },
  { id: 'ZA_LYwNCpp0', label: 'REEL 04' },
];

// Short review YouTube — le test en 90 s de Black Flag Resynced,
// intégré avec son idée retranscrite en points et la note donnée
// dans la vidéo (8.5/10).
// https://www.youtube.com/shorts/WpurJcfnHHs
const shortReviewVideo = {
  id: 'WpurJcfnHHs',
  href: 'https://www.youtube.com/shorts/WpurJcfnHHs',
  title: 'Assassin’s Creed Black Flag Resynced — Let’s Play',
  score: 8.5,
};

// Review complète distincte du Short ci-dessus. La note et le contexte PS5
// sont ceux indiqués dans la description de la vidéo Let’s Play Official.
const blackFlagReview = {
  kind: 'video',
  slug: 'black-flag-resynced-video',
  name: 'Assassin’s Creed Black Flag Resynced',
  video: { id: '0e5yXxfchLA', channel: 'Let’s Play Official' },
  score: 8.5,
  platform: 'PS5',
  duration: '9:39',
  description: {
    fr: 'Graphismes, combats navals et exploration : retrouve le test complet en vidéo.',
    en: 'Graphics, naval combat and exploration: watch the full video review.',
    ar: 'الرسوم والمعارك البحرية والاستكشاف: شاهد المراجعة الكاملة بالفيديو.',
  },
};

// Dernier test vidéo éditorialisé : une bande-annonce d'un test écrit plus
// récent ne remplace pas la review. Le bandeau garde le lien vers le test écrit.
const featuredVideoReview = getTest('rayman-legends-retold');

// Sélection éditoriale : le test écrit et le test vidéo à la une ne sont
// pas répétés dans la grille.
const featuredWrittenSlug = 'gta-6-technique';
const reviewFeatures = [
  {
    slug: 'gta-6-technique',
    kicker: 'ROCKSTAR GAMES · TEST TECHNIQUE',
    credit: 'ROCKSTAR GAMES',
    detail: 'PS5 STANDARD · TV OLED 55″',
    scoreScope: 'Note du jeu',
  },
  {
    slug: 'zelda-ocarina-of-time-remake',
    kicker: 'NINTENDO · ACTION-AVENTURE',
    credit: 'NINTENDO',
    detail: 'NINTENDO SWITCH 2',
    scoreScope: 'Note du jeu',
  },
  {
    slug: 'rayman-legends-retold',
    kicker: 'UBISOFT · PLATEFORME',
    credit: 'UBISOFT',
    detail: 'SOLO · COOP LOCALE DE 1 À 4 JOUEURS',
    scoreScope: 'Note du jeu',
  },
  {
    slug: 'phantom-blade-zero',
    kicker: 'S-GAME · ACTION-RPG SOLO',
    credit: 'S-GAME · PLAYSTATION',
    detail: 'AVENTURE SOLO · PC & PS5',
    scoreScope: 'Note du jeu',
  },
  {
    slug: 'ace-combat-8-wings-of-theve',
    kicker: 'WINGS OF THEVE · SOLO & ONLINE',
    credit: 'BANDAI NAMCO',
    detail: 'CAMPAGNE · ENV. 30 MISSIONS',
    scoreScope: 'Note du jeu',
  },
  {
    slug: 'call-of-duty-modern-warfare-4',
    kicker: 'CALL OF DUTY · CAMPAGNE SOLO',
    credit: 'ACTIVISION',
    detail: 'TESTÉ SUR PC · ENV. 9 H',
    scoreScope: 'Note de la campagne',
  },
  blackFlagReview,
];

// Palier de la note → libellé affiché à côté du score.
const shortTierLabel = (tier, labels) => (
  tier === 'is-hit' ? labels.tierHit : tier === 'is-good' ? labels.tierGood : labels.tierMid
);

export default function Reviews(){
  const { t, lang } = useLanguage();
  const c = t.reviews.article;
  const d = t.reviews.dossiers;
  const sr = t.reviews.shortReview;
  const written = reviewCopy(lang);
  const listingsReady = useArticleListingsReady(lang);
  const availableReviews = reviewFeatures.flatMap((feature) => {
    if (feature.kind === 'video') return [feature];
    const review = getTest(feature.slug);
    if (!review || (featuredVideoReview?.reviewVideo && feature.slug === featuredVideoReview.slug)) return [];
    // Un test sans traduction garde sa carte en français (bandeau affiché sur
    // la page du test) : la liste ne perd jamais une entrée.
    return [localizeReviewFeature(feature, review, lang) || { ...feature, review }];
  });
  const featuredWrittenReview = availableReviews.find((feature) => feature.slug === featuredWrittenSlug);
  const featuredReviews = availableReviews.filter((feature) => feature.slug !== featuredWrittenReview?.slug);
  const latestWrittenReview = availableReviews.find((feature) => feature.review)?.review;
  const tcl = tclFeature[lang] || tclFeature.fr;
  const [player, setPlayer] = useState(null);
  const videoTriggerRef = useRef(null);
  const openVideo = (event, test) => {
    videoTriggerRef.current = event.currentTarget;
    setPlayer(test);
  };
  const closeVideo = useCallback(() => setPlayer(null), []);

  // Les deux dossiers à la une de la page Tests, réunis dans une seule section
  // placée sous la grille des tests. Le dossier TCL garde sa copy locale, le
  // dossier Black Flag réutilise les textes déjà traduits de `t.dossiers`.
  const featuredDossiers = [
    {
      id: 'tcl-c6k',
      video: '-kgkZrP5LrI',
      href: 'https://youtu.be/-kgkZrP5LrI',
      meta: tcl.meta,
      eyebrow: tcl.eyebrow,
      titleA: tcl.titleA,
      titleB: tcl.titleB,
      text: tcl.text,
      watch: tcl.watch,
      title: tcl.title,
    },
    {
      id: 'black-flag',
      video: blackFlagReview.video.id,
      href: `https://youtu.be/${blackFlagReview.video.id}`,
      meta: t.dossiers.featuredLabel2,
      eyebrow: t.dossiers.featuredEyebrow,
      titleA: t.dossiers.featuredH2a,
      titleB: t.dossiers.featuredH2b,
      text: t.dossiers.featuredText,
      watch: t.dossiers.watchYoutube,
      title: 'Black Flag Review',
    },
  ];

  return (
    <>
      {/* GTA 6 ouvre la page, puis viennent le test vidéo et les autres reviews. */}
      {(featuredWrittenReview || featuredVideoReview?.reviewVideo || featuredReviews.length > 0) && (
        <section className="written-review-section wrap" id="test-a-la-une" data-reveal>
          <div className="written-review-heading">
            <p className="eyebrow"><span className="live-dot" /> {written.eyebrow}</p>
            <h1>{written.title} <em>{written.titleAccent}</em></h1>
          </div>
          <FeaturedWrittenReview feature={featuredWrittenReview} />
          <FeaturedVideoReview featuredReview={featuredVideoReview} />
          {featuredReviews.length > 0 && (
            <>
              <div className="section-label written-review-list-label"><span><b>{written.list}</b> / {written.featured}</span>{latestWrittenReview && <span>{written.latest}{latestWrittenReview.date && ` · ${latestWrittenReview.date}`}</span>}</div>
              <div className="written-review-list">
                {featuredReviews.map((feature) => {
                  const { slug, review, kicker, credit, detail, scoreScope } = feature;
                  if (feature.kind === 'video') {
                    return <VideoReviewCard key={slug} review={feature} onPlay={(event) => openVideo(event, feature)} />;
                  }
                  return review ? (
                    <article className="written-review-card" key={slug}>
                      <Link className="written-review-link" to={review.route}>
                        <div className="written-review-image">
                          <img src={review.image} alt={review.alt} style={review.imagePosition ? { objectPosition: review.imagePosition } : undefined} />
                          <span className="written-review-image-credit">{written.officialVisual} · {credit}</span>
                          {Number.isFinite(review.score) && (
                            <span className="written-review-score" aria-label={`${review.localized ? scoreScope : scoreScope === 'Note du jeu' ? written.gameScore : written.campaignScore} : ${scoreLabel(review.score, lang)} ${written.outOfTen}`}>
                              <small>{written.ourScore}</small>
                              <strong>{scoreLabel(review.score, lang)}<i>/10</i></strong>
                            </span>
                          )}
                        </div>
                        <div className="written-review-copy">
                          <span className="written-review-kicker">{kicker}</span>
                          <h2>{review.headingName}</h2>
                          <p>{review.excerpt}</p>
                          <div className="written-review-meta">
                            <span>{review.byline}</span>
                            <span>{detail} · {review.readTime} {written.readLabel}</span>
                          </div>
                          <span className="written-review-read">{written.read} <Arrow /></span>
                        </div>
                      </Link>
                    </article>
                  ) : (
                    <article className="written-review-card written-review-pending" key={slug} role="status" aria-busy={!listingsReady}>
                      {listingsReady ? written.unavailable : written.loading}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>
      )}

      {/* Short review : le test en 90 s, transcrit, avec la note. */}
      <section className="short-review-section wrap" id="short-review" data-reveal>
        <div className="section-label"><span>{sr.label1}</span><span>{sr.label2}</span></div>
        <div className="short-review-head">
          <div>
            <p className="eyebrow"><span className="live-dot" /> {sr.eyebrow}</p>
            <h2>{sr.h2a}<br/><em>{sr.h2b}</em></h2>
          </div>
        </div>
        <div className="short-review-grid">
          <div className="short-review-copy">
            <span className="short-review-meta">{sr.meta}</span>
            <p className="short-review-kicker">{sr.kicker}</p>
            <ul className="short-review-points">
              {sr.points.map((point) => (
                <li key={point.lead}><strong>{point.lead}</strong> {point.body}</li>
              ))}
            </ul>
          </div>
          <div className="short-review-player hud-frame">
            <iframe src={youTubeEmbedUrl(shortReviewVideo.id)} title={shortReviewVideo.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
          </div>
          <aside className="short-review-verdict">
            <div className={`short-review-score tier-${scoreTier(shortReviewVideo.score)}`}>
              <div className="short-review-score-top">
                <span className="short-review-score-kicker">{sr.scoreKicker}</span>
                <span className="short-review-score-tier">{shortTierLabel(scoreTier(shortReviewVideo.score), sr)}</span>
              </div>
              <div className="short-review-score-main">
                <span className="short-review-score-value">{scoreLabel(shortReviewVideo.score, lang)}</span>
                <span className="short-review-score-max">/10</span>
              </div>
              <div className="short-review-score-bar"><i style={{ width: `${shortReviewVideo.score * 10}%` }} /></div>
              <div className="short-review-summary">
                <span className="short-review-summary-kicker">{sr.summaryKicker}</span>
                <p>{sr.summary}</p>
              </div>
            </div>
            <a className="arrow-link" href={shortReviewVideo.href} target="_blank" rel="noreferrer">{sr.watch} <Arrow/></a>
          </aside>
        </div>
      </section>

      <section className="featured-dossiers wrap" id="dossiers-tests" data-reveal>
        <div className="section-label"><span>{d.label1}</span><span>{d.label2}</span></div>
        <div className="featured-dossiers-head">
          <div>
            <p className="eyebrow"><span className="live-dot" /> {d.eyebrow}</p>
            <h2>{d.h2a}<br/><em>{d.h2b}</em></h2>
          </div>
          <Link className="arrow-link" to="/dossiers">{d.seeAll} <Arrow/></Link>
        </div>
        <div className="featured-dossiers-grid">
          {featuredDossiers.map((dossier) => (
            <article className="featured-dossier" id={dossier.id} key={dossier.id}>
              <div className="featured-dossier-player hud-frame">
                <iframe src={youTubeEmbedUrl(dossier.video)} title={dossier.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
              </div>
              <div className="featured-dossier-copy">
                <span className="featured-dossier-meta">{dossier.meta}</span>
                <p className="eyebrow"><span className="live-dot" /> {dossier.eyebrow}</p>
                <h3>{dossier.titleA}<br/><em>{dossier.titleB}</em></h3>
                <p>{dossier.text}</p>
                <a className="arrow-link" href={dossier.href} target="_blank" rel="noreferrer">{dossier.watch} <Arrow/></a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="reels-section wrap" id="reels-tests" data-reveal>
        <div className="section-label"><span>{t.reviews.reels.label1}</span><span>{t.reviews.reels.label2}</span></div>
        <div className="reels-head">
          <div>
            <p className="eyebrow"><span className="live-dot" /> {t.reviews.reels.eyebrow}</p>
            <h2>{t.reviews.reels.h2a}<br /><em>{t.reviews.reels.h2b}</em></h2>
          </div>
          <a className="arrow-link" href="https://www.youtube.com/@letsplay.officiel/shorts" target="_blank" rel="noreferrer">{t.reviews.reels.seeAll} <Arrow /></a>
        </div>
        <div className="reels-grid">
          {reels.map((reel) => (
            <div className="reel-card hud-frame" key={reel.id}>
              <iframe src={youTubeEmbedUrl(reel.id)} title={`${reel.label} — Let’s Play`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
              <a className="reel-label" href={`https://www.youtube.com/shorts/${reel.id}`} target="_blank" rel="noreferrer">{reel.label} <Arrow /></a>
            </div>
          ))}
        </div>
      </section>

      {player && player.video && (
        <VideoModal
          video={{ ...player.video, label: written.videoReview }}
          title={player.name}
          kicker={written.videoReview}
          watchLabel={c.watchOnYoutube}
          closeLabel={c.closeVideo}
          returnFocusRef={videoTriggerRef}
          onClose={closeVideo}
        />
      )}
    </>
  );
}
