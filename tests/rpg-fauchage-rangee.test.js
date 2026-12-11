import test from 'node:test';
import assert from 'node:assert/strict';
import { ciblesFauchage, ciblesDerriereOverkill } from '../src/games/rpgFauchageCombat.js';
import { rpgNouveauDuel, rpgReglerHasard, rpgResoudreEchangeIndividuelClassique } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
const creature = (id, emplacement, extra = {}) => ({ id, carteId: 'chien-du-guet', name: id,
  emplacement, atk: 0, def: 20, pv: 20, pvMax: 20, ready: true, malInvocation: false, armes: [], ...extra });
function partie() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], lignes: true, pvp: true });
  d.lignes = true;
  rpgReglerHasard(d, () => .99);
  return d;
}
function frapper(d, cote, a, b, ciblee = false) {
  Object.assign(d, { tour: cote, phase: 'blocage', fenetreReponse: true,
    combatDeclare: { cote, attaquants: [a.id], cibleIndividuelle: { cibleId: b.id, ciblee } } });
  assert.ok(rpgResoudreEchangeIndividuelClassique(d, cote, a.id, b.id, ciblee).ok);
}

// Toutes les colonnes, front/fond, et les anciennes présences en camp adverse.
for (const cote of ['joueur', 'sorcier']) for (const avancee of [false, true]) for (let index = 0; index < 8; index++) {
  test(`${cote}, ${avancee ? 'camp adverse' : 'camp propre'}, case ${index} : voisins horizontaux uniquement`, () => {
    const d = partie();
    d[cote].creatures = Array.from({ length: 8 }, (_, i) => creature(`c-${i}`, i,
      avancee ? { campPose: autre(cote) } : {}));
    const cible = d[cote].creatures[index];
    const voisins = [index - 1, index + 1].filter(i => i >= 0 && i < 8 && Math.floor(i / 4) === Math.floor(index / 4));
    const avant = JSON.stringify(d);
    assert.deepEqual(ciblesFauchage(d, cote, cible).map(e => e.emplacement), voisins);
    assert.equal(JSON.stringify(d), avant, 'calcul sans mutation');
    // Overkill reste indépendant et peut toujours changer de rangée.
    if (!avancee && index < 4) assert.deepEqual(ciblesDerriereOverkill(d, cote, cible).map(e => e.emplacement), [index + 4]);
  });
}

for (const cote of ['joueur', 'sorcier']) for (const index of [1, 5]) for (const ciblee of [false, true]) {
  test(`${cote}, cible case ${index}, ${ciblee ? 'attaque ciblée' : 'frappe normale'} : dégâts limités à sa rangée`, () => {
    const d = partie(), adv = autre(cote);
    const a = creature('attaquant', 1, { atk: 5, fauchage: true, coupRapide: ciblee });
    d[cote].creatures = [a, creature('allie', 0)];
    d[adv].creatures = Array.from({ length: 8 }, (_, i) => creature(`victime-${i}`, i));
    const cible = d[adv].creatures[index];
    const pvSorcier = d[adv].pv;
    frapper(d, cote, a, cible, ciblee);
    for (const e of d[adv].creatures) {
      const voisin = Math.floor(e.emplacement / 4) === Math.floor(index / 4) && Math.abs(e.emplacement - index) === 1;
      assert.equal(e.pv, e === cible ? 15 : voisin ? 18 : 20, e.id);
    }
    assert.equal(d[cote].creatures[1].pv, 20, 'pas de dégâts aux alliés');
    assert.equal(d[adv].pv, pvSorcier, 'pas de dégâts directs supplémentaires');
    const signaux = (d.combatAnimations ?? []).filter(a => a.type === 'fauchage');
    assert.equal(signaux.length, 1);
    assert.equal(signaux[0].cible.emplacement, index);
    const vue = rpgPvpVue(d, adv);
    assert.equal(vue.sorcier.creatures.find(e => e.id === a.id).fauchage, true);
  });
}
for (const cote of ['joueur', 'sorcier']) test(`${cote} : la riposte balaie la rangée de l’attaquant, pas celle du défenseur`, () => {
  const d = partie(), adv = autre(cote);
  const a = creature('attaquant', 1);
  const gauche = creature('gauche', 0), droite = creature('droite', 2);
  const derriere = creature('derriere', 5), diagonale = creature('diagonale', 6);
  const defenseur = creature('defenseur', 5, { atk: 5, fauchage: true });
  d[cote].creatures = [a, gauche, droite, derriere, diagonale];
  d[adv].creatures = [defenseur];
  frapper(d, cote, a, defenseur);
  assert.equal(a.pv, 15);assert.equal(gauche.pv, 18);assert.equal(droite.pv, 18);
  assert.equal(derriere.pv, 20);assert.equal(diagonale.pv, 20);
});

test('sites et structures exclus ; pas de voisinage inventé sans position ni en Conquête', () => {
  const d = partie();
  const cible = creature('cible', 1);
  d.sorcier.creatures = [cible, creature('site', 0, { carteId: 'source-de-bimini' }),
    creature('structure', 2, { carteId: 'echoppe-des-dinars' })];
  assert.deepEqual(ciblesFauchage(d, 'sorcier', cible), []);
  assert.deepEqual(ciblesFauchage(d, 'sorcier', { ...cible, emplacement: undefined }), []);
  d.moba = {};
  assert.deepEqual(ciblesFauchage(d, 'sorcier', cible), []);
  delete d.moba;d.lignes = false;
  assert.deepEqual(ciblesFauchage(d, 'sorcier', cible), []);
});
