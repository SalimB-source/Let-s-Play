/**
 * Contrôle des bandes-annonces des actus cinéma — `npm run check:trailers`.
 *
 * La règle éditoriale (src/articleTrailers.js) : une actu cinéma montre une
 * vidéo **publiée par le distributeur** — bande-annonce, teaser ou extrait — et
 * quand le distributeur n'a encore rien publié, l'article le dit au lieu de
 * laisser un trou. Les montages de fans et les « trailers » générés par IA, très
 * nombreux sur ces licences, ne passent pas.
 *
 * Quatre niveaux de contrôle, sans navigateur :
 *
 *   1. les données : identifiant YouTube au bon format, nature de vidéo connue,
 *      chaîne officielle déclarée (et seulement elle), date de vérification,
 *      mention de crédit, aucune entrée muette ;
 *   2. la couverture : chaque actu cinéma du site (clés de
 *      `src/pages/CurrentNews.jsx` et cartes du hub `src/pages/CinemaNews.jsx`)
 *      a une entrée — vidéos ou mention d'absence —, une actu gaming publiée
 *      par `/news/gaming` peut en déclarer une sans y être obligée, et aucune
 *      entrée ne pointe vers un article qui n'existe pas ;
 *   3. le rendu réel (SSR) : un seul lecteur par article, l'embed de la première
 *      vidéo, le sélecteur et ses miniatures quand il y a plusieurs vidéos, le
 *      lien YouTube, la note d'illustration, la mention d'absence, et les
 *      pastilles des cartes du hub ;
 *   4. la source : les embeds viennent de `youTubeEmbedUrl()`, les miniatures de
 *      `VideoThumb`, et aucune URL d'embed n'est codée en dur dans les données.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  articleTrailers,
  TRAILER_KINDS,
  trailerKindLabel,
  trailerBadgeLabel,
  trailerWatchUrl,
  getArticleTrailerEntry,
  getArticleTrailers,
  getArticleTrailerPending,
  trailerFlagLabel,
  trailerFlagTitle,
} from '../src/articleTrailers.js';
import { youTubeEmbedUrl } from '../src/lib/videoPlayback.js';
import { youTubeThumbUrl } from '../src/lib/videoThumbnails.js';
import { dailyStories, dailyNewsListing } from '../src/news/daily/2026-10-14.js';
import { dailyStories as cultureTechStories20261029, dailyNewsListing as cultureTechListing20261029 } from '../src/news/daily/2026-10-29-cinema-tech.js';
import { dailyStories as gamingStories20261029, dailyNewsListing as gamingListing20261029 } from '../src/news/daily/2026-10-29-gaming.js';
import {
  dailyStories as dailyStories20261011,
  dailyNewsListing as dailyNewsListing20261011,
} from '../src/news/daily/2026-10-11.js';
import {
  dailyStories as dailyStories20261015,
  dailyNewsListing as dailyNewsListing20261015,
} from '../src/news/daily/2026-10-15.js';
import {
  dailyStories as dailyStories20261016,
  dailyNewsListing as dailyNewsListing20261016,
} from '../src/news/daily/2026-10-16.js';
import {
  dailyStories as dailyStories20261017,
  dailyNewsListing as dailyNewsListing20261017,
} from '../src/news/daily/2026-10-17.js';
import {
  dailyStories as dailyStories20261018,
  dailyNewsListing as dailyNewsListing20261018,
} from '../src/news/daily/2026-10-18.js';
import { dailyStories as dailyStories20261205, dailyNewsListing as dailyNewsListing20261205 } from '../src/news/daily/2026-12-05.js';
import { dailyStories as dailyStories20261204, dailyNewsListing as dailyNewsListing20261204 } from '../src/news/daily/2026-12-04.js';
import { dailyStories as dailyStories20261203, dailyNewsListing as dailyNewsListing20261203 } from '../src/news/daily/2026-12-03.js';
import { dailyStories as dailyStories20261101, dailyNewsListing as dailyNewsListing20261101 } from '../src/news/daily/2026-11-01.js';
import { dailyStories as dailyStories20261102, dailyNewsListing as dailyNewsListing20261102 } from '../src/news/daily/2026-11-02.js';
// Éditions du 13, 14 et 15 décembre 2026 : leurs clés portent les pastilles des
// cartes de hub, leurs entrées média et leurs vidéos officielles.
import { dailyStories as dailyStories20270101, dailyNewsListing as dailyNewsListing20270101 } from '../src/news/daily/2027-01-01.js';
import { dailyStories as dailyStories20261231, dailyNewsListing as dailyNewsListing20261231 } from '../src/news/daily/2026-12-31.js';
import { dailyStories as dailyStories20261230, dailyNewsListing as dailyNewsListing20261230 } from '../src/news/daily/2026-12-30.js';
import { dailyStories as dailyStories20261229, dailyNewsListing as dailyNewsListing20261229 } from '../src/news/daily/2026-12-29.js';
import { dailyStories as dailyStories20261228, dailyNewsListing as dailyNewsListing20261228 } from '../src/news/daily/2026-12-28.js';
import { dailyStories as dailyStories20261227, dailyNewsListing as dailyNewsListing20261227 } from '../src/news/daily/2026-12-27.js';
import { dailyStories as dailyStories20261226, dailyNewsListing as dailyNewsListing20261226 } from '../src/news/daily/2026-12-26.js';
import { dailyStories as dailyStories20261225, dailyNewsListing as dailyNewsListing20261225 } from '../src/news/daily/2026-12-25.js';
import { dailyStories as dailyStories20261224, dailyNewsListing as dailyNewsListing20261224 } from '../src/news/daily/2026-12-24.js';
import { dailyStories as esportsStories20261224, dailyNewsListing as esportsListing20261224 } from '../src/news/esports/2026-12-24-rattrapage.js';
import { dailyStories as dailyStories20261223, dailyNewsListing as dailyNewsListing20261223 } from '../src/news/daily/2026-12-23.js';
import { dailyStories as dailyStories20261222, dailyNewsListing as dailyNewsListing20261222 } from '../src/news/daily/2026-12-22.js';
import { dailyStories as dailyStories20261221, dailyNewsListing as dailyNewsListing20261221 } from '../src/news/daily/2026-12-21.js';
import { dailyStories as dailyStories20261220, dailyNewsListing as dailyNewsListing20261220 } from '../src/news/daily/2026-12-20.js';
import { dailyStories as dailyStories20261217, dailyNewsListing as dailyNewsListing20261217 } from '../src/news/daily/2026-12-17.js';
import { dailyStories as dailyStories20261216, dailyNewsListing as dailyNewsListing20261216 } from '../src/news/daily/2026-12-16.js';
import { dailyStories as dailyStories20261215, dailyNewsListing as dailyNewsListing20261215 } from '../src/news/daily/2026-12-15.js';
import { dailyStories as dailyStories20261214, dailyNewsListing as dailyNewsListing20261214 } from '../src/news/daily/2026-12-14.js';
import { dailyStories as dailyStories20261213, dailyNewsListing as dailyNewsListing20261213 } from '../src/news/daily/2026-12-13.js';

// Hôte et chemin des miniatures relus depuis la fabrique du site, jamais
// recopiés ici : `npm run check:thumbs` interdit toute URL de miniature codée
// en dur hors de src/lib/videoThumbnails.js.
const THUMB_URL = new URL(youTubeThumbUrl('abc123defgh'));
const THUMB_HOST = THUMB_URL.host;
const THUMB_PATH = THUMB_URL.pathname.split('abc123defgh')[0];

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

let failures = 0;
function check(label, actual, expected) {
  const ok = actual === expected;
  if (!ok) failures += 1;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}${ok ? ` → ${actual}` : ` → ${actual} (attendu : ${expected})`}`);
}

/** Identifiant YouTube : onze caractères, l'alphabet de l'encodage base64url. */
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
/** Trace du contrôle d'une vidéo : jour du contrôle, au format du site. */
const VERIFIED = /^\d{2}\.\d{2}\.\d{4}$/;
const OFFICIAL_DIRECT_VIDEO_URLS = new Set([
  'https://about.fb.com/wp-content/uploads/2026/12/Muse_Header.mp4',
]);

/**
 * Chaînes officielles admises — celles des studios et diffuseurs qui publient
 * eux-mêmes leurs bandes-annonces. Ajouter une chaîne ici est un acte
 * éditorial : il faut avoir vérifié sur YouTube (oEmbed) que la vidéo vient bien
 * du distributeur, et non d'un agrégateur, d'un compte régional ou d'un fan.
 * Les comptes régionaux (Warner Bros. New Zealand, Sony Pictures France…) sont
 * refusés : on cite l'upload de la chaîne principale.
 */
const OFFICIAL_CHANNELS = new Set([
  'Playtonic', // Yooka-Laylee Definitive Edition, chaîne vérifiée le 15.12.2026.
  'Pocketpair Palworld', // Side by Side, chaîne officielle du studio.
  'Red Chillies Entertainment', // Bande-annonce officielle de King, 15.12.2026.
  'Atlantic Records', // Playlist officielle de GTA VI: The Album.
  'Marvel Entertainment',
  'Sony Pictures Entertainment',
  'Warner Bros.',
  'Netflix',
  'Netflix Anime',
  'HBO Max',
  'Focus Features',
  'GODZILLA OFFICIAL by TOHO',
  // Distributeur indépendant de Coyote vs. Acme (rachat des droits à Warner
  // Bros. en mars 2025) — chaîne vérifiée sur YouTube (oEmbed) le 29.09.2026
  // sur la vidéo « Coyote vs. ACME | Final Trailer » (Bpg3tJ4f3v0).
  'Ketchup Entertainment',
  // Chaînes vérifiées sur YouTube (oEmbed) le 04.10.2026 pour la fournée du
  // week-end : « Verity | Official Trailer » (xdPMKhjMSFs) pour Amazon MGM
  // Studios, « Dexter: Resurrection | Season 2 Official Trailer | Paramount+ »
  // (nTOf1FIsBcs) pour Paramount Plus et « Beware Boiúna (2026) Final Trailer »
  // (MQKqgFVU4dQ) pour Lionsgate Movies. Les copies d'agrégateurs (KinoCheck,
  // JoBlo, ONE Media…) qui reprennent les mêmes bandes-annonces restent
  // écartées, comme les re-uploads des chaînes régionales.
  'Amazon MGM Studios',
  'Paramount Plus',
  'Lionsgate Movies',
  // Chaîne vérifiée sur YouTube (oEmbed) le 05.10.2026 pour la saison 2 de
  // « Marshals: A Yellowstone Story » : « Marshals Season 2: Official Trailer
  // | CBS » (mtk4ZZutvLc), l'upload de la chaîne qui diffuse la série aux
  // États-Unis — Paramount+ France en reprend la campagne sans publier de
  // trailer distinct.
  'CBS',
  // Chaînes vérifiées sur YouTube (oEmbed) le 05.10.2026 pour « Les Misérables »
  // de Fred Cavayé : « LES MISÉRABLES - Bande-annonce » (ZZRo2fIbomE) pour le
  // distributeur français Pathé Cinémas, et « LES MISÉRABLES | Official Trailer
  // | STUDIOCANAL » (PyBTjrK43Hg) pour la société de vente internationale. Les
  // deux publient la campagne du film ; les reprises de médias (AlloCiné…)
  // restent écartées.
  'Pathé Cinémas',
  'STUDIOCANAL',
  // Chaîne vérifiée le 06.10.2026 pour l'actu gaming du jour : « Grand Theft
  // Auto VI Trailer 1 » (QdBZY2fkU-0) et « Trailer 2 » (VQRLujxTm3c) sont les
  // uploads de Rockstar Games lui-même — URLs relevées sur rockstargames.com/VI
  // et sur l'archive publique des deux trailers. Les reprises (chaînes de
  // compilation, ré-uploads, versions doublées) restent écartées.
  'Rockstar Games',
  // Chaînes vérifiées sur YouTube (oEmbed) le 11.10.2026 pour l’édition du
  // dimanche : « Ghost of Tsushima Legends | Official Teaser | Crunchyroll »
  // (uU8slMpqDXU) est l’upload du diffuseur lui-même, et « The Exorcist:
  // Martyrs | Official Trailer » (iIEYfH-jg1Y) celui d’Universal Pictures.
  // Les reprises d’agrégateurs (ONE Media, Fandango…) restent écartées, même
  // quand leur titre annonce un « Official Trailer ».
  'Crunchyroll',
  'Universal Pictures',
  // Aniplex publie la version japonaise du même teaser de Ghost of Tsushima:
  // Legends (m4E5n06ZxNU, contrôle oEmbed du 11.10.2026) : c’est le
  // coproducteur de l’anime, sa chaîne est donc retenue, pas une rediffusion.
  'アニプレックス チャンネル',
  // Chaînes vérifiées sur YouTube (oEmbed) le 14.10.2026 pour l’édition du
  // mercredi 14 octobre 2026 :
  // - « Sonic the Hedgehog » (SEGA) pour le trailer de lancement d’Avatar
  //   Legends (mAN1R_RoKrI), le Year Two Showcase (O0TSwHOJ7Xw) et le mode
  //   Duel (9iaR0YiqGJg) ;
  // - « Paramount Pictures » pour la bande-annonce (U6sbm1OaJb8) et la
  //   featurette d’entraînement (Zk2aB3Wc17c) du film Street Fighter (2026) ;
  // - « Apple » pour les présentations officielles d’Apple HomeView
  //   (QeQAXuQpGEA), de l’Apple TV 4K (bNdmGYamiWM) et du HomePod mini 2
  //   (xLL4UnrLNWs) ;
  // - « Bandai Namco Entertainment America » et « tekkenchannel » pour les
  //   trailers de gameplay de Roger Jr. dans Tekken 8 (fehoyeYVOtE, ZMFY0G-DOv4)
  //   et le trailer Accolades du million d’Ace Combat 8 (yOS-Yb5z3-k) ;
  // - « Android Developers » (Google) pour les démonstrations de Gemini 4 Argon
  //   sur Android UI (91oc9SyHxKI) et Android CLI (JMPd2jbQEqo).
  'Sonic the Hedgehog',
  'Paramount Pictures',
  'Apple',
  'Bandai Namco Entertainment America',
  'tekkenchannel',
  'Android Developers',
  // Vidéo officielle vérifiée sur YouTube (oEmbed) le 15.10.2026 : « The Legend
  // of Zelda: Ocarina of Time – Overview Trailer – Nintendo Switch 2 »
  // (8v8eDMh1o3g), publiée par Nintendo of America.
  'Nintendo of America',
  // Chaînes vérifiées sur les pages YouTube publiques le 18.10.2026 pour les
  // éditions des 16, 17 et 18 octobre 2026 :
  // - « Aggro Crab » pour l’annonce de PEAK: Console Edition (OsO0Dpt9OPs),
  //   co-développeur du jeu avec Landfall ;
  // - « Sony Pictures Germany » pour la version allemande de la bande-annonce de
  //   Ramayana (djmh9ca-Ibg) — version de campagne officielle, distincte de
  //   l’upload principal Sony Pictures Entertainment déjà admis ;
  // - « Total War » (SEGA / The Creative Assembly) pour les trois vidéos de
  //   Total War: SHOGUN 2 - Complete Edition (7GhrQYfOPPw, IC72MSW09qI,
  //   aV87N57Ud58) ;
  // - « Call of Duty » (Activision) pour la bande-annonce de la campagne de
  //   Modern Warfare 4 (yLFRQaQT0qM) ;
  // - « PlayStation » (Sony Interactive Entertainment) pour le trailer de
  //   lancement de Beast of Reincarnation (YBAuVSnS0ls).
  'Aggro Crab',
  'Sony Pictures Germany',
  'Total War',
  'Call of Duty',
  'PlayStation',
  'Warner Bros. Pictures International', // chaîne internationale officielle du distributeur
  'Google DeepMind', // chaîne officielle de Google DeepMind
  'PlayStation Access', // chaîne officielle PlayStation UK, présentation des jeux mensuels
  'Pokémon UNITE', // chaîne officielle du jeu
  // Comptes officiels locaux explicitement crédités dans les entrées du 1–2.11.2026 :
  // Octopus Panic (développeur de GRAVHOUNDS), DCM - Romandie (distributeur suisse)
  // et Warner Bros. France (distributeur français). Les comptes régionaux restent
  // refusés par défaut : ces trois exceptions sont des ayants droit/distributeurs.
  'Octopus Panic',
  'DCM - Romandie',
  'Warner Bros. France',
  // Chaîne vérifiée sur la page YouTube publique le 18.11.2026 pour l'édition
  // du 18 novembre : « THE GAME AWARDS: 2026 Nominee Reveal! (Game of the
  // Year) » (_e0oJSfmIFU), upload de @thegameawards, révélation officielle
  // des nommés du 17 novembre 2026 animée par Geoff Keighley.
  'The Game Awards',
  // Chaînes vérifiées sur les pages YouTube publiques le 02.12.2026 pour
  // l'édition du 2 décembre : « Ubisoft » pour la bande-annonce d'histoire de
  // Rayman Legends Retold (hXLrSLQVv9w, 25 novembre) et « Netflix » pour
  // In a Holidaze (5f1H5Rk9l4o, 15 octobre), déjà admise par ailleurs. Rockstar
  // Games l'était déjà (bande-annonce de lancement rz1B4B2yBZY, 15 octobre).
  'Ubisoft',
  // Moonjump est le développeur de Haul Yeah! et l'auteur de sa vidéo officielle,
  // contrôlée sur sa chaîne YouTube le 16.12.2026.
  'Moonjump',
  // Chaînes vérifiées sur les pages YouTube publiques le 03.12.2026 pour
  // l'édition du 3 décembre : « Dawn of War IV » (chaîne officielle du jeu,
  // bande-annonce de lancement ynETTaSm3Sg, 30 novembre) et « Nintendo of
  // America » (présentation de Xenoblade Chronicles 3 – Nintendo Switch 2
  // Edition, 2ohfoM2k4dI, 26 novembre). Netflix était déjà admise pour la
  // bande-annonce d'« Orgueil et Préjugés » (KuRYRhP6kag, 28 octobre).
  'Dawn of War IV',
  'Nintendo of America',
  // Chaînes vérifiées sur les pages YouTube publiques le 04.12.2026 pour
  // l'édition du 4 décembre : « Larian Studios » pour la bande-annonce
  // cinématique de Divinity (VxzyVeAG00w), liée depuis la page officielle
  // divinity.com, et « Monster Hunter » (Capcom) pour la bande-annonce de
  // lancement de Monster Hunter Wilds sur Nintendo Switch 2 (HV5Q0Bkyukw),
  // mise en avant par la page officielle du jeu. Netflix Latinoamérica, qui
  // publie le trailer régional des « Brises de décembre », reste écarté : le
  // compte régional n'est pas la chaîne principale du diffuseur.
  'Larian Studios',
  'Monster Hunter',
  // Chaines verifiees sur les pages YouTube publiques le 05.12.2026 pour
  // l'edition du 5 decembre : « DevolverDigital » pour la bande-annonce de
  // date de The Talos Principle 3 (NY58OBiBdEY, publiee le 3 decembre 2026),
  // et « Wholesome Games » pour la rediffusion de l'emission Wholesome Snack
  // 2026 (ZjszXAWjBTY, 5 decembre 2026), chaîne de l'organisation elle-même.
  'DevolverDigital',
  'Wholesome Games',
  // Chaînes vérifiées le 13.12.2026 pour l'édition du 13 décembre 2026, toutes
  // contrôlées sur YouTube (titre exact et auteur, oEmbed) :
  // - « PUBG: BATTLEGROUNDS » pour la diffusion du troisième jour de finale
  //   (cIMFXMK4NLk), et non la chaîne régionale KRAFTON INDIA ESPORTS qui
  //   reprend le même flux en anglais ;
  // - « Silver Palace », chaîne de l'éditeur Elementa, pour la présentation de
  //   lancement (HzGn6Ywz0Sk) ;
  // - « Netflix K-Content », compte de Netflix qui publie la bande-annonce de
  //   « Tantara » (jotnnMcKTBU) ;
  // - « OpenAI » pour le film de lancement de GPT-6.3 Astra (DqJv5m-Tr6s).
  'PUBG: BATTLEGROUNDS',
  'Silver Palace',
  'Netflix K-Content',
  'OpenAI',
  // Chaînes vérifiées le 14.12.2026 pour l'édition du 14 décembre 2026, toutes
  // contrôlées sur YouTube (titre exact et auteur, oEmbed) :
  // - « 11 bit studios » pour la bande-annonce de date de The Surge
  //   (QW_7oiMLM6o), et non les reprises « Launching Tomorrow » ou IGN ;
  // - « Path of Exile », chaîne du studio Grinding Gear Games, pour la
  //   bande-annonce de la version 1.0 (NpK-q2hoazc) ;
  // - « Muse », chaîne de l'agent personnel de Meta, pour sa présentation
  //   (We8BTITLvb4) — la restriction du 14 décembre n'a pas de vidéo propre.
  // - « Paramount Pictures » pour la bande-annonce de Sonic 4 (lbnbHkpQRPw) :
  //   la chaîne du studio, et non « ONE Media » (yNNzvwHjJkE), qui reprend la
  //   même vidéo avec un titre en majuscules. « Monster Hunter » (Capcom) et
  //   « Focus Features » étaient déjà admises.
  '11 bit studios',
  'Path of Exile',
  'Muse',
  'KOEI TECMO AMERICA',
  'Meta Newsroom',
  'Paramount Pictures',
  // Chaînes vérifiées sur YouTube (oEmbed) le 21.12.2026 pour l'édition du
  // 21 décembre 2026, toutes contrôlées sur titre exact et auteur :
  // - « Wuthering Waves » (@WutheringWaves) pour l'animé « Beneath Promeus's
  //   Embrace » (cChHhTZMWlI, 18.11.2026) et le « Version 4.0 Preview Special
  //   Broadcast » (Kb8wSnPD7FE, 11.12.2026) — Kuro Games publie lui-même ces
  //   deux vidéos ; les reprises d'IGN et de GameTrailers, qui annoncent
  //   « Official » dans leur titre, restent écartées ;
  // - « Redbeet Interactive » (@RedbeetInteractive) pour la bande-annonce de
  //   The Deep (v_J1i9PC65k, 18.12.2026). « Netflix » était déjà admise.
  'Wuthering Waves',
  'Redbeet Interactive',
  // 22.12.2026 : chaîne officielle Xbox (épisode de l'Official Xbox Podcast lié
  // par Xbox Wire) et chaîne officielle ONE PIECE de Toei Animation (teaser de
  // God Valley intégré au site officiel du film et à la page de Toei).
  'XBOX', 'ONE PIECE公式YouTubeチャンネル',
]);

/* -------------------------------------------- 1. Les données des vidéos */

console.log('\n[1/4] données : identifiants, natures, chaînes officielles, traçabilité\n');

const keys = Object.keys(articleTrailers);
const withVideos = keys.filter((key) => getArticleTrailers(key));
const waiting = keys.filter((key) => getArticleTrailerPending(key));

check('chaque entrée a des vidéos ou une mention d’absence', keys.filter((key) => !getArticleTrailers(key) && !getArticleTrailerPending(key)).length, 0);
check('chaque entrée a un sujet (libellé d’en-tête)', keys.every((key) => Boolean(articleTrailers[key].label)), true);
console.log(`       └ ${withVideos.length} actu(s) avec vidéo, ${waiting.length} en attente d’une bande-annonce officielle`);

const items = keys.flatMap((key) => (articleTrailers[key].items || []).map((item) => ({ key, item })));
console.log(`\n  ${items.length} vidéo(s) officielle(s) référencée(s)\n`);

check('identifiant YouTube ou vidéo MP4 officielle contrôlée', items.filter(({ item }) => item.id ? !VIDEO_ID.test(item.id) : !OFFICIAL_DIRECT_VIDEO_URLS.has(item.src)).map(({ item }) => item.id || item.src || 'sans ID ni URL').join(', ') || 'aucun', 'aucun');
check('les identifiants de playlists sont valides', items.filter(({ item }) => item.playlistId && !/^[A-Za-z0-9_-]{12,100}$/.test(item.playlistId)).length, 0);
check('chaque playlist a son identifiant', items.filter(({ item }) => item.kind === 'playlist' && !item.playlistId).length, 0);
check('nature de vidéo connue (trailer / teaser / extrait / coulisses / replay)', items.filter(({ item }) => !(item.kind in TRAILER_KINDS)).map(({ item }) => item.kind).join(', ') || 'aucune', 'aucune');
check('titre de la vidéo renseigné', items.every(({ item }) => Boolean(item.title)), true);
check('chaîne officielle déclarée', items.filter(({ item }) => !OFFICIAL_CHANNELS.has(item.channel)).map(({ item }) => `${item.id} → ${item.channel}`).join(', ') || 'aucune', 'aucune');
check('contrôle de la vidéo daté (JJ.MM.AAAA)', items.filter(({ item }) => !VERIFIED.test(item.verified || '')).map(({ item }) => item.id).join(', ') || 'aucun', 'aucun');
check('aucune vidéo en double dans un même article', items.length, new Set(items.map(({ key, item }) => `${key}|${item.id || item.src}`)).size);
check('crédit des vidéos présent dès qu’il y a une vidéo', withVideos.every((key) => Boolean(articleTrailers[key].credit)), true);
check('aucune mention d’absence sur un article qui a une vidéo', withVideos.filter((key) => articleTrailers[key].pending).length, 0);
check('libellé de nature (BANDE-ANNONCE)', trailerKindLabel('trailer'), 'BANDE-ANNONCE');
check('libellé de nature (TEASER)', trailerKindLabel('teaser'), 'TEASER');
check('libellé de nature (EXTRAIT)', trailerKindLabel('extrait'), 'EXTRAIT');
check('nature de vidéo (COULISSES)', trailerKindLabel('coulisses'), 'COULISSES');
check('nature de vidéo (REPLAY)', trailerKindLabel('replay'), 'REPLAY');
check('nature de vidéo (PRÉSENTATION)', trailerKindLabel('presentation'), 'PRÉSENTATION');
check('présentation au féminin', trailerBadgeLabel('presentation'), 'PRÉSENTATION OFFICIELLE');
check('coulisses au féminin pluriel', trailerBadgeLabel('coulisses'), 'COULISSES OFFICIELLES');
check('replay au masculin', trailerBadgeLabel('replay'), 'REPLAY OFFICIEL');
check('nature inconnue : repli sur bande-annonce', trailerKindLabel('making-of'), 'BANDE-ANNONCE');

// Une vidéo d'illustration (saison ou film précédent) doit le dire : c'est la
// même honnêteté que pour les photogrammes des galeries.
console.log('\n  vidéos d’illustration : l’article dit ce que le lecteur voit\n');
for (const { key, item } of items.filter(({ item }) => item.note)) {
  console.log(`  ok   ${key} · ${item.id}`);
  console.log(`       └ ${item.note}`);
}
check('chaque note explique vraiment ce que le lecteur voit', items.filter(({ item }) => item.note).every(({ item }) => item.note.length > 40), true);
check('au moins une vidéo d’illustration est signalée', items.filter(({ item }) => item.note).length >= 1, true);

/* ------------------------------------------------ 2. Couverture des actus */

console.log('\n[2/4] chaque actu cinéma a une bande-annonce, ou dit pourquoi elle n’existe pas\n');

const read = (file) => readFileSync(path.join(root, file), 'utf8');

// Les actus cinéma sont les clés « cinema/<slug> » du dictionnaire de
// CurrentNews.jsx ; les cartes du hub donnent les routes réellement publiées
// (dont la série animée Diablo, servie par le gabarit Blizzard).
const allDailyStoryKeys = [
  ...Object.keys(dailyStories20270101),
  ...Object.keys(dailyStories20261231),
  ...Object.keys(dailyStories20261230),
  ...Object.keys(dailyStories20261229),
  ...Object.keys(dailyStories20261228),
  ...Object.keys(dailyStories20261227),
  ...Object.keys(dailyStories20261226),
  ...Object.keys(dailyStories20261225),
  ...Object.keys(dailyStories20261224),
  ...Object.keys(esportsStories20261224),
  ...Object.keys(dailyStories20261223),
  ...Object.keys(dailyStories20261222),
  ...Object.keys(dailyStories20261221),
  ...Object.keys(dailyStories20261220),
  ...Object.keys(dailyStories20261217),
  ...Object.keys(dailyStories20261216),
  ...Object.keys(dailyStories20261205), ...Object.keys(dailyStories20261204), ...Object.keys(dailyStories20261203),
  ...Object.keys(cultureTechStories20261029), ...Object.keys(gamingStories20261029), ...Object.keys(dailyStories20261018), ...Object.keys(dailyStories20261017),
  ...Object.keys(dailyStories20261016), ...Object.keys(dailyStories20261015),
  ...Object.keys(dailyStories20261101), ...Object.keys(dailyStories20261102),
  ...Object.keys(dailyStories), ...Object.keys(dailyStories20261011),
  ...Object.keys(dailyStories20261213), ...Object.keys(dailyStories20261214), ...Object.keys(dailyStories20261215),
];
const allDailyListings = [
  ...dailyNewsListing20270101,
  ...dailyNewsListing20261231,
  ...dailyNewsListing20261230,
  ...dailyNewsListing20261229,
  ...dailyNewsListing20261228,
  ...dailyNewsListing20261227,
  ...dailyNewsListing20261226,
  ...dailyNewsListing20261225,
  ...dailyNewsListing20261224,
  ...esportsListing20261224,
  ...dailyNewsListing20261223,
  ...dailyNewsListing20261222,
  ...dailyNewsListing20261221,
  ...dailyNewsListing20261220,
  ...dailyNewsListing20261217,
  ...dailyNewsListing20261216,
  ...dailyNewsListing20261205, ...dailyNewsListing20261204, ...dailyNewsListing20261203,
  ...cultureTechListing20261029, ...gamingListing20261029, ...dailyNewsListing20261018, ...dailyNewsListing20261017,
  ...dailyNewsListing20261016, ...dailyNewsListing20261015,
  ...dailyNewsListing20261101, ...dailyNewsListing20261102,
  ...dailyNewsListing, ...dailyNewsListing20261011,
  ...dailyNewsListing20261213, ...dailyNewsListing20261214, ...dailyNewsListing20261215,
];

const cinemaKeys = [...new Set([
  ...[...read('src/pages/CurrentNews.jsx').matchAll(/'(cinema\/[a-z0-9-]+)'\s*:/g)].map((m) => m[1]),
  ...allDailyStoryKeys.filter((key) => key.startsWith('cinema/')),
])];
const hubRoutes = [...new Set([...read('src/pages/CinemaNews.jsx').matchAll(/to:\s*'(\/news\/[a-z0-9-]+(?:\/[a-z0-9-]+)?)'/g)].map((m) => m[1]))];
hubRoutes.push(...allDailyListings.filter((story) => story.to.startsWith('/news/cinema/')).map((story) => story.to));
const hubKeys = hubRoutes.map((route) => route.replace(/^\/news\//, ''));
const covered = [...new Set([...cinemaKeys, ...hubKeys])];

// Les actus gaming et tech publiées par leurs hubs peuvent, elles aussi,
// déclarer leurs vidéos officielles (trailers de studio) : ces clés sont
// contrôlées quand elles existent, sans obligation d'entrée — une actu gaming
// sans vidéo officielle reste valide, contrairement au cinéma.
const gamingRoutes = [...new Set([...read('src/pages/GamingNews.jsx').matchAll(/to:\s*'(\/news\/[a-z0-9-]+(?:\/[a-z0-9-]+)?)'/g)].map((m) => m[1]))];
gamingRoutes.push(...allDailyListings.filter((story) => !story.to.startsWith('/news/cinema/') && !story.to.startsWith('/news/tech/')).map((story) => story.to));
const gamingKeys = [...new Set(gamingRoutes.map((route) => route.replace(/^\/news\//, '')))];
const techRoutes = [...read('src/pages/TechNews.jsx').matchAll(/to:\s*'(\/news\/tech\/[a-z0-9-]+)'/g)].map((m) => m[1]);
techRoutes.push(...allDailyListings.filter((story) => story.to.startsWith('/news/tech/')).map((story) => story.to));
const techKeys = [...new Set(techRoutes.map((route) => route.replace(/^\/news\//, '')))];
const published = [...new Set([...covered, ...gamingKeys, ...techKeys])];
// SSR : les actus cinéma, plus les actus gaming et tech qui déclarent une
// entrée (vidéos ou mention) dans le fichier.
const rendered = [...new Set([...covered, ...keys.filter((key) => gamingKeys.includes(key) || techKeys.includes(key)), 'gta-6-the-album-34-titres-20-novembre'])];

console.log(`  ${cinemaKeys.length} actus cinéma, ${hubRoutes.length} cartes du hub, ${gamingKeys.length} actus gaming et ${techKeys.length} actus tech publiées, ${keys.length} entrées\n`);

check('toutes les clés du fichier correspondent à une actu publiée (cinéma, gaming ou tech)', keys.filter((key) => !published.includes(key)).join(', ') || 'aucune', 'aucune');
check('toutes les actus cinéma ont une entrée (vidéo ou mention)', covered.filter((key) => !getArticleTrailerEntry(key)).join(', ') || 'aucune', 'aucune');
check('toutes les cartes du hub ont une entrée', hubKeys.filter((key) => !getArticleTrailerEntry(key)).join(', ') || 'aucune', 'aucune');

console.log('\n  pastille des cartes du hub (libellé de la première vidéo)\n');
for (const route of hubRoutes) {
  const flag = trailerFlagLabel(route);
  console.log(`  ${flag ? 'ok  ' : '—   '} ${route}${flag ? ` → ▶ ${flag}` : ' → aucune vidéo officielle'}`);
}
check('la pastille reprend la nature de la première vidéo', trailerFlagLabel('/news/cinema/werwulf-trailer-eggers'), 'BANDE-ANNONCE');
check('… un teaser quand c’est un teaser', trailerFlagLabel('/news/cinema/one-piece-film-god-valley-6-aout-2027'), 'TEASER');
check('… rien quand aucune vidéo officielle n’existe', trailerFlagLabel('/news/cinema/ray-gunn-netflix-disponible-18-decembre'), null);
check('… rien pour une route inconnue', trailerFlagLabel('/news/inconnu'), null);
check('… rien sans route', trailerFlagLabel(null), null);
check('une clé d’article est acceptée telle quelle', trailerFlagLabel('cinema/joker-folie-a-deux'), 'BANDE-ANNONCE');

/* ------------------------------------------------ 3. Rendu réel (SSR) */

console.log('\n[3/4] ce que les pages affichent vraiment\n');

const outDir = path.join(root, 'node_modules', '.cache', 'trailer-smoke');
execFileSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  [
    'vite',
    'build',
    '--ssr',
    'scripts/trailer-smoke.jsx',
    '--outDir',
    path.relative(root, outDir),
    '--emptyOutDir',
    '--logLevel',
    'error',
  ],
  { cwd: root, stdio: 'inherit' }
);

const { renderArticle, renderHub, renderAlbumTrailer } = await import(path.join(outDir, 'trailer-smoke.js'));

console.log(`  ${rendered.length} article(s) rendu(s)\n`);
for (const key of rendered) {
  const entry = getArticleTrailerEntry(key);
  const page = renderArticle(key);
  const videos = entry.items || [];

  if (!videos.length) {
    // Sans vidéo officielle, l'article n'affiche aucun bloc vidéo ni mention
    // d'absence (choix éditorial du 24.12.2026).
    check(`${key} : aucun bloc vidéo sans vidéo`, page.rendered, false);
    check(`${key} : aucun lecteur intégré`, page.players.length, 0);
    check(`${key} : aucune miniature demandée`, page.thumbs.length, 0);
    check(`${key} : aucune mention d’absence affichée`, page.pending, false);
    continue;
  }

  check(`${key} : un bloc bande-annonce est rendu`, page.rendered, true);

  const first = videos[0];
  check(`${key} : un seul lecteur à la fois`, page.players.length + page.mediaPlayers.length, 1);
  if (first.id) {
    check(`${key} : l’embed vient de youTubeEmbedUrl (${first.id})`, page.players[0], youTubeEmbedUrl(first.id, { playlistId: first.playlistId }));
    check(`${key} : le lecteur est titré pour les lecteurs d’écran`, page.titles[0].startsWith(first.title.replace(/'/g, '’')), true);
    check(`${key} : un lien vers la vidéo YouTube`, page.watchLinks.join(', '), trailerWatchUrl(first.id, first.playlistId));
  } else {
    check(`${key} : la vidéo MP4 directe vient de la source vérifiée`, page.mediaPlayers[0], first.src);
    check(`${key} : le lecteur MP4 est titré pour les lecteurs d’écran`, page.mediaTitles[0].startsWith(first.title.replace(/'/g, '’')), true);
    check(`${key} : le lien ouvre la vidéo source`, page.mediaLinks.join(', '), first.src);
  }
  check(`${key} : la nature de la vidéo est annoncée`, page.badge, trailerBadgeLabel(first.kind));
  check(`${key} : le titre affiché est celui de la vidéo officielle`, page.title, first.title.replace(/'/g, '’'));
  check(`${key} : la chaîne officielle est citée`, page.channel, first.channel);
  check(`${key} : le crédit des vidéos est affiché`, page.credit, entry.credit);
  check(`${key} : la note d’illustration suit la vidéo`, page.note, first.note || null);

  if (videos.length > 1) {
    check(`${key} : ${videos.length} vidéos proposées au lecteur`, page.choices, videos.length);
    check(`${key} : une miniature YouTube par proposition`, page.thumbs.length, videos.length);
    check(`${key} : les miniatures viennent de la fabrique du site`, page.thumbs.every((src) => new URL(src).host === THUMB_HOST && new URL(src).pathname.startsWith(THUMB_PATH)), true);
    check(`${key} : la miniature affichée est celle de la vidéo en lecture`, page.thumbs[0].includes(`/vi/${first.id}/`), true);
  } else {
    check(`${key} : pas de sélecteur pour une seule vidéo`, page.choices, 0);
    check(`${key} : aucune miniature inutile`, page.thumbs.length, 0);
  }
}

const albumPage = renderArticle('gta-6-the-album-34-titres-20-novembre');
check('album : playlist Atlantic intégrée', new URL(albumPage.players[0]).searchParams.get('list'), 'PLdg0nPcr3qrw');
check('album : lien YouTube conserve la playlist', new URL(albumPage.watchLinks[0]).searchParams.get('list'), 'PLdg0nPcr3qrw');
check('album : playlist et non bande-annonce', albumPage.badge, 'PLAYLIST OFFICIELLE');
check('album : aucune mention d’absence', albumPage.pending, false);
for (const [lang, badge] of [['fr', 'PLAYLIST OFFICIELLE'], ['en', 'OFFICIAL PLAYLIST'], ['ar', 'قائمة تشغيل رسمية']]) {
  const localized = renderAlbumTrailer(lang);
  check(`album ${lang} : libellé traduit`, localized.badge, badge);
  check(`album ${lang} : playlist visible`, localized.hasPlaylist, true);
  check(`album ${lang} : crédit Atlantic`, localized.credit.includes('Atlantic Records'), true);
  check(`album ${lang} : aucune mention d’absence`, localized.pending, false);
}


console.log('\n  pastilles rendues sur les cartes des trois hubs\n');
for (const category of ['gaming', 'tech']) {
  const cards = renderHub(category);
  check(`le hub ${category} rend ses cartes`, cards.length > 0, true);
  for (const card of cards) {
    check(`carte ${category} ${card.to} : pastille`, card.flag, trailerFlagLabel(card.to));
    check(`carte ${category} ${card.to} : annonce au survol`, card.flagTitle, trailerFlagTitle(card.to));
  }
}
const hub = renderHub();
check('le hub rend ses cartes', hub.length >= 12, true);
for (const card of hub) {
  const name = card.to.replace('/news/', '');
  check(`carte ${name} : pastille`, card.flag, trailerFlagLabel(card.to));
  check(`carte ${name} : annonce au survol`, card.flagTitle, trailerFlagTitle(card.to));
}
check('pastille d’un teaser au masculin', trailerBadgeLabel('teaser'), 'TEASER OFFICIEL');
check('pastille d’une bande-annonce au féminin', trailerBadgeLabel('trailer'), 'BANDE-ANNONCE OFFICIELLE');
check('annonce d’un teaser au masculin', trailerFlagTitle('/news/cinema/one-piece-film-god-valley-6-aout-2027'), 'Teaser officiel intégré à l’article');
check('chaque carte avec vidéo porte sa pastille', hub.filter((card) => card.flag).length, hub.filter((card) => trailerFlagLabel(card.to)).length);
check('aucune pastille inventée', hub.filter((card) => card.flag && !trailerFlagLabel(card.to)).length, 0);

/* ----------------------------------------------------- 4. Source du site */

console.log('\n[4/4] une seule fabrique d’embed, une seule fabrique de miniatures\n');

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.(jsx?|mjs)$/.test(entry.name) ? [full] : [];
  });
}

const data = read('src/articleTrailers.js');
const component = read('src/components/ArticleTrailer.jsx');
const cinemaHub = read('src/pages/CinemaNews.jsx');
const gamingHub = read('src/pages/GamingNews.jsx');
const techHub = read('src/pages/TechNews.jsx');
const articlePage = read('src/pages/CurrentNews.jsx');

check('les données ne codent aucune URL d’embed', /youtube\.com\/embed|youtube-nocookie\.com\/embed/.test(data), false);
check('les données ne codent aucune URL de miniature', data.includes(THUMB_HOST), false);
check('les données ne gardent que des identifiants', /id: '[A-Za-z0-9_-]{11}'/.test(data), true);
check('le lecteur passe par youTubeEmbedUrl', /youTubeEmbedUrl\(current\.id,\s*\{\s*playlistId:\s*current\.playlistId\s*\}\)/.test(component), true);
check('le lien YouTube passe par trailerWatchUrl', /trailerWatchUrl\(current\.id,\s*current\.playlistId\)/.test(component), true);
check('les miniatures du sélecteur passent par VideoThumb', /<VideoThumb/.test(component), true);
check('le sélecteur n’invente aucune URL de miniature', component.includes(THUMB_HOST), false);
check('la page actu rend le bloc bande-annonce', /<ArticleTrailer \{\.\.\.trailer\} \/>/.test(articlePage), true);
check('la page actu lit les vidéos du fichier de données', /getArticleTrailerEntry\(key\)/.test(articlePage), true);
check('le hub cinéma calcule ses pastilles depuis les données', /trailerFlagLabel\(article\.to\)/.test(cinemaHub), true);
check('le hub gaming calcule ses pastilles depuis les données', /trailerFlagLabel\(article\.to\)/.test(gamingHub), true);
check('le hub tech calcule ses pastilles depuis les données', /trailerFlagLabel\(article\.to\)/.test(techHub), true);

// Le coordinateur « une seule vidéo à la fois » repose sur `enablejsapi=1`,
// ajouté par la fabrique : aucun lecteur du bloc ne doit s'en passer.
check('l’embed garde enablejsapi (coordinateur de lecture)', youTubeEmbedUrl('abc123defgh').includes('enablejsapi=1'), true);
check('aucun autoplay forcé sur une bande-annonce', youTubeEmbedUrl('abc123defgh').includes('autoplay'), false);

const hardcoded = sourceFiles(path.join(root, 'src'))
  .filter((file) => file !== path.join(root, 'src', 'lib', 'videoPlayback.js'))
  .filter((file) => /youtube\.com\/embed|youtube-nocookie\.com\/embed/.test(readFileSync(file, 'utf8')))
  .map((file) => path.relative(root, file));
check('aucun embed YouTube codé en dur hors de src/lib/videoPlayback.js', hardcoded.join(', ') || 'aucun', 'aucun');

/* ---------------------------------------------------------------- résumé */

if (failures) {
  console.log(`\nBandes-annonces des actus : ${failures} contrôle(s) en échec\n`);
  process.exit(1);
}
console.log(`\nVidéos des actus (cinéma, gaming et tech) : OK (${withVideos.length} actu(s) avec vidéo, ${waiting.length} en attente, ${items.length} vidéo(s) officielle(s))\n`);
