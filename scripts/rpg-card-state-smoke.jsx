// Régressions des cartes sur table : couleurs des stats, vrais tours et interactions dans jsdom.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import RpgDuelPage, { TableCard } from '../src/games/RpgDuelPage.jsx';
import { lancerDuelDepuisMenu, passerMulligan } from './rpg-duel-start.js';
import { rpgValiderDeck } from '../src/games/rpgCards.js';
import { rpgJouerCreature } from '../src/games/rpgDuel.js';

const MAX_ETAPES_FIN_TOUR = 32;

// Seuls les délais du jeu sont virtuels : aucun sommeil réel entre les tours.
function horlogeDuJeu() {
  const originalWindowSetTimeout = window.setTimeout;
  const originalWindowClearTimeout = window.clearTimeout;
  const originalGlobalSetTimeout = globalThis.setTimeout;
  const originalGlobalClearTimeout = globalThis.clearTimeout;
  const originalDateNow = Date.now;
  let maintenant = 0;
  let sequence = 0;
  const timers = new Map();
  const programmer = (callback, delai = 0, ...args) => {
    const id = ++sequence;
    timers.set(id, { date: maintenant + Number(delai), callback: () => callback(...args) });
    return id;
  };
  const annuler = (id) => timers.delete(id);
  window.setTimeout = globalThis.setTimeout = programmer;
  window.clearTimeout = globalThis.clearTimeout = annuler;
  Date.now = () => maintenant;
  return {
    avancer: async (duree) => {
      const fin = maintenant + duree;
      for (;;) {
        const prochain = [...timers.entries()]
          .filter(([, timer]) => timer.date <= fin)
          .sort((a, b) => a[1].date - b[1].date || a[0] - b[0])[0];
        if (!prochain) break;
        const [id, timer] = prochain;
        timers.delete(id);
        maintenant = timer.date;
        await act(async () => timer.callback());
      }
      maintenant = fin;
    },
    restaurer: () => {
      timers.clear();
      window.setTimeout = originalWindowSetTimeout;
      window.clearTimeout = originalWindowClearTimeout;
      globalThis.setTimeout = originalGlobalSetTimeout;
      globalThis.clearTimeout = originalGlobalClearTimeout;
      Date.now = originalDateNow;
    },
  };
}

async function avecDuel(assert, props, scenario, { mobile = false } = {}) {
  const originalMatchMedia = window.matchMedia;
  const originalConsoleError = console.error;
  const avertissementsCles = [];
  window.matchMedia = (query) => ({
    matches: query.includes('prefers-reduced-motion') || (mobile && query.includes('pointer: coarse')),
  });
  console.error = (...args) => {
    if (String(args[0]).includes('Encountered two children with the same key')) avertissementsCles.push(args);
    else originalConsoleError(...args);
  };
  const horloge = horlogeDuJeu();
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  const click = async (element) => {
    assert.ok(element, 'la commande existe');
    assert.equal(element.disabled, false, 'la commande est disponible');
    await act(async () => element.click());
  };
  const hand = (id) => container.querySelector(`.rpg-hand__card[data-card-id="${id}"]`);
  const camp = (cote, id) => [...container.querySelectorAll(`.card-row--${cote} .rpg-card${id ? `[data-card-id="${id}"]` : ''}`)];
  const jouer = async (id) => {
    const carte = hand(id);
    const duel = window.__RPG_DUEL__;
    assert.equal(carte?.dataset.jouable, 'true', `${id} est jouable; main=${JSON.stringify(duel?.joueur?.main)}; or=${duel?.joueur?.or}; etal=${duel?.joueur?.etalNiveau}; tours=${duel?.numeroTour}/${duel?.tour}`);
    await click(carte);
  };
  const annonces = async () => {
    for (let i = 0; i < 12; i += 1) {
      const passer = container.querySelector('.rpg-annonce-sort__pass');
      if (!passer) return;
      await click(passer);
      await horloge.avancer(1000);
    }
    assert.fail('le sorcier doit finir ses annonces');
  };
  // Sans terrain, le tour adverse enchaîne réponses, réflexion, annonces,
  // combat et fin de tour. On sert chaque fenêtre par pas de 600 ms jusqu'au
  // retour du joueur ; 32 pas couvrent aussi les chaînes de cartes et d'effets
  // différés plus longues que le premier plafond de 16 pas.
  // `resoudre: false` s'arrête si le combat exige une résolution manuelle ;
  // sans défenseur ou réponse jouable, le duel solo le résout automatiquement.
  const finirTour = async ({ resoudre = true } = {}) => {
    await click(container.querySelector('.rpg-btn--endturn'));
    for (let etape = 0; etape < MAX_ETAPES_FIN_TOUR; etape += 1) {
      await horloge.avancer(600);
      // Main trop pleine en fin de tour : la page attend la carte à écarter.
      // On sacrifie la dernière pioche et on valide.
      if (container.querySelector('.rpg-discard-prompt')) {
        const carteAEcarter = [...container.querySelectorAll('.rpg-hand__card')].at(-1);
        if (carteAEcarter) await click(carteAEcarter);
        const validerDefausse = container.querySelector('.rpg-btn--discard-confirm');
        if (validerDefausse) await click(validerDefausse);
        continue;
      }
      const passerAnnonce = container.querySelector('.rpg-annonce-sort__pass');
      if (passerAnnonce) { await click(passerAnnonce); continue; }
      const combat = container.querySelector('.rpg-btn--resolve-combat');
      if (combat && !resoudre) return;
      if (combat) { await click(combat); continue; }
      const passerFin = container.querySelector('.rpg-fin-tour button');
      if (passerFin) { await click(passerFin); continue; }
      const fin = container.querySelector('.rpg-btn--endturn');
      if (fin && !fin.disabled) return;
    }
    assert.fail('le tour adverse doit finir par rendre la main');
  };
  try {
    await act(async () => root.render(<RpgDuelPage {...props} sorcierPuissance={0} rng={() => .999} />));
    await lancerDuelDepuisMenu(container, click);
    await passerMulligan(container, click);
    await scenario({ container, click, jouer, camp, finirTour, annonces, avancer: horloge.avancer });
    assert.equal(avertissementsCles.length, 0, 'chaque exemplaire visible garde une clé React unique');
  } finally {
    await act(async () => root.unmount());
    container.remove();
    horloge.restaurer();
    window.matchMedia = originalMatchMedia;
    console.error = originalConsoleError;
  }
}

async function scenarioCouleursStats(assert) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  const entite = (id, atk, pv) => ({
    id,
    carteId: 'chien-du-guet',
    name: 'Chien du guet',
    atk,
    def: pv,
    pv,
    pvMax: pv,
    ready: true,
    attaquee: false,
  });
  try {
    await act(async () => root.render(
      <div>
        <TableCard entite={entite('buff', 4, 4)} cote="joueur" tilt={0} />
        <TableCard entite={entite('neutre', 2, 2)} cote="joueur" tilt={0} />
        <TableCard entite={entite('debuff', 1, 1)} cote="ennemi" tilt={0} />
        <TableCard entite={entite('mixte', 4, 1)} cote="joueur" tilt={0} />
      </div>,
    ));
    const stats = (id) => [...container.querySelectorAll(`[data-entity-id="${id}"] .rpg-card__foot > span`)];
    const [attaqueBuff, defenseBuff] = stats('buff');
    const [attaqueNeutre, defenseNeutre] = stats('neutre');
    const [attaqueDebuff, defenseDebuff] = stats('debuff');
    const [attaqueMixte, defenseMixte] = stats('mixte');

    assert.ok(attaqueBuff.classList.contains('is-buffed') && defenseBuff.classList.contains('is-buffed'),
      'un bonus ATQ/DÉF applique séparément l’état bleu clair aux deux plaques');
    assert.deepEqual([attaqueBuff.dataset.statVariation, defenseBuff.dataset.statVariation], ['buff', 'buff']);
    assert.ok(attaqueDebuff.classList.contains('is-debuffed') && defenseDebuff.classList.contains('is-debuffed'),
      'un malus ATQ/DÉF applique séparément l’état rouge aux deux plaques');
    assert.deepEqual([attaqueDebuff.dataset.statVariation, defenseDebuff.dataset.statVariation], ['debuff', 'debuff']);
    assert.deepEqual([attaqueMixte.dataset.statVariation, defenseMixte.dataset.statVariation], ['buff', 'debuff'],
      'une même créature peut montrer son ATQ en bleu clair et sa DÉF en rouge');
    assert.equal(attaqueNeutre.dataset.statVariation, undefined, 'une ATQ imprimée reste neutre');
    assert.equal(defenseNeutre.dataset.statVariation, undefined, 'une DÉF imprimée reste neutre');
    assert.match(container.querySelector('[data-entity-id="buff"]').getAttribute('aria-label'),
      /attaque 4, défense 4, attaque augmentée, défense augmentée/,
      'les bonus sont aussi annoncés sans dépendre du bleu clair');
    assert.match(container.querySelector('[data-entity-id="debuff"]').getAttribute('aria-label'),
      /attaque 1, défense 1, attaque diminuée, défense diminuée/,
      'les malus sont aussi annoncés sans dépendre du rouge');
  } finally {
    await act(async () => root.unmount());
    container.remove();
  }
}

async function scenarioDoublonsJoueur(assert) {
  // Trente cartes mono-Sable légales, tirées à l'identique (rng 0.999) :
  // l’étal monte jusqu’à la Fennec, puis aux deux Chiens du guet et à la seconde
  // Fennec. Le haut du paquet reste volontairement dans le même ordre.
  const REMPLISSAGE_SABLE = [
    ...['gardienne-des-sables-ensevelis', 'manticore-des-dunes'].flatMap((id) => [id, id, id]),
    ...['dame-aux-ailes-d-or', 'tin-hinan'].flatMap((id) => [id, id]),
    'mousse-des-galiotes', 'mousse-des-galiotes', 'sandales-de-tislit',
    'faiseur-de-passage', 'faiseur-de-passage', 'tiziri-du-djurdjura', 'tiziri-du-djurdjura',
    'cuirasse-de-sel', 'javelot-du-beffroi', 'tercio-de-cuivre', 'tercio-de-cuivre',
    'guetteur-du-beffroi', 'guetteur-du-beffroi', 'takouba-des-pistes',
  ];
  const joueurDeck = [...REMPLISSAGE_SABLE, 'fennec-des-decombres', 'chien-du-guet', 'chien-du-guet', 'tislit-des-aures', 'tislit-des-aures', 'fennec-des-decombres'];
  const REMPLISSAGE_BRAISE = [...['ashigaru-des-braises', 'ghul-des-cendres', 'hatamoto-des-cendres', 'ronin-du-soleil-rouge', 'tour-de-braise'].flatMap((id) => [id, id]), 'samourai-du-torii', 'kenshi-de-la-forge', 'sahir-des-braises', 'braisier-du-souk', 'onna-musha-des-cendres', 'tengu-du-mont-ardent', 'oni-de-la-fournaise', 'daimyo-du-soleil-rouge', 'anqa-des-braises', 'ifrit-des-ergs', 'feriel', 'ifrit-al-ahmar', 'tojiro-le-pourfendeur', 'armure-de-cendres'];
  const sorcierDeck = [...REMPLISSAGE_BRAISE, 'lionne-du-midi-ardent', 'kagutsuchi-flamme-originelle', 'cavalier-des-deux-sabres', 'orochi', 'susanoo', 'le-cavalier-de-vapeur'];
  assert.equal(rpgValiderDeck(joueurDeck).ok, true, 'le deck joueur de test respecte les 30 cartes et les quotas');
  assert.equal(rpgValiderDeck(sorcierDeck).ok, true, 'le deck sorcier de test respecte les 30 cartes et les quotas');
  await avecDuel(assert, { joueurDeck, sorcierDeck }, async ({ container, click, jouer, camp, finirTour }) => {
    // Ce smoke porte sur l’identité visuelle des copies, pas sur l’économie :
    // on dote le joueur de quoi jouer les cartes prévues à chaque tour.
    window.__RPG_DUEL__.joueur.or = 20;
    await finirTour();
    await jouer('fennec-des-decombres');
    await finirTour();
    await jouer('chien-du-guet');
    await finirTour();
    // Le second chien est encore dans le paquet : le renouvellement réel de
    // l’étal le met en vente sans tricher sur le format ni l’identité de la copie.
    await click(container.querySelector('.rpg-etal__renouveler'));
    await jouer('chien-du-guet');
    await finirTour();

    const chiens = camp('equipe', 'chien-du-guet');
    assert.equal(chiens.length, 2, 'les deux exemplaires sont visibles sur grand écran');
    const ids = chiens.map((carte) => carte.dataset.entityId);
    // En solo, « attaquer avec tous » résout chaque cible automatiquement :
    // le bouton de confirmation collective n’existe qu’en ancien PvP.
    await click(container.querySelector('.rpg-btn--attaque-tous'));
    assert.ok(chiens.every((carte) => carte.classList.contains('is-attacked')), 'les deux Chiens ont attaqué');

    await finirTour();
    assert.equal(camp('equipe', 'fennec-des-decombres').length, 0,
      'l’arrivée ciblée du Cavalier de vapeur détruit la première Fennec');
    const survivants = camp('equipe', 'chien-du-guet');
    assert.equal(survivants.length, 2, 'la destruction ne laisse aucune carte fantôme engagée');
    assert.deepEqual(survivants.map((carte) => carte.dataset.entityId), ids, 'les exemplaires survivants gardent leur identité');
    assert.ok(survivants.every((carte) => carte.classList.contains('is-pret')
      && !carte.classList.contains('is-attacked') && carte.dataset.combatTilted === 'false'),
    'au tour suivant, les deux survivants se dégagent visuellement');
    assert.equal(container.querySelector('.rpg-btn--attaque-tous')?.textContent.includes('(2)'), true,
      'seules les deux vraies créatures sont proposées pour attaquer');
    await click(survivants[0]);
    const commandeAttaque = container.querySelector('.rpg-card__effet-menu:not([data-sortie]) [aria-label="Attaquer"]');
    if (commandeAttaque) await click(commandeAttaque);
    const premierChien = container.querySelector(`[data-entity-id="${ids[0]}"]`);
    assert.equal(premierChien.classList.contains('is-selected'), true,
      'le clic sélectionne le premier exemplaire sans engager les copies');
    // En duel solo, recliquer l’unique attaquant annule le ciblage ; le bouton
    // d’annulation collective est réservé à l’ancien flux PvP.
    await click(premierChien);
    assert.ok(camp('equipe').every((carte) => carte.dataset.combatTilted === 'false'),
      'une déclaration annulée ne laisse aucune copie inclinée');
  });
}

async function scenarioDoublonsSorcier(assert) {
  // Trente cartes légales de part et d'autre, tirées à l'identique (rng 0.999).
  // Le joueur Braise/Eau garde le Cavalier de vapeur pour le jouer après la
  // montée de l'étal. La fixture pose côté Sable une Mousse et deux Chiens via
  // le moteur, sans dépendre des achats variables de l'IA.
  const REMPLISSAGE_BRAISE2 = [...['ashigaru-des-braises', 'ghul-des-cendres', 'hatamoto-des-cendres', 'ronin-du-soleil-rouge', 'tour-de-braise'].flatMap((id) => [id, id]), 'samourai-du-torii', 'kenshi-de-la-forge', 'sahir-des-braises', 'braisier-du-souk', 'onna-musha-des-cendres', 'tengu-du-mont-ardent', 'oni-de-la-fournaise', 'daimyo-du-soleil-rouge', 'anqa-des-braises', 'ifrit-des-ergs', 'feriel', 'ifrit-al-ahmar', 'tojiro-le-pourfendeur', 'armure-de-cendres'];
  const joueurDeck = [...REMPLISSAGE_BRAISE2, 'lionne-du-midi-ardent', 'kagutsuchi-flamme-originelle', 'cavalier-des-deux-sabres', 'orochi', 'susanoo', 'le-cavalier-de-vapeur'];
  assert.equal(rpgValiderDeck(joueurDeck).ok, true, 'le deck joueur Braise/Eau respecte les 30 cartes et les quotas');
  // Deck Sable conforme aux 30 cartes ; le scénario n'attend pas que l'IA
  // achète ces exemplaires sur l'étal.
  const REMPLISSAGE_SABLE2 = [
    ...['gardienne-des-sables-ensevelis', 'manticore-des-dunes'].flatMap((id) => [id, id, id]),
    'lestrygon-en-armure',
    'tislit-des-aures', 'tislit-des-aures', 'sandales-de-tislit',
    'faiseur-de-passage', 'faiseur-de-passage', 'cuirasse-de-sel', 'javelot-du-beffroi',
    'tercio-de-cuivre', 'tercio-de-cuivre', 'guetteur-du-beffroi', 'guetteur-du-beffroi',
    'amayas-du-hoggar', 'amayas-du-hoggar', 'tiziri-du-djurdjura', 'tiziri-du-djurdjura',
  ];
  const sorcierDeck = [...REMPLISSAGE_SABLE2, 'negociant-des-ranscons', 'chien-du-guet', 'chien-du-guet', 'dame-aux-ailes-d-or', 'tin-hinan', 'faucon-du-zenith', 'cavalier-amazigh-du-desert', 'mousse-des-galiotes'];
  assert.equal(rpgValiderDeck(sorcierDeck).ok, true, 'le deck sorcier Sable respecte les 30 cartes et les quotas');
  await avecDuel(assert, { joueurDeck, sorcierDeck }, async ({ container, click, jouer, camp, finirTour, avancer }) => {
    // Le scénario vérifie l’identité visuelle des copies, pas les achats de l’IA :
    // on pose les trois entités par le moteur puis on laisse jouer les vrais tours.
    const duel = window.__RPG_DUEL__;
    duel.joueur.or = 20;
    duel.joueur.main = ['le-cavalier-de-vapeur'];
    duel.sorcier.or = 20;
    duel.sorcier.main = ['mousse-des-galiotes', 'chien-du-guet', 'chien-du-guet'];
    duel.tour = 'sorcier';
    for (const carteId of ['mousse-des-galiotes', 'chien-du-guet', 'chien-du-guet']) {
      const pose = rpgJouerCreature(duel, 'sorcier', carteId);
      assert.equal(pose.ok, true, `la fixture pose ${carteId} par le moteur`);
      Object.assign(pose.entite, { ready: true, malInvocation: false, interditePremierTour: false });
    }
    duel.tour = 'joueur';
    duel.sorcier.or = 0;
    duel.sorcier.main = [];
    duel.sorcier.deck = [];
    await finirTour();
    // La rangée adverse se lit en miroir ; l'ordre de pose rend la Mousse,
    // puis les deux exemplaires identiques des Chiens.
    assert.deepEqual(camp('ennemi').map((carte) => carte.dataset.cardId).slice(0, 3), [
      'mousse-des-galiotes', 'chien-du-guet', 'chien-du-guet',
    ], 'la première créature précède les deux exemplaires identiques');
    const chiens = camp('ennemi', 'chien-du-guet');
    const ids = chiens.map((carte) => carte.dataset.entityId);
    assert.ok(chiens.every((carte) => carte.classList.contains('is-attacked')), 'les deux Chiens adverses ont attaqué');

    await jouer('le-cavalier-de-vapeur');
    const chienCiblable = camp('ennemi', 'chien-du-guet').find((carte) => carte.classList.contains('is-ciblable'));
    assert.ok(chienCiblable, 'l’arrivée du Cavalier propose les Chiens du guet comme cibles');
    const idChienVise = chienCiblable.dataset.entityId;
    await click(chienCiblable);
    const survivants = camp('ennemi', 'chien-du-guet');
    assert.equal(survivants.length, 1, 'les 2 dégâts détruisent un seul exemplaire sans laisser de fantôme');
    const idChienSurvivant = ids.find((id) => id !== idChienVise);
    assert.equal(survivants[0].dataset.entityId, idChienSurvivant, 'le Chien survivant garde son identité');
    assert.equal(camp('ennemi', 'mousse-des-galiotes').length, 1, 'la Mousse reste distincte du Chien visé');
    assert.ok(survivants.every((carte) => carte.classList.contains('is-attacked')),
      'une créature ne se dégage pas avant le tour de son propriétaire');

    await finirTour({ resoudre: false });
    const attaquants = camp('ennemi', 'chien-du-guet');
    assert.equal(attaquants.length, 1, 'la nouvelle attaque ne ressuscite pas la copie détruite');
    assert.equal(attaquants[0].dataset.entityId, idChienSurvivant, 'le Chien réattaquant est le seul exemplaire encore en jeu');
    assert.ok(attaquants.every((carte) => (carte.classList.contains('is-declared-attacker')
      && !carte.classList.contains('is-attacked')) || carte.classList.contains('is-attacked')),
    'chaque vrai exemplaire adverse est soit déclaré attaquant, soit déjà résolu automatiquement');
    // Avec une réponse jouable, le smoke s'arrête à l'attaque déclarée et la
    // résout ici. Sans bloqueur ni réponse (ce fixture-ci), la page résout
    // automatiquement l'attaque ciblée avant de rendre la main.
    const resoudre = container.querySelector('.rpg-btn--resolve-combat');
    if (resoudre) await click(resoudre);
    for (let patience = 0; patience < 12; patience += 1) {
      if (container.querySelector('.rpg-btn--endturn')?.disabled === false) break;
      await avancer(300);
      const passerFinCombat = container.querySelector('.rpg-annonce-sort__compact-pass');
      if (passerFinCombat) { await click(passerFinCombat); continue; }
    }
    assert.equal(container.querySelector('.rpg-btn--endturn').disabled, false, 'le duel continue après le combat adverse');
  });
}

export async function checkRpgCardState(assert) {
  await scenarioCouleursStats(assert);
  await scenarioDoublonsJoueur(assert);
  await scenarioDoublonsSorcier(assert);
  console.log('✓ Cartes de table : buffs bleu clair, debuffs rouges et aucune copie fantôme après une destruction dans les deux camps.');
}
