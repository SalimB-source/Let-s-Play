// Banc isolé : le vrai plateau de duel, un Oni de la fournaise face à quatre créatures.
// ?cas=oni (son effet activé en tue deux), zone (un sort en tue deux) ou combat (deux mortes au combat).
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import RpgDuelPage from '../src/games/RpgDuelPage.jsx';
import { rpgActiverCapacite, rpgBlesserCreature, rpgJouerCreature, rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';

const cas = new URLSearchParams(window.location.search).get('cas') ?? 'oni';
const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: RPG_MODE_MANA_ESSAI,
  joueurCouleurs: ['braise'], sorcierCouleurs: ['neige'], rng: () => .9, pvp: true, lignes: true });
duel.mulliganFait = { joueur: true, sorcier: true };
duel.manaEssaiDemarre = true;
const riche = () => Object.fromEntries(RPG_ELEMENTS.map((element) => [element, 40]));
for (const [camp, ids] of [['joueur', ['oni-de-la-fournaise']], ['sorcier', ['viking-des-neiges', 'gerboise-des-ruines', 'chien-du-guet', 'guerrier-au-bouclier-rond']]]) {
  duel.tour = camp;
  for (const id of ids) {
    Object.assign(duel[camp], { invocationNormaleJouee: false, main: [id], mana: riche(), or: 40 });
    const resultat = rpgJouerCreature(duel, camp, id);
    if (!resultat.ok) throw new Error(`${id} refusé : ${resultat.raison}`);
  }
}
Object.assign(duel, { tour: 'joueur', premierTour: false, arriveeEnAttente: null });
for (const c of [...duel.joueur.creatures, ...duel.sorcier.creatures]) Object.assign(c, { ready: true, malInvocation: false, bouclier: 0, bouclierLumiere: false, protection: null });

function tuerDeux() {
  const suite = structuredClone(duel);
  const [a, b] = suite.sorcier.creatures;
  a.pv = 1; b.pv = 1;
  if (cas === 'oni') {
    const oni = suite.joueur.creatures[0];
    suite.joueur.mana = riche(); suite.pvp = false;
    const resultat = rpgActiverCapacite(suite, 'joueur', oni.id, a.id, { cibleSecondaireId: b.id });
    if (!resultat.ok) throw new Error(`Oni refusé : ${resultat.raison}`);
    suite.pvp = true;
  } else {
    const [element, type] = cas === 'zone' ? ['neige', 'magie'] : ['braise', 'attaque'];
    for (const cible of [a, b]) rpgBlesserCreature(suite, 'sorcier', cible.id, 9, element, null, type, 'source');
  }
  window.vivantes = suite.sorcier.creatures.map((c) => c.id);
  return suite;
}
function Banc() {
  const [pvp, setPvp] = useState({ vue: duel, seq: 1 });
  window.frapper = () => setPvp({ vue: tuerDeux(), seq: 2 });
  return <RpgDuelPage pvp={{ ...pvp, onIntention: async () => ({ ok: true }), onQuitter() {}, onAbandon() {} }} />;
}
createRoot(document.getElementById('root')).render(<Banc />);
