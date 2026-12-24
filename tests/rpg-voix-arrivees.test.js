/**
 * Voix d'arrivée des créatures — le rapprochement entre les fichiers « Game
 * voices » déposés à la racine de `public/` et les cartes du Sablier.
 *
 * Les noms livrés ne sont presque jamais les identifiants des cartes
 * (« Damiyo » → le Daimyō du Soleil rouge, « Shogun » → le Samouraï du Torii,
 * « Viking des trois hivers » → le Berserk des trois hivers, « Serpent de
 * verre » → la Vipère de verre…). Ces tests figent le rapprochement : chaque
 * voix appartient à une carte existante, aucune voix du lot ne reste orpheline
 * et aucune piste de musique ne se glisse dans le catalogue des voix.
 *
 * Ils vérifient aussi le contrat d'exécution : le moteur journalise toute
 * entrée en jeu (la page y lit la voix), la carte qui a une voix supplante son
 * accueil générique, et `RpgAudioPlayer.playCardVoice` lance le bon fichier,
 * une seule voix à la fois, en respectant le son coupé.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  RPG_ARRIVAL_VOICE_CARD_IDS,
  RPG_ARRIVAL_VOICE_FILES,
  rpgACarteUneVoix,
  rpgArrivalVoiceFile,
  rpgArrivalVoiceUrl,
  rpgRetoursTenaciteEntreEtats,
} from '../src/games/rpgArrivalVoices.js';
import { cardById } from '../src/games/rpgCards.js';
import {
  rpgConsommerArriveesCreature,
  rpgConsommerArriveesDwarf,
  rpgConsommerArriveesNavire,
  rpgConsommerArriveesPirate,
  rpgJouerCreature,
  rpgBlesserCreature,
  rpgFinDeTour,
  rpgNouveauDuel,
} from '../src/games/rpgDuel.js';
import { RpgAudioPlayer } from '../src/games/rpgAudio.js';
import { gainVoixArrivee } from '../src/games/rpgNiveauxSons.js';

const PUBLIC = new URL('../public/', import.meta.url);

/** Les deux courts MP3 de `public/` qui ne sont pas des voix de carte. */
const DEJA_BRANCHES = new Set([
  'La dévoreuse(1).MP3', // ancienne voix remplacée
  "Djinn d'éclair.mp3", // remplacée par Djinn de foudre
  'arrow_flying_whoosh__#3-1793624133130.mp3',
  'arrow_whoosh_effect_#4-1793623057823.mp3',
  'growling_dog_for_1.5_#3-1793621698219.mp3',
  'short_sacred_voice_a_#2-1793622835719.mp3',
  'sword_breaking.mp3', // bruitage, pas une voix
  'viking warrior battle cry with horn.mp3', // bruitage `victoire`
  '26509 Thunder spark transition-full.mp3', // bruitage `foudre_marteau`
]);

/**
 * Les bruitages WAV de `public/` qui ne sont pas des voix : l'accueil nain et
 * le dialogue pirate vivent déjà dans `rpgAudio.js` / `rpgDwarfAudio.js`.
 */
const WAV_DEJA_BRANCHES = new Set([
  'Dwarf_Dialogue_Vocal_My_Axe_Shall_Speak_For_Me.wav',
  'Pirate_Dialogue_Alright.wav',
  // Le foley de glace, source du bruitage `freeze_impact` (`ice-freeze.wav`).
  'IceFoley 6095_90_1.wav',
]);

const fichiersVoix = readdirSync(PUBLIC)
  .filter((nom) => /\.(mp3|wav)$/i.test(nom))
  .map((nom) => ({ nom, taille: readFileSync(join(fileURLToPath(PUBLIC), nom)).byteLength }))
  .filter(({ nom, taille }) => taille < 1_000_000
    // T01–T12 (et les quatre parties T08) sont des pistes audio existantes,
    // pas des répliques d'arrivée de cartes.
    && !/^T(?:0[1-9]|1[0-2])[a-d]?\.mp3$/i.test(nom)
    && !DEJA_BRANCHES.has(nom) && !WAV_DEJA_BRANCHES.has(nom))
  .map(({ nom }) => nom);

function duelDeTest() {
  const deck = Array.from({ length: 30 }, () => 'fennec-des-decombres');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => 0.42 });
  duel.mulliganFait = { joueur: true, sorcier: true };
  duel.tour = 'joueur';
  for (const cote of ['joueur', 'sorcier']) {
    duel[cote].mana = { braise: 10, eau: 10, sable: 10, neige: 10, tenebres: 10 };
    duel[cote].manaMax = { ...duel[cote].mana };
    duel[cote].main = [];
    duel[cote].creatures = [];
  }
  return duel;
}

function donner(duel, cote, carteId) {
  duel[cote].main.push(carteId);
}

test('chaque voix appartient à une créature ou à un héros du jeu', () => {
  assert.equal(RPG_ARRIVAL_VOICE_CARD_IDS.length, 222, 'les lots comptent 222 cartes');
  for (const carteId of RPG_ARRIVAL_VOICE_CARD_IDS) {
    const carte = cardById(carteId);
    assert.ok(carte, `${carteId} est une carte du jeu`);
    assert.ok(['creature', 'hero'].includes(carte.kind),
      `${carteId} (${carte.name}) est une créature ou un héros — jamais une magie, un terrain ni un jeton`);
  }
});

test('le nouveau lot associe chaque enregistrement à sa carte et remplace les voix annoncées', () => {
  const lot = {
    'le-chasseur-d-ocracoke': "Le chasseur d'ocracoke.mp3", kraken: 'Le kraken.mp3',
    'tislit-des-aures': 'Tislit.mp3', 'chien-du-guet': 'chien de guet.mp3',
    'faiseur-de-passage': 'faiseur de passage.mp3', 'faussoyeur-des-dunes': 'faussoyeur des dunes.mp3',
    'ghul-des-cendres': 'ghul des cendres.mp3', 'guetteur-du-beffroi': 'guetteur du beffroi.mp3',
    'la-devoreuse': 'la devoreuse.mp3', 'loup-des-neiges': 'loup des neiges.mp3',
    'momie-de-lin': 'momie de lin.mp3', 'ouvrier-du-natron': 'ouvrier du natron.mp3',
    'scribe-des-feuillets': 'scribe des feuillets.mp3', 'sonneur-fele': 'sonneur felé.mp3',
    'veilleuse-des-citernes': 'veilleuse des citernes.mp3', salem: 'Salem.mp3',
    'ifrit-al-ahmar': 'Ifrit el ahmar.mp3',
  };
  for (const [id, nom] of Object.entries(lot)) {
    assert.equal(rpgArrivalVoiceFile(id), nom);
    assert.ok(cardById(id));
    assert.ok(gainVoixArrivee(rpgArrivalVoiceUrl(id)) > 0);
    assert.equal(gainVoixArrivee(rpgArrivalVoiceUrl(id)), gainVoixArrivee(nom));
  }
  assert.match(rpgArrivalVoiceUrl('salem'), /\?v=674f8c1$/);
  assert.match(rpgArrivalVoiceUrl('ifrit-al-ahmar'), /\?v=674f8c1$/);
});

test('Les quatorze Soldats de la Lune utilisent leurs voix anglaises', () => {
  const voix = {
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
  };
  for (const [id, fichier] of Object.entries(voix)) {
    assert.ok(cardById(id), `${id} existe`);
    assert.equal(rpgArrivalVoiceFile(id), fichier);
    assert.ok(rpgArrivalVoiceUrl(id).endsWith(encodeURIComponent(fichier)));
    assert.ok(Number.isFinite(gainVoixArrivee(fichier)) && gainVoixArrivee(fichier) > 0);
  }
});

test('le rapprochement des noms approximatifs est figé', () => {
  // Les fichiers dont le nom ne dit pas la carte, un par un.
  const attendus = {
    'daimyo-du-soleil-rouge': 'Damiyo.mp3',
    'samourai-du-torii': 'Shogun.mp3',
    'vipere-de-verre': 'Serpent de verre.mp3',
    'geant-des-banquises': 'Géant de glace.mp3',
    'valkyrie-des-glaces': 'Valkyrie de glace.mp3',
    'valkyrie-au-corbeau': 'Valkyrie du corbeau.mp3',
    'valkyrie-des-neuf-nuits': 'Valkyrie des neufs nuits.mp3',
    'berserk-des-trois-hivers': 'Viking des trois hivers.mp3',
    'passeur-au-masque-de-chacal': 'Le passeur.mp3',
    'lionne-du-midi-ardent': 'lionne du soleil.mp3',
    'dame-aux-ailes-d-or': "dame aux ailes d'or.mp3",
    'faucon-du-zenith': 'faucon du zenith.mp3',
    'seigneur-des-machoires': 'Seigneur des machoires.mp3',
    'cavalier-amazigh-du-desert': 'Cavalier amazigh du desert.mp3',
    'la-barbe-rousse': 'Barbe rousse.mp3',
    'la-barbe-noire': 'Black beard.mp3',
    'kagutsuchi-flamme-originelle': 'Kagutsuchi(1).MP3',
    'la-devoreuse': 'la devoreuse.mp3',
    'kusayla-roi-des-imazighen': 'Kusayla.mp3',
    'ifrit-al-ahmar': 'Ifrit el ahmar.mp3',
    'maitre-des-hieroglyphes': 'Maitre des Hieroglyphes.mp3',
    'maitre-du-marteau': 'Maitre du marteau.mp3',
    'maitre-des-corbeaux': 'Maitre des corbeaux.mp3',
    // Second lot : 14 voix, dont 8 dont le fichier ne dit pas la carte.
    'ashigaru-des-braises': 'Ashigaru.mp3',
    'ronin-du-soleil-rouge': 'Ronin du soleil rouge.mp3',
    'tengu-du-mont-ardent': 'Tengu.wav',
    'pretre-de-la-bouche': 'Prête de la bouche.mp3',
    'pilote-de-la-carreira': 'Piloe de la carrera.mp3',
    'djinn-de-foudre': 'Djinn de foudre.mp3',
    'dame-des-neuf-mondes': 'La dame des neufs mondes.mp3',
    tarek: 'Tarek.mp3',
    // Troisième lot : 9 voix, dont 4 au nom approché.
    'eirik-du-premier-serment': 'Eirick.mp3',
    'ifrit-des-ergs': 'Ifrit furtif.MP3',
    'volva-soigneuse': 'Volva.mp3',
    'amani-des-ksour': 'Amani.mp3',
    'amayas-du-hoggar': 'Amayas.mp3',
    'bouchra-guerriere-des-cretes': 'Bouchra.mp3',
    'tiziri-du-djurdjura': 'Tiziri.mp3',
  };
  for (const [carteId, fichier] of Object.entries(attendus)) {
    assert.equal(rpgArrivalVoiceFile(carteId), fichier, `${carteId} parle avec ${fichier}`);
  }
  // Les cartes dont le nom du fichier suffit.
  for (const carteId of ['susanoo', 'jormungandr', 'salem', 'yamina', 'boualem',
    'cavalier-des-deux-sabres', 'celui-qui-juge', 'jarl-au-marteau-de-guerre',
    'berserk-du-crepuscule', 'oni-de-la-fournaise', 'onna-musha-des-cendres',
    'kenshi-de-la-forge', 'tojiro-le-pourfendeur', 'celui-qui-juge', 'salem',
    // Second lot, dont le fichier porte le nom de la carte.
    'hatamoto-des-cendres', 'gardienne-de-la-balance', 'ibis-des-comptes',
    'celle-qui-pese', 'le-renegat', 'pere-des-corbeaux',
    // Troisième lot, dont le fichier porte le nom de la carte.
    'guerrier-au-bouclier-rond', 'sahir-des-braises']) {
    assert.ok(rpgArrivalVoiceFile(carteId), `${carteId} a bien une voix`);
  }
});

test('chaque voix est un fichier court livré dans public/, une seule fois', () => {
  const vus = new Set();
  for (const [carteId, fichier] of Object.entries(RPG_ARRIVAL_VOICE_FILES)) {
    assert.equal(vus.has(fichier), false, `${fichier} n'est attribué qu'à une carte (${carteId})`);
    vus.add(fichier);
    const octets = readFileSync(new URL(fichier, PUBLIC)).byteLength;
    // Les cris de petites bêtes (gerboise, scarabée) tiennent en moins d'une
    // seconde : 10 Ko suffisent à écarter un fichier vide.
    assert.ok(octets > 10_000, `${fichier} n'est pas un fichier vide`);
    assert.ok(octets < 200_000,
      `${fichier} est une voix d'arrivée (${octets} octets), pas une piste de musique`);
  }
});

test('aucune voix du lot ne reste orpheline — et aucune musique ne s’y invite', () => {
  // Les pistes T01–T12 et les bruitages connus sont exclus du comptage ;
  // toutes les autres petites voix sont associées à une carte.
  assert.equal(fichiersVoix.length, 222, 'le dépôt livre exactement 222 voix de créature utilisées');
  const attribues = new Set(Object.values(RPG_ARRIVAL_VOICE_FILES));
  for (const nom of fichiersVoix) {
    assert.ok(attribues.has(nom), `${nom} est attribué à une carte`);
  }
  for (const nom of attribues) {
    assert.ok(fichiersVoix.includes(nom), `${nom} vit bien dans public/`);
  }
});

test('l’adresse publique encode le nom du fichier sans toucher à la base', () => {
  const url = rpgArrivalVoiceUrl('dame-aux-ailes-d-or');
  assert.ok(url.endsWith("dame%20aux%20ailes%20d'or.mp3"), url);
  assert.ok(url.startsWith('/'), 'base publique de repli hors Vite');
  assert.equal(rpgArrivalVoiceUrl(cardById('salem')), '/Salem.mp3?v=674f8c1', 'une fiche de carte suffit et le cache est renouvelé');
  assert.equal(rpgArrivalVoiceUrl('tour-de-braise'), null, 'les tours se taisent');
  assert.equal(rpgArrivalVoiceUrl('corsaire'), null, 'un jeton n’a pas de voix');
  assert.equal(rpgArrivalVoiceUrl(null), null);
  assert.equal(rpgArrivalVoiceUrl('toString'), null, 'aucune clé héritée ne fait parler une carte');
  assert.equal(rpgACarteUneVoix('susanoo'), true);
  assert.equal(rpgACarteUneVoix('susanoo-n-est-pas-une-carte'), false);
});

test('le moteur journalise toute entrée en jeu, voix ou non', () => {
  const duel = duelDeTest();
  donner(duel, 'joueur', 'susanoo');
  const pose = rpgJouerCreature(duel, 'joueur', 'susanoo');
  assert.equal(pose.ok, true);
  assert.deepEqual(rpgConsommerArriveesCreature(duel), [{
    entityId: pose.entite.id,
    carteId: 'susanoo',
    cote: 'joueur',
  }]);
  assert.deepEqual(rpgConsommerArriveesCreature(duel), [], 'le journal se vide à la consommation');

  // Une carte sans voix passe par le même journal : la page décide.
  donner(duel, 'sorcier', 'fennec-des-decombres');
  assert.equal(rpgJouerCreature(duel, 'sorcier', 'fennec-des-decombres').ok, true);
  const sansVoix = rpgConsommerArriveesCreature(duel);
  assert.equal(sansVoix.length, 1);
  assert.equal(sansVoix[0].cote, 'sorcier');
  assert.equal(rpgACarteUneVoix(sansVoix[0].carteId), false);
});

test('Une voix de la Lune est journalisée à l’arrivée, même en réponse adverse', () => {
  const duel = duelDeTest();
  donner(duel, 'joueur', 'vampire-des-braises');
  assert.ok(rpgJouerCreature(duel, 'joueur', 'vampire-des-braises').ok);
  rpgConsommerArriveesCreature(duel);
  duel.tour = 'sorcier'; duel.fenetreReponse = true;
  donner(duel, 'joueur', 'general-du-croissant-noir');
  const pose = rpgJouerCreature(duel, 'joueur', 'general-du-croissant-noir');
  assert.ok(pose.ok);
  const [arrivee] = rpgConsommerArriveesCreature(duel);
  assert.equal(arrivee.carteId, 'general-du-croissant-noir');
  assert.equal(rpgArrivalVoiceFile(arrivee.carteId), 'General of the Black Crescent.mp3');
});

test('Tenacité rejoue la voix existante une fois au vrai retour, pour les deux camps', () => {
  for (const cote of ['joueur', 'sorcier']) {
    const duel = duelDeTest();
    duel.tour = cote;
    donner(duel, cote, 'maitre-du-marteau');
    const maitre = rpgJouerCreature(duel, cote, 'maitre-du-marteau', 'sorcier').entite;
    assert.ok(maitre);
    assert.ok(rpgArrivalVoiceFile(maitre.carteId));
    rpgConsommerArriveesCreature(duel);
    rpgBlesserCreature(duel, cote, maitre.id, 20, 'braise');
    assert.deepEqual(rpgConsommerArriveesCreature(duel), [], 'la mort ne joue pas la voix de retour');
    rpgFinDeTour(duel);
    assert.deepEqual(rpgConsommerArriveesCreature(duel), [], 'aucune voix avant le retour effectif');
    rpgFinDeTour(duel);
    const revenu = duel[cote].creatures.find((entite) => entite.carteId === maitre.carteId);
    assert.ok(revenu);
    assert.deepEqual(rpgConsommerArriveesCreature(duel), [{
      entityId: revenu.id, carteId: maitre.carteId, cote, origine: 'tenacite',
    }]);
    assert.deepEqual(rpgConsommerArriveesCreature(duel), [], 'la voix ne se rejoue pas au rendu suivant');
    rpgBlesserCreature(duel, cote, revenu.id, 20, 'braise');
    rpgFinDeTour(duel);
    rpgFinDeTour(duel);
    assert.deepEqual(rpgConsommerArriveesCreature(duel), [], 'pas de seconde renaissance');
  }
});

test('les instantanés PvP détectent uniquement les retours de Tenacité effectifs', () => {
  const avant = {
    joueur: { creatures: [], retoursProgrammes: [{ carteId: 'maitre-du-marteau', tenacite: true }] },
    sorcier: { creatures: [], retoursProgrammes: [{ carteId: 'la-barbe-rousse', tenacite: true }] },
  };
  const apres = {
    joueur: { creatures: [{ id: 'nouveau', carteId: 'maitre-du-marteau', tenaciteDisponible: false }], retoursProgrammes: [] },
    sorcier: { creatures: [], retoursProgrammes: avant.sorcier.retoursProgrammes },
  };
  assert.deepEqual(rpgRetoursTenaciteEntreEtats(avant, apres), [
    { entityId: 'nouveau', carteId: 'maitre-du-marteau', cote: 'joueur', origine: 'tenacite' },
  ]);
  assert.deepEqual(rpgRetoursTenaciteEntreEtats(apres, apres), [], 'une mise à jour identique ne rejoue rien');
  assert.deepEqual(rpgRetoursTenaciteEntreEtats(avant, avant), [], 'pas de voix si le retour attend');
});

test('La Barbe-Rousse et le Berserk du crépuscule entrent en jeu avec leur propre voix', () => {
  const duel = duelDeTest();
  donner(duel, 'joueur', 'la-barbe-rousse');
  assert.equal(rpgJouerCreature(duel, 'joueur', 'la-barbe-rousse').ok, true);
  const arrivees = rpgConsommerArriveesCreature(duel);
  assert.deepEqual(arrivees.map((entree) => entree.carteId), ['la-barbe-rousse']);
  // Le jeton Corsaire créé par l'amiral n'est pas une arrivée : il ne parle pas.
  assert.equal(duel.joueur.creatures.length, 2);
  assert.deepEqual(rpgConsommerArriveesCreature(duel), []);
  // Les journaux génériques existent toujours : la page les tait, pas le moteur.
  assert.equal(rpgConsommerArriveesPirate(duel).length, 1);
  assert.deepEqual(rpgConsommerArriveesNavire(duel), []);

  donner(duel, 'sorcier', 'berserk-du-crepuscule');
  assert.equal(rpgJouerCreature(duel, 'sorcier', 'berserk-du-crepuscule').ok, true);
  assert.deepEqual(rpgConsommerArriveesCreature(duel).map((entree) => entree.carteId),
    ['berserk-du-crepuscule']);
  // Le Berserk garde sa réplique naine dans le journal générique — la voix
  // propre de la carte la remplace à l'écoute.
  assert.deepEqual(rpgConsommerArriveesDwarf(duel).map((entree) => entree.carteId),
    ['berserk-du-crepuscule']);
});

class FakeAudio {
  constructor(src) {
    this.src = src;
    this.preload = '';
    this.volume = 1;
    this.currentTime = 0;
    this.paused = true;
    FakeAudio.instances.push(this);
  }

  play() {
    this.paused = false;
    FakeAudio.lectures.push({ src: this.src, volume: this.volume });
    return Promise.resolve();
  }

  pause() { this.paused = true; }

  removeAttribute() { this.src = ''; }

  load() {}
}
FakeAudio.instances = [];
FakeAudio.lectures = [];

function playerDeTest() {
  FakeAudio.instances = [];
  FakeAudio.lectures = [];
  const precedent = globalThis.window;
  globalThis.window = { Audio: FakeAudio };
  const player = new RpgAudioPlayer();
  return { player, rendre: () => { globalThis.window = precedent; } };
}

test('RpgAudioPlayer joue la voix de la carte, une seule à la fois', () => {
  const { player, rendre } = playerDeTest();
  try {
    const dame = rpgArrivalVoiceUrl('dame-aux-ailes-d-or');
    assert.equal(player.playCardVoice(dame), true);
    assert.equal(FakeAudio.lectures.length, 1);
    assert.ok(FakeAudio.lectures[0].src.endsWith("dame%20aux%20ailes%20d'or.mp3"));
    // Chaque voix est ramenée au niveau commun d'après la mesure de son
    // fichier : « La Dame aux ailes d'or » est mesurée à -20,0 LUFS.
    assert.ok(Math.abs(FakeAudio.lectures[0].volume - gainVoixArrivee("dame aux ailes d'or.mp3")) < 1e-9);

    // La deuxième arrivée coupe la première : le duel ne les chevauche pas.
    assert.equal(player.playCardVoice(rpgArrivalVoiceUrl('salem')), true);
    const premier = player.cardVoiceAudios.get(dame);
    assert.equal(premier.paused, true, 'la voix précédente est mise en pause');
    assert.equal(FakeAudio.lectures.length, 2);

    // Une même carte réutilise son élément au lieu d'en empiler un nouveau.
    const avant = FakeAudio.instances.length;
    assert.equal(player.playCardVoice(dame), true);
    assert.equal(FakeAudio.instances.length, avant, 'aucun élément audio de plus');
    assert.equal(player.cardVoiceAudios.size, 2);
    assert.equal(player.cardVoiceAudios.get(dame).paused, false);
  } finally {
    player.destroy();
    rendre();
  }
});

test('une voix préchargée attend sans jouer, et se coupe si la créature est contrée', () => {
  const { player, rendre } = playerDeTest();
  try {
    const url = rpgArrivalVoiceUrl('susanoo');
    // Le lecteur construit les bruitages du catalogue ; la voix, elle, n'existe
    // pas encore.
    const elementsAvant = FakeAudio.instances.length;
    // Précharger n'est pas jouer : le fichier est prêt, l'enceinte se tait.
    assert.equal(player.prechargerVoix(url), true);
    assert.equal(FakeAudio.lectures.length, 0, 'préparer une voix ne la joue pas');
    assert.equal(FakeAudio.instances.length, elementsAvant + 1, 'un seul élément audio est créé');
    assert.equal(FakeAudio.instances.at(-1).preload, 'auto', 'l’élément télécharge son fichier d’avance');

    // La lecture réutilise l'élément préparé : pas de second téléchargement au
    // moment du geste, la voix part tout de suite.
    assert.equal(player.playCardVoice(url), true);
    assert.equal(FakeAudio.instances.length, elementsAvant + 1, 'aucun élément de plus à la lecture');
    assert.equal(FakeAudio.lectures.length, 1);
    assert.equal(player.cardVoiceAudios.get(url).paused, false);

    // Une créature contrée n'achève pas son cri.
    player.couperVoix();
    assert.equal(player.cardVoiceAudios.get(url).paused, true, 'la voix est coupée');
    assert.equal(player.cardVoiceCourante, null, 'plus aucune voix en cours');
    player.couperVoix(); // sans voix en cours, rien ne casse

    // Une adresse vide ne prépare rien.
    assert.equal(player.prechargerVoix(null), false);
    assert.equal(player.prechargerVoix(''), false);
  } finally {
    player.destroy();
    rendre();
  }
});

test('une voix ne se joue jamais quand le son est coupé', () => {
  const { player, rendre } = playerDeTest();
  try {
    const url = rpgArrivalVoiceUrl('susanoo');
    player.setMuted(true);
    assert.equal(player.playCardVoice(url), false);
    assert.equal(FakeAudio.lectures.length, 0);

    player.setMuted(false);
    player.setVolumeVoix(0);
    assert.equal(player.playCardVoice(url), false);
    assert.equal(FakeAudio.lectures.length, 0);

    assert.equal(player.playCardVoice(null), false, 'aucune adresse, aucun son');
  } finally {
    player.destroy();
    rendre();
  }
});

test('les arrivées d’un même relevé sont décalées, et le démontage les coupe', async () => {
  const { player, rendre } = playerDeTest();
  try {
    const premiere = rpgArrivalVoiceUrl('susanoo');
    const seconde = rpgArrivalVoiceUrl('salem');
    assert.equal(player.playCardVoice(premiere, 0), true);
    assert.equal(player.playCardVoice(seconde, 0.05), true);
    assert.equal(FakeAudio.lectures.length, 1, 'la seconde voix attend son tour');
    await new Promise((resolve) => { setTimeout(resolve, 90); });
    assert.equal(FakeAudio.lectures.length, 2, 'puis elle parle à son tour');

    // Le démontage annule les départs en attente.
    assert.equal(player.playCardVoice(premiere, 0.2), true);
    player.destroy();
    await new Promise((resolve) => { setTimeout(resolve, 260); });
    assert.equal(FakeAudio.lectures.length, 2, 'aucune voix ne parle après le démontage');
  } finally {
    rendre();
  }
});

test('les nouvelles cartes utilisent les voix déposées', () => {
  const voix = {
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
    'djinn-de-foudre': 'Djinn de foudre.mp3',
  };
  for (const [id, fichier] of Object.entries(voix)) {
    assert.ok(cardById(id), id);
    assert.equal(rpgArrivalVoiceFile(id), fichier);
    assert.equal(rpgArrivalVoiceUrl(id), `/${encodeURIComponent(fichier)}`);
    assert.ok(gainVoixArrivee(fichier) > 0);
  }
});
