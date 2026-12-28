/** Les musiques du Sablier restent toutes au même niveau, sous les effets. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_MAIN_THEME_FILE, RPG_PLATEAU_MUSIC_FILES, RpgMainThemeMusic, RpgPlateauMusic } from '../src/games/rpgPlateauMusic.js';
import { RPG_NIVEAU_CIBLE_LUFS, RPG_NIVEAU_MUSIQUE_LUFS, RPG_NIVEAUX_MUSIQUES, gainMusique } from '../src/games/rpgNiveauxSons.js';

const pistes = [...new Set([RPG_MAIN_THEME_FILE, ...Object.values(RPG_PLATEAU_MUSIC_FILES).flat()])];

test('chaque piste est mesurée et ramenée au même niveau, 16 dB sous les effets', () => {
  assert.equal(RPG_NIVEAU_CIBLE_LUFS - RPG_NIVEAU_MUSIQUE_LUFS, 16);
  for (const piste of pistes) {
    const mesure = RPG_NIVEAUX_MUSIQUES[piste.split('/').pop()];
    assert.ok(Number.isFinite(mesure), `piste sans mesure : ${piste}`);
    assert.ok(Math.abs(mesure + 20 * Math.log10(gainMusique(piste)) - RPG_NIVEAU_MUSIQUE_LUFS) < 1e-9, piste);
    assert.ok(gainMusique(piste) < 0.16, `${piste} doit jouer moins fort qu'avant`);
  }
});

test('les lecteurs appliquent ce niveau et le réglage du joueur', () => {
  const theme = new RpgMainThemeMusic();
  assert.equal(theme.effectiveVolume(), gainMusique(RPG_MAIN_THEME_FILE));
  const plateau = new RpgPlateauMusic(() => 0);
  plateau.setPlateau('necropole-des-dalles');
  plateau.setVolume(0.5);
  assert.equal(plateau.effectiveVolume(), gainMusique('Egypt.mp3') / 2);
});
