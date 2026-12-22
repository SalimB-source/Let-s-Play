import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { baseUrl as base } from '../data';
import { useLanguage } from '../i18n/LanguageContext';
import { useLocalizedListings } from '../news/localized/useLocalizedArticle.js';
import PartnersSection from '../components/PartnersSection';
import HomeAlbumPlaylist from '../components/HomeAlbumPlaylist';
import { youTubeEmbedUrl } from '../lib/videoPlayback';
import NewsCard from '../components/NewsCard';
import VideoThumb from '../components/VideoThumb';
import { confirmedLiveVideoId, scrollToHomeLive } from '../lib/homeLive';
import '../home-live.css';
import ScrollAutoplayVideo from '../components/ScrollAutoplayVideo';
import { Arrow } from '../components/Arrow';
import { AwaitedBand, clockOffset } from '../components/ReleasesCalendar';
import { dailyNewsListing, editionDate } from '../news/daily/2026-12-22';
import { HERO_SLIDE_MS, heroFallbackImage, heroSlides } from '../theme/homeHero';

// Le seul morceau de l'accueil qui a besoin du catalogue des quizz (226 ko) :
// il se charge à la demande, plus bas dans la page (voir HomeQuizBand.jsx).
const HomeQuizBand = lazy(() => import('./HomeQuizBand'));

// Le paramètre d'URL `?at=` (horloge simulée du bandeau « le plus attendu »)
// est partagé avec la page calendrier complet via clockOffset().
const CLOCK_OFFSET = clockOffset();


const reels = [
  { id: '91eqLm2Hy9k', labels: { fr: 'Saros · le test sur PS5', en: 'Saros · PS5 review', ar: 'Saros · مراجعة PS5' } },
  { id: 's4pqYSfL8oU', labels: { fr: 'Neon Abyss · partie 3', en: 'Neon Abyss · part 3', ar: 'Neon Abyss · الجزء 3' } },
  { id: '7sxxWC4zruM', labels: { fr: 'Slimane Yefsah · la suite de l’interview', en: 'Slimane Yefsah · the interview continues', ar: 'Slimane Yefsah · تتمة المقابلة' } },
  { id: 'fscuzWcw-PA', labels: { fr: 'Tomb Raider: Legacy of Atlantis', en: 'Tomb Raider: Legacy of Atlantis', ar: 'Tomb Raider: Legacy of Atlantis' } },
];

// Épisodes à la une — 3 colonnes, copy courte + texte descriptif.
// Vignette statique : la lecture se fait sur YouTube via le lien "Voir l’épisode".
// `tone` ne sert qu’à l’accent couleur de la carte (aucun logo partenaire affiché).
const headlineEpisode = {
  id: 'WcRpsKU8JDY',
  href: 'https://www.youtube.com/watch?v=WcRpsKU8JDY',
  title: 'Nostalgia : Retro TV Legends That Shaped Our Imagination! — Let’s Play Official',
  tone: 'telecom',
};

// YouTube ne publie aucune miniature HD pour cette vidéo (maxresdefault → 404) :
// elle est listée dans VIDEOS_WITHOUT_HD_THUMB (src/lib/videoThumbnails.js), la
// vignette démarre donc directement sur hqdefault au lieu d'attendre un 404.
const partnerEpisode = {
  id: 'twbaM8fiXpo',
  href: 'https://www.youtube.com/watch?v=twbaM8fiXpo',
  title: 'FreeFire Algerian Championship 2023 (FFAC2023) — Let’s Play Official',
  tone: 'ooredoo',
};

const djezzyEpisode = {
  id: '48U4aK0CnnI',
  href: 'https://www.youtube.com/watch?v=48U4aK0CnnI',
  title: '2026 World Cup changed mobile football games — 7ouma Arena by Djezzy',
  tone: 'djezzy',
};

const newsImageUrl = (image) => /^https?:\/\//i.test(image) ? image : `${base}${image}`;

const homeSocials = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/letsplay.officiel/',
    path: <><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="18" cy="6" r="1" /></>,
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@letsplay.officiel',
    path: <><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.5 12 3.5 12 3.5s-7.505 0-9.377.55A3.016 3.016 0 0 0 .501 6.186 31.247 31.247 0 0 0 0 12a31.247 31.247 0 0 0 .501 5.814 3.016 3.016 0 0 0 2.122 2.136C4.495 20.5 12 20.5 12 20.5s7.505 0 9.376-.55a3.016 3.016 0 0 0 2.122-2.136A31.247 31.247 0 0 0 24 12a31.247 31.247 0 0 0-.502-5.814Z" /><path className="hero-social-play" d="m9.6 15.9 6.3-3.9-6.3-3.9v7.8Z" /></>,
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/letsplay.officiel/',
    path: <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.3H7.7v3.1h2.7v8h3.1Z" />,
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@letsplay.officiel',
    path: <path d="M19.6 6.5a5.4 5.4 0 0 1-3.3-3.3A6.4 6.4 0 0 1 16 1h-4v14.2a2.8 2.8 0 1 1-2-2.7V8.4a7 7 0 1 0 6 6.9V8.1a9.3 9.3 0 0 0 5.4 1.7V5.9c-.6 0-1.2-.1-1.8-.4Z" />,
  },
];

// La une ouvre sur le premier sujet gaming de l’édition du jour, sauf sujet
// épinglé : le 22.12.2026, le premier trailer du film The Legend of Zelda.
const featuredStory = dailyNewsListing.find(
  (story) => story.to === '/news/cinema/the-legend-of-zelda-film-premier-trailer-22-decembre',
) || dailyNewsListing.find((story) => !story.to.startsWith('/news/cinema/') && !story.to.startsWith('/news/tech/'));

// Les autres sujets de l’édition, en cartes sous la une.
const moreStories = dailyNewsListing.filter((story) => story.to !== featuredStory.to).slice(0, 6);

export default function Home() {
  const { t, lang } = useLanguage();
  const [liveVideoId, setLiveVideoId] = useState(null);
  const isLive = Boolean(liveVideoId);
  const [featuredTrailer, setFeaturedTrailer] = useState(null);
  // Diaporama du héros : un visuel toutes les 3 s, en boucle. `prefers-reduced-
  // motion` fige le premier visuel (voir l'effet plus bas).
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  // Seuls le visuel affiché et le suivant sont téléchargés, puis gardés.
  const [heroSlidesReady, setHeroSlidesReady] = useState(1);
  useEffect(() => {
    const timer = setTimeout(() => setHeroSlidesReady((count) => Math.max(count, activeHeroSlide + 2)), 800);
    return () => clearTimeout(timer);
  }, [activeHeroSlide]);
  // La une suit la langue de lecture comme les autres cartes (src/news/localized/).
  const [localizedFeatured] = useLocalizedListings([featuredStory], lang);
  const localizedReels = reels.map((reel) => ({ ...reel, label: reel.labels[lang] || reel.labels.fr }));
  const localizedStories = useLocalizedListings(moreStories, lang);
  const featuredNews = {
    ...(localizedFeatured || featuredStory),
    video: featuredTrailer?.id,
    videoTitle: featuredTrailer?.title,
  };

  // Diaporama automatique du héros : une image toutes les 3 s. Le minuteur est
  // suspendu quand l'onglet est en arrière-plan (le navigateur gèle déjà les
  // `setInterval`, mais on repart proprement au retour) et désactivé si
  // l'utilisateur a demandé moins d'animations : il garde alors le premier
  // visuel, sans fondu.
  useEffect(() => {
    if (heroSlides.length < 2) return undefined;
    const reduced = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;
    const timer = setInterval(() => {
      setActiveHeroSlide((index) => (index + 1) % heroSlides.length);
    }, HERO_SLIDE_MS);
    return () => clearInterval(timer);
  }, []);

  // Les métadonnées de bande-annonce couvrent tout le catalogue d'articles :
  // elles ne sont nécessaires qu'à la une, après le premier rendu de l'accueil.
  useEffect(() => {
    let cancelled = false;
    import('../articleTrailers')
      .then(({ leadTrailer }) => {
        if (!cancelled) setFeaturedTrailer(leadTrailer(featuredStory.to));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // La frise « Sorties du mois » et le compte à rebours ont quitté l'accueil :
  // il n'en reste que le bandeau fin « le plus attendu » sous le héros
  // (vignette + nom + date). La liste complète vit sur /calendrier.
  const today = new Date(Date.now() + CLOCK_OFFSET);
  const exploreCopy = {
    fr: { label: 'Explorer la page', episodes: 'Épisodes', quiz: 'Quiz du jour', reels: 'Reels', live: 'Direct' },
    en: { label: 'Explore this page', episodes: 'Episodes', quiz: 'Daily quiz', reels: 'Reels', live: 'Live' },
    ar: { label: 'استكشف الصفحة', episodes: 'الحلقات', quiz: 'اختبار اليوم', reels: 'ريلز', live: 'مباشر' },
  }[lang] || { label: 'Explore this page', episodes: 'Episodes', quiz: 'Daily quiz', reels: 'Reels', live: 'Live' };
  // Le bandeau « quizz du jour » envoie directement à la partie du jour —
  // sauf si ce quizz est TERMINÉ (ses trois niveaux faits) : il est verrouillé
  // comme partout ailleurs, et le bouton mène à la grille des quizz.

  useEffect(() => {
    let cancelled = false;
    let timer;
    let controller;
    let timeout;
    const checkLiveStatus = async () => {
      controller = new AbortController();
      timeout = window.setTimeout(() => controller.abort(), 10_000);
      try {
        const response = await fetch('/api/youtube-live', { signal: controller.signal });
        const data = response.ok ? await response.json() : null;
        if (!cancelled) setLiveVideoId(confirmedLiveVideoId(data));
      } catch {
        if (!cancelled) setLiveVideoId(null);
      } finally {
        window.clearTimeout(timeout);
        // Un seul appel à la fois, même si le réseau est lent.
        if (!cancelled) timer = window.setTimeout(checkLiveStatus, 60_000);
      }
    };
    checkLiveStatus();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(timeout);
      controller?.abort();
    };
  }, []);

  const liveHeroCopy = {
    fr: { status: 'Un live est en cours', action: 'Rejoindre le direct' },
    en: { status: 'We’re live now', action: 'Watch live' },
    ar: { status: 'نحن على الهواء الآن', action: 'شاهد البث المباشر' },
  }[lang] || { status: 'Un live est en cours', action: 'Rejoindre le direct' };

  // Head générique pour la section épisodes — même structure que featured-dossiers de Reviews
  const headMap = {
    fr: {
      label: 'VIDÉOS',
      h2a: 'LES ÉPISODES',
      h2b: 'À LA UNE.',
      seeAll: 'Voir tous les épisodes',
      label2: 'ALGÉRIE TÉLÉCOM · OOREDOO · DJEZZY',
    },
    en: {
      label: 'VIDEOS',
      h2a: 'FEATURED',
      h2b: 'EPISODES.',
      seeAll: 'See all episodes',
      label2: 'ALGERIA TELECOM · OOREDOO · DJEZZY',
    },
    ar: {
      label: 'فيديو',
      h2a: 'الحلقات',
      h2b: 'المميزة.',
      seeAll: 'شاهد جميع الحلقات',
      label2: 'اتصالات الجزائر · أوريدو · جازي',
    },
  };
  const head = headMap[lang] || headMap.fr;

  // Head de la section « actu à la une » — même structure que la section épisodes.
  const newsHeadMap = {
    fr: {
      label: 'ACTUALITÉS',
      label2: `${editionDate} · ${featuredNews.badge}`,
      h2a: 'L’ACTU',
      h2b: 'À LA UNE.',
      today: 'Actu du jour',
      read: 'Lire l’article',
      resumeVideo: 'Reprendre la vidéo',
      seeAll: 'Voir toutes les actus',
    },
    en: {
      label: 'NEWS',
      label2: `${editionDate} · ${featuredNews.badge}`,
      h2a: 'TOP STORY,',
      h2b: 'RIGHT NOW.',
      today: 'News of the day',
      read: 'Read the story',
      resumeVideo: 'Resume the video',
      seeAll: 'See all news',
    },
    ar: {
      label: 'الأخبار',
      label2: `${editionDate} · ${featuredNews.badge}`,
      h2a: 'الخبر',
      h2b: 'المميز.',
      today: 'خبر اليوم',
      read: 'اقرأ المقال',
      resumeVideo: 'استئناف الفيديو',
      seeAll: 'عرض كل الأخبار',
    },
  };
  const newsHead = newsHeadMap[lang] || newsHeadMap.fr;

  const episodes = [
    { ...headlineEpisode, copy: t.home.featured },
    { ...partnerEpisode, copy: t.home.featuredPartner },
    { ...djezzyEpisode, copy: t.home.featuredDjezzy },
  ];

  return (
    <>
      <section className="hero" id="top">
        {/* Visuel du héros : diaporama automatique en fondu enchaîné, un
            visuel toutes les 2,5 s (voir `src/theme/homeHero.js`). Les sept
            illustrations du diaporama sont fournies par le propriétaire du
            site ; les variantes mobiles sont cadrées pour garder le sujet au
            centre.
            Toutes les images sont montées et empilées : le fondu est purement
            CSS (`opacity`), donc aucune n'est rechargée au changement. La
            première est prioritaire, les suivantes se chargent en différé.
            `srcSet` : chaque visuel a sa variante portrait, seule à garder le
            sujet lisible dans le héros vertical du téléphone. */}
        <div className="hero-slides">
          {heroSlides.map((slide, index) => (
            <picture
              key={slide.id}
              className={`hero-picture${index === activeHeroSlide ? ' is-active' : ''}${slide.light ? ' hero-picture--light' : ''}`}
              aria-hidden="true"
            >
              {index < heroSlidesReady && <source media="(max-width:800px)" srcSet={slide.portrait} />}
              {index < heroSlidesReady && <img
                className="hero-bg hero-bg--keyart"
                src={slide.image || heroFallbackImage}
                alt=""
                aria-hidden="true"
                fetchPriority={index === 0 ? 'high' : 'low'}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />}
            </picture>
          ))}
        </div>
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-frame" aria-hidden="true"><span className="tl" /><span className="tr" /><span className="bl" /><span className="br" /></div>
        <div className="hero-content">
          <p className="eyebrow"><span className="live-dot" /> {t.home.eyebrow}</p>
          <h1>{t.home.h1a}<br /><em>{t.home.h1b}</em></h1>
          <p className="hero-text">{t.home.heroText}</p>
          {isLive && (
            <div className="hero-live-notice">
              <p className="hero-live-status" role="status"><span aria-hidden="true" /> {liveHeroCopy.status}</p>
              <a className="hero-live-link" href="#live" onClick={scrollToHomeLive}>
                {liveHeroCopy.action} <span aria-hidden="true">↓</span>
              </a>
            </div>
          )}
          <div className="hero-actions">
            <a className="hero-cta hero-cta--primary" href="https://www.youtube.com/@letsplay.officiel" target="_blank" rel="noreferrer">
              <span className="hero-cta-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="m9 5 11 7-11 7z" /></svg></span>
              <span className="hero-cta-label">{t.home.watchEpisodes}</span>
              <span className="hero-cta-arrow" aria-hidden="true">↗</span>
            </a>
            <Link className="hero-cta hero-cta--secondary" to="/news">
              <span className="hero-cta-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4M12 7v10m-5-5h10" /></svg></span>
              <span className="hero-cta-label">{t.home.enterShow}</span>
              <span className="hero-cta-arrow" aria-hidden="true">→</span>
            </Link>
          </div>
          <nav
            className="hero-socials"
            aria-label={lang === 'ar' ? 'روابط Let’s Play على مواقع التواصل' : lang === 'en' ? 'Let’s Play social media links' : 'Réseaux sociaux de Let’s Play'}
          >
            {homeSocials.map((social) => (
              <a
                className={`hero-social-link hero-social-link--${social.name.toLowerCase()}`}
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${social.name} — Let’s Play Official`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{social.path}</svg>
              </a>
            ))}
          </nav>
          <HomeAlbumPlaylist />
        </div>
        {/* LE PLUS ATTENDU — fine bande posée en bas du héros (à la place de
            l'ancienne rangée de chiffres) : vignette, nom, date de sortie.
            Suit la file automatique du calendrier et mène à /calendrier. */}
        <AwaitedBand lang={lang} copy={t.news.countdown} offset={CLOCK_OFFSET} />
      </section>

      {isLive && (
        <section className="live-section home-live-active wrap" id="live" tabIndex={-1} aria-label={t.home.live.label}>
          <div className="section-label"><span>{t.home.live.label}</span><span>YOUTUBE · LET’S PLAY OFFICIAL</span></div>
          <div className="live-head">
            <div>
              <p className="eyebrow"><span className="live-dot" /> {t.home.live.eyebrow}</p>
              <h2>{t.home.live.h2a}<br /><em>{t.home.live.h2b}</em></h2>
            </div>
            <div className="live-head-aside">
              <p className="live-description">{t.home.live.description}</p>
              <div className="live-status-card live-status-card--live">
                <span className="live-status live-status--live"><i aria-hidden="true" /> {t.home.live.statusLive}</span>
                <small>{t.home.live.autoRefresh}</small>
              </div>
            </div>
          </div>
          <div className="live-player hud-frame">
            <iframe
              src={youTubeEmbedUrl(liveVideoId)}
              title={t.home.live.playerTitle}
              loading="lazy"
              allow="encrypted-media; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <div className="live-footer">
            <span className="live-footer-note">{t.home.live.statusSupport}</span>
            <a className="arrow-link" href="https://www.youtube.com/@letsplay.officiel" target="_blank" rel="noreferrer">{t.home.live.channelCta} <Arrow /></a>
          </div>
        </section>
      )}

      {/* ACTU À LA UNE — juste sous le héros, trailer jouable sur place. */}
      <section className="featured-dossiers featured-dossiers--news wrap" id="actu-une" data-reveal>
        <div className="section-label"><span>{newsHead.label}</span><span>{newsHead.label2}</span></div>
        <div className="featured-dossiers-head">
          <div>
            <h2>{newsHead.h2a}<br /><em>{newsHead.h2b}</em></h2>
          </div>
          <Link className="arrow-link" to="/news">{newsHead.seeAll} <Arrow /></Link>
        </div>
        <article className="daily-news-card home-news-card">
          <div className="daily-news-image home-news-video">
            {featuredNews.video ? <ScrollAutoplayVideo
              id={featuredNews.video}
              title={featuredNews.videoTitle}
              poster={newsImageUrl(featuredNews.poster)}
              showControls={false}
              coverYoutubeOverlayOnPause
              resumeLabel={newsHead.resumeVideo}
            /> : <img src={newsImageUrl(featuredNews.poster)} alt={featuredNews.alt} onError={(event) => { if (featuredNews.fallbackImage && event.currentTarget.dataset.thumbFallback !== 'true') { event.currentTarget.dataset.thumbFallback = 'true'; event.currentTarget.src = newsImageUrl(featuredNews.fallbackImage); } }} />}
            <span className="news-feature-badge">{featuredNews.badge}</span>
          </div>
          <Link
            className="daily-news-copy"
            to={featuredNews.to}
            aria-label={`${newsHead.read} : ${featuredNews.title}`}
          >
            <p className="eyebrow"><span className="live-dot" /> {newsHead.today}</p>
            <span className="news-kicker">{featuredNews.kicker}</span>
            <h3>{featuredNews.title}</h3>
            <p>{featuredNews.excerpt}</p>
            <span className="read-link">{newsHead.read} <Arrow /></span>
          </Link>
        </article>
        {localizedStories.length > 0 && (
          <div className="news-carousel is-grid">
            {localizedStories.map((story) => <NewsCard key={story.to} story={story} readLabel={newsHead.read} />)}
          </div>
        )}
      </section>

      {/* Ticker continu — chaque moitié est suffisamment longue (> viewport) pour éviter les trous sur desktop, même en 4K/5K */}
      <section className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((half) => (
            <span key={half} className="ticker-group">
              {Array.from({ length: 10 })
                .flatMap(() => t.home.ticker)
                .map((word, i) => (
                  <React.Fragment key={`${half}-${i}`}>{word} <b>✦</b> </React.Fragment>
                ))}
            </span>
          ))}
        </div>
      </section>

      <nav className="home-explore wrap" aria-label={exploreCopy.label}>
        {[['featured', exploreCopy.episodes], ['quizz-du-jour', exploreCopy.quiz], ['reels', exploreCopy.reels], ...(isLive ? [['live', exploreCopy.live]] : [])].map(([target, label]) => (
          <a key={target} href={`#${target}`}>{label}<span aria-hidden="true">↘</span></a>
        ))}
      </nav>

      {/* ÉPISODES À LA UNE — 3 colonnes, vignette statique + texte descriptif */}
      <section className="featured-dossiers featured-dossiers--episodes wrap" id="featured" data-reveal>
        <div className="section-label"><span>{head.label}</span><span>{head.label2}</span></div>
        <div className="featured-dossiers-head">
          <div>
            <h2>{head.h2a}<br /><em>{head.h2b}</em></h2>
          </div>
          <a className="arrow-link" href="https://www.youtube.com/@letsplay.officiel" target="_blank" rel="noreferrer">{head.seeAll} <Arrow /></a>
        </div>
        <div className="featured-dossiers-grid">
          {episodes.map((ep) => (
            <article
              className={`featured-dossier featured-dossier--${ep.tone}`}
              key={ep.id}
            >
              <div className="featured-dossier-player hud-frame">
                {/* Vignette statique : aucun lecteur, aucune commande, pas de lecture inline.
                    VideoThumb descend l'échelle des qualités YouTube si l'une manque. */}
                <VideoThumb
                  className="featured-dossier-thumb"
                  id={ep.id}
                  alt={ep.title}
                  fallbackLabel={ep.copy.label2 || ep.title}
                />
                <span className="featured-dossier-badge" aria-hidden="true">▶</span>
              </div>
              <div className="featured-dossier-copy">
                <h3>{ep.copy.h2a}<br /><em>{ep.copy.h2b}</em></h3>
                <p className="featured-dossier-desc">{ep.copy.desc}</p>
                <a className="arrow-link" href={ep.href} target="_blank" rel="noreferrer">{ep.copy.watch} <Arrow /></a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* QUIZZ DU JOUR — un quizz choisi chaque jour parmi la sélection :
          la série quotidienne (succès « Semaine parfaite ») se construit ici.
          Le bandeau (et le catalogue des quizz qu'il lit) arrive à la demande ;
          le repli garde la place du panneau pour que la page ne saute pas. */}
      <Suspense fallback={(
        <section className="wrap" id="quizz-du-jour">
          <div className="home-quiz-band" style={{ minHeight: 168 }} />
        </section>
      )}>
        <HomeQuizBand today={today} />
      </Suspense>

      {/* REELS / SHORTS YOUTUBE — placés juste avant le direct : le format court
          garde le visiteur en mouvement entre les formats courts. */}
      <section className="reels-section wrap" id="reels" data-reveal>
        <div className="section-label"><span>{t.home.reels.label}</span><span>{t.home.reels.meta}</span></div>
        <div className="reels-head">
          <div>
            <p className="eyebrow"><span className="live-dot" /> {t.home.reels.eyebrow}</p>
            <h2>{t.home.reels.h2a}<br /><em>{t.home.reels.h2b}</em></h2>
          </div>
          <a className="arrow-link" href="https://www.youtube.com/@letsplay.officiel/shorts" target="_blank" rel="noreferrer">{t.home.reels.seeAll} <Arrow /></a>
        </div>
        <div className="reels-grid">
          {localizedReels.map((reel, index) => (
            <div className="reel-card hud-frame" key={reel.id}>
              {index === 0 ? (
                <ScrollAutoplayVideo
                  id={reel.id}
                  title={`${reel.label} — Let’s Play`}
                  posterAlt={(t.home.reels.posterAlt || 'Miniature de {name} — Let’s Play').replace('{name}', reel.label)}
                />
              ) : (
                <iframe
                  src={youTubeEmbedUrl(reel.id)}
                  title={`${reel.label} — Let’s Play`}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              )}
              <a className="reel-label" href={`https://www.youtube.com/shorts/${reel.id}`} target="_blank" rel="noreferrer">{reel.label} <Arrow /></a>
            </div>
          ))}
        </div>
      </section>


      <section className="formats wrap" id="formats" data-reveal>
        <div className="section-label"><span>{t.home.formats.label1.split(' / ')[1]}</span><span>{t.home.formats.label2}</span></div>
        <div className="format-grid">
          <article className="format-card card-gaming"><span className="format-number">01</span><div className="format-icon">✦</div><h3>{t.home.formats.gamingTitle}</h3><p>{t.home.formats.gamingText}</p><Link to="/reviews">{t.home.formats.explore} <Arrow /></Link></article>
          <article className="format-card card-movies"><span className="format-number">02</span><div className="format-icon">◎</div><h3>{t.home.formats.moviesTitle}</h3><p>{t.home.formats.moviesText}</p><Link to="/news/cinema">{t.home.formats.explore} <Arrow /></Link></article>
          <article className="format-card card-community"><span className="format-number">03</span><div className="format-icon">⌁</div><h3>{t.home.formats.communityTitle}</h3><p>{t.home.formats.communityText}</p><Link to="/communaute">{t.home.formats.joinUs} <Arrow /></Link></article>
        </div>
      </section>

      <PartnersSection />

      <section className="cta wrap" data-reveal>
        <div>
          <p className="eyebrow"><span className="live-dot" /> {t.home.cta.eyebrow}</p>
          <h2>{t.home.cta.h2a}<br /><em>{t.home.cta.h2b}</em></h2>
        </div>
        <Link className="button button-yellow" to="/communaute">{t.home.cta.cta} <Arrow /></Link>
      </section>
    </>
  );
}
