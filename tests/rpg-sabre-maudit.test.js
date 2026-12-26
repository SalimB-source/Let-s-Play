import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgLancerMagie } from '../src/games/rpgDuel.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

function partie(rng = () => 0.5) {
  const duel = rpgNouveauDuel({ joueurDeck: Array(40).fill('montagne'), sorcierDeck: Array(40).fill('montagne'), rng });
  for (const cote of ['joueur', 'sorcier']) duel[cote].mana = { braise: 100, sable: 100, eau: 100, neige: 100, tenebres: 100 };
  return duel;
}
function poser(duel, cote, id) {
  duel[cote].main.push(id);
  const resultat = rpgJouerCreature(duel, cote, id);
  assert.equal(resultat.ok, true);
  return resultat.entite;
}

test('le Sabre ne peut être attaché qu’à une créature alliée', () => {
  const duel = partie();
  const ennemie = poser(duel, 'sorcier', 'samourai-du-torii');
  duel.joueur.main.push('sabre-maudit');
  assert.equal(rpgLancerMagie(duel, 'joueur', 'sabre-maudit', ennemie.id).ok, false);
  assert.ok(duel.joueur.main.includes('sabre-maudit'));
});

test('l’icône Vol de vie figure sur la fiche du Sabre', async () => {
  const { effetsDetailles } = await import('../src/games/effetIcons.js');
  const pastille = effetsDetailles(cardById('sabre-maudit')).pastilles.find(p => p.cle === 'volDeVie');
  assert.equal(pastille?.label, 'Vol de vie');
  assert.match(pastille.description, /moitié/);
});
