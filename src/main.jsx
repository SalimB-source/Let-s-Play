// EN PREMIER, et volontairement : ce module comble les API récentes
// (`Object.hasOwn`, `Array.prototype.at`, `structuredClone`, `randomUUID`) sur
// les moteurs anciens — la WebView Android de l'APK, en particulier. Placé
// avant tous les autres imports, il est évalué avant le premier module qui
// s'en sert. Voir `src/lib/navigateursAnciens.js`.
import './lib/navigateursAnciens.js';
import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PAGE_JEUX_ACTIVEE } from './featureFlags';
import './styles.css';
import './motion.css';
import './auth/auth.css';
import './daily-news.css';
import './monthly-releases.css';
import './partners.css';
import './reels-carousel.css';
import './achievements/achievements.css';
import './friends/friends.css';
import './messages/messages.css';
import './messages/calls.css';
import './social/social.css';
import './typography.css';
import './large-screen.css'; // paliers ≥ 1440 px : conteneur, grilles, rythme
import './theme.css';        // thème clair : importé en dernier (surcharge)
import { LanguageProvider } from './i18n/LanguageContext';
import { ThemeProvider } from './theme/ThemeContext';
import Layout from './components/Layout';
import MotionEnhancer from './components/MotionEnhancer';
import Home from './pages/Home';
import { AuthProvider } from './auth/AuthContext';
import { AchievementProvider } from './achievements/AchievementContext';
import AchievementTracker from './achievements/AchievementTracker';
import AchievementPopup from './achievements/AchievementPopup';
import { FriendsProvider } from './friends/FriendsContext';
import { MessagesProvider } from './messages/MessagesContext';
import { CallsProvider } from './messages/CallsContext';
import CallOverlays from './messages/CallOverlays';
import SocialDock from './social/SocialDock';
import { initSinglePlayback } from './lib/videoPlayback';
import { normalizePhoneViewport } from './lib/phoneLayout';
import { applyLaneCountForDevice } from './games/mirageLanes';
import GameLoadBoundary from './games/GameLoadBoundary.jsx';
import ChargementDuel from './games/ChargementDuel.jsx';
import MiseAJourDisponible from './components/MiseAJourDisponible';
import GardeErreur from './components/GardeErreur';
import SessionSablier from './games/SessionSablier';
import LiveReturn from './quizzes/live/LiveReturn';

/**
 * Pages à la demande — le shell (barre, thème, contexte de compte) se charge
 * seul, chaque page arrive quand on l'ouvre.
 *
 * Pourquoi : le bundle d'entrée doit rester léger pour tout le monde. Sans ce
 * découpage, ce sont les articles (`CurrentNews`), les quizz, les dossiers et
 * l'arcade qui partaient dans le même fichier que la page d'accueil — soit
 * plusieurs centaines de kilo-octets téléchargés par un visiteur qui ne lit
 * qu'une brève. `Home` reste importée en dur : c'est la porte d'entrée du
 * site, elle ne doit pas attendre un aller-retour réseau de plus.
 *
 * Le repli est celui des jeux (`RouteLoading`), pour que l'attente ait la même
 * allure partout.
 */
const News = lazy(() => import('./pages/News'));
const Actus = lazy(() => import('./pages/Actus'));
const AllNews = lazy(() => import('./pages/AllNews'));
const GamingNews = lazy(() => import('./pages/GamingNews'));
const CinemaNews = lazy(() => import('./pages/CinemaNews'));
const TechNews = lazy(() => import('./pages/TechNews'));
const EsportsNews = lazy(() => import('./pages/EsportsNews'));
const Calendar = lazy(() => import('./pages/Calendar'));
const Physint = lazy(() => import('./pages/Physint'));
const MetroidRavenous = lazy(() => import('./pages/MetroidRavenous'));
const WarDogs = lazy(() => import('./pages/WarDogs'));
const ZeldaOcarina = lazy(() => import('./pages/ZeldaOcarina'));
const Onimusha = lazy(() => import('./pages/Onimusha'));
const OnimushaMillion = lazy(() => import('./pages/OnimushaMillion'));
const Gta6DualSense = lazy(() => import('./pages/Gta6DualSense'));
const Zelda40th = lazy(() => import('./pages/Zelda40th'));
const MonsterHunterWilds = lazy(() => import('./pages/MonsterHunterWilds'));
const BlizzardNews = lazy(() => import('./pages/BlizzardNews'));
// Une actu ne charge que son propre fichier (voir ArticlePage) ; le registre
// complet, src/pages/CurrentNews.jsx, n'arrive qu'en secours.
const CurrentNews = lazy(() => import('./pages/ArticlePage'));
const Reviews = lazy(() => import('./pages/Reviews'));
const TestArticle = lazy(() => import('./pages/TestArticle'));
const Dossiers = lazy(() => import('./pages/Dossiers'));
const DossierPage = lazy(() => import('./pages/DossierPage'));
const DzDev = lazy(() => import('./pages/DzDev'));
const Retro = lazy(() => import('./pages/Retro'));
const DzDevHicosoft = lazy(() => import('./pages/DzDevHicosoft'));
const DzDevArticle = lazy(() => import('./pages/DzDevArticle'));
const Search = lazy(() => import('./pages/Search'));
const QuizzesPage = lazy(() => import('./quizzes/QuizzesPage'));
const QuizPage = lazy(() => import('./quizzes/QuizPage'));
const LiveQuizPage = lazy(() => import('./quizzes/live/LiveQuizPage'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Games = lazy(() => import('./pages/Games'));
const Legal = lazy(() => import('./pages/Legal'));
const Auth = lazy(() => import('./pages/Auth'));
const Profile = lazy(() => import('./pages/Profile'));
const MessagesPage = lazy(() => import('./messages/MessagesPage'));
const CommunityPage = lazy(() => import('./community/CommunityPage'));
// Écran d'entrée du Sablier : propose l'installeur PC ou le navigateur AVANT
// de tirer le chunk du duel (voir src/games/RpgEntryChoice.jsx).
const RpgEntryChoice = lazy(() => import('./games/RpgEntryChoice'));
const RpgConnexionRequise = lazy(() => import('./games/RpgConnexionRequise'));
// Le Sablier en ligne : salon du défi puis plateau. Chunk séparé du duel solo —
// on n'y télécharge pas le moteur local, tout vient de l'arbitre.
const RpgPvpSalon = lazy(() => import('./games/RpgPvpSalon'));
const MirageRushPage = lazy(() => import('./games/MirageRushPage'));
const ViceCityRushPage = lazy(() => import('./games/ViceCityRushPage'));
// Prototype de RPG tour par tour « Le Sablier » (dossier : docs/rpg/).

/** Écran d'attente d'une page à la demande — mêmes marges que les replis des jeux. */
function RouteLoading({ label = 'Chargement…' }) {
  return <div className="wrap" style={{ minHeight: '60vh', paddingTop: 80 }}>{label}</div>;
}

function App() {
  return (
    <ThemeProvider>
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <LiveReturn />
          {/* Les succès suivent les actions du joueur (navigation, lecture,
              vidéo, commentaires, langue, compte). Le fournisseur est placé
              dans le routeur : le suivi lit la route courante. */}
          {/* Les amis (liste, demandes, présence) et la messagerie 1-à-1
              suivent le compte connecté et partagent la même fenêtre sociale
              (en bas à droite, plein écran sur mobile) : `SocialDock`. Les
              boutons « Ajouter en ami » / « Message » des profils et les
              raccourcis du hub lisent les deux mêmes contextes. */}
          <FriendsProvider>
          <MessagesProvider>
          {/* Les appels vocaux/vidéo vivent à côté de la messagerie : ils
              s'adressent aux amis en ligne, vérifient les blocages et
              déposent leur trace dans les discussions. Les surfaces
              (appel entrant, panneau d'appel) se rendent au-dessus de
              tout, comme la fenêtre sociale. */}
          <CallsProvider>
          <AchievementProvider>
            <Layout>
              <MotionEnhancer />
              <AchievementTracker />
              {/* Une seule frontière pour toutes les pages à la demande : la
                  barre, le fond et les surcouches (appels, succès, messagerie)
                  restent en place pendant que la page arrive. Les jeux gardent
                  leur repli nommé, plus bas. */}
              <Suspense fallback={<RouteLoading />}>
              <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/actus" element={<Actus />} />
            <Route path="/news" element={<News />} />
            <Route path="/news/articles" element={<AllNews />} />
            <Route path="/news/gaming" element={<GamingNews />} />
            <Route path="/news/cinema" element={<CinemaNews />} />
            {/* Actus cinéma : les cartes du hub `/news/cinema` pointent vers
                /news/cinema/<slug> ; les clés d'article correspondantes dans
                CurrentNews sont préfixées « cinema/ » (ex. :
                cinema/jojo-steel-ball-run-episode-2). */}
            <Route path="/news/cinema/:slug" element={<CurrentNews slugPrefix="cinema/" />} />
            {/* Actus tech : troisième zone du hub `/news` (gaming / cinéma /
                tech), même mécanique que le cinéma — clés d'article préfixées
                « tech/ » dans CurrentNews (ex. :
                tech/starship-flight-14-premier-vol-orbital). */}
            <Route path="/news/tech" element={<TechNews />} />
            <Route path="/news/tech/:slug" element={<CurrentNews slugPrefix="tech/" />} />
            {/* Actus esports : quatrième zone du hub `/news`, même mécanique —
                clés d'article préfixées « esports/ » dans CurrentNews. Les
                actus esport antérieures gardent leur route d'origine (voir
                src/news/esports.js). */}
            <Route path="/news/esports" element={<EsportsNews />} />
            <Route path="/news/esports/:slug" element={<CurrentNews slugPrefix="esports/" />} />
            <Route path="/calendrier" element={<Calendar />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/news/physint" element={<Physint />} />
            <Route path="/news/metroid-ravenous" element={<MetroidRavenous />} />
            <Route path="/news/wardogs" element={<WarDogs />} />
            <Route path="/news/zelda-ocarina" element={<ZeldaOcarina />} />
              <Route path="/reviews/onimusha" element={<Onimusha />} />
              <Route path="/reviews/:slug" element={<TestArticle />} />
            <Route path="/news/onimusha-million" element={<OnimushaMillion />} />
            <Route path="/news/gta6-dualsense" element={<Gta6DualSense />} />
            <Route path="/news/zelda-40th" element={<Zelda40th />} />
            <Route path="/news/monster-hunter-wilds" element={<MonsterHunterWilds />} />
            <Route path="/news/starcraft-fps" element={<BlizzardNews slug="starcraft-fps" />} />
            <Route path="/news/diablo-v" element={<BlizzardNews slug="diablo-v" />} />
            <Route path="/news/diablo-switch-2" element={<BlizzardNews slug="diablo-switch-2" />} />
            <Route path="/news/diablo-netflix" element={<BlizzardNews slug="diablo-netflix" />} />
            <Route path="/news/persona-6-switch-2" element={<CurrentNews slug="persona-6-switch-2" />} />
            <Route path="/news/last-of-us-ii-mod" element={<CurrentNews slug="last-of-us-ii-mod" />} />
            <Route path="/news/cyberpunk-2077-battlenet" element={<CurrentNews slug="cyberpunk-2077-battlenet" />} />
            <Route path="/news/rayman-legends-retold" element={<CurrentNews slug="rayman-legends-retold" />} />
            <Route path="/news/fire-emblem-fortunes-weave" element={<CurrentNews slug="fire-emblem-fortunes-weave" />} />
            <Route path="/news/wolverine-exclu-ps5" element={<CurrentNews slug="wolverine-exclu-ps5" />} />
            <Route path="/news/kingdom-hearts-4-coco" element={<CurrentNews slug="kingdom-hearts-4-coco" />} />
            <Route path="/news/tokyo-game-show-2026-annulation" element={<CurrentNews slug="tokyo-game-show-2026-annulation" />} />
            <Route path="/news/eshop-switch-2-20-septembre" element={<CurrentNews slug="eshop-switch-2-20-septembre" />} />
            <Route path="/news/netmarble-tgs-2026" element={<CurrentNews slug="netmarble-tgs-2026" />} />
            <Route path="/news/control-resonant-24-septembre" element={<CurrentNews slug="control-resonant-24-septembre" />} />
            <Route path="/news/sorties-24-septembre" element={<CurrentNews slug="sorties-24-septembre" />} />
            <Route path="/news/sony-licence-jeux-numeriques" element={<CurrentNews slug="sony-licence-jeux-numeriques" />} />
            <Route path="/news/ea-sports-fc-27-carriere-dynamique" element={<CurrentNews slug="ea-sports-fc-27-carriere-dynamique" />} />
            <Route path="/news/hellraiser-revival-sortie" element={<CurrentNews slug="hellraiser-revival-sortie" />} />
            {/* Actus gaming du 02.12.2026 : les clés sans préfixe de l'édition du
                jour reçoivent leur route explicite. Attention, le slug du point
                d'étape Rayman existait déjà : la nouvelle clé porte les horaires
                de sortie, la route ci-dessus reste celle de l'article de fond. */}
            {/* Actus gaming du 04.12.2026 : les trois clés sans préfixe de
                l'édition du jour reçoivent leur route explicite, comme les
                éditions précédentes. L'actu cinéma est servie par
                /news/cinema/:slug (clé « cinema/les-brises-… »). */}
            {/* Actus gaming du 05.12.2026 : les trois clés sans préfixe de
                l'édition du jour reçoivent leur route explicite. L'actu cinéma
                est servie par /news/cinema/:slug (clé « cinema/gift-… »). */}
            {/* Actus gaming du 13.12.2026 : les trois clés sans préfixe de
                l'édition du jour reçoivent leur route explicite. L'actu cinéma
                est servie par /news/cinema/:slug (clé « cinema/tantara-… »)
                et l'actu tech par /news/tech/:slug (clé « tech/gpt-6-3-… »). */}
            {/* Actu gaming du 01.01.2027 : la seule clé sans préfixe de
                l'édition du jour reçoit sa route explicite. Les actus esports,
                cinéma et tech sont servies par /news/esports/:slug,
                /news/cinema/:slug et /news/tech/:slug. */}
            <Route path="/news/ps-plus-janvier-2027-ghost-of-yotei-legends-30-decembre" element={<CurrentNews slug="ps-plus-janvier-2027-ghost-of-yotei-legends-30-decembre" />} />
            {/* Actu gaming du 31.12.2026 : la seule clé sans préfixe de
                l'édition du jour reçoit sa route explicite. Les actus esports,
                cinéma et tech sont servies par /news/esports/:slug,
                /news/cinema/:slug et /news/tech/:slug. */}
            <Route path="/news/stalker-2-teases-make-a-wish-30-decembre" element={<CurrentNews slug="stalker-2-teases-make-a-wish-30-decembre" />} />
            {/* Actu gaming du 30.12.2026 : la seule clé sans préfixe de
                l'édition du jour reçoit sa route explicite. Les actus esports,
                cinéma et tech sont servies par /news/esports/:slug,
                /news/cinema/:slug et /news/tech/:slug. */}
            <Route path="/news/iron-man-trailer-direct-20-janvier-30-decembre" element={<CurrentNews slug="iron-man-trailer-direct-20-janvier-30-decembre" />} />
            {/* Actu gaming du 29.12.2026 : la seule clé sans préfixe de
                l'édition du jour reçoit sa route explicite. Les actus esports,
                cinéma et tech sont servies par /news/esports/:slug,
                /news/cinema/:slug et /news/tech/:slug. */}
            <Route path="/news/elder-scrolls-heritage-innovation-xbox-wire-28-decembre" element={<CurrentNews slug="elder-scrolls-heritage-innovation-xbox-wire-28-decembre" />} />
            {/* Actu gaming du 28.12.2026 : la seule clé sans préfixe de
                l'édition du jour reçoit sa route explicite. Les actus esports,
                cinéma et tech sont servies par /news/esports/:slug,
                /news/cinema/:slug et /news/tech/:slug. */}
            <Route path="/news/nintendo-today-mise-a-jour-5-0-24-decembre" element={<CurrentNews slug="nintendo-today-mise-a-jour-5-0-24-decembre" />} />
            {/* Actu gaming du 27.12.2026 : la seule clé sans préfixe de
                l'édition du jour reçoit sa route explicite. Les actus esports,
                cinéma et tech sont servies par /news/esports/:slug,
                /news/cinema/:slug et /news/tech/:slug. */}
            <Route path="/news/xbox-creations-joueurs-impossibles-22-decembre" element={<CurrentNews slug="xbox-creations-joueurs-impossibles-22-decembre" />} />
            {/* Actu gaming du 26.12.2026 : la seule clé sans préfixe de
                l'édition du jour reçoit sa route explicite. Les actus esports,
                cinéma et tech sont servies par /news/esports/:slug,
                /news/cinema/:slug et /news/tech/:slug. */}
            <Route path="/news/starward-collaboration-nanoha-exceeds-24-decembre" element={<CurrentNews slug="starward-collaboration-nanoha-exceeds-24-decembre" />} />
            {/* Actu gaming du 25.12.2026 : la seule clé sans préfixe de
                l'édition du jour reçoit sa route explicite. Les actus esports,
                cinéma et tech sont servies par /news/esports/:slug,
                /news/cinema/:slug et /news/tech/:slug. */}
            <Route path="/news/nintendo-pux-filiale-1er-avril-2027" element={<CurrentNews slug="nintendo-pux-filiale-1er-avril-2027" />} />
            {/* Actus gaming du 24.12.2026 : les deux clés sans préfixe de
                l'édition du jour reçoivent leur route explicite. L'actu cinéma
                est servie par /news/cinema/:slug (clé « cinema/avengers-… »)
                et l'actu tech par /news/tech/:slug (clé « tech/spacex-… »). */}
            <Route path="/news/platinumgames-project-gg-en-pause-23-decembre" element={<CurrentNews slug="platinumgames-project-gg-en-pause-23-decembre" />} />
            <Route path="/news/nintendo-switch-2-demos-gratuites-fetes-2026" element={<CurrentNews slug="nintendo-switch-2-demos-gratuites-fetes-2026" />} />
            {/* Actus gaming du 23.12.2026 : les deux clés sans préfixe de
                l'édition du jour reçoivent leur route explicite. L'actu cinéma
                est servie par /news/cinema/:slug (clé « cinema/avengers-… »)
                et l'actu tech par /news/tech/:slug (clé « tech/nasa-voyager-… »). */}
            <Route path="/news/resident-evil-requiem-echoes-of-spencer-19-mars-2027" element={<CurrentNews slug="resident-evil-requiem-echoes-of-spencer-19-mars-2027" />} />
            <Route path="/news/avatar-legends-fighting-game-tagah-patch-5-0" element={<CurrentNews slug="avatar-legends-fighting-game-tagah-patch-5-0" />} />
            {/* Actus gaming du 22.12.2026 : les deux clés sans préfixe de
                l'édition du jour reçoivent leur route explicite. L'actu cinéma
                est servie par /news/cinema/:slug (clé « cinema/one-piece-… »)
                et l'actu tech par /news/tech/:slug (clé « tech/windows-11-… »). */}
            <Route path="/news/stalker-2-mods-ps5-mise-a-jour-2-1-5" element={<CurrentNews slug="stalker-2-mods-ps5-mise-a-jour-2-1-5" />} />
            <Route path="/news/xbox-bilan-2026-experience-console-21-decembre" element={<CurrentNews slug="xbox-bilan-2026-experience-console-21-decembre" />} />
            {/* Actus gaming du 21.12.2026 : les deux clés sans préfixe de
                l'édition du jour reçoivent leur route explicite. L'actu cinéma
                est servie par /news/cinema/:slug (clé « cinema/untold-… »)
                et l'actu tech par /news/tech/:slug (clé « tech/anthropic-… »). */}
            <Route path="/news/wuthering-waves-4-0-homebound-into-twilight-scars-and-all-22-decembre" element={<CurrentNews slug="wuthering-waves-4-0-homebound-into-twilight-scars-and-all-22-decembre" />} />
            <Route path="/news/raft-the-deep-expansion-2027" element={<CurrentNews slug="raft-the-deep-expansion-2027" />} />
            {/* Actus gaming du 20.12.2026 : les deux clés sans préfixe de
                l'édition du jour reçoivent leur route explicite. L'actu cinéma
                est servie par /news/cinema/:slug (clé « cinema/ray-gunn-… »)
                et l'actu tech par /news/tech/:slug (clé « tech/meta-muse-… »). */}
            <Route path="/news/xbox-sorties-21-25-decembre-neuf-jeux" element={<CurrentNews slug="xbox-sorties-21-25-decembre-neuf-jeux" />} />
            <Route path="/news/game-pass-bethesda-dlc-17-decembre" element={<CurrentNews slug="game-pass-bethesda-dlc-17-decembre" />} />
            {/* Actus gaming du 14.12.2026 : les trois clés sans préfixe de
                l'édition du jour reçoivent leur route explicite. L'actu cinéma
                est servie par /news/cinema/:slug (clé « cinema/girls-like-… »)
                et l'actu tech par /news/tech/:slug (clé « tech/whatsapp-… »). */}
            <Route path="/news/frostpunk-2-the-surge-14-decembre" element={<CurrentNews slug="frostpunk-2-the-surge-14-decembre" />} />
            <Route path="/news/monster-hunter-wilds-ascendance-fin-beta-15-decembre" element={<CurrentNews slug="monster-hunter-wilds-ascendance-fin-beta-15-decembre" />} />
            <Route path="/news/path-of-exile-2-958-000-joueurs-14-decembre" element={<CurrentNews slug="path-of-exile-2-958-000-joueurs-14-decembre" />} />
            <Route path="/news/pgc-2026-finale-istanbul-13-decembre" element={<CurrentNews slug="pgc-2026-finale-istanbul-13-decembre" />} />
            <Route path="/news/the-game-awards-2026-palmares-11-decembre" element={<CurrentNews slug="the-game-awards-2026-palmares-11-decembre" />} />
            <Route path="/news/silver-palace-lancement-mondial-14-decembre" element={<CurrentNews slug="silver-palace-lancement-mondial-14-decembre" />} />
            {/* Actus gaming du 09.12.2026 : les deux clés sans préfixe de
                l'édition du jour reçoivent leur route explicite. L'actu cinéma
                est servie par /news/cinema/:slug (clé « cinema/maxton-… »)
                et l'actu tech par /news/tech/:slug (clé « tech/anthropic-… »). */}
            <Route path="/news/riders-republic-switch-2-9-decembre" element={<CurrentNews slug="riders-republic-switch-2-9-decembre" />} />
            <Route path="/news/arkheron-bonfire-fermeture-9-decembre" element={<CurrentNews slug="arkheron-bonfire-fermeture-9-decembre" />} />
            {/* Actus gaming du 08.12.2026 : les trois clés sans préfixe de
                l'édition du jour reçoivent leur route explicite. L'actu cinéma
                est servie par /news/cinema/:slug (clé « cinema/only-murders-… »)
                et l'actu tech par /news/tech/:slug (clé « tech/contexte-… »). */}
            <Route path="/news/dragonwilds-luminance-8-decembre" element={<CurrentNews slug="dragonwilds-luminance-8-decembre" />} />
            <Route path="/news/minecraft-deep-freeze-8-decembre" element={<CurrentNews slug="minecraft-deep-freeze-8-decembre" />} />
            <Route path="/news/vr-games-showcase-hiver-2026" element={<CurrentNews slug="vr-games-showcase-hiver-2026" />} />
            {/* Actus gaming du 07.12.2026 : les deux clés sans préfixe de
                l'édition du jour reçoivent leur route explicite. L'actu cinéma
                est servie par /news/cinema/:slug (clé « cinema/spider-man-… »). */}
            <Route path="/news/coral-island-switch-2-7-decembre" element={<CurrentNews slug="coral-island-switch-2-7-decembre" />} />
            <Route path="/news/darktide-sisters-novitiate-7-decembre" element={<CurrentNews slug="darktide-sisters-novitiate-7-decembre" />} />
            {/* Actus gaming du 06.12.2026 : les trois clés sans préfixe de
                l'édition du jour reçoivent leur route explicite. L'actu cinéma
                est servie par /news/cinema/:slug (clé « cinema/spider-man-… »). */}
            <Route path="/news/fortnite-infinite-nouvelle-ere-6-decembre" element={<CurrentNews slug="fortnite-infinite-nouvelle-ere-6-decembre" />} />
            <Route path="/news/path-of-exile-2-1-0-11-decembre-6-decembre" element={<CurrentNews slug="path-of-exile-2-1-0-11-decembre-6-decembre" />} />
            <Route path="/news/playstation-link-accessoires-tiers-6-decembre" element={<CurrentNews slug="playstation-link-accessoires-tiers-6-decembre" />} />
            <Route path="/news/wolverine-maj-decembre-5-decembre" element={<CurrentNews slug="wolverine-maj-decembre-5-decembre" />} />
            <Route path="/news/wholesome-snack-2026-recapitulatif-5-decembre" element={<CurrentNews slug="wholesome-snack-2026-recapitulatif-5-decembre" />} />
            <Route path="/news/talos-principle-3-date-11-mars-2027-5-decembre" element={<CurrentNews slug="talos-principle-3-date-11-mars-2027-5-decembre" />} />
            <Route path="/news/halo-methodical-games-4-decembre" element={<CurrentNews slug="halo-methodical-games-4-decembre" />} />
            <Route path="/news/divinity-most-wanted-pc-gaming-show-4-decembre" element={<CurrentNews slug="divinity-most-wanted-pc-gaming-show-4-decembre" />} />
            <Route path="/news/monster-hunter-wilds-switch-2-4-decembre" element={<CurrentNews slug="monster-hunter-wilds-switch-2-4-decembre" />} />
            <Route path="/news/gta-6-time-meilleur-jeu-2026-2-decembre" element={<CurrentNews slug="gta-6-time-meilleur-jeu-2026-2-decembre" />} />
            <Route path="/news/game-awards-players-voice-ps-blog-votes-2-decembre" element={<CurrentNews slug="game-awards-players-voice-ps-blog-votes-2-decembre" />} />
            <Route path="/news/rayman-legends-retold-horaires-3-decembre" element={<CurrentNews slug="rayman-legends-retold-horaires-3-decembre" />} />
            {/* Actus gaming du 18.10.2026 (aujourd'hui), du 17.10 et du 16.10.2026 :
                comme pour les éditions précédentes, les clés sans préfixe de ces
                éditions reçoivent leur route explicite. Les actus cinéma et tech
                sont servies par /news/cinema/:slug et /news/tech/:slug. */}
            <Route path="/news/zelda-ocarina-of-time-switch-2-affichages-hud" element={<CurrentNews slug="zelda-ocarina-of-time-switch-2-affichages-hud" />} />
            <Route path="/news/peak-console-edition-crossplay-22-octobre" element={<CurrentNews slug="peak-console-edition-crossplay-22-octobre" />} />
            <Route path="/news/steam-ensembles-de-succes-beta" element={<CurrentNews slug="steam-ensembles-de-succes-beta" />} />
            <Route path="/news/total-war-shogun-2-complete-edition-retiree" element={<CurrentNews slug="total-war-shogun-2-complete-edition-retiree" />} />
            <Route path="/news/modern-warfare-4-campagne-acces-anticipe" element={<CurrentNews slug="modern-warfare-4-campagne-acces-anticipe" />} />
            <Route path="/news/beast-of-reincarnation-fin-cycle-mises-a-jour" element={<CurrentNews slug="beast-of-reincarnation-fin-cycle-mises-a-jour" />} />
            {/* Actus gaming du 15.10.2026 : les clés sans préfixe de l'édition du
                jour reçoivent leur route explicite, comme les articles de la
                rédaction (la route générique /news/:slug les servirait aussi). */}
            <Route path="/news/gta-6-trailer-de-lancement" element={<CurrentNews slug="gta-6-trailer-de-lancement" />} />
            <Route path="/news/zelda-ocarina-of-time-nouvelle-presentation" element={<CurrentNews slug="zelda-ocarina-of-time-nouvelle-presentation" />} />
            {/* Actus gaming du 14.10.2026 et du 11.10.2026 : les clés sans préfixe
                (hors cinéma et tech) reçoivent leur route explicite, comme les
                articles de la rédaction. */}
            <Route path="/news/sonic-racing-crossworlds-annee-2" element={<CurrentNews slug="sonic-racing-crossworlds-annee-2" />} />
            <Route path="/news/tekken-8-roger-jr-ace-combat-8-million" element={<CurrentNews slug="tekken-8-roger-jr-ace-combat-8-million" />} />
            <Route path="/news/ghost-tsushima-legends-anime-2028" element={<CurrentNews slug="ghost-tsushima-legends-anime-2028" />} />
            <Route path="/news/gta-6-cloud-pc-dementi-xbox" element={<CurrentNews slug="gta-6-cloud-pc-dementi-xbox" />} />
            <Route path="/news/gta-6-satire-monde-invente" element={<CurrentNews slug="gta-6-satire-monde-invente" />} />
            <Route path="/news/physint-budget-400-millions-xbox" element={<CurrentNews slug="physint-budget-400-millions-xbox" />} />
            <Route path="/news/minecraft-the-sift-nouvelle-dimension" element={<CurrentNews slug="minecraft-the-sift-nouvelle-dimension" />} />
            <Route path="/news/god-of-war-laufey-precommandes-arc-serpent" element={<CurrentNews slug="god-of-war-laufey-precommandes-arc-serpent" />} />
            <Route path="/news/minecraft-world-hotel-chessington-2027" element={<CurrentNews slug="minecraft-world-hotel-chessington-2027" />} />
            <Route path="/news/the-witcher-3-remastered-sortie-29-septembre" element={<CurrentNews slug="the-witcher-3-remastered-sortie-29-septembre" />} />
            <Route path="/news/xbox-nadella-restructuration" element={<CurrentNews slug="xbox-nadella-restructuration" />} />
            {/* Route générique des actus de la rédaction : les slugs
                statiques ci-dessus restent prioritaires ; un slug inconnu
                affiche la page 404 (CurrentNews rend NotFound). */}
            <Route path="/news/:slug" element={<CurrentNews />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/dossiers" element={<Dossiers />} />
            <Route path="/dz-dev" element={<DzDev />} />
            <Route path="/dz-dev/hicosoft" element={<DzDevHicosoft />} />
            {/* L’ancien portrait s’appelait « Ahras Studio » et vivait à
                /dz-dev/ahras-studio : on renvoie l’URL historique vers le
                nouveau slug pour ne pas casser les liens et le référencement. */}
            <Route path="/dz-dev/ahras-studio" element={<Navigate to="/dz-dev/last-lion" replace />} />
            {/* Portraits génériques (slug → dzDevArticlesData.js) : les slugs
                statiques ci-dessus restent prioritaires ; un slug inconnu
                redirige vers l’annuaire (DzDevArticle rend Navigate). */}
            <Route path="/dz-dev/:slug" element={<DzDevArticle />} />
            <Route path="/dossiers/pourquoi-les-souls" element={<DossierPage slug="pourquoi-les-souls" />} />
            <Route path="/dossiers/goya-hicosoft" element={<DossierPage slug="goya-hicosoft" />} />
            <Route path="/dossiers/games-comic-con-dzair" element={<DossierPage slug="games-comic-con-dzair" />} />
            <Route path="/dossiers/let-play-awards-2025" element={<DossierPage slug="let-play-awards-2025" />} />
            <Route path="/dossiers/heritage-playstation-1" element={<DossierPage slug="heritage-playstation-1" />} />
            <Route path="/dossiers/choc-generations-gaming" element={<DossierPage slug="choc-generations-gaming" />} />
            <Route path="/dossiers/20-ans-xbox-360" element={<DossierPage slug="20-ans-xbox-360" />} />
            <Route path="/dossiers/25-ans-playstation-2" element={<DossierPage slug="25-ans-playstation-2" />} />
            <Route path="/dossiers/samsung-s85f-gta-6" element={<DossierPage slug="samsung-s85f-gta-6" />} />
            <Route path="/search" element={<Search />} />
            {/* Quizz gaming : grille + quizz du jour (`/quizz`), partie par
                slug, alias anglais `/quiz` comme `/calendar` pour le
                calendrier. */}
            <Route path="/quizz" element={<QuizzesPage />} />
            <Route path="/quiz" element={<QuizzesPage />} />
            <Route path="/quizzes" element={<QuizzesPage />} />
            {/* Quizz en direct : accueil des rooms, puis une room par code. */}
            <Route path="/quizz/direct" element={<LiveQuizPage />} />
            <Route path="/quizz/direct/:code" element={<LiveQuizPage />} />
            <Route path="/quizz/:slug" element={<QuizPage />} />
            <Route path="/quiz/:slug" element={<QuizPage />} />
            {/* Rétro : articles sur les jeux, les consoles et l’émulation. */}
            <Route path="/retro" element={<Retro />} />
            <Route path="/retro/:slug" element={<Retro />} />
            {/* Arcade : `/jeu` et ses alias présentent Le Sablier, avec un
                accès au parcours jouable dans le navigateur. L'activation de
                la vitrine et de son lien de navigation est pilotée par
                `PAGE_JEUX_ACTIVEE` dans `featureFlags.js`. */}
            <Route path="/jeu" element={PAGE_JEUX_ACTIVEE ? <Games /> : <Navigate to="/" replace />} />
            <Route path="/jeux" element={PAGE_JEUX_ACTIVEE ? <Games /> : <Navigate to="/" replace />} />
            <Route path="/jeux-video" element={PAGE_JEUX_ACTIVEE ? <Games /> : <Navigate to="/" replace />} />
            <Route path="/lets-play" element={PAGE_JEUX_ACTIVEE ? <Games /> : <Navigate to="/" replace />} />
            <Route path="/jeu/mirage-rush" element={<Suspense fallback={<RouteLoading label="Chargement de Mirage Rush…" />}><MirageRushPage /></Suspense>} />
            <Route path="/jeu/vice-city-rush" element={<Suspense fallback={<RouteLoading label="Chargement de Vice City Rush…" />}><ViceCityRushPage /></Suspense>} />
            <Route path="/jeu/sablier-de-bab-el" element={<RpgConnexionRequise invite><SessionSablier><GameLoadBoundary jeu="Le Sablier"><Suspense fallback={<ChargementDuel />}><RpgEntryChoice variantesPlateaux /></Suspense></GameLoadBoundary></SessionSablier></RpgConnexionRequise>} />
            {/* Duel en ligne : le salon sans code crée un défi, le salon avec
                code rejoint une invitation. Le lien d'invitation est un chemin
                réel (`…/defi/AB12CD34`) pour qu'il se colle partout. */}
            <Route path="/jeu/sablier-de-bab-el/defi" element={<RpgConnexionRequise><SessionSablier><GameLoadBoundary jeu="Le Sablier"><Suspense fallback={<RouteLoading label="Chargement du duel en ligne…" />}><RpgPvpSalon /></Suspense></GameLoadBoundary></SessionSablier></RpgConnexionRequise>} />
            <Route path="/jeu/sablier-de-bab-el/defi/:code" element={<RpgConnexionRequise><SessionSablier><GameLoadBoundary jeu="Le Sablier"><Suspense fallback={<RouteLoading label="Chargement du duel en ligne…" />}><RpgPvpSalon /></Suspense></GameLoadBoundary></SessionSablier></RpgConnexionRequise>} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/register" element={<Auth initialMode="signup" />} />
            <Route path="/profile/:userId" element={<Profile />} />
            <Route path="/profil/:userId" element={<Profile />} />
            <Route path="/u/:userId" element={<Profile />} />
            {/* Messagerie : une vraie page (surtout pour le mobile, où le
                pop-up laisse place au plein écran) — liste et discussion par
                URL, alias français `/messagerie`. */}
            <Route path="/communaute" element={<CommunityPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/messages/:peerId" element={<MessagesPage />} />
            <Route path="/messagerie" element={<MessagesPage />} />
            <Route path="/messagerie/:peerId" element={<MessagesPage />} />
            <Route path="/mentions-legales" element={<Legal page="notice" />} />
            <Route path="/confidentialite" element={<Legal page="privacy" />} />
            <Route path="*" element={<NotFound />} />
              </Routes>
              </Suspense>
            </Layout>
            <AchievementPopup />
            <SocialDock />
            <CallOverlays />
            {/* La relance de mise à jour : à la racine, hors de `Layout`, pour
                qu'elle parle aussi sur la table de duel et par-dessus les
                surcouches. */}
            <MiseAJourDisponible />
          </AchievementProvider>
          </CallsProvider>
          </MessagesProvider>
          </FriendsProvider>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
    </ThemeProvider>
  );
}

// Une seule vidéo à la fois : dès qu'un lecteur YouTube démarre, le
// coordinateur met en pause tous les autres lecteurs de la page.
initSinglePlayback();

// Sur un téléphone dont le navigateur a élargi la fenêtre de mise en page
// (zoom de page mémorisé par Safari, « version ordinateur », WebView qui
// ignore `<meta viewport>`), on réapplique le viewport de l'écran AVANT le
// premier rendu : la page repart à l'échelle 1 et les requêtes média mobiles
// s'appliquent. Appelée aussi juste après le montage : Safari applique
// parfois son zoom mémorisé une fois la page déjà chargée.
normalizePhoneViewport();

// Mirage Rush se joue sur trois voies sur téléphone — navigateur comme
// application — et sur quatre sur ordinateur et tablette (voir
// src/games/mirageLanes.js). Le choix est fait ici, une seule fois, AVANT le
// premier rendu : les courses, les rivaux du Duel et le décor lisent la piste
// au moment de construire la partie.
applyLaneCountForDevice();

createRoot(document.getElementById('root')).render(
  // Le filet de dernier recours : une erreur de rendu non rattrapée vidait la
  // page sans rien dire (écran noir dans l'APK). Voir `GardeErreur.jsx`.
  <GardeErreur>
    <App />
  </GardeErreur>,
);

/**
 * Retire l'amorce de `index.html` dès que React a posé son premier écran.
 *
 * L'amorce est du HTML pur : elle s'affiche même si le module compilé ne
 * s'exécute jamais (moteur trop ancien) — c'est le script de secours
 * d'`index.html` qui prend alors le relais avec un message lisible. Ici, on ne
 * la retire que lorsque `#root` a réellement des enfants : retirer à l'aveugle
 * laisserait un écran vide pendant tout le temps de montage.
 */
function retirerAmorce() {
  const racine = document.getElementById('root');
  const amorce = document.getElementById('amorce');
  if (!amorce) return;
  if (racine && racine.childElementCount > 0) {
    amorce.remove();
    // Texte statique de l'article (scripts/prerender-seo.mjs), relayé par React.
    document.getElementById('contenu-statique')?.remove();
    // Si le panneau de secours s'était affiché (erreur signalée pendant le
    // chargement, fichier pas encore publié), le site qui démarre le referme :
    // une page qui marche ne doit jamais rester couverte par un message
    // d'échec.
    const secours = document.getElementById('secours');
    if (secours) secours.style.display = 'none';
    return;
  }
  // Douze secondes au plus : au-delà, c'est le panneau de secours qui parle.
  if (typeof performance !== 'undefined' && performance.now() > 12000) return;
  requestAnimationFrame(retirerAmorce);
}
requestAnimationFrame(retirerAmorce);

setTimeout(normalizePhoneViewport, 400);
setTimeout(normalizePhoneViewport, 1500);

// PWA : enregistre le service worker pour précacher les assets du jeu
// (images, audio, etc.) dès l'installation, afin qu'ils soient disponibles
// hors ligne. Le SW télécharge la liste générée au build (precache-assets.json).
function enregistrerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const swUrl = `${import.meta.env.BASE_URL}sw.js`;
  window.addEventListener('load', () => {
    // Ne pas recharger automatiquement au `controllerchange` : un reload
    // interrompt une partie en cours et renvoie au menu. Le nouveau SW prend
    // le contrôle via skipWaiting/clients.claim (sw.js) et la navigation est
    // network-first, donc la bannière MiseAJourDisponible suffit pour proposer
    // le rechargement quand l'utilisateur est prêt.
    navigator.serviceWorker.register(swUrl, {
      scope: import.meta.env.BASE_URL,
      // Ne jamais réutiliser une copie HTTP en cache de sw.js :
      // Android WebView doit vérifier la version publiée à chaque contrôle.
      updateViaCache: 'none',
    }).then((registration) => {
      // Demande explicitement au navigateur de vérifier le nouveau SW.
      // Un échec réseau reste sans conséquence : le SW actif continue.
      registration.update().catch((err) => {
        console.warn('[PWA] Vérification de mise à jour du service worker impossible :', err);
      });
    }).catch((err) => {
      console.warn('[PWA] Enregistrement du service worker impossible :', err);
    });
  });
}

if (import.meta.env.PROD) {
  enregistrerServiceWorker();
}
