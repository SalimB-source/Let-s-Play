import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { RPG_AVATAR_IDS, AVATAR_TAILLE, vignetteAvatarRelative } from '../src/games/rpgAvatars.js';
import { RPG_STORY_OPPONENT_CAST, personnageHistoire } from '../src/games/rpgStoryCast.js';
import { avatarDuel, RPG_AVATARS_DUEL_IDS, AVATAR_DUEL_REVISION, AVATAR_DUEL_TAILLE } from '../src/games/rpgDuelAvatars.js';

import { RPG_AVATAR_CADRAGES, recadrageVisage } from '../src/games/rpgAvatarCadrages.js';

const dossier = new URL('../public/sablier-story/avatars/', import.meta.url);

test('les personnages ayant une référence validée et les avatars de profil ont un visage de duel', () => {
  for (const id of [...RPG_AVATAR_IDS, ...Object.values(RPG_STORY_OPPONENT_CAST).filter((personnage) => RPG_AVATARS_DUEL_IDS.includes(personnage))]) {
    assert.ok(avatarDuel(id, '/Let-s-Play/'), `visage absent : ${id}`);
  }
  const adversairesSansPortrait = Object.values(RPG_STORY_OPPONENT_CAST)
    .filter((personnage) => !RPG_AVATARS_DUEL_IDS.includes(personnage));
  assert.deepEqual(adversairesSansPortrait.sort(), [
    'canopee-chasse', 'canopee-meute', 'canopee-tyran',
    'sous-bois-rempart', 'sous-bois-roi', 'sous-bois-troupeau',
    'sylve-ancien', 'sylve-eclaireuse', 'sylve-gardiennes',
  ].sort(), 'les nouveaux adversaires attendent leurs références validées');
  for (const id of adversairesSansPortrait) assert.equal(avatarDuel(id), null, `${id} ne reçoit pas un visage inventé`);
  assert.equal(avatarDuel(null), null);
  assert.equal(avatarDuel('absent'), null);
  assert.equal(avatarDuel('../salem'), null);
  assert.equal(avatarDuel('salem', '/base/'), `/base/sablier-story/visages/salem.webp?v=${AVATAR_DUEL_REVISION}`);
});

test('les têtes livrées sont des WebP carrés avec canal alpha', () => {
  const fichiers = readdirSync(dossier).filter((nom) => nom.endsWith('.webp')).sort();
  assert.deepEqual(fichiers, RPG_AVATARS_DUEL_IDS.map((id) => `avatar-${id}.webp`).sort());
  for (const fichier of fichiers) {
    const octets = readFileSync(new URL(fichier, dossier));
    assert.equal(octets.toString('ascii', 0, 4), 'RIFF', fichier);
    assert.equal(octets.toString('ascii', 8, 16), 'WEBPVP8X', fichier);
    assert.equal(octets[20] & 0x10, 0x10, `${fichier} a un canal alpha`);
    assert.equal(octets.readUIntLE(24, 3) + 1, 192, fichier);
    assert.equal(octets.readUIntLE(27, 3) + 1, 192, fichier);
  }
});


function dimensionsWebp(octets) {
  // Assets sans alpha, encodés en VP8 par l’outil de recadrage.
  assert.equal(octets.toString('ascii', 0, 4), 'RIFF');
  assert.equal(octets.toString('ascii', 8, 16), 'WEBPVP8 ');
  assert.deepEqual([...octets.subarray(23, 26)], [0x9d, 0x01, 0x2a]);
  return [octets.readUInt16LE(26) & 0x3fff, octets.readUInt16LE(28) & 0x3fff];
}

test('chaque avatar du plateau charge son carré recadré, jamais une silhouette détourée', () => {
  const fichiers = readdirSync(new URL('../public/sablier-story/visages/', import.meta.url)).sort();
  assert.deepEqual(fichiers, RPG_AVATARS_DUEL_IDS.map(id => `${id}.webp`).sort());
  for (const id of RPG_AVATARS_DUEL_IDS) {
    const source = avatarDuel(id);
    assert.match(source, /sablier-story\/visages\//);
    assert.doesNotMatch(source, /avatars\/|stands\/|cards\//);
    const chemin = source.split('?')[0].replace(/^\//, '');
    const octets = readFileSync(new URL(`../public/${chemin}`, import.meta.url));
    assert.deepEqual(dimensionsWebp(octets), [AVATAR_DUEL_TAILLE, AVATAR_DUEL_TAILLE], id);
    assert.ok(octets.length < 60 * 1024, `${id} : visage léger`);
    // La peinture source existe toujours : elle reste utilisée par les cartes et le récit.
    assert.ok(readFileSync(new URL(`../public/${personnageHistoire(id).portrait}`, import.meta.url)).length > 0);
  }
});

test('les cadrages sont explicites, carrés et bornés, même pour les visages décentrés', () => {
  assert.deepEqual(Object.keys(RPG_AVATAR_CADRAGES).sort(), [...RPG_AVATARS_DUEL_IDS].sort());
  assert.ok(Object.isFrozen(RPG_AVATAR_CADRAGES));
  for (const id of RPG_AVATARS_DUEL_IDS) {
    assert.ok(Object.isFrozen(RPG_AVATAR_CADRAGES[id]));
    for (const [largeur, hauteur] of [[1024, 1536], [1024, 1024], [1600, 900], [1, 1]]) {
      const coupe = recadrageVisage(id, largeur, hauteur);
      assert.equal(coupe.largeur, coupe.hauteur);
      assert.ok(Object.values(coupe).every(Number.isInteger));
      assert.ok(coupe.x >= 0 && coupe.y >= 0);
      assert.ok(coupe.x + coupe.largeur <= largeur && coupe.y + coupe.hauteur <= hauteur);
    }
  }
  for (const id of [null, 'inconnu', '../salem']) assert.throws(() => recadrageVisage(id, 100, 100));
  for (const dimensions of [[0, 100], [100, NaN], [-1, 20]]) {
    assert.throws(() => recadrageVisage('salem', ...dimensions));
  }
});

test('le profil partage les cadrages du duel, avec ses vignettes 192 px et son cache renouvelé', () => {
  for (const id of RPG_AVATAR_IDS) {
    assert.ok(RPG_AVATAR_CADRAGES[id]);
    const octets = readFileSync(new URL(`../public/${vignetteAvatarRelative(id)}`, import.meta.url));
    assert.deepEqual(dimensionsWebp(octets), [AVATAR_TAILLE, AVATAR_TAILLE]);
  }
  const outil = readFileSync(new URL('../tools/make-profil-vignettes.mjs', import.meta.url), 'utf8');
  assert.match(outil, /recadrageVisage\(visageId, largeur, hauteur\)/);
  assert.match(outil, /hauteur: AVATAR_TAILLE }, null, id/);
  assert.match(outil, /hauteur: AVATAR_DUEL_TAILLE }, null, id/);
});

test('la plaque et son éclatement reçoivent exactement le même visage', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  for (const variable of ['avatarPlateauAdverse', 'avatarPlateauJoueur']) {
    assert.ok(page.includes(`<img src={${variable}}`));
    assert.ok(page.includes(`<RpgAvatarEclatement image={${variable}}`));
  }
});
