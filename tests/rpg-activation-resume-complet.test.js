import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS, cardById } from '../src/games/rpgCards.js';
import { texteActivation, texteActivationCourte } from '../src/games/rpgActivationTexte.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('ombre-des-hauts-fonds', 'susanoo', 'momie-de-lin', 'scalde-des-runes', 'valkyrie-au-corbeau', 'drakkar-a-tete-de-dragon', 'bakunawa', 'valkyrie-des-neuf-nuits');

const courte = id => texteActivationCourte(cardById(id));

test('le Gardien du fjord et la Garde du trône annoncent les dégâts ET le gel', () => {
  for (const [id, montant] of [['gardien-viking-du-fjord', '2 dégâts'], ['garde-du-trone-givre', '1 dégât']]) {
    assert.ok(courte(id).includes(`Inflige ${montant} à une créature ciblée et la gèle.`), id);
    assert.doesNotMatch(courte(id), /colonne|diagonale/);
    assert.match(texteActivation(cardById(id)), /à une créature ciblée et la gèle\./);
    assert.doesNotMatch(texteActivation(cardById(id)), /colonne|diagonale|portée/);
  }
});

test('le dragon de givre garde sa blessure personnelle et ses deux résultats offensifs', () => {
  assert.match(courte('dragon-du-givre'), /S’inflige 1 dégât, puis inflige 2 dégâts.*et la gèle/);
  assert.match(courte('gardienne-des-portes-de-sable'), /Inflige 1 dégât.*et l’étourdit/);
});

test('les effets composés conservent le soin, la pioche, les malus et les gains de mots-clés', () => {
  assert.match(courte('salem'), /1 dégât à chaque créature adverse et soigne chacune de vos créatures de 1 PV/);
  assert.match(courte('scalde-des-runes'), /Soigne chacune de vos créatures de 2 PV et vous de 2/);
  assert.match(courte('ifrit-des-ergs'), /Détruisez une arme.*puis piochez une carte/);
  assert.match(courte('passeur-au-masque-de-chacal'), /Payez 1 PV.*perd 3 PV.*gagnez 3.*piochez 2 cartes/);
  assert.match(courte('bakunawa'), /Piochez 2 cartes, puis défaussez-en 1/);
  assert.match(courte('drakkar-a-tete-de-dragon'), /\+2\/\+0 et Overkill jusqu’à la fin du tour/);
  assert.match(courte('seigneur-des-machoires'), /-3\/-3.*elle est exilée/);
});

test('les zones conservent leurs cibles, leurs exclusions, les échos et le gel des survivants', () => {
  assert.match(courte('dragon-du-brasier'), /3 dégâts à chaque créature d’une rangée au choix, alliée ou adverse, sauf elle-même/);
  assert.match(courte('susanoo'), /2 dégâts.*1 dégât supplémentaire.*prochain tour/);
  assert.match(courte('braisier-du-souk'), /1 dégât à chaque créature d’une rangée adverse au choix et 1 dégât au sorcier adverse/);
  assert.match(courte('valkyrie-des-neuf-nuits'), /coût 3 ou moins d’un carré, puis gelez les survivantes/);
});

test('le contre précise ce qu’il contre et ne masque pas une pioche supplémentaire', () => {
  assert.match(courte('garde-du-voile'), /Contrez une créature adverse annoncée/);
  assert.match(courte('ombre-des-hauts-fonds'), /Contrez un sort adverse annoncé/);
  const carte = { activation: { nom: 'Contre et pioche', effet: { type: 'contresort', cible: 'sort', pioche: 2 } } };
  assert.match(texteActivationCourte(carte), /Contrez un sort adverse annoncé, puis piochez 2 cartes/);
});

test('un gel probabiliste ne devient pas certain et les invocations gardent leurs conditions essentielles', () => {
  const carte = { activation: { nom: 'Froid incertain', effet: { type: 'degats', amount: 2, cible: 'creature', gelChance: .08 } } };
  assert.match(texteActivationCourte(carte), /2 dégâts.*8 % de chances de la geler/);
  assert.match(courte('dragon-des-sables'), /coût 4 ou moins.*cimetière/);
  assert.match(courte('valkyrie-au-corbeau'), /coût 5.*main/);
});

test('la portée de mêlée de la Momie apparaît dans l’aperçu compact et le détail reste dans le texte complet', () => {
  assert.equal(courte('momie-de-lin'), 'Étreinte de lin — Étourdit une créature adverse ciblée dans sa zone d’attaque en mêlée (devant elle ou en diagonale, à une case).');
  assert.doesNotMatch(courte('momie-de-lin'), /aucune action/);
  assert.match(texteActivation(cardById('momie-de-lin')), /aucune action.*ni attaquer.*ni bloquer.*ni riposter/);
});

test('aucune capacité du catalogue ne se réduit à son nom dans les previews', () => {
  for (const carte of RPG_DUEL_CARDS.filter(c => c.activation)) {
    const niveau = carte.activation.niveauMinimum ?? 1;
    const texte = texteActivationCourte(niveau > 1 ? { ...carte, niveauEvolution: niveau } : carte);
    assert.ok(texte?.startsWith(`${carte.activation.nom} — `), carte.id);
    assert.ok(texte.length > carte.activation.nom.length + 5, carte.id);
    assert.doesNotMatch(texte, /Active son effet\./, carte.id);
  }
  assert.equal(texteActivationCourte(cardById('chien-du-guet')), null);
});
