import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RPG_DECKS_PRECONSTRUITS } from '../src/games/rpgCards.js';
import { etatInitial } from '../src/server/sablierArbitre.js';
import { rpgPvpAppliquer, rpgPvpVue, rpgPvpZoneArbitre, rpgPvpAutreCote } from '../src/games/rpgPvp.js';

function partie() {
  const d = etatInitial(RPG_DECKS_PRECONSTRUITS[0].cardIds, RPG_DECKS_PRECONSTRUITS[1].cardIds, 123);
  for (const cote of ['joueur', 'sorcier']) assert.ok(rpgPvpAppliquer(d, cote, { type: 'mulligan', index: [] }).ok);
  return d;
}
function appliquer(d, cote, intention) {
  const res = rpgPvpAppliquer(d, cote, intention);
  assert.ok(res.ok, res.raison);
}
function poser(d, cote, carteId, emplacement = 0) {
  d.tour = cote;
  d[cote].or = 20;
  d[cote].main = [carteId];
  appliquer(d, cote, { type: 'jouer-carte', carteId, emplacement });
  return d[cote].creatures.at(-1);
}

for (const cote of ['joueur', 'sorcier']) {
  test(`Conquête : économie en or, Structure et passage des tours en PvP (${cote})`, () => {
    const d = partie();
    const autre = rpgPvpAutreCote(cote);
    const structure = poser(d, cote, 'echoppe-des-dinars', 4);
    assert.equal(d[cote].or, 18, 'le prix se paie en or, pas dans l’ancien mana coloré');
    assert.equal(structure.pv, 5);
    assert.equal(structure.heures, null);
    const avant = structuredClone(d);
    assert.equal(rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [structure.id] }).ok, false);
    assert.deepEqual(d, avant, 'une Structure ne combat pas et le refus est atomique');
    appliquer(d, cote, { type: 'fin-de-tour' });
    assert.equal(d.tour, autre);
    assert.equal(d[cote].or, 18, 'pas de revenu immédiat à la pose');
    appliquer(d, autre, { type: 'fin-de-tour' });
    assert.equal(d.tour, cote);
    assert.equal(d[cote].or, 20, '1 or de base + 1 or de Structure au prochain début de tour');
  });

  test(`Conquête : le sort de zone touche le même camp depuis chaque siège (${cote})`, () => {
    const d = partie();
    const autre = rpgPvpAutreCote(cote);
    const ennemi = poser(d, autre, 'chien-du-guet');
    const allie = poser(d, cote, 'chien-du-guet');
    d[cote].main = ['tempete-de-sable'];
    const ancreLocale = { forme: 'rangee3', camp: 'sorcier', ligne: 'front', colonne: 0 };
    const zone = rpgPvpZoneArbitre(ancreLocale, cote);
    assert.equal(zone.camp, autre);
    assert.equal(ancreLocale.camp, 'sorcier', 'ne modifie pas la sélection locale');
    appliquer(d, cote, { type: 'jouer-carte', carteId: 'tempete-de-sable', zone });
    assert.equal(d[autre].creatures.some(e => e.id === ennemi.id), false);
    assert.equal(d[cote].creatures.find(e => e.id === allie.id)?.pv, 2);
    assert.equal(rpgPvpVue(d, cote).sorcier.main.length, 0);
  });
}

test('les zones sans camp et les annonces restent cohérentes après retournement', () => {
  const colonne = { forme: 'colonne', colonne: 2 };
  assert.deepEqual(rpgPvpZoneArbitre(colonne, 'sorcier'), colonne);
  assert.equal(rpgPvpZoneArbitre(null, 'sorcier'), null);
  const d = partie();
  d.annonce = { cote: 'sorcier', carteId: 'tempete-de-sable', zone: { forme: 'rangee3', camp: 'joueur', ligne: 'front', colonne: 1 } };
  const avant = structuredClone(d);
  const vue = rpgPvpVue(d, 'sorcier');
  assert.equal(vue.annonce.cote, 'joueur');
  assert.equal(vue.annonce.zone.camp, 'sorcier');
  assert.equal(vue.annonce.zone.colonne, 1);
  assert.deepEqual(d, avant);
});

test('sorts et capacités envoient tous deux une zone convertie à l’arbitre', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(page, /zone: rpgPvpZoneArbitre\(zone, pvp\?\.siege\)/);
  assert.match(page, /const zoneArbitre = rpgPvpZoneArbitre\(zone, pvp\?\.siege\)/);
});
