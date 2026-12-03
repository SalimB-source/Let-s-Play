import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';

const ID = 'pourfendeur-des-djinns';
test('le Pourfendeur est 2/4 et annonce +2/+0 contre les Djinns', () => {
  const carte = cardById(ID);
  assert.deepEqual([carte.cost, carte.atk, carte.def, carte.defenseur, carte.contreAttaque], [4, 2, 4, true, true]);
  assert.deepEqual(carte.bonusContreType, { type: 'Djinn', atk: 2 });
  assert.match(carte.text, /\+2\/\+0 contre les Djinns/);
});

for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
  for (const ennemi of ['chien-du-guet', 'djinn-de-foudre']) {
    for (const role of ['attaque', 'riposte']) test(`${moba ? 'Conquête' : 'Duel'} ${side} : ${role} contre ${ennemi}`, () => {
      const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['sable', 'braise'], rng: () => .99 });
      d.numeroTour = 10; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
      rpgReglerHasard(d, () => .99);
      const adv = side === 'joueur' ? 'sorcier' : 'joueur';
      function poser(cote, id) {
        d.tour = cote; d[cote].or = 100; d[cote].main = [id]; d[cote].manaChoixEnAttente = false;
        const r = moba ? rpgMobaJouerCreature(d, cote, id, 'left', 0) : rpgJouerCreature(d, cote, id);
        assert.ok(r.ok, JSON.stringify(r));
        Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false, esquive: false, pv: 20, pvMax: 20, def: 20, bouclier: 0 });
        return r.entite;
      }
      const pourfendeur = poser(side, ID);
      const cible = poser(adv, ennemi);
      // Le type imprimé, et non le nom de l'entité, détermine le bonus.
      cible.name = ennemi === 'chien-du-guet' ? 'Djinn imaginaire' : 'Adversaire sans nom';
      cible.atk = 1;
      const attaquant = role === 'attaque' ? pourfendeur : cible;
      const defenseur = role === 'attaque' ? cible : pourfendeur;
      const coteActif = role === 'attaque' ? side : adv;
      d.tour = coteActif; d.phase = 'principale';
      const declarer = moba ? rpgMobaDeclarerAttaqueIndividuelle : rpgDeclarerAttaqueIndividuelleClassique;
      const resoudre = moba ? rpgMobaResoudreAttaqueIndividuelle : rpgResoudreAttaqueIndividuelleClassique;
      const annonce = declarer(d, coteActif, attaquant.id, defenseur.id, 'left');
      assert.ok(annonce.ok, JSON.stringify(annonce));
      const r = resoudre(d, coteActif);
      assert.ok(r.ok, JSON.stringify(r));
      assert.equal(20 - cible.pv, ennemi === 'djinn-de-foudre' ? 4 : 2);
      assert.equal(pourfendeur.atk, 2, 'aucun bonus permanent');
      assert.equal(pourfendeur.pvMax, 20, 'aucun bonus de défense');
    });
  }
}
