import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { scoreLabel } from '../reviewsData';
import { reviewCopy } from '../reviewCopy';
import '../featured-written-review.css';

// Une mise en avant éditoriale réutilise les données et la traduction de la
// carte : titre, résumé, crédit, signature et note ne sont pas dupliqués.
export default function FeaturedWrittenReview({ feature }) {
  const { lang } = useLanguage();
  const copy = reviewCopy(lang);
  const { review, kicker, credit, detail, scoreScope } = feature || {};
  if (!review) return null;

  return (
    <article className="featured-written-review" data-review-slug={review.slug}>
      <Link className="featured-written-review-link" to={review.route}>
        <div className="featured-written-review-image">
          <img src={review.image} alt={review.alt} width="1600" height="900" loading="eager" fetchPriority="high" />
          <span className="featured-written-review-credit">{copy.officialVisual} · <bdi dir="ltr">© {credit}</bdi></span>
        </div>
        <div className="featured-written-review-copy">
          <span className="featured-written-review-kicker">{copy.featured} / {kicker}</span>
          <h2><bdi>{review.headingName}</bdi></h2>
          <p className="featured-written-review-accent">{review.accent}</p>
          <p className="featured-written-review-excerpt">{review.excerpt}</p>
          <div className="featured-written-review-meta">
            <span>{review.byline}</span>
            <span><span className="featured-written-review-detail">{detail} · </span>{review.readTime} {copy.readLabel}</span>
          </div>
          <div className="featured-written-review-bottom">
            {Number.isFinite(review.score) && (
              <span className="featured-written-review-score" aria-label={`${scoreScope} : ${scoreLabel(review.score, lang)} ${copy.outOfTen}`}>
                <small>{copy.ourScore}</small>
                <strong><bdi dir="ltr">{scoreLabel(review.score, lang)}<i>/10</i></bdi></strong>
              </span>
            )}
            <span className="featured-written-review-action">{copy.read} <span aria-hidden="true">↗</span></span>
          </div>
        </div>
      </Link>
    </article>
  );
}
