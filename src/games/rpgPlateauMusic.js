/**
 * Musiques MP3 du Sablier : thème principal hors parties et pistes dédiées aux plateaux.
 *
 * - Hors parties (menus, atelier de decks, souk, catalogue, récit, paramètres…) :
 *   `Desert Solitude with Percussion.mp3` tourne en boucle comme thème principal.
 * - En partie (`ecran === 'partie'`) : le thème principal s'efface au profit de la
 *   piste du plateau du duel. **Tout plateau a son morceau** : le son du duel
 *   vient de la table, jamais d'une ambiance de tour — il n'existe plus de
 *   boucle synthétisée par tour pour doubler ou remplacer la piste du plateau.
 */

import { gainMusique } from './rpgNiveauxSons.js';

const RPG_PUBLIC_BASE = import.meta.env?.BASE_URL ?? '/';
const RPG_AUDIO_BASE = `${RPG_PUBLIC_BASE}audio/`;

export const RPG_MAIN_THEME_FILE = `${RPG_PUBLIC_BASE}Desert Solitude with Percussion.mp3`;

const RPG_SNOW_MUSIC_FILES = Object.freeze([
  `${RPG_PUBLIC_BASE}Viking Howl.mp3`,
  `${RPG_PUBLIC_BASE}Viking Howl (Take 2).mp3`,
  // La piste complète livrée dans public/audio entre dans le même tirage.
  `${RPG_AUDIO_BASE}full-track.mp3`,
]);
const RPG_JAPANESE_MUSIC_FILES = Object.freeze([
  `${RPG_AUDIO_BASE}WayOfTheBushidoWithGeishaVocals.mp3`,
  `${RPG_PUBLIC_BASE}CherryBlossomStrings(Extended).mp3`,
]);

export const RPG_PLATEAU_MUSIC_FILES = Object.freeze({
  // « Celestial Horizon » (DoubleShark), pour les six étages de la Tour des Souverains.
  'galaxie-des-heures': `${RPG_AUDIO_BASE}celestial-horizon.mp3`,
  'table-des-heures': `${RPG_PUBLIC_BASE}Acoustic Guitar Solo (Cover).mp3`,
  // « Clash of Sands » (DoubleShark).
  'erg-du-sahara': `${RPG_AUDIO_BASE}clash-of-sands.mp3`,
  // La Caravane et le Souk partagent « Sands of Fate » (DoubleShark) ; le
  // lecteur de conquête garde la piste en passant de l'une à l'autre.
  'caravane-de-gourara': `${RPG_AUDIO_BASE}sands-of-fate.mp3`,
  'place-du-souk': `${RPG_AUDIO_BASE}sands-of-fate.mp3`,
  'ruines-de-tipaza': `${RPG_PUBLIC_BASE}les ruines de tipaza.mp3`,
  'navire-pirate': `${RPG_AUDIO_BASE}stepanbel_pirates_main-01.mp3`,
  // « Coral Sanctuary » (DoubleShark).
  'abysses-phosphorescentes': `${RPG_AUDIO_BASE}coral-sanctuary.mp3`,
  'desert-de-verre': `${RPG_AUDIO_BASE}arabian-travel.mp3`,
  // Le Village Viking et son double, les Îles Célestes, partagent trois pistes :
  // les deux prises vikings et la piste complète. Le lecteur en choisit une au
  // lancement de chaque duel enneigé.
  'village-viking': RPG_SNOW_MUSIC_FILES,
  // La lice des clans possède sa propre chanson, sans modifier le tirage
  // musical du Village Viking ni celui des Îles Célestes.
  'champ-de-bataille-viking': `${RPG_PUBLIC_BASE}Last Valkyrie song.mp3`,
  // La Cour alterne le thème Bushido existant et la nouvelle piste des cerisiers.
  'cour-de-l-empereur': RPG_JAPANESE_MUSIC_FILES,
  // « Blades of Destiny », la piste des Plaines de Yōtei.
  'plaines-de-yotei': `${RPG_AUDIO_BASE}blades-of-destiny.mp3`,
  'iles-celestes': RPG_SNOW_MUSIC_FILES,
  // La Nécropole des dalles, plateau égyptien de la Balance des Heures.
  'necropole-des-dalles': `${RPG_PUBLIC_BASE}Egypt.mp3`,
  // Le Cercle des corbeaux, la clairière de la Tour du Corbeau : une seule
  // piste viking, livrée sous son nom d'origine. Elle remplace la boucle
  // synthétisée de la tour pendant les duels des quatre étages.
  'cercle-des-corbeaux': `${RPG_PUBLIC_BASE}raspberrymusic - A Vikings.mp3`,
  // La Tour Oubliée — le Sceau de Sang. Le cimetière et la fosse ont chacun
  // leur instrumental : on entre chez les morts sans registre sur une musique
  // de sang, et l'on descend dans la fosse sur sa variante.
  // Les deux MP3 vivent à la racine de `public/`, comme les autres pistes dont
  // le nom contient des espaces.
  'cimetiere-des-noms-effaces': `${RPG_PUBLIC_BASE}Le Sceau de Sang (Instrumental).mp3`,
  // Les trois morceaux de la Cour du Fléau se succèdent pendant le duel.
  'cour-du-fleau': Object.freeze([
    `${RPG_PUBLIC_BASE}Cathedral_of_Ash.mp3`,
    `${RPG_PUBLIC_BASE}Nocturne_of_the_Last_Hand.mp3`,
    `${RPG_PUBLIC_BASE}Le Sceau de Sang (Instrumental).mp3`,
  ]),
  'fosse-de-l-oubliee': `${RPG_PUBLIC_BASE}Le Sceau de Sang (Instrumental) (1).mp3`,
  // Le Palais du Pharaon : la même Égypte que la Nécropole des dalles, la
  // salle du trône des Juges. Aucune piste dédiée n'avait été livrée : le
  // morceau du plateau voisin fait le pont plutôt qu'un silence.
  'palais-du-pharaon': `${RPG_PUBLIC_BASE}Egypt.mp3`,
  // Le Sablier renversé, table des Veilleurs absolus et du dernier duel :
  // le thème principal revient là où tout se retourne.
  'sablier-renverse': RPG_MAIN_THEME_FILE,
  // Les trois Tours du Monde sauvage ont chacune leur plateau musical.
  // « Breath of the Predator » ouvre l'expédition, dans la Tour de la Sylve.
  'sylve-des-anciens': `${RPG_AUDIO_BASE}breath-of-the-predator.mp3`,
  'predateurs-de-la-canopee': `${RPG_PUBLIC_BASE}Viking Howl.mp3`,
  'colosses-du-sous-bois': `${RPG_AUDIO_BASE}deep-sea-underwater-ambience.mp3`,
});
export const RPG_PLATEAUX_MUSICAUX = Object.freeze(new Set(Object.keys(RPG_PLATEAU_MUSIC_FILES)));

const RPG_SOUND_STORAGE_KEY = 'letsplay_sablier_sound_v1';
const RPG_MUSIC_VOLUME_STORAGE_KEY = 'letsplay_sablier_music_volume_v1';

/** Lit les préférences sonores mémorisées du Sablier (pour l'écran d'entrée / connexion). */
export function lirePreferencesSonoresRpg() {
  let sonActif = true;
  let volumeMusique = 1;
  try {
    sonActif = window.localStorage.getItem(RPG_SOUND_STORAGE_KEY) !== 'off';
  } catch { /* stockage indisponible */ }
  try {
    const brut = window.localStorage.getItem(RPG_MUSIC_VOLUME_STORAGE_KEY);
    if (brut !== null && brut !== '') {
      const valeur = Number(brut);
      if (Number.isFinite(valeur)) volumeMusique = Math.max(0, Math.min(1, valeur));
    }
  } catch { /* stockage indisponible */ }
  return { sonActif, volumeMusique };
}

function choisirFichierMusique(fichiers, rng) {
  if (!Array.isArray(fichiers)) return fichiers ?? null;
  if (fichiers.length === 0) return null;

  const tirage = Number(rng());
  const borne = Number.isFinite(tirage)
    ? Math.min(Math.max(tirage, 0), 1 - Number.EPSILON)
    : 0;
  return fichiers[Math.floor(borne * fichiers.length)] ?? fichiers[0];
}

function sourceCorrespond(audio, musicFile) {
  if (!audio?.src) return false;
  if (audio.src === musicFile) return true;
  if (typeof window !== 'undefined' && window.location?.href) {
    try {
      return audio.src === new URL(musicFile, window.location.href).href;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Lecteur du thème principal du Sablier hors parties (`Desert Solitude with Percussion.mp3`).
 *
 * Gère également le déverrouillage automatique au premier geste utilisateur
 * lorsque la politique d'autoplay du navigateur bloque la lecture initiale
 * avant toute interaction sur la page.
 */
export class RpgMainThemeMusic {
  constructor(musicFile = RPG_MAIN_THEME_FILE) {
    this.musicFile = musicFile;
    this.audio = null;
    this.running = false;
    this.paused = false;
    this.muted = false;
    this.volume = 1;
    this.wanted = false;
    this.playToken = 0;
    this.gestureArmed = false;
    this.onGestureUnlock = () => {
      if (!this.wanted || this.paused || this.muted || this.volume <= 0) {
        this.disarmGestureUnlock();
        return;
      }
      void this.start();
    };
  }

  effectiveVolume() {
    if (this.muted || this.volume <= 0) return 0;
    return Math.max(0, Math.min(1, gainMusique(this.musicFile) * this.volume));
  }

  armGestureUnlock() {
    if (this.gestureArmed || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    this.gestureArmed = true;
    window.addEventListener('pointerdown', this.onGestureUnlock, { capture: true, passive: true });
    window.addEventListener('keydown', this.onGestureUnlock, { capture: true });
  }

  disarmGestureUnlock() {
    if (!this.gestureArmed || typeof window === 'undefined' || typeof window.removeEventListener !== 'function') {
      this.gestureArmed = false;
      return;
    }
    this.gestureArmed = false;
    window.removeEventListener('pointerdown', this.onGestureUnlock, { capture: true });
    window.removeEventListener('keydown', this.onGestureUnlock, { capture: true });
  }

  async start() {
    this.wanted = true;
    this.paused = false;
    if (!this.musicFile || typeof window === 'undefined' || typeof window.Audio !== 'function') return;
    if (!this.audio) {
      this.audio = new window.Audio(this.musicFile);
      this.audio.loop = true;
      this.audio.preload = 'auto';
    } else if (!sourceCorrespond(this.audio, this.musicFile)) {
      this.audio.src = this.musicFile;
    }
    this.audio.volume = this.effectiveVolume();
    this.audio.muted = this.muted || this.volume <= 0;
    if (this.running && this.audio.paused === false) {
      this.disarmGestureUnlock();
      return;
    }
    const token = ++this.playToken;
    try {
      await this.audio.play();
      if (!this.wanted || this.paused) {
        this.audio?.pause();
        return;
      }
      if (token !== this.playToken) return;
      this.running = true;
      this.paused = false;
      this.disarmGestureUnlock();
    } catch {
      this.running = false;
      // Si le navigateur bloque l'autoplay avant le premier geste, on réarme
      // silencieusement pour démarrer dès le premier clic ou appui clavier.
      if (this.wanted && !this.paused && !this.muted && this.volume > 0) {
        this.armGestureUnlock();
      }
    }
  }

  stop() {
    this.wanted = false;
    this.running = false;
    this.paused = false;
    this.playToken += 1;
    this.disarmGestureUnlock();
    this.audio?.pause();
    if (this.audio) this.audio.currentTime = 0;
  }

  pause() {
    if ((!this.running && !this.wanted) || this.paused) return;
    this.paused = true;
    this.playToken += 1;
    this.disarmGestureUnlock();
    this.audio?.pause();
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    if (!this.running && !this.wanted) return;
    void this.start();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.audio) {
      this.audio.volume = this.effectiveVolume();
      this.audio.muted = this.muted || this.volume <= 0;
    }
    if (this.muted) {
      this.disarmGestureUnlock();
    } else if (this.wanted && !this.paused && !this.running) {
      void this.start();
    }
  }

  setVolume(volume) {
    const num = Number(volume);
    this.volume = Number.isFinite(num) ? Math.max(0, Math.min(1, num)) : 1;
    if (this.audio) {
      this.audio.volume = this.effectiveVolume();
      this.audio.muted = this.muted || this.volume <= 0;
    }
    if (this.volume <= 0) {
      this.disarmGestureUnlock();
    } else if (this.wanted && !this.paused && !this.muted && !this.running) {
      void this.start();
    }
  }

  destroy() {
    this.stop();
    if (this.audio) {
      this.audio.removeAttribute?.('src');
      this.audio.load?.();
    }
    this.audio = null;
  }
}

/** Relais d'instance entre l'écran d'entrée / connexion et `RpgDuelPage` sans coupure sonore. */
let relaiThemePrincipal = null;

export function deposerThemePrincipal(lecteur) {
  if (relaiThemePrincipal && relaiThemePrincipal !== lecteur) {
    relaiThemePrincipal.destroy();
  }
  relaiThemePrincipal = lecteur ?? null;
}

export function reprendreThemePrincipal() {
  const lecteur = relaiThemePrincipal;
  relaiThemePrincipal = null;
  return lecteur;
}

export class RpgPlateauMusic {
  constructor(rng = Math.random) {
    this.rng = typeof rng === 'function' ? rng : Math.random;
    this.plateauId = null;
    this.musicFile = null;
    this.audio = null;
    this.wanted = false;
    this.running = false;
    this.paused = false;
    this.muted = false;
    this.volume = 1;
    this.playToken = 0;
  }

  effectiveVolume() {
    if (this.muted || this.volume <= 0) return 0;
    return Math.max(0, Math.min(1, gainMusique(this.musicFile) * this.volume));
  }

  /**
   * Sélectionne une piste à l'arrivée sur un plateau. `reroll` est utilisé
   * au lancement d'une nouvelle partie : les appels d'effet et de reprise
   * gardent la piste en cours. La Cour du Fléau alterne à chaque fin de piste.
   */
  setPlateau(plateauId, { reroll = false } = {}) {
    const next = RPG_PLATEAUX_MUSICAUX.has(plateauId) ? plateauId : null;
    if (next === this.plateauId && !reroll) return;

    const nextFile = next ? choisirFichierMusique(RPG_PLATEAU_MUSIC_FILES[next], this.rng) : null;
    this.plateauId = next;
    this.musicFile = nextFile;
    this.wanted = false;
    this.playToken += 1;
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
    this.running = false;
    this.paused = false;
  }

  /** À la Cour du Fléau, une piste terminée laisse place à la suivante. */
  pisteTerminee() {
    if (this.plateauId !== 'cour-du-fleau' || !this.wanted || this.paused || !this.running) return;
    const pistes = RPG_PLATEAU_MUSIC_FILES['cour-du-fleau'];
    const index = pistes.indexOf(this.musicFile);
    this.musicFile = pistes[(index + 1) % pistes.length];
    this.running = false;
    void this.start();
  }

  async start() {
    if (!this.plateauId || !this.musicFile || typeof window === 'undefined' || typeof window.Audio !== 'function') return;
    this.wanted = true;
    this.paused = false;
    if (!this.audio) {
      this.audio = new window.Audio(this.musicFile);
      this.audio.onended = () => this.pisteTerminee();
      this.audio.preload = 'auto';
      this.audio.volume = this.effectiveVolume();
    } else if (!sourceCorrespond(this.audio, this.musicFile)) {
      this.audio.src = this.musicFile;
    }
    this.audio.loop = this.plateauId !== 'cour-du-fleau';
    this.audio.volume = this.effectiveVolume();
    this.audio.muted = this.muted || this.volume <= 0;
    if (this.running && this.audio.paused === false) return;
    const token = ++this.playToken;
    try {
      await this.audio.play();
      if (!this.wanted || this.paused) {
        this.audio?.pause();
        return;
      }
      if (token !== this.playToken) return;
      this.running = true;
      this.paused = false;
    } catch {
      // Le navigateur peut bloquer la lecture automatique avant un geste joueur.
    }
  }

  stop() {
    this.wanted = false;
    this.playToken += 1;
    this.audio?.pause();
    if (this.audio) this.audio.currentTime = 0;
    this.running = false;
    this.paused = false;
  }

  pause() {
    if (!this.running || this.paused) return;
    this.playToken += 1;
    this.audio?.pause();
    this.paused = true;
  }

  resume() {
    if (!this.running || !this.paused) return;
    this.paused = false;
    void this.start();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.audio) {
      this.audio.volume = this.effectiveVolume();
      this.audio.muted = this.muted || this.volume <= 0;
    }
  }

  setVolume(volume) {
    const num = Number(volume);
    this.volume = Number.isFinite(num) ? Math.max(0, Math.min(1, num)) : 1;
    if (this.audio) {
      this.audio.volume = this.effectiveVolume();
      this.audio.muted = this.muted || this.volume <= 0;
    }
  }

  destroy() {
    this.stop();
    if (this.audio) {
      this.audio.onended = null;
      this.audio.removeAttribute?.('src');
      this.audio.load?.();
    }
    this.audio = null;
  }
}
