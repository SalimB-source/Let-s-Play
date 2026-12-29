import React from 'react';
import '../news-view-toggle.css';
import '../news-carousel.css';
import '../news-article.css';
import { Link } from 'react-router-dom';
import { baseUrl as base } from '../data';
import NewsCard from '../components/NewsCard';
import LatestNewsFeature from '../components/LatestNewsFeature';
import { latestPublishedNews } from 'virtual:latest-published-news';
import { useLanguage } from '../i18n/LanguageContext';
import { useLocalizedListings } from '../news/localized/useLocalizedArticle.js';
import { Arrow } from '../components/ReleasesCalendar';

const noStories = [];

// Page intermédiaire : elle ouvre sur les actus du jour, puis laisse choisir
// son univers — les quatre grandes cartes mènent aux hubs GAMING, CINÉMA /
// SÉRIES, TECH et ESPORTS.
export default function News() {
  const { lang } = useLanguage();
  const latestNews = latestPublishedNews;
  // La grille et sa date suivent elles aussi la dernière édition publiée.
  const todayStories = latestNews?.listing || noStories;
  const editionDate = latestNews?.date || '';
  // Les cartes suivent la langue de lecture : titre et chapô traduits quand ils
  // existent, français sinon (voir src/news/localized/).
  const localizedToday = useLocalizedListings(todayStories, lang);

  const todaySectionCopy = {
    en: {
      label: 'TODAY’S HEADLINES',
      date: editionDate,
      eyebrow: 'Fresh from today',
      headingA: 'TODAY’S',
      headingB: 'HEADLINES.',
      read: 'Read article',
      seeAll: 'View all articles',
      archiveHeading: 'THE FULL',
      archiveAccent: 'NEWS ARCHIVE.',
      archiveAction: 'EXPLORE ALL ARTICLES',
    },
    fr: {
      label: 'ACTUALITÉS DU JOUR',
      date: editionDate,
      eyebrow: 'Au cœur de l’actualité',
      headingA: 'LES ACTUS',
      headingB: 'D’AUJOURD’HUI.',
      read: 'Lire l’article',
      seeAll: 'Voir tous les articles',
      archiveHeading: 'TOUTES LES',
      archiveAccent: 'ACTUS À LIRE.',
      archiveAction: 'EXPLORER LES ARCHIVES',
    },
    ar: {
      label: 'أخبار اليوم',
      date: editionDate,
      eyebrow: 'في قلب الحدث',
      headingA: 'أبرز',
      headingB: 'أخبار اليوم.',
      read: 'اقرأ المقال',
      seeAll: 'عرض كل المقالات',
      archiveHeading: 'كل',
      archiveAccent: 'الأخبار.',
      archiveAction: 'استكشف الأرشيف',
    },
  }[lang] || {
    label: 'ACTUALITÉS DU JOUR',
    date: editionDate,
    eyebrow: 'Au cœur de l’actualité',
    headingA: 'LES ACTUS',
    headingB: 'D’AUJOURD’HUI.',
    read: 'Lire l’article',
    seeAll: 'Voir tous les articles',
  };

  const copy = {
    en: {
      eyebrow: 'Choose your world',
      h1a: 'NEWS',
      h1b: 'HUB.',
      updated: `Updated daily · ${editionDate}`,
      gaming: {
        num: '01',
        kicker: 'GAMING ZONE',
        title: 'GAMING',
        titleAccent: 'NEWS.',
        desc: 'Every announcement, every drop, every trailer and every story that moves the game forward — PC, PlayStation, Xbox, Nintendo and beyond.',
        btn: 'ENTER GAMING NEWS',
        badge: '🎮 GAMING',
        meta: 'PC · PS5 · XBOX · SWITCH 2',
      },
      cinema: {
        num: '02',
        kicker: 'CINEMA & SERIES',
        title: 'CINEMA &',
        titleAccent: 'SERIES.',
        desc: 'Blockbusters, franchises, trailers, casting news and streaming drops — the film & series side of pop culture, curated the Let\'s Play way.',
        btn: 'ENTER CINEMA NEWS',
        badge: '🎬 CINEMA / SERIES',
        meta: 'FILMS · SERIES · STREAMING',
      },
      tech: {
        num: '03',
        kicker: 'TECH ZONE',
        title: 'TECH',
        titleAccent: 'NEWS.',
        desc: 'AI, hardware, smartphones, space and cybersecurity — the tech stories that actually move the industry, explained the Let\'s Play way.',
        btn: 'ENTER TECH NEWS',
        badge: '💻 TECH',
        meta: 'AI · HARDWARE · SPACE',
      },
      esports: {
        num: '04',
        kicker: 'ESPORTS ZONE',
        title: 'ESPORTS',
        titleAccent: 'NEWS.',
        desc: 'Tournaments, finals, teams and the competitive scene — from the world championships to the Algerian scene, with the official source every time.',
        btn: 'ENTER ESPORTS NEWS',
        badge: '🏆 ESPORTS',
        meta: 'TOURNAMENTS · TEAMS · FINALS',
      },
    },
    fr: {
      eyebrow: 'Choisis ton univers',
      h1a: 'ACTUS,',
      h1b: 'À TOI DE JOUER.',
      updated: `Mis à jour quotidiennement · ${editionDate}`,
      gaming: {
        num: '01',
        kicker: 'ZONE GAMING',
        title: 'ACTUS',
        titleAccent: 'GAMING.',
        desc: 'Chaque annonce, chaque sortie, chaque trailer et chaque histoire qui fait avancer le jeu vidéo — PC, PlayStation, Xbox, Nintendo et plus.',
        btn: 'ENTRER DANS LES ACTUS GAMING',
        badge: '🎮 GAMING',
        meta: 'PC · PS5 · XBOX · SWITCH 2',
      },
      cinema: {
        num: '02',
        kicker: 'CINÉMA & SÉRIES',
        title: 'ACTUS',
        titleAccent: 'CINÉMA.',
        desc: 'Blockbusters, franchises, bandes-annonces, casting et sorties streaming — le côté ciné et séries de la pop culture, à la sauce Let\'s Play.',
        btn: 'ENTRER DANS LES ACTUS CINÉMA',
        badge: '🎬 CINÉMA / SÉRIES',
        meta: 'FILMS · SÉRIES · STREAMING',
      },
      tech: {
        num: '03',
        kicker: 'ZONE TECH',
        title: 'ACTUS',
        titleAccent: 'TECH.',
        desc: 'IA, matériel, smartphones, espace et cybersécurité — les actus tech qui font vraiment bouger l\'industrie, expliquées à la sauce Let\'s Play.',
        btn: 'ENTRER DANS LES ACTUS TECH',
        badge: '💻 TECH',
        meta: 'IA · MATÉRIEL · ESPACE',
      },
      esports: {
        num: '04',
        kicker: 'ZONE ESPORTS',
        title: 'ACTUS',
        titleAccent: 'ESPORTS.',
        desc: 'Tournois, finales, équipes et scène compétitive — des championnats du monde à la scène algérienne, avec la source officielle à chaque fois.',
        btn: 'ENTRER DANS LES ACTUS ESPORTS',
        badge: '🏆 ESPORTS',
        meta: 'TOURNOIS · ÉQUIPES · FINALES',
      },
    },
    ar: {
      eyebrow: 'اختر عالمك',
      h1a: 'الأخبار',
      h1b: 'بين يديك.',
      updated: `تحديث يومي · ${editionDate}`,
      gaming: {
        num: '01',
        kicker: 'منطقة الألعاب',
        title: 'أخبار',
        titleAccent: 'الألعاب.',
        desc: 'كل إعلان، كل إصدار، كل عرض دعائي وكل قصة تحرّك عالم ألعاب الفيديو.',
        btn: 'دخول أخبار الألعاب',
        badge: '🎮 ألعاب',
        meta: 'PC · PS5 · XBOX · SWITCH 2',
      },
      cinema: {
        num: '02',
        kicker: 'سينما ومسلسلات',
        title: 'أخبار',
        titleAccent: 'السينما.',
        desc: 'أفلام كبيرة، سلاسل، إعلانات، أخبار الممثلين ومنصات البث.',
        btn: 'دخول أخبار السينما',
        badge: '🎬 سينما / مسلسلات',
        meta: 'أفلام · مسلسلات · بث',
      },
      tech: {
        num: '03',
        kicker: 'منطقة التقنية',
        title: 'أخبار',
        titleAccent: 'التقنية.',
        desc: 'الذكاء الاصطناعي، العتاد، الهواتف، الفضاء والأمن السيبراني — أخبار التقنية التي تحرّك الصناعة فعلاً.',
        btn: 'دخول أخبار التقنية',
        badge: '💻 تقنية',
        meta: 'ذكاء اصطناعي · عتاد · فضاء',
      },
      esports: {
        num: '04',
        kicker: 'منطقة الرياضات الإلكترونية',
        title: 'أخبار',
        titleAccent: 'الرياضات الإلكترونية.',
        desc: 'البطولات والنهائيات والفرق والمنافسات — من بطولات العالم إلى الساحة الجزائرية، مع المصدر الرسمي في كل مرة.',
        btn: 'دخول أخبار الرياضات الإلكترونية',
        badge: '🏆 رياضات إلكترونية',
        meta: 'بطولات · فرق · نهائيات',
      },
    },
  }[lang] || {
    eyebrow: 'Choisis ton univers',
    h1a: 'ACTUS,',
    h1b: 'À TOI DE JOUER.',
    updated: `Mis à jour quotidiennement · ${editionDate}`,
    gaming: { num: '01', kicker: 'ZONE GAMING', title: 'ACTUS', titleAccent: 'GAMING.', desc: 'Les actus gaming.', btn: 'ENTRER', badge: '🎮 GAMING', meta: 'PC · PS5 · XBOX · SWITCH 2' },
    cinema: { num: '02', kicker: 'CINÉMA & SÉRIES', title: 'ACTUS', titleAccent: 'CINÉMA.', desc: 'Les actus cinéma.', btn: 'ENTRER', badge: '🎬 CINÉMA', meta: 'FILMS · SÉRIES' },
    tech: { num: '03', kicker: 'ZONE TECH', title: 'ACTUS', titleAccent: 'TECH.', desc: 'Les actus tech.', btn: 'ENTRER', badge: '💻 TECH', meta: 'IA · MATÉRIEL · ESPACE' },
    esports: { num: '04', kicker: 'ZONE ESPORTS', title: 'ACTUS', titleAccent: 'ESPORTS.', desc: 'Les actus esports.', btn: 'ENTRER', badge: '🏆 ESPORTS', meta: 'TOURNOIS · ÉQUIPES · FINALES' },
  };

  return (
    <section className="news-hub-section">
      {/* Titre de la page : réservé aux lecteurs d'écran et au référencement,
          il reste la première chose lue sans s'afficher. */}
      <h1 className="sr-only">{copy.h1a} {copy.h1b}</h1>

      {/* La dernière actu ouvre l'édition du jour ; trois autres au maximum
          suivent dans la grille avant le bandeau des univers. */}
      <section className="featured-dossiers featured-dossiers--news news-hub-headlines wrap" id="actus-du-jour" data-reveal>
        <div className="section-label">
          <span>{todaySectionCopy.label}</span>
          <span>{todaySectionCopy.date}</span>
        </div>
        <div className="featured-dossiers-head news-headlines-head">
          <div>
            <p className="eyebrow">{todaySectionCopy.eyebrow}</p>
            <h2>{todaySectionCopy.headingA}<br /><em>{todaySectionCopy.headingB}</em></h2>
          </div>
          <Link className="button button-ghost news-headlines-all" to="/news/articles">
            {todaySectionCopy.seeAll} <Arrow />
          </Link>
        </div>

        <LatestNewsFeature latest={latestNews} />
        <div className="news-carousel is-grid">
          {localizedToday.filter((story) => story.to !== latestNews?.story.to).slice(0, 3).map((story) => (
            <NewsCard key={story.to} story={story} readLabel={todaySectionCopy.read} />
          ))}
        </div>
      </section>


      {/* Bandeau du hub (« 02 / NEWS HUB ») : il introduit les trois univers
          qui suivent, juste sous les actus du jour. */}
      <div className="news-hub-head wrap">
        <div className="section-label"><span>02 / NEWS HUB</span><span>{copy.updated}</span></div>
        <p className="eyebrow">{copy.eyebrow}</p>
      </div>

      <div className="news-hub-grid wrap" data-reveal>
        {/* Carte GAMING */}
        <Link to="/news/gaming" className="news-hub-card news-hub-card--gaming">
          <div className="news-hub-card-image">
            <img src={`${base}category-gaming-thumb.jpg`} alt="Actus Gaming — manette néon sur fond cyberpunk" />
            <div className="news-hub-card-overlay" />
            <span className="news-feature-badge">{copy.gaming.badge}</span>
            <span className="news-hub-card-num">{copy.gaming.num}</span>
          </div>
          <div className="news-hub-card-copy">
            <span className="news-kicker">{copy.gaming.kicker}</span>
            <h2>{copy.gaming.title} <em>{copy.gaming.titleAccent}</em></h2>
            <p>{copy.gaming.desc}</p>
            <div className="news-hub-card-meta">
              <span>{copy.gaming.meta}</span>
              <span className="read-link">{copy.gaming.btn} <Arrow /></span>
            </div>
          </div>
        </Link>

        {/* Carte CINÉMA / SÉRIES */}
        <Link to="/news/cinema" className="news-hub-card news-hub-card--cinema">
          <div className="news-hub-card-image">
            <img src={`${base}category-cinema-thumb.jpg`} alt="Actus Cinéma & Séries — clap et bobine de film sous un projecteur" />
            <div className="news-hub-card-overlay" />
            <span className="news-feature-badge">{copy.cinema.badge}</span>
            <span className="news-hub-card-num">{copy.cinema.num}</span>
          </div>
          <div className="news-hub-card-copy">
            <span className="news-kicker">{copy.cinema.kicker}</span>
            <h2>{copy.cinema.title} <em>{copy.cinema.titleAccent}</em></h2>
            <p>{copy.cinema.desc}</p>
            <div className="news-hub-card-meta">
              <span>{copy.cinema.meta}</span>
              <span className="read-link">{copy.cinema.btn} <Arrow /></span>
            </div>
          </div>
        </Link>

        {/* Carte TECH */}
        <Link to="/news/tech" className="news-hub-card news-hub-card--tech">
          <div className="news-hub-card-image">
            <img src={`${base}category-tech-thumb.jpg`} alt="Actus Tech — puce et interface holographique sous les néons, main robotisée" />
            <div className="news-hub-card-overlay" />
            <span className="news-feature-badge">{copy.tech.badge}</span>
            <span className="news-hub-card-num">{copy.tech.num}</span>
          </div>
          <div className="news-hub-card-copy">
            <span className="news-kicker">{copy.tech.kicker}</span>
            <h2>{copy.tech.title} <em>{copy.tech.titleAccent}</em></h2>
            <p>{copy.tech.desc}</p>
            <div className="news-hub-card-meta">
              <span>{copy.tech.meta}</span>
              <span className="read-link">{copy.tech.btn} <Arrow /></span>
            </div>
          </div>
        </Link>

        {/* Carte ESPORTS */}
        <Link to="/news/esports" className="news-hub-card news-hub-card--esports">
          <div className="news-hub-card-image">
            <img src={`${base}category-esports-thumb.jpg`} alt="Actus Esports — finale dans une arène comble, deux équipes sur scène de part et d’autre du trophée, écrans géants et public en liesse" />
            <div className="news-hub-card-overlay" />
            <span className="news-feature-badge">{copy.esports.badge}</span>
            <span className="news-hub-card-num">{copy.esports.num}</span>
          </div>
          <div className="news-hub-card-copy">
            <span className="news-kicker">{copy.esports.kicker}</span>
            <h2>{copy.esports.title} <em>{copy.esports.titleAccent}</em></h2>
            <p>{copy.esports.desc}</p>
            <div className="news-hub-card-meta">
              <span>{copy.esports.meta}</span>
              <span className="read-link">{copy.esports.btn} <Arrow /></span>
            </div>
          </div>
        </Link>
      </div>


      <section className="cta wrap">
        <div>
          <p className="eyebrow">{todaySectionCopy.label}</p>
          <h2>{todaySectionCopy.archiveHeading}<br /><em>{todaySectionCopy.archiveAccent}</em></h2>
        </div>
        <Link className="button button-yellow" to="/news/articles">{todaySectionCopy.archiveAction} <Arrow /></Link>
      </section>
    </section>
  );
}
