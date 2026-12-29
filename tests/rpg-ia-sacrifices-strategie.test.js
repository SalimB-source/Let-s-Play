import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgMulligan, rpgDemarrerManaEssai, rpgFinDeTour, rpgJouerCreature, rpgSorcierAnnonceSuivante, rpgSorcierResoudreAnnonce, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirCreatureIA } from '../src/games/rpgMobaAI.js';
import { choisirCarteIA } from '../src/games/rpgAI.js';
import { rpgNouveauDuel, rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';

/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

const mana = { braise: 40, eau: 40, sable: 40, neige: 40, tenebres: 40 };
function partie(moba = false) {
  const deck = Array(30).fill('ashigaru-des-braises');
  const d = moba ? rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 })
    : rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, joueurCouleurs: ['braise'], sorcierCouleurs: ['braise'], modeMana: RPG_MODE_MANA_ESSAI, rng: () => .5 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  for (const side of ['joueur','sorcier']) { d[side].main = []; d[side].mana = { ...mana }; d[side].manaChoixEnAttente = false; }
  return d;
}
function poser(d, side, id, lane = 'left', slot = 0) {
  d[side].main.push(id); d[side].mana = { ...mana }; d[side].manaChoixEnAttente = false;
  quotaLibre(d, side); // scène préparée, pas une seconde invocation du tour
  const result = d.moba ? rpgMobaJouerCreature(d, side, id, lane, slot) : rpgJouerCreature(d, side, id, null, { cibleDifferee: true });
  assert.ok(result.entite, JSON.stringify(result));
  return result.entite;
}
function choix(d) { return d.moba ? rpgMobaChoisirCreatureIA(d, 'sorcier') : choisirCarteIA(d, 'sorcier', { rng: () => .99 }); }
function id(c) { return c?.id ?? c?.carteId; }
for (const mode of ['classique', 'moba']) {
  test(`${mode} : conserve une créature supérieure au lieu de la sacrifier sans bénéfice`, () => {
    const d = partie(mode === 'moba'); rpgFinDeTour(d);
    const forte = poser(d, 'sorcier', 'ashigaru-des-braises'); Object.assign(forte, { atk: 15, pv: 15, def: 15, pvMax: 15 });
    d.sorcier.mana = { ...mana }; d.sorcier.main = ['anqa-des-braises']; const before = JSON.stringify(d);
    assert.equal(choix(d), null); assert.equal(JSON.stringify(d), before);
  });
  test(`${mode} : refuse deux sacrifices dont la valeur combinée dépasse l'invocation`, () => {
    const d = partie(mode === 'moba'); rpgFinDeTour(d);
    for (const [lane, slot] of [['left',0],['right',0]]) { const e = poser(d, 'sorcier', 'ashigaru-des-braises', lane, slot); Object.assign(e, { atk: 9, pv: 9, def: 9, pvMax: 9 }); }
    d.sorcier.mana = { ...mana }; d.sorcier.main = ['orochi']; assert.equal(choix(d), null);
  });
}

for (const mode of ['classique', 'moba']) {
  test(`${mode} : les simulations de sacrifice ne consomment pas le hasard réel`, () => {
    const d = partie(mode === 'moba'); rpgFinDeTour(d);
    const forte = poser(d, 'sorcier', 'ashigaru-des-braises'); Object.assign(forte, { atk: 12, pv: 12, def: 12, pvMax: 12 });
    d.sorcier.mana = { ...mana }; d.sorcier.main = ['anqa-des-braises'];
    let appels = 0; rpgReglerHasard(d, () => { appels++; return .5; });
    const avant = JSON.stringify(d); choix(d);
    assert.equal(appels, 0); assert.equal(JSON.stringify(d), avant);
  });
}

test('classique : garde un attaquant quand la seule invocation exigerait son sacrifice', () => {
  const d = partie(); rpgFinDeTour(d);
  const victime = poser(d, 'sorcier', 'ashigaru-des-braises');
  rpgFinDeTour(d); rpgFinDeTour(d);
  d.sorcier.main = ['anqa-des-braises']; d.sorcier.mana = { ...mana };
  const avant = JSON.stringify(d); let appels = 0;
  rpgReglerHasard(d, () => { appels++; return .5; });
  assert.equal(choix(d), null); assert.equal(JSON.stringify(d), avant); assert.equal(appels, 0);
  assert.ok(d.sorcier.creatures.includes(victime));
});

test('classique : joue une créature sans sacrifice plutôt que remplacer un allié', () => {
  const d = partie(); rpgFinDeTour(d);
  const victime = poser(d, 'sorcier', 'ashigaru-des-braises');
  rpgFinDeTour(d); rpgFinDeTour(d);
  d.sorcier.main = ['anqa-des-braises', 'chien-du-guet']; d.sorcier.mana = { ...mana };
  const avant = JSON.stringify(d); const c = choix(d);
  assert.equal(id(c), 'chien-du-guet'); assert.ok(!c.sacrificeIds?.length); assert.equal(JSON.stringify(d), avant);
  assert.equal(rpgSorcierAnnonceSuivante(d)?.carteId, 'chien-du-guet');
  assert.equal(rpgSorcierResoudreAnnonce(d).ok, true); assert.ok(d.sorcier.creatures.includes(victime));
});

test('classique : ne sacrifie pas un attaquant qui peut déjà gagner', () => {
  const d = partie(); d.joueur.pv = 5; rpgFinDeTour(d);
  const victime = poser(d, 'sorcier', 'ashigaru-des-braises'); victime.atk = 5;
  rpgFinDeTour(d); rpgFinDeTour(d);
  d.sorcier.main = ['ifrit-des-ergs']; d.sorcier.mana = { ...mana };
  assert.equal(choix(d), null); assert.ok(d.sorcier.creatures.includes(victime));
});
