import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as moteur from '../src/games/rpgDuel.js';
import * as individuel from '../src/games/rpgCombatIndividuelClassique.js';

// Exécuter les callbacks de la page, avec la vraie annonce et le vrai combat,
// sans attendre les animations. Une file bornée détecte les boucles de reprise.
const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
function callback(nom) {
  const debut = page.indexOf(`  const ${nom} = `);
  assert.ok(debut >= 0);
  return page.slice(debut, page.indexOf('\n  };', debut) + 5);
}
function scenario({ collectif = false, main = ['djinn-de-foudre'], choisir = individuel.rpgChoisirAttaqueIndividuelleClassiqueIA } = {}) {
  const duel = moteur.rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .99, lignes: true });
  Object.assign(duel, { tour: 'sorcier', phase: 'blocage', premierTour: false });
  duel.sorcier.or = 10;
  duel.sorcier.main = [...main];
  const file = [];
  let terminaisons = 0;
  const noop = () => {};
  const dependances = {
    ...moteur, ...individuel, duel, modePvp: false, combatCollectif: collectif,
    rng: () => .99, force: noop, pauseSiAttenteJoueur: () => false,
    sorcierApresCombatRef: { current: false }, later: (fn) => file.push(fn),
    delaiReflexionSorcier: () => 0, tutorielActif: false, etapeTutorielIdRef: { current: null },
    annoncerTutorielScripte: () => false, touchDragRef: { current: null },
    setApercuAppui: noop, setApercuSurvol: noop, prendreInstantaneChamp: () => ({}),
    rpgSorcierActiverArmes: () => [], rpgSorcierActiverCapacitesIA: () => [],
    rpgChoisirAttaqueIndividuelleClassiqueIA: choisir,
    finirTourSorcier: () => { terminaisons++; moteur.rpgOuvrirFinDeTour(duel); },
    setCombatEntrant: noop, animerModificationsChamp: noop, preparerReagencement: noop,
  };
  const noms = ['apresCombatSorcier', 'annoncerSuivantSorcier', 'annoncerSuivantSorcierInterne', 'poursuivreAnnonceSorcier', 'declarerAttaqueSorcier'];
  const actions = new Function(...Object.keys(dependances), `
    ${noms.map(callback).join('\n')}
    const deplacerSorcierLateralement = () => declarerAttaqueSorcier();
    return { apresCombatSorcier, annoncerSuivantSorcier };
  `)(...Object.values(dependances));
  return {
    duel, actions, file, terminaisons: () => terminaisons,
    suivant() { assert.ok(file.length, 'une continuation est programmée'); file.shift()(); },
  };
}

test('le Djinn posé après le combat attaque puis laisse le sorcier terminer son tour', () => {
  const s = scenario();
  s.actions.apresCombatSorcier();
  assert.equal(s.duel.phase, 'principale', 'la reprise autorise les frappes individuelles');
  s.suivant();
  assert.equal(s.duel.annonce?.carteId, 'djinn-de-foudre');
  assert.equal(moteur.rpgSorcierResoudreAnnonce(s.duel).ok, true);
  const djinn = s.duel.sorcier.creatures[0];
  assert.equal(djinn.rapidite, true);
  assert.equal(djinn.detruireFinDuTour, true);
  s.actions.annoncerSuivantSorcier();
  assert.deepEqual(s.duel.combatDeclare?.attaquants, [djinn.id], 'le Djinn attaque réellement');
  assert.equal(individuel.rpgResoudreAttaqueIndividuelleClassique(s.duel, 'sorcier').ok, true);
  assert.equal(djinn.attaquee, true);
  s.actions.apresCombatSorcier();
  s.suivant();
  assert.equal(s.terminaisons(), 1);
  assert.ok(s.duel.finDeTour, 'la fenêtre de fin de tour est ouverte');
  assert.equal(s.file.length, 0, 'aucune reprise ne boucle');
});

test('sans frappe individuelle utile, la reprise termine sans consulter le choix collectif', () => {
  let consultations = 0;
  const s = scenario({ choisir: () => { consultations++; return null; } });
  s.actions.apresCombatSorcier();
  s.suivant();
  assert.equal(moteur.rpgSorcierResoudreAnnonce(s.duel).ok, true);
  assert.ok(moteur.rpgChoisirAttaquants(s.duel, 'sorcier').length, 'le sélecteur collectif proposerait le Djinn');
  s.actions.annoncerSuivantSorcier();
  assert.equal(consultations, 1, 'la décision dépend du sélecteur individuel');
  assert.equal(s.terminaisons(), 1);
  assert.equal(s.file.length, 0);
});

test('une table vide termine son tour après la reprise individuelle', () => {
  const s = scenario({ main: [] });
  s.actions.apresCombatSorcier();
  s.suivant();
  assert.equal(s.terminaisons(), 1);
  assert.equal(s.file.length, 0);
});

test('le combat collectif conserve sa deuxième phase principale', () => {
  const s = scenario({ collectif: true, main: [] });
  s.actions.apresCombatSorcier();
  assert.equal(s.duel.phase, 'principale2');
  s.suivant();
  assert.equal(s.terminaisons(), 1);
});
