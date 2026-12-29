/**
 * Voix d'arrivée des créatures — un échantillon par carte, livré à la racine
 * de `public/`.
 *
 * Plusieurs lots de fichiers ont été déposés : le lot « Game voices » (37 MP3
 * courts, 0,65 s à 3,06 s), puis 14 voix (1,07 s à 3,08 s, plus un WAV — le
 * Tengu), puis 9 voix de héros et de créatures (1,88 s à 3,97 s). Tous vivent à
 * la racine de `public/`, sauf le Tengu, ramené en PCM 16 bits mono. Le quatrième
 * lot comprend les 14 voix en anglais des Soldats de la Lune. Chacun porte le
 * nom de sa carte, qui n'est presque jamais l'identifiant de la carte, ni même
 * son nom imprimé : le rapprochement est fait ici, ligne par ligne, et chaque
 * écart est consigné.
 *
 * Ce que ces fichiers ne sont pas :
 *  - les longues pistes de plateau (`Viking Howl.mp3`, `Egypt.mp3`,
 *    `Le Sceau de Sang (Instrumental).mp3`, `raspberrymusic - A Vikings.mp3`…)
 *    appartiennent à `rpgPlateauMusic.js` ;
 *  - `viking warrior battle cry with horn.mp3` et
 *    `26509 Thunder spark transition-full.mp3` sont déjà les bruitages
 *    `victoire` et `foudre_marteau` de `rpgAudio.js` (copiés dans
 *    `src/games/assets/`) ;
 *  - `Dwarf_Dialogue_Vocal_…wav` et `Pirate_Dialogue_Alright.wav` sont les
 *    accueils génériques de `rpgDwarfAudio.js` et `rpgAudio.js`.
 *
 * Priorité : la voix d'une carte supplante son accueil générique — une Barbe
 * Rousse n'écoute pas « Ahoy ! » par-dessus sa propre réplique. Les cartes
 * sans voix gardent donc seules les accueils pirates, le quai des navires et
 * la réplique naine.
 *
 * Le lecteur reste muet si le joueur a coupé le son (voir `RpgAudioPlayer`).
 * Les fiches de catalogue permettent aussi d'écouter la voix. En duel, les
 * arrivées et les retours de Tenacité utilisent la même piste.
 *
 * **La voix précède sa créature** : c'est la page qui décide *quand*, et elle
 * annonce la carte avec le geste — départ du vol depuis la main, résolution de
 * la carte annoncée par l'adversaire, déchirure du sacrifice — jamais après la
 * pose. D'où le préchargement (`prechargerVoix`) : un fichier inconnu du
 * navigateur ferait attendre la réplique jusqu'après l'atterrissage.
 */

/** Base publique de Vite (`/Let-s-Play/` sur GitHub Pages, `/` ailleurs). */
const RPG_PUBLIC_BASE = import.meta.env?.BASE_URL ?? '/';

/**
 * Les voix livrées, carte par carte. L'ordre suit la collection — Braise,
 * Ténèbres, Sable, Eau, Neige, les héros — puis les lots suivants, rangés à
 * part, dans l'ordre où ils sont arrivés.
 */
export const RPG_ARRIVAL_VOICE_FILES = Object.freeze({
  // ── Voix des nouvelles cartes ────────────────────────────────────────────
  'archere-viking-du-givre': 'Archere viking du givre.mp3',
  'viking-des-neiges': 'Viking des neiges.mp3',
  'gardien-viking-du-fjord': 'Gardien viking du fjord.mp3',
  'gardien-de-la-porte-ardente': 'Gardien de la porte ardente.mp3',
  'gardienne-des-portes-de-sable': 'gardiennne des portes du sable.mp3',
  'chercheuse-des-armes-ensevelies': 'Chercheuse des armes ensevellies.mp3',
  'vampire-des-braises': 'Vampire des braises.mp3',
  'guetteuse-des-marees': 'Guetteuse des marées.mp3',
  'rempart-des-sables-eternels': 'Le rempart des sables eternels.mp3',
  'pourfendeur-des-djinns': 'Pourfendeur des djinns.mp3',
  'djinn-des-braises-voilees': 'Djinn des braises voilés.mp3',
  'djinn-de-la-flamme-mourante': 'Djinn de la flamme mourante.mp3',
  'djinn-du-dernier-brasier': 'Djinn du dernier brasier.mp3',
  'djinn-de-la-premiere-etincelle': 'Djinn de la premiere etincelle.mp3',
  'djinn-de-la-fleche-ardente': 'Djinn de la fleche ardente.mp3',
  'djinn-des-ailes-de-cendre': 'Djinnd es ailes de cendres.mp3',

  // ── Nouvelles voix des créatures et héros ─────────────────────────────────
  'le-chasseur-d-ocracoke': "Le chasseur d'ocracoke.mp3",
  kraken: 'Le kraken.mp3',
  'tislit-des-aures': 'Tislit.mp3',
  'chien-du-guet': 'chien de guet.mp3',
  'faiseur-de-passage': 'faiseur de passage.mp3',
  'faussoyeur-des-dunes': 'faussoyeur des dunes.mp3',
  'ghul-des-cendres': 'ghul des cendres.mp3',
  'guetteur-du-beffroi': 'guetteur du beffroi.mp3',
  'loup-des-neiges': 'loup des neiges.mp3',
  'momie-de-lin': 'momie de lin.mp3',
  'ouvrier-du-natron': 'ouvrier du natron.mp3',
  'scribe-des-feuillets': 'scribe des feuillets.mp3',
  'sonneur-fele': 'sonneur felé.mp3',
  'veilleuse-des-citernes': 'veilleuse des citernes.mp3',

  // ── Les Soldats de la Lune · voix originales en anglais ─────────────────
  'sentinelle-des-sables': 'Sentinel of the Sands.mp3',
  'archonte-du-sablier-noir': 'Archon of the Black Hourglass.mp3',
  'danseuse-des-ombres-de-dune': 'Dancer of the Dune Shadows.mp3',
  'veilleur-du-dernier-crepuscule': 'Watcher of the Last Twilight.mp3',
  'souverain-de-la-lune-noire': 'Sovereign of the Black Moon.mp3',
  'eclipse-silencieuse': 'Silent Eclipse.mp3',
  'gardienne-du-croissant': 'Guardian of the Crescent.mp3',
  'traqueur-des-nuits-sans-lune': 'Tracker of Moonless Nights.mp3',
  'sanguinaire-des-dunes': 'Bloodthirster of the Dunes.mp3',
  'porte-etendard-de-leclipse': 'Standard-Bearer of the Eclipse.mp3',
  'veilleuse-de-la-lune-givree': 'Watcher of the Frozen Moon.mp3',
  'fleau-de-la-lune-noire': 'Scourge of the Black Moon.mp3',
  'general-du-croissant-noir': 'General of the Black Crescent.mp3',
  'garde-du-trone-givre': 'Guard of the Frozen Throne.mp3',

  // ── Cour du Soleil rouge · Braise ───────────────────────────────────────
  susanoo: 'Susanoo.mp3',
  'cavalier-des-deux-sabres': 'Cavalier des deux sabres.mp3',
  'onna-musha-des-cendres': 'Onna-musha.mp3',
  'oni-de-la-fournaise': 'Oni de la fournaise.mp3',
  // Le fichier porte le nom de la déesse, la carte s'appelle « Kagutsuchi,
  // Flamme originelle » ; « (1) » est le suffixe du téléchargement.
  'kagutsuchi-flamme-originelle': 'Kagutsuchi(1).MP3',
  'kenshi-de-la-forge': 'Kenshi de la forge.mp3',
  'tojiro-le-pourfendeur': 'Tojiro.mp3',
  // « Damiyo » : le Daimyō du Soleil rouge, sans accent ni macron.
  'daimyo-du-soleil-rouge': 'Damiyo.mp3',
  // « Shogun » : le Samouraï du Torii est la carte qui se promeut en Shogun.
  'samourai-du-torii': 'Shogun.mp3',

  // ── Balance des Heures · Ténèbres ───────────────────────────────────────
  'celui-qui-juge': 'Celui qui juge.mp3',
  // La nouvelle voix remplace l'ancien fichier La dévoreuse(1).MP3.
  'la-devoreuse': 'la devoreuse.mp3',
  // « Le passeur » : la carte complète est « Le Passeur au masque de chacal ».
  'passeur-au-masque-de-chacal': 'Le passeur.mp3',
  'maitre-des-hieroglyphes': 'Maitre des Hieroglyphes.mp3',
  'berserk-du-crepuscule': 'Berserk du crépuscule.mp3',
  'valkyrie-des-neuf-nuits': 'Valkyrie des neufs nuits.mp3',

  // ── Veilleurs du Désert & pistes · Sable ────────────────────────────────
  'faucon-du-zenith': 'faucon du zenith.mp3',
  // « lionne du soleil » : la Lionne du midi ardent.
  'lionne-du-midi-ardent': 'lionne du soleil.mp3',
  'dame-aux-ailes-d-or': "dame aux ailes d'or.mp3",
  'seigneur-des-machoires': 'Seigneur des machoires.mp3',
  'cavalier-amazigh-du-desert': 'Cavalier amazigh du desert.mp3',

  // ── Lettres de Marque · les deux amiraux ────────────────────────────────
  'la-barbe-rousse': 'Barbe rousse.mp3',
  // « Black beard » : la Barbe Noire, la malédiction.
  'la-barbe-noire': 'Black beard.mp3',

  // ── Eau profonde et serpents ────────────────────────────────────────────
  // « Serpent de verre » : la seule carte de verre du jeu est la Vipère de
  // verre — c'est elle que le fichier nomme.
  'vipere-de-verre': 'Serpent de verre.mp3',
  jormungandr: 'Jormungandr.mp3',

  // ── Serment des Neuf Hivers · Neige ─────────────────────────────────────
  'jarl-au-marteau-de-guerre': 'Jarl au marteau de guerre.mp3',
  // « Valkyrie de glace » : la Valkyrie des glaces.
  'valkyrie-des-glaces': 'Valkyrie de glace.mp3',
  // « Valkyrie du corbeau » : la Valkyrie au corbeau.
  'valkyrie-au-corbeau': 'Valkyrie du corbeau.mp3',
  // « Viking des trois hivers » : le Berserk des trois hivers.
  'berserk-des-trois-hivers': 'Viking des trois hivers.mp3',
  // « Géant de glace » : le Géant des banquises.
  'geant-des-banquises': 'Géant de glace.mp3',

  // ── Les héros ───────────────────────────────────────────────────────────
  salem: 'Salem.mp3',
  yamina: 'Yamina.mp3',
  boualem: 'Boualem.mp3',
  feriel: 'Feriel.mp3',
  // « Kusayla » : Le roi Kusayla.
  'kusayla-roi-des-imazighen': 'Kusayla.mp3',
  'ifrit-al-ahmar': 'Ifrit el ahmar.mp3',
  'maitre-du-marteau': 'Maitre du marteau.mp3',
  'maitre-des-corbeaux': 'Maitre des corbeaux.mp3',

  // ── Deuxième lot : 14 voix de plus ──────────────────────────────────────
  // Le lot suivant ne nomme pas non plus les cartes telles qu'elles
  // s'impriment ; chaque écart est consigné ici.
  //
  // « Ashigaru » : le seul ashigaru du jeu, celui des braises.
  'ashigaru-des-braises': 'Ashigaru.mp3',
  // « Ronin du soleil rouge » sans macron : la carte s'écrit « Rōnin du Soleil
  // rouge ».
  'ronin-du-soleil-rouge': 'Ronin du soleil rouge.mp3',
  // « Tengu » : la carte est le Tengu du mont ardent. Seule voix du lot en
  // WAV — l'original 24 bits stéréo a été ramené en PCM 16 bits mono 44,1 kHz
  // pour rester dans le poids d'une voix (137 Ko) et se décoder partout.
  'tengu-du-mont-ardent': 'Tengu.wav',
  'hatamoto-des-cendres': 'Hatamoto des cendres.mp3',
  'gardienne-de-la-balance': 'Gardienne de la balance.mp3',
  // « Prête de la bouche » : la carte est le **Prêtre** de la bouche — le
  // fichier écrit la prêtresse.
  'pretre-de-la-bouche': 'Prête de la bouche.mp3',
  'ibis-des-comptes': 'Ibis des comptes.mp3',
  'celle-qui-pese': 'Celle qui pèse.mp3',
  // « Piloe de la carrera » : deux coquilles du lot pour la carte « Pilote de
  // la Carreira ».
  'pilote-de-la-carreira': 'Piloe de la carrera.mp3',
  'le-renegat': 'Le renegat.mp3',
  // Le nouvel enregistrement remplace l’ancienne voix « Djinn d'éclair ».
  'djinn-de-foudre': 'Djinn de foudre.mp3',
  // « La dame des neufs mondes » : la carte s'imprime « LA DAME DES NEUF
  // MONDES », au singulier.
  'dame-des-neuf-mondes': 'La dame des neufs mondes.mp3',
  'pere-des-corbeaux': 'Pere des corbeaux.mp3',
  tarek: 'Tarek.mp3',

  // ── Troisième lot : 9 voix de plus ──────────────────────────────────────
  // Les héros et les créatures des crêtes, du Hoggar et des ergs.
  'amani-des-ksour': 'Amani.mp3',
  'amayas-du-hoggar': 'Amayas.mp3',
  'bouchra-guerriere-des-cretes': 'Bouchra.mp3',
  // « Eirick » : la carte s'écrit « Eirik du Premier Serment ». Une lettre de
  // trop dans le fichier, la voix est la sienne.
  'eirik-du-premier-serment': 'Eirick.mp3',
  // « Ifrit furtif » : le fichier dit le nom imprimé, la carte est
  // `ifrit-des-ergs` — à ne pas confondre avec Ifrit al-Ahmar, le héros, qui a
  // déjà sa voix.
  'ifrit-des-ergs': 'Ifrit furtif.MP3',
  'guerrier-au-bouclier-rond': 'Guerrier au bouclier rond.mp3',
  'sahir-des-braises': 'Sahir des braises.mp3',
  'tiziri-du-djurdjura': 'Tiziri.mp3',
  // « Volva » sans tréma : la carte est la Völva soigneuse.
  'volva-soigneuse': 'Volva.mp3',

  // ── Lot ElevenLabs : les 118 créatures qui n'avaient pas de voix ────────
  // Générées avec ElevenLabs dans le style des voix fournies : une réplique de
  // combat de 2 à 3 s (japonais pour les samouraïs, arabe pour le Maghreb,
  // anglais ailleurs), un cri sans paroles pour les bêtes. Chaque fichier porte
  // le nom imprimé de sa carte ; les silences de tête et de queue sont coupés.
  'samourai-du-dragon-rouge': 'Samouraï du Dragon Rouge.mp3',
  'jarl-du-dernier-rempart': 'Jarl du Dernier Rempart.mp3',
  'scorpion-de-l-eclipse': "Scorpion de l'Éclipse.mp3",
  'colosse-du-verre-ardent': 'Colosse du Verre Ardent.mp3',
  'valkyrie-de-la-derniere-aurore': 'Valkyrie de la dernière aurore.mp3',
  'amiral-des-abysses': 'Amiral des abysses.mp3',
  'serpent-des-deux-rivages': 'Serpent des deux rivages.mp3',
  'gardienne-des-sables-ensevelis': 'Gardienne des sables ensevelis.mp3',
  'convoi-des-dunes': 'Convoi des dunes.mp3',
  'gardienne-des-derniers-noms': 'Gardienne des derniers noms.mp3',
  'veilleur-des-cendres': 'Veilleur des cendres.mp3',
  'orc-des-cendres': 'Orc des cendres.mp3',
  'chacal-de-la-garde-d-amayas': "Chacal de la garde d'Amayas.mp3",
  'minotaure-du-tonnerre': 'Minotaure du tonnerre.mp3',
  'gardien-du-croissant-givre': 'Gardien du croissant givré.mp3',
  'loup-briseur-de-banquise': 'Loup briseur de banquise.mp3',
  'ours-du-tonnerre': 'Ours du tonnerre.mp3',
  'chevalier-reptile-du-sel': 'Chevalier reptile du sel.mp3',
  'chevalier-serpent-des-salines': 'Chevalier serpent des salines.mp3',
  'hibou-archer-des-ramures': 'Hibou archer des ramures.mp3',
  'chevalier-dragon-des-salines': 'Chevalier-dragon des salines.mp3',
  'chevalier-chien-des-salines': 'Chevalier-chien des salines.mp3',
  'vieille-tortue-des-salines': 'Vieille tortue des salines.mp3',
  'lion-des-salines': 'Lion des salines.mp3',
  'scarabee-cuirasse-de-sel': 'Scarabée cuirassé de sel.mp3',
  'faucon-cuirasse-de-sel': 'Faucon cuirassé de sel.mp3',
  'girafe-cuirasse-de-sel': 'Girafe cuirassée de sel.mp3',
  'chevalier-chat-cuirasse-de-sel': 'Chevalier chat cuirassé de sel.mp3',
  'veilleur-des-citernes': 'Veilleur des citernes.mp3',
  'lionne-des-pistes-royales': 'Lionne des pistes royales.mp3',
  'guetteur-corbeau': 'Guetteur corbeau.mp3',
  'lestrygon-en-armure': 'Lestrygon en armure.mp3',
  'cyclope-berger': 'Cyclope berger.mp3',
  'polypheme-le-cyclope': 'Polyphème, le Cyclope.mp3',
  'antiphates-roi-des-lestrygons': 'Antiphatès, roi des Lestrygons.mp3',
  'lestrygon-lanceur-de-rocs': 'Lestrygon lanceur de rocs.mp3',
  'lestrygon-des-brumes': 'Lestrygon des brumes.mp3',
  'polypheme-l-aveugle': "Polyphème l'aveuglé.mp3",
  'profanatrice-des-sanctuaires': 'Profanatrice des sanctuaires.mp3',
  'demolisseur-des-reliques': 'Démolisseur des reliques.mp3',
  'archere-des-remparts-d-ocre': "Archère des remparts d'ocre.mp3",
  'vigie-des-glaces': 'Vigie des glaces.mp3',
  'harponneur-des-digues': 'Harponneur des digues.mp3',
  'veilleuse-des-cendres': 'Veilleuse des cendres.mp3',
  'traqueur-des-dunes-muettes': 'Traqueur des dunes muettes.mp3',
  'ombre-des-hauts-fonds': 'Ombre des hauts-fonds.mp3',
  'novice-des-cendres': 'Novice des cendres.mp3',
  'chasseuse-de-braise': 'Chasseuse de braise.mp3',
  'messagere-des-cendres': 'Messagère des cendres.mp3',
  'garde-du-voile': 'Garde du voile.mp3',
  'rodeuse-des-tombes': 'Rôdeuse des tombes.mp3',
  'sentinelle-du-brasier': 'Sentinelle du brasier.mp3',
  'voileuse-des-abysses': 'Voileuse des abysses.mp3',
  orochi: 'Orochi.mp3',
  'archer-samourai-des-cendres': 'Archer samouraï des cendres.mp3',
  'ninja-samourai-des-toits': 'Ninja samouraï des toits.mp3',
  'le-ninja-de-la-vengeance': 'Le Ninja de la vengeance.mp3',
  'ninja-samourai-des-ombres': 'Ninja samouraï des ombres.mp3',
  'ba-du-dernier-souffle': 'Ba du dernier souffle.mp3',
  'archer-du-voile-funebre': 'Archer du voile funèbre.mp3',
  'chacal-du-seuil': 'Chacal du seuil.mp3',
  'ureus-du-seuil': 'Uræus du seuil.mp3',
  'porteur-de-la-plume': 'Porteur de la plume.mp3',
  'scarabee-du-natron': 'Scarabée du natron.mp3',
  'veuve-des-urnes': 'Veuve des urnes.mp3',
  'gardien-des-sept-sceaux': 'Gardien des sept sceaux.mp3',
  'lecteur-du-dernier-nom': 'Lecteur du dernier nom.mp3',
  'professeure-du-temps': 'Professeure du Temps.mp3',
  'dragon-des-sables': 'Dragon des sables.mp3',
  'dragon-du-brasier': 'Dragon du brasier.mp3',
  'drake-des-marees': 'Drake des marées.mp3',
  'dragon-des-profondeurs': 'Dragon des profondeurs.mp3',
  'dragon-de-la-malediction': 'Dragon de la malédiction.mp3',
  'dragon-du-givre': 'Dragon du givre.mp3',
  'mousse-des-galiotes': 'Mousse des galiotes.mp3',
  'rais-de-la-galiote': 'Raïs de la galiote.mp3',
  'le-brulot': 'Le Brûlot.mp3',
  'tercio-de-cuivre': 'Tercio de cuivre.mp3',
  'cotre-de-course': 'Cotre de course.mp3',
  'negociant-des-ranscons': 'Négociant des prises.mp3',
  'galion-de-la-flotte': 'Galion de la flotte.mp3',
  'la-vengeance-de-la-reine-anne': 'La légende du Hollandais volant.mp3',
  'fennec-des-decombres': 'Fennec des décombres.mp3',
  'gerboise-des-ruines': 'Gerboise des ruines.mp3',
  'scarabee-des-sceaux': 'Scarabée des sceaux.mp3',
  'scorpion-du-seuil': 'Scorpion du seuil.mp3',
  'manticore-des-dunes': 'Manticore des dunes.mp3',
  'porteuse-de-cruches': 'Porteuse de cruches.mp3',
  'traqueuse-du-givre-silencieux': 'Traqueuse du givre silencieux.mp3',
  'assassin-des-braises-voilees': 'Assassin des braises voilées.mp3',
  'geant-au-tyrannosaure': 'Géant au tyrannosaure.mp3',
  'aksil-le-rempart-des-ergs': 'Aksil, le Rempart des ergs.mp3',
  'chasseur-des-epreuves': 'Chasseur des épreuves.mp3',
  'dune-marchante': 'Dune marchante.mp3',
  'scribe-de-la-liste': 'Scribe de la Liste.mp3',
  'anqa-des-braises': 'Anqa.mp3',
  'djinn-des-cendres-vengeresses': 'Djinn des cendres vengeresses.mp3',
  'braisier-du-souk': 'Braisier du souk.mp3',
  'ounes-le-berger-des-ames': 'Ounès, le Berger des âmes.mp3',
  'haldor-elu-des-tempetes': "Haldor, l'Élu des tempêtes.mp3",
  'scalde-des-runes': 'Scalde des runes.mp3',
  'drakkar-a-tete-de-dragon': 'Drakkar à tête de dragon.mp3',
  leviathan: 'Léviathan.mp3',
  bakunawa: 'Bakunawa.mp3',
  'corbeau-de-givre': 'Corbeau de givre.mp3',
  'veilleuse-au-corbeau-noir': 'Veilleuse au corbeau noir.mp3',
  'sorcier-du-ressac-noir': 'Sorcier du ressac noir.mp3',
  'le-cavalier-sans-nom': 'Le cavalier sans nom.mp3',
  'le-cavalier-de-vapeur': 'Le cavalier de vapeur.mp3',
  'le-cavalier-du-ressac-gele': 'Le cavalier du ressac gelé.mp3',
  'griffon-des-dunes-gelees': 'Griffon des dunes gelées.mp3',
  'le-cavalier-des-dunes-gelees': 'Le cavalier des dunes gelées.mp3',
  'le-cavalier-du-cimetiere': 'Le cavalier du cimetière.mp3',
  'le-cavalier-du-bucher': 'Le cavalier du bûcher.mp3',
  'archer-du-pachyderme-ardent': 'Archer du pachyderme ardent.mp3',
  'chevalier-sacre-des-braises': 'Chevalier sacré des braises.mp3',
  'chevaliere-du-baton-sacre': "Chevalière à l'arbalète.mp3",
  'empereur-du-colisee': "L'Empereur du Colisée.mp3",
});

/** Les identifiants des cartes qui ont une voix, dans l'ordre de la table. */
export const RPG_ARRIVAL_VOICE_CARD_IDS = Object.freeze(Object.keys(RPG_ARRIVAL_VOICE_FILES));

function resolveCardId(cardOrId) {
  if (typeof cardOrId === 'string') return cardOrId;
  return cardOrId?.id ?? cardOrId?.carteId ?? null;
}

/**
 * Le nom du fichier de voix d'une carte (`null` pour toute autre carte : les
 * jetons, les sites, les magies et les créatures du lot silencieux).
 */
export function rpgArrivalVoiceFile(cardOrId) {
  const cardId = resolveCardId(cardOrId);
  if (!cardId) return null;
  return Object.prototype.hasOwnProperty.call(RPG_ARRIVAL_VOICE_FILES, cardId)
    ? RPG_ARRIVAL_VOICE_FILES[cardId]
    : null;
}

/**
 * L'adresse publique de la voix d'une carte — `null` quand la carte n'en a
 * pas. Les noms livrés contiennent espaces, apostrophes et parenthèses : le
 * nom de fichier est encodé (`encodeURIComponent` laisse l'apostrophe telle
 * quelle, ce qu'une adresse accepte), la base ne l'est pas.
 */
export function rpgArrivalVoiceUrl(cardOrId) {
  const fichier = rpgArrivalVoiceFile(cardOrId);
  if (!fichier) return null;
  // Ces deux fichiers ont été remplacés sous le même nom : une version évite
  // de rejouer l'ancienne piste conservée dans le cache du navigateur.
  const version = ['salem', 'ifrit-al-ahmar'].includes(resolveCardId(cardOrId)) ? '?v=674f8c1' : '';
  return `${RPG_PUBLIC_BASE}${encodeURIComponent(fichier)}${version}`;
}

/** La carte a-t-elle sa propre voix d'arrivée ? */
export function rpgACarteUneVoix(cardOrId) {
  return rpgArrivalVoiceFile(cardOrId) !== null;
}

/**
 * Les entrées en jeu qui gardent leur **accueil générique** — le quai d'un
 * navire, le cri ou le dialogue pirate, la réplique naine : toutes les cartes
 * sauf celles qui parlent déjà d'elles-mêmes. Une Barbe-Rousse n'écoute donc
 * jamais « Ahoy ! » par-dessus sa propre réplique, alors que la Mousse des
 * galiotes, muette, garde le cri pirate.
 */
export function rpgArriveesSansVoix(entrees) {
  return (Array.isArray(entrees) ? entrees : [])
    .filter((entree) => entree && !rpgACarteUneVoix(entree.carteId));
}

/** Repère les renaissances de Tenacité dans deux instantanés PvP : les
 * journaux audio WeakMap du moteur ne traversent pas le serveur. */
export function rpgRetoursTenaciteEntreEtats(avant, apres) {
  const retours = [];
  for (const cote of ['joueur', 'sorcier']) {
    const ancienCamp = avant?.[cote];
    const nouveauCamp = apres?.[cote];
    if (!ancienCamp || !nouveauCamp) continue;
    const idsAvant = new Set((ancienCamp.creatures ?? []).map((entite) => entite.id));
    const disponibles = new Map();
    for (const retour of ancienCamp.retoursProgrammes ?? []) {
      if (retour.tenacite) disponibles.set(retour.carteId, (disponibles.get(retour.carteId) ?? 0) + 1);
    }
    for (const retour of nouveauCamp.retoursProgrammes ?? []) {
      if (retour.tenacite) disponibles.set(retour.carteId, Math.max(0, (disponibles.get(retour.carteId) ?? 0) - 1));
    }
    for (const entite of nouveauCamp.creatures ?? []) {
      if (idsAvant.has(entite.id) || entite.tenaciteDisponible || !(disponibles.get(entite.carteId) > 0)) continue;
      disponibles.set(entite.carteId, disponibles.get(entite.carteId) - 1);
      retours.push({ entityId: entite.id, carteId: entite.carteId, cote, origine: 'tenacite' });
    }
  }
  return retours;
}
