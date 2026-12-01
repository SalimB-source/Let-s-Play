import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import RpgDuelPage, { RPG_RENDU_MOBA } from '../src/games/RpgDuelPage.jsx';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgJouerCreature } from '../src/games/rpgDuel.js';
import { installerDeckMaisonDeTest, passerMulligan } from './rpg-duel-start.js';

export async function checkCombatIndividuel(assert) {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  const deck = ['tercio-de-cuivre', 'pilote-de-la-carreira', 'le-renegat', 'negociant-des-ranscons', 'galion-de-la-flotte', 'le-routier', 'le-grand-debarquement', 'haut-fond', 'vipere-de-verre', 'lettre-de-marque', 'grappin-d-abordage', 'baton-des-citernes', 'cotre-de-course', 'tislit-des-aures', 'mousse-des-galiotes'].flatMap((id) => [id, id]);
  installerDeckMaisonDeTest(deck);
  const container = document.createElement('div'); document.body.append(container);
  const root = createRoot(container);
  const click = async (el) => { assert.ok(el, 'élément présent'); assert.equal(el.disabled, false); await act(async () => el.click()); };
  try {
    await act(async () => root.render(<RpgDuelPage joueurDeck={deck} sorcierDeck={deck} rng={() => .9} />));
    const pause = async () => act(async () => { await new Promise(resolve => setTimeout(resolve, 150)); });
    const onglet = [...container.querySelectorAll('.rpg-mode-menu__switch button')].find(el => el.textContent.trim().endsWith('Deck'));
    await click(onglet); await pause();
    await click(container.querySelector('.rpg-deck-choice__button')); await pause();
    await click(container.querySelector('.rpg-deck-detail__play')); await pause();
    await passerMulligan(container, click); await pause();
    const duel = window.__RPG_DUEL__;
    assert.ok(duel);
    for (const [camp, cote] of [['joueur', 'joueur'], ['ennemi', 'sorcier']]) {
      const plaque = container.querySelector(`.rpg-wizard-plate--${camp}`);
      assert.ok(plaque.querySelector(`[data-scene-avatar="${camp}"] img[src*="/avatars/avatar-"]`), 'visage détouré sur la plaque');
      assert.equal(plaque.querySelector('.rpg-wizard-plate__hp-value').textContent, String(duel[cote].pv));
      assert.match(plaque.getAttribute('aria-label'), new RegExp(`${duel[cote].pv} points de vie`));
    }
    assert.ok(container.querySelector('.rpg-hand-dock .rpg-hand'), 'main jouable conservée');
    for (const cote of ['joueur', 'sorcier']) duel[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((e) => [e, 40]));
    duel.joueur.manaChoixEnAttente = null; duel.sorcier.main = [];
    const poser = (cote) => {
      // Construction de la scène de test, hors quota d'invocation.
      duel[cote].invocationNormaleJouee = false;
      duel[cote].main.push('ashigaru-des-braises');
      const tour = duel.tour; duel.tour = cote;
      const res = rpgJouerCreature(duel, cote, 'ashigaru-des-braises');
      duel.tour = tour;
      assert.ok(res.ok, res.raison); res.entite.ready = true; return res.entite;
    };
    const a = poser('joueur'), b = poser('joueur'), cible = poser('sorcier');
    a.atk = 10; cible.atk = 0;
    // À son propre tour, l'Embuscade se pose normalement et ne prend pas
    // le violet de l'invocation spéciale.
    duel.joueur.invocationNormaleJouee = false;
    duel.joueur.main = ['garde-du-trone-givre'];
    await act(async () => window.__RPG_FORCE__());
    const gardeNormale = container.querySelector('.rpg-hand__card[data-card-id="garde-du-trone-givre"]');
    assert.equal(gardeNormale?.dataset.jouable, 'true');
    assert.ok(!gardeNormale.classList.contains('is-special-ambush'));
    duel.joueur.main = [];
    await act(async () => window.__RPG_FORCE__());
    assert.equal(container.querySelector('.rpg-btn--attaque-tous'), null);
    const card = (id) => container.querySelector(`.rpg-card[data-entity-id="${id}"]`);
    await click(card(a.id));
    assert.equal(container.querySelector('.rpg-attack-arrows'), null, 'la sélection ne vise pas automatiquement le sorcier');
    assert.equal(container.querySelector('.rpg-btn--confirmer-attaque'), null, 'aucune confirmation à cliquer');
    await act(async () => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })));
    assert.equal(duel.tour, 'joueur', 'Espace ne termine pas le tour pendant le choix de cible');
    assert.equal(a.attaquee, false);
    const pvAvantCibleInvalide = duel.sorcier.pv;
    await click(container.querySelector('.rpg-wizard-plate--ennemi'));
    assert.equal(duel.sorcier.pv, pvAvantCibleInvalide, 'la cible directe illégale ne lance pas l’attaque');
    assert.equal(a.attaquee, false);
    await click(card(cible.id));
    assert.equal(duel.sorcier.creatures.includes(cible), false);
    assert.equal(a.attaquee, true);
    assert.equal(duel.phase, 'principale');
    const pv = duel.sorcier.pv;
    await click(card(b.id));
    assert.equal(duel.sorcier.pv, pv - b.atk, 'un seul clic attaque directement quand le champ adverse est vide');
    assert.equal(b.attaquee, true);

    // Une réponse de l'IA interrompt la frappe directe et redemande une cible.
    b.attaquee = false; b.pv = b.pvMax = 20; b.atk = 10; b.pv--;
    duel.sorcier.main = ['fennec-des-decombres'];
    const avantEmbuscade = duel.sorcier.pv;
    await act(async () => window.__RPG_FORCE__());
    await click(card(b.id));
    const fennec = duel.sorcier.creatures.find((e) => e.carteId === 'fennec-des-decombres');
    assert.ok(fennec, 'le sorcier a posé son Embuscade');
    assert.equal(duel.sorcier.pv, avantEmbuscade, 'la frappe directe est annulée');
    assert.equal(b.attaquee, false, 'la créature peut choisir une autre cible');
    await click(card(fennec.id));
    assert.equal(b.attaquee, true, 'le premier clic sur la nouvelle cible lance le combat');
    assert.equal(duel.sorcier.creatures.includes(fennec), false);
    b.pv = b.pvMax;

    // Avec une réponse légale, l'attaque doit attendre le joueur, même après
    // le délai de résolution automatique.
    const ennemi = poser('sorcier'); ennemi.atk = 8; ennemi.pv = ennemi.pvMax = 12;
    const second = poser('sorcier'); second.atk = 7; second.pv = second.pvMax = 12;
    a.atk = 0; b.atk = 0; duel.sorcier.main = []; duel.sorcier.deck = [];
    duel.joueur.main = ['trait-de-braise'];
    await act(async () => window.__RPG_FORCE__());
    await click(container.querySelector('.rpg-btn--endturn'));
    for (let i = 0; i < 32 && !container.querySelector('.rpg-btn--resolve-combat'); i++) {
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 250)); });
    }
    const resolution = container.querySelector('.rpg-btn--resolve-combat');
    assert.ok(resolution, 'une réponse jouable maintient la fenêtre');
    assert.ok(duel.combatDeclare?.cibleIndividuelle);
    assert.equal(container.querySelector('.is-blocker-draggable'), null, 'aucun choix de bloqueur');
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 700)); });
    assert.ok(duel.combatDeclare?.cibleIndividuelle, 'la fenêtre reste ouverte si une carte est jouable');

    // La minuterie est annulée si une Embuscade devient jouable avant
    // l'impact : elle ne doit jamais voler une réponse au joueur.
    duel.joueur.main = ['ecueil']; // contresort sans sort annoncé : injouable
    await act(async () => window.__RPG_FORCE__());
    assert.equal(container.querySelector('.rpg-btn--resolve-combat'), null, 'pas de confirmation sans réponse');
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 100)); });
    a.pv = a.pvMax - 1;
    // Une carte imprimée, une ancienne Rapidité et une mythique reçoivent
    // toutes le même signal, sans teinter une carte ordinaire ou un sort.
    const carteEnnemieAvant = ennemi.carteId;
    ennemi.carteId = 'djinn-du-dernier-brasier';
    ennemi.pv--;
    duel.joueur.main = ['garde-du-trone-givre', 'fennec-des-decombres', 'tojiro-le-pourfendeur', 'chien-du-guet', 'trait-de-braise'];
    await act(async () => window.__RPG_FORCE__());
    const enMain = (id) => container.querySelector(`.rpg-hand__card[data-card-id="${id}"]`);
    for (const id of ['garde-du-trone-givre', 'fennec-des-decombres', 'tojiro-le-pourfendeur']) {
      assert.equal(enMain(id)?.dataset.jouable, 'true', id);
      assert.equal(enMain(id)?.dataset.embuscadeJouable, 'true', id);
      assert.ok(enMain(id).classList.contains('is-special-ambush'), id);
    }
    assert.ok(!enMain('tojiro-le-pourfendeur').classList.contains('is-mythique-jouable'), 'la créature mythique ne reçoit pas le halo doré de rareté');
    assert.ok(enMain('tojiro-le-pourfendeur').classList.contains('rpg-card--mythique'), 'son cadre conserve sa rareté');
    assert.match(enMain('garde-du-trone-givre').getAttribute('aria-label'), /Embuscade jouable/);
    duel.defausseEnAttente = { cote: 'joueur', restant: 1 };
    await act(async () => window.__RPG_FORCE__());
    assert.ok(!enMain('garde-du-trone-givre').classList.contains('is-special-ambush'), 'défausser ne signifie pas pouvoir invoquer');
    duel.defausseEnAttente = null;
    await act(async () => window.__RPG_FORCE__());
    assert.ok(!enMain('trait-de-braise').classList.contains('is-special-ambush'), 'un sort rapide ne devient pas violet');
    assert.ok(!enMain('chien-du-guet').classList.contains('is-special-ambush'), 'une créature ordinaire ne devient pas violette');
    // Si la condition change au cours de la fenêtre, la lueur s'éteint.
    a.pv = a.pvMax;
    await act(async () => window.__RPG_FORCE__());
    assert.equal(enMain('garde-du-trone-givre')?.dataset.embuscadeJouable, undefined);
    a.pv--;
    ennemi.carteId = carteEnnemieAvant;
    duel.joueur.main = ['garde-du-trone-givre'];
    await act(async () => window.__RPG_FORCE__());
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 700)); });
    assert.ok(duel.combatDeclare?.cibleIndividuelle, 'une Embuscade jouable annule la résolution automatique');
    assert.ok(container.querySelector('.rpg-btn--resolve-combat'));

    // Jouer réellement la dernière réponse : après le sort et ses animations,
    // l'attaque en cours et la suivante se résolvent sans autre clic.
    duel.joueur.main = ['trait-de-braise'];
    await act(async () => window.__RPG_FORCE__());
    await click(container.querySelector('.rpg-hand__card[data-card-id="trait-de-braise"]'));
    assert.ok(duel.combatDeclare, 'la désignation du sort suspend la résolution');
    await click(card(ennemi.id));
    for (let i = 0; i < 20 && duel.joueur.main.includes('trait-de-braise'); i++) {
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 250)); });
    }
    assert.ok(!duel.joueur.main.includes('trait-de-braise'), 'la réponse a été jouée');
    for (let i = 0; i < 40 && (!ennemi.attaquee || !second.attaquee || duel.combatDeclare); i++) {
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 250)); });
    }
    assert.ok(ennemi.attaquee && second.attaquee, 'les attaques de l’IA continuent');
    assert.equal(duel.combatDeclare, null, 'les attaques ont été résolues sans clic');
    assert.equal(container.querySelector('.rpg-btn--resolve-combat'), null);


  } finally {
    await act(async () => root.unmount()); container.remove();
  }
}

// Scène séparée : le joueur répond à une frappe directe de l'IA, puis celle-ci
// doit viser l'Embuscade plutôt que d'infliger les anciens dégâts directs.
export async function checkEmbuscadeContreAttaqueDirecte(assert) {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  const deck = ['tercio-de-cuivre', 'pilote-de-la-carreira', 'le-renegat', 'negociant-des-ranscons', 'galion-de-la-flotte', 'le-routier', 'le-grand-debarquement', 'haut-fond', 'vipere-de-verre', 'lettre-de-marque', 'grappin-d-abordage', 'baton-des-citernes', 'cotre-de-course', 'tislit-des-aures', 'mousse-des-galiotes'].flatMap((id) => [id, id]);
  installerDeckMaisonDeTest(deck);
  const container = document.createElement('div'); document.body.append(container);
  const root = createRoot(container);
  const click = async (el) => { assert.ok(el, 'élément présent'); assert.equal(el.disabled, false); await act(async () => el.click()); };
  const pause = async (ms = 150) => act(async () => { await new Promise(resolve => setTimeout(resolve, ms)); });
  try {
    await act(async () => root.render(<RpgDuelPage joueurDeck={deck} sorcierDeck={deck} rng={() => .9} />));
    const onglet = [...container.querySelectorAll('.rpg-mode-menu__switch button')].find(el => el.textContent.trim().endsWith('Deck'));
    await click(onglet); await pause();
    await click(container.querySelector('.rpg-deck-choice__button')); await pause();
    await click(container.querySelector('.rpg-deck-detail__play')); await pause();
    await passerMulligan(container, click); await pause();
    const duel = window.__RPG_DUEL__;
    duel.sorcier.main = ['ashigaru-des-braises'];
    const tour = duel.tour; duel.tour = 'sorcier';
    const result = rpgJouerCreature(duel, 'sorcier', 'ashigaru-des-braises');
    duel.tour = tour; assert.ok(result.ok);
    const a = result.entite; a.atk = 3; a.def = a.pvMax = 10; a.pv = 9; a.ready = true;
    duel.sorcier.main = []; duel.sorcier.deck = [];
    duel.joueur.main = ['fennec-des-decombres', 'trait-de-braise'];
    const pv = duel.joueur.pv;
    await act(async () => window.__RPG_FORCE__());
    await click(container.querySelector('.rpg-btn--endturn'));
    for (let i = 0; i < 40 && !duel.combatDeclare?.cibleIndividuelle; i++) await pause(250);
    assert.equal(duel.combatDeclare?.cibleIndividuelle?.cibleId, null, 'attaque directe annoncée');
    await click(container.querySelector('.rpg-hand__card[data-card-id="fennec-des-decombres"]'));
    await click(container.querySelector('.rpg-creature-slot--choix'));
    for (let i = 0; i < 40 && !duel.joueur.creatures.some((e) => e.carteId === 'fennec-des-decombres'); i++) await pause(250);
    const fennec = duel.joueur.creatures.find((e) => e.carteId === 'fennec-des-decombres');
    assert.ok(fennec, 'Embuscade effectivement posée');
    for (let i = 0; i < 40 && duel.combatDeclare?.cibleIndividuelle?.cibleId !== fennec.id; i++) await pause(250);
    assert.equal(duel.joueur.pv, pv, 'aucun dégât de la frappe directe interrompue');
    assert.equal(duel.combatDeclare?.attaquants[0], a.id, 'le même attaquant repart');
    assert.equal(duel.combatDeclare?.cibleIndividuelle?.cibleId, fennec.id, 'l’IA a choisi une nouvelle cible');
  } finally {
    await act(async () => root.unmount()); container.remove();
  }
}

// La géométrie utilise le sprite, pas l'ancienne capsule de la plaque.
export async function checkFlechesAvatars(assert) {
  const container = document.createElement('div'); document.body.append(container);
  const tableRef = { current: null };
  const root = createRoot(container);
  const { BlockerArrows } = RPG_RENDU_MOBA;
  const rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
  try {
    await act(async () => root.render(<div ref={(node) => { tableRef.current = node; }}>
      <div data-entity-id="a" />
      <div className="rpg-wizard-plate--ennemi"><span data-scene-avatar="ennemi" /></div>
      <div className="rpg-wizard-plate--joueur"><span data-scene-avatar="joueur" /></div>
    </div>));
    const table = tableRef.current;
    table.getBoundingClientRect = () => rect(0, 0, 400, 400);
    table.querySelector('[data-entity-id]').getBoundingClientRect = () => rect(100, 200, 80, 100);
    table.querySelector('[data-scene-avatar="ennemi"]').getBoundingClientRect = () => rect(120, 20, 40, 80);
    table.querySelector('[data-scene-avatar="joueur"]').getBoundingClientRect = () => rect(120, 320, 40, 60);
    const render = async (destination) => act(async () => root.render(<div ref={(node) => { tableRef.current = node; }}>
      <div data-entity-id="a" />
      <div className="rpg-wizard-plate--ennemi"><span data-scene-avatar="ennemi" /></div>
      <div className="rpg-wizard-plate--joueur"><span data-scene-avatar="joueur" /></div>
      <BlockerArrows tableRef={tableRef} assignments={{ [destination]: ['a'] }} attaque />
    </div>));
    await render('@sorcier');
    assert.equal(container.querySelector('.rpg-attack-arrow__shaft').getAttribute('d'), 'M 140 200 Q 140 150 140 100');
    await render('@joueur');
    assert.equal(container.querySelector('.rpg-attack-arrow__shaft').getAttribute('d'), 'M 140 300 Q 140 310 140 320');
  } finally { await act(async () => root.unmount()); container.remove(); }
}

// La page réelle : une attaque directe, puis un coup entièrement absorbé.
export async function checkSecousseDirecte(assert) {
  window.localStorage.clear();
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  const deck = ['tercio-de-cuivre', 'pilote-de-la-carreira', 'le-renegat', 'negociant-des-ranscons', 'galion-de-la-flotte', 'le-routier', 'le-grand-debarquement', 'haut-fond', 'vipere-de-verre', 'lettre-de-marque', 'grappin-d-abordage', 'baton-des-citernes', 'cotre-de-course', 'tislit-des-aures', 'mousse-des-galiotes'].flatMap((id) => [id, id]);
  installerDeckMaisonDeTest(deck);
  const container = document.createElement('div'); document.body.append(container);
  const root = createRoot(container);
  const click = async (el) => { assert.ok(el, 'élément présent'); assert.equal(el.disabled, false); await act(async () => el.click()); };
  const pause = async (ms = 100) => act(async () => { await new Promise(resolve => setTimeout(resolve, ms)); });
  try {
    await act(async () => root.render(<RpgDuelPage joueurDeck={deck} sorcierDeck={deck} rng={() => .9} />));
    await click([...container.querySelectorAll('.rpg-mode-menu__switch button')].find(el => el.textContent.trim().endsWith('Deck')));
    await click(container.querySelector('.rpg-deck-choice__button'));
    await click(container.querySelector('.rpg-deck-detail__play'));
    await passerMulligan(container, click);
    const duel = window.__RPG_DUEL__;
    duel.numeroTour = 8; duel.premierTour = false;
    duel.joueur.mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 40]));
    duel.joueur.manaChoixEnAttente = null;
    duel.sorcier.main = [];
    duel.joueur.main.push('ashigaru-des-braises');
    const pose = rpgJouerCreature(duel, 'joueur', 'ashigaru-des-braises');
    assert.ok(pose.ok, pose.raison);
    const a = pose.entite; a.ready = true; a.malInvocation = false; a.atk = 3;
    await act(async () => window.__RPG_FORCE__());
    const card = () => container.querySelector(`.rpg-card[data-entity-id="${a.id}"]`);
    const table = container.querySelector('.card-table');
    const attaquer = async () => {
      await click(card());
      await click(container.querySelector('.rpg-card__effet-menu [aria-label="Attaquer"]'));
    };
    const pv = duel.sorcier.pv;
    await attaquer();
    assert.equal(duel.sorcier.pv, pv - 3);
    assert.equal(table.dataset.screenImpact, 'dealt');
    assert.equal(table.dataset.screenAttaqueDirecte, 'true');
    const token = table.dataset.screenImpactToken;
    const animation = /rpg-screen-shake--[ab]/.exec(table.className)?.[0];
    assert.ok(animation);
    a.attaquee = false; duel.sorcier.bouclier = 10;
    await act(async () => window.__RPG_FORCE__());
    await attaquer();
    assert.equal(duel.sorcier.pv, pv - 3);
    assert.equal(duel.sorcier.bouclier, 7);
    assert.notEqual(table.dataset.screenImpactToken, token);
    assert.notEqual(/rpg-screen-shake--[ab]/.exec(table.className)?.[0], animation);
    await pause(1000);
    a.attaquee = false; duel.brouillardCombat = true;
    await act(async () => window.__RPG_FORCE__());
    await attaquer();
    assert.equal(table.dataset.screenImpact, undefined, 'une attaque ratée dans le voile ne secoue pas');
  } finally { await act(async () => root.unmount()); container.remove(); window.localStorage.clear(); }
}
