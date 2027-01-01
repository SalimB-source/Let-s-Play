/**
 * Le niveau d'écoute commun des sons du Sablier.
 * ---------------------------------------------
 *
 * Les échantillons du duel viennent de sources très différentes : une pioche
 * enregistrée très bas (`card_draw`, -32 LUFS avant normalisation), un coup
 * d'épée saturé (`player_attack_hit`, -6 LUFS), un cri viking, la voix d'une
 * carte… À volume d'élément égal, l'écart entendu allait de un à trente-deux
 * décibels : la pioche était inaudible, le coup d'épée assourdissant, et deux
 * voix d'arrivée sur trois passaient sous les bruitages de table.
 *
 * Ce module ramène **tous** ces fichiers au même niveau d'écoute :
 * `RPG_NIVEAU_CIBLE_LUFS` (-20 LUFS), mesuré selon ITU-R BS.1770 — la mesure
 * qui approche le mieux la sonie perçue. Chaque fichier est mesuré une fois,
 * et son gain linéaire en découle :
 *
 *     gain = 10 ** ((cible - niveau_mesure) / 20)
 *
 * Les deux tables ci-dessous portent, pour chaque fichier, son niveau intégré
 * en LUFS et sa crête en dBFS. Elles sont **mesurées**, jamais réglées à la
 * main, par `tools/mesure-sons-sablier.py` :
 *
 *     python3 tools/mesure-sons-sablier.py            # la table, et l'écart obtenu
 *     python3 tools/mesure-sons-sablier.py --js       # le littéral à recopier
 *
 * Toute pièce sonore ajoutée au jeu doit y être mesurée : un fichier absent
 * des tables joue à son niveau d'origine (gain de 1), et
 * `tests/rpg-niveaux-sons.test.js` refuse cet oubli.
 *
 * Deux gestes, dans cet ordre :
 *
 *  1. **les fichiers trop pointus sont remontés dans le fichier.** La pioche
 *     demandait +12 dB alors que sa crête ne laissait pas la marge : aucun gain
 *     de lecture ne pouvait la rendre audible sans saturer.
 *     `tools/mesure-sons-sablier.py --egaliser` réécrit ces WAV (gain + limiteur
 *     à pré-lecture, crête à -1 dBFS) — `card-draw.wav` et la voix du Tengu.
 *     Les MP3 fournis, eux, ne sont pas réécrits ;
 *  2. **le gain de lecture** ramène le reste, borné par ce que la crête permet
 *     (`RPG_PLAFOND_CRETE_DBFS`) : les deux voix MP3 sans marge — « Celle qui
 *     pèse », « Le Maître des hiéroglyphes » ou « Faiseur de passage » —
 *     restent sous le niveau commun lorsque leur crête limite le gain.
 *
 * Le survol de l'interface (`hover`) garde son murmure : son fichier est joué à
 * 0,05 du niveau commun (`DOSE_SURVOL`, dans `rpgAudio.js`), 17,4 dB sous les
 * bruitages, parce qu'il se déclenche à chaque carte effleurée — le balayage
 * d'une main de cartes en fait une nappe, alors qu'un son d'événement se
 * remarque.
 * Les musiques ont leur propre chaîne et leur propre réglage.
 */

/** Le niveau d'écoute commun : -20 LUFS, la sonie d'un bruitage de table. */
export const RPG_NIVEAU_CIBLE_LUFS = -20;

/**
 * La crête que le lecteur s'interdit de dépasser, en dBFS. Les fichiers dont
 * la crête empêche d'atteindre la cible sont d'abord remontés **dans le
 * fichier** (gain + limiteur, `tools/mesure-sons-sablier.py --egaliser`) :
 * ceux qui restent sous la cible le doivent à leur forme d'onde, pas à un
 * réglage oublié.
 */
export const RPG_PLAFOND_CRETE_DBFS = -0.5;

/** Le gain appliqué à un fichier mesuré `lufs` pour l'amener au niveau commun. */
export function gainDepuisNiveau(lufs, cible = RPG_NIVEAU_CIBLE_LUFS) {
  const niveau = Number(lufs);
  if (!Number.isFinite(niveau)) return 1;
  return 10 ** ((cible - niveau) / 20);
}

/** Le gain qu'une crête permet encore : au-delà, le fichier saturerait. */
export function gainDepuisCrete(crete, plafond = RPG_PLAFOND_CRETE_DBFS) {
  const creteDb = Number(crete);
  if (!Number.isFinite(creteDb)) return 1;
  return 10 ** ((plafond - creteDb) / 20);
}

/**
 * Le gain d'une mesure `[lufs, crête]` : le niveau commun, borné par ce que la
 * crête autorise.
 */
export function gainDepuisMesure(mesure, cible = RPG_NIVEAU_CIBLE_LUFS, plafond = RPG_PLAFOND_CRETE_DBFS) {
  if (!Array.isArray(mesure)) return 1;
  return Math.min(gainDepuisNiveau(mesure[0], cible), gainDepuisCrete(mesure[1], plafond));
}

/**
 * Les bruitages du duel : `[niveau intégré en LUFS, crête en dBFS]`, mesurés
 * sur le fichier livré dans `src/games/assets/`.
 */
export const RPG_NIVEAUX_ECHANTILLONS = Object.freeze({
  infiltration_glitch: [-18.06, -4.00],
  card_draw: [-20.16, -1.0],
  piece_or: [-15.06, -3.00],
  booster_dechire: [-9.66, -1.51],
  cartes_posees: [-14.16, -1.51],
  coffre_coup: [-17.84, -1.51],
  coffret_ouvre: [-15.75, -1.51],
  montee_niveau: [-15.34, -3.00],
  montee_niveau_creature: [-14.56, -3.16],
  montee_niveau_joueur: [-17.15, -0.66],
  attackers_confirm: [-13.43, -2.73],
  player_attack_hit: [-5.95, 0.0],
  weapon_break: [-15.24, 0.18],
  flame_gust: [-16.65, -0.15],
  card_countered: [-16.85, -2.16],
  creature_return: [-18.86, -1.0],
  block_impact: [-17.01, 0.03],
  destruction_hit: [-14.12, -2.54],
  page_turn: [-20.88, -1.27],
  typewriter_key: [-16.4, -3.0],
  victoire: [-11.09, -0.0],
  furie_viking: [-13.8, -4.0],
  furie_viking_femelle: [-10.6, -0.9],
  furie_loup_neige: [-23.9, -4.41],
  furie_dragon_givre: [-20.0, -6.67],
  soin_vie: [-28.45, -17.23],
  soin_vie_adverse: [-28.45, -17.23],
  defaite: [-21.09, -7.12],
  degats: [-13.53, -1.04],
  degats_sorcier: [-13.53, -1.04],
  abordage: [-17.75, -3.71],
  pirate_arrivee: [-12.86, -2.32],
  pirate_dialogue: [-11.06, -0.0],
  dwarf_dialogue: [-12.56, -0.0],
  navire_arrivee: [-23.1, -10.63],
  cold_wind: [-18.43, -1.41],
  freeze_impact: [-15.7, -0.2],
  foudre_marteau: [-15.01, -0.08],
  fleche: [-15.07, -0.47],
  fleche_ratee: [-16.74, -0.64],
  gameplay_menu_open_up: [-17.83, -1.0],
});

/**
 * Les voix d'arrivée des créatures — un fichier par carte, livré à la racine de
 * `public/` (voir `rpgArrivalVoices.js`) : `[niveau intégré en LUFS, crête en
 * dBFS]`.
 */
export const RPG_NIVEAUX_VOIX = Object.freeze({
  'Archere viking du givre.mp3': [-15.61, -2.70],
  'Viking des neiges.mp3': [-19.75, -2.18],
  'Gardien viking du fjord.mp3': [-17.22, -4.78],
  'Gardien de la porte ardente.mp3': [-13.80, -0.62],
  'gardiennne des portes du sable.mp3': [-12.82, -0.82],
  'Chercheuse des armes ensevellies.mp3': [-19.88, -3.66],
  'Vampire des braises.mp3': [-18.31, -1.67],
  'Guetteuse des marées.mp3': [-23.76, -8.59],
  'Le rempart des sables eternels.mp3': [-19.58, -4.94],
  'Pourfendeur des djinns.mp3': [-12.97, -0.58],
  'Djinn des braises voilés.mp3': [-19.14, -4.86],
  'Djinn de la flamme mourante.mp3': [-17.54, -4.83],
  'Djinn du dernier brasier.mp3': [-17.94, -3.35],
  'Djinn de la premiere etincelle.mp3': [-19.44, -4.45],
  'Djinn de la fleche ardente.mp3': [-18.10, -5.03],
  'Djinnd es ailes de cendres.mp3': [-18.47, -4.45],
  'Djinn de foudre.mp3': [-19.05, -3.87],
  "Le chasseur d'ocracoke.mp3": [-21.16, -3.66],
  'Le kraken.mp3': [-18.66, -2.15],
  'Tislit.mp3': [-29.66, -14.62],
  'chien de guet.mp3': [-22.26, -6.98],
  'faiseur de passage.mp3': [-31.83, -4.93],
  'faussoyeur des dunes.mp3': [-19.43, -6.06],
  'ghul des cendres.mp3': [-22.64, -7.30],
  'guetteur du beffroi.mp3': [-20.23, -6.45],
  'loup des neiges.mp3': [-9.39, -1.24],
  'momie de lin.mp3': [-26.50, -9.70],
  'ouvrier du natron.mp3': [-28.90, -10.36],
  'scribe des feuillets.mp3': [-24.91, -7.99],
  'sonneur felé.mp3': [-29.54, -16.04],
  'veilleuse des citernes.mp3': [-22.51, -6.65],
  'Sentinel of the Sands.mp3': [-21.86, -6.64],
  'Archon of the Black Hourglass.mp3': [-21.37, -6.69],
  'Dancer of the Dune Shadows.mp3': [-24.56, -8.20],
  'Watcher of the Last Twilight.mp3': [-19.52, -2.96],
  'Sovereign of the Black Moon.mp3': [-19.22, -3.60],
  'Silent Eclipse.mp3': [-24.30, -5.71],
  'Guardian of the Crescent.mp3': [-19.73, -2.70],
  'Tracker of Moonless Nights.mp3': [-21.64, -4.95],
  'Bloodthirster of the Dunes.mp3': [-16.05, -1.02],
  'Standard-Bearer of the Eclipse.mp3': [-16.59, -1.44],
  'Watcher of the Frozen Moon.mp3': [-26.93, -9.18],
  'Scourge of the Black Moon.mp3': [-21.45, -1.72],
  'General of the Black Crescent.mp3': [-16.69, -2.20],
  'Guard of the Frozen Throne.mp3': [-18.85, -0.97],
  'Amani.mp3': [-26.26, -7.48],
  'Amayas.mp3': [-25.91, -6.41],
  'Ashigaru.mp3': [-22.34, -5.72],
  'Barbe rousse.mp3': [-19.34, -2.63],
  'Berserk du crépuscule.mp3': [-18.08, -3.7],
  'Black beard.mp3': [-18.79, -2.78],
  'Boualem.mp3': [-23.17, -7.23],
  'Bouchra.mp3': [-20.43, -3.38],
  'Cavalier amazigh du desert.mp3': [-16.45, -4.0],
  'Cavalier des deux sabres.mp3': [-12.46, -0.47],
  'Celle qui pèse.mp3': [-29.47, -5.83],
  'Celui qui juge.mp3': [-19.08, -2.44],
  "dame aux ailes d'or.mp3": [-20.0, -3.7],
  'Damiyo.mp3': [-15.88, -0.9],
  'Eirick.mp3': [-19.46, -4.43],
  'faucon du zenith.mp3': [-17.62, -2.7],
  'Feriel.mp3': [-22.25, -4.09],
  'Gardienne de la balance.mp3': [-26.1, -7.99],
  'Guerrier au bouclier rond.mp3': [-19.19, -3.67],
  'Géant de glace.mp3': [-19.38, -4.36],
  'Hatamoto des cendres.mp3': [-17.18, -2.84],
  'Ibis des comptes.mp3': [-18.33, -1.39],
  'Ifrit el ahmar.mp3': [-16.15, -1.74],
  'Ifrit furtif.MP3': [-17.22, -3.63],
  'Jarl au marteau de guerre.mp3': [-18.52, -3.42],
  'Jormungandr.mp3': [-22.32, -4.68],
  'Kagutsuchi(1).MP3': [-19.4, -9.66],
  'Kenshi de la forge.mp3': [-17.42, -3.41],
  'Kusayla.mp3': [-19.07, -4.12],
  'La dame des neufs mondes.mp3': [-28.62, -13.09],
  'la devoreuse.mp3': [-18.80, -2.35],
  'Le passeur.mp3': [-21.47, -3.01],
  'Le renegat.mp3': [-14.54, -0.55],
  'lionne du soleil.mp3': [-17.98, -2.21],
  'Maitre des corbeaux.mp3': [-17.44, -2.38],
  'Maitre des Hieroglyphes.mp3': [-22.0, -1.14],
  'Maitre du marteau.mp3': [-15.91, -2.53],
  'Oni de la fournaise.mp3': [-17.73, -1.33],
  'Onna-musha.mp3': [-20.07, -5.73],
  'Pere des corbeaux.mp3': [-20.29, -3.03],
  'Piloe de la carrera.mp3': [-18.47, -3.73],
  'Prête de la bouche.mp3': [-16.92, -5.81],
  'Ronin du soleil rouge.mp3': [-23.57, -6.93],
  'Sahir des braises.mp3': [-24.25, -8.62],
  'Salem.mp3': [-21.47, -4.18],
  'Seigneur des machoires.mp3': [-18.65, -1.17],
  'Serpent de verre.mp3': [-19.53, -4.56],
  'Shogun.mp3': [-17.05, -3.62],
  'Susanoo.mp3': [-13.53, -0.81],
  'Tarek.mp3': [-19.29, -2.55],
  'Tengu.wav': [-20.55, -1.0],
  'Tiziri.mp3': [-16.13, -1.5],
  'Tojiro.mp3': [-17.42, -1.31],
  'Valkyrie de glace.mp3': [-16.35, -2.88],
  'Valkyrie des neufs nuits.mp3': [-21.5, -6.27],
  'Valkyrie du corbeau.mp3': [-21.7, -7.44],
  'Viking des trois hivers.mp3': [-19.82, -3.87],
  'Volva.mp3': [-18.07, -2.24],
  'Yamina.mp3': [-24.46, -7.82],
  // Lot ElevenLabs : les 118 créatures qui n'avaient pas de voix.
  'Samouraï du Dragon Rouge.mp3': [-20.01, -5.99],
  'Jarl du Dernier Rempart.mp3': [-20.0, -4.13],
  "Scorpion de l'Éclipse.mp3": [-20.0, -8.69],
  'Colosse du Verre Ardent.mp3': [-20.16, -3.53],
  'Valkyrie de la dernière aurore.mp3': [-20.01, -3.91],
  'Amiral des abysses.mp3': [-20.0, -5.59],
  'Serpent des deux rivages.mp3': [-19.98, -5.46],
  'Gardienne des sables ensevelis.mp3': [-20.0, -4.48],
  'Convoi des dunes.mp3': [-20.01, -6.83],
  'Gardienne des derniers noms.mp3': [-20.15, -3.36],
  'Veilleur des cendres.mp3': [-20.01, -5.21],
  'Orc des cendres.mp3': [-20.21, -3.51],
  "Chacal de la garde d'Amayas.mp3": [-16.26, -2.46],
  'Minotaure du tonnerre.mp3': [-20.0, -4.39],
  'Gardien du croissant givré.mp3': [-20.04, -3.51],
  'Loup briseur de banquise.mp3': [-20.26, -3.34],
  'Ours du tonnerre.mp3': [-20.01, -3.53],
  'Chevalier reptile du sel.mp3': [-20.02, -3.42],
  'Chevalier serpent des salines.mp3': [-20.04, -3.56],
  'Hibou archer des ramures.mp3': [-19.99, -9.22],
  'Chevalier-dragon des salines.mp3': [-20.0, -8.15],
  'Chevalier-chien des salines.mp3': [-20.0, -3.49],
  'Vieille tortue des salines.mp3': [-20.02, -3.37],
  'Lion des salines.mp3': [-18.48, -7.36],
  'Scarabée cuirassé de sel.mp3': [-20.2, -3.2],
  'Faucon cuirassé de sel.mp3': [-18.53, -9.23],
  'Girafe cuirassée de sel.mp3': [-19.99, -4.94],
  'Chevalier chat cuirassé de sel.mp3': [-20.21, -5.6],
  'Veilleur des citernes.mp3': [-20.0, -3.59],
  'Lionne des pistes royales.mp3': [-20.01, -5.82],
  'Guetteur corbeau.mp3': [-20.45, -3.44],
  'Lestrygon en armure.mp3': [-19.99, -3.7],
  'Cyclope berger.mp3': [-20.0, -3.94],
  'Polyphème, le Cyclope.mp3': [-20.01, -6.13],
  'Antiphatès, roi des Lestrygons.mp3': [-20.01, -3.88],
  'Lestrygon lanceur de rocs.mp3': [-20.02, -3.53],
  'Lestrygon des brumes.mp3': [-20.04, -3.47],
  "Polyphème l'aveuglé.mp3": [-20.03, -3.52],
  'Profanatrice des sanctuaires.mp3': [-20.02, -3.44],
  'Démolisseur des reliques.mp3': [-20.0, -7.0],
  "Archère des remparts d'ocre.mp3": [-20.0, -5.81],
  'Vigie des glaces.mp3': [-20.08, -3.49],
  'Harponneur des digues.mp3': [-20.0, -7.28],
  'Veilleuse des cendres.mp3': [-20.0, -7.5],
  'Traqueur des dunes muettes.mp3': [-20.02, -3.52],
  'Ombre des hauts-fonds.mp3': [-19.99, -4.58],
  'Novice des cendres.mp3': [-20.08, -3.47],
  'Chasseuse de braise.mp3': [-20.0, -5.52],
  'Messagère des cendres.mp3': [-20.0, -6.69],
  'Garde du voile.mp3': [-20.1, -3.44],
  'Rôdeuse des tombes.mp3': [-20.14, -3.41],
  'Sentinelle du brasier.mp3': [-20.16, -3.51],
  'Voileuse des abysses.mp3': [-19.99, -4.05],
  'Orochi.mp3': [-19.99, -6.7],
  'Archer samouraï des cendres.mp3': [-20.0, -4.31],
  'Ninja samouraï des toits.mp3': [-20.0, -4.9],
  'Le Ninja de la vengeance.mp3': [-20.01, -4.36],
  'Ninja samouraï des ombres.mp3': [-20.01, -3.57],
  'Ba du dernier souffle.mp3': [-20.02, -3.52],
  'Archer du voile funèbre.mp3': [-20.05, -3.44],
  'Chacal du seuil.mp3': [-20.0, -6.58],
  'Uræus du seuil.mp3': [-20.08, -3.46],
  'Porteur de la plume.mp3': [-20.0, -5.29],
  'Scarabée du natron.mp3': [-20.14, -3.51],
  'Veuve des urnes.mp3': [-20.0, -3.74],
  'Gardien des sept sceaux.mp3': [-20.04, -3.48],
  'Lecteur du dernier nom.mp3': [-20.06, -3.51],
  'Professeure du Temps.mp3': [-20.01, -3.52],
  'Dragon des sables.mp3': [-20.01, -4.87],
  'Dragon du brasier.mp3': [-20.0, -7.05],
  'Drake des marées.mp3': [-20.0, -4.02],
  'Dragon des profondeurs.mp3': [-20.0, -4.57],
  'Dragon de la malédiction.mp3': [-20.0, -6.44],
  'Dragon du givre.mp3': [-20.0, -5.11],
  'Mousse des galiotes.mp3': [-20.0, -8.33],
  'Raïs de la galiote.mp3': [-20.0, -8.32],
  'Le Brûlot.mp3': [-21.89, -3.42],
  'Tercio de cuivre.mp3': [-20.0, -4.59],
  'Cotre de course.mp3': [-20.13, -3.33],
  'Négociant des prises.mp3': [-20.1, -3.49],
  'Galion de la flotte.mp3': [-20.0, -3.55],
  'La légende du Hollandais volant.mp3': [-20.0, -5.37],
  'Fennec des décombres.mp3': [-20.28, -3.52],
  'Gerboise des ruines.mp3': [-20.14, -3.42],
  'Scarabée des sceaux.mp3': [-20.19, -3.47],
  'Scorpion du seuil.mp3': [-20.36, -3.35],
  'Manticore des dunes.mp3': [-20.0, -6.59],
  'Porteuse de cruches.mp3': [-20.01, -3.52],
  'Traqueuse du givre silencieux.mp3': [-20.0, -3.84],
  'Assassin des braises voilées.mp3': [-20.14, -3.27],
  'Géant au tyrannosaure.mp3': [-20.05, -3.55],
  'Aksil, le Rempart des ergs.mp3': [-20.0, -10.21],
  'Chasseur des épreuves.mp3': [-19.99, -8.34],
  'Dune marchante.mp3': [-20.0, -5.46],
  'Scribe de la Liste.mp3': [-20.04, -3.53],
  'Anqa.mp3': [-20.0, -3.55],
  'Djinn des cendres vengeresses.mp3': [-20.15, -3.46],
  'Braisier du souk.mp3': [-20.0, -7.53],
  'Ounès, le Berger des âmes.mp3': [-20.0, -4.55],
  "Haldor, l'Élu des tempêtes.mp3": [-20.01, -5.05],
  'Scalde des runes.mp3': [-20.14, -3.5],
  'Drakkar à tête de dragon.mp3': [-20.0, -8.02],
  'Léviathan.mp3': [-20.0, -5.29],
  'Bakunawa.mp3': [-20.0, -4.06],
  'Corbeau de givre.mp3': [-20.08, -3.45],
  'Veilleuse au corbeau noir.mp3': [-20.12, -3.4],
  'Sorcier du ressac noir.mp3': [-20.03, -3.37],
  'Le cavalier sans nom.mp3': [-20.16, -3.48],
  'Le cavalier de vapeur.mp3': [-20.13, -3.46],
  'Le cavalier du ressac gelé.mp3': [-20.26, -3.47],
  'Griffon des dunes gelées.mp3': [-20.14, -3.54],
  'Le cavalier des dunes gelées.mp3': [-20.2, -3.39],
  'Le cavalier du cimetière.mp3': [-20.05, -3.39],
  'Le cavalier du bûcher.mp3': [-20.23, -3.45],
  'Archer du pachyderme ardent.mp3': [-20.0, -6.89],
  'Chevalier sacré des braises.mp3': [-20.0, -7.98],
  "Chevalière à l'arbalète.mp3": [-20.26, -3.49],
  "L'Empereur du Colisée.mp3": [-20.01, -6.2],
});

/**
 * Le gain d'un bruitage du catalogue, d'après sa mesure. Un nom inconnu — un
 * son ajouté sans passer par la mesure — joue à son niveau d'origine.
 */
export function gainEchantillon(nom) {
  return gainDepuisMesure(RPG_NIVEAUX_ECHANTILLONS[nom]);
}

/**
 * Le gain d'une voix d'arrivée, d'après la mesure de son fichier.
 *
 * `fichier` peut être le nom livré (`Tengu.wav`) ou l'adresse publique que le
 * lecteur reçoit de `rpgArrivalVoiceUrl` (`/Tengu.wav`,
 * `/dame%20aux%20ailes%20d'or.mp3`) : le nom est relu dans l'adresse, puis
 * désechappé.
 */
export function gainVoixArrivee(fichier) {
  const brut = String(fichier ?? '').split(/[?#]/u, 1)[0];
  const nom = brut.slice(brut.lastIndexOf('/') + 1);
  let decode = nom;
  try {
    decode = decodeURIComponent(nom);
  } catch { /* adresse mal formée : le nom brut reste la clé */ }
  return gainDepuisMesure(RPG_NIVEAUX_VOIX[brut] ?? RPG_NIVEAUX_VOIX[nom] ?? RPG_NIVEAUX_VOIX[decode]);
}

/**
 * Le niveau d'écoute des musiques : 16 dB sous les bruitages et les voix. La
 * musique dure tout le duel ; elle doit rester derrière chaque effet, même la
 * pièce d'or, abaissée exprès vers -30 LUFS.
 */
export const RPG_NIVEAU_MUSIQUE_LUFS = -36;

/**
 * Le niveau intégré (LUFS) de chaque piste livrée, mesuré avec
 * `ffmpeg -i piste.mp3 -af ebur128 -f null -`. Neuf décibels séparent la piste
 * la plus douce de la plus forte : un volume unique ne peut pas les équilibrer.
 */
export const RPG_NIVEAUX_MUSIQUES = Object.freeze({
  'Acoustic Guitar Solo (Cover).mp3': -14.1,
  'Desert Solitude with Percussion.mp3': -17.3,
  'clash-of-sands.mp3': -14.5,
  'celestial-horizon.mp3': -14.5,
  'les ruines de tipaza.mp3': -14.8,
  'stepanbel_pirates_main-01.mp3': -9.9,
  'coral-sanctuary.mp3': -14.5,
  'sands-of-fate.mp3': -14.5,
  'arabian-travel.mp3': -11.1,
  'Viking Howl.mp3': -15.8,
  'Viking Howl (Take 2).mp3': -15.8,
  'full-track.mp3': -8.2,
  'WayOfTheBushidoWithGeishaVocals.mp3': -13.5,
  'CherryBlossomStrings(Extended).mp3': -15.2,
  'blades-of-destiny.mp3': -14.5,
  'Last Valkyrie song.mp3': -12.0,
  'Egypt.mp3': -9.1,
  'raspberrymusic - A Vikings.mp3': -14.4,
  'Le Sceau de Sang (Instrumental).mp3': -16.3,
  'Le Sceau de Sang (Instrumental) (1).mp3': -16.0,
  'Cathedral_of_Ash.mp3': -12.2,
  'Nocturne_of_the_Last_Hand.mp3': -15.0,
  'breath-of-the-predator.mp3': -13.0,
});

/** Une piste ajoutée sans mesure est supposée au niveau courant des autres. */
const NIVEAU_MUSIQUE_COURANT = -14.5;

/** Le volume qui amène une piste au niveau d'écoute des musiques. */
export function gainMusique(fichier) {
  const nom = String(fichier ?? '').split('/').pop();
  return gainDepuisNiveau(RPG_NIVEAUX_MUSIQUES[nom] ?? NIVEAU_MUSIQUE_COURANT, RPG_NIVEAU_MUSIQUE_LUFS);
}
