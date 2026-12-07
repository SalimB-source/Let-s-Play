import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../video-review-feature.css';
import { useLanguage } from '../i18n/LanguageContext';
import { getTest, scoreLabel } from '../reviewsData';
import { reviewCopy } from '../reviewCopy';
import ReviewVideo from './ReviewVideo';

// Dernier test vidéo éditorialisé : une bande-annonce d'un test écrit plus
// récent ne remplace pas la review. Le lien mène au test existant.
const featuredReview = getTest('rayman-legends-retold');

const copyByLanguage = {
  fr: {
    kicker: 'DERNIER TEST VIDÉO',
    description: 'Plateforme précise, niveaux musicaux et dragons : Chaft retrouve la magie de Rayman et partage son verdict.',
    byline: 'PAR CHAFT · RÉDACTEUR EN CHEF',
    score: 'NOTE DE CHAFT',
    read: 'LIRE LE TEST ÉCRIT',
  },
  en: {
    kicker: 'LATEST VIDEO REVIEW',
    description: 'Precise platforming, musical stages and dragons: Chaft rediscovers Rayman’s magic and shares his verdict.',
    byline: 'BY CHAFT · EDITOR-IN-CHIEF',
    score: 'CHAFT’S SCORE',
    read: 'READ THE WRITTEN REVIEW',
  },
  ar: {
    kicker: 'أحدث مراجعة بالفيديو',
    description: 'مراحل منصات دقيقة وموسيقية وتنانين: يستعيد شافت سحر رايمان ويشاركنا رأيه.',
    byline: 'بقلم شافت · رئيس التحرير',
    score: 'تقييم شافت',
    read: 'اقرأ المراجعة المكتوبة',
  },
};

export default function FeaturedVideoReview() {
  const { lang } = useLanguage();
  const copy = copyByLanguage[lang] || copyByLanguage.fr;
  const written = reviewCopy(lang);
  const [videoActivated, setVideoActivated] = useState(false);

  if (!featuredReview?.reviewVideo) return null;

  return (
    <section className={`video-review-feature${videoActivated ? ' is-activated' : ''}`} aria-labelledby="video-review-feature-title">
      <ReviewVideo
        className="video-review-feature-video"
        video={featuredReview.reviewVideo}
        name={featuredReview.name}
        poster={featuredReview.image}
        posterLoading="eager"
        posterCredit={`${written.officialVisual} · © UBISOFT`}
        onActivate={() => setVideoActivated(true)}
      />
      <div className="video-review-feature-copy">
        <span className="video-review-feature-kicker">{copy.kicker}</span>
        <h2 id="video-review-feature-title"><bdi dir="ltr">{featuredReview.name}</bdi></h2>
        <p>{copy.description}</p>
        <div className="video-review-feature-meta">
          <span>{copy.byline}</span>
          <span className="video-review-feature-score" aria-label={`${copy.score} : ${scoreLabel(featuredReview.score, lang)} ${written.outOfTen}`}>
            <small>{copy.score}</small> <bdi dir="ltr">{scoreLabel(featuredReview.score, lang)}/10</bdi>
          </span>
        </div>
        <Link className="video-review-feature-link" to={featuredReview.route}>{copy.read} <span aria-hidden="true">↗</span></Link>
      </div>
    </section>
  );
}
