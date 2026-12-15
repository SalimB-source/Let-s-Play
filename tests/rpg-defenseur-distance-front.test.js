import { cardById } from '../src/games/rpgCards.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { defenseurImposePriorite, estDefenseur, ciblesDefenseur } from '../src/games/rpgDefenseur.js';
import { prioriteDefenseurVisuelle } from '../src/games/rpgPrioriteDefenseurVisuelle.js';
import { attractionsDefenseur } from '../src/games/rpgAttractionDefenseur.js';

const gardes = ['archere-des-remparts-d-ocre', 'vigie-des-glaces', 'harponneur-des-digues'];
function scene(mode, cote, gardeId = gardes[0], bonus = {}) {
  const moba = mode === 'conquete';
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const couleurs = [...new Set(['sable', cardById(gardeId).element])];
  const deck = Array(40).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck,
    modeMana: 'essai', lignes: true, pvp: mode === 'pvp', joueurCouleurs: couleurs, sorcierCouleurs: couleurs, rng: () => .99 });
  Object.assign(d, { lignes: !moba, numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 50, manaChoixEnAttente: false });
  function poser(side, id, emplacement) {
    d.tour = side; d.phase = 'principale'; d[side].main = [id];
    const res = moba ? rpgMobaJouerCreature(d, side, id, 'left', emplacement)
      : rpgJouerCreature(d, side, id, null, { emplacement });
    assert.ok(res.ok, JSON.stringify(res));
    return res.entite;
  }
  const a = poser(cote, 'chien-du-guet', 0);
  const g = poser(adv, gardeId, moba ? 1 : 4);
  // Cas synthétique : un effet peut toujours conférer Défenseur à un tireur.
  g.defenseurAccorde = true;
  const front = poser(adv, 'chien-du-guet', 0);
  Object.assign(a, { ready: true, malInvocation: false, interditePremierTour: false, ...bonus });
  Object.assign(front, { pv: 20, pvMax: 20, def: 20 });
  d.tour = cote; d.phase = 'principale'; rpgReglerHasard(d, () => .99);
  return { d, adv, a, g, front,
    choix: () => moba ? rpgMobaCiblesIndividuelles(d, cote, a.id, 'left') : rpgCiblesIndividuellesClassique(d, cote, a.id),
    declarer: (id) => moba ? rpgMobaDeclarerAttaqueIndividuelle(d, cote, a.id, id, 'left') : mode === 'pvp'
      ? rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: id })
      : rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, id),
    resoudre: () => moba ? rpgMobaResoudreAttaqueIndividuelle(d, cote) : mode === 'pvp'
      ? rpgPvpAppliquer(d, adv, { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(d, cote),
  };
}

for (const mode of ['duel', 'pvp', 'conquete']) for (const cote of ['joueur', 'sorcier']) for (const garde of gardes) {
  test(`${mode}/${cote}/${garde} : la mêlée devant retire la priorité, puis sa disparition la rend`, () => {
    const { d, adv, a, g, front, choix } = scene(mode, cote, garde);
    const avant = JSON.stringify(d);
    assert.ok(choix().cibles.includes(front.id), 'la mêlée devant reste attaquable');
    assert.equal(prioriteDefenseurVisuelle(d, cote, a.id), null);
    assert.equal(attractionsDefenseur(d).has(`${cote}:${a.id}`), false);
    assert.equal(estDefenseur(g), true, 'le mot-clé lui-même reste actif');
    assert.equal(JSON.stringify(d), avant, 'aucune mutation lors du calcul');
    d[adv].creatures = d[adv].creatures.filter(e => e.id !== front.id);
    assert.deepEqual(choix().cibles, [g.id]);
    assert.ok(prioriteDefenseurVisuelle(d, cote, a.id)?.prioritaires.has(g.id));
    assert.equal(attractionsDefenseur(d).get(`${cote}:${a.id}`)?.defenseurId, g.id);
  });
}

for (const mode of ['duel', 'pvp', 'conquete']) for (const cote of ['joueur', 'sorcier']) {
  for (const bonus of [{}, { envol: true }, { coupRapide: true }, { distance: true }]) {
    test(`${mode}/${cote}/${JSON.stringify(bonus)} : déclarer et résoudre une attaque sur la mêlée devant`, () => {
      const s = scene(mode, cote, gardes[0], bonus);
      assert.ok(s.choix().cibles.includes(s.front.id));
      assert.equal(prioriteDefenseurVisuelle(s.d, cote, s.a.id), null);
      assert.ok(s.declarer(s.front.id).ok);
      const res = s.resoudre();
      assert.ok(res.ok, JSON.stringify(res));
      assert.ok(s.d[s.adv].creatures.find(e => e.id === s.front.id).pv < 20);
    });
  }
  test(`${mode}/${cote} : une mêlée d'une autre colonne ou voie ne retire pas la priorité`, () => {
    const s = scene(mode, cote);
    if (mode === 'conquete') s.front.mobaLane = 'right';
    else s.front.emplacement = 1;
    assert.ok(s.choix().cibles.includes(s.g.id));
    assert.ok(prioriteDefenseurVisuelle(s.d, cote, s.a.id)?.prioritaires.has(s.g.id));
  });
}

test('les Sites et les autres tireurs ne font pas écran à la priorité ; les Défenseurs de mêlée la gardent', () => {
  const g = { id: 'g', carteId: gardes[0], defenseurAccorde: true, distance: true, pv: 4 };
  const front = { id: 'f', carteId: 'chien-du-guet', pv: 3 };
  assert.equal(defenseurImposePriorite(g, [g, front]), false);
  assert.deepEqual(ciblesDefenseur([g, front]), [g, front]);
  for (const autre of [{ ...front, carteId: 'echoppe-des-dinars' }, { ...front, distance: true }, { ...front, coupRapide: true }, { ...front, pv: 0 }]) {
    assert.equal(defenseurImposePriorite(g, [g, autre]), true);
  }
  assert.equal(defenseurImposePriorite({ ...g, distance: false }, [g, front]), true);
});

for (const cote of ['joueur', 'sorcier']) {
  test(`${cote} : la position réelle prime après déplacement ou passage de la médiane`, () => {
    const s = scene('duel', cote);
    const contexte = { duel: s.d, cote: s.adv };
    assert.equal(defenseurImposePriorite(s.g, [s.g, s.front], contexte), false);
    // Le tireur monté au front n'est plus derrière cette mêlée.
    s.g.emplacement = 0; s.front.emplacement = 4;
    assert.equal(defenseurImposePriorite(s.g, [s.g, s.front], contexte), true);
    // La mêlée a franchi la médiane, toujours dans la colonne du tireur.
    s.g.emplacement = 4; s.front.emplacement = 0; s.front.campPose = cote;
    assert.equal(defenseurImposePriorite(s.g, [s.g, s.front], contexte), false);
  });
}

for (const mode of ['duel', 'conquete']) {
  test(`${mode} : le Défenseur à distance reste une cible facultative pour Attaque ciblée derrière la mêlée`, () => {
    const s = scene(mode, 'joueur', gardes[0], { coupRapide: true });
    assert.ok(s.choix().cibles.includes(s.g.id));
    assert.ok(s.choix().cibles.includes(s.front.id));
    assert.equal(prioriteDefenseurVisuelle(s.d, 'joueur', s.a.id), null);
    assert.ok(s.declarer(s.g.id).ok);
    assert.ok(s.resoudre().ok);
  });
  test(`${mode} : un autre Défenseur de mêlée conserve sa priorité`, () => {
    const s = scene(mode, 'joueur');
    s.front.defenseurAccorde = true;
    assert.deepEqual(s.choix().cibles, [s.front.id]);
    assert.deepEqual([...prioriteDefenseurVisuelle(s.d, 'joueur', s.a.id).prioritaires], [s.front.id]);
  });
}
