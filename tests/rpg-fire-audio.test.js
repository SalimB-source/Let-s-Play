import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_FIRE_SFX, rpgFireSoundFor } from '../src/games/rpgFireAudio.js';

test('le feu n’est qu’aux sorts qui blessent : dégâts ou table rase', () => {
  assert.equal(RPG_FIRE_SFX, 'flame_gust');
  assert.equal(rpgFireSoundFor('trait-de-braise', 'spell'), RPG_FIRE_SFX);
  assert.equal(rpgFireSoundFor('frappe-iaijutsu', 'spell'), RPG_FIRE_SFX);
  assert.equal(rpgFireSoundFor('feux-de-kitsune', 'spell'), RPG_FIRE_SFX);
  assert.equal(rpgFireSoundFor('vent-rouge', 'spell'), RPG_FIRE_SFX,
    'le sort hybride qui frappe garde le feu de sa moitié Braise');
  // Une arme-sort, un renfort, une lame d’eau : rien ne blesse, rien ne brûle.
  assert.equal(rpgFireSoundFor('sabre-maudit', 'spell'), null,
    'le Sabre maudit attache une arme : il ne met pas le feu');
  assert.equal(rpgFireSoundFor('serment-de-la-forge', 'spell'), null,
    'un renfort de forge ne blesse rien');
  assert.equal(rpgFireSoundFor('lame-de-mer', 'spell'), null);
  assert.equal(rpgFireSoundFor('unknown-card', 'spell'), null);
  assert.equal(rpgFireSoundFor(null, 'spell'), null);
});

test('les attaques de créatures ne brûlent jamais : toutes partagent la frappe commune', () => {
  assert.equal(rpgFireSoundFor('ifrit-des-ergs', 'attack'), null,
    'même un Ifrit attaque au son `player_attack_hit`');
  assert.equal(rpgFireSoundFor('djinn-de-foudre', 'attack'), null,
    'une créature hybride n’y échappe pas');
  assert.equal(rpgFireSoundFor('samourai-du-torii', 'attack'), null,
    'l’acier synthétisé du Samouraï a été retiré — sa frappe sonne comme les autres');
  assert.equal(rpgFireSoundFor('chien-du-guet', 'attack'), null);
});

test('les morts qui blessent partent en feu, celles qui ne blessent pas s’en vont', () => {
  assert.equal(rpgFireSoundFor('ifrit-des-ergs', 'destruction'), null,
    'l’Ifrit furtif s’éteint en fin de tour sans blesser personne');
  assert.equal(rpgFireSoundFor('ghul-des-cendres', 'destruction'), RPG_FIRE_SFX,
    'le Ghul blesse une créature en tombant');
  assert.equal(rpgFireSoundFor('anqa-des-braises', 'destruction'), null,
    'l’Anqa revient après quatre tours : sa mort ne blesse personne');
  assert.equal(rpgFireSoundFor('sahir-des-braises', 'destruction'), null);
});
