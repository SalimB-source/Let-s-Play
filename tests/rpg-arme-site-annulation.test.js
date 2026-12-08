import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgLancerMagie, rpgArmeCompatible } from '../src/games/rpgDuel.js';
import { cardById } from '../src/games/rpgCards.js';

for (const id of ['echoppe-des-dinars', 'temple-des-dunes-sans-fin']) {
  for (const awake of [false, true]) test(`${id}, éveillé=${awake} : aucun équipement ni paiement`, () => {
    const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['sable'], lignes: true, pvp: true });
    Object.assign(d, { tour: 'joueur', phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true });
    Object.assign(d.joueur, { or: 100, main: [id], manaChoixEnAttente: false });
    const result = rpgJouerCreature(d, 'joueur', id, null, { emplacement: 0 });
    assert.ok(result.ok);
    result.entite.siteEveille = awake;
    d.joueur.main = ['jitte-d-amayas', 'lame-des-ergs', 'sabre-maudit'];
    for (const arme of d.joueur.main) {
      const snapshot = JSON.stringify(d);
      assert.equal(rpgArmeCompatible(cardById(arme), result.entite), false);
      const res = arme === 'sabre-maudit'
        ? rpgLancerMagie(d, 'joueur', arme, result.entite.id)
        : rpgJouerArme(d, 'joueur', arme, result.entite.id);
      assert.equal(res.ok, false);
      assert.equal(JSON.stringify(d), snapshot, 'état intégral inchangé');
    }
  });
}
