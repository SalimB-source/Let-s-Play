import React from 'react';
import '../news-article.css';
import { Link } from 'react-router-dom';
import { baseUrl as base } from '../data';
import { getTest, videoEmbedUrl, videoWatchUrl } from '../reviewsData';
import { useLanguage } from '../i18n/LanguageContext';
import Comments from '../components/Comments';
import ReviewArticleContent from '../components/ReviewArticleContent';
import EditorialAttribution from '../components/EditorialAttribution';
import { getArticleGallery } from '../articleGalleries';

function Arrow(){ return <span aria-hidden="true">↗</span>; }

// Synthèse des premiers avis, distincte d'un test personnel.
export default function Onimusha(){
  const { t, lang } = useLanguage();
  const a = t.reviews.onimusha;
  const c = t.reviews.article;
  const review = getTest('onimusha');
  const video = review?.video;
  const videoKind = video?.channel === 'IGN' ? c.videoShort : c.videoKicker;
  const gallery = getArticleGallery('onimusha', lang);
  const sections = [
    { ps: [a.intro] },
    { h2: a.h2a, ps: [a.p1], pull: { text: a.quote, by: a.quoteBy.replace(/^—\s*/, '') } },
    { ps: [a.p2] },
    { h2: a.h2b, ps: [a.p3, a.p4] },
  ];
  return <>
    <section className="article-hero wrap">
      <div className="section-label"><span><b>{a.label.split(' / ')[0]}</b> / {a.label.split(' / ')[1]}</span><span>{a.date}</span></div>
      <div className="article-heading">
        <div><p className="eyebrow"><span className="live-dot" /> {a.eyebrow}</p><h1>{a.title}<br/><em>{a.titleAccent}</em></h1><p className="article-dek">{a.dek}</p><div className="article-byline"><span>{a.byline}</span><span>{a.readTime}</span></div></div>
        <div className="article-cover hud-frame"><img src={`${base}onimusha-review.jpg`} alt={a.coverAlt} /><div><small>{a.coverKicker}</small><strong>ONIMUSHA</strong></div></div>
      </div>
    </section>
    <main className="article-layout article-layout-test wrap">
      <article className="article-body">
        <p className="article-lead">{a.lead}</p>
        <EditorialAttribution text={a.sourceDetail} label="Instant Gaming" href={review.roundupSourceUrl} />
        {video && (
          <figure className="article-video">
            <div className="article-video-frame hud-frame"><iframe src={videoEmbedUrl(video.id)} title={`ONIMUSHA: WAY OF THE SWORD — ${videoKind} (${video.channel})`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>
            <figcaption><span className="article-video-badge"><span className="live-dot" /> {videoKind}</span><strong className="article-video-title">ONIMUSHA: WAY OF THE SWORD</strong><em className="article-video-sub">{a.videoLabel} · {video.channel}</em><a className="arrow-link" href={videoWatchUrl(video.id)} target="_blank" rel="noreferrer">{c.watchOnYoutube} <Arrow/></a></figcaption>
          </figure>
        )}
        <ReviewArticleContent sections={sections} gallery={gallery} />
      </article>
      <aside className="article-aside article-aside-test">
        <div className="review-score-card"><span>{a.take}</span><strong>{a.score}</strong><em>{a.takeText}</em></div>
        <div className="aside-card aside-card-accent"><span className="aside-kicker">{a.next}</span><strong>{a.nextTitle}</strong><p>{a.nextText}</p><Link className="arrow-link" to="/reviews">{a.back} <Arrow/></Link></div>
      </aside>
    </main>
    <Comments />
    <section className="cta wrap"><div><p className="eyebrow"><span className="live-dot" /> {a.ctaEyebrow}</p><h2>{a.ctaA}<br/><em>{a.ctaB}</em></h2></div><Link className="button button-yellow" to="/reviews">{a.backButton} <Arrow/></Link></section>
  </>;
}
