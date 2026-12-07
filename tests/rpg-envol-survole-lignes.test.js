import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const autre = c => c === 'joueur' ? 'sorcier' : 'joueur';
function scene(cote) {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['braise'], sorcierCouleurs: ['neige'], modeMana: 'essai', lignes: true, pvp: true, rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, manaChoixEnAttente: false });
  const poser = (camp, id) => {
    d.tour = camp; d[camp].main = [id]; d[camp].invocationNormaleJouee = false;
    const r = rpgJouerCreature(d, camp, id); assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false });
    return r.entite;
  };
  const volant = poser(cote, 'djinn-des-ailes-de-cendre');
  const front = poser(autre(cote), 'viking-des-neiges');
  const tireur = poser(autre(cote), 'archere-viking-du-givre');
  d.tour = cote;
  return { d, volant, front, tireur };
}
for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) {
  const mode = `${pvp ? 'PvP' : 'Duel'} ${cote}`;
  for (const directe of [false, true]) test(`${mode} : Envol survole le front pour frapper ${directe ? 'le sorcier' : 'le tireur arrière'}`, () => {
    const { d, volant, front, tireur } = scene(cote), adv = autre(cote);
    assert.equal(front.emplacement, 0); assert.equal(tireur.emplacement, 4);
    const choix = rpgCiblesIndividuellesClassique(d, cote, volant.id);
    assert.ok(choix.cibles.includes(tireur.id)); assert.equal(choix.directe, true);
    const cibleId = directe ? null : tireur.id;
    const avant = directe ? d[adv].pv : tireur.pv;
    const annonce = pvp ? rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [volant.id], cibleId })
      : rpgDeclarerAttaqueIndividuelleClassique(d, cote, volant.id, cibleId);
    assert.ok(annonce.ok, JSON.stringify(annonce));
    const copie = JSON.parse(JSON.stringify(d)); rpgReglerHasard(copie, () => .99);
    assert.ok(rpgResoudreAttaqueIndividuelleClassique(copie, cote).ok);
    const apres = directe ? copie[adv].pv : (copie[adv].creatures.find(e => e.id === tireur.id)?.pv ?? 0);
    assert.ok(apres < avant);
  });
  test(`${mode} : au sol, le front continue de protéger le tireur et le sorcier`, () => {
    const { d, volant, tireur } = scene(cote); volant.envol = false;
    const choix = rpgCiblesIndividuellesClassique(d, cote, volant.id);
    assert.ok(!choix.cibles.includes(tireur.id)); assert.equal(choix.directe, false);
  });
  for (const propriete of ['defenseur', 'clairvoyance']) test(`${mode} : Envol respecte ${propriete}`, () => {
    const { d, volant, front } = scene(cote); front[propriete] = true;
    assert.equal(rpgCiblesIndividuellesClassique(d, cote, volant.id).directe, false);
  });
}
