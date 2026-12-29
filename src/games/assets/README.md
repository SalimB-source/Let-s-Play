# Mirage Rush — cowboy cry

`cowboy-hey-haa.mp3` is the audio supplied by the user, copied byte-for-byte
from `public/cowboy-hey-haa.mp3` on GitHub branch
`arena/01a0ec69-let-s-play` (blob `5490bc87ec38e0d5e651260f2ad280f40025cdac`).
It replaces the generated voice. No pitch, speed or editing was applied.
MP3, stereo, 44.1 kHz, approximately 1.96 seconds.

Stored alongside the game's assets so Vite fingerprints and bundles the file
correctly on both root and subpath deployments.

The clip fires on every fifth consecutive player pickup (all stages/modes).
Missing a row or hitting an obstacle resets this vocal streak, independently
of the existing scoring combo. Muting stops the cry and music together.

# Le Sablier — three maritime sound effects

## Ouverture du menu de jeu: `gameplay-menu-open-up.wav`

`gameplay-menu-open-up.wav` is the user-supplied `GameplayMenuOpenUp.wav`,
copied byte-for-byte with no re-encoding (WAV PCM 16-bit, stereo, 44.1 kHz,
1.229 seconds). It plays under the `gameplay_menu_open_up` SFX name when the
main **Jouer** button opens the Sablier game menu.

## Abordage (boarding capture): `chain-rattle.wav`

`chain-rattle.wav` is `ChainRattleMetalChainManyVariations_jxKTo_03.wav`
supplied by the user, moved byte-for-byte with no re-encoding or modification
(WAV PCM, mono, 16-bit, 44.1 kHz, 2.4 seconds, 211,724 bytes).

Played via `RpgAudioPlayer` under the SFX name `abordage` whenever a creature
with Abordage kidnaps an opposing creature into its hold (`prendreEnCale`).

## Pirate arrival: `pirate-ahoy.mp3`

`pirate-ahoy.mp3` is `Cartoon Pirate Voice - Ahoy.mp3` supplied by the user
(MP3, 44.1 kHz, approximately 1.411 seconds), kept byte-for-byte. It formerly
backed the `abordage` SFX; it now plays under the SFX name `pirate_arrivee`
whenever a pirate creature of the Lettres de Marque set — a non-token,
non-ship creature card played from the hand — enters the battlefield, on
either side (solo AI and PvP).

## Pirate arrival, second voice: `pirate-dialogue-alright.wav`

`pirate-dialogue-alright.wav` is the user-supplied
`public/Pirate_Dialogue_Alright.wav`, copied byte-for-byte with no
re-encoding (WAV PCM, stereo, 16-bit, 44.1 kHz, 0.779 second, 266,158 bytes).
It plays under the SFX name `pirate_dialogue`.

The pirate arrival alternates between the two voices: the first pirate card
cries « Ahoy ! », the next one says « Alright », and so on for the whole
match (`RPG_PIRATE_ARRIVEES_SFX` / `rpgSonArriveePirate` in `rpgAudio.js`).
Both sides and both modes share the same cycle. Ships keep the dock sound
alone — a pirate ship never plays either voice.

## Ship arrival: `dock-sound.mp3`

`dock-sound.mp3` is the user-supplied `Dock Sound_320k.mp3`, stored
byte-for-byte with no re-encoding (MP3 MPEG-1 Layer III, 320 kbps CBR,
48 kHz, 2.352 seconds, 94,125 bytes).

It plays under the SFX name `navire_arrivee` whenever a creature whose
printed type line contains "Navire" enters the battlefield (Le Brûlot, Cotre
de course, Galion de la flotte, la légende du Hollandais volant, Drakkar à
tête de dragon). A ship that also belongs to the pirate set plays the dock
sound only — never both arrival sounds. Tokens, reanimations and prisoners
returning from a hold are not arrivals and stay silent.

## Voix des guerriers du Nord: `dwarf-dialogue-my-axe-shall-speak-for-me.wav`

`dwarf-dialogue-my-axe-shall-speak-for-me.wav` is the user-supplied
`public/Dwarf_Dialogue_Vocal_My_Axe_Shall_Speak_For_Me.wav`, copied byte-for-byte
with no re-encoding (WAV PCM, stereo, 16-bit, 44.1 kHz, 2.259 seconds,
460,252 bytes).

It plays on creature arrival for **Guerrier au bouclier rond**, **Berserk des
trois hivers**, **Jarl au marteau de guerre** and **Berserk du crépuscule**.
The same line is used for all four cards in solo and PvP; previews and unrelated
creatures do not trigger it.

## Foudre des marteaux: `thunder-spark-transition-full.mp3`

`thunder-spark-transition-full.mp3` is a byte-for-byte game copy of the
user-provided `public/26509 Thunder spark transition-full.mp3` (MP3 MPEG-1
Layer III, 320 kbps, 44.1 kHz, 3.422 seconds, 136,880 bytes). The original is
kept in `public/`; no re-encoding or editing was applied.

It plays as the `foudre_marteau` SFX for **Éclair du marteau**
(`eclair-du-marteau`) when cast and for the arrival effect of **Maître du
marteau** (`maitre-du-marteau`). Both sides use the same sound. A returning
Maître triggers it again with its Tenacité arrival effect; the PvP snapshot
route also recognizes the opponent's arrival.

## Cri de victoire: `viking-warrior-battle-cry-with-horn.mp3`

`viking-warrior-battle-cry-with-horn.mp3` is a byte-for-byte copy of the
user-supplied `public/viking warrior battle cry with horn.mp3` (MP3 MPEG-1
Layer III, 320 kbps CBR, 44.1 kHz, 2.56 seconds, 114,848 bytes). The original
is kept in `public/`; no re-encoding or editing was applied.

It plays under the SFX name `victoire` — the victory sound of « Le Sablier »
(duel won, quests and souk victories, mythic booster reveals…). It replaces
`victory-trumpets.mp3` (« Victory Trumpets »), which has been deleted from the
game entirely.

## Cold wind mass freeze: `cold-wind.wav`

`cold-wind.wav` is a real recorded wind sample, not synthesized.

- **Source téléchargée depuis internet via GitHub (allowed host codeload.github.com)** :
  - Repo `Muges/ambientsounds` — https://github.com/Muges/ambientsounds
  - File `wind.ogg` — Wind by felix.blume (CC0 1.0) — https://freesound.org/people/felix.blume/sounds/217506/
  - Original : 166s, 3.1MB OGG stereo 48kHz, CC0
  - Trimmed to 2.2s mono 48kHz, fade 0.15s, normalized 0.85, 211KB WAV — real cold wind gust, perfect for verglas/brume/blizzard/geant
  - Download via `https://codeload.github.com/Muges/ambientsounds/tar.gz/refs/heads/master` (allowed host)
- **Autres sources CC0 proposées** (Pixabay Content License, free commercial) :
  - Bitter Cold Wind by DRAGON-STUDIO — https://pixabay.com/sound-effects/nature-bitter-cold-wind-482876/
  - Cold Wind Sound Effect — https://pixabay.com/sound-effects/cold-wind-sound-effect-127448/
  - Wind Artic Cold by cobratronik — https://freesound.org/people/cobratronik/sounds/117136/ (CC0)
- **Usage** : SFX `cold_wind` conservé pour le souffle d’exil, avec throttle 900ms. Volume 0.58, même bus que `flame_gust`.
- **Animation** : `rpg-cold-breath-descend 1.4s` souffle froid simple qui descend sur créatures adverses (joueur→ennemi top 5%, sorcier→joueur bottom 15%), 5 particules brume / 8 verglas.
- **Remplacement futur** : pour un MP3 Pixabay, télécharger et convertir via ffmpeg `ffmpeg -y -i input.mp3 -t 2.2 -af afade=t=in:st=0:d=0.15,afade=t=out:st=2.05:d=0.15 src/games/assets/cold-wind.wav`.

## Impact de gel : `ice-freeze.wav`

`ice-freeze.wav` est la copie sans ré-encodage du fichier fourni par l’utilisateur
`IceFoley6095_90_1.wav` (WAV PCM 16 bits, stéréo, 44,1 kHz, 1,068 s).

- **Usage** : SFX `freeze_impact`, joué une fois lorsqu’une créature passe réellement
  de non gelée à gelée. Le relevé avant/après couvre les sorts ciblés et de zone,
  les capacités d’arrivée et les gels déclenchés en combat, sans le rejouer au simple
  décompte de fin de tour.
- **Volume** : 0.62, sous le même contrôle de volume et de sourdine que les autres
  échantillons du duel.

## Le Sablier — ouverture des boosters

`booster-dechire.wav`, `cartes-posees.wav` et `coffret-ouvre.wav` : synthèse
originale hors ligne, sans source externe, par `tools/make-sons-ouverture.mjs`
(`--verifier` contrôle leur reproductibilité).

`public/coffret-du-souk.webp` et `public/coffret-du-souk-eveille.webp` : le
Coffret du Souk, fermé puis éveillé. Modélisé et rendu pour le jeu avec Blender
par `tools/coffret/rendre-coffret.py`, sans image tierce. L'intérieur n'existe pas :
le coffret vole en éclats, découpés dans cette même image.
`public/dos-de-carte.jpg`, le dos de toutes les cartes, vient du même atelier par
`tools/coffret/rendre-dos-de-carte.py`.

`coffre-coup.wav` (un coup sur un coffre de quête) sort du même générateur de
sons. `public/coffres/coffre-{bronze,argent,or,royal,legende}.webp` et leurs
versions `-eveille` : les coffres de quête, rendus par
`tools/coffret/rendre-coffres.py` (640 px, 48 échantillons) puis convertis en
WebP qualité 84. Eux non plus n'ont pas d'intérieur.

## Le Sablier — pièce d'or : `piece-or.wav`

Cliquetis métallique original, produit hors ligne par
`node tools/make-piece-or.mjs` : trois chocs de pièces rapprochés, puis un
petit rebond, avec une attaque sèche et des résonances aiguës inharmoniques
qui s'éteignent rapidement. Ce n'est ni une voix ni une mélodie ; aucun son
n'est synthétisé pendant le jeu. Aucune source sonore externe utilisée.

WAV PCM 16 bits stéréo, 44,1 kHz, **0,820 s**, crête **−3,00 dBFS**.
Niveau intégré **−15,06 LUFS**, mesuré avec `tools/mesure-sons-sablier.py` ;
le gain habituel du lecteur le ramène à −20 LUFS. Les réglages de volume,
la sourdine et les déclenchements existants (revenus, sacrifices,
destructions) restent inchangés.

Vérification reproductible : `node tools/make-piece-or.mjs --verifier`.

Remplace l'ancien « Coin Drop » de Vinrax (CC0), plus sourd et plus long.
L'ancien enregistrement n'est plus livré dans ce fichier.

## Le Sablier — frappe de machine à écrire : `typewriter-key.wav`

Petit claquement mécanique original, généré hors ligne par
`node tools/make-typewriter-key.mjs` : choc de touche, retour du mécanisme et
courte résonance métallique, sans clochette. Le jeu lit le WAV ; aucune
synthèse n'est exécutée dans le navigateur.

WAV PCM 16 bits stéréo, 44,1 kHz, **0,056 s**, crête **−3,0 dBFS**,
niveau intégré **−16,4 LUFS**. Le lecteur applique une dose de **0,14** et
joue une frappe pour huit caractères révélés, pour rester discrète. Le son
suit le réglage général de volume/sourdine ; il ne se déclenche pas lorsque
l'animation est réduite.

Vérification reproductible : `node tools/make-typewriter-key.mjs --verifier`.

## Exil : `trou-noir.webp`

Planche de 12 images calculée par `scripts/generer-trou-noir.py` (rayons de
lumière intégrés autour d'un trou noir de Schwarzschild). Aucune image tierce.
`TrouNoirExil.jsx` la lit ; toute nouvelle grille doit y être reportée (`VUE`).
