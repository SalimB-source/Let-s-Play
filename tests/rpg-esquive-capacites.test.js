import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgJouerCreature, rpgJouerArme,
  rpgReglerHasard, rpgBlesserCreature, rpgFinDeTour,
} from '../src/games/rpgDuel.js';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';

function duelVide() {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] });
  for (const cote of ['joueur', 'sorcier']) {
    Object.assign(duel[cote].mana, { braise: 30, eau: 30, sable: 30, neige: 30, tenebres: 30 });
  }
  return duel;
}

function poser(duel, cote, carteId, cibleId = null, options = {}) {
  duel.tour = cote;
  duel[cote].main.push(carteId);
  const resultat = rpgJouerCreature(duel, cote, carteId, cibleId, options);
  assert.ok(resultat.ok, `${carteId} : ${JSON.stringify(resultat)}`);
  return resultat.entite;
}

test('une capacité hostile ciblée s’esquive ou non au seuil de 8 %', () => {
  for (const [jet, esquive] of [[0.07, true], [0.08, false]]) {
    const duel = duelVide();
    const cible = poser(duel, 'joueur', 'onna-musha-des-cendres');
    rpgReglerHasard(duel, () => jet);
    poser(duel, 'sorcier', 'vipere-de-verre', cible.id);
    assert.equal(cible.atk, esquive ? 3 : 1);
    assert.equal((cible.empecheAttaqueToursRestants ?? 0) > 0, !esquive);
    assert.equal(duel.log.some((ligne) => ligne.includes('esquive la capacité')), esquive);
  }
});

test('le souffle du Géant ne lance qu’un jet par créature et annule aussi son gel', () => {
  const duel = duelVide();
  const esquiveuse = poser(duel, 'joueur', 'onna-musha-des-cendres');
  const touchee = poser(duel, 'joueur', 'onna-musha-des-cendres');
  esquiveuse.ready = true;
  touchee.ready = true;
  const sacrifice = poser(duel, 'sorcier', 'ashigaru-des-braises');
  let jets = 0;
  rpgReglerHasard(duel, () => (++jets === 1 ? 0 : 0.9));
  poser(duel, 'sorcier', 'geant-des-banquises', null, { sacrificeId: sacrifice.id });
  assert.equal(jets, 2, 'un seul jet pour les dégâts et le gel de chaque cible');
  assert.equal(esquiveuse.pv, 3);
  assert.equal(esquiveuse.gelToursRestants ?? 0, 0);
  assert.equal(touchee.pv, 2);
  assert.ok(touchee.gelToursRestants > 0);
});

test('le gel de zone sans dégâts est aussi esquivé, sans perdre la cible non esquivante', () => {
  const duel = duelVide();
  const esquiveuse = poser(duel, 'joueur', 'onna-musha-des-cendres');
  const touchee = poser(duel, 'joueur', 'onna-musha-des-cendres');
  const sacrifice = poser(duel, 'sorcier', 'ashigaru-des-braises');
  let jets = 0;
  rpgReglerHasard(duel, () => (++jets === 1 ? 0 : 0.9));
  poser(duel, 'sorcier', 'le-cavalier-du-ressac-gele', null, { sacrificeId: sacrifice.id });
  assert.equal(jets, 2);
  assert.equal(esquiveuse.gelToursRestants ?? 0, 0);
  assert.ok(touchee.gelToursRestants > 0);
});

test('un effet allié ne s’esquive pas, y compris la blessure du porteur de la Hache', () => {
  const duel = duelVide();
  const porteur = poser(duel, 'joueur', 'onna-musha-des-cendres');
  let jets = 0;
  rpgReglerHasard(duel, () => { jets += 1; return 0; });
  duel.joueur.main.push('hache-de-la-banquise');
  duel.tour = 'joueur';
  assert.ok(rpgJouerArme(duel, 'joueur', 'hache-de-la-banquise', porteur.id).ok);
  assert.equal(jets, 0, 'le prix de son propre équipement ne tente pas de jet');
  assert.equal(porteur.pv, 2);
  const blessureAlliee = rpgBlesserCreature(duel, 'joueur', porteur.id, 1,
    'neige', null, 'capacite', null, null, 'joueur');
  assert.equal(blessureAlliee.esquive, false);
  assert.equal(jets, 0);
});


test('le retour d’Anqa permet d’esquiver sa capacité hostile', () => {
  for (const [jet, esquive] of [[0.07, true], [0.08, false]]) {
    const duel = duelVide();
    const cible = poser(duel, 'sorcier', 'onna-musha-des-cendres');
    duel.joueur.cimetiere.push('anqa-des-braises');
    duel.joueur.retoursProgrammes.push({ carteId: 'anqa-des-braises', toursRestants: 1 });
    rpgReglerHasard(duel, () => jet);
    rpgFinDeTour(duel);
    assert.ok(duel.joueur.creatures.some((entite) => entite.carteId === 'anqa-des-braises'));
    assert.equal(cible.pv, esquive ? 3 : 2);
    assert.equal(duel.log.some((ligne) => ligne.includes('esquive la capacité')), esquive);
  }
});
