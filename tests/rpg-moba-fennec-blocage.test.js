import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgReglerHasard, rpgDefendre } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';

for (const cote of ['joueur', 'sorcier']) {
  for (const blocage of [false, true]) for (const esquiveFennec of [false, true]) {
    test(`Conquête ${cote} : Fennec contre Guerrier au bouclier rond, Blocage ${blocage ? 'déclenché' : 'absent'}, Esquive du Fennec ${esquiveFennec ? 'réussie' : 'absente'}`, () => {
      const d = rpgMobaNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'neige'], sorcierCouleurs: ['sable', 'neige'], rng: () => .99 });
      Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false,
        manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
      for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, main: [], manaChoixEnAttente: false });
      const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
      const poser = (camp, id) => {
        d.tour = camp; d[camp].main.push(id);
        const r = rpgMobaJouerCreature(d, camp, id, 'left', 0);
        assert.ok(r.ok, JSON.stringify(r));
        return r.entite;
      };
      const f = poser(cote, 'fennec-des-decombres');
      const v = poser(adv, 'guerrier-au-bouclier-rond');
      Object.assign(f, { ready: true, malInvocation: false });
      v.malInvocation = false;
      f.esquive = true; f.esquiveChance = .08;
      assert.ok(rpgDefendre(d, adv, v.id).ok);
      d.tour = cote;
      assert.deepEqual([f.atk, f.pv, v.atk, v.pv], [3, 1, 2, 3]);
      let jets = 0;
      const tirages = [blocage ? .01 : .99, esquiveFennec ? .01 : .99];
      rpgReglerHasard(d, () => tirages[jets++] ?? .99);
      assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, cote, f.id, v.id).ok);
      assert.equal(v.pv, blocage ? 5 : 3);
      assert.ok(rpgMobaResoudreAttaqueIndividuelle(d, cote).ok);
      assert.equal(d[cote].creatures.some(e => e.id === f.id), esquiveFennec, 'seule l’Esquive sauve le Fennec du coup en retour');
      assert.equal(d[cote].cimetiere.includes('fennec-des-decombres'), !esquiveFennec);
      if (esquiveFennec) {
        assert.equal(f.pv, 1);
        assert.ok(d.log.some(ligne => ligne.includes('Fennec des décombres esquive')));
        assert.ok(d.combatAnimations.some(e => e.type === 'esquive' && e.cible.entiteId === f.id));
      }
      if (blocage) {
        assert.ok(d[adv].creatures.some(e => e.id === v.id));
        assert.equal(v.pv, 2, 'le Viking survit : 3 + 2 DEF de Blocage − 3 dégâts');
      } else {
        assert.equal(d[adv].creatures.some(e => e.id === v.id), false, 'sans Blocage, les deux meurent');
        assert.ok(d[adv].cimetiere.includes('guerrier-au-bouclier-rond'));
      }
    });
  }
}
