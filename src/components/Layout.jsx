import React, { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useArticleListingsReady } from '../news/localized/useLocalizedArticle';
import { getListingTranslation, searchTextFor } from '../news/localized/index.js';
import ThemeToggle, { PalmIcon } from './ThemeToggle';
import { useTheme } from '../theme/ThemeContext';
import LanguageSwitcher from './LanguageSwitcher';
import { useAuth } from '../auth/AuthContext';
import { estRouteConnexionSablier } from '../games/rpgConnexionRoute';
import { PAGE_JEUX_ACTIVEE } from '../featureFlags';
// Titres et descriptions de toutes les pages : hors du premier chargement, car
// le HTML servi porte déjà les bonnes balises (scripts/prerender-seo.mjs).
const SEO = lazy(() => import('./SEO'));
// L'index de recherche (actus, tests, dossiers, sorties, quizz) pèse à lui
// seul plus lourd que la barre : il n'est chargé qu'au premier geste de
// recherche — focus du champ, ouverture de la palette (⌘K, « / »), page
// /search. Voir `ensureSearchIndex` plus bas.
let searchIndexPromise = null;
function loadSearchIndex() {
  searchIndexPromise ||= import('../search/searchIndex').then((module) => module.searchContent);
  return searchIndexPromise;
}
import { useAchievementAction, useAchievements } from '../achievements/AchievementContext';
import { levelTitle } from '../achievements/catalog';
import { avatarFor, displayNameFor } from '../lib/comments';
import { isPhoneLayout } from '../lib/phoneLayout';
import { isQuizFinished } from '../quizzes/quizProgress';
import { useQuizProgress } from '../quizzes/useQuizProgress';
import ArticleReadingTools from './ArticleReadingTools';
import { LEGAL_CONTACT, legalLinksFor } from '../legal/legalLinks';
import NeonBackdrop from './NeonBackdrop';
import { AlbumPlaylistProvider } from './HomeAlbumPlaylist';
import { socialText } from '../social/socialCopy';
import LetsTalkLogo, { LetsTalkMark } from '../social/LetsTalkLogo';

const base = import.meta.env.BASE_URL;

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const lastScroll = useRef(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { t, lang, dir, pending } = useLanguage();
  const legal = legalLinksFor(lang);
  const { user, isDemo, signOut } = useAuth();
  const routeSablier = estRouteConnexionSablier(location.pathname);
  const { summary } = useAchievements();
  const track = useAchievementAction();
  const { progress: quizProgressState } = useQuizProgress();
  const searchRef = useRef(null);
  const navPrimaryRef = useRef(null);
  const profileWrapRef = useRef(null);
  const paletteInputRef = useRef(null);
  const profileCloseTimerRef = useRef(null);
  const sectionMenuWrapRef = useRef(null);
  const sectionMenuCloseTimerRef = useRef(null);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [sectionMenuOpen, setSectionMenuOpen] = useState(false);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, opacity: 0 });

  /* Menu « Actus » : le panneau s'ouvre au survol (ordinateur), au clic sur
     le chevron et au clavier dès que le focus entre dans l'entrée. Le survol
     est temporisé pour laisser le pointeur descendre vers le panneau. */
  const openSectionMenu = () => {
    if (sectionMenuCloseTimerRef.current) {
      clearTimeout(sectionMenuCloseTimerRef.current);
      sectionMenuCloseTimerRef.current = null;
    }
    setSectionMenuOpen(true);
  };

  const scheduleSectionMenuClose = () => {
    if (sectionMenuCloseTimerRef.current) clearTimeout(sectionMenuCloseTimerRef.current);
    sectionMenuCloseTimerRef.current = setTimeout(() => setSectionMenuOpen(false), 200);
  };

  const closeSectionMenu = () => {
    if (sectionMenuCloseTimerRef.current) {
      clearTimeout(sectionMenuCloseTimerRef.current);
      sectionMenuCloseTimerRef.current = null;
    }
    setSectionMenuOpen(false);
  };

  const handleSectionMenuBlur = (event) => {
    if (!sectionMenuWrapRef.current?.contains(event.relatedTarget)) closeSectionMenu();
  };

  const handleProfileMouseEnter = () => {
    if (profileCloseTimerRef.current) {
      clearTimeout(profileCloseTimerRef.current);
      profileCloseTimerRef.current = null;
    }
    setProfileMenuOpen(true);
  };

  const handleProfileMouseLeave = () => {
    if (profileCloseTimerRef.current) {
      clearTimeout(profileCloseTimerRef.current);
    }
    profileCloseTimerRef.current = setTimeout(() => {
      setProfileMenuOpen(false);
    }, 450);
  };

  const handleProfileBlur = (e) => {
    if (!profileWrapRef.current?.contains(e.relatedTarget)) {
      if (profileCloseTimerRef.current) {
        clearTimeout(profileCloseTimerRef.current);
        profileCloseTimerRef.current = null;
      }
      setProfileMenuOpen(false);
    }
  };

  const closeProfileMenu = () => {
    if (profileCloseTimerRef.current) {
      clearTimeout(profileCloseTimerRef.current);
      profileCloseTimerRef.current = null;
    }
    setProfileMenuOpen(false);
  };

  useEffect(() => {
    return () => {
      if (profileCloseTimerRef.current) {
        clearTimeout(profileCloseTimerRef.current);
      }
      if (sectionMenuCloseTimerRef.current) {
        clearTimeout(sectionMenuCloseTimerRef.current);
      }
    };
  }, []);

  // scrolled shrink
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // hide on scroll down (desktop island)
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        const last = lastScroll.current;
        const goingDown = y > last + 8;
        const goingUp = y < last - 8;
        // ne cache que sur desktop et quand aucun overlay n'est ouvert.
        // `isPhoneLayout()` compte aussi les téléphones dont le navigateur a
        // élargi la fenêtre de mise en page (zoom Safari, version ordinateur,
        // WebView) : leur barre est celle du menu mobile, elle ne se cache pas.
        const isDesktop = !isPhoneLayout();
        const anyOverlay = menuOpen || paletteOpen || profileMenuOpen || sectionMenuOpen;
        if (isDesktop && !anyOverlay && y > 120 && goingDown) {
          setNavHidden(true);
        } else if (goingUp || y < 80 || !isDesktop) {
          setNavHidden(false);
        }
        lastScroll.current = y;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menuOpen, paletteOpen, profileMenuOpen, sectionMenuOpen]);

  // pill indicator qui glisse
  const updateIndicator = () => {
    const el = navPrimaryRef.current;
    // La pastille qui glisse n'existe que sur la barre « bureau » : sur un
    // téléphone (même à fenêtre large, voir `isPhoneLayout`), le menu mobile
    // prend le relais et la pastille reste masquée.
    if (!el || isPhoneLayout()) {
      setIndicator((p) => ({ ...p, opacity: 0 }));
      return;
    }
    // L'entrée « Actus » est une pastille composite (libellé + chevron) : son
    // enveloppe porte l'état actif et reçoit la pastille jaune.
    const active = el.querySelector('.nav-item.active') || el.querySelector('a.active');
    if (!active) {
      setIndicator((p) => ({ ...p, opacity: 0 }));
      return;
    }
    const pr = el.getBoundingClientRect();
    const ar = active.getBoundingClientRect();
    setIndicator({ left: ar.left - pr.left, width: ar.width, opacity: 1 });
  };
  // La langue peut modifier la largeur et le sens de lecture de chaque onglet.
  // `t` est aussi une dépendance : il ne change qu'à l'arrivée du dictionnaire,
  // après le bref état `pending` pendant lequel l'ancienne traduction reste visible.
  useLayoutEffect(() => {
    updateIndicator();
    // En arabe, LanguageProvider applique aussi `dir` au document après le
    // chargement : une mesure au cadre suivant récupère l'ordre visuel final.
    if (typeof window.requestAnimationFrame !== 'function') return undefined;
    const frame = window.requestAnimationFrame(updateIndicator);
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, lang, dir, pending, t]);
  useEffect(() => {
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    // Les traductions ou une police peuvent finir de modifier les dimensions
    // après le rendu ; on observe la barre et ses entrées, sans mesurer l'indicateur
    // lui-même (qui changerait de taille à chaque déplacement).
    const primary = navPrimaryRef.current;
    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(updateIndicator)
      : null;
    if (primary && resizeObserver) {
      resizeObserver.observe(primary);
      [...primary.children]
        .filter((child) => !child.classList.contains('nav-pill-indicator'))
        .forEach((child) => resizeObserver.observe(child));
    }
    // Attend aussi la fin de la transition d'entrée de la barre.
    const timer = setTimeout(updateIndicator, 800);
    return () => {
      window.removeEventListener('resize', updateIndicator);
      resizeObserver?.disconnect();
      clearTimeout(timer);
    };
  }, [location.pathname, lang, dir, pending, t]);

  useEffect(() => {
    setMenuOpen(false);
    setPaletteOpen(false);
    if (profileCloseTimerRef.current) clearTimeout(profileCloseTimerRef.current);
    setProfileMenuOpen(false);
    if (sectionMenuCloseTimerRef.current) clearTimeout(sectionMenuCloseTimerRef.current);
    setSectionMenuOpen(false);
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname, location.hash]);

  // Full-screen mobile: lock scroll + Esc to close
  useEffect(() => {
    if (menuOpen) {
      const prevOverflow = document.body.style.overflow;
      const prevHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      document.body.classList.add('nav-open');
      const onKey = (e) => {
        if (e.key === 'Escape') setMenuOpen(false);
      };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = prevOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.classList.remove('nav-open');
        window.removeEventListener('keydown', onKey);
      };
    }
    document.body.classList.remove('nav-open');
    return undefined;
  }, [menuOpen]);

  // palette + profil : Esc ferme tout
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        if (profileCloseTimerRef.current) clearTimeout(profileCloseTimerRef.current);
        setProfileMenuOpen(false);
        if (sectionMenuCloseTimerRef.current) clearTimeout(sectionMenuCloseTimerRef.current);
        setSectionMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // lock scroll quand palette ouverte
  useEffect(() => {
    if (paletteOpen && !routeSablier) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      // focus input après ouverture
      setTimeout(() => paletteInputRef.current?.focus(), 30);
      return () => { document.body.style.overflow = prev; };
    }
  }, [paletteOpen, routeSablier]);

  const isActive = (path) => location.pathname === path
    || (path === '/communaute' && location.pathname === '/community');
  // Une entrée de section reste active sur ses sous-pages : la pastille d'Actus
  // suit aussi bien News, Tests, Dossiers que les studios Dz Game Dev.
  const isSection = (path) => isActive(path) || location.pathname.startsWith(`${path}/`);
  const isRouteGroup = (item) => [item.to, ...(item.aliases || [])].some(isSection);
  const isHome = location.pathname === '/';
  const [searchValue, setSearchValue] = useState(() => new URLSearchParams(location.search).get('q') || '');
  const [searchOpen, setSearchOpen] = useState(false);
  // `searchContent` est nul tant que l'index n'est pas arrivé : les résultats
  // se remplissent d'eux-mêmes quand il se pose (une frappe dans le champ
  // pendant le chargement ne perd rien).
  const [searchContent, setSearchContent] = useState(null);
  const ensureSearchIndex = () => {
    if (searchContent || searchIndexPromise) return;
    // `setState(fn)` est interprété par React comme une updater function
    // (appelée avec l'état précédent) dès que `fn` est une fonction — passer
    // `searchContent` tel quel exécutait donc `searchContent(previousState)`
    // au lieu de stocker la fonction, et l'état devenait son résultat (un
    // tableau), faisant planter tout appel suivant (`searchContent is not a
    // function`). L'enrober dans `() => fn` force React à la stocker telle quelle.
    loadSearchIndex().then((fn) => setSearchContent(() => fn)).catch(() => {});
  };
  // L'index léger des traductions n'est demandé qu'à l'ouverture d'une
  // recherche. Les nouveaux tests ne montrent jamais de résumé français en
  // attendant leur carte locale.
  const searchListingsReady = useArticleListingsReady(searchOpen || paletteOpen ? lang : 'fr');
  const localizedResults = (query, limit) => (searchContent ? searchContent(query) : [])
    .filter((item) => !(item.type === 'review' && item.localized && lang !== 'fr' && !getListingTranslation(item.route, lang)))
    .map((item) => (item.type === 'review' ? searchTextFor(item, lang) : item))
    .slice(0, limit);
  const liveSearchResults = useMemo(
    () => localizedResults(searchValue, 6),
    [searchContent, searchValue, lang, searchListingsReady],
  );
  const paletteResults = useMemo(
    () => localizedResults(paletteQuery, 8),
    [searchContent, paletteQuery, lang, searchListingsReady],
  );
  const searchTypeLabels = {
    fr: { news: 'Actu', review: 'Test', dossier: 'Dossier', release: 'Sortie', quiz: 'Quiz' },
    en: { news: 'News', review: 'Review', dossier: 'Dossier', release: 'Release', quiz: 'Quiz' },
    ar: { news: 'خبر', review: 'مراجعة', dossier: 'ملف', release: 'إصدار', quiz: 'اختبار' },
  }[lang] || { news: 'Actu', review: 'Test', dossier: 'Dossier', release: 'Sortie', quiz: 'Quiz' };
  const searchInputRef = useRef(null);

  useEffect(() => {
    setSearchValue(new URLSearchParams(location.search).get('q') || '');
  }, [location.search]);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!searchRef.current?.contains(event.target)) setSearchOpen(false);
      if (profileWrapRef.current && !profileWrapRef.current.contains(event.target)) {
        if (profileCloseTimerRef.current) clearTimeout(profileCloseTimerRef.current);
        setProfileMenuOpen(false);
      }
      // Le menu Actus se referme aussi quand on clique ailleurs.
      if (sectionMenuWrapRef.current && !sectionMenuWrapRef.current.contains(event.target)) {
        if (sectionMenuCloseTimerRef.current) clearTimeout(sectionMenuCloseTimerRef.current);
        setSectionMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, []);

  // Cmd+K / Ctrl+K ouvre la palette plein centre
  useEffect(() => {
    const onKey = (e) => {
      if (routeSablier) return;
      const k = e.key.toLowerCase() === 'k';
      const slash = e.key === '/';
      if ((e.metaKey || e.ctrlKey) && k) {
        e.preventDefault();
        ensureSearchIndex();
        setPaletteQuery(searchValue);
        setPaletteOpen(true);
      } else if (slash && !e.metaKey && !e.ctrlKey && !paletteOpen && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        ensureSearchIndex();
        setPaletteQuery('');
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchValue, paletteOpen, routeSablier]);

  const submitSearch = (event) => {
    event.preventDefault();
    const query = searchValue.trim();
    if (query) track('search_performed', { query });
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search');
    setMenuOpen(false);
    setSearchOpen(false);
  };

  const submitPalette = (query) => {
    const q = (query ?? paletteQuery).trim();
    if (q) track('search_performed', { query: q });
    setPaletteOpen(false);
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const handleSignOut = () => {
    setMenuOpen(false);
    setProfileMenuOpen(false);
    signOut();
    navigate('/');
  };

  const logoutLabel = t.nav.logout || 'Log out';
  const logoSrc = `${base}lets-play-logo.png`;

  /* L'entrée Actus ouvre le hub éditorial ; son menu donne aussi un accès direct
     à News, Tests, Dossiers et Dz Game Dev. */
  /* La vitrine « Jeux » présente Le Sablier et son parcours jouable dans le navigateur. */
  const primaryLinks = [
    { to: '/', label: t.nav.home, num: '01', desc: 'HOME / INDEX' },
    {
      to: '/actus', label: t.nav.editorialMenu || 'Actus', num: '02', desc: 'NEWS / EDITORIAL',
      submenu: [
        { to: '/news', label: t.nav.news, desc: 'NEWS / DROPS' },
        { to: '/reviews', label: t.nav.reviews, desc: 'REVIEWS / TESTS' },
        { to: '/dossiers', label: t.nav.dossiers, desc: 'DOSSIERS / DEEP DIVES' },
        { to: '/dz-dev', label: 'Dz Game Dev', desc: 'STUDIOS / ALGÉRIE', aliases: ['/dz-dev/hicosoft', '/dz-dev/jana-games', '/dz-dev/last-lion', '/dz-dev/xerise', '/dz-dev/dztfix', '/dz-dev/rewindscape', '/dz-dev/micro-club'] },
      ],
    },
    { to: '/communaute', label: t.nav.community || 'Communauté', num: '03', desc: 'COMMUNITY / TALK' },
    ...(PAGE_JEUX_ACTIVEE
      ? [{ to: '/jeu', label: t.nav.games || t.nav.videoGames || t.nav.game, num: '04', desc: 'LE SABLIER / JEU EN LIGNE', aliases: ['/jeux', '/jeux-video', '/lets-play'] }]
      : []),
    { to: '/quizz', label: t.nav.quiz, num: '05', desc: 'QUIZZ / SURVIVAL', aliases: ['/quiz', '/quizzes'] },
  ];

  const profileMeta = user?.user_metadata || {};
  const profileName = user ? displayNameFor(user) : '';
  const profileAvatar = user ? avatarFor(user) : null;
  const profileLevel = user
    ? (isDemo ? (profileMeta.level || 1) : (summary?.level?.level || 1))
    : null;
  const profileRank = user
    ? (isDemo ? (profileMeta.rankTitle || levelTitle(profileLevel, lang)) : levelTitle(profileLevel, lang))
    : '';
  const profileInitials = (profileName || '?').slice(0, 2).toUpperCase();
  const profileHref = user ? '/auth' : '/auth?mode=signin';
  const profileAria = user
    ? `${t.nav.profile}, ${profileName}, ${t.nav.levelShort} ${profileLevel}`
    : `${t.nav.profile}, ${t.nav.login}`;

  // Coque PC : pas de site, uniquement le jeu. Le Sablier tourne dans sa
  // fenêtre Electron (window.letsPlayDesktop) — on masque toute la chrome
  // Let's Play (nav, footer, actus) pour ne laisser que la table.
  const isDesktopApp = typeof window !== 'undefined' && Boolean(window.letsPlayDesktop);
  // Le Sablier garde son propre écran avant et après connexion : aucun élément
  // de navigation du site ne doit réapparaître quand la session est restaurée.
  if (isDesktopApp || routeSablier) {
    return (
      <>
        <Suspense fallback={null}><SEO /></Suspense>
        <main>{children}</main>
      </>
    );
  }

  const navClass = [
    'nav',
    scrolled ? 'scrolled' : '',
    isHome ? 'nav-home' : '',
    menuOpen ? 'open' : '',
    navHidden ? 'nav-hidden' : '',
  ].filter(Boolean).join(' ');

  return (
    <AlbumPlaylistProvider>
      <Suspense fallback={null}><SEO /></Suspense>
      <ArticleReadingTools />
      {/* Quelques rappels néon sur le fond — décoratifs, derrière le contenu */}
      <NeonBackdrop />
      <nav className={navClass} aria-label="Navigation principale">
        <Link className="brand" to="/" aria-label="Let's Play, home">
          {/* `width`/`height` portent le ratio natif du fichier (1248 × 905) :
              la barre réserve la bonne place avant même que l'image soit
              chargée, et le CSS ne peut plus l'écraser en largeur. */}
          <img className="brand-logo" src={logoSrc} alt="Let’s Play" width="1248" height="905" decoding="async" />
        </Link>
        <button
          className={`menu-button${menuOpen ? ' open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : t.nav.menuAria}
          aria-expanded={menuOpen}
        >
          <span className="menu-button-label">{menuOpen ? 'Close' : t.nav.menu}</span>
          <span className="menu-button-icon" aria-hidden="true">
            <i /><i /><i />
          </span>
          <span className={menuOpen ? 'dash open' : 'dash'} aria-hidden="true">—</span>
        </button>

        <div className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <div className="nav-links-inner">
            <div className="mobile-menu-top">
              <div className="mobile-menu-eyebrow">
                <span className="live-dot" aria-hidden="true" />
                <span>NAVIGATION / LET'S PLAY — 2026</span>
                <span className="mobile-menu-eyebrow-line" aria-hidden="true" />
              </div>
            </div>

            <div className="nav-primary" ref={navPrimaryRef} role="navigation" aria-label="Sections">
              <span
                className="nav-pill-indicator"
                aria-hidden="true"
                style={{ left: indicator.left, width: indicator.width, opacity: indicator.opacity }}
              />
              {primaryLinks.map((link, idx) => {
                const active = link.submenu ? (isActive(link.to) || link.submenu.some(isRouteGroup)) : (link.aliases ? isRouteGroup(link) : isActive(link.to));
                const body = (
                  <>
                    <span className="nav-link-main">
                      <span className="nav-link-num">{link.num}</span>
                      <span className="nav-link-text">
                        <span className="nav-link-label">{link.label}</span>
                        <span className="nav-link-desc">{link.desc}</span>
                      </span>
                    </span>
                    <span className="nav-link-arrow" aria-hidden="true">↗</span>
                  </>
                );

                if (!link.submenu) {
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={active ? 'active' : ''}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setMenuOpen(false)}
                      style={{ '--i': idx }}
                    >
                      {body}
                    </Link>
                  );
                }

                // Entrée de section : le lien garde son accès direct à News ;
                // le chevron ouvre la liste des rubriques éditoriales.
                const submenuId = `nav-submenu-${link.to.replace(/\W+/g, '-')}`;
                return (
                  <div
                    key={link.to}
                    ref={sectionMenuWrapRef}
                    className={`nav-item nav-item--menu${active ? ' active' : ''}${sectionMenuOpen ? ' is-open' : ''}`}
                    onMouseEnter={openSectionMenu}
                    onMouseLeave={scheduleSectionMenuClose}
                    onFocus={openSectionMenu}
                    onBlur={handleSectionMenuBlur}
                  >
                    <Link
                      to={link.to}
                      className={active ? 'active' : ''}
                      aria-current={isActive(link.to) ? 'page' : undefined}
                      onClick={() => setMenuOpen(false)}
                      style={{ '--i': idx }}
                    >
                      {body}
                    </Link>
                    <button
                      type="button"
                      className="nav-submenu-toggle"
                      aria-expanded={sectionMenuOpen}
                      aria-controls={submenuId}
                      aria-label={t.nav.sectionMenuAria || 'Afficher le menu'}
                      onClick={() => (sectionMenuOpen ? closeSectionMenu() : openSectionMenu())}
                    >
                      <svg viewBox="0 0 12 8" width="11" height="8" aria-hidden="true" focusable="false">
                        <path d="M1 1.6 6 6.4l5-4.8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <div className="nav-submenu" id={submenuId}>
                      {link.submenu.map((item, subIdx) => {
                        const itemActive = isRouteGroup(item);
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            className={`nav-submenu-link${itemActive ? ' is-current' : ''}`}
                            aria-current={itemActive ? 'page' : undefined}
                            onClick={() => { setMenuOpen(false); closeSectionMenu(); }}
                            style={{ '--i': idx + (subIdx + 1) / 10 }}
                          >
                            <span className="nav-submenu-text">
                              <span className="nav-submenu-label">{item.label}</span>
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              {/* Sur téléphone, un accès nommé reste disponible dans le menu,
                  même avant connexion (la page /messages affiche le portail). */}
              <Link
                to="/messages"
                className={`nav-messages-link${location.pathname.startsWith('/messages') || location.pathname.startsWith('/messagerie') ? ' active' : ''}`}
                aria-current={location.pathname.startsWith('/messages') || location.pathname.startsWith('/messagerie') ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                style={{ '--i': primaryLinks.length }}
              >
                <span className="nav-link-main">
                  {/* Les deux accès utilitaires suivent les cinq rubriques :
                      06 = messagerie, 07 = profil. */}
                  <span className="nav-link-num">06</span>
                  <span className="nav-link-text">
                    {/* La messagerie a son propre logo : il remplace le libellé
                        texte, gardé pour les lecteurs d'écran. */}
                    <span className="nav-link-label nav-link-label-logo">
                      <LetsTalkLogo className="nav-lets-talk-logo" />
                      <span className="sr-only">{socialText(lang).title}</span>
                    </span>
                    <span className="nav-link-desc lets-talk-label">{socialText(lang).tabMessages}</span>
                  </span>
                </span>
                <span className="nav-link-arrow" aria-hidden="true">↗</span>
              </Link>
              <Link
                to={profileHref}
                className={`nav-profile-link${user ? ' is-player' : ' is-guest'}${isActive('/auth') ? ' active' : ''}`}
                onClick={() => setMenuOpen(false)}
                style={{ '--i': primaryLinks.length + 1 }}
                aria-label={profileAria}
              >
                <span className="nav-link-main">
                  <span className="nav-link-num">07</span>
                  <span className="nav-profile-avatar" aria-hidden="true">
                    <span className="nav-profile-avatar-face">
                      {profileAvatar ? (
                        <img src={profileAvatar} alt="" />
                      ) : user ? (
                        <span className="nav-profile-initials">{profileInitials}</span>
                      ) : (
                        <svg viewBox="0 0 24 24" width="22" height="22" focusable="false">
                          <circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                          <path d="M5.2 19.2c1.3-3.1 3.6-4.5 6.8-4.5s5.5 1.4 6.8 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                        </svg>
                      )}
                    </span>
                    {user ? <span className="nav-online-dot" /> : null}
                  </span>
                  <span className="nav-link-text">
                    <span className="nav-link-label">{t.nav.profile}</span>
                    <span className="nav-link-desc">{user ? `${profileName} · ${profileRank}` : t.nav.login}</span>
                  </span>
                </span>
                {user ? (
                  <span className="nav-profile-level">
                    <small>{t.nav.levelShort}</small>
                    <strong>{profileLevel}</strong>
                  </span>
                ) : (
                  <span className="nav-link-arrow" aria-hidden="true">↗</span>
                )}
              </Link>
            </div>

            <div className="nav-actions">
              <form className="nav-search" ref={searchRef} onSubmit={submitSearch} onFocus={() => { ensureSearchIndex(); setSearchOpen(true); }} role="search" aria-label="Recherche">
                <label className="sr-only" htmlFor="nav-search-input">{t.nav.search.placeholder}</label>
                <span className="nav-search-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </span>
                <input ref={searchInputRef} id="nav-search-input" value={searchValue} onChange={(event) => { ensureSearchIndex(); setSearchValue(event.target.value); setSearchOpen(true); }} onFocus={() => { ensureSearchIndex(); setSearchOpen(true); }} placeholder={t.nav.search.placeholder} autoComplete="off" />
                {searchValue ? (
                  <button type="button" className="nav-search-clear" aria-label="Effacer" onClick={() => { setSearchValue(''); setSearchOpen(false); searchInputRef.current?.focus(); }}>
                    <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                  </button>
                ) : (
                  <span className="nav-search-kbd" aria-hidden="true" onClick={() => { ensureSearchIndex(); setPaletteQuery(''); setPaletteOpen(true); }} style={{cursor:'pointer'}}><span>⌘</span><span>K</span></span>
                )}
                <button type="submit" aria-label={t.nav.search.submit} className="nav-search-submit">
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h9M8 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                {searchOpen && searchValue.trim() && <div className="nav-search-results">
                  {liveSearchResults.length > 0 ? liveSearchResults.map((item) => {
                    const done = item.type === 'quiz' && isQuizFinished(quizProgressState, item.slug);
                    const body = (
                      <>
                        {item.image ? <img src={item.image} alt="" /> : <span className="nav-search-result-blank" aria-hidden="true" />}
                        <span>
                          <small>{searchTypeLabels[item.type]}{done ? ` · ✓ ${t.quiz?.finished || 'FINISHED'}` : ''}</small>
                          <strong>{item.title}</strong>
                        </span>
                      </>
                    );
                    return done
                      ? <span className="nav-search-result is-finished" key={`${item.type}-${item.route}`}>{body}</span>
                      : <Link className="nav-search-result" to={item.route} key={`${item.type}-${item.route}`} onClick={() => setMenuOpen(false)}>{body}</Link>;
                  }) : <span className="nav-search-empty">{t.nav.search.noResults}</span>}
                  {liveSearchResults.length > 0 && <button type="submit" className="nav-search-all">{t.nav.search.viewAll} ↗</button>}
                </div>}
              </form>

              <div className="nav-actions-grid">
                <ThemeToggle />
                <LanguageSwitcher variant="nav" />
                {user ? (
                  <>
                    <div
                      className="nav-profile-wrap"
                      ref={profileWrapRef}
                      onMouseEnter={handleProfileMouseEnter}
                      onMouseLeave={handleProfileMouseLeave}
                      onFocus={handleProfileMouseEnter}
                      onBlur={handleProfileBlur}
                    >
                      <Link
                        to="/auth"
                        className="nav-account connected"
                        onClick={() => { setMenuOpen(false); closeProfileMenu(); }}
                        aria-label={profileAria}
                        title={profileAria}
                        aria-current={isActive('/auth') ? 'page' : undefined}
                        aria-expanded={profileMenuOpen}
                        aria-haspopup="menu"
                      >
                        <span className="nav-account-inner">
                          <span className="nav-account-avatar" aria-hidden="true">
                            <span className="nav-account-avatar-face">
                              {profileAvatar ? (
                                <img src={profileAvatar} alt="" />
                              ) : (
                                <span className="nav-account-initials">{profileInitials}</span>
                              )}
                            </span>
                            <span className="nav-online-dot" />
                          </span>
                          <span className="nav-account-name">
                            {profileName || user.user_metadata?.gamertag || user.email?.split('@')[0] || 'Account'}
                          </span>
                          {profileLevel != null && (
                            <span className="nav-account-level" aria-hidden="true">
                              <small>{t.nav.levelShort}</small>
                              <strong>{profileLevel}</strong>
                            </span>
                          )}
                        </span>
                      </Link>
                      <div className={`nav-profile-dropdown${profileMenuOpen ? ' open' : ''}`} role="menu" aria-hidden={!profileMenuOpen}>
                        <div className="nav-profile-dropdown-head">
                          <span className="nav-profile-dropdown-avatar" aria-hidden="true">
                            {profileAvatar ? <img src={profileAvatar} alt="" /> : <span>{profileInitials}</span>}
                            <span className="nav-online-dot" />
                          </span>
                          <span className="nav-profile-dropdown-meta">
                            <strong>{profileName}</strong>
                            <small>{profileRank} · {t.nav.levelShort} {profileLevel}</small>
                          </span>
                        </div>
                        <div className="nav-profile-dropdown-progress" aria-hidden="true">
                          <span style={{ width: `${Math.min(100, ((summary?.xpProgress ?? 0) * 100) || 34)}%` }} />
                        </div>
                        <nav className="nav-profile-dropdown-links">
                          <Link to="/auth" role="menuitem" onClick={closeProfileMenu}><span>◉</span> {t.nav.profile} <em>↗</em></Link>
                          <Link to="/messages" role="menuitem" onClick={closeProfileMenu}><span className="nav-dropdown-mark"><LetsTalkMark /></span> Messages <em>↗</em></Link>
                          <Link to="/auth#achievements" role="menuitem" onClick={closeProfileMenu}><span>🏆</span> Succès <em>↗</em></Link>
                        </nav>
                        <button type="button" className="nav-profile-dropdown-logout" onClick={handleSignOut} role="menuitem">
                          <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                          {logoutLabel}
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="nav-logout"
                      onClick={handleSignOut}
                      aria-label={logoutLabel}
                      title={logoutLabel}
                    >
                      <svg className="nav-logout-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M9 21H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5M16 17l5-5-5-5M21 12H9" />
                      </svg>
                      <span className="nav-logout-label">{logoutLabel}</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/auth?mode=signin"
                      className="nav-account nav-login"
                      onClick={() => setMenuOpen(false)}
                    >
                      {t.nav.login || 'Log in'}
                    </Link>
                    <Link
                      to="/auth?mode=signup"
                      className="nav-account nav-register"
                      onClick={() => setMenuOpen(false)}
                    >
                      {t.nav.register || 'Register'}
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="mobile-menu-footer">
              <div className="mobile-menu-footer-top">
                <span className="mobile-menu-footer-label">FOLLOW — LET'S PLAY OFFICIEL</span>
                <div className="mobile-menu-socials">
                  <a href="https://www.instagram.com/letsplay.officiel/" target="_blank" rel="noreferrer">IG ↗</a>
                  <a href="https://www.youtube.com/@letsplay.officiel" target="_blank" rel="noreferrer">YT ↗</a>
                </div>
              </div>
              <div className="mobile-menu-footer-bottom">
                <span>{t.footer.copyright}</span>
                <span className="mobile-menu-footer-dot">•</span>
                <span>Algeria / Gaming & Pop Culture</span>
              </div>
              <div className="mobile-menu-hud">
                <span /><span /><span /><span />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {paletteOpen && (
        <div className="cmd-palette-overlay" onMouseDown={() => setPaletteOpen(false)} role="dialog" aria-modal="true" aria-label="Recherche">
          <div className="cmd-palette" onMouseDown={(e) => e.stopPropagation()}>
            <div className="cmd-palette-head">
              <span className="cmd-palette-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" /><path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
              </span>
              <input
                ref={paletteInputRef}
                value={paletteQuery}
                onChange={(e) => { ensureSearchIndex(); setPaletteQuery(e.target.value); }}
                onKeyDown={(e) => { if (e.key === 'Enter') submitPalette(); }}
                placeholder={t.nav.search.placeholder || 'Rechercher…'}
                aria-label={t.nav.search.placeholder}
              />
              <span className="cmd-palette-kbd" aria-hidden="true">ESC</span>
              <button type="button" className="cmd-palette-close" aria-label="Fermer" onClick={() => setPaletteOpen(false)}>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
              </button>
            </div>
            <div className="cmd-palette-meta">
              <span className="cmd-palette-hint"><span className="live-dot" /> {paletteQuery ? `${paletteResults.length} résultats` : 'Tape pour chercher · news, reviews, dossiers, quizz'} </span>
              <span className="cmd-palette-shortcuts"><em>↵</em> ouvrir · <em>ESC</em> fermer</span>
            </div>
            <div className="cmd-palette-results" role="listbox">
              {paletteQuery.trim() ? (
                paletteResults.length > 0 ? (
                  <>
                    {paletteResults.map((item) => {
                      const done = item.type === 'quiz' && isQuizFinished(quizProgressState, item.slug);
                      return done ? (
                        <span key={`${item.type}-${item.route}`} className="cmd-palette-item is-finished" aria-disabled="true">
                          <span className="cmd-palette-item-media">{item.image ? <img src={item.image} alt="" /> : <span className="cmd-palette-item-blank" />}</span>
                          <span className="cmd-palette-item-text"><small>{searchTypeLabels[item.type]} · ✓ {t.quiz?.finished || 'FINISHED'}</small><strong>{item.title}</strong></span>
                          <span className="cmd-palette-item-arrow">✓</span>
                        </span>
                      ) : (
                        <Link key={`${item.type}-${item.route}`} to={item.route} className="cmd-palette-item" onClick={() => setPaletteOpen(false)} role="option">
                          <span className="cmd-palette-item-media">{item.image ? <img src={item.image} alt="" /> : <span className="cmd-palette-item-blank" />}</span>
                          <span className="cmd-palette-item-text"><small>{searchTypeLabels[item.type]}</small><strong>{item.title}</strong></span>
                          <span className="cmd-palette-item-arrow">↗</span>
                        </Link>
                      );
                    })}
                    <button type="button" className="cmd-palette-all" onClick={() => submitPalette()}>
                      Voir tous les résultats pour “{paletteQuery}” ↗
                    </button>
                  </>
                ) : (
                  <span className="cmd-palette-empty">{t.nav.search.noResults} — essaie un autre mot-clé</span>
                )
              ) : (
                <div className="cmd-palette-recent">
                  <small>Accès rapide</small>
                  <div className="cmd-palette-quick">
                    {/* La palette expose chaque sous-rubrique éditoriale même
                        si la barre les rassemble sous une seule entrée. */}
                    {primaryLinks.flatMap((l) => (l.submenu
                      ? l.submenu.map((item) => ({ to: item.to, label: item.label }))
                      : [{ to: l.to, label: l.label }])
                    ).map((l) => (
                      <Link key={l.to} to={l.to} onClick={() => setPaletteOpen(false)}>{l.label} <em>↗</em></Link>
                    ))}
                    <Link to="/search" onClick={() => setPaletteOpen(false)}>Recherche avancée <em>↗</em></Link>
                  </div>
                  <div className="cmd-palette-tips">
                    <span><strong>⌘K</strong> ouvrir</span><span><strong>/</strong> focus</span><span><strong>ESC</strong> fermer</span>
                  </div>
                </div>
              )}
            </div>
            <div className="cmd-palette-foot">
              <span>LET'S PLAY — 2026 · Gaming & Pop Culture</span>
              <span className="cmd-palette-foot-dot">•</span>
              <span>Algeria</span>
            </div>
          </div>
        </div>
      )}

      <main key={location.pathname} className="route-transition">{children}</main>
      <footer className="footer wrap">
        <Link className="brand" to="/" aria-label="Let's Play, home">
          <img className="brand-logo" src={logoSrc} alt="Let’s Play" width="1248" height="905" decoding="async" />
        </Link>
        <p>{t.footer.tagline}</p>
        <div className="footer-links">
          <Link to="/">{t.nav.home}</Link>
          <Link to="/news">{t.nav.news}</Link>
          <Link to="/reviews">{t.nav.reviews}</Link>
          <Link to="/dossiers">{t.nav.dossiers}</Link>
          <Link to="/communaute">{t.nav.community || 'Communauté'}</Link>
          <Link to="/quizz">{t.nav.quiz}</Link>
          {PAGE_JEUX_ACTIVEE && <Link to="/jeu">{t.nav.games || t.nav.videoGames || t.nav.game}</Link>}
          <a href="https://www.instagram.com/letsplay.officiel/" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://www.youtube.com/@letsplay.officiel" target="_blank" rel="noreferrer">YouTube</a>
          <Link to="/mentions-legales">{legal.notice.link}</Link>
          <Link to="/confidentialite">{legal.privacy.link}</Link>
          <a href={`mailto:${LEGAL_CONTACT}`}>{legal.contact}</a>
          <span>{t.footer.copyright}</span>
        </div>
      </footer>
    </AlbumPlaylistProvider>
  );
}
