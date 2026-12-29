import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { scoreLabel } from '../reviewsData';
import { reviewCopy } from '../reviewCopy';
import { youTubeWatchUrl } from '../lib/videoPlayback';
import VideoThumb from './VideoThumb';

// Carte vidéo dans la même grille que les tests écrits, sans créer d'article.
export default function VideoReviewCard({ review, onPlay }) {
  const { lang, t } = useLanguage();
  const copy = reviewCopy(lang);
  const score = scoreLabel(review.score, lang);
  // Sur téléphone, la carte compacte garde le nom et masque la fonction.
  const [author, role] = (review.byline[lang] || review.byline.fr).split(' · ');
  const playLabel = `${copy.videoPlay} — ${review.name}`;

  return (
    <article className="written-review-card video-review-card" id={review.slug}>
      <div className="written-review-image">
        <button className="video-review-card-poster" type="button" onClick={onPlay} aria-label={playLabel} aria-haspopup="dialog">
          <VideoThumb id={review.video.id} alt="" aria-hidden="true" />
          <span className="video-review-card-play" aria-hidden="true">▶</span>
        </button>
        <span className="written-review-image-credit"><bdi dir="ltr"><span className="written-review-credit-label">YouTube · </span>{review.video.channel}</bdi></span>
        <span className="written-review-score" aria-label={`${copy.gameScore} : ${score} ${copy.outOfTen}`}>
          <small>{copy.ourScore}</small>
          <strong><bdi dir="ltr">{score}<i>/10</i></bdi></strong>
        </span>
      </div>
      <div className="written-review-copy">
        <span className="written-review-kicker">{copy.videoReview}</span>
        <h2><bdi dir="ltr">{review.name}</bdi></h2>
        <p>{review.description[lang] || review.description.fr}</p>
        <div className="written-review-meta">
          <span>{author}{role && <span className="written-review-detail"> · {role}</span>}</span>
          <span><bdi dir="ltr">{review.platform} · {review.duration}</bdi></span>
        </div>
        <button className="written-review-read video-review-card-action" type="button" onClick={onPlay} aria-label={playLabel} aria-haspopup="dialog">
          {copy.videoPlay} <span aria-hidden="true">▶</span>
        </button>
        <a className="video-review-card-youtube" href={youTubeWatchUrl(review.video.id)} target="_blank" rel="noopener noreferrer">
          {t.reviews.article.watchOnYoutube} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  );
}
