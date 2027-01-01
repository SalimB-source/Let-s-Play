import { articleTrailers } from '../articleTrailers.js';

// Video IDs come from the editorial registry of verified official channels.
const officialVideoIds = new Set(Object.values(articleTrailers).flatMap(entry =>
  (entry.items || []).filter(item => item.verified && item.channel).map(item => item.id)));

// Fail closed: a new publisher must be reviewed before its footer link is shown.
// Never infer official status from article copy, a label, or a lookalike hostname.
const officialDomains = [
  'playstation.com', 'xbox.com', 'microsoft.com', 'nintendo.com', 'about.fb.com',
  'rockstargames.com', 'sony.com', 'apple.com', 'google.com', 'blog.google',
  'deepmind.google', 'openai.com', 'nvidia.com', 'netflix.com',
  'koeitecmoamerica.com', 'merlinentertainments.biz', 'minecraft.net',
  'bandainamcoent.com', 'bandainamcoent.eu',
  // Official publisher/studio pages for the archived review screenshots:
  // Orbitals (Kepler), Resonance (Focus), and Wolverine (Sony Interactive).
  'kepler-interactive.com', 'focus-entmt.com', 'sonyinteractive.com',
  'thewitcher.com', 'remedygames.com', 'tgs.cesa.or.jp', 'callofduty.com',
  'research.google',
  // Figma product release notes and vendor help reviewed for 19 November.
  'figma.com',
  // Official Bethesda publisher news, verified on Slayers Club for the 16 November edition.
  'bethesda.net',
  'dropbox.com', 'press.disney.co.uk',
  'longcat.ai', 'st.com', 'lightyearfrontier.com',
  // Official The Game Awards site, verified for the 18 November 2026 edition
  // (nominees announced 17 November, ceremony 10 December).
  'thegameawards.com',
  // Unknown Worlds (Subnautica 2) and Anthropic engineering news, both reviewed
  // for the 28 November 2026 edition: studio post of 23 November, API migration
  // note of 25 November.
  'unknownworlds.com', 'anthropic.com',
  // Team Cherry (Hollow Knight: Silksong) et Neuralink, vérifiés pour l'édition
  // du 27 novembre 2026 : billet Cherry Time du 25 novembre, annonce de l'essai
  // LINK autorisé par la FDA le 25 novembre.
  'teamcherry.com.au', 'neuralink.com',
  // Algeria Game Awards (organisation Just Play It), relu pour l'édition du
  // 29 novembre 2026 : page de vote des nominés et billets d'organisation.
  'algeriagameawards.com',
  // Take-Two Interactive (éditeur de Rockstar Games), Electronic Arts et SEGA,
  // relus pour l'édition du 29 novembre 2026 : communiqué de résultats du
  // 20 novembre, billet « Update 0.33 » de skate. du 24 novembre, fiche et
  // entretien d'Alien: Isolation 2 chez SEGA.
  'take2games.com', 'ea.com', 'sega.com',
  // Deep Silver (éditeur de Warhammer 40,000: Dawn of War IV), relu pour
  // l'édition du 30 novembre 2026 : billet « Global Release Times » du
  // 24 novembre. Le groupe CIRG, lui, est cité par son site propre (cirg.org),
  // relu le 30 novembre : c'est l'organisation concernée, pas un média.
  'deepsilver.com', 'cirg.org',
  // Gears of War (The Coalition / Xbox Game Studios), relu pour l'édition du
  // 1er décembre 2026 : billet « Season 2: Legacy Begins Tomorrow » du
  // 30 novembre et chaîne officielle du studio pour la bande-annonce. NVIDIA,
  // déjà présent, l'est pour le communiqué de GTC Washington du 1er décembre.
  'gearsofwar.com',
  // Ubisoft (éditeur de Rayman Legends Retold), relu pour l'édition du
  // 2 décembre 2026 : page du jeu (date, plateformes, éditions, prix) et
  // chaîne officielle de l'éditeur pour la bande-annonce d'histoire du
  // 25 novembre. TIME reste un média : son article est cité en source, sans
  // lien de pied de page (le foot ne lie que les sources officielles).
  'ubisoft.com',
  // Epic Games, éditeur de Fortnite, relu pour l'édition du 6 décembre 2026 :
  // billet officiel « Fortnite Infinite: Victory Is Only the Beginning » du
  // 5 décembre, publié sur fortnite.com (le site de la franchise, section
  // actualités rédigée par l'éditeur, sans contenu utilisateur).
  'epicgames.com', 'fortnite.com',
  // Grinding Gear Games, développeur et éditeur de Path of Exile 2, relu pour
  // la même édition : page officielle de sortie du 1.0 (pathofexile2.com) et
  // chaîne YouTube officielle du studio pour la bande-annonce de la ligue.
  'pathofexile.com', 'pathofexile2.com', 'grindinggear.com',
  // Marvel (Marvel Studios / Sony Pictures Animation), relu pour l'édition du
  // 6 décembre 2026 : article et visuels officiels du teaser de « Spider-Man:
  // Beyond the Spider-Verse » publiés le 4 décembre sur marvel.com.
  'marvel.com',
  // VR Games Showcase, relu pour l'édition du 8 décembre 2026 : le site de
  // l'événement (édité par ses organisateurs) porte la page de l'édition
  // d'hiver — date, heure, jeux annoncés — et la chaîne officielle pour la
  // bande-annonce. Aucun contenu utilisateur.
  'vrgamesshowcase.com',
  // Interoperable Context, relu pour la même édition : le site porte la lettre
  // publique elle-même (texte des quatre signataires), pas un relais de presse.
  'interoperable-context.org',
  // Bonfire Studios, éditeur d'Arkheron, relu pour l'édition du 9 décembre
  // 2026 : le site du jeu porte la lettre d'adieu signée Rob Pardo (7 décembre)
  // et le détail de la mise à jour finale, sans contenu utilisateur.
  'arkheron.com',
  // Prime Video / Amazon, diffuseur de Maxton Hall, relu pour la même édition :
  // la page « Maxton Hall Season 3 on Prime Video » est éditée par le service
  // de presse d'Amazon (aboutamazon.com) — date, calendrier, distribution.
  'aboutamazon.com',
  // Anthropic, déjà présent pour la recherche : le journal des mises à jour du
  // modèle (claude.com) porte l'entrée du 8 décembre sur la politique d'usage et
  // les garde-fous cyber. Page produit, pas un blog tiers.
  'claude.com',
  // Level-5, éditeur de Professeur Layton, relu pour l'édition du 10 décembre
  // 2026 : le site japonais du jeu (layton.jp) est édité par le studio — date de
  // sortie, plateformes, prix et notes de mise à jour, sans contenu utilisateur.
  'layton.jp',
  // RedOctane Games, éditeur de Stage Tour, relu pour la même édition : le site
  // du jeu porte le communiqué de date du 25 août et les notes de lancement du
  // 3, 9 et 10 décembre. Boutique officielle de l'éditeur, pas un revendeur.
  'stagetour.com',
  // PUBG Esports (Krafton), organisateur du PGC, relu pour l'édition du
  // 13 décembre 2026 : les billets d'organisation portent le format, la
  // dotation et la liste des seize finalistes — site édité par l'organisateur,
  // sans contenu utilisateur.
  'pubgesports.com',
  // Elementa, éditeur de Silver Palace, relu pour la même édition : le site du
  // jeu (silverpalace.elementagames.com) porte la date, les plateformes et les
  // langues ; c'est une page produit, pas une boutique tierce.
  'elementagames.com',
  // Netflix (fiche de presse Tantara) est déjà couvert par « netflix.com » et
  // « about.netflix.com » : le service de presse du diffuseur est édité par lui.
  'about.netflix.com',
  // 14 décembre 2026 : la page officielle de la bêta ouverte d'Ascendance est
  // éditée par Capcom (horaires, quêtes, récompenses) ; les conditions
  // « Meta Terms for WhatsApp Business Platform » sont publiées par Meta, sur
  // son domaine légal — la clause 4.7 y est citée telle quelle ; la fiche
  // officielle de Focus Features porte le générique et l'accroche du film.
  'monsterhunter.com', 'facebook.com', 'focusfeatures.com',
  // Paramount Pictures (Sonic 4), relu pour l'édition du 14 décembre 2026 : la
  // page du film porte le synopsis, le générique et la date de sortie, et la
  // bande-annonce vient de la chaîne officielle du studio.
  'paramount.com',
  // Pocketpair's own news posts and the studio's Palworld announcements,
  // reviewed for the 15 December 2026 edition.
  'pocketpair.jp',
  // AI for All, portail officiel du programme sud-coréen, copiloté par le MSIT et NIPA.
  'ai4all.go.kr',
  // 20 décembre 2026 : le billet de recherche Meta annonçant Muse Glimmer 1.5 est
  // publié sur research.meta.ai (le laboratoire de recherche lui-même), avec les
  // poids et le moteur muse-inference cités en source. Billet technique, pas un
  // média tiers.
  'research.meta.ai',
  // 21 décembre 2026 : le site officiel de Wuthering Waves (Kuro Games) porte
  // les notes de version et de maintenance, éditées par le studio — page produit
  // et actualités, sans contenu utilisateur. Le billet de politique d'Anthropic
  // est déjà couvert par « anthropic.com ».
  'wutheringwaves.kurogames.com',
  // 22 décembre 2026 : le blog Windows Insider (blogs.windows.com) est le canal
  // officiel de Microsoft pour ses builds de test, et toei.co.jp le site
  // corporate de Toei, distributeur des films One Piece — deux sites d'éditeur,
  // sans contenu utilisateur. Xbox Wire et le PlayStation Blog sont déjà
  // couverts par « xbox.com » et « playstation.com ».
  'blogs.windows.com', 'toei.co.jp',
  // 23 décembre 2026 : thewaltdisneycompany.com est la salle de presse
  // corporate de Disney (annonces de box-office, sans contenu utilisateur), et
  // science.nasa.gov le site scientifique de la NASA, qui héberge les blogs
  // officiels de ses missions (dont Voyager, tenu par le JPL).
  'thewaltdisneycompany.com', 'science.nasa.gov',
  // 24 décembre 2026 : platinumgames.com est le site du studio PlatinumGames
  // (blog officiel édité par le studio, sans contenu utilisateur), et
  // spacex.com le site de SpaceX (pages de mission publiées par l'entreprise).
  'platinumgames.com', 'spacex.com',
  // 24 décembre 2026 (rubrique esports) : valorantesports.com est le site
  // officiel de l'esport VALORANT édité par Riot Games, et pro.eslgaming.com
  // celui de l'ESL Pro Tour édité par ESL ; ni l'un ni l'autre n'héberge de
  // contenu utilisateur. rocketleague.com est le site officiel de Psyonix.
  'valorantesports.com', 'pro.eslgaming.com', 'rocketleague.com',
  // 25 décembre 2026 : nintendo.co.jp est le site du groupe Nintendo
  // (communiqués officiels), honorofkings.com le site officiel du jeu et de son
  // esport (édité par l'éditeur, sans contenu utilisateur), nbcuniversal.com le
  // site du groupe NBCUniversal, maison mère de Focus Features, et nasa.gov le
  // site de la NASA (blog officiel de la Station spatiale internationale).
  'nintendo.co.jp', 'honorofkings.com', 'nbcuniversal.com', 'nasa.gov',
  // 26 décembre 2026 : iesf.org est le site de la Fédération internationale
  // d'esport (IESF), organisatrice du World Esports Championship, dont
  // wec.iesf.org publie les résultats officiels ; aucun contenu utilisateur.
  'iesf.org',
  // 27 décembre 2026 : starladder.com est le site officiel de StarLadder,
  // organisateur des StarSeries de Counter-Strike 2, qui y publie ses
  // annonces, formats et dotations ; aucun contenu utilisateur.
  'starladder.com',
  // 28 décembre 2026 : esportsnationscup.com est le site officiel de
  // l'Esports Nations Cup, édité par l'Esports Foundation, qui y publie ses
  // annonces de compétitions ; samsung.com est le site du groupe Samsung, dont
  // news.samsung.com héberge la Samsung Global Newsroom. Aucun contenu
  // utilisateur sur l'un ou l'autre.
  'esportsnationscup.com', 'samsung.com',
  // 29 décembre 2026 : moonton.com est le site de Moonton Games, éditeur de
  // Mobile Legends: Bang Bang et organisateur des M Series, qui y publie ses
  // annonces esport ; ruridra-anime.jp est le site officiel de l'anime
  // RuriDragon et kyotoanimation.co.jp celui du studio Kyoto Animation ;
  // nothing.tech est le site et la boutique officiels de Nothing. Aucun
  // contenu utilisateur sur ces sites.
  'moonton.com', 'ruridra-anime.jp', 'kyotoanimation.co.jp', 'nothing.tech',
  // 30 décembre 2026 : odysseymovie.com est le site officiel du film
  // « The Odyssey » (Universal Pictures), qui y publie bande-annonce et
  // informations de sortie ; aucun contenu utilisateur. kpl.qq.com, site
  // officiel de la King Pro League, et le communiqué LG diffusé sur
  // PR Newswire ne sont liés que par page exacte ci-dessous, jamais par
  // domaine entier.
  'odysseymovie.com',
  // 31 décembre 2026 : lolesports.com est le site officiel des compétitions
  // League of Legends de Riot Games (déclarations de la LCK sur Dplus KIA),
  // et startrek.com le site officiel de la franchise Star Trek de Paramount
  // (visuels du reboot en préparation). Aucun contenu utilisateur.
  'lolesports.com', 'startrek.com',
  // 1er janvier 2027 : pain.gg est le site officiel du club brésilien paiN
  // Gaming (boutique et présentation du club, édités par lui), et
  // starwars.com le site officiel de Lucasfilm pour Star Wars (annonce de la
  // bande-annonce finale d'Ahsoka). Aucun contenu utilisateur.
  'pain.gg', 'starwars.com',
];

export function officialSourceUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    const host = url.hostname.toLowerCase();
    // Only these individually reviewed pages, never the whole hosting platform.
    // Google Developers vendor articles, not arbitrary googleblog.com blogs.
    if (['https://developers.googleblog.com/check-what-your-ai-agents-do-before-they-do-it-with-semantic-governance-policies/',
      'https://developers.googleblog.com/agent-anomaly-detection-safeguarding-agents-across-other-clouds/'].includes(url.href)) return url.href;
    // Official Miami HEAT event page reviewed for the 18 November edition.
    if (url.href === 'https://www.nba.com/heat/uniforms/2627-heat-vice-city-uniform-collection') return url.href;
    // Jagex : la rubrique actualités de RuneScape: Dragonwilds est éditée par
    // le studio, mais le domaine runescape.com héberge aussi des espaces
    // communautaires — seule cette page d'entretien est donc liée, relue pour
    // l'édition du 8 décembre 2026 (Luminance, 3 décembre).
    if (url.href === 'https://dragonwilds.runescape.com/news/luminance-preview') return url.href;
    // Official Discord product announcement, not a community server or user content.
    if (url.href === 'https://discord.com/blog/vice-city-theme-available-in-discord') return url.href;
    // 11 bit studios : le billet d'annonce de The Surge est publié par le studio
    // sur le hub d'actualités Steam de son propre jeu, relu pour l'édition du
    // 14 décembre 2026. Page exacte, jamais la plateforme entière — les hubs
    // Steam hébergent aussi des billets d'éditeurs tiers.
    if (url.href === 'https://store.steampowered.com/news/app/1601580/view/672884264786725695') return url.href;
    // Steam News’ own announcement of the winter sale and Steam Awards, checked for 17 December 2026.
    if (url.href === 'https://store.steampowered.com/news/app/593110/view/685272339021037992') return url.href;
    // Moonjump’s official Steam listing, checked for the 16 December edition.
    if (url.href === 'https://store.steampowered.com/app/3091040/') return url.href;
    // Redbeet Interactive’s own Raft news post announcing The Deep, checked for
    // the 21 December 2026 edition — page exacte du hub Steam du jeu, jamais la
    // plateforme entière.
    if (url.href === 'https://store.steampowered.com/news/app/648800/view/618845604788830830') return url.href;
    // Page officielle des résultats du RLCS Club Championship Kick-Off, tenue par
    // BLAST et liée depuis rocketleague.com, relue le 24.12.2026 — page exacte,
    // jamais tout blast.tv.
    if (url.href === 'https://rocketleague.blast.tv/tournaments/rlcs-club-championship-kick-off-2027') return url.href;
    // Official Dune film site, exact publisher-controlled release calendar.
    if (url.href === 'https://www.dunemovie.com/') return url.href;
    // Official King Pro League site (exact page only, never all of qq.com).
    if (url.href === 'https://kpl.qq.com/') return url.href;
    // LG Electronics official gram Pro CES 2027 release distributed via
    // PR Newswire on 29 December 2026 (exact release only).
    if (url.href === 'https://www.prnewswire.com/news-releases/lg-electronics-to-unveil-lg-gram-pro-lineup-led-by-worlds-lightest-17-inch-aerominum-laptop-at-ces-2027-302975643.html') return url.href;
    // Samsung Electronics official Odyssey CES 2027 release distributed via
    // PR Newswire on 30 December 2026 (exact release only).
    if (url.href === 'https://www.prnewswire.com/news-releases/samsung-to-showcase-new-odyssey-gaming-monitor-lineup-at-ces-2027-302975827.html') return url.href;
    // LG Electronics official LG Onspire CES 2027 release distributed via
    // PR Newswire on 31 December 2026 (exact release only).
    if (url.href === 'https://www.prnewswire.com/news-releases/lg-electronics-to-unveil-lg-onspire-at-ces-2027-putting-ai-at-the-heart-of-the-vehicle-302976398.html') return url.href;
    if (url.href === 'https://www.facebook.com/photo/?fbid=1787284180064227&set=pb.100063479863011.-2207520000') return url.href;
    // The S-GAME publisher listing supplies an official Phantom Blade Zero visual.
    if (url.href === 'https://store.epicgames.com/p/phantom-blade-zero-e78a35') return url.href;
    if (host === 'www.youtube.com' || host === 'youtube.com') {
      const id = url.searchParams.get('v');
      return url.pathname === '/watch' && officialVideoIds.has(id)
        ? `https://www.youtube.com/watch?v=${id}` : null;
    }
    return officialDomains.some(domain => host === domain || host.endsWith(`.${domain}`)) ? url.href : null;
  } catch {
    return null;
  }
}

// Do not reuse legacy source/sourceDetail text: it can mix an official
// announcement with third-party press citations. Keep research metadata intact.
//
// Aucun libellé ici : le texte affiché appartient à l'interface, donc au
// dictionnaire (`article.sourceOfficial`). Cette fonction ne rend que le lien
// vérifié — c'est elle qui fait foi, et `check:daily-news` l'interroge telle
// quelle pour savoir si un article doit afficher un lien.
export function articleFooterSource(story) {
  const href = officialSourceUrl(story?.sourceUrl);
  return href ? { href } : null;
}
