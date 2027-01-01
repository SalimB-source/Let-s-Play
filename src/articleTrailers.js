import { GTA_ALBUM_PLAYLIST } from './lib/gtaAlbumPlaylist.js';
import { youTubeWatchUrl } from './lib/videoPlayback.js';

// Bandes-annonces et teasers intégrés au corps des articles des actus.
//
// Clé = identifiant de l'article (le même que les cartes du hub `/news/cinema`,
// donc préfixé « cinema/ » — ou celui du hub `/news/gaming` quand une actu
// gaming déclare les trailers d'un studio). Le gabarit de page
// (`src/pages/CurrentNews.jsx`) appelle `getArticleTrailers(key)` et rend
// `src/components/ArticleTrailer.jsx` juste après le chapô — même mécanique
// que les galeries de captures (`src/articleGalleries.js`).
//
// Règle éditoriale : uniquement des vidéos publiées par la chaîne officielle
// du studio ou du diffuseur (Marvel Entertainment, Sony Pictures, Warner Bros.,
// Netflix, HBO Max, Focus Features, GODZILLA OFFICIAL by TOHO…). Les
// « trailers » de chaînes d'agrégation ou de fans — et les concepts générés par
// IA, nombreux sur ces licences — sont exclus : une bande-annonce qui n'est pas
// celle du distributeur n'a rien à faire dans un article qui cite ses sources.
//
// Chaque entrée porte la trace du contrôle (`verified`) : identifiant vérifié
// sur YouTube (oEmbed) — titre exact et chaîne officielle — le jour indiqué.
// `npm run check:trailers` rejoue la cohérence du fichier hors-ligne (format
// des identifiants, kinds connus, article existant, aucune actu cinéma sans
// bande-annonce ni mention explicite) et vérifie le rendu réel des pages.
//
// Quand le distributeur n'a encore rien publié (biopic sans titre, reboot en
// développement, saison en tournage), l'entrée ne reste pas vide : elle porte
// `pending`, affiché tel quel dans l'article, pour que l'absence soit dite
// plutôt que devinée. Une vidéo d'une saison ou d'un film précédent peut
// servir d'illustration, à condition de le dire dans `note` — c'est la même
// honnêteté que pour les photogrammes des galeries.

/** Natures de vidéo acceptées, et leur libellé affiché. */
export const TRAILER_KINDS = {
  trailer: 'BANDE-ANNONCE',
  teaser: 'TEASER',
  extrait: 'EXTRAIT',
  coulisses: 'COULISSES',
  replay: 'REPLAY',
  presentation: 'PRÉSENTATION',
  playlist: 'PLAYLIST',
};

/** Libellé d'une nature de vidéo (« BANDE-ANNONCE », « TEASER », « EXTRAIT »). */
export function trailerKindLabel(kind) {
  return TRAILER_KINDS[kind] || TRAILER_KINDS.trailer;
}

/**
 * Pastille du lecteur, accordée au genre du mot : « BANDE-ANNONCE OFFICIELLE »
 * mais « TEASER OFFICIEL », « EXTRAIT OFFICIEL ».
 */
const KIND_BADGES = {
  trailer: 'BANDE-ANNONCE OFFICIELLE',
  teaser: 'TEASER OFFICIEL',
  extrait: 'EXTRAIT OFFICIEL',
  coulisses: 'COULISSES OFFICIELLES',
  replay: 'REPLAY OFFICIEL',
  presentation: 'PRÉSENTATION OFFICIELLE',
  playlist: 'PLAYLIST OFFICIELLE',
};

/** Pastille affichée sous le lecteur d'une vidéo. */
export function trailerBadgeLabel(kind) {
  return KIND_BADGES[kind] || KIND_BADGES.trailer;
}

/** Annonce au survol de la pastille du hub, elle aussi accordée au genre. */
const KIND_HINTS = {
  trailer: 'Bande-annonce officielle intégrée à l’article',
  teaser: 'Teaser officiel intégré à l’article',
  extrait: 'Extrait officiel intégré à l’article',
  coulisses: 'Coulisses officielles intégrées à l’article',
  replay: 'Replay officiel intégré à l’article',
  presentation: 'Présentation officielle intégrée à l’article',
  playlist: 'Playlist officielle intégrée à l’article',
};

// Clés du dictionnaire (`t.media`) correspondant à chaque nature : les cartes
// de hub et la pastille du lecteur lisent la langue de l’interface, pas le
// français. Les valeurs ci-dessus restent le repli hors provider.
const KIND_KEY_BADGES = {
  trailer: 'badgeTrailer',
  teaser: 'badgeTeaser',
  extrait: 'badgeExtract',
  coulisses: 'badgeBehind',
  replay: 'badgeReplay',
  presentation: 'badgePresentation',
  playlist: 'badgePlaylist',
};
const KIND_KEY_LABELS = {
  trailer: 'kindTrailer',
  teaser: 'kindTeaser',
  extrait: 'kindExtract',
  coulisses: 'kindBehind',
  replay: 'kindReplay',
  presentation: 'kindPresentation',
  playlist: 'kindPlaylist',
};

/** Clé de dictionnaire de la pastille (« badgeTrailer »…) pour une nature. */
export function trailerBadgeKey(kind) {
  return KIND_KEY_BADGES[kind] || KIND_KEY_BADGES.trailer;
}

/** Clé de dictionnaire du libellé court (« kindTrailer »…) pour une nature. */
export function trailerKindKey(kind) {
  return KIND_KEY_LABELS[kind] || KIND_KEY_LABELS.trailer;
}

/** Clé de dictionnaire de l’infobulle de la pastille du hub. */
export function trailerHintKey(kind) {
  return trailerBadgeKey(kind);
}

/** Lien public d'une vidéo YouTube (aucun embed codé en dur hors de lib/). */
export function trailerWatchUrl(id, playlistId) {
  return youTubeWatchUrl(id, playlistId);
}

export const articleTrailers = {
  // ---- Édition du 1er janvier 2027 -----------------------------------------
  // Aucune vidéo n'a pu être contrôlée par oEmbed pendant cette édition (accès
  // à YouTube indisponible depuis l'outil de vérification) : notes internes
  // uniquement, aucun identifiant non vérifié. La bande-annonce finale
  // d'Ahsoka est intégrée sur StarWars.com mais sa chaîne reste à confirmer.
  "ps-plus-janvier-2027-ghost-of-yotei-legends-30-decembre": {
    label: "PLAYSTATION PLUS · JANVIER 2027", meta: "PLAYSTATION · JEUX MENSUELS",
    pending: "Note interne : le billet du PlayStation Blog du 30 décembre 2026 n’a pu être associé à aucune vidéo YouTube dont la chaîne a été contrôlée par oEmbed pour cette édition.",
    credit: "Visuel officiel repris du PlayStation Blog, annonce du 30 décembre 2026.",
  },
  "esports/pain-n1ssim-capitaine-cs2-30-decembre": {
    label: "PAIN · N1SSIM IGL", meta: "PAIN GAMING · COUNTER-STRIKE 2",
    pending: "Note interne : aucune vidéo YouTube liée à l’annonce d’effectif de paiN Gaming du 30 décembre 2026 n’a pu être trouvée ni contrôlée par oEmbed pour cette édition.",
    credit: "Visuel officiel repris du site de paiN Gaming.",
  },
  "cinema/ahsoka-saison-2-bande-annonce-finale-31-decembre": {
    label: "AHSOKA · SAISON 2", meta: "LUCASFILM · DISNEY+",
    pending: "Note interne : la bande-annonce finale est intégrée sur StarWars.com, mais sa chaîne YouTube n’a pas pu être contrôlée par oEmbed pendant cette édition ; aucun identifiant non vérifié n’est enregistré.",
    credit: "Visuel officiel repris de l’annonce StarWars.com du 1er janvier 2027, © Lucasfilm.",
  },
  "tech/lg-onspire-ces-2027-31-decembre": {
    label: "LG ONSPIRE · CES 2027", meta: "LG ELECTRONICS · CES 2027",
    pending: "Note interne : le communiqué de LG Electronics des 30 et 31 décembre 2026 n’intègre aucune vidéo YouTube identifiable ; aucune vidéo de la chaîne officielle de LG n’a pu être contrôlée pour cette édition.",
    credit: "Visuel officiel de presse de LG Electronics.",
  },
  // ---- Édition du 31 décembre 2026 -----------------------------------------
  // Une vidéo officielle contrôlée par oEmbed le 31.12.2026 : le teaser du
  // Nouvel An de GSC Game World pour S.T.A.L.K.E.R. 2. La déclaration de la
  // LCK, le reboot Star Trek et le communiqué Samsung n'intègrent aucune
  // bande-annonce ou présentation officielle contrôlable pour cette édition :
  // notes internes uniquement, aucun identifiant non vérifié.
  "stalker-2-teases-make-a-wish-30-decembre": {
    label: "S.T.A.L.K.E.R. 2 · MAKE A WISH",
    meta: "GSC GAME WORLD · TEASER DU NOUVEL AN",
    credit: "Teaser officiel publié par GSC Game World le 30 décembre 2026. Vidéo promotionnelle, pas des images de notre rédaction.",
    items: [{
      id: "eOLl4i7ljXE", kind: "teaser",
      title: "S.T.A.L.K.E.R. 2 New Year Teaser – Make a Wish",
      channel: "GSC Game World",
      note: "Teaser officiel du Nouvel An entrevoyant le prochain chapitre de S.T.A.L.K.E.R. 2 en 2027, autour du Monolith. Aucun gameplay ni date annoncés.",
      verified: "31.12.2026",
    }],
  },
  "esports/lck-dplus-kia-vente-slot-30-decembre": {
    label: "LCK · SLOT DPLUS KIA", meta: "LCK · RIOT GAMES",
    pending: "Note interne : les déclarations de la LCK des 22 et 30 décembre 2026 sont des communiqués écrits sans vidéo YouTube identifiable ; aucune vidéo officielle liée à la vente du slot n’a pu être contrôlée pour cette édition.",
    credit: "Graphique officiel de la LCK du 30 décembre 2026. © Riot Games.",
  },
  "cinema/star-trek-reboot-casting-30-decembre": {
    label: "STAR TREK · REBOOT", meta: "PARAMOUNT · GOLDSTEIN & DALEY",
    pending: "Note interne : le reboot n’a ni casting ni date annoncés et aucune bande-annonce officielle n’existe pour cette édition ; seuls des visuels de franchise sont publiés par Paramount.",
    credit: "Visuel officiel de la franchise repris du site officiel Star Trek.",
  },
  "tech/samsung-odyssey-ces-2027-30-decembre": {
    label: "SAMSUNG ODYSSEY · CES 2027", meta: "SAMSUNG ELECTRONICS · CES 2027",
    pending: "Note interne : le communiqué officiel de Samsung du 30 décembre 2026 n’intègre aucune vidéo YouTube identifiable ; aucune vidéo de la chaîne officielle de Samsung n’a pu être contrôlée pour cette édition.",
    credit: "Visuel officiel de presse de Samsung Electronics.",
  },
  // ---- Édition du 30 décembre 2026 -----------------------------------------
  // Deux vidéos officielles contrôlées le 30.12.2026 (oEmbed) : Marvel
  // Entertainment pour Marvel's Iron Man et Universal Pictures pour
  // The Odyssey. Aucune vidéo de la chaîne officielle de la KPL ni de LG
  // n'a pu être identifiée pour cette édition : notes internes seulement.
  "iron-man-trailer-direct-20-janvier-30-decembre": {
    label: "MARVEL’S IRON MAN · TRAILER",
    meta: "MARVEL ENTERTAINMENT · MOTIVE STUDIO",
    credit: "Trailer officiel publié par Marvel Entertainment le 3 décembre 2026. Vidéo promotionnelle, pas des images de notre rédaction.",
    items: [{
      id: "qb2ngsLuFd8", kind: "trailer",
      title: "Marvel’s Iron Man | Official Reveal Trailer",
      channel: "Marvel Entertainment",
      note: "Premier trailer officiel du jeu de Motive Studio et EA, prévu en 2027 sur PS5, Xbox Series X|S et PC. Iron Man Direct annoncé le 20 janvier 2027.",
      verified: "30.12.2026",
    }],
  },
  "esports/kpl-spring-2027-30-decembre": {
    label: "KPL · SPRING 2027", meta: "KING PRO LEAGUE · HONOR OF KINGS",
    pending: "Note interne : la chaîne officielle de la KPL publie des directs et des plans POV de matchs (dont un direct intitulé KPL Spring 2027), mais aucune bande-annonce ou présentation officielle de la saison n’a pu être contrôlée pour cette édition ; aucun identifiant n’est intégré comme vidéo de présentation.",
    credit: "Visuel officiel de la King Pro League Spring 2027, repris de sa chaîne YouTube officielle.",
  },
  "cinema/lodyssee-trailer-retour-imax-28-decembre": {
    label: "THE ODYSSEY · TRAILER",
    meta: "UNIVERSAL PICTURES · IMAX",
    credit: "Trailer officiel publié par Universal Pictures le 28 décembre 2026. Vidéo promotionnelle, pas des images de notre rédaction.",
    items: [{
      id: "f_bKjZeJBBI", kind: "trailer",
      title: "The Odyssey | Official New Trailer",
      channel: "Universal Pictures",
      note: "Nouveau trailer officiel du film de Christopher Nolan, publié le 28 décembre 2026 en vue d’un retour en salles IMAX. Le film est entièrement tourné en IMAX.",
      verified: "30.12.2026",
    }],
  },
  "tech/lg-gram-pro-ces-2027-29-decembre": {
    label: "LG GRAM PRO · CES 2027", meta: "LG ELECTRONICS · CES 2027",
    pending: "Note interne : le communiqué officiel de LG du 29 décembre 2026 n’intègre aucune vidéo YouTube identifiable ; aucune vidéo de la chaîne officielle de LG n’a pu être contrôlée pour cette édition.",
    credit: "Visuel officiel de presse de LG Electronics.",
  },
  // ---- Édition du 29 décembre 2026 -----------------------------------------
  // Notes internes (jamais affichées). Xbox Wire, Moonton et la fiche de Nothing
  // n'intègrent aucune vidéo YouTube identifiable ; le teaser de RuriDragon
  // (WMi8t4szhok) n'a pas pu être contrôlé (oEmbed refusé) le 29.12.2026 :
  // aucun identifiant non vérifié n'est intégré.
  "elder-scrolls-heritage-innovation-xbox-wire-28-decembre": {
    label: "THE ELDER SCROLLS · XBOX WIRE", meta: "BETHESDA · XBOX WIRE",
    pending: "Note interne : l’article de Xbox Wire n’intègre aucune vidéo YouTube ; aucune vidéo officielle liée à ce récit n’a pu être identifiée pour cette édition.",
    credit: "Visuel officiel de Bethesda repris de Xbox Wire.",
  },
  "esports/m8-world-championship-istanbul-2-janvier": {
    label: "MLBB · M8 WORLD CHAMPIONSHIP", meta: "MOONTON GAMES · ISTANBUL",
    pending: "Note interne : les annonces de Moonton du 21 décembre et du 22 octobre n’intègrent aucune vidéo YouTube identifiable ; aucune vidéo officielle n’a pu être contrôlée pour cette édition.",
    credit: "Image officielle de Moonton Games.",
  },
  "cinema/ruridragon-anime-kyoto-animation-automne-2027": {
    label: "RURIDRAGON · TEASER", meta: "KYOTO ANIMATION · SHUEISHA",
    pending: "Note interne : le teaser est publié sur YouTube (WMi8t4szhok), mais sa chaîne n’a pas pu être contrôlée (oEmbed refusé) pour cette édition ; aucun identifiant non vérifié n’est intégré.",
    credit: "Visuel officiel de l’anime. © Masaoki Shindo/Shueisha · Kyoto Animation.",
  },
  "tech/nothing-phone-4c-inde-28-decembre": {
    label: "NOTHING · PHONE (4C)", meta: "NOTHING · INDE",
    pending: "Note interne : la fiche officielle du Phone (4c) n’intègre aucune vidéo YouTube (vidéo hébergée hors YouTube) ; aucune vidéo de la chaîne officielle de Nothing n’a pu être contrôlée pour cette édition.",
    credit: "Visuel officiel de Nothing.",
  },
  // ---- Édition du 28 décembre 2026 -----------------------------------------
  // Notes internes (jamais affichées). Les pages officielles de Nintendo
  // (ygd2eLVMoAo), de l'ENC (EIYvYV0Jl0o) et de Samsung (4LTI-rGQ5cU) intègrent
  // des vidéos YouTube, et le teaser de Bridgerton est hébergé sur Tudum, mais
  // aucune chaîne n'a pu être contrôlée (oEmbed refusé) le 28.12.2026 : aucun
  // identifiant non vérifié n'est intégré.
  "nintendo-today-mise-a-jour-5-0-24-decembre": {
    label: "NINTENDO TODAY! · VERSION 5.0", meta: "NINTENDO · APPLICATION MOBILE",
    pending: "Note interne : la page de Nintendo intègre une vidéo (ygd2eLVMoAo) dont la chaîne n’a pas pu être contrôlée (oEmbed) pour cette édition.",
    credit: "Visuel officiel de Nintendo.",
  },
  "esports/roblox-rivals-esports-nations-cup-2027": {
    label: "RIVALS · ESPORTS NATIONS CUP", meta: "ESPORTS FOUNDATION · ROBLOX",
    pending: "Note interne : l’annonce de l’ENC intègre une vidéo (EIYvYV0Jl0o) dont la chaîne n’a pas pu être contrôlée (oEmbed) pour cette édition.",
    credit: "Visuel officiel de l’Esports Nations Cup.",
  },
  "cinema/bridgerton-saison-5-13-mai-2027": {
    label: "BRIDGERTON · SAISON 5", meta: "NETFLIX · SHONDALAND",
    pending: "Note interne : le teaser est hébergé sur Tudum ; aucun identifiant YouTube n’a pu être contrôlé (oEmbed) pour cette édition.",
    credit: "Photo officielle de Netflix.",
  },
  "tech/samsung-first-look-2027-ces-4-janvier": {
    label: "SAMSUNG · THE FIRST LOOK 2027", meta: "SAMSUNG · CES 2027",
    pending: "Note interne : le communiqué de Samsung intègre le teaser (4LTI-rGQ5cU), dont la chaîne n’a pas pu être contrôlée (oEmbed) pour cette édition.",
    credit: "Visuel officiel de Samsung.",
  },
  // ---- Édition du 27 décembre 2026 -----------------------------------------
  // Notes internes (jamais affichées). Le dossier de Xbox Wire et l'annonce de
  // StarLadder n'intègrent pas de vidéo YouTube. Des bandes-annonces de
  // Mission: Cross 2 et une vidéo liée par la NASA (L_ii2GABPao) sont en ligne,
  // mais leurs chaînes n'ont pas pu être contrôlées (oEmbed refusé) le
  // 27.12.2026 : aucun identifiant non vérifié n'est intégré.
  "xbox-creations-joueurs-impossibles-22-decembre": {
    label: "XBOX · CRÉATIONS DES JOUEURS", meta: "XBOX WIRE · 25 ANS",
    pending: "Note interne : le dossier de Xbox Wire du 22 décembre n’intègre pas de vidéo YouTube.",
    credit: "Visuel officiel publié sur Xbox Wire.",
  },
  "esports/starseries-21-chine-1-5-million-23-decembre": {
    label: "STARLADDER · STARSERIES 21", meta: "STARLADDER · CS2",
    pending: "Note interne : l’annonce de StarLadder du 23 décembre n’intègre pas de vidéo YouTube.",
    credit: "Visuel officiel de StarLadder.",
  },
  "cinema/mission-cross-2-netflix-25-decembre": {
    label: "MISSION: CROSS 2 · NETFLIX", meta: "NETFLIX · ACTION CORÉENNE",
    pending: "Note interne : des bandes-annonces sont en ligne sur YouTube, mais leurs chaînes n’ont pas pu être contrôlées (oEmbed) pour cette édition.",
    credit: "Photo officielle de Netflix.",
  },
  "tech/curiosity-record-mission-mars-23-decembre": {
    label: "CURIOSITY · 5 112 SOLS", meta: "NASA · JPL",
    pending: "Note interne : la page de la NASA n’intègre pas de lecteur, et la chaîne de la vidéo liée n’a pas pu être contrôlée (oEmbed) pour cette édition.",
    credit: "Photo officielle de la NASA.",
  },
  // ---- Édition du 26 décembre 2026 -----------------------------------------
  // Notes internes (jamais affichées). Le billet de Xbox Wire intègre une vidéo
  // (E5MXu04zfPE) et une bande-annonce de The Trust est en ligne (xVjpzd-fsJU),
  // mais leurs chaînes YouTube n'ont pas pu être contrôlées (oEmbed refusé) le
  // 26.12.2026 : aucun identifiant non vérifié n'est intégré. Les pages de
  // l'IESF et le billet de la NASA du 23 décembre n'intègrent pas de vidéo.
  "starward-collaboration-nanoha-exceeds-24-decembre": {
    label: "STARWARD · NANOHA EXCEEDS", meta: "XBOX WIRE · ID@XBOX",
    pending: "Note interne : le billet de Xbox Wire intègre une vidéo YouTube, mais sa chaîne n’a pas pu être contrôlée (oEmbed) pour cette édition.",
    credit: "Visuel officiel publié sur Xbox Wire.",
  },
  "esports/iesf-wec26-indonesie-trois-titres-20-decembre": {
    label: "IESF · WEC26", meta: "IESF · BANTEN",
    pending: "Note interne : les pages officielles du WEC26 lues pour cette édition n’intègrent pas de vidéo YouTube identifiable.",
    credit: "Visuel officiel de l’IESF.",
  },
  "cinema/the-trust-idris-elba-netflix-26-decembre": {
    label: "THE TRUST · NETFLIX", meta: "NETFLIX · DOCUMENTAIRE",
    pending: "Note interne : une bande-annonce est en ligne sur YouTube, mais sa chaîne n’a pas pu être contrôlée (oEmbed) pour cette édition.",
    credit: "Visuel officiel de Netflix.",
  },
  "tech/artemis-iii-sls-pas-de-tir-39b-23-decembre": {
    label: "ARTEMIS III · SLS", meta: "NASA · ARTEMIS",
    pending: "Note interne : le billet de la NASA du 23 décembre n’intègre pas de vidéo YouTube.",
    credit: "Photo officielle de la NASA.",
  },
  // ---- Édition du 25 décembre 2026 -----------------------------------------
  // Notes internes (jamais affichées). Le communiqué de Nintendo et le
  // communiqué du KIC 2026 n'intègrent pas de vidéo. La page de NBCUniversal
  // intègre la bande-annonce officielle de Werwulf (cmjpadVj-Vk) et une
  // featurette (EIel3XrdEpQ), mais leur chaîne YouTube n'a pas pu être
  // contrôlée (oEmbed refusé) le 25.12.2026 : aucun identifiant non vérifié
  // n'est intégré. La NASA a diffusé la sortie sur sa propre plateforme.
  "nintendo-pux-filiale-1er-avril-2027": {
    label: "NINTENDO · PUX", meta: "NINTENDO · COMMUNIQUÉ",
    pending: "Note interne : le communiqué de Nintendo du 24 décembre est un texte sans vidéo.",
    credit: "Visuel officiel de Nintendo.",
  },
  "esports/honor-of-kings-kic-2026-jakarta-26-decembre": {
    label: "HONOR OF KINGS · KIC 2026", meta: "HONOR OF KINGS · JAKARTA",
    pending: "Note interne : le communiqué du 22 décembre n’intègre pas de vidéo, et les chaînes YouTube n’ont pas pu être contrôlées (oEmbed) pour cette édition.",
    credit: "Visuel officiel d’Honor of Kings.",
  },
  "cinema/werwulf-robert-eggers-sortie-25-decembre": {
    label: "WERWULF · ROBERT EGGERS", meta: "FOCUS FEATURES · NBCUNIVERSAL",
    pending: "Note interne : la page de NBCUniversal intègre la bande-annonce officielle et une featurette, mais leur chaîne YouTube n’a pas pu être contrôlée (oEmbed) pour cette édition.",
    credit: "Visuel officiel de Focus Features.",
  },
  "tech/iss-sortie-spatiale-reveillon-pompe-24-decembre": {
    label: "ISS · SORTIE SPATIALE", meta: "NASA · STATION SPATIALE",
    pending: "Note interne : les billets de la NASA du 24 décembre n’intègrent pas de vidéo YouTube ; la sortie a été diffusée sur la plateforme de la NASA.",
    credit: "Photo officielle de la NASA.",
  },
  // ---- Actus esports ajoutées le 24 décembre 2026 --------------------------
  // Notes internes (jamais affichées) : aucune des pages officielles lues
  // n'intègre de vidéo YouTube identifiable, et les chaînes n'ont pas pu être
  // contrôlées (oEmbed) le 24.12.2026.
  "esports/valorant-vct-bilan-saison-2026-18-decembre": {
    label: "VCT · SAISON 2026", meta: "RIOT GAMES · VALORANT ESPORTS",
    pending: "Note interne : la lettre de Riot du 18 décembre n’intègre pas de vidéo.",
    credit: "Visuel officiel de Riot Games.",
  },
  "esports/iem-beijing-2027-counter-strike-15-decembre": {
    label: "IEM BEIJING 2027", meta: "ESL · COUNTER-STRIKE 2",
    pending: "Note interne : l’annonce d’ESL du 15 décembre n’intègre pas de vidéo.",
    credit: "Visuel officiel d’ESL.",
  },
  "esports/vct-americas-kickoff-2027-14-decembre": {
    label: "VCT AMERICAS · KICKOFF 2027", meta: "RIOT GAMES · SÃO PAULO",
    pending: "Note interne : l’annonce de Riot du 14 décembre n’intègre pas de vidéo.",
    credit: "Visuel officiel de Riot Games.",
  },
  "esports/rlcs-club-kick-off-gentle-mates-13-decembre": {
    label: "RLCS · CLUB KICK-OFF", meta: "ROCKET LEAGUE · LONDRES",
    pending: "Note interne : aucune vidéo de la finale vérifiée pour l’instant.",
    credit: "Visuel officiel de Psyonix.",
  },
  // ---- Édition du 24 décembre 2026 -----------------------------------------
  // Aucune des quatre pages officielles (blog de PlatinumGames, billet de
  // Nintendo, annonce de The Walt Disney Company, page de mission de SpaceX)
  // n'intègre de vidéo YouTube, et le contrôle des chaînes (oEmbed) n'a pas pu
  // être effectué le 24.12.2026 pendant l'édition automatique. SpaceX diffuse
  // ses vols sur sa propre plateforme. Chaque entrée dit l'absence plutôt
  // qu'un identifiant non vérifié.
  "platinumgames-project-gg-en-pause-23-decembre": {
    label: "PLATINUMGAMES · PROJECT G.G.",
    meta: "PLATINUMGAMES · BLOG OFFICIEL",
    pending: "Le billet de PlatinumGames du 23 décembre est une table ronde écrite, illustrée de photos, sans vidéo officielle. Aucun clip tiers n’est présenté comme officiel.",
    credit: "Photo officielle de la table ronde publiée sur le blog de PlatinumGames. Aucun lecteur vidéo n’est intégré.",
  },
  "nintendo-switch-2-demos-gratuites-fetes-2026": {
    label: "SWITCH 2 · DÉMOS GRATUITES",
    meta: "NINTENDO · ESHOP",
    pending: "Le billet de Nintendo du 21 décembre est une liste écrite et illustrée, sans vidéo officielle dédiée. Aucun clip tiers n’est présenté comme officiel.",
    credit: "Visuel officiel de Nintendo issu du billet sur les démos et jeux gratuits. Aucun lecteur vidéo n’est intégré.",
  },
  "cinema/avengers-doomsday-un-milliard-six-jours": {
    label: "AVENGERS · DOOMSDAY",
    meta: "THE WALT DISNEY COMPANY · UN MILLIARD",
    pending: "L’annonce de The Walt Disney Company du 22 décembre est un texte illustré, sans vidéo intégrée, et le contrôle des chaînes YouTube n’a pas pu être fait pour cette édition. Aucune bande-annonce non vérifiée n’est présentée comme officielle.",
    credit: "Image officielle de l’annonce de The Walt Disney Company. Aucun lecteur vidéo n’est intégré.",
  },
  "tech/spacex-starship-flight-16-recuperation-complete": {
    label: "STARSHIP · VOL 16",
    meta: "SPACEX · STARBASE",
    pending: "SpaceX a retransmis le vol 16 sur sa propre plateforme de diffusion en direct, et aucune chaîne YouTube officielle n’a pu être contrôlée pour cette édition. Aucun clip tiers n’est présenté comme officiel.",
    credit: "Image officielle de SpaceX issue de la page de la mission. Aucun lecteur vidéo n’est intégré.",
  },
  // ---- Édition du 23 décembre 2026 -----------------------------------------
  // Trois pages officielles (Capcom et Gameplay Group International sur le
  // PlayStation Blog, The Walt Disney Company) mentionnent ou intègrent une
  // vidéo, mais le contrôle de la chaîne YouTube (oEmbed) n'a pas pu être
  // effectué le 23.12.2026 : accès à YouTube refusé ou limité pendant
  // l'édition automatique. Plutôt qu'un identifiant non vérifié, chaque entrée
  // dit l'absence. Le billet de la NASA n'a pas de vidéo dédiée.
  "resident-evil-requiem-echoes-of-spencer-19-mars-2027": {
    label: "RE REQUIEM · ECHOES OF SPENCER",
    meta: "CAPCOM · PLAYSTATION BLOG",
    pending: "Capcom évoque un trailer récent dans son billet du 22 décembre, mais sa chaîne YouTube n’a pas pu être contrôlée pour cette édition. Aucune vidéo n’est intégrée plutôt qu’une vidéo non vérifiée.",
    credit: "Visuel officiel de Capcom sur le PlayStation Blog. Aucun lecteur vidéo n’est intégré.",
  },
  "avatar-legends-fighting-game-tagah-patch-5-0": {
    label: "AVATAR LEGENDS · TAGAH",
    meta: "GAMEPLAY GROUP INTERNATIONAL · PATCH 5.0",
    pending: "Le billet du PlayStation Blog du 21 décembre contient des vidéos de Tagah et du patch 5.0, mais leur chaîne YouTube n’a pas pu être contrôlée pour cette édition. Aucun clip non vérifié n’est présenté comme officiel.",
    credit: "Visuel officiel de l’annonce sur le PlayStation Blog. Aucun lecteur vidéo n’est intégré.",
  },
  "cinema/avengers-doomsday-record-box-office-20-decembre": {
    label: "AVENGERS · DOOMSDAY",
    meta: "THE WALT DISNEY COMPANY · BOX-OFFICE",
    pending: "La page de The Walt Disney Company contient une vidéo, mais sa chaîne YouTube n’a pas pu être contrôlée pour cette édition. Aucune bande-annonce non vérifiée n’est présentée comme officielle.",
    credit: "Visuel officiel de l’annonce de The Walt Disney Company. Aucun lecteur vidéo n’est intégré.",
  },
  "tech/nasa-voyager-1-donnees-scientifiques-22-decembre": {
    label: "VOYAGER 1 · RETOUR DES DONNÉES",
    meta: "NASA · JPL",
    pending: "La NASA a publié la nouvelle le 22 décembre dans un billet écrit, illustré d’une vue d’artiste, sans vidéo officielle dédiée. Aucun clip tiers n’est présenté comme officiel.",
    credit: "Vue d’artiste de la NASA issue du blog officiel de la mission Voyager. Aucun lecteur vidéo n’est intégré.",
  },
  // ---- Édition du 22 décembre 2026 -----------------------------------------
  // Trois vidéos publiées par des chaînes officielles, contrôlées le
  // 22.12.2026 : PlayStation (vitrine des mods intégrée par GSC Game World),
  // XBOX (épisode de l'Official Xbox Podcast) et la chaîne officielle ONE PIECE
  // (teaser de God Valley). Microsoft publie un billet écrit sans vidéo :
  // l'absence est dite, sans lecteur inventé.
  "cinema/the-legend-of-zelda-film-premier-trailer-22-decembre": {
    label: "THE LEGEND OF ZELDA · LE FILM",
    meta: "NINTENDO OF AMERICA · NINTENDO DIRECT",
    credit: "Trailer officiel publié par Nintendo of America le 22 décembre 2026, après le Nintendo Direct consacré au film. Vidéo promotionnelle, pas des images de notre rédaction.",
    items: [{
      id: "nij2SeF120M", kind: "trailer",
      title: "The Legend of Zelda – Official Trailer",
      channel: "Nintendo of America",
      note: "Premier trailer officiel du film en prises de vues réelles réalisé par Wes Ball, dévoilé lors du Nintendo Direct du 22 décembre 2026. Sortie mondiale en salles le 30 avril 2027.",
      verified: "22.12.2026",
    }],
  },
  "stalker-2-mods-ps5-mise-a-jour-2-1-5": {
    label: "S.T.A.L.K.E.R. 2 · MODS PS5",
    meta: "PLAYSTATION · GSC GAME WORLD",
    credit: "Vidéo publiée par la chaîne officielle PlayStation et intégrée par GSC Game World à son annonce du 21 décembre 2026. Montage réalisé par Mozi, membre de la communauté : pas des images de notre rédaction.",
    items: [{
      id: "VRMTEPDWgBE", kind: "presentation",
      title: "S.T.A.L.K.E.R. 2: Heart of Chornobyl - PS5 Mods Community Spotlight | PS5 Games",
      channel: "PlayStation",
      note: "Vitrine des mods disponibles sur PS5, publiée par PlayStation et intégrée au billet de GSC Game World. Le montage est signé par un membre de la communauté, Mozi.",
      verified: "22.12.2026",
    }],
  },
  "xbox-bilan-2026-experience-console-21-decembre": {
    label: "XBOX · BILAN CONSOLE 2026",
    meta: "XBOX · OFFICIAL XBOX PODCAST",
    credit: "Épisode de l’Official Xbox Podcast publié par la chaîne officielle Xbox et lié par Xbox Wire le 21 décembre 2026. En anglais.",
    items: [{
      id: "UeJmKV8v2Lw", kind: "presentation",
      title: "2026 XBOX Console Experience Wrap Up | Official XBOX Podcast",
      channel: "XBOX",
      note: "Épisode d’environ quinze minutes : Josh Stein et Jason Beaumont reviennent sur les fonctions de l’interface Xbox livrées en 2026. Aucune nouvelle fonction n’y est annoncée.",
      verified: "22.12.2026",
    }],
  },
  "cinema/one-piece-film-god-valley-6-aout-2027": {
    label: "ONE PIECE · GOD VALLEY",
    meta: "TOEI ANIMATION · ANNONCE DU 21 DÉCEMBRE",
    credit: "Teaser officiel publié par la chaîne officielle ONE PIECE et intégré au site du film et à l’annonce de Toei. ©Eiichiro Oda/2027 « One Piece » Production Committee. En japonais.",
    items: [{
      id: "cywJXkBtHMY", kind: "teaser",
      title: "【FILM GOD VALLEY】特報 Teaser Trailer／2027年8月6日（金）公開",
      channel: "ONE PIECE公式YouTubeチャンネル",
      note: "Teaser officiel dévoilé à la Jump Festa 2027 : Roger, Garp et Rocks apparaissent en rafale, puis des croquis d’Eiichiro Oda. Il annonce la sortie japonaise du 6 août 2027.",
      verified: "22.12.2026",
    }],
  },
  "tech/windows-11-insider-build-28120-braille-21-decembre": {
    label: "WINDOWS 11 · BUILD 28120",
    meta: "MICROSOFT · WINDOWS INSIDER",
    pending: "Microsoft a publié la build 28120.3816 le 21 décembre avec un billet écrit et des captures, sans vidéo officielle dédiée. Aucun clip tiers n’est présenté comme officiel.",
    credit: "Capture officielle du billet Windows Insider. Aucun lecteur vidéo n’est intégré.",
  },
  // ---- Édition du 21 décembre 2026 -----------------------------------------
  // Trois des quatre sujets ont une vidéo publiée par leur chaîne officielle,
  // contrôlée sur YouTube (oEmbed) le 21.12.2026 : l'animé « Beneath Promeus's
  // Embrace » et le Special Broadcast de la version 4.0 pour Kuro Games, la
  // bande-annonce de The Deep pour Redbeet Interactive, le trailer du
  // documentaire pour Netflix. Seul le billet d'Anthropic n'en a pas : son
  // absence est dite dans l'article, sans inventer de lecteur.
  "wuthering-waves-4-0-homebound-into-twilight-scars-and-all-22-decembre": {
    label: "WUTHERING WAVES · 4.0",
    meta: "KURO GAMES · VERSION 4.0",
    credit: "Bande-annonce animée et présentation officielles de la version 4.0, publiées par la chaîne Wuthering Waves (Kuro Games). Vidéo promotionnelle, pas des images de notre rédaction.",
    items: [{
      id: "cChHhTZMWlI", kind: "trailer",
      title: "Beneath Promeus's Embrace",
      channel: "Wuthering Waves",
      note: "Animé officiel de 1 min 44 publié le 18 novembre 2026 : la New Federation, ses drones de surveillance, les sept Résonateurs annoncés et Anna, la Résonatrice de la version 4.0.",
      verified: "21.12.2026",
    }, {
      id: "Kb8wSnPD7FE", kind: "presentation",
      title: "Wuthering Waves Version 4.0 Preview Special Broadcast",
      channel: "Wuthering Waves",
      note: "Présentation officielle du 11 décembre 2026 : le titre « Homebound, Into Twilight, Scars and All », les bannières d'Anna et Lucielle, le Strider Mechsuit et les récompenses de connexion.",
      verified: "21.12.2026",
    }],
  },
  "raft-the-deep-expansion-2027": {
    label: "RAFT · THE DEEP",
    meta: "REDBEET INTERACTIVE · STEAM",
    credit: "Bande-annonce officielle de The Deep, publiée par Redbeet Interactive le 18 décembre 2026. Vidéo promotionnelle, pas des images de notre rédaction.",
    items: [{
      id: "v_J1i9PC65k", kind: "trailer",
      title: "Raft: The Deep - Expansion Reveal Trailer",
      channel: "Redbeet Interactive",
      note: "Bande-annonce officielle de 33 secondes : une cloche de plongée, une cité engloutie, une ferme aquatique et des créatures sous-marines. Elle ne donne ni date exacte, ni prix, ni plateforme.",
      verified: "21.12.2026",
    }],
  },
  "cinema/untold-one-giant-upset-netflix-21-decembre": {
    label: "ONE GIANT UPSET · NETFLIX",
    meta: "NETFLIX TUDUM · DOCUMENTAIRE",
    credit: "Bande-annonce officielle du documentaire, publiée par Netflix le 3 décembre 2026. Vidéo promotionnelle, pas des images de notre rédaction.",
    items: [{
      id: "z2GG7kWp5P8", kind: "trailer",
      title: "Untold: One Giant Upset | Official Trailer | Netflix",
      channel: "Netflix",
      note: "Bande-annonce officielle parue le 3 décembre 2026 : Eli Manning, Michael Strahan, Tom Coughlin, David Tyree et Tom Brady racontent la saison 2007 des Giants et le Super Bowl XLII.",
      verified: "21.12.2026",
    }],
  },
  "tech/anthropic-blocage-pretraining-ia-18-decembre": {
    label: "ANTHROPIC · GARDE-FOUS IA",
    meta: "ANTHROPIC · BILLET DE POLITIQUE",
    pending: "Anthropic a publié le 18 décembre un billet de politique signé Sam McCandlish, sans vidéo officielle dédiée. Aucun clip tiers n’est présenté comme officiel.",
    credit: "Visuel repris de l’annonce officielle Anthropic du 18 décembre 2026. Aucun lecteur vidéo n’est intégré.",
  },
  // ---- Édition du 20 décembre 2026 -----------------------------------------
  // Aucun des quatre sujets n'a de vidéo officielle vérifiée sur une chaîne
  // YouTube officielle à la date de publication : le calendrier Xbox Wire et
  // le billet Bethesda sont des annonces écrites, la bande-annonce de Ray Gunn
  // est hébergée par Netflix Tudum (sans upload YouTube officiel contrôlé), et
  // Meta a publié un billet de recherche sans vidéo dédiée. L'absence est donc
  // dite dans chaque article, sans inventer de lecteur.
  "xbox-sorties-21-25-decembre-neuf-jeux": {
    label: "XBOX · SORTIES DU 21 AU 25",
    meta: "XBOX WIRE · CALENDRIER",
    pending: "Xbox Wire a publié le 18 décembre son calendrier des sorties du 21 au 25 décembre, sans bande-annonce dédiée à cette semaine. Aucun clip tiers n’est présenté comme officiel.",
    credit: "Visuel officiel Xbox Wire. Aucun lecteur vidéo n’est intégré faute de vidéo officielle dédiée.",
  },
  "game-pass-bethesda-dlc-17-decembre": {
    label: "GAME PASS · DLC BETHESDA",
    meta: "XBOX WIRE · 17 DÉCEMBRE",
    pending: "Xbox Wire a annoncé le 17 décembre l’arrivée de six DLC Bethesda dans Game Pass, sans publier de bande-annonce consacrée à ce lot. Aucun clip tiers n’est présenté comme officiel.",
    credit: "Visuel officiel Xbox Wire. Aucun lecteur vidéo n’est intégré faute de vidéo officielle dédiée.",
  },
  "cinema/ray-gunn-netflix-disponible-18-decembre": {
    label: "RAY GUNN · NETFLIX",
    meta: "NETFLIX TUDUM · BANDE-ANNONCE",
    pending: "Netflix Tudum héberge la bande-annonce officielle sur sa page du film. Nous n’avons pas vérifié d’upload correspondant sur une chaîne YouTube officielle Netflix ; la vidéo est donc accessible depuis le lien source, sans lecteur YouTube tiers.",
    credit: "Visuel de presse officiel Netflix Tudum. Voir la bande-annonce sur la page source liée dans l’article.",
  },
  "tech/meta-muse-glimmer-1-5-18-decembre": {
    label: "MUSE GLIMMER 1.5 · META",
    meta: "META · BILLET DE RECHERCHE",
    pending: "Meta a publié le 18 décembre un billet de recherche et le package muse-inference, sans vidéo officielle dédiée. Aucun clip tiers n’est présenté comme officiel.",
    credit: "Visuel repris de l’annonce officielle Meta du 18 décembre 2026. Aucun lecteur vidéo n’est intégré.",
  },
  // ---- Édition du 17 décembre 2026 -----------------------------------------
  "nioh-3-bloody-insurrection-sortie-17-decembre": {
    label: "NIOH 3 · BLOODY INSURRECTION",
    meta: "KOEI TECMO AMERICA · DLC DU 17 DÉCEMBRE",
    credit: "Bande-annonce officielle de KOEI TECMO America, publiée le 24 novembre 2026. Elle présente l’extension, mais n’est pas une vidéo publiée le jour de sa sortie.",
    items: [{
      id: "ra04S_JrvwY", kind: "teaser",
      title: "Nioh 3 - Bloody Insurrection DLC Vol. 2 First Look Trailer",
      channel: "KOEI TECMO AMERICA",
      note: "Teaser officiel mis en ligne le 24 novembre 2026 ; la sortie du DLC est datée au 17 décembre.",
      verified: "17.12.2026",
    }],
  },
  "steam-soldes-hiver-2026-awards-vote": {
    label: "STEAM · SOLDES D’HIVER",
    meta: "STEAM NEWS · CALENDRIER",
    pending: "Valve a annoncé les horaires et les dates dans son billet Steam News du 15 décembre, sans publier de bande-annonce dédiée aux soldes ou au vote des Steam Awards. Aucun clip tiers n’est présenté comme officiel.",
    credit: "Visuel officiel Steam News. Aucun lecteur vidéo n’est intégré faute de vidéo officielle dédiée.",
  },
  "cinema/unaccustomed-earth-netflix-disponible-17-decembre": {
    label: "UNACCUSTOMED EARTH · NETFLIX",
    meta: "NETFLIX TUDUM · BANDE-ANNONCE",
    pending: "Netflix Tudum héberge la bande-annonce officielle sur son article du 7 novembre. Nous n’avons pas vérifié d’upload correspondant sur une chaîne YouTube officielle Netflix ; la vidéo est donc accessible depuis le lien source, sans lecteur YouTube tiers.",
    credit: "Visuel de presse officiel Netflix Tudum. Voir la bande-annonce sur la page source liée dans l’article.",
  },
  "tech/meta-muse-video-2-audio-synchronise": {
    label: "MUSE VIDEO 2 · DÉMONSTRATION",
    meta: "META NEWSROOM · 16 DÉCEMBRE",
    credit: "Vidéo de démonstration intégrée depuis le fichier MP4 publié par Meta Newsroom. Exemple promotionnel fourni par Meta, pas un test indépendant.",
    items: [{
      src: "https://about.fb.com/wp-content/uploads/2026/12/Muse_Header.mp4",
      kind: "presentation", title: "Tell Your Story With New Muse Image and Video Features",
      channel: "Meta Newsroom", verified: "17.12.2026",
      note: "Vidéo de présentation officielle publiée avec l’annonce Meta du 16 décembre 2026.",
    }],
  },
  // ---- Édition du 15 décembre 2026 -----------------------------------------
  "yooka-laylee-impossible-lair-definitive-edition-15-decembre": {
    label: "YOOKA-LAYLEE · DEFINITIVE EDITION",
    meta: "PLAYTONIC · SORTIE DU 15 DÉCEMBRE",
    credit: "Miniature et bande-annonce officielles : chaîne YouTube Playtonic, « Yooka-Laylee and the Impossible Lair: Definitive Edition | Announcement Trailer », vérifiée le 15 décembre 2026. © Playtonic Games. Vidéo promotionnelle, pas une capture de notre rédaction.",
    items: [{
      id: "bMUMhk3fP4g", kind: "trailer",
      title: "Yooka-Laylee and the Impossible Lair: Definitive Edition | Announcement Trailer",
      channel: "Playtonic",
      note: "Bande-annonce d’annonce publiée par Playtonic le 25 novembre : elle donne la date du 15 décembre, les plateformes, les améliorations promises et la mise à niveau gratuite.",
      verified: "15.12.2026",
    }],
  },
  "palworld-epic-games-store-v1-1-15-decembre": {
    label: "PALWORLD · SIDE BY SIDE",
    meta: "POCKETPAIR · MISE À JOUR 1.1 DU 15 DÉCEMBRE",
    credit: "Miniature et bande-annonce officielles : chaîne YouTube Pocketpair Palworld, « Palworld: Side by Side - Update Announcement Trailer », vérifiée le 15 décembre 2026. © Pocketpair. Vidéo promotionnelle, pas une capture de notre rédaction.",
    items: [{
      id: "3VTO804zopM", kind: "trailer",
      title: "Palworld: Side by Side - Update Announcement Trailer",
      channel: "Pocketpair Palworld",
      note: "Bande-annonce officielle de la mise à jour 1.1, publiée le 4 décembre par Pocketpair. La date et les conditions du bonus Fortnite sont précisées dans les annonces et pages officielles liées dans l’article.",
      verified: "15.12.2026",
    }],
  },
  "game-pass-deux-jeux-arrivent-15-decembre": {
    label: "XBOX GAME PASS · NOUVEAUTÉS",
    meta: "MICROSOFT · DEUX JEUX DISPONIBLES LE 15 DÉCEMBRE",
    pending: "Xbox n’a publié aucune bande-annonce consacrée à l’arrivée de ces deux jeux dans Game Pass. L’article s’appuie sur le calendrier officiel du service ; son illustration est une création éditoriale originale.",
    credit: "Illustration éditoriale originale Let’s Play : deux univers de jeu rejoignent une bibliothèque numérique. Aucun visuel officiel ni personnage de jeu n’est représenté.",
  },
  "cinema/king-bande-annonce-srk-15-decembre": {
    label: "KING · BANDE-ANNONCE",
    meta: "RED CHILLIES ENTERTAINMENT · TRAILER DU 15 DÉCEMBRE",
    credit: "Miniature et bande-annonce officielles : chaîne YouTube Red Chillies Entertainment, « KING | Official Hindi Trailer | Shah Rukh Khan | Siddharth Anand | In cinemas 24.12.26 », vérifiée le 15 décembre 2026. © Red Chillies Entertainment / Marflix Pictures. Vidéo promotionnelle, pas une capture de notre rédaction.",
    items: [{
      id: "ICA0FzFn1eE", kind: "trailer",
      title: "KING | Official Hindi Trailer | Shah Rukh Khan | Siddharth Anand | In cinemas 24.12.26",
      channel: "Red Chillies Entertainment",
      note: "Bande-annonce officielle publiée le 15 décembre. Elle annonce la sortie en salles du 24 décembre et précise les langues ; les rôles et les ressorts complets de l’intrigue restent à découvrir dans le film.",
      verified: "15.12.2026",
    }],
  },
  "tech/coree-sud-ai-for-all-lancement-15-decembre": {
    label: "AI FOR ALL · CORÉE DU SUD",
    meta: "MSIT · LANCEMENT PUBLIC DU 15 DÉCEMBRE",
    pending: "Aucune vidéo officielle de lancement n’est intégrée à cet article. Il renvoie au portail officiel AI for All et utilise une illustration éditoriale originale.",
    credit: "Illustration éditoriale originale Let’s Play : trois assistants numériques reliés à des services du quotidien. Aucun logo ni visuel officiel n’est reproduit.",
  },
  // ---- Édition du 14 décembre 2026 -----------------------------------------
  "frostpunk-2-the-surge-14-decembre": {
      "label": "FROSTPUNK 2 · THE SURGE",
      "meta": "11 BIT STUDIOS · SORTIE DU 14 DÉCEMBRE",
      "credit": "Miniature et bande-annonce officielles : chaîne YouTube 11 bit studios, « Frostpunk 2: The Surge | Date Reveal Trailer », vérifiée le 14 décembre 2026. © 11 bit studios S.A. Matériel promotionnel, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "QW_7oiMLM6o",
              "kind": "trailer",
              "title": "Frostpunk 2: The Surge | Date Reveal Trailer",
              "channel": "11 bit studios",
              "note": "Bande-annonce de date publiée par le studio : elle annonce l’arrivée de l’extension et présente la vallée de Tesla, sans séquence jouée par notre rédaction. La fiche Steam de l’extension porte, elle, la date, le prix et le contenu.",
              "verified": "14.12.2026"
          }
      ]
  },
  "monster-hunter-wilds-ascendance-fin-beta-15-decembre": {
      "label": "MONSTER HUNTER WILDS · ASCENDANCE",
      "meta": "CAPCOM · BÊTA OUVERTE CLOSE LE 14, 20 H 59 PST",
      "credit": "Miniature et bande-annonce officielles : chaîne YouTube Monster Hunter (Capcom), « Monster Hunter Wilds: Ascendance - Open Beta Test Trailer », vérifiée le 14 décembre 2026. © CAPCOM CO., LTD. Vidéo de l’éditeur, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "BaE1Tcs3xnE",
              "kind": "trailer",
              "title": "Monster Hunter Wilds: Ascendance - Open Beta Test Trailer",
              "channel": "Monster Hunter",
              "note": "Bande-annonce du test ouvert publiée par l’éditeur au lancement de la bêta, le 11 décembre 2026 : elle montre Araketa, Teostra et le bracelet de boost. Les horaires de fermeture et les récompenses se lisent sur la page officielle de la bêta.",
              "verified": "14.12.2026"
          }
      ]
  },
  "path-of-exile-2-958-000-joueurs-14-decembre": {
      "label": "PATH OF EXILE 2 · 1.0",
      "meta": "GRINDING GEAR GAMES · SORTIE DU 11 DÉCEMBRE",
      "credit": "Miniature et bande-annonce officielles : chaîne YouTube Path of Exile (Grinding Gear Games), « Path of Exile 2 Full Release Trailer », vérifiée le 14 décembre 2026. © Grinding Gear Games. Vidéo de l’éditeur, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "NpK-q2hoazc",
              "kind": "trailer",
              "title": "Path of Exile 2 Full Release Trailer",
              "channel": "Path of Exile",
              "note": "Bande-annonce de la version 1.0, publiée par le studio à la sortie du 11 décembre 2026 : elle présente la fin de campagne, le Duelliste, l’Ombre et la ligue Conquerors of Wraeclast, sans extrait de notre rédaction.",
              "verified": "14.12.2026"
          }
      ]
  },
  "cinema/sonic-4-record-bande-annonce-14-decembre": {
      "label": "SONIC 4 · PARAMOUNT",
      "meta": "PARAMOUNT PICTURES · BANDE-ANNONCE DU 9 DÉCEMBRE",
      "credit": "Miniature et bande-annonce officielles : chaîne YouTube Paramount Pictures, « Sonic the Hedgehog 4 | Official Trailer (2027 movie) », vérifiée le 14 décembre 2026. © 2026 Paramount Pictures. Vidéo de l’éditeur, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "lbnbHkpQRPw",
              "kind": "trailer",
              "title": "Sonic the Hedgehog 4 | Official Trailer (2027 movie)",
              "channel": "Paramount Pictures",
              "note": "Bande-annonce officielle mise en ligne le 9 décembre 2026 : elle introduit Amy Rose et Metal Sonic et montre le voyage dans le temps. Les vues citées dans l’article ne sont pas celles de cette page, mais le total toutes plateformes mesuré par WaveMetrix.",
              "verified": "14.12.2026"
          }
      ]
  },
  "tech/whatsapp-agents-ia-restriction-14-decembre": {
      "label": "WHATSAPP · MUSE",
      "meta": "META · PRÉSENTATION DE MUSE",
      "items": [
          {
              "id": "We8BTITLvb4",
              "kind": "presentation",
              "title": "Introducing Muse: your personal AI agent",
              "channel": "Muse",
              "note": "Présentation officielle de Muse, l’agent personnel de Meta, publiée sur sa chaîne : c’est l’assistant qui reste autorisé dans WhatsApp quand les agents concurrents en sortent. Meta n’a pas publié de vidéo sur la restriction du 14 décembre.",
              "verified": "14.12.2026"
          }
      ],
      "credit": "Miniature et présentation officielles : chaîne YouTube Muse (Meta), « Introducing Muse: your personal AI agent », vérifiée le 14 décembre 2026. © Meta Platforms, Inc. Vidéo de l’éditeur, pas une capture de notre rédaction."
  },

  // ---- Édition du 13 décembre 2026 -----------------------------------------
  "pgc-2026-finale-istanbul-13-decembre": {
      "label": "PUBG PGC 2026 · FINALE D’ISTANBUL",
      "meta": "PUBG ESPORTS · FINALE DU 13 DÉCEMBRE",
      "items": [
          {
              "id": "cIMFXMK4NLk",
              "kind": "replay",
              "title": "PUBG Global Championship - Grand Finals - Day 3",
              "channel": "PUBG: BATTLEGROUNDS",
              "note": "Diffusion officielle de la troisième journée de finale, ouverte à 9 h UTC (10 h à Alger) : l’Anglais y est assuré par les canaux PUBG Esports, et la vidéo sert de replay une fois les cinq matchs joués, pas de compte à rebours.",
              "verified": "13.12.2026"
          }
      ],
      "credit": "Miniature et diffusion officielles : chaîne YouTube PUBG: BATTLEGROUNDS (Krafton), « PUBG Global Championship - Grand Finals - Day 3 », vérifiée le 13 décembre 2026. © Krafton Inc. Vidéo de l’organisateur, pas une capture de notre rédaction."
  },
  "the-game-awards-2026-palmares-11-decembre": {
      "label": "THE GAME AWARDS · 10 DÉCEMBRE",
      "meta": "DIFFUSION OFFICIELLE · 19 H 30 HE",
      "credit": "Miniature et diffusion officielles : chaîne YouTube de The Game Awards, « THE GAME AWARDS 2026: Official 4K60 Livestream (The Weeknd, The Witcher 4, Lady Gaga + More) », vérifiée le 13 décembre 2026. © The Game Awards. Vidéo de l’organisation, pas une captation de notre rédaction.",
      "items": [
          {
              "id": "2BzzL39yxYU",
              "kind": "replay",
              "title": "THE GAME AWARDS 2026: Official 4K60 Livestream (The Weeknd, The Witcher 4, Lady Gaga + More)",
              "channel": "The Game Awards",
              "note": "Flux officiel de la cérémonie, publié par l’organisation : la page du lecteur porte les horaires (19 h 30 HE / 16 h 30 PT / 00 h 30 GMT). À la publication, le 13 décembre 2026, la cérémonie a déjà eu lieu : la vidéo sert de rediffusion, pas de compte à rebours.",
              "verified": "13.12.2026"
          }
      ]
  },
  "silver-palace-lancement-mondial-14-decembre": {
      "label": "SILVER PALACE · LANCEMENT MONDIAL",
      "meta": "ELEMENTA · 14 DÉCEMBRE, 3 H UTC",
      "credit": "Miniature et présentation officielles : chaîne YouTube Silver Palace, « Silver Palace | Official Launch Special Preview », vérifiée le 13 décembre 2026. © Elementa. Matériel promotionnel, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "HzGn6Ywz0Sk",
              "kind": "presentation",
              "title": "Silver Palace | Official Launch Special Preview",
              "channel": "Silver Palace",
              "note": "Présentation de lancement officielle publiée le 5 décembre 2026 par Elementa : elle détaille le contenu de la version 1.0, les récompenses d’ouverture et les collaborations, sans séquence jouée par notre rédaction.",
              "verified": "13.12.2026"
          }
      ]
  },
  "cinema/tantara-netflix-trois-parties-13-decembre": {
      "label": "TANTARA · NETFLIX",
      "meta": "NETFLIX · VINGT-DEUX ÉPISODES",
      "credit": "Miniature et bande-annonce officielles : Netflix, « Tantara | Official Trailer | Netflix [ENG SUB] », publiée sur la chaîne Netflix K-Content. © 2026 Netflix. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "jotnnMcKTBU",
              "kind": "trailer",
              "title": "Tantara | Official Trailer | Netflix [ENG SUB]",
              "channel": "Netflix K-Content",
              "note": "Bande-annonce officielle publiée par Netflix sur sa chaîne de contenus coréens : elle présente Min-ja, Dong-gu et Min-hui ainsi que le calendrier en trois parties, sans extrait de notre rédaction.",
              "verified": "13.12.2026"
          }
      ]
  },
  "tech/gpt-6-3-astra-openai-11-decembre": {
      "label": "GPT-6.3 ASTRA · OPENAI",
      "meta": "OPENAI · FILM DE LANCEMENT DU 11 DÉCEMBRE",
      "items": [
          {
              "id": "DqJv5m-Tr6s",
              "kind": "presentation",
              "title": "Introducing GPT-6.3 Astra",
              "channel": "OpenAI",
              "note": "Film de lancement publié le 11 décembre 2026 par OpenAI, qui indique que la vidéo a été fabriquée de bout en bout avec GPT-6.3 Astra : elle montre ce que l’éditeur annonce, pas un essai de notre rédaction.",
              "verified": "13.12.2026"
          }
      ],
      "credit": "Miniature et film de lancement officiels : chaîne YouTube OpenAI, « Introducing GPT-6.3 Astra », publiée le 11 décembre 2026 et vérifiée le 13. © OpenAI. Vidéo de l’éditeur, fabriquée avec le modèle selon lui, pas une capture de notre rédaction."
  },

  // ---- Édition du 10 décembre 2026 -----------------------------------------
  "professor-layton-new-world-of-steam-10-decembre": {
      "label": "PROFESSOR LAYTON · NOUVEAU MONDE À VAPEUR",
      "meta": "LEVEL-5 · SORTIE DU 10 DÉCEMBRE",
      "credit": "Miniature et bande-annonce officielles : LEVEL5ch, « 【PV】『レイトン教授と蒸気の新世界』ファイナルトレーラー » publiée le 1er décembre 2026 sur la chaîne officielle de l’éditeur. © LEVEL-5 Inc. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "wgEG0yOmbLw",
              "kind": "trailer",
              "title": "【PV】『レイトン教授と蒸気の新世界』ファイナルトレーラー",
              "channel": "LEVEL5ch【公式】",
              "note": "Bande-annonce finale publiée le 1er décembre 2026 par la chaîne officielle de Level-5 : elle présente Steam Bison, Luke et la date de sortie, sans séquence jouée par notre rédaction.",
              "verified": "10.12.2026"
          }
      ]
  },
  "stage-tour-redoctane-10-decembre": {
      "label": "STAGE TOUR · REDOCTANE",
      "meta": "REDOCTANE · LANCEMENT DU 10 DÉCEMBRE",
      "items": [],
      "credit": "Visuel officiel de Stage Tour publié par RedOctane Games. © RedOctane Games. Illustration promotionnelle, pas une capture de notre rédaction.",
      "pending": "Aucune bande-annonce de lancement n’a été vérifiée sur la chaîne officielle de RedOctane à l’heure de publication : l’éditeur a accompagné la sortie de notes écrites (mise à jour communautaire, expéditions). La vidéo de présentation de la gamescom n’est pas présentée comme celle du lancement."
  },
  "the-game-awards-2026-10-decembre": {
      "label": "THE GAME AWARDS · 10 DÉCEMBRE",
      "meta": "DIFFUSION OFFICIELLE · 16 H 30 PT",
      "credit": "Miniature et diffusion officielles : chaîne YouTube de The Game Awards, « THE GAME AWARDS 2026: Official 4K60 Livestream », vérifiée le 10 décembre 2026. © The Game Awards. Vidéo de l’organisation, pas une captation de notre rédaction.",
      "items": [
          {
              "id": "2BzzL39yxYU",
              "kind": "replay",
              "title": "THE GAME AWARDS 2026: Official 4K60 Livestream (Thursday, Dec 10 - 7:30p ET/4:30p PT/12:30a GMT)",
              "channel": "The Game Awards",
              "note": "Flux officiel de la cérémonie, publié par l’organisation : la page du lecteur porte les horaires (19 h 30 HE / 16 h 30 PT / 00 h 30 GMT). Au moment de la rédaction, la diffusion n’a pas encore commencé.",
              "verified": "10.12.2026"
          }
      ]
  },
  "cinema/murder-jonbenet-ramsey-netflix-10-decembre": {
      "label": "THE MURDER OF JONBENÉT RAMSEY",
      "meta": "NETFLIX · HUIT ÉPISODES",
      "credit": "Miniature et bande-annonce officielles : Netflix, « The Murder of JonBenét Ramsey | Official Trailer | Netflix », publiée le 24 novembre 2026 sur la chaîne officielle du diffuseur. © 2026 Netflix. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "3cSNBmJxHhg",
              "kind": "trailer",
              "title": "The Murder of JonBenét Ramsey | Official Trailer | Netflix",
              "channel": "Netflix",
              "note": "Bande-annonce officielle publiée le 24 novembre 2026 par Netflix : elle ouvre sur l’appel du 26 décembre 1996 et la lettre de rançon, sans extrait de notre rédaction.",
              "verified": "10.12.2026"
          }
      ]
  },
  "tech/gemini-agent-minis-9-decembre": {
      "label": "GEMINI · AGENT ET MINIS",
      "meta": "GOOGLE WORKSPACE · PRÉVERSION",
      "items": [],
      "credit": "Illustration éditoriale Let’s Play réalisée pour cet article, dans la charte du site. Aucun visuel fourni par Google n’est utilisé.",
      "pending": "Aucune vidéo officielle n’accompagne l’ouverture de l’agent Gemini : Google a publié deux billets datés, sans démonstration filmée. L’article est donc illustré par une carte éditoriale, pas par une capture du produit."
  },

  // ---- Édition du 9 décembre 2026 ------------------------------------------
  "riders-republic-switch-2-9-decembre": {
      "label": "RIDERS REPUBLIC · NINTENDO SWITCH 2",
      "meta": "UBISOFT · SORTIE DU 9 DÉCEMBRE",
      "credit": "Miniature et bandes-annonces officielles : Ubisoft, « Riders Republic: Nintendo Switch 2 Announcement » publiée le 20 octobre 2026 et « Riders Republic: Season 21 Launch Trailer » publiée le 8 décembre 2026 sur la chaîne officielle de l’éditeur. © Ubisoft Entertainment. Vidéos promotionnelles, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "jVJoNF8RRqE",
              "kind": "trailer",
              "title": "Riders Republic: Nintendo Switch 2 Announcement",
              "channel": "Ubisoft",
              "note": "Bande-annonce d’annonce publiée le 20 octobre 2026 par la chaîne officielle d’Ubisoft : elle donne la date du 9 décembre et présente le jeu hors ligne, sans séquence jouée par notre rédaction.",
              "verified": "09.12.2026"
          },
          {
              "id": "CnmosNYLipI",
              "kind": "trailer",
              "title": "Riders Republic: Season 21 Launch Trailer",
              "channel": "Ubisoft",
              "note": "Bande-annonce de lancement de la saison 21, « Concrete x Powder », publiée le 8 décembre 2026 par la même chaîne officielle : elle ouvre l’année 6 du jeu, la veille de la sortie Switch 2.",
              "verified": "09.12.2026"
          }
      ]
  },
  "arkheron-bonfire-fermeture-9-decembre": {
      "label": "ARKHERON · FIN DE SERVICE",
      "meta": "BONFIRE STUDIOS · 31 DÉCEMBRE",
      "items": [],
      "credit": "Visuel officiel d’Arkheron publié par Bonfire Studios. © Bonfire Studios. Illustration promotionnelle, pas une capture de notre rédaction.",
      "pending": "Aucune vidéo officielle dédiée à la fermeture n’a été vérifiée à ce jour : Bonfire Studios a publié une lettre écrite, sans trailer d’adieu. La bande-annonce de lancement du jeu n’est pas présentée comme celle de cette annonce."
  },
  "cinema/maxton-hall-saison-3-final-9-decembre": {
      "label": "MAXTON HALL · SAISON 3",
      "meta": "PRIME VIDEO · DERNIÈRE SAISON",
      "credit": "Miniature et bandes-annonces officielles : Prime Video, « Maxton Hall: Season 3 - Official Trailer | Prime Video » et « Maxton Hall Season 3 - Official Teaser | Prime Video », publiées sur la chaîne officielle du diffuseur. © 2026 Amazon Content Services LLC. Vidéos promotionnelles, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "DT_0VPfvDko",
              "kind": "trailer",
              "title": "Maxton Hall: Season 3 - Official Trailer | Prime Video",
              "channel": "Prime Video",
              "note": "Bande-annonce officielle publiée par Prime Video : elle annonce la dernière saison et sa première du 9 décembre, sans extrait de notre rédaction.",
              "verified": "09.12.2026"
          },
          {
              "id": "VoZ1bc0YUo0",
              "kind": "teaser",
              "title": "Maxton Hall Season 3 - Official Teaser | Prime Video",
              "channel": "Prime Video",
              "note": "Teaser officiel publié plus tôt par le même diffuseur : plus court, il pose le retour à Maxton Hall pour une dernière année.",
              "verified": "09.12.2026"
          }
      ]
  },
  "tech/anthropic-usage-policy-cryptanalyse-8-decembre": {
      "label": "ANTHROPIC · POLITIQUE D’USAGE",
      "meta": "CLAUDE · GARDE-FOUS CYBER",
      "items": [],
      "credit": "Illustration éditoriale Let’s Play réalisée pour cet article, dans la charte du site. Aucun visuel fourni par Anthropic n’est utilisé.",
      "pending": "Aucune vidéo officielle n’accompagne la mise à jour de la politique d’usage : Anthropic a publié un billet daté, sans trailer ni captation. L’annonce est donc illustrée par un schéma éditorial, pas par une démonstration."
  },

  "gta-6-the-album-34-titres-20-novembre": {
    "label": "GTA VI: THE ALBUM",
    "meta": "ATLANTIC RECORDS",
    "items": [{
      "id": GTA_ALBUM_PLAYLIST.videoId,
      "playlistId": GTA_ALBUM_PLAYLIST.playlistId,
      "kind": "playlist",
      "title": "Grand Theft Auto VI: The Album",
      "channel": "Atlantic Records",
      "verified": "02.12.2026"
    }],
    "credit": "Playlist officielle de Grand Theft Auto VI: The Album publiée par Atlantic Records. © Rockstar Games / Atlantic Records et ayants droit."
  },
  "cinema/on-behalf-of-my-son-netflix-20-novembre": {
    "label": "ON BEHALF OF MY SON",
    "meta": "NETFLIX TUDUM",
    "items": [],
    "credit": "Visuel officiel de On Behalf of My Son dans le calendrier Netflix Tudum du 20 novembre 2026. © Netflix / ayants droit.",
    "pending": "Aucune bande-annonce YouTube officielle n’a été vérifiée pour cet article. La fiche du film est accessible depuis le calendrier Netflix lié en source."
  },
  "tech/google-agents-controle-outils-semantic-governance": {
    "label": "SEMANTIC GOVERNANCE",
    "meta": "GOOGLE DEVELOPERS",
    "items": [],
    "credit": "Schéma officiel Google illustrant des actions d’agent autorisées ou refusées, publié le 20 novembre 2026. © Google. Exemple du fournisseur, pas un résultat de test de la rédaction.",
    "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Les schémas et explications sont consultables dans le billet Google en source."
  },
  "gta-6-the-festival-miami-21-novembre": {
    "label": "GTA VI: THE FESTIVAL",
    "meta": "ROCKSTAR GAMES",
    "items": [],
    "credit": "Affiche officielle GTA VI: The Festival publiée par Rockstar le 9 novembre 2026. © Rockstar Games / PlayStation. Programme annoncé, pas une photographie des concerts.",
    "pending": "Aucune vidéo ou captation officielle dédiée à ce festival n’a été vérifiée pour intégration. L’affiche illustre le programme ; un ancien trailer du jeu ne remplace pas une captation."
  },
  "cinema/kpop-golden-world-tour-billets-21-novembre": {
    "label": "KPOP GOLDEN WORLD TOUR",
    "meta": "NETFLIX TUDUM",
    "items": [],
    "credit": "Visuel officiel KPop Demon Hunters Golden World Tour publié par Netflix Tudum le 20 novembre 2026. © Netflix / AEG Presents. Image promotionnelle, pas une photo du spectacle terminé.",
    "pending": "Aucune vidéo officielle dédiée à la tournée n’a été vérifiée pour intégration. Le clip Golden proposé sur Tudum concerne le film et n’est pas présenté comme une bande-annonce du spectacle."
  },
  "tech/google-agent-anomaly-detection-multicloud": {
    "label": "AGENT ANOMALY DETECTION",
    "meta": "GOOGLE DEVELOPERS",
    "items": [],
    "credit": "Illustration officielle Agent Anomaly Detection publiée par Google Developers le 20 novembre 2026. © Google. Visuel explicatif du fournisseur, pas un audit de notre infrastructure.",
    "pending": "Aucune vidéo officielle dédiée à cette extension multicloud n’a été vérifiée. Les schémas et exemples sont ceux du billet Google lié en source."
  }
,

  "gta-6-19-novembre-consoles-points-verifies": {
    "label": "GTA VI",
    "meta": "ROCKSTAR GAMES",
    "credit": "Visuel officiel du billet Rockstar sur le préchargement, publié le 10 novembre 2026. © Rockstar Games. Illustration promotionnelle, pas une capture de notre équipe.",
    "items": [
      {
        "id": "rz1B4B2yBZY",
        "kind": "trailer",
        "title": "Grand Theft Auto VI Launch Trailer",
        "channel": "Rockstar Games",
        "note": "Trailer officiel Rockstar du 15 octobre 2026, utilisé comme illustration. Ce n’est pas une nouvelle vidéo publiée le 19 novembre ni un test technique de la rédaction.",
        "verified": "19.11.2026"
      }
    ]
  },
  "cinema/the-altruists-netflix-19-novembre": {
    "label": "THE ALTRUISTS",
    "meta": "NETFLIX TUDUM",
    "credit": "Visuel officiel de The Altruists publié sur Netflix Tudum. © Netflix / ayants droit. Illustration de la série, pas une photographie documentaire de FTX.",
    "items": [],
    "pending": "Trailer officiel de 2 min 03 disponible sur la page Netflix Tudum liée en source. Aucun upload YouTube officiel vérifié pour intégration ; aucune copie non officielle n’est utilisée."
  },
  "tech/figma-images-multiples-modeles-18-novembre": {
    "label": "FIGMA AI",
    "meta": "FIGMA",
    "credit": "Capture officielle de l’aide Figma montrant une image sélectionnée et la barre d’édition. © Figma. Illustration générale, pas une capture du nouveau sélecteur multi-images.",
    "items": [],
    "pending": "Aucune vidéo officielle dédiée à cette mise à jour n’a été vérifiée. La capture vient de l’aide officielle Figma ; aucune démonstration tierce n’est intégrée."
  }
,

  "gta-6-miami-heat-night-vice-city-18-novembre": {
    "label": "GTA VI",
    "meta": "MIAMI HEAT",
    "items": [],
    "credit": "Visuel officiel « A Night in Vice City » du Miami HEAT. © Miami HEAT / Rockstar Games. Illustration promotionnelle, pas une capture de gameplay.",
    "pending": "Aucune vidéo officielle propre à cette soirée n’a été vérifiée. Le visuel de l’organisateur illustre l’événement ; aucun ancien trailer GTA VI n’est présenté comme sa vidéo."
  },
  "cinema/gentle-monster-netflix-18-novembre": {
    "label": "GENTLE MONSTER",
    "meta": "NETFLIX TUDUM",
    "items": [],
    "credit": "Photographie officielle de Gentle Monster publiée par Netflix Tudum. Photographie : Frédéric Batier. © Ayants droit / Netflix.",
    "pending": "Le trailer est accessible depuis la fiche officielle Netflix Tudum. Aucun upload YouTube officiel n’a été vérifié pour intégration ; aucune copie non officielle ne le remplace."
  },
  "tech/google-home-nouveautes-novembre-2026": {
    "label": "GOOGLE HOME",
    "meta": "GOOGLE",
    "items": [],
    "credit": "Illustration officielle des nouveautés Google Home publiée le 17 novembre 2026. © Google. Visuel promotionnel, pas un test de la rédaction.",
    "pending": "Aucune vidéo officielle dédiée à ce lot de mises à jour n’a été vérifiée. Le visuel du billet Google illustre l’article, sans vidéo générique de remplacement."
  },
  "game-awards-2026-les-6-nommes-jeu-annee": {
    "label": "GAME AWARDS 2026",
    "meta": "THE GAME AWARDS",
    "items": [
      {
        "id": "_e0oJSfmIFU",
        "kind": "presentation",
        "title": "THE GAME AWARDS: 2026 Nominee Reveal! (Game of the Year)",
        "channel": "The Game Awards",
        "note": "Présentation officielle des nommés publiée le 17 novembre 2026 par The Game Awards, animée par Geoff Keighley. Elle révèle les nommés dans plus de 30 catégories, dont les six du Jeu de l’année ; durée 11 min 23.",
        "verified": "18.11.2026"
      }
    ],
    "credit": "Couverture éditoriale Let’s Play composée à partir des six affiches officielles des nommés (Rockstar Games, Capcom, S-Game, IO Interactive, Remedy / Annapurna, Nintendo). Mise en page Let’s Play, pas un visuel officiel de The Game Awards."
  }
,
"gta-6-discord-theme-vice-city": {
  "label": "GTA VI",
  "meta": "DISCORD",
  "items": [],
  "credit": "Visuel officiel Discord associant son logo aux couleurs de Vice City et celui de GTA VI, publié le 16 novembre 2026. © Discord / Rockstar Games.",
  "pending": "Aucune vidéo officielle dédiée au thème Discord n’a été vérifiée. Le visuel officiel Discord accompagne l’article ; le trailer de lancement de GTA VI n’est pas présenté comme la vidéo de cette annonce."
},
"cinema/mike-ward-modeste-netflix-17-novembre": {
  "label": "MIKE WARD : MODESTE",
  "meta": "NETFLIX TUDUM",
  "items": [],
  "credit": "Visuel officiel de Mike Ward: Modest dans le calendrier Netflix Tudum publié le 13 novembre 2026. © Netflix.",
  "pending": "Une bande-annonce officielle de 1 min 07 est proposée sur la fiche Netflix du spectacle (titre 81697863). Aucun upload YouTube officiel n’a été vérifié pour l’intégrer ici ; aucune republication non officielle n’est utilisée."
},
"tech/gemini-notebook-sites-interactifs": {
  "label": "GEMINI NOTEBOOK",
  "meta": "GOOGLE",
  "items": [],
  "credit": "Illustration officielle Google d’un tableau périodique interactif pour Gemini Notebook, publiée le 16 novembre 2026. Démonstration du fournisseur, pas un résultat produit par la rédaction.",
  "pending": "Google propose une démonstration vidéo directement dans son billet officiel. Aucun upload YouTube dédié provenant d’une chaîne officielle n’a été vérifié ; le visuel de l’annonce accompagne l’article sans vidéo générique de substitution."
},
"doom-dark-ages-revelations-slaughter-mode-16-novembre": {
  "label": "DOOM: THE DARK AGES",
  "meta": "BETHESDA · SLAYERS CLUB",
  "items": [
    {
      "id": "RwtRHiZ8zkE",
      "kind": "trailer",
      "title": "DOOM: The Dark Ages | Revelations - Slaughter Mode Official Trailer | Available November 16",
      "channel": "Bethesda Softworks",
      "note": "Trailer officiel publié le 12 novembre 2026 pour le mode annoncé le 16 novembre. Contenu violent : une connexion YouTube ou une vérification d’âge peut être nécessaire. Ce n’est pas une vidéo nouvellement publiée le 16.",
      "verified": "16.11.2026"
    }
  ],
  "credit": "Miniature du trailer officiel Slaughter Mode publié par Bethesda Softworks le 12 novembre 2026. © Bethesda Softworks / id Software."
},
"cinema/steps-netflix-sortie-20-novembre": {
  "label": "STEPS",
  "meta": "NETFLIX TUDUM",
  "items": [
    {
      "id": "tNV4i3BqUGY",
      "kind": "trailer",
      "title": "STEPS | Official Trailer | Netflix",
      "channel": "Netflix",
      "note": "Bande-annonce officielle publiée le 15 octobre 2026. Illustration de notre sélection du 16 novembre avant la sortie annoncée le 20 ; ce n’est pas un nouveau trailer du jour. Contient des péripéties du film.",
      "verified": "16.11.2026"
    }
  ],
  "credit": "Miniature et trailer officiels Netflix publiés le 15 octobre 2026. Visuel d’illustration pour la sortie de Steps annoncée le 20 novembre, pas une nouvelle image du 16 novembre."
},
"tech/app-store-connect-descripteurs-age-16-novembre": {
  "label": "APP STORE CONNECT",
  "meta": "APPLE DEVELOPER",
  "items": [],
  "credit": "Illustration officielle de présentation d’App Store Connect sur Apple Developer. Visuel général du service, pas une capture des nouveaux champs de classification. © Apple.",
  "pending": "Aucune vidéo officielle dédiée à cette évolution n’a été vérifiée. L’illustration générale officielle d’App Store Connect ne représente pas les nouveaux champs du questionnaire ; aucune vidéo générique n’est substituée."
},
"fable-deepwood-gameplay-podcast-xbox": {
  "label": "FABLE",
  "meta": "XBOX WIRE",
  "items": [
    {
      "id": "RoIL8hDHF9A",
      "kind": "presentation",
      "title": "Fable: Deep Dive Into New Gameplay With Playground Games | Official XBOX Podcast",
      "channel": "XBOX",
      "note": "Podcast officiel publié le 13 novembre 2026, avec les images de gameplay dévoilées le 12 novembre. Contient des éléments de quête. Une connexion YouTube ou une vérification d’âge peut être requise.",
      "verified": "13.11.2026"
    }
  ],
  "credit": "Visuel officiel du podcast Xbox consacré à Fable, publié le 13 novembre 2026. © Xbox / Playground Games."
},
"cinema/dhindora-saison-2-trailer-netflix-20-novembre": {
  "label": "DHINDORA 2",
  "meta": "NETFLIX",
  "items": [
    {
      "id": "AjGW8oxTars",
      "kind": "trailer",
      "title": "Dhindora 2 | Official Trailer | Bhuvan Bam | Netflix India",
      "channel": "Netflix India",
      "note": "Bande-annonce officielle publiée le 13 novembre 2026 par Netflix India avec BB Ki Vines. La saison est annoncée pour le 20 novembre ; la vidéo contient des situations de l’intrigue.",
      "verified": "13.11.2026"
    }
  ],
  "credit": "Miniature du trailer officiel Dhindora 2, Netflix India et BB Ki Vines, publié le 13 novembre 2026."
},
"tech/antigravity-teamwork-recherche-google": {
  "label": "ANTIGRAVITY",
  "meta": "GOOGLE RESEARCH",
  "items": [],
  "credit": "Illustration officielle Google Research pour sa publication sur Antigravity /teamwork du 13 novembre 2026.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le visuel officiel accompagne l’article ; aucune vidéo générique ou republication non officielle n’est substituée."
},
"xbox-25-classiques-pc-retrocompatibilite": {
  "label": "XBOX SUR PC",
  "meta": "XBOX WIRE",
  "items": [],
  "credit": "Visuel officiel Xbox Backward Compatibility sur PC, publié par Xbox Wire le 12 novembre 2026.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le visuel officiel accompagne l’article ; aucune vidéo générique ou republication non officielle n’est substituée."
},
"cinema/heartland-netflix-jessica-chastain-sortie": {
  "label": "HEARTLAND",
  "meta": "NETFLIX TUDUM",
  "items": [
    {
      "id": "ziIz59enN1c",
      "kind": "trailer",
      "title": "Heartland | Official Trailer | Netflix",
      "channel": "Netflix",
      "note": "Trailer officiel publié le 6 octobre 2026, utilisé pour accompagner la sortie du film annoncée le 13 novembre. Ce n’est pas une nouvelle vidéo du 14 novembre ; contient des éléments de l’enquête.",
      "verified": "14.11.2026"
    }
  ],
  "credit": "Miniature de la bande-annonce officielle Netflix de Heartland, publiée le 6 octobre 2026 ; film annoncé disponible le 13 novembre."
},
"tech/xbox-insiders-guide-droite-fonds-aleatoires": {
  "label": "XBOX INSIDERS",
  "meta": "XBOX WIRE",
  "items": [],
  "credit": "Capture officielle de l’interface Xbox publiée le 12 novembre 2026 pour la présentation des fonctions Insider. © Microsoft.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le visuel officiel accompagne l’article ; aucune vidéo générique ou republication non officielle n’est substituée."
},
"gta-6-calendrier-xbox-semaine-16-20-novembre": {
  "label": "GTA VI",
  "meta": "XBOX WIRE",
  "items": [],
  "credit": "Illustration officielle GTA VI reprise par Xbox Wire pour son calendrier du 13 novembre. © Rockstar Games.",
  "pending": "Aucune vidéo officielle dédiée à cette édition du calendrier Xbox n’a été vérifiée. L’illustration officielle GTA VI accompagne l’article ; aucun trailer générique n’est substitué."
},
"cinema/kpop-demon-hunters-golden-world-tour-2027": {
  "label": "KPOP DEMON HUNTERS",
  "meta": "NETFLIX",
  "items": [],
  "credit": "Affiche officielle KPop Demon Hunters Golden World Tour, publiée par Netflix le 13 novembre 2026. © Netflix / AEG Presents.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le visuel officiel accompagne l’article ; aucune vidéo générique ou republication non officielle n’est substituée."
},
"tech/xbox-playback-historique-compte-pays": {
  "label": "XBOX PLAYBACK",
  "meta": "XBOX WIRE",
  "items": [],
  "credit": "Visuel officiel Xbox Playback publié le 12 novembre 2026. Il ne représente pas les statistiques personnelles de la rédaction.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le visuel officiel accompagne l’article ; aucune vidéo générique ou republication non officielle n’est substituée."
},
"gta-6-prechargement-codes-boite-12-novembre": {
  "label": "GTA VI",
  "meta": "ROCKSTAR GAMES",
  "items": [
    {
      "id": "rz1B4B2yBZY",
      "kind": "trailer",
      "title": "Grand Theft Auto VI Launch Trailer",
      "channel": "Rockstar Games",
      "verified": "12.11.2026",
      "note": "Trailer officiel publié le 15 octobre 2026, utilisé pour illustrer le jeu. Ce n’est ni la vidéo Pre-Load Now du 10 novembre ni une démonstration du téléchargement ou un test des performances finales."
    }
  ],
  "credit": "Capture officielle Rockstar Newswire : panorama de Vice City publié avec l’annonce du préchargement du 3 novembre. Vidéo d’illustration : trailer du 15 octobre, distinct de la vidéo Pre-Load Now du 10 novembre."
},
"cinema/ray-gunn-netflix-deuxieme-trailer": {
  "label": "RAY GUNN",
  "meta": "NETFLIX",
  "items": [
    {
      "id": "oAmCTknTA6I",
      "kind": "trailer",
      "title": "Ray Gunn | Official Trailer #2 | Netflix",
      "channel": "Netflix",
      "verified": "12.11.2026",
      "note": "Deuxième bande-annonce officielle publiée le 12 novembre 2026. Elle contient des scènes du film. La vidéo annonce une sélection de salles le 4 décembre puis Netflix le 18 décembre, sans garantir de séances dans chaque territoire."
    }
  ],
  "credit": "Miniature et deuxième bande-annonce officielles Netflix, publiées le 12 novembre 2026."
},
"tech/gemini-data-cloud-connecteurs-preview": {
  "label": "GEMINI",
  "meta": "GOOGLE CLOUD",
  "items": [],
  "credit": "Schéma officiel Google Cloud : interprétation d’une requête avec Knowledge Catalog. Il s’agit d’un visuel de documentation, pas d’un test de la rédaction.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le schéma officiel Google Cloud illustre le fonctionnement documenté ; aucun trailer générique n’est ajouté."
},
"xbox-sorties-semaine-9-13-novembre-2026": {
  "label": "CETTE SEMAINE SUR XBOX",
  "meta": "XBOX WIRE",
  "items": [],
  "credit": "Visuel officiel Xbox Wire : TANUKI: Pon’s Summer, en illustration du calendrier de la semaine.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le visuel officiel accompagne l’article ; aucun trailer d’une autre saison ou démonstration inventée n’est ajouté."
},
"cinema/nobody-wants-this-saison-4-renouvellement": {
  "label": "NOBODY WANTS THIS",
  "meta": "NETFLIX",
  "items": [],
  "credit": "Image officielle de la série publiée par Netflix Tudum pour l’annonce du renouvellement ; ce n’est pas une photo de tournage de la saison 4.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le visuel officiel accompagne l’article ; aucun trailer d’une autre saison ou démonstration inventée n’est ajouté."
},
"tech/google-language-explorer-diversite-linguistique": {
  "label": "LANGUAGE EXPLORER",
  "meta": "GOOGLE RESEARCH",
  "items": [],
  "credit": "Illustration officielle Language Explorer publiée par Google Research.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le visuel officiel accompagne l’article ; aucun trailer d’une autre saison ou démonstration inventée n’est ajouté."
},
"gta-6-xbox-one-cloud-gaming-19-novembre": {
  "label": "GTA VI",
  "meta": "XBOX WIRE",
  "items": [],
  "credit": "Artwork officiel GTA VI publié sur Xbox Wire. © Rockstar Games.",
  "pending": "Aucune vidéo officielle dédiée au cloud gaming Xbox n’a été vérifiée. L’artwork officiel GTA VI accompagne l’article ; le trailer de lancement n’est pas présenté comme une démonstration du service."
},
"cinema/the-debut-a24-deuxieme-bande-annonce": {
  "label": "THE DEBUT",
  "meta": "A24",
  "items": [
    {
      "id": "lF9n06SMDPU",
      "kind": "trailer",
      "title": "The Debut | Official Trailer 2 HD | A24",
      "channel": "A24",
      "verified": "10.11.2026",
      "note": "Vidéo officielle publiée le 10 novembre 2026. Utilisée en illustration de cette édition du 10.11.2026 ; pas une démonstration technique du service ni un test de la rédaction."
    }
  ],
  "credit": "Miniature et deuxième bande-annonce officielles : A24, 10 novembre 2026."
},
"tech/windows-11-kb5132061-securite-audio-usb": {
  "label": "WINDOWS 11",
  "meta": "MICROSOFT SUPPORT",
  "items": [],
  "credit": "Logo officiel Microsoft, visuel de marque uniquement : ce n’est pas une capture de la mise à jour Windows.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le visuel officiel accompagne l’article ; aucun trailer d’une autre saison ou démonstration inventée n’est ajouté."
},
"playstation-plus-novembre-2026-catalogue-extra-premium": {
  "label": "PLAYSTATION PLUS",
  "meta": "PLAYSTATION BLOG",
  "items": [],
  "credit": "Visuel officiel de la sélection PlayStation Plus de novembre, Sony Interactive Entertainment.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le visuel officiel accompagne l’article ; aucun trailer d’une autre saison ou démonstration inventée n’est ajouté."
},
"cinema/the-body-netflix-sortie-11-novembre": {
  "label": "THE BODY",
  "meta": "NETFLIX",
  "items": [
    {
      "id": "wl7uj7n7DoY",
      "kind": "trailer",
      "title": "The Body | Official Trailer | Netflix",
      "channel": "Netflix",
      "verified": "11.11.2026",
      "note": "Vidéo officielle publiée le 12 octobre 2026. Utilisée en illustration de cette édition du 11.11.2026 ; pas une démonstration technique du service ni un test de la rédaction."
    }
  ],
  "credit": "Miniature et trailer officiels Netflix, vidéo publiée le 12 octobre 2026 pour la sortie annoncée le 11 novembre."
},
"tech/google-sensorwm-sante-montres-recherche": {
  "label": "SENSORWM",
  "meta": "GOOGLE RESEARCH",
  "items": [],
  "credit": "Schéma de recherche officiel Google Research : cadre expérimental d’âge de santé et de simulations SensorWM.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le visuel officiel accompagne l’article ; aucun trailer d’une autre saison ou démonstration inventée n’est ajouté."
},
"gta-6-nouvelles-images-voitures-galerie-lancement": {
  "label": "GRAND THEFT AUTO VI",
  "meta": "ROCKSTAR GAMES · TRAILER D’ARCHIVE",
  "items": [
    {
      "id": "VQRLujxTm3c",
      "kind": "trailer",
      "title": "Grand Theft Auto VI Trailer 2",
      "channel": "Rockstar Games",
      "verified": "02.12.2026",
      "note": "Deuxième trailer officiel (06.05.2025), riche en captures de gameplay et de véhicules dans Leonida, utilisé en contexte de la nouvelle galerie d’images du 5 novembre. Ce n’est pas une nouvelle vidéo du 8 novembre ni une vidéo des répliques réelles."
    }
  ],
  "credit": "Vidéo officielle : Rockstar Games, 6 mai 2025."
},
"xbox-cloud-gaming-telephone-manette-preview": {
  "label": "XBOX CLOUD GAMING",
  "meta": "XBOX WIRE",
  "items": [],
  "credit": "Visuel officiel Xbox Wire : aperçu des commandes sur téléphone pour Xbox Cloud Gaming.",
  "pending": "Aucune vidéo officielle dédiée à ces deux previews n’a été vérifiée. Le visuel officiel Xbox Wire illustre le fonctionnement annoncé."
},
"cinema/journal-degonfle-christmas-getaway-disney-trailer": {
  "label": "GREG HEFFLEY",
  "meta": "DISNEY",
  "items": [
    {
      "id": "O8JuMijNEAU",
      "kind": "trailer",
      "title": "Diary of a Wimpy Kid Christmas: The Getaway | Streaming December 4 on Disney+",
      "channel": "Disney",
      "verified": "08.11.2026",
      "note": "Bande-annonce officielle publiée le 4 novembre 2026. Diffusion annoncée le 4 décembre ; contient des éléments du film. Ce n’est pas une vidéo nouvellement publiée le 8 novembre."
    }
  ],
  "credit": "Miniature et bande-annonce officielles : Disney, vidéo publiée le 4 novembre 2026."
},
"tech/dropbox-tigris-dbx-agent-cloud-acquisition": {
  "label": "DROPBOX",
  "meta": "DROPBOX",
  "items": [],
  "credit": "Logo officiel Dropbox, repris du blog de l’entreprise. Visuel de marque, pas une image de Tigris ni une capture de DBX Agent Cloud.",
  "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée. Le logo officiel Dropbox est utilisé comme visuel de marque, pas comme démonstration du produit."
},
"algeria-game-awards-2027-lets-play-sponsor-platinum": {
  "label": "ALGERIA GAME AWARDS",
  "meta": "JUST PLAY IT · PARTENARIAT LET’S PLAY",
  "items": [],
  "pending": "La publication fournie contient une affiche et un texte, pas de vidéo. Aucun lecteur n’est ajouté à cette annonce."
},
"god-of-war-laufey-report-20-mai-2027": {
  "label": "GOD OF WAR LAUFEY",
  "meta": "PlayStation",
  "items": [
    {
      "id": "CQve7-PraCM",
      "kind": "trailer",
      "title": "God of War Laufey - Pre-Orders Open Now | PS5 Games",
      "channel": "PlayStation",
      "verified": "05.11.2026",
      "note": "Vidéo officielle de précommande publiée le 29 septembre 2026, utilisée en illustration. Ce n’est pas une vidéo du report ; les dates dans les images peuvent être anciennes. La description consultée indique désormais le 20 mai 2027."
    }
  ],
  "credit": "Miniature et vidéo officielles : PlayStation. Vidéo d’archive utilisée en illustration, pas une nouvelle annonce."
},
"gta-6-precommandes-estimations-sensor-tower-novembre": {
  "label": "GTA VI",
  "meta": "Rockstar Games",
  "items": [
    {
      "id": "QdBZY2fkU-0",
      "kind": "trailer",
      "title": "Grand Theft Auto VI Trailer 1",
      "channel": "Rockstar Games",
      "verified": "05.11.2026",
      "note": "Premier trailer officiel, publié le 4 décembre 2023, utilisé uniquement pour illustrer le jeu. Ce n’est pas une nouvelle vidéo et il ne confirme aucun chiffre de précommandes. Sa fenêtre de sortie initiale est obsolète."
    }
  ],
  "credit": "Miniature et vidéo officielles : Rockstar Games. Vidéo d’archive utilisée en illustration, pas une nouvelle annonce."
},
  // Édition du 05.11.2026 : médias vérifiés et contexte de publication explicite.
  "zelda-ocarina-of-time-sortie-switch-2-5-novembre": {
  "label": "OCARINA OF TIME",
  "meta": "Nintendo of America",
  "items": [
    {
      "id": "8v8eDMh1o3g",
      "kind": "trailer",
      "title": "The Legend of Zelda: Ocarina of Time – Overview Trailer – Nintendo Switch 2",
      "channel": "Nintendo of America",
      "verified": "05.11.2026",
      "note": "Présentation officielle publiée le 14 octobre 2026, utilisée pour illustrer la sortie annoncée le 5 novembre. Ce n’est pas une nouvelle vidéo publiée aujourd’hui."
    }
  ],
  "credit": "Miniature et vidéo officielles : Nintendo of America, présentation du 14 octobre 2026. Carte Let’s Play de repli uniquement."
},
  "cinema/black-doves-saison-2-netflix-5-novembre": {
  "label": "BLACK DOVES",
  "meta": "Netflix",
  "items": [
    {
      "id": "MOU2thjq6Z0",
      "kind": "trailer",
      "title": "Black Doves: Season 2 | Official Trailer | Netflix",
      "channel": "Netflix",
      "verified": "05.11.2026",
      "note": "Bande-annonce officielle du 24 septembre 2026 annonçant le retour le 5 novembre. Elle contient des éléments d’intrigue et n’est pas une nouvelle vidéo du jour."
    }
  ],
  "credit": "Miniature et bande-annonce officielles : Netflix, vidéo publiée le 24 septembre 2026. Carte éditoriale en repli uniquement."
},
  "tech/openai-pierre-acquisition-codex-5-novembre": {
  "label": "CODEX",
  "meta": "OPENAI · PIERRE",
  "items": [],
  "pending": "Aucune vidéo officielle spécifique à cette acquisition n’a été identifiée dans le communiqué consulté le 5 novembre. Le visuel illustre les travaux Git d’OpenAI ; ce n’est ni une vidéo ni une image de l’équipe de Pierre."
},

  // Édition du 04.11.2026 : médias officiels et absence explicite de vidéo pour les Labs Apple.
  "lightyear-frontier-1-0-4-novembre-2026": {
  "label": "LIGHTYEAR FRONTIER",
  "meta": "Lightyear Frontier",
  "items": [
    {
      "id": "YlFr76IUmrk",
      "kind": "trailer",
      "title": "Lightyear Frontier: 1.0 Release Date Reveal Trailer",
      "channel": "Lightyear Frontier",
      "verified": "04.11.2026",
      "note": "Bande-annonce de la chaîne officielle du jeu, publiée le 30 septembre 2026. Elle annonce la version 1.0 pour le 4 novembre, et n’est pas une nouvelle vidéo mise en ligne aujourd’hui."
    }
  ],
  "credit": "Vidéo officielle : Lightyear Frontier, YouTube."
},
  "cinema/godzilla-minus-zero-sortie-france-4-novembre-2026": {
  "label": "GODZILLA MINUS ZERO",
  "meta": "All The Anime, France",
  "items": [
    {
      "id": "t3ou5N7e9M0",
      "kind": "trailer",
      "title": "Trailer Officiel #2 - GODZILLA MINUS ZERO",
      "channel": "All The Anime, France",
      "verified": "04.11.2026",
      "note": "Bande-annonce officielle publiée le 11 octobre 2026. Sa description annonce une sortie française le 4 novembre : les dates et disponibilités restent propres à chaque territoire."
    }
  ],
  "credit": "Vidéo officielle : All The Anime, France, YouTube."
},
  "tech/siri-ai-developer-preview-labs-4-novembre-2026": {
  "label": "SIRI AI",
  "meta": "APPLE DEVELOPER",
  "items": [],
  "pending": "Aucune vidéo officielle spécifique aux Group Labs des 4 et 5 novembre n’a été identifiée dans l’annonce Apple consultée. Le visuel est l’illustration officielle Siri AI ; les inscriptions et la documentation sont accessibles depuis la source, sans lecteur vidéo présenté comme une retransmission."
},

  // Édition du 03.11.2026 : dates originales et statut de diffusion précisés dans les notes.
  "ps-plus-novembre-2026-disponibilite-3-novembre": {
  "label": "PS PLUS",
  "meta": "PlayStation Access",
  "items": [
    {
      "id": "CtcxPqTAftE",
      "kind": "presentation",
      "title": "PlayStation Plus Monthly Games - November 2026",
      "channel": "PlayStation Access",
      "verified": "03.11.2026",
      "note": "Présentation officielle publiée le 28 octobre par PlayStation UK. Elle accompagne l’ouverture de la période d’ajout du 3 novembre, et non une nouvelle annonce de jeux."
    }
  ],
  "credit": "Vidéo officielle : PlayStation Access, YouTube. Vérifiée sur la page publique le 03.11.2026."
},
  "cinema/bass-x-machina-netflix-3-novembre-2026": {
  "label": "BASS X MACHINA",
  "meta": "Netflix",
  "items": [
    {
      "id": "jjr5mf9i42Q",
      "kind": "trailer",
      "title": "Bass X Machina | Official Trailer | Netflix",
      "channel": "Netflix",
      "verified": "03.11.2026",
      "note": "Bande-annonce officielle publiée le 14 octobre 2026, annonçant une première le 3 novembre. Elle illustre la série et n’est pas une nouvelle vidéo publiée aujourd’hui."
    }
  ],
  "credit": "Vidéo officielle : Netflix, YouTube. Vérifiée sur la page publique le 03.11.2026."
},
  "tech/stm32-summit-3-novembre-2026": {
  "label": "STM32 SUMMIT",
  "meta": "STMicroelectronics",
  "items": [
    {
      "id": "JJfcEa_THZ8",
      "kind": "presentation",
      "title": "STM32 Summit 2026",
      "channel": "STMicroelectronics",
      "verified": "03.11.2026",
      "note": "Diffusion officielle programmée le 3 novembre 2026 à 17 h CET. Lors de la vérification, la page affichait une première à venir : il ne s’agit pas encore d’un compte rendu ni d’un replay garanti."
    }
  ],
  "credit": "Vidéo officielle : STMicroelectronics, YouTube. Vérifiée sur la page publique le 03.11.2026."
},

  // Médias des éditions des 1er et 2 novembre : pages officielles vérifiées le 02.11.2026.
  "game-pass-novembre-2026-gravhounds": {
  "label": "GRAVHOUNDS | Official Reveal Trailer",
  "meta": "Octopus Panic",
  "items": [
    {
      "id": "h7K6kahO2Ak",
      "kind": "trailer",
      "title": "GRAVHOUNDS | Official Reveal Trailer",
      "channel": "Octopus Panic",
      "verified": "02.11.2026",
      "note": "Bande-annonce du 25 août 2026 illustrant Gravhounds, et non une vidéo de l’ensemble du programme Game Pass de novembre."
    }
  ],
  "credit": "Vidéo et miniature officielles : Octopus Panic, YouTube."
},
  "cinema/hit-man-w9-2-novembre-2026": {
  "label": "HIT MAN - Bande-annonce vostfr",
  "meta": "DCM - Romandie",
  "items": [
    {
      "id": "LAgFYCV7D0w",
      "kind": "trailer",
      "title": "HIT MAN - Bande-annonce vostfr",
      "channel": "DCM - Romandie",
      "verified": "02.11.2026",
      "note": "Bande-annonce du distributeur suisse publiée le 19 avril 2024. Elle illustre le film ; sa date de sortie suisse ne concerne pas la diffusion W9 du 2 novembre 2026."
    }
  ],
  "credit": "Vidéo et miniature officielles : DCM - Romandie, YouTube."
},
  "tech/jecheon-assistant-ia-generative": {
  "label": "JEOCHEON · IA",
  "items": [],
  "pending": "Aucune vidéo officielle consacrée à cet assistant n’a été identifiée dans les sources consultées le 2 novembre 2026 (ActuIA et site de la ville de Jecheon). La miniature reste une carte éditoriale Let’s Play, et non une image officielle du service."
},
  "fortnite-treasure-hunters-1-novembre-2026": {
  "label": "Fortnite – Treasure Hunters Trailer – Nintendo Switch 2",
  "meta": "Nintendo of America",
  "items": [
    {
      "id": "adm8SP0joNk",
      "kind": "trailer",
      "title": "Fortnite – Treasure Hunters Trailer – Nintendo Switch 2",
      "channel": "Nintendo of America",
      "verified": "02.11.2026",
      "note": "Trailer officiel publié le 30 octobre 2026, annonçant la saison pour le 1er novembre. Ce n’est pas une nouvelle vidéo publiée le 1er novembre."
    }
  ],
  "credit": "Vidéo et miniature officielles : Nintendo of America, YouTube."
},
  "cinema/ligne-verte-television-1-novembre-2026": {
  "label": "La Ligne Verte - Bande Annonce Officielle (VF) - Tom Hanks / Michael Clarke Duncan",
  "meta": "Warner Bros. France",
  "items": [
    {
      "id": "mccs8Ql8m8o",
      "kind": "trailer",
      "title": "La Ligne Verte - Bande Annonce Officielle (VF) - Tom Hanks / Michael Clarke Duncan",
      "channel": "Warner Bros. France",
      "verified": "02.11.2026",
      "note": "Bande-annonce d’archive publiée le 30 mars 2015 pour le film de 1999. Elle illustre la programmation du 1er novembre 2026, sans annoncer de nouvelle sortie."
    }
  ],
  "credit": "Vidéo et miniature officielles : Warner Bros. France, YouTube."
},
  "tech/longcat-2-5-annonce-1-novembre-2026": {
  "label": "LONGCAT-2.5",
  "items": [],
  "pending": "Aucune vidéo officielle exploitable n’a été identifiée dans le billet LongCat du 1er novembre, consulté le 2 novembre 2026. La section de démonstration affiche « Demo footage coming soon » ; le visuel est le tableau officiel de Meituan, pas une miniature vidéo."
},

  // Cinéma et tech du 29.10.2026 : vidéos publiées par les sociétés concernées.
  'cinema/jumanji-open-world-nouvelle-bande-annonce': {
    label: 'JUMANJI: OPEN WORLD', meta: 'SONY PICTURES · JAKE KASDAN',
    items: [{ id: 'nIw1O3zvOfE', kind: 'trailer', title: 'JUMANJI: OPEN WORLD - New Trailer (4K)', channel: 'Sony Pictures Entertainment', verified: '29.10.2026', note: 'Nouvelle bande-annonce officielle publiée le 28 octobre 2026 par le distributeur Sony Pictures.' }],
    credit: 'Vidéo officielle : Sony Pictures Entertainment, sur YouTube.',
  },
  'cinema/dune-part-three-bande-annonce-finale': {
    label: 'DUNE: PART THREE', meta: 'WARNER BROS. · DENIS VILLENEUVE',
    items: [{ id: 'Ycfws22aNhA', kind: 'trailer', title: 'Dune: Part Three | Final Trailer', channel: 'Warner Bros. Pictures International', verified: '29.10.2026', note: 'Bande-annonce finale officielle publiée le 27 octobre 2026 par la chaîne internationale du distributeur.' }],
    credit: 'Vidéo officielle : Warner Bros. Pictures International, sur YouTube.',
  },
  'tech/genie-4-mondes-interactifs-audio': {
    label: 'GENIE 4', meta: 'GOOGLE DEEPMIND · RECHERCHE',
    items: [{ id: 'sFfPkUJd_Jk', kind: 'presentation', title: 'Genie 4: A new generation of world simulation', channel: 'Google DeepMind', verified: '29.10.2026', note: 'Présentation officielle publiée le 27 octobre 2026 : les séquences montrent des interactions enregistrées par Google DeepMind.' }],
    credit: 'Vidéo officielle : Google DeepMind, sur YouTube.',
  },
  'tech/apple-macbook-pro-14-m6': {
    label: 'MACBOOK PRO · M6', meta: 'APPLE · 14 POUCES',
    items: [{ id: 'vT-o5hh1cVc', kind: 'presentation', title: 'The new MacBook Pro with M6 delivers blazing-fast performance and up to 24 hours of battery life.', channel: 'Apple', verified: '29.10.2026', note: 'Présentation promotionnelle publiée par Apple le 27 octobre 2026. Les performances et l’autonomie sont des chiffres du fabricant.' }],
    credit: 'Vidéo officielle : Apple, sur YouTube.',
  },

  // Édition gaming du 29.10.2026 : chaînes officielles vérifiées sur leurs pages YouTube.
  'phantom-blade-zero-sortie-ps5-pc': {
    label: 'PHANTOM BLADE ZERO', meta: 'S-GAME · PLAYSTATION',
    items: [
      { id: 'ZX8mHo0aSbc', kind: 'teaser', title: 'Phantom Blade Zero - Special Teaser | PS5 Games', channel: 'PlayStation', verified: '29.10.2026', note: 'Teaser officiel publié le 2 juin 2026, avant la sortie du jeu : il présente Phantom Blade Zero et annonce sa date de lancement.' },
      { id: 'cr5y9l0Wje8', kind: 'trailer', title: 'Phantom Blade Zero - Launch Trailer | PS5 Games', channel: 'PlayStation', verified: '29.10.2026', note: 'Bande-annonce officielle de lancement publiée le 23 octobre 2026. YouTube la soumet à une vérification d’âge, qui peut empêcher sa lecture intégrée ; le lien permet de l’ouvrir sur YouTube.' },
    ],
    credit: 'Vidéos officielles : PlayStation, sur YouTube. Phantom Blade Zero est développé par S-GAME.',
  },
  'no-mans-sky-forsaken-mise-a-jour': {
    label: 'NO MAN’S SKY: FORSAKEN', meta: 'HELLO GAMES · PLAYSTATION',
    items: [
      { id: 'CRxQ9HK6H1o', kind: 'trailer', title: "No Man's Sky: Forsaken Trailer | PS5 & PS4 Games", channel: 'PlayStation', verified: '29.10.2026', note: 'Bande-annonce officielle de la mise à jour Forsaken publiée par PlayStation le 28 octobre 2026.' },
    ],
    credit: 'Vidéo officielle : PlayStation, sur YouTube. No Man’s Sky est développé par Hello Games.',
  },
  'playstation-plus-jeux-novembre-2026': {
    label: 'PLAYSTATION PLUS · NOVEMBRE 2026', meta: 'PLAYSTATION ACCESS',
    items: [
      { id: 'CtcxPqTAftE', kind: 'presentation', title: 'PlayStation Plus Monthly Games - November 2026', channel: 'PlayStation Access', verified: '29.10.2026', note: 'Présentation en anglais des trois jeux mensuels de novembre, publiée le 28 octobre 2026 par la chaîne officielle PlayStation UK.' },
    ],
    credit: 'Vidéo officielle : PlayStation Access, chaîne YouTube de PlayStation UK.',
  },
  'pokemon-unite-fermeture-mars-2027': {
    label: 'POKÉMON UNITE', meta: 'THE POKÉMON COMPANY',
    items: [
      { id: 'j86TTIMWBYY', kind: 'trailer', title: 'Pokémon UNITE Now Available on Nintendo Switch!', channel: 'Pokémon UNITE', verified: '29.10.2026', note: 'Bande-annonce officielle de lancement sur Nintendo Switch publiée le 21 juillet 2021. Elle illustre le jeu et ne constitue pas une annonce de sa fermeture.' },
    ],
    credit: 'Vidéo officielle : chaîne Pokémon UNITE, sur YouTube.',
  },

  // ---- Édition du dimanche 18.10.2026 --------------------------------------
  // Titres et chaînes contrôlés sur les pages YouTube publiques le 18.10.2026.
  // Gaming : la présentation officielle d'Ocarina of Time sur Switch 2 est la
  // seule vidéo publiée par Nintendo sur le remake — aucune vidéo spécifique
  // aux options d'affichage n'existe à cette date, et la note le dit.
  // Cinéma : la nouvelle bande-annonce de Ramayana est celle du distributeur
  // mondial, Sony Pictures Entertainment ; la première bande-annonce sert de
  // contexte dans le sélecteur.
  // Tech : aucune vidéo officielle (ANSSI, Cnaf ou organisations visées) ne
  // documente la vague d'incidents du 17 octobre ; l'absence est explicitée.
  'zelda-ocarina-of-time-switch-2-affichages-hud': {
    label: 'ZELDA OCARINA OF TIME', meta: 'NINTENDO · SWITCH 2 · 5 NOVEMBRE 2026',
    items: [
      { id: '8v8eDMh1o3g', kind: 'trailer', title: 'The Legend of Zelda: Ocarina of Time – Overview Trailer – Nintendo Switch 2', channel: 'Nintendo of America', verified: '18.10.2026', note: 'Présentation officielle du remake publiée le 14 octobre 2026 : c’est la seule vidéo diffusée par Nintendo sur le jeu à la date du 18 octobre, aucune vidéo dédiée aux modes d’affichage Standard, Pro et Master n’ayant été publiée. Elle sert d’illustration à cet article.' },
    ],
    credit: 'Vidéo officielle : chaîne principale Nintendo of America, sur YouTube. The Legend of Zelda: Ocarina of Time sort le 5 novembre 2026, exclusivement sur Nintendo Switch 2.',
  },
  'peak-console-edition-crossplay-22-octobre': {
    label: 'PEAK: CONSOLE EDITION', meta: 'AGGRO CRAB · LANDFALL · 22 OCTOBRE 2026',
    items: [
      { id: 'OsO0Dpt9OPs', kind: 'trailer', title: 'PEAK: Console Edition | Coming October 22nd', channel: 'Aggro Crab', verified: '18.10.2026', note: 'Annonce officielle publiée le 15 octobre 2026 : sortie le 22 octobre sur PlayStation 5, Xbox Series X|S et Nintendo Switch 2, avec crossplay, toutes les mises à jour de contenu et une édition physique en précommande.' },
    ],
    credit: 'Vidéo officielle : chaîne Aggro Crab (co-développeur de PEAK avec Landfall), sur YouTube.',
  },
  'cinema/ramayana-rise-of-a-legend-nouvelle-bande-annonce': {
    label: 'RAMAYANA: RISE OF A LEGEND', meta: 'SONY PICTURES · 5 NOVEMBRE 2026',
    items: [
      { id: 'AYkPRN874m8', kind: 'trailer', title: 'RAMAYANA: RISE OF A LEGEND - NEW TRAILER', channel: 'Sony Pictures Entertainment', verified: '18.10.2026', note: 'Nouvelle bande-annonce publiée le 15 octobre 2026 : sortie mondiale le 5 novembre en salles, IMAX et formats premium, avec Ranbir Kapoor, Yash et Sai Pallavi.' },
      { id: '1zip1rNaNYs', kind: 'trailer', title: 'RAMAYANA: RISE OF A LEGEND - Official Trailer', channel: 'Sony Pictures Entertainment', verified: '18.10.2026', note: 'Première bande-annonce officielle du film, publiée deux mois plus tôt par le même distributeur.' },
      { id: 'djmh9ca-Ibg', kind: 'trailer', title: 'RAMAYANA: RISE OF A LEGEND - Offizieller Trailer (Deutsch)', channel: 'Sony Pictures Germany', verified: '18.10.2026', note: 'Version allemande de la bande-annonce, en anglais, publiée par Sony Pictures Germany.' },
    ],
    credit: 'Bandes-annonces officielles : chaînes Sony Pictures Entertainment et Sony Pictures Germany, sur YouTube. Film réalisé par Nitesh Tiwari, produit par Namit Malhotra (DNEG), musique de Hans Zimmer et A.R. Rahman.',
  },

  // ---- Édition du samedi 17.10.2026 ----------------------------------------
  // Gaming : les deux vidéos de Total War: SHOGUN 2 - Complete Edition sont
  // celles de la chaîne officielle Total War ; elles documentent ce que le
  // studio présentait avant le retrait de la vente. Les « ensembles de succès »
  // de Steam n'ont fait l'objet d'aucune vidéo officielle de Valve.
  // Cinéma : la bande-annonce de la saison 2 de Daredevil: Born Again, publiée
  // par Marvel Entertainment, illustre un article portant sur la saison 3 — la
  // note le dit, aucune vidéo de la saison 3 n'existant à cette date.
  'steam-ensembles-de-succes-beta': {
    label: 'STEAM ACHIEVEMENT SETS', items: [],
    pending: 'Aucune vidéo officielle consacrée aux ensembles de succès n’a été publiée par Valve dans les sources consultées (annonce officielle « Steam Achievement Sets Now in Beta » du 15 octobre 2026, notes de version du client Steam, documentation Steamworks, Engadget, The Verge et gaming.net). Les vidéos de youtubeurs qui présentent la bêta ne sont pas officielles : le lecteur reste vide et l’absence est dite.',
  },
  'total-war-shogun-2-complete-edition-retiree': {
    label: 'TOTAL WAR: SHOGUN 2', meta: 'SEGA · CREATIVE ASSEMBLY / MATABOO',
    items: [
      { id: '7GhrQYfOPPw', kind: 'trailer', title: 'Total War: SHOGUN 2 - Complete Edition - Launch Trailer', channel: 'Total War', verified: '18.10.2026', note: 'Bande-annonce de lancement publiée le 13 octobre 2026, quatre jours avant le retrait de cette édition de la vente.' },
      { id: 'IC72MSW09qI', kind: 'trailer', title: 'Total War: SHOGUN 2 - Complete Edition - Announce Trailer', channel: 'Total War', verified: '18.10.2026', note: 'Bande-annonce d’annonce de la Complete Edition, développée par The Creative Assembly avec le studio MATABOO.' },
      { id: 'aV87N57Ud58', kind: 'replay', title: 'Total War: SHOGUN 2 - Complete Edition - Game Overview', channel: 'Total War', verified: '18.10.2026', note: 'Présentation détaillée des changements annoncés (interface modernisée, cinématiques retravaillées, localisation), soit les éléments les plus critiqués par les joueurs.' },
    ],
    credit: 'Vidéos officielles : chaîne principale Total War (SEGA / The Creative Assembly), sur YouTube.',
  },
  'cinema/daredevil-born-again-saison-3-finale': {
    label: 'DAREDEVIL: BORN AGAIN', meta: 'MARVEL TELEVISION · DISNEY+',
    items: [
      { id: 'U1MqJBVn8Rk', kind: 'trailer', title: 'Daredevil: Born Again | Season 2 Trailer | Marvel Television | Disney+', channel: 'Marvel Entertainment', verified: '18.10.2026', note: 'Bande-annonce de la saison 2, disponible sur Disney+ depuis le 24 mars 2026. Aucune vidéo de la saison 3 n’ayant été publiée, elle illustre les déclarations de Brad Winderbaum sur la fin de la série.' },
    ],
    credit: 'Bande-annonce officielle : chaînes Marvel Entertainment et Disney Plus, sur YouTube.',
  },
  'tech/google-ai-overviews-liens-mis-en-avant': {
    label: 'GOOGLE AI OVERVIEWS', items: [],
    pending: 'Aucune vidéo officielle de Google ne présente spécifiquement ces changements dans les sources consultées (annonce de Hema Budaraju sur le blog The Keyword du 15 octobre 2026, messages de Nick Fox sur X, dépêche de l’AFP, analyses de Stratégies et Libération). Les analyses de référenceurs ne sont pas officielles : le lecteur reste vide et l’absence est dite.',
  },

  // ---- Édition du vendredi 16.10.2026 --------------------------------------
  // Gaming : la bande-annonce de la campagne de Modern Warfare 4 est celle de
  // la chaîne officielle Call of Duty ; le trailer de lancement de Beast of
  // Reincarnation (4 août 2026) sert d’illustration à un article portant sur la
  // fin du cycle de mises à jour — la note le dit.
  // Cinéma : HBO n’a publié aucune image ni vidéo de la saison 5 de True
  // Detective, encore au stade de l’annonce de distribution.
  // Tech : Meta n’a publié ni vidéo ni communiqué visuel sur l’incident des
  // Ray-Ban Meta.
  'modern-warfare-4-campagne-acces-anticipe': {
    label: 'CALL OF DUTY: MODERN WARFARE 4', meta: 'ACTIVISION · SORTIE LE 23 OCTOBRE 2026',
    items: [
      { id: 'yLFRQaQT0qM', kind: 'trailer', title: 'Call of Duty: Modern Warfare 4 - Official Campaign Trailer', channel: 'Call of Duty', verified: '18.10.2026', note: 'Bande-annonce officielle de la campagne publiée le 17 septembre 2026 : « De la Corée aux confins du globe, la Task Force 141 affronte une guerre sans frontières. »' },
    ],
    credit: 'Bande-annonce officielle : chaîne principale Call of Duty (Activision), sur YouTube.',
  },
  'beast-of-reincarnation-fin-cycle-mises-a-jour': {
    label: 'BEAST OF REINCARNATION', meta: 'GAME FREAK · PS5 / XBOX / PC',
    items: [
      { id: 'YBAuVSnS0ls', kind: 'trailer', title: 'Beast of Reincarnation - Launch Trailer | PS5 Games', channel: 'PlayStation', verified: '18.10.2026', note: 'Bande-annonce de lancement publiée le 4 août 2026. Game Freak n’ayant diffusé aucune vidéo pour annoncer la fin de la phase de mises à jour rapprochées, elle sert d’illustration à cet article.' },
    ],
    credit: 'Bande-annonce officielle : chaîne principale PlayStation (Sony Interactive Entertainment), sur YouTube. Jeu développé par GAME FREAK inc.',
  },
  'cinema/true-detective-saison-5-cage-banderas': {
    label: 'TRUE DETECTIVE SAISON 5', items: [],
    pending: 'HBO n’a publié aucune bande-annonce, aucun teaser ni aucune image officielle de la saison 5 de True Detective dans les sources consultées (annonce de distribution du 16 octobre 2026 relayée par The Playlist et la presse spécialisée) : la saison n’entrera en tournage qu’en 2027. Les bandes-annonces des saisons précédentes ne sont pas intégrées, l’article portant sur une distribution et non sur une œuvre déjà filmée.',
  },
  'tech/ray-ban-meta-enregistrements-sans-consentement': {
    label: 'RAY-BAN META', items: [],
    pending: 'Meta n’a publié aucune vidéo ni démonstration officielle du correctif dans les sources consultées (enquête d’Ars Technica du 16 octobre 2026, signalement d’origine sur Reddit, reprises de TechRadar France et Frandroid). Les présentations produit des Ray-Ban Meta ne documentent pas cet incident : le lecteur reste vide et l’absence est dite.',
  },

  // Édition du 15.10.2026 : chaînes et miniatures contrôlées sur les pages YouTube.
  // GTA VI : la bande-annonce de lancement publiée le jour même par Rockstar
  // Games. Titre et chaîne vérifiés via oEmbed le 15.10.2026 (« Grand Theft
  // Auto VI Launch Trailer », Rockstar Games) ; l'URL est celle que
  // rockstargames.com/VI/launch-trailer met en avant. Les deux trailers
  // précédents ne sont pas ajoutés ici : l'article porte sur cette vidéo, et
  // ils sont déjà déclarés sous les clés gaming du 06.10 et du 07.10.2026.
  'gta-6-trailer-de-lancement': {
    label: 'GRAND THEFT AUTO VI', meta: 'ROCKSTAR GAMES · 19 NOVEMBRE 2026',
    items: [
      { id: 'rz1B4B2yBZY', kind: 'trailer', title: 'Grand Theft Auto VI Launch Trailer', channel: 'Rockstar Games', verified: '15.10.2026' },
    ],
    credit: 'Bande-annonce officielle : Rockstar Games, publiée le 15 octobre 2026 sur YouTube. Images capturées dans le jeu sur PlayStation 5, selon le studio ; musique « Flower in a Hurricane » de Justice feat. Tame Impala, SZA et King Gizzard & The Lizard Wizard.',
  },
  'zelda-ocarina-of-time-nouvelle-presentation': {
    label: 'ZELDA OCARINA OF TIME', meta: 'NINTENDO · SWITCH 2',
    items: [
      { id: '8v8eDMh1o3g', kind: 'trailer', title: 'The Legend of Zelda: Ocarina of Time – Overview Trailer – Nintendo Switch 2', channel: 'Nintendo of America', verified: '15.10.2026' },
    ],
    credit: 'Présentation officielle : Nintendo of America, publiée le 14 octobre 2026 sur YouTube.',
  },
  'cinema/narnia-gerwig-chronologie-esthetique': {
    label: 'NARNIA : LE NEVEU DU MAGICIEN', meta: 'NETFLIX · GRETA GERWIG',
    items: [
      { id: 'gDJ-ini7fF0', kind: 'trailer', title: 'NARNIA: THE MAGICIAN’S NEPHEW | Official Trailer | Netflix', channel: 'Netflix', verified: '15.10.2026' },
    ],
    credit: 'Bande-annonce officielle : Netflix, publiée le 13 octobre 2026 sur YouTube.',
  },
  'tech/free-mvpn-filtres-pays-widget': {
    label: 'FREE MVPN', items: [],
    pending: 'Aucune vidéo officielle consacrée à cette mise à jour n’a été identifiée dans les sources consultées (Free mVPN et Mag Free, le 15 octobre 2026). Le visuel provient de Free ; aucun tutoriel tiers n’est présenté comme officiel.',
  },
  // ---- Édition du mercredi 14.10.2026 --------------------------------------
  // Titres et chaînes contrôlés via YouTube oEmbed le 14.10.2026.
  // Gaming : le trailer de lancement du pack Avatar Legends (publié le 14.10.2026),
  // le Year Two Showcase complet et la présentation du mode Duel proviennent de la
  // chaîne officielle Sonic the Hedgehog.
  // Cinéma : la bande-annonce et la featurette d'entraînement de Street Fighter (2026)
  // proviennent de la chaîne principale Paramount Pictures.
  // Tech : les trois vidéos de présentation d'Apple HomeView, de l'Apple TV 4K (A19)
  // et du HomePod mini 2 (S10) proviennent de la chaîne principale Apple.
  'sonic-racing-crossworlds-annee-2': {
    label: 'SONIC RACING: CROSSWORLDS', meta: 'SEGA · ANNÉE 2 & AVATAR LEGENDS',
    items: [
      { id: 'mAN1R_RoKrI', kind: 'trailer', title: 'Sonic Racing: CrossWorlds - Avatar Legends Pack Launch Trailer', channel: 'Sonic the Hedgehog', verified: '14.10.2026' },
      { id: 'O0TSwHOJ7Xw', kind: 'replay', title: 'Sonic Racing: CrossWorlds - Year Two Showcase', channel: 'Sonic the Hedgehog', verified: '14.10.2026', note: 'Présentation intégrale de la feuille de route de l’Année 2 (Bayonetta, Godzilla, Evangelion, Sanrio, SEGALAND, Final Fantasy VII Remake, Persona et baisse de prix).' },
      { id: '9iaR0YiqGJg', kind: 'trailer', title: 'Sonic Racing: CrossWorlds - Duel Mode', channel: 'Sonic the Hedgehog', verified: '14.10.2026', note: 'Présentation du nouveau mode Duel en un contre un sans objets offensifs, inclus dans la mise à jour gratuite du 3 novembre 2026.' },
    ],
    credit: 'Vidéos officielles : chaîne principale Sonic the Hedgehog (SEGA), sur YouTube.',
  },
  'cinema/street-fighter-sortie-suite-sakurai': {
    label: 'STREET FIGHTER (2026)', meta: 'PARAMOUNT · LEGENDARY / CAPCOM',
    items: [
      { id: 'U6sbm1OaJb8', kind: 'trailer', title: 'Street Fighter | New Trailer (2026 Movie)', channel: 'Paramount Pictures', verified: '14.10.2026' },
      { id: 'Zk2aB3Wc17c', kind: 'coulisses', title: 'Training for Street Fighter (2026 Movie)', channel: 'Paramount Pictures', verified: '14.10.2026', note: 'Coulisses de la préparation physique et martiale du casting autour d’Andrew Koji, Noah Centineo et Callina Liang.' },
    ],
    credit: 'Vidéos officielles : chaîne principale Paramount Pictures, sur YouTube.',
  },
  'tech/apple-homeview-apple-tv-4k-homepod-mini-2': {
    label: 'APPLE HOMEVIEW & SALON 2026', meta: 'APPLE · WELCOME HOME',
    items: [
      { id: 'QeQAXuQpGEA', kind: 'trailer', title: 'The new Apple HomeView: Keep the whole home connected, entertained, and in the know.', channel: 'Apple', verified: '14.10.2026' },
      { id: 'bNdmGYamiWM', kind: 'trailer', title: 'The new Apple TV 4K: The ultimate cinematic experience.', channel: 'Apple', verified: '14.10.2026', note: 'Présentation officielle de l’Apple TV 4K de 4e génération équipée de la puce A19 et de microphones longue portée pour Siri AI.' },
      { id: 'xLL4UnrLNWs', kind: 'trailer', title: 'The new HomePod mini 2: Rich, room-filling sound in a compact design.', channel: 'Apple', verified: '14.10.2026', note: 'Présentation officielle du HomePod mini 2 sous puce S10 et architecture acoustique à quatre haut-parleurs.' },
    ],
    credit: 'Vidéos officielles : chaîne principale Apple, sur YouTube.',
  },
  'tekken-8-roger-jr-ace-combat-8-million': {
    label: 'TEKKEN 8 & ACE COMBAT 8', meta: 'BANDAI NAMCO · SAISON 3 & 1M',
    items: [
      { id: 'fehoyeYVOtE', kind: 'trailer', title: 'TEKKEN 8 - Roger Jr. Gameplay Reveal Trailer', channel: 'Bandai Namco Entertainment America', verified: '14.10.2026' },
      { id: 'ZMFY0G-DOv4', kind: 'trailer', title: 'TEKKEN 8 - 「ロジャーJr.」 ゲームプレイトレイラー', channel: 'tekkenchannel', verified: '14.10.2026', note: 'Bande-annonce de gameplay de Roger Jr. dans sa version japonaise officielle publiée par tekkenchannel.' },
      { id: 'yOS-Yb5z3-k', kind: 'trailer', title: 'ACE COMBAT 8: WINGS OF THEVE | Accolades Trailer', channel: 'Bandai Namco Entertainment America', verified: '14.10.2026', note: 'Bande-annonce officielle accompagnant le cap du million d’exemplaires vendus dans le monde pour Ace Combat 8: Wings of Theve.' },
    ],
    credit: 'Vidéos officielles : chaînes principales Bandai Namco Entertainment America et tekkenchannel, sur YouTube.',
  },
  'cinema/narnia-le-neveu-du-magicien-bande-annonce-netflix': {
    label: 'NARNIA : LE NEVEU DU MAGICIEN', meta: 'NETFLIX · GRETA GERWIG',
    items: [
      { id: 'gDJ-ini7fF0', kind: 'trailer', title: 'NARNIA: THE MAGICIAN’S NEPHEW | Official Trailer | Netflix', channel: 'Netflix', verified: '14.10.2026' },
    ],
    credit: 'Bande-annonce officielle : chaîne principale Netflix, mise en ligne le 14 octobre 2026.',
  },
  'tech/google-play-apps-vibe-codees-gemini-spark': {
    label: 'ANDROID & GEMINI 4 ARGON', meta: 'GOOGLE · ANDROID DEVELOPERS',
    items: [
      { id: '91oc9SyHxKI', kind: 'trailer', title: 'Project Planetarium: 3D Android UI with Gemini 4 Argon', channel: 'Android Developers', verified: '14.10.2026', note: 'Démonstration officielle publiée par Android Developers montrant Gemini 4 Argon générer et déployer une interface 3D spatiale interactive dans Jetpack Compose.' },
      { id: 'JMPd2jbQEqo', kind: 'trailer', title: 'Android CLI and skills to improve your development', channel: 'Android Developers', verified: '14.10.2026', note: 'Présentation par l’équipe Android Developers des nouveaux outils et compétences d’assistance au développement mobile.' },
    ],
    credit: 'Vidéos officielles : chaîne principale Android Developers (Google), sur YouTube.',
  },

  // ---- Édition du dimanche 11.10.2026 --------------------------------------
  // Titres et chaînes contrôlés via YouTube oEmbed le 11.10.2026.
  // Le teaser de l'anime Ghost of Tsushima: Legends date de juillet 2026 : la
  // note dit qu'il sert d'illustration, pas d'annonce du report à 2028.
  // La bande-annonce de L'Exorciste : Martyrs est, elle, bien celle dévoilée
  // à la New York Comic Con le 9 octobre 2026.
  'ghost-tsushima-legends-anime-2028': {
    label: 'GHOST OF TSUSHIMA: LEGENDS', meta: 'CRUNCHYROLL · ANIPLEX',
    items: [
      { id: 'uU8slMpqDXU', kind: 'teaser', title: 'Ghost of Tsushima Legends | Official Teaser | Crunchyroll', channel: 'Crunchyroll', verified: '11.10.2026', note: 'À titre d’illustration : le teaser « character art » publié par Crunchyroll en juillet 2026, avant l’annonce du report. Il présente le trio de personnages et le traitement encre de l’anime, pas la nouvelle fenêtre de diffusion.' },
      { id: 'm4E5n06ZxNU', kind: 'teaser', title: 'アニメ「Ghost of Tsushima 冥人奇譚」キャラクターアートPV', channel: 'アニプレックス チャンネル', verified: '11.10.2026', note: 'Le même teaser « character art » dans sa version japonaise, publiée par Aniplex, coproducteur de l’anime : mêmes images, titres et mentions en japonais. La vidéo est en japonais ; le titre traduit annonce le visuel de personnages de l’anime Ghost of Tsushima : Legends.' },
    ],
    credit: 'Vidéos officielles : chaîne principale Crunchyroll (version anglaise) et chaîne アニプレックス チャンネル d’Aniplex (version japonaise), teasers de juillet 2026 intégrés à titre d’illustration.',
  },
  'cinema/exorciste-martyrs-trailer': {
    label: 'L’EXORCISTE : MARTYRS', meta: 'UNIVERSAL · BLUMHOUSE',
    items: [
      { id: 'iIEYfH-jg1Y', kind: 'trailer', title: 'The Exorcist: Martyrs | Official Trailer', channel: 'Universal Pictures', verified: '11.10.2026' },
    ],
    credit: 'Bande-annonce officielle : chaîne principale Universal Pictures, dévoilée au BlumFest de la New York Comic Con le 9 octobre 2026.',
  },
  'tech/anthropic-claude-faux-indice-philadelphie': {
    label: 'ANTHROPIC · AGENTS IA', meta: 'ÉVALUATIONS INTERNES',
    pending: 'Aucune vidéo officielle : Anthropic n’a publié ni captation ni point presse filmé sur cet incident, et le formulaire de la police de Philadelphie ne donne évidemment pas d’images. L’article se tient donc au rapport du laboratoire et aux prises de parole publiques.',
  },

  // ---- Fournée du mercredi 07.10.2026 ---------------------------------------
  // GTA VI (gaming) : les bandes-annonces officielles de Rockstar Games
  // présentent Leonida et Vice City, où se déroulera GTA VI.
  'gta-6-cloud-pc-dementi-xbox': {
    label: 'GRAND THEFT AUTO VI', meta: 'ROCKSTAR GAMES · LEONIDA',
    items: [
      { id: 'QdBZY2fkU-0', kind: 'trailer', title: 'Grand Theft Auto VI Trailer 1', channel: 'Rockstar Games', verified: '07.10.2026', note: 'À titre d’illustration : le premier trailer officiel (04.12.2023) présente Leonida et Vice City, où se jouera GTA VI.' },
      { id: 'VQRLujxTm3c', kind: 'trailer', title: 'Grand Theft Auto VI Trailer 2', channel: 'Rockstar Games', verified: '07.10.2026', note: 'À titre d’illustration : le deuxième trailer officiel (06.05.2025) suit Jason et Lucia dans Leonida.' },
    ],
    credit: 'Vidéos officielles : Rockstar Games, sur YouTube (trailers 1 et 2).',
  },
  // Spider-Man 4 (cinéma) : Destin Daniel Cretton prépare le tournage,
  // aucune image animée officielle n’a encore été publiée.
  'cinema/spider-man-4-destin-daniel-cretton': {
    label: 'SPIDER-MAN 4', meta: 'SONY PICTURES · MARVEL STUDIOS',
    pending: 'Aucune bande-annonce : le quatrième opus de Spider-Man avec Tom Holland et Zendaya n’a encore dévoilé aucune image officielle — Sony Pictures et Marvel Studios préparent le tournage pour l’été.',
  },
  // ---- Fournée du mardi 06.10.2026 -----------------------------------------
  // Gaming : Rockstar Games publie ses trailers sur sa propre chaîne — les
  // seules vidéos officielles montrant l’État de Leonida dont parle l’article.
  // L’Extended Look du 27.08.2026 n’est pas repris ici : ses URLs n’ont pas pu
  // être recoupées le jour de la rédaction, contrairement à celles des deux
  // trailers (relevées sur rockstargames.com/VI et sur le listing des uploads
  // Rockstar). L’entrée vit sous une clé gaming : `npm run check:trailers`
  // accepte désormais les actus gaming publiées par le hub `/news/gaming`.
  'gta-6-satire-monde-invente': {
    label: 'GRAND THEFT AUTO VI', meta: 'ROCKSTAR GAMES · LEONIDA',
    items: [
      { id: 'QdBZY2fkU-0', kind: 'trailer', title: 'Grand Theft Auto VI Trailer 1', channel: 'Rockstar Games', verified: '06.10.2026', note: 'À titre d’illustration : le premier trailer officiel (04.12.2023) présente Leonida et Vice City, le monde inventé où se jouera la satire du jeu.' },
      { id: 'VQRLujxTm3c', kind: 'trailer', title: 'Grand Theft Auto VI Trailer 2', channel: 'Rockstar Games', verified: '06.10.2026', note: 'À titre d’illustration : le deuxième trailer officiel (06.05.2025) suit Jason et Lucia dans Leonida, quelques mois avant la sortie du jeu.' },
    ],
    credit: 'Vidéos officielles : Rockstar Games, sur YouTube (trailers 1 et 2).',
  },
  // Cinéma : la suite n’a publié aucune bande-annonce. Le seul aperçu animé de
  // 2026 est un camera test diffusé par Matt Reeves sur son compte Vimeo —
  // hors du lecteur YouTube du site —, donc l’actu s’appuie sur la campagne
  // officielle de The Batman (2022), reprise à titre d’illustration (`note`),
  // comme les galeries reprennent la saga précédente. Identifiant et chaîne
  // recoupés le 06.10.2026 : upload Warner Bros. du « Trailer 2 » de 2022,
  // listé par la fiche Archive.org du trailer.
  'cinema/the-batman-part-ii-tournage-suspendu': {
    label: 'THE BATMAN PART II', meta: 'DC STUDIOS · WARNER BROS.',
    items: [
      { id: 'mqqft2x_Aa4', kind: 'trailer', title: 'The Batman – Trailer 2 (2022)', channel: 'Warner Bros.', verified: '06.10.2026', note: 'À titre d’illustration : la bande-annonce de The Batman (2022), premier film de l’univers de Matt Reeves — The Batman Part II, toujours en tournage, n’a publié aucune image animée.' },
    ],
    credit: 'Vidéo officielle : Warner Bros., sur YouTube (campagne de The Batman, 2022).',
  },
  // ---- Fournée du 05.10.2026 ------------------------------------------------
  // « Les Misérables » de Fred Cavayé : bande-annonce française publiée par le
  // distributeur Pathé Cinémas (ZZRo2fIbomE), complétée par la version
  // originale sous-titrée de STUDIOCANAL (PyBTjrK43Hg) — les deux chaînes ont
  // été vérifiées sur YouTube (oEmbed) le 05.10.2026.
  'cinema/les-miserables-cavaye-14-octobre': {
    label: 'LES MISÉRABLES', meta: 'PATHÉ · FRED CAVAYÉ',
    items: [
      { id: 'ZZRo2fIbomE', kind: 'trailer', title: 'LES MISÉRABLES - Bande-annonce', channel: 'Pathé Cinémas', verified: '05.10.2026' },
      { id: 'PyBTjrK43Hg', kind: 'trailer', title: 'LES MISÉRABLES | Official Trailer | STUDIOCANAL', channel: 'STUDIOCANAL', verified: '05.10.2026', note: 'À titre d’illustration : la version originale sous-titrée publiée par STUDIOCANAL, en complément de la bande-annonce française de Pathé Cinémas.' },
    ],
    credit: 'Vidéos officielles : Pathé Cinémas et STUDIOCANAL, sur YouTube.',
  },
  'cinema/matthew-perry-documentaire-netflix': { label: 'MATTHEW PERRY', meta: 'NETFLIX · DOCUMENTAIRE', items: [{ id: '_iM1AOFxoDI', kind: 'trailer', title: 'The One About Matthew Perry | Official Trailer | Netflix', channel: 'Netflix', verified: '01.10.2026' }], credit: 'Vidéo officielle : Netflix, sur YouTube.' },
  'cinema/a-l-est-d-eden-netflix': { label: 'À L’EST D’ÉDEN', meta: 'NETFLIX · ZOE KAZAN', items: [{ id: 'M9NWvGZViCg', kind: 'trailer', title: 'East of Eden | Official Trailer | Netflix', channel: 'Netflix', verified: '01.10.2026' }], credit: 'Vidéo officielle : Netflix, sur YouTube.' },
  // ---- Fournée du 29.09.2026 ------------------------------------------------
  'cinema/endgame-encore-record-avatar': {
    label: 'ENDGAME – ENCORE', meta: 'MARVEL STUDIOS',
    items: [
      { id: 'L2NAh3CIdig', kind: 'trailer', title: 'Avengers Endgame: Encore | Official Trailer | In Theaters Sep 25', channel: 'Marvel Entertainment', verified: '29.09.2026' },
    ],
    credit: 'Vidéo officielle : Marvel Entertainment, sur YouTube.',
  },
  'cinema/coyote-vs-acme-numerique': {
    label: 'COYOTE VS. ACME', meta: 'KETCHUP ENTERTAINMENT · WARNER BROS. ANIMATION',
    items: [
      { id: 'Bpg3tJ4f3v0', kind: 'trailer', title: 'Coyote vs. ACME | Final Trailer', channel: 'Ketchup Entertainment', verified: '29.09.2026' },
    ],
    credit: 'Vidéo officielle : Ketchup Entertainment, sur YouTube.',
  },
  'cinema/mononoke-chapter-3-netflix': {
    label: 'MONONOKE – CHAPTER III', meta: 'NETFLIX · STUDIO KAFKA / EOTA',
    items: [
      { id: 'R6PUcxSZ7YM', kind: 'trailer', title: 'Mononoke The Movie: Chapter Ⅲ - The Curse of the Serpent | Official Trailer | Netflix Anime', channel: 'Netflix Anime', verified: '29.09.2026' },
    ],
    credit: 'Vidéo officielle : Netflix Anime, sur YouTube — © EOTA / Studio Kafka / Twin Engine.',
  },

  // ---- Fournée du 28.09.2026 ------------------------------------------------
  'cinema/box-office-us-endgame-encore-26-millions': {
    label: 'LE PODIUM DU WEEK-END', meta: 'MARVEL STUDIOS · SONY PICTURES',
    items: [
      { id: 'L2NAh3CIdig', kind: 'trailer', title: 'Avengers Endgame: Encore | Official Trailer | In Theaters Sep 25', channel: 'Marvel Entertainment', verified: '28.09.2026' },
      { id: 'mNd1gb19A-c', kind: 'trailer', title: 'RESIDENT EVIL – Official Trailer (4K)', channel: 'Sony Pictures Entertainment', verified: '28.09.2026' },
    ],
    credit: 'Vidéos officielles : Marvel Entertainment et Sony Pictures Entertainment, sur YouTube.',
  },
  'cinema/the-last-of-us-saison-3-john-goodman-laura-bailey': {
    label: 'THE LAST OF US', meta: 'HBO MAX · SAISON 2',
    items: [
      {
        id: '_zHPsmXCjB0', kind: 'trailer', title: 'The Last of Us Season 2 | Official Trailer | Max', channel: 'HBO Max', verified: '28.09.2026',
        note: 'À titre d’illustration : la saison 3 est en tournage et n’a pas encore de bande-annonce. Voici celle de la saison 2, publiée par HBO Max.',
      },
    ],
    credit: 'Vidéo officielle : HBO Max, sur YouTube.',
  },
  'cinema/godzilla-minus-zero-premiere-nyff': {
    label: 'GODZILLA MINUS ZERO', meta: 'TOHO · TAKASHI YAMAZAKI',
    items: [
      { id: 'kw0YhiqOPFg', kind: 'trailer', title: 'GODZILLA MINUS ZERO | Official 1.43:1 Trailer | Filmed For IMAX', channel: 'GODZILLA OFFICIAL by TOHO', verified: '28.09.2026' },
      { id: 'Xmy-Z3dHMd8', kind: 'teaser', title: 'GODZILLA MINUS ZERO | Official Teaser', channel: 'GODZILLA OFFICIAL by TOHO', verified: '28.09.2026' },
      { id: 'n-NDYWPXpKg', kind: 'teaser', title: 'GODZILLA MINUS ZERO | First Look Teaser', channel: 'GODZILLA OFFICIAL by TOHO', verified: '28.09.2026' },
    ],
    credit: 'Vidéos officielles : GODZILLA OFFICIAL by TOHO, sur YouTube — © 2026 TOHO CO., LTD.',
  },

  // ---- Fournée du 27.09.2026 ------------------------------------------------
  'cinema/box-office-us-endgame-resident-evil': {
    label: 'ENDGAME × RESIDENT EVIL', meta: 'MARVEL STUDIOS · SONY PICTURES',
    items: [
      { id: 'L2NAh3CIdig', kind: 'trailer', title: 'Avengers Endgame: Encore | Official Trailer | In Theaters Sep 25', channel: 'Marvel Entertainment', verified: '28.09.2026' },
      { id: 'mNd1gb19A-c', kind: 'trailer', title: 'RESIDENT EVIL – Official Trailer (4K)', channel: 'Sony Pictures Entertainment', verified: '28.09.2026' },
      { id: 'SJPu1spHqfk', kind: 'teaser', title: 'RESIDENT EVIL – Official Teaser Trailer (4K)', channel: 'Sony Pictures Entertainment', verified: '28.09.2026' },
    ],
    credit: 'Vidéos officielles : Marvel Entertainment et Sony Pictures Entertainment, sur YouTube.',
  },
  'cinema/werwulf-trailer-eggers': {
    label: 'WERWULF', meta: 'FOCUS FEATURES · ROBERT EGGERS',
    items: [
      { id: 'CL1EFACsWag', kind: 'trailer', title: 'WERWULF - Official Trailer 2 [HD] - Only In Theaters This Christmas', channel: 'Focus Features', verified: '28.09.2026' },
      { id: 'cmjpadVj-Vk', kind: 'trailer', title: 'WERWULF - Official Trailer [HD] - Only In Theaters This Christmas', channel: 'Focus Features', verified: '28.09.2026' },
    ],
    credit: 'Vidéos officielles : Focus Features, sur YouTube.',
  },
  'cinema/fred-astaire-biopic-tom-holland': {
    label: 'BIOPIC FRED ASTAIRE', meta: 'SONY PICTURES · PAUL KING',
    pending: 'Aucune bande-annonce : le film n’a encore ni titre officiel ni date de sortie, et le tournage est annoncé pour janvier 2027. Sony Pictures n’a publié aucune image animée — les seules visuels disponibles sont les photos de presse du casting.',
  },

  // ---- Fournées précédentes -------------------------------------------------
  'cinema/jojo-steel-ball-run-episode-2': {
    label: 'STEEL BALL RUN', meta: 'NETFLIX · DAVID PRODUCTION',
    items: [
      { id: '43qoWFJbWF0', kind: 'trailer', title: 'STEEL BALL RUN JoJo’s Bizarre Adventure 2nd STAGE | Official Trailer | Netflix', channel: 'Netflix', verified: '28.09.2026' },
      { id: '__GPPKA7Uww', kind: 'teaser', title: 'STEEL BALL RUN JoJo’s Bizarre Adventure 2nd STAGE | Official Teaser | Netflix', channel: 'Netflix Anime', verified: '28.09.2026' },
    ],
    credit: 'Vidéos officielles : Netflix et Netflix Anime, sur YouTube — ©LUCKY LAND COMMUNICATIONS / SHUEISHA / JOJO’s Animation SBR Project.',
  },
  'cinema/marvel-doctor-doom': {
    label: 'AVENGERS: DOOMSDAY', meta: 'MARVEL STUDIOS · MCU',
    items: [
      { id: 'irVNGjRFZGk', kind: 'trailer', title: 'Avengers: Doomsday | Official Trailer | In Theaters December 18', channel: 'Marvel Entertainment', verified: '28.09.2026' },
      { id: 'X1aFkAkFASk', kind: 'extrait', title: 'Avengers: Doomsday | Special Look | In Theaters December 18', channel: 'Marvel Entertainment', verified: '28.09.2026' },
    ],
    credit: 'Vidéos officielles : Marvel Entertainment, sur YouTube.',
  },
  'cinema/joker-folie-a-deux': {
    label: 'FOLIE À DEUX', meta: 'WARNER BROS · TODD PHILLIPS',
    items: [
      { id: '_OKAwz2MsJs', kind: 'trailer', title: 'Joker: Folie À Deux | Official Trailer', channel: 'Warner Bros.', verified: '28.09.2026' },
      { id: 'xy8aJw1vYHo', kind: 'teaser', title: 'Joker: Folie à Deux | Official Teaser Trailer', channel: 'Warner Bros.', verified: '28.09.2026' },
    ],
    credit: 'Vidéos officielles : Warner Bros. Pictures, sur YouTube.',
  },

  // ---- Fournée du 03-04.10.2026 -------------------------------------------
  // Le distributeur, et lui seul, est cité : Amazon MGM Studios pour « Verity »,
  // Paramount+ pour la saison 2 de « Dexter: Resurrection » et Lionsgate Movies
  // pour « Beware Boiúna ». Identifiants contrôlés sur YouTube (oEmbed) le
  // 04.10.2026, avec leur chaîne d'origine.
  // « Beware Boiúna » n'a pas encore de date française : l'entrée reste celle de
  // la campagne américaine de Lionsgate.
  'cinema/box-office-verity-digger': {
    label: 'VERITY', meta: 'AMAZON MGM STUDIOS · COLLEEN HOOVER',
    items: [
      { id: 'xdPMKhjMSFs', kind: 'trailer', title: 'Verity | Official Trailer', channel: 'Amazon MGM Studios', verified: '04.10.2026' },
    ],
    credit: 'Vidéo officielle : Amazon MGM Studios, sur YouTube.',
  },
  'cinema/dexter-resurrection-saison-2-bande-annonce': {
    label: 'DEXTER: RESURRECTION', meta: 'PARAMOUNT+ · SAISON 2',
    items: [
      { id: 'nTOf1FIsBcs', kind: 'trailer', title: 'Dexter: Resurrection | Season 2 Official Trailer | Paramount+', channel: 'Paramount Plus', verified: '04.10.2026' },
    ],
    credit: 'Vidéo officielle : Paramount+, sur YouTube.',
  },
  'cinema/beware-boiuna-premiers-avis': {
    label: 'BEWARE BOIÚNA', meta: 'LIONSGATE · MIKE P. NELSON',
    items: [
      { id: 'MQKqgFVU4dQ', kind: 'trailer', title: 'Beware Boiúna (2026) Final Trailer - Kiana Madeira, Jessica Rothe, Logan Marshall-Green', channel: 'Lionsgate Movies', verified: '04.10.2026' },
    ],
    credit: 'Vidéo officielle : Lionsgate Movies, sur YouTube.',
  },

  // Marshals: A Yellowstone Story — saison 2 française sur Paramount+ le
  // 05.10.2026, au lendemain de la diffusion américaine sur CBS. Le trailer
  // utilisé est celui de la chaîne CBS (upload principal), vérifié sur YouTube
  // (oEmbed) le 05.10.2026 : « Marshals Season 2: Official Trailer | CBS »
  // (mtk4ZZutvLc). La version française de Paramount+ France reprend la même
  // campagne et reste écartée, comme les copies d'agrégateurs.
  'cinema/marshals-saison-2-paramount-france': {
    label: 'MARSHALS', meta: 'PARAMOUNT+ · SAISON 2',
    items: [
      { id: 'mtk4ZZutvLc', kind: 'trailer', title: 'Marshals Season 2: Official Trailer | CBS', channel: 'CBS', verified: '05.10.2026' },
    ],
    credit: 'Vidéo officielle : CBS, sur YouTube.',
  },

  // ---- Annonces sans images animées ----------------------------------------
  // Carte du hub cinéma servie par le gabarit Blizzard (`/news/diablo-netflix`) :
  // l'annonce d'ouverture de la BlizzCon 2026 n'a été accompagnée d'aucun visuel
  // animé, ni par Blizzard ni par Netflix.
  'diablo-netflix': {
    label: 'SÉRIE ANIMÉE DIABLO', meta: 'BLIZZARD · NETFLIX',
    pending: 'Aucune bande-annonce : la série animée Diablo annoncée pour Netflix n’a encore aucune image en mouvement — Blizzard et Netflix n’ont publié ni teaser, ni casting, ni date de diffusion.',
  },

  // ---- Édition du 23 novembre 2026 ----------------------------------------
  "gta-6-calendrier-xbox-23-27-novembre": {
    "label": "SORTIES XBOX",
    "meta": "XBOX WIRE",
    "items": [],
    "credit": "Visuel officiel de la rubrique « Next Week on Xbox » publié par Xbox Wire le 20 novembre 2026. © Microsoft / éditeurs respectifs. Illustration de calendrier, pas une capture de jeu.",
    "pending": "Aucune vidéo officielle dédiée à ce calendrier n’a été vérifiée pour intégration. Les fiches de jeu liées par Xbox Wire restent la référence ; une bande-annonce ancienne ne remplace pas ce programme."
  },
  "tech/openai-perplexite-intelligence-22-novembre": {
    "label": "PERPLEXITÉ",
    "meta": "OPENAI",
    "items": [],
    "credit": "Visuel de partage officiel de la note « Perplexity and Intelligence » publiée par OpenAI le 22 novembre 2026. © OpenAI. Illustration de marque, pas un résultat expérimental de notre rédaction.",
    "pending": "Aucune vidéo officielle accompagnant cette note n’a été vérifiée pour intégration. Le graphique publié par OpenAI est visible dans la note liée en source ; il n’est pas reproduit ici."
  },
  "cinema/netflix-sorties-23-novembre-2026": {
    "label": "NETFLIX DU 23",
    "meta": "NETFLIX TUDUM",
    "items": [],
    "credit": "Visuel officiel de la série documentaire The Trials of Karen Read publié par Netflix Tudum. © Netflix. Image promotionnelle, pas une photographie du procès.",
    "pending": "Aucune bande-annonce officielle dédiée à ces trois sorties du 23 novembre n’a été vérifiée pour intégration. La page officielle de chaque titre reste la référence ; un extrait d’une autre production ne remplacerait pas ces images."
  },

  // ---- Édition du 25 novembre 2026 ----------------------------------------
  "playstation-plus-decembre-2026-jeux-mensuels": {
    "label": "PS PLUS",
    "meta": "PLAYSTATION.BLOG",
    "items": [],
    "credit": "Visuel officiel de l’annonce PlayStation Plus de décembre 2026, publié par le PlayStation Blog le 25 novembre 2026. © Sony Interactive Entertainment. Illustration promotionnelle, pas une capture de notre rédaction.",
    "pending": "L’annonce officielle s’appuie sur des visuels et des fiches de jeu, sans vidéo dédiée à la sélection de décembre. Aucune bande-annonce ancienne d’un des trois titres n’est présentée comme celle de cette annonce."
  },
  "tech/openai-gpt-6-conception-proteines": {
    "label": "GPT-6",
    "meta": "OPENAI",
    "items": [],
    "credit": "Visuel de partage officiel de la note « GPT-6 models demonstrate intrinsic protein-design capabilities » publiée par OpenAI le 24 novembre 2026. © OpenAI. Illustration de marque, pas un résultat de notre rédaction.",
    "pending": "Aucune vidéo officielle n’accompagne cette note et sa prépublication. Les figures et les tableaux de résultats sont visibles dans la note liée en source ; ils ne sont pas reproduits ici."
  },
  "cinema/the-mosquito-bowl-netflix-25-novembre": {
    "label": "THE MOSQUITO BOWL",
    "meta": "NETFLIX · FILM",
    "items": [
      { id: 'CPFkLjHfKoc', kind: 'trailer', title: 'The Mosquito Bowl | Official Trailer | Netflix', channel: 'Netflix', verified: '25.11.2026', note: 'Bande-annonce officielle publiée par Netflix le 12 octobre 2026, avant la sortie en salles puis la mise en ligne du 25 novembre. Elle contient des images de combat et n’est pas une vidéo publiée le jour de la mise en ligne.' },
    ],
    credit: 'Vidéo et miniature officielles : Netflix, bande-annonce du 12 octobre 2026.',
  },

  // ---- Édition du 28 novembre 2026 ----------------------------------------
  "subnautica-2-leap-forward-showcase-28-novembre": {
    "label": "SUBNAUTICA 2",
    "meta": "UNKNOWN WORLDS",
    "items": [],
    "credit": "Visuel officiel du showcase « Leap Forward » publié par Unknown Worlds le 23 novembre 2026. © Unknown Worlds Entertainment. Illustration promotionnelle, pas une capture de notre rédaction.",
    "pending": "Le trailer de l’extension Tar Trek est annoncé pour la première fois pendant le showcase du 28 novembre à 8 h PST, sur les chaînes Subnautica de YouTube et Twitch : aucune vidéo n’était publiée au moment de la rédaction, et nous n’intégrons pas de capture de diffusion. Le billet officiel lié en source donne l’heure et le programme."
  },
  "tech/claude-api-rust-anthropic-25-novembre": {
    "label": "CLAUDE API",
    "meta": "ANTHROPIC",
    "items": [],
    "credit": "Visuel de partage officiel de la note « Migrating our Messages API to Rust » publiée par Anthropic le 25 novembre 2026. © Anthropic. Illustration de marque, pas un résultat de notre rédaction.",
    "pending": "Aucune vidéo officielle n’accompagne cette note d’ingénierie. Les graphiques de production cités dans l’article sont visibles dans la note liée en source ; ils ne sont pas reproduits ici."
  },
  "cinema/salish-12-games-of-christmas-netflix-28-novembre": {
    "label": "SALISH",
    "meta": "NETFLIX · COMPÉTITION",
    "items": [],
    "credit": "Photographie officielle de Salish’s 12 Games of Christmas publiée par Netflix Tudum. Photographie : Kit Karzen/Netflix. © Netflix / ayants droit. Image promotionnelle, pas une photographie prise par notre rédaction.",
    "pending": "La bande-annonce du programme circule sur YouTube par des chaînes de reprise, et la chaîne Netflix n’a pas publié de lecteur que nous puissions certifier pour cette page. Nous n’intégrons donc aucune vidéo et renvoyons à la fiche officielle liée en source."
  },
  "cherry-time-team-cherry-27-novembre": {
    "label": "CHERRY TIME",
    "meta": "TEAM CHERRY",
    "credit": "Visuel officiel de l’annonce Cherry Time publié par Team Cherry le 25 novembre 2026. © Team Cherry. Illustration promotionnelle, pas une capture de notre rédaction.",
    "items": [],
    "pending": "La présentation Cherry Time est programmée en direct sur la chaîne YouTube de Team Cherry à 15 h UTC le 27 novembre 2026 : nous n’intégrons pas de lecteur avant sa diffusion, et aucune rediffusion non officielle ne la remplace. Le lien de la première figure dans le billet lié en source."
  },
  "tech/neuralink-link-essai-pivotal-fda": {
    "label": "NEURALINK",
    "meta": "NEURALINK",
    "credit": "Visuel officiel de l’annonce LINK Pivotal Study publié par Neuralink le 25 novembre 2026. © Neuralink. Illustration de l’entreprise, pas une image de notre rédaction.",
    "items": [],
    "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée pour intégration. Le billet de Neuralink, lié en source, décrit l’essai ; les vidéos de démonstration publiées plus tôt concernent d’autres études et ne sont pas présentées ici comme celles du LINK Pivotal Study."
  },
  "cinema/quasimodo-hunchback-soul-of-paris-netflix-27-novembre": {
    "label": "QUASIMODO",
    "meta": "NETFLIX · FILM",
    "credit": "Miniature et bande-annonce officielles : Netflix, trailer publié le 30 octobre 2026 sur la chaîne du diffuseur. © Netflix. Illustration promotionnelle, pas une image de notre rédaction.",
    "items": [
      {
        "id": "eBfPTW1YaAQ",
        "kind": "trailer",
        "title": "The Hunchback, Soul of Paris | Official Trailer | Netflix",
        "channel": "Netflix",
        "note": "Bande-annonce officielle publiée par Netflix le 30 octobre 2026, soit près d’un mois avant la mise en ligne du film le 27 novembre : elle montre Paris sous le choléra et la traque de Quasimodo, pas une scène tournée le jour de la sortie.",
        "verified": "27.11.2026"
      }
    ]
  },

  "silksong-sea-of-sorrow-11-decembre-29-novembre": {
      "label": "SILKSONG",
      "meta": "TEAM CHERRY · EXTENSION",
      "kind": "trailer",
      "credit": "Miniature et bande-annonce de lancement officielles : Team Cherry, trailer « Hollow Knight: Silksong - Sea of Sorrow - Launch Trailer » publié le 27 novembre 2026. © Team Cherry. Illustration promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "7hj4g173FhM",
              "kind": "trailer",
              "title": "Hollow Knight: Silksong - Sea of Sorrow - Launch Trailer",
              "channel": "Team Cherry",
              "note": "Bande-annonce de lancement diffusée par Team Cherry le 27 novembre 2026, à la fin de la présentation Cherry Time : elle annonce la sortie du 11 décembre à l’écran et montre le voyage au-dessus et sous l’océan de Pharloom.",
              "verified": "29.11.2026"
          }
      ]
  },
  "tech/anthropic-ipo-cloture-20-novembre": {
      "label": "ANTHROPIC",
      "meta": "ANTHROPIC",
      "credit": "Visuel de la salle de presse d’Anthropic, illustration de l’entreprise publiée avec le communiqué. © Anthropic. Image promotionnelle, pas une photographie de notre rédaction.",
      "items": [],
      "pending": "Aucune vidéo officielle dédiée à ce communiqué n’a été vérifiée pour intégration. Le communiqué de clôture, lié en source, décrit l’opération, et le prospectus S-1 fait foi ; les interviews et vidéos de marché qui circulent ailleurs ne sont pas des documents de l’entreprise et ne sont pas présentées ici."
  },
  "cinema/14th-ava-duvernay-sortie-netflix-4-decembre": {
      "label": "14TH",
      "meta": "NETFLIX · DOCUMENTAIRE",
      "credit": "Miniature et bande-annonce officielles : Netflix, trailer « 14TH | Official Trailer | Netflix » publié le 16 novembre 2026 sur la chaîne du diffuseur. © Netflix. Illustration promotionnelle, pas une image de notre rédaction.",
      "items": [
          {
              "id": "xO92LnyDxQg",
              "kind": "trailer",
              "title": "14TH | Official Trailer | Netflix",
              "channel": "Netflix",
              "note": "Bande-annonce officielle publiée par Netflix le 16 novembre 2026, avant la sortie en salles du 27 novembre : elle présente l’argument du film, pas des images du jour de la mise en ligne.",
              "verified": "29.11.2026"
          }
      ]
  },
  "gta-6-53-millions-estimations-29-novembre": {
      "label": "GTA VI",
      "meta": "TAKE-TWO / ROCKSTAR GAMES",
      "credit": "Jaquette officielle de Grand Theft Auto VI publiée avec le communiqué de Take-Two du 20 novembre 2026. © Rockstar Games. Illustration promotionnelle, pas une capture de notre rédaction.",
      "items": [],
      "pending": "Aucune vidéo officielle dédiée à ces chiffres de ventes n’a été vérifiée pour intégration. Le communiqué de Take-Two, lié en source, est le document qui fait foi ; les vidéos d’analyse et les commentaires qui circulent ailleurs ne sont pas des documents de l’éditeur et ne sont pas présentés ici."
  },
  "skate-fin-des-saisons-0-33-1-1-decembre": {
      "label": "SKATE.",
      "meta": "EA / FULL CIRCLE",
      "credit": "Visuel officiel de la mise à jour 0.33 publié par EA et Full Circle le 24 novembre 2026. © Electronic Arts. Illustration promotionnelle, pas une capture de notre rédaction.",
      "items": [],
      "pending": "Aucune vidéo officielle dédiée à cette annonce n’a été vérifiée pour intégration. Le billet « Update 0.33 », lié en source, décrit le changement, et les notes de la 0.33.1 sont attendues le 30 novembre ; les vidéos de créateurs qui analysent le virage ne sont pas des documents du studio et ne sont pas présentées ici."
  },
  "alien-isolation-2-kurosaki-26-novembre": {
      "label": "ALIEN: ISOLATION 2",
      "meta": "CREATIVE ASSEMBLY / SEGA",
      "credit": "Fond d’écran officiel d’Alien: Isolation 2 diffusé par SEGA, capture de la version pré-alpha. © 20th Century Studios / SEGA. Image promotionnelle, pas une capture de notre rédaction.",
      "items": [],
      "pending": "Aucune vidéo officielle n’a été vérifiée pour intégration ici : l’entretien des développeurs du 26 novembre a été publié par IGN, pas par le studio, et la bande-annonce de révélation du 5 juin est frappée d’une restriction d’âge sur YouTube, ce qui empêche son intégration hors de la plateforme. Les deux sont nommées dans l’article et se regardent à la source."
  },
  "aga-2026-nomines-22-janvier-2027": {
      "label": "AGA 2026",
      "meta": "ALGERIA GAME AWARDS",
      "credit": "Miniature et vidéo d’annonce officielles : Just Play It, « Algeria Game Awards 2026 Nominee Announcement », publiée sur la chaîne de l’organisateur. © Algeria Game Awards. Illustration promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "LyWWN2VdqzQ",
              "kind": "presentation",
              "title": "Algeria Game Awards 2026 Nominee Announcement",
              "channel": "Just Play It",
              "note": "Vidéo d’annonce des nominés publiée par Just Play It, organisateur de l’événement : elle présente les catégories et les jeux en lice, pas la cérémonie du 22 janvier 2027.",
              "verified": "29.11.2026"
          }
      ]
  },
  // Édition du 30 novembre 2026 : trois actus sans vidéo officielle dédiée au
  // jour publié. Le registre le dit au lieu de laisser un bloc vide — la règle
  // reste la même que pour les éditions précédentes (studio ou diffuseur seul).
  "dawn-of-war-4-acces-anticipe-30-novembre": {
      "label": "DAWN OF WAR IV",
      "meta": "DEEP SILVER / KING ART",
      "credit": "Visuel officiel de Warhammer 40 000: Dawn of War IV publié par Deep Silver. © Games Workshop / Deep Silver. Illustration promotionnelle, pas une capture de notre rédaction.",
      "items": [],
      "pending": "La bande-annonce de la Commander Edition a été publiée par Deep Silver et PLAION le 23 novembre 2026, avant cette édition. Cet article porte sur le jour du déverrouillage, le 30 novembre, et aucune vidéo officielle dédiée à ce jour n’a été vérifiée pour intégration : le billet de l’éditeur, lié en source, donne les heures de sortie."
  },
  "cinema/super-mario-galaxy-movie-netflix-30-novembre": {
      "label": "SUPER MARIO GALAXY",
      "meta": "NETFLIX · NINTENDO / ILLUMINATION",
      "credit": "Affiche officielle de The Super Mario Galaxy Movie, Nintendo et Illumination. © Nintendo / Illumination Entertainment. Image promotionnelle, pas une capture de notre rédaction.",
      "items": [],
      "pending": "Les bandes-annonces du film ont été publiées pour sa sortie en salles en avril 2026, pas pour cette date de diffusion : la page Netflix liée en source est le document qui compte ici. Les reprises sur d’autres chaînes ne sont pas des documents du diffuseur et ne sont pas intégrées."
  },
  "tech/cirg-cryptography-incident-review-group-30-novembre": {
      "label": "CIRG",
      "meta": "CRYPTOGRAPHY INCIDENT REVIEW GROUP",
      "credit": "Reproduction du texte affiché sur cirg.org le 30 novembre 2026, remise en page par notre rédaction. © Cryptography Incident Review Group. Ce n’est pas une capture d’écran.",
      "items": [],
      "pending": "Le groupe n’a publié ni vidéo ni déclaration : sa page « Statements » ne porte qu’une entrée annoncée. Le site lié en source est le seul document officiel, et les messages qui ont relayé le lien ne viennent pas du groupe."
  },
  // Édition du 1er décembre 2026 : deux vidéos officielles (studio / diffuseur)
  // et une actu tech sans vidéo dédiée — l'absence est dite, pas devinée.
  "gears-of-war-e-day-saison-2-legacy-1-decembre": {
      "label": "GEARS E-DAY",
      "meta": "THE COALITION · SAISON 2",
      "credit": "Miniature et bande-annonce officielles : Gears of War, « Gears of War: E-Day | Season 2 Trailer », publiée le 30 novembre 2026 sur la chaîne du studio. © Microsoft. Illustration promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "WpXb1PjTTxA",
              "kind": "trailer",
              "title": "Gears of War: E-Day | Season 2 Trailer",
              "channel": "Gears of War",
              "note": "Bande-annonce de saison publiée par la chaîne officielle du studio le 30 novembre 2026, la veille du lancement : elle présente « Legacy », ses quatre personnages et ses cartes, et n'est pas du jeu capturé par notre rédaction.",
              "verified": "01.12.2026"
          }
      ]
  },
  "cinema/trinity-netflix-1-decembre": {
      "label": "TRINITY",
      "meta": "NETFLIX · JED MERCURIO",
      "credit": "Miniature et bande-annonce officielles : Netflix, « Trinity | Official Trailer | Netflix », publiée le 4 novembre 2026. © Netflix / 20th Television. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "oMeVvhr7GZw",
              "kind": "trailer",
              "title": "Trinity | Official Trailer | Netflix",
              "channel": "Netflix",
              "note": "Bande-annonce officielle de la série publiée par Netflix le 4 novembre 2026 : elle annonce à l'écran la sortie du 1er décembre, et n'est pas un extrait d'épisode vu par notre rédaction.",
              "verified": "01.12.2026"
          }
      ]
  },
  "tech/nvidia-nemotron-4-super-1-decembre": {
      "label": "NEMOTRON 4",
      "meta": "NVIDIA · MODÈLES OUVERTS",
      "credit": "Visuel officiel « NVIDIA Nemotron 4 » diffusé à GTC Washington le 1er décembre 2026. © NVIDIA. Illustration promotionnelle, pas une capture de notre rédaction.",
      "items": [],
      "pending": "NVIDIA n'a pas publié de vidéo autonome dédiée à cette annonce que nous ayons pu vérifier sur sa propre chaîne : le discours de GTC et les extraits repris par d'autres chaînes ne sont pas des documents distincts du communiqué lié en source, et ils ne sont pas intégrés ici."
  },
  // Édition du 2 décembre 2026 : deux vidéos officielles (Rockstar Games,
  // Ubisoft, The Game Awards, Netflix) et une actu tech sans vidéo dédiée.
  "gta-6-time-meilleur-jeu-2026-2-decembre": {
      "label": "GTA VI",
      "meta": "ROCKSTAR GAMES · CLASSEMENT TIME",
      "credit": "Illustration officielle de Grand Theft Auto VI publiée par Rockstar Games. © Rockstar Games. Illustration promotionnelle, pas une capture de notre rédaction.",
      "items": [],
      "pending": "Aucune vidéo officielle dédiée au classement TIME n’a été vérifiée. L’illustration officielle GTA VI accompagne l’article ; le trailer de lancement n’est pas présenté comme la vidéo du classement."
  },
  "game-awards-players-voice-ps-blog-votes-2-decembre": {
      "label": "GAME AWARDS",
      "meta": "PLAYERS’ VOICE · PS BLOG",
      "credit": "Miniature et vidéo officielles : The Game Awards, « The Game Awards: 2026 Players’ Voice: Round 1 Nominees », publiée le 30 novembre 2026 sur la chaîne thegameawards. © The Game Awards. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "AT65e1odLKU",
              "kind": "presentation",
              "title": "The Game Awards: 2026 Players' Voice: Round 1 Nominees",
              "channel": "The Game Awards",
              "note": "Vidéo de révélation des trente nommés du premier tour, publiée le 30 novembre 2026 par la chaîne officielle de la cérémonie : elle liste les jeux soumis au vote, elle n’annonce pas les qualifiés du deuxième tour.",
              "verified": "02.12.2026"
          }
      ]
  },
  "rayman-legends-retold-horaires-3-decembre": {
      "label": "RAYMAN LEGENDS RETOLD",
      "meta": "UBISOFT MONTPELLIER",
      "credit": "Miniature et bande-annonce officielles : Ubisoft, « Rayman Legends Retold - Story Trailer », publiée le 25 novembre 2026 sur la chaîne de l’éditeur. © Ubisoft Entertainment. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "hXLrSLQVv9w",
              "kind": "trailer",
              "title": "Rayman Legends Retold - Story Trailer",
              "channel": "Ubisoft",
              "note": "Bande-annonce d’histoire publiée le 25 novembre 2026 par Ubisoft, qui annonce elle-même la sortie du 3 décembre : elle présente le récit et les personnages, et ne détaille pas les horaires de déblocage.",
              "verified": "02.12.2026"
          }
      ]
  },
  "cinema/in-a-holidaze-netflix-2-decembre": {
      "label": "IN A HOLIDAZE",
      "meta": "NETFLIX · TIFFANY PAULSEN",
      "credit": "Miniature et bande-annonce officielles : Netflix, « In a Holidaze | Official Trailer | Netflix », publiée le 15 octobre 2026 sur la chaîne du diffuseur. © Netflix. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "5f1H5Rk9l4o",
              "kind": "trailer",
              "title": "In a Holidaze | Official Trailer | Netflix",
              "channel": "Netflix",
              "note": "Bande-annonce officielle publiée le 15 octobre 2026 par Netflix, qui annonce la mise en ligne du 2 décembre : elle illustre le film, elle n’en est pas un extrait vu par notre rédaction.",
              "verified": "02.12.2026"
          }
      ]
  },
  "dawn-of-war-4-lancement-3-decembre": {
      "label": "DAWN OF WAR IV",
      "meta": "KING ART GAMES · DEEP SILVER",
      "credit": "Miniature et bande-annonce officielles : Dawn of War IV, « Warhammer 40,000: Dawn of War IV - Launch Trailer », publiée le 30 novembre 2026 sur la chaîne officielle du jeu. © Games Workshop / Deep Silver. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "ynETTaSm3Sg",
              "kind": "trailer",
              "title": "Warhammer 40,000: Dawn of War IV - Launch Trailer",
              "channel": "Dawn of War IV",
              "note": "Bande-annonce de lancement publiée le 30 novembre 2026 par la chaîne officielle du jeu : elle annonce la sortie mondiale du 3 décembre et l’accès anticipé de la Commander Edition, sans montrer de séquence jouée par notre rédaction.",
              "verified": "03.12.2026"
          }
      ]
  },
  "xenoblade-chronicles-3-switch-2-edition-3-decembre": {
      "label": "XENOBLADE 3",
      "meta": "NINTENDO · SWITCH 2",
      "credit": "Miniature et vidéo officielles : Nintendo of America, « Xenoblade Chronicles 3 – Nintendo Switch 2 Edition – Overview Trailer », publiée le 26 novembre 2026. © Nintendo / MONOLITHSOFT. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "2ohfoM2k4dI",
              "kind": "presentation",
              "title": "Xenoblade Chronicles 3 – Nintendo Switch 2 Edition – Overview Trailer",
              "channel": "Nintendo of America",
              "note": "Vidéo de présentation publiée le 26 novembre 2026 par la chaîne officielle de Nintendo : elle détaille les ajouts de l’édition Switch 2 et confirme la date du 3 décembre. C’est une présentation de l’éditeur, pas une prise en main.",
              "verified": "03.12.2026"
          }
      ]
  },
  "marvels-iron-man-trailer-reveal-3-decembre": {
      "label": "MARVEL’S IRON MAN",
      "meta": "EA MOTIVE · RÉVÉLATION",
      "credit": "Key art officielle de Marvel’s Iron Man publiée par le compte officiel du jeu et EA Motive le 2 décembre 2026. © Marvel / Electronic Arts. Aucune vidéo n’est intégrée : le trailer de révélation était diffusé le 3 décembre à 17 h (heure de Paris), après la rédaction de cet article.",
      "items": [],
      "pending": "Le trailer de révélation de Marvel’s Iron Man était annoncé pour le 3 décembre 2026 à 8 h PT, soit 17 h à Paris. Nous n’avons pas pu vérifier sa publication sur une chaîne officielle au moment d’écrire ces lignes : la key art et le teaser du 2 décembre sont donc cités en source, sans lecteur intégré."
  },
  "cinema/orgueil-et-prejuges-netflix-3-decembre": {
      "label": "ORGUEIL ET PRÉJUGÉS",
      "meta": "NETFLIX · DOLLY ALDERTON",
      "credit": "Miniature et bande-annonce officielles : Netflix, « Pride and Prejudice | Official Trailer | Netflix », publiée le 28 octobre 2026 sur la chaîne du diffuseur. © Netflix. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "KuRYRhP6kag",
              "kind": "trailer",
              "title": "Pride and Prejudice | Official Trailer | Netflix",
              "channel": "Netflix",
              "note": "Bande-annonce officielle publiée le 28 octobre 2026 par Netflix, qui annonce la mise en ligne du 3 décembre : elle présente la série et ses personnages, elle n’en est pas un extrait.",
              "verified": "03.12.2026"
          }
      ]
  },
  "tech/cellgemma-deepmind-1-decembre": {
      "label": "CELLGEMMA",
      "meta": "GOOGLE DEEPMIND · MODÈLE OUVERT",
      "credit": "Schéma officiel de CellGemma publié par Google DeepMind le 1er décembre 2026. © Google. Figure du fournisseur, pas un résultat de notre rédaction.",
      "items": [],
      "pending": "Google accompagne son billet de deux animations internes, hébergées sur son propre stockage : ce ne sont pas des vidéos publiées sur une chaîne officielle et nous ne les intégrons pas comme lecteur. Les schémas et le rapport technique liés en source portent les résultats cités dans l’article."
  },

  // ---- Édition du 4 décembre 2026 ------------------------------------------
  "halo-methodical-games-4-decembre": {
      "label": "HALO",
      "meta": "ACTIVISION · METHODICAL GAMES",
      "credit": "Visuel officiel de l’annonce publié par Activision le 3 décembre 2026. © Activision / Microsoft. Illustration promotionnelle, pas une capture de notre rédaction.",
      "items": [],
      "pending": "L’annonce d’Activision est un communiqué : il ne contient ni bande-annonce, ni extrait, ni image de jeu. Les seules vidéos qui circulent sur le prochain Halo sont des reprises de commentaire, et nous ne les intégrons pas à la place d’une vidéo du studio. Le billet officiel lié en source porte les deux citations citées dans l’article."
  },
  "divinity-most-wanted-pc-gaming-show-4-decembre": {
      "label": "DIVINITY",
      "meta": "LARIAN STUDIOS · PC GAMING SHOW",
      "credit": "Miniature et bande-annonce officielles : Larian Studios, « Divinity - Cinematic Announcement Trailer », publiée sur la chaîne du studio. © Larian Studios. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "VxzyVeAG00w",
              "kind": "trailer",
              "title": "Divinity - Cinematic Announcement Trailer",
              "channel": "Larian Studios",
              "note": "Bande-annonce cinématique officielle, liée depuis la page divinity.com et publiée par la chaîne Larian Studios : elle présente l’univers et le ton du jeu, sans séquence jouée. C’est un trailer d’annonce, pas une démonstration de gameplay.",
              "verified": "04.12.2026"
          }
      ]
  },
  "monster-hunter-wilds-switch-2-4-decembre": {
      "label": "MONSTER HUNTER WILDS",
      "meta": "CAPCOM · NINTENDO SWITCH 2",
      "credit": "Miniature et bande-annonce officielles : Monster Hunter, « Monster Hunter Wilds - Nintendo Switch 2 Launch Trailer », publiée sur la chaîne officielle du jeu. © CAPCOM. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "HV5Q0Bkyukw",
              "kind": "trailer",
              "title": "Monster Hunter Wilds - Nintendo Switch 2 Launch Trailer",
              "channel": "Monster Hunter",
              "note": "Bande-annonce de lancement de la version Nintendo Switch 2, mise en avant par la page officielle du jeu chez Capcom : elle illustre la sortie du 4 décembre, et non une prise en main par notre rédaction.",
              "verified": "04.12.2026"
          }
      ]
  },
  // ---- Édition du 8 décembre 2026 ------------------------------------------
  "dragonwilds-luminance-8-decembre": {
      "label": "RUNESCAPE: DRAGONWILDS · LUMINANCE",
      "meta": "JAGEX · MISE À JOUR GRATUITE",
      "credit": "Miniature et bande-annonce officielles : RuneScape: Dragonwilds, « Luminance Gameplay Trailer | Releasing December 8 », publiée le 7 décembre 2026 sur la chaîne officielle du jeu. © Jagex Ltd. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "ROqApD00Zak",
              "kind": "trailer",
              "title": "Luminance Gameplay Trailer | Releasing December 8",
              "channel": "RuneScape: Dragonwilds",
              "note": "Bande-annonce de gameplay publiée le 7 décembre 2026 par la chaîne officielle du jeu : elle montre Disgleiried, l’Elven Outpost et le kit de construction elfique, et annonce la sortie du 8 décembre, sans séquence jouée par notre rédaction.",
              "verified": "08.12.2026"
          },
          {
              "id": "eriuXTZAwjA",
              "kind": "trailer",
              "title": "RuneScape: Dragonwilds - Luminance World Trailer",
              "channel": "RuneScape: Dragonwilds",
              "note": "Bande-annonce de monde publiée le 28 novembre 2026 par la même chaîne officielle : plus courte, elle présente le ton et les paysages de Luminance avant la sortie.",
              "verified": "08.12.2026"
          }
      ]
  },
  "minecraft-deep-freeze-8-decembre": {
      "label": "MINECRAFT · THE DEEP FREEZE",
      "meta": "MOJANG STUDIOS · GAME DROP",
      "items": [],
      "credit": "Visuel officiel de The Deep Freeze publié par Mojang Studios le 4 décembre 2026 sur minecraft.net. © Mojang Studios / Microsoft. Illustration promotionnelle, pas une capture de notre rédaction.",
      "pending": "Aucune bande-annonce YouTube officielle de The Deep Freeze n’a été vérifiée à ce jour : Mojang a illustré l’annonce par un article et un visuel, pas par un trailer dédié. Le format court publié par la chaîne officielle du jeu n’est pas intégré, faute de contrôle suffisant le jour de la publication."
  },
  "vr-games-showcase-hiver-2026": {
      "label": "VR GAMES SHOWCASE · HIVER 2026",
      "meta": "ÉDITION DU 8 DÉCEMBRE · 11 H PT",
      "credit": "Miniature et bande-annonce officielles : VR Games Showcase, « VR Games Showcase December 2026 Announcement Trailer | December 8, 2026, 11 AM PT », publiée le 2 décembre 2026 sur la chaîne officielle de l’événement. © VR Games Showcase. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "14EU2QlDNPs",
              "kind": "trailer",
              "title": "VR Games Showcase December 2026 Announcement Trailer | December 8, 2026, 11 AM PT",
              "channel": "VR Games Showcase",
              "note": "Bande-annonce d’annonce publiée le 2 décembre 2026 par la chaîne officielle de l’événement : elle donne la date, l’heure et l’affiche de l’édition d’hiver, sans séquence capturée par notre rédaction.",
              "verified": "08.12.2026"
          }
      ]
  },
  "cinema/only-murders-in-london-saison-6-8-decembre": {
      "label": "ONLY MURDERS IN LONDON · SAISON 6",
      "meta": "HULU / DISNEY+ · BANDE-ANNONCE",
      "credit": "Miniature et bande-annonce officielles : Hulu, « Only Murders in London | Official Trailer | Hulu », publiée le 17 novembre 2026 sur la chaîne officielle du diffuseur américain. © 2026 Disney and its related entities. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "Pqb80zv19V4",
              "kind": "trailer",
              "title": "Only Murders in London | Official Trailer | Hulu",
              "channel": "Hulu",
              "note": "Bande-annonce officielle publiée le 17 novembre 2026 par Hulu, le diffuseur américain : elle annonce la première du 8 décembre et montre le trio à Londres, sans extrait de notre rédaction.",
              "verified": "08.12.2026"
          },
          {
              "id": "WTfQ_bbUelQ",
              "kind": "trailer",
              "title": "Only Murders In London | Official Trailer | Disney+",
              "channel": "Disney Plus UK",
              "note": "Même bande-annonce publiée le 17 novembre 2026 par Disney+ Royaume-Uni, pour la diffusion internationale : c’est celle que cite le communiqué de presse britannique.",
              "verified": "08.12.2026"
          }
      ]
  },
  "tech/contexte-interoperable-agents-7-decembre": {
      "label": "INTEROPERABLE CONTEXT",
      "meta": "NOTION · OPENAI · MICROSOFT · NVIDIA",
      "items": [],
      "credit": "Illustration éditoriale Let’s Play réalisée pour cet article, dans la charte du site. Aucun visuel fourni par les signataires de la lettre n’est utilisé.",
      "pending": "Aucune vidéo officielle n’accompagne la lettre du 7 décembre 2026 : les quatre signataires ont publié un texte, sans trailer ni captation. L’annonce est donc illustrée par un schéma éditorial, pas par une démonstration."
  },
  // ---- Édition du 7 décembre 2026 ------------------------------------------
  "coral-island-switch-2-7-decembre": {
      "label": "CORAL ISLAND",
      "meta": "STAIRWAY GAMES · NINTENDO SWITCH 2",
      "credit": "Miniature et bande-annonce officielles : Coral Island, « Coral Island – Nintendo Switch 2 & Update 1.4: Kids Grow Up | Release Date Trailer », publiée le 19 novembre 2026 sur la chaîne officielle du jeu. © Stairway Games. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "Z4V4VGgS7_c",
              "kind": "trailer",
              "title": "Coral Island – Nintendo Switch 2 & Update 1.4: Kids Grow Up | Release Date Trailer",
              "channel": "Coral Island",
              "note": "Bande-annonce de date publiée le 19 novembre 2026 par la chaîne officielle du jeu : elle annonce la sortie Switch 2 du 7 décembre et détaille la mise à jour 1.4, sans séquence jouée par notre rédaction.",
              "verified": "07.12.2026"
          }
      ]
  },
  "darktide-sisters-novitiate-7-decembre": {
      "label": "DARKTIDE",
      "meta": "FATSHARK · SISTERS NOVITIATE",
      "credit": "Miniature et vidéo officielles : Fatshark, « Sisters Tomorrow | Warhammer 40,000: Darktide », publiée le 6 décembre 2026 sur la chaîne officielle du studio. © Games Workshop / Fatshark. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "APdPS0Tgbvg",
              "kind": "teaser",
              "title": "Sisters Tomorrow | Warhammer 40,000: Darktide",
              "channel": "Fatshark",
              "note": "Format court publié le 6 décembre 2026 par la chaîne officielle de Fatshark, la veille de la sortie : il annonce l’arrivée de la classe sans montrer de gameplay commenté par notre rédaction.",
              "verified": "07.12.2026"
          },
          {
              "id": "_K8t6VQMM6o",
              "kind": "presentation",
              "title": "Warhammer 40,000: Darktide - Sisters Novitiate | Class Reveal Trailer",
              "channel": "Fatshark",
              "note": "Bande-annonce de révélation de la classe, publiée le 12 novembre 2026 par Fatshark : elle présente les Sisters Novitiate en images et annonce la date du 7 décembre, sans prise en main.",
              "verified": "07.12.2026"
          }
      ]
  },
  "cinema/spider-man-beyond-the-spider-verse-bande-annonce-7-decembre": {
      "label": "SPIDER-MAN: BEYOND THE SPIDER-VERSE",
      "meta": "SONY PICTURES ANIMATION · BANDE-ANNONCE",
      "credit": "Miniature et bande-annonce officielles : Sony Pictures Entertainment, « Spider-Man: Beyond the Spider-Verse – Official Trailer », publiée le 7 décembre 2026. © Sony Pictures Animation / Marvel. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "pDFKv81BxFU",
              "kind": "trailer",
              "title": "Spider-Man: Beyond the Spider-Verse – Official Trailer",
              "channel": "Sony Pictures Entertainment",
              "note": "Bande-annonce officielle de 3 min 02 mise en ligne le 7 décembre 2026 par le distributeur : elle annonce la sortie du 18 juin 2027 et pose le choix de Miles Morales face à la Spider Society, sans extrait de notre rédaction.",
              "verified": "07.12.2026"
          },
          {
              "id": "mhqmZsCiAEA",
              "kind": "trailer",
              "title": "Spider-Man: Beyond the Spider-Verse – Official Trailer",
              "channel": "Marvel Entertainment",
              "note": "Même bande-annonce republiée le 7 décembre 2026 par la chaîne officielle de Marvel Entertainment, en version courte de 2 min 45.",
              "verified": "07.12.2026"
          }
      ]
  },
  // ---- Édition du 6 décembre 2026 ------------------------------------------
  "fortnite-infinite-nouvelle-ere-6-decembre": {
      "label": "FORTNITE INFINITE",
      "meta": "EPIC GAMES · SAISON 1",
      "credit": "Miniature et bande-annonce officielles : Fortnite, « Fortnite Infinite | Official Launch Trailer », publiée sur la chaîne officielle du jeu le 5 décembre 2026. © Epic Games. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "pPCOSEjlSkg",
              "kind": "trailer",
              "title": "Fortnite Infinite | Official Launch Trailer",
              "channel": "Fortnite",
              "note": "Bande-annonce de lancement de la saison 1, mise en ligne le 5 décembre 2026 sur la chaîne officielle Fortnite : elle montre le passage d’un vainqueur de Battle Royale en Infinite, sans séquence jouée par notre rédaction.",
              "verified": "06.12.2026"
          }
      ]
  },
  "path-of-exile-2-1-0-11-decembre-6-decembre": {
      "label": "PATH OF EXILE 2",
      "meta": "GRINDING GEAR GAMES · VERSION 1.0",
      "credit": "Miniature et bande-annonce officielles : Path of Exile, « Path of Exile 2: Conquerors of Wraeclast Trailer », publiée sur la chaîne officielle du studio le 6 novembre 2026. © Grinding Gear Games. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "NVLdP41VBfk",
              "kind": "trailer",
              "title": "Path of Exile 2: Conquerors of Wraeclast Trailer",
              "channel": "Path of Exile",
              "note": "Bande-annonce de la ligue Conquerors of Wraeclast, publiée le 6 novembre 2026 sur la chaîne officielle du studio : elle annonce la sortie gratuite du 11 décembre et illustre la campagne d’armées et de sièges, sans séquence jouée par notre rédaction.",
              "verified": "06.12.2026"
          }
      ]
  },
  "playstation-link-accessoires-tiers-6-decembre": {
      "label": "PLAYSTATION LINK",
      "meta": "SONY INTERACTIVE ENTERTAINMENT · ACCESSOIRES",
      "credit": "Miniature et vidéo officielles : PlayStation, « PlayStation Link Innovation Story », publiée sur la chaîne officielle PlayStation le 3 décembre 2026. © Sony Interactive Entertainment. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "_-U_qovdJiY",
              "kind": "presentation",
              "title": "PlayStation Link Innovation Story",
              "channel": "PlayStation",
              "note": "Film de présentation publié le 3 décembre 2026 sur la chaîne officielle PlayStation : SIE et ses partenaires y expliquent la technologie PlayStation Link et son arrivée chez Audeze, Backbone, JBL, Nacon, Razer et Turtle Beach, sans démonstration faite par notre rédaction.",
              "verified": "06.12.2026"
          }
      ]
  },
  "cinema/spider-man-beyond-the-spider-verse-teaser-6-decembre": {
      "label": "SPIDER-MAN: BEYOND THE SPIDER-VERSE",
      "meta": "SONY PICTURES ANIMATION · TEASER",
      "credit": "Miniature et teaser officiels : Sony Pictures Entertainment, « Spider-Man: Beyond the Spider-Verse - Location Found », publié le 4 décembre 2026. © Sony Pictures Animation / Marvel. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "ngJNVurxa7Y",
              "kind": "teaser",
              "title": "Spider-Man: Beyond the Spider-Verse - Location Found",
              "channel": "Sony Pictures Entertainment",
              "note": "Teaser de 27 secondes mis en ligne le 4 décembre 2026 par le distributeur : il annonce la sortie du 18 juin 2027 et pose le duel entre Miles Morales et le Prowler, sans extrait de notre rédaction.",
              "verified": "06.12.2026"
          }
      ]
  },
  // ---- Édition du 5 décembre 2026 ------------------------------------------
  "wolverine-maj-decembre-5-decembre": {
      "label": "MARVEL’S WOLVERINE",
      "meta": "INSOMNIAC GAMES · MISE À JOUR",
      "credit": "Visuel officiel de Marvel’s Wolverine publié par Insomniac Games. © Sony Interactive Entertainment / Marvel. Illustration promotionnelle, pas une capture de notre rédaction.",
      "items": [],
      "pending": "Le billet du PlayStation Blog qui détaille la mise à jour du 4 décembre ne contient aucune bande-annonce : il décrit le mode mort permanente et les Nightmare Trials en texte et en images. Les vidéos qui circulent sur ces modes viennent de créateurs, pas d’Insomniac, et nous ne les intégrons pas à la place d’une vidéo du studio."
  },
  "wholesome-snack-2026-recapitulatif-5-decembre": {
      "label": "WHOLESOME SNACK",
      "meta": "WHOLESOME GAMES · ÉDITION 2026",
      "credit": "Visuel officiel et rediffusion : Wholesome Games, « Wholesome Snack 2026 », diffusée le 5 décembre 2026 sur la chaîne de l’organisation. © Wholesome Games. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "ZjszXAWjBTY",
              "kind": "presentation",
              "title": "Wholesome Snack 2026",
              "channel": "Wholesome Games",
              "note": "Rediffusion intégrale de l’émission du 5 décembre 2026, mise en ligne par Wholesome Games sur sa propre chaîne : elle enchaîne les bandes-annonces des jeux cités dans l’article. C’est une émission, pas une démonstration jouée par notre rédaction.",
              "verified": "05.12.2026"
          }
      ]
  },
  "talos-principle-3-date-11-mars-2027-5-decembre": {
      "label": "THE TALOS PRINCIPLE 3",
      "meta": "CROTEAM · DEVOLVER DIGITAL",
      "credit": "Miniature et bande-annonce officielles : DevolverDigital, « The Talos Principle 3 Release Date Trailer | Coming March 11, 2027 », publiée le 3 décembre 2026. © Croteam / Devolver Digital. Vidéo promotionnelle, pas une capture de notre rédaction.",
      "items": [
          {
              "id": "NY58OBiBdEY",
              "kind": "trailer",
              "title": "The Talos Principle 3 Release Date Trailer | Coming March 11, 2027 | PC, PS5, Xbox Series X|S",
              "channel": "DevolverDigital",
              "note": "Bande-annonce de date officielle, publiée sur la chaîne de l’éditeur le 3 décembre 2026 : elle annonce la sortie du 11 mars 2027 et montre les environnements du jeu, sans séquence jouée par notre rédaction.",
              "verified": "05.12.2026"
          }
      ]
  },
  "cinema/gift-netflix-serie-coreenne-5-decembre": {
      "label": "GIFT",
      "meta": "NETFLIX · SÉRIE CORÉENNE",
      "credit": "Visuel officiel de la série Gift publié par Netflix. © Netflix / tvN. Image promotionnelle, pas une capture de notre rédaction.",
      "items": [],
      "pending": "La fiche officielle de Netflix héberge un teaser de 36 secondes et une bande-annonce de 41 secondes, mais ils ne sont pas publiés sur une chaîne YouTube que nous pouvons citer comme source : nous renvoyons à la fiche liée en source, où les deux vidéos sont disponibles. Aucune reprise par un agrégateur ne les remplace ici."
  },
  "cinema/les-brises-de-decembre-netflix-4-decembre": {
      "label": "LES BRISES DE DÉCEMBRE",
      "meta": "NETFLIX · MARVEL MORENO",
      "credit": "Visuel officiel de la série publié par Netflix. © Netflix / Dynamo. Image promotionnelle, pas une capture de notre rédaction.",
      "items": [],
      "pending": "La bande-annonce officielle existe, mais elle est publiée par Netflix Latinoamérica, un compte régional que nous n’intégrons pas comme lecteur : nous renvoyons à la fiche officielle liée en source, où le trailer est disponible. Aucune reprise par un agrégateur ne le remplace ici."
  },
  // ---- Édition du mercredi 16.12.2026 --------------------------------------
  // Chaque vidéo a été contrôlée sur YouTube et, pour Dune, sur le site du film.
  'haul-yeah-sortie-16-decembre': {
    label: 'HAUL YEAH!',
    meta: 'MOONJUMP · SORTIE DU JEU',
    credit: 'Miniature et bande-annonce officielles : Moonjump, « Haul Yeah! | Official Gameplay Trailer — Load It. Strap It. Drive It. », publiée par le développeur sur sa chaîne YouTube. © Moonjump. Vidéo promotionnelle, pas une capture de notre rédaction.',
    items: [{
      id: 'OED7YBF5Qa4', kind: 'trailer',
      title: 'Haul Yeah! | Official Gameplay Trailer — Load It. Strap It. Drive It.',
      channel: 'Moonjump',
      note: 'Bande-annonce de gameplay publiée par Moonjump, le développeur du jeu. La description renvoie vers sa page officielle et la fiche Steam de Haul Yeah!.',
      verified: '16.12.2026',
    }],
  },
  'xbox-sorties-16-decembre-dancin-divas-roll-in-paradise': {
    label: 'SORTIES XBOX', items: [],
    pending: 'Aucun upload YouTube de la chaîne officielle d’Eastasiasoft n’a été vérifié pour Dancin’ Divas. Une vidéo animée liée au jeu est publiée par son créateur invité, mais nous ne la présentons pas comme une vidéo du canal officiel. Nous n’avons trouvé aucune vidéo fiable pour Roll in Paradise ; les deux sorties restent illustrées par le visuel éditorial.',
  },
  'cinema/give-me-some-sugah-sortie-netflix-16-decembre': {
    label: 'GIVE ME SOME SUGAH',
    meta: 'NETFLIX · BANDE-ANNONCE OFFICIELLE',
    credit: 'Miniature et bande-annonce officielles : Netflix, « GIVE ME SOME SUGAH | Official Trailer | Netflix », publiée sur la chaîne du diffuseur le 16 novembre 2026. © Netflix. Vidéo promotionnelle, pas une capture de notre rédaction.',
    items: [{
      id: 'tLdpJLVaVRQ', kind: 'trailer',
      title: 'GIVE ME SOME SUGAH | Official Trailer | Netflix',
      channel: 'Netflix',
      note: 'Bande-annonce publiée par Netflix le 16 novembre : la description confirme la distribution, les producteurs et la mise en ligne du film le 16 décembre.',
      verified: '16.12.2026',
    }],
  },
  'cinema/dune-part-three-sortie-internationale-16-decembre': {
    label: 'DUNE: PART THREE',
    meta: 'WARNER BROS. · BANDE-ANNONCE OFFICIELLE',
    credit: 'Miniature et bande-annonce officielles : Warner Bros., « Dune: Part Three | Official Trailer », publiée sur la chaîne du distributeur et liée depuis le site officiel du film. © Warner Bros. Pictures / Legendary Pictures. Vidéo promotionnelle, pas une capture de notre rédaction.',
    items: [{
      id: 'NdvqHc56lE0', kind: 'trailer',
      title: 'Dune: Part Three | Official Trailer',
      channel: 'Warner Bros.',
      note: 'Bande-annonce officielle de Warner Bros., également référencée dans la rubrique vidéos du site du film. Sa description confirme le début de la sortie internationale le 16 décembre.',
      verified: '16.12.2026',
    }],
  },

};

/**
 * Entrée brute d'un article (ou null) : `items` pour les vidéos publiées,
 * `pending` quand le distributeur n'a encore rien montré.
 *
 * @param {string} key identifiant d'article (ex. `cinema/werwulf-trailer-eggers`)
 */
export function getArticleTrailerEntry(key) {
  return (key && articleTrailers[key]) || null;
}

/**
 * Traduction éditoriale d'une entrée vidéo — note sous le lecteur, crédit,
 * texte d'absence de vidéo. Ces phrases sont rédigées en français dans ce
 * registre ; elles sont traduites à part, par le même pipeline que les
 * articles (`src/news/localized/<lang>/media/`), et rattachées ici par
 * `registerTrailerTranslations()` au chargement de la langue.
 */
const trailerTranslations = new Map();

/** Enregistre les traductions d'une langue (`{ 'cinema/slug': { credit, ... } }`). */
export function registerTrailerTranslations(lang, map) {
  if (!lang || !map || typeof map !== 'object') return;
  const bucket = trailerTranslations.get(lang) || new Map();
  for (const [key, value] of Object.entries(map)) bucket.set(articleKeyOf(key), value);
  trailerTranslations.set(lang, bucket);
}

/** Traduction enregistrée pour une entrée, ou null. */
export function getTrailerTranslation(key, lang) {
  if (!key || !lang) return null;
  return trailerTranslations.get(lang)?.get(articleKeyOf(key)) || null;
}

/**
 * Lecteur d'un article : `{ label, meta, items, credit }` ou null s'il n'y a
 * rien à projeter. C'est ce que rend `ArticleTrailer` dans le corps de
 * l'article.
 *
 * @param {string} key identifiant d'article
 */
export function getArticleTrailers(key) {
  const entry = getArticleTrailerEntry(key);
  if (!entry || !entry.items?.length) return null;
  return entry;
}

/**
 * Mention « aucune bande-annonce » d'un article, ou null.
 *
 * @param {string} key identifiant d'article
 */
export function getArticleTrailerPending(key) {
  const entry = getArticleTrailerEntry(key);
  return entry && !entry.items?.length ? entry.pending || null : null;
}

/** Clé d'article d'une route du hub (`/news/cinema/<slug>` → `cinema/<slug>`). */
const articleKeyOf = (routeOrKey) =>
  routeOrKey ? String(routeOrKey).replace(/^\/news\//, '') : '';

/**
 * Pastille affichée sur les cartes du hub cinéma : le libellé de la première
 * vidéo de l'article (« BANDE-ANNONCE », « TEASER »…), ou null si l'article
 * n'a aucune vidéo officielle à proposer.
 *
 * @param {string} routeOrKey route de la carte (ex. `/news/cinema/marvel-doctor-doom`)
 *   ou identifiant d'article
 */
export function trailerFlagLabel(routeOrKey, media) {
  const trailers = getArticleTrailers(articleKeyOf(routeOrKey));
  if (!trailers) return null;
  const key = trailerKindKey(trailers.items[0].kind);
  return media?.[key] || trailerKindLabel(trailers.items[0].kind);
}

/**
 * Annonce au survol de la pastille du hub (« Bande-annonce officielle intégrée
 * à l'article »), ou null quand l'article n'a aucune vidéo officielle.
 *
 * @param {string} route route de la carte ou identifiant d'article
 */
export function trailerFlagTitle(routeOrKey, media) {
  const trailers = getArticleTrailers(articleKeyOf(routeOrKey));
  if (!trailers) return null;
  const kind = trailers.items[0].kind;
  return media?.[trailerHintKey(kind)] || KIND_HINTS[kind] || KIND_HINTS.trailer;
}

/**
 * Vidéo de tête d'un article — la première déclarée, celle dont la pastille
 * du hub reprend la nature — ou null si l'article n'a aucune vidéo officielle.
 * C'est elle que la carte de tête du flux `/news/gaming` projette dans son
 * cadre (src/pages/GamingNews.jsx), à la place du visuel de l'actu.
 *
 * @param {string} routeOrKey route de la carte (ex. `/news/gta-6-satire-monde-invente`)
 *   ou identifiant d'article
 * @returns {{id: string, kind: string, title: string, channel: string, note?: string}|null}
 */
export function leadTrailer(routeOrKey) {
  const trailers = getArticleTrailers(articleKeyOf(routeOrKey));
  return trailers ? trailers.items[0] : null;
}
