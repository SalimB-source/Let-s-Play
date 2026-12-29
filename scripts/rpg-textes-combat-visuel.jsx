// Banc isolé : le vrai plateau de duel, rangées pleines, sans compte ni partie réelle.
import React from 'react';
import { createRoot } from 'react-dom/client';
import RpgDuelPage from '../src/games/RpgDuelPage.jsx';
import { rpgJouerCreature, rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';

const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: RPG_MODE_MANA_ESSAI,
  joueurCouleurs: ['braise'], sorcierCouleurs: ['neige'], rng: () => .9, pvp: true, lignes: true });
duel.mulliganFait = { joueur: true, sorcier: true };
duel.manaEssaiDemarre = true;
const fond = ['tislit-des-aures', 'guetteur-du-beffroi', 'scalde-des-runes', 'pretre-de-la-bouche'];
const front = ['viking-des-neiges', 'gerboise-des-ruines', 'sentinelle-du-brasier', 'guerrier-au-bouclier-rond'];
for (const camp of ['joueur', 'sorcier']) {
  duel.tour = camp;
  for (const id of [...fond, ...front]) {
    duel[camp].invocationNormaleJouee = false;
    duel[camp].main = [id];
    duel[camp].mana = Object.fromEntries(RPG_ELEMENTS.map((element) => [element, 40]));
    duel[camp].or = 40;
    const resultat = rpgJouerCreature(duel, camp, id);
    if (!resultat.ok) throw new Error(`${id} refusé : ${resultat.raison}`);
  }
  // Une créature armée par rangée : sa carte vit dans une boîte à part.
  for (const rang of [1, 5]) duel[camp].creatures[rang].arme = { carteId: 'grappin-d-abordage' };
}
duel.tour = 'joueur';
createRoot(document.getElementById('root')).render(<RpgDuelPage pvp={{ vue: duel, seq: 1, onIntention: async () => ({ ok: true }), onQuitter() {}, onAbandon() {} }} />);
