/**
 * Simulation des Tours : l'IA joue les deux camps, jusqu'au bout.
 *
 *   npm run mesure:tours                         tous les étages
 *   npm run mesure:tours -- --tour tour-des-listes --parties 60 --joueur normale
 *
 * Chaque étage reçoit les cinq préconstruits de départ. Le tour suit la même
 * suite de gestes que `RpgDuelPage` : Structure, achats, étal, armes,
 * capacités, attaques une à une. Pour que les deux camps passent par l'IA du
 * sorcier, la partie est retournée à chaque tour (`retournerPartie`).
 *
 * Ce que la mesure ne dit pas : l'IA ne joue pas comme un humain, et elle ne
 * répond pas pendant le tour adverse. Les écarts entre étages sont fiables, le
 * pourcentage exact l'est moins.
 */
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import * as moteur from '../src/games/rpgDuel.js';
import { cardById, RPG_DECKS_PRECONSTRUITS, convertirDeckSansTerrain } from '../src/games/rpgCards.js';
import { RPG_STORY_TOURS, deckHistoire } from '../src/games/rpgStoryTours.js';
import { retournerPartie } from '../src/games/rpgPvp.js';
import { graineNumerique, rngSeme } from '../src/games/rpgHasard.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import {
  rpgChoisirAttaqueIndividuelleClassiqueIA,
  rpgDeclarerAttaqueIndividuelleClassique,
  rpgResoudreAttaqueIndividuelleClassique,
} from '../src/games/rpgCombatIndividuelClassique.js';

const TOURS_MAX = 80;
const autre = (cote) => (cote === 'joueur' ? 'sorcier' : 'joueur');

/** Répond aux choix que l'interface poserait à un joueur. Rend `false` si une
 * attente reste ouverte : la partie est alors comptée comme bloquée. */
function reglerAttentes(duel) {
  for (let garde = 0; garde < 40; garde += 1) {
    if (duel.effetCreatureEnAttente) {
      if (!moteur.rpgResoudreEffetCreatureEnAttente(duel, autre(duel.effetCreatureEnAttente.cote))?.ok) return false;
    } else if (duel.siteEnAttente) {
      // Le moteur choisit pour le sorcier ; ici les camps sont retournés, on choisit pour les deux.
      const { cote } = duel.siteEnAttente;
      const allies = [...duel[cote].creatures].sort((x, y) => y.atk + y.pv - x.atk - x.pv);
      if (!allies.some((e) => moteur.rpgResoudreSiteCible(duel, cote, e.id)?.ok)) return false;
    } else if (duel.destructionsEnAttente?.length) {
      moteur.rpgDissiperDestructionsSansCible(duel);
      const attente = duel.destructionsEnAttente?.[0];
      if (!attente) continue;
      const cibles = [...duel[autre(attente.cote)].creatures, ...duel[attente.cote].creatures]
        .sort((a, b) => b.atk + b.pv - a.atk - a.pv);
      if (!cibles.some((e) => moteur.rpgResoudreDestructionCiblee(duel, attente.cote, e.id)?.ok)) duel.destructionsEnAttente.shift();
    } else if (duel.renfortChoixEnAttente) {
      const { cote } = duel.renfortChoixEnAttente;
      if (!moteur.rpgResoudreRenfortChoisi(duel, cote, 0)?.ok && !moteur.rpgResoudreRenfortChoisi(duel, cote, null)?.ok) return false;
    } else if (duel.arriveeEnAttente) {
      const { cote } = duel.arriveeEnAttente;
      const cibles = [...duel[autre(cote)].creatures, ...duel[cote].creatures];
      if (!cibles.some((e) => moteur.rpgResoudreArriveeCiblee(duel, cote, e.id)?.ok)) duel.arriveeEnAttente = null;
    } else return true;
  }
  return false;
}

/** Le tour du camp assis en `sorcier`, dans l'ordre de la page. */
function jouerTour(duel, rng) {
  for (let garde = 0; garde < 60 && !moteur.rpgVainqueur(duel); garde += 1) {
    if (!reglerAttentes(duel)) return false;
    if (moteur.rpgPreparerBossIA(duel, 'sorcier').ok || moteur.rpgAmeliorerStructureIA(duel, 'sorcier').ok) continue;
    if (moteur.rpgSorcierAnnonceSuivante(duel, rng)) {
      if (moteur.rpgSorcierResoudreAnnonce(duel).ok) continue;
      duel.annonce = null;
      duel.fenetreReponse = false;
    } else if (moteur.rpgAmeliorerEtalIA(duel, 'sorcier').ok || moteur.rpgRenouvelerEtalIA(duel, 'sorcier').ok) continue;
    if (moteur.rpgSorcierActiverArmes(duel).length) continue;
    if (moteur.rpgSorcierActiverCapacitesIA(duel, rng).length) continue;
    const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier');
    if (!choix || !rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, choix.cibleId).ok) break;
    if (!reglerAttentes(duel)) return false;
    if (duel.combatDeclare && !rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok) return false;
  }
  return reglerAttentes(duel);
}

/** Une partie entière. Rend le camp gagnant vu du joueur. */
export function simulerPartie({ etage, deck, structure = null, niveauJoueur = 'normale', graine }) {
  const rng = rngSeme(graineNumerique(graine));
  const duel = moteur.rpgNouveauDuel({
    joueurDeck: convertirDeckSansTerrain(deck),
    sorcierDeck: convertirDeckSansTerrain(deckHistoire(etage.deck)),
    joueurStructure: structure,
    sorcierPuissance: etage.puissance,
    sorcierIA: etage.ia,
    sorcierAtouts: etage.atouts ?? null,
    sorcierBoss: etage.boss ?? null,
    modeMana: RPG_MODE_MANA_ESSAI,
    lignes: true, etal: true, structuresEvolutives: true,
    rng,
  });
  moteur.rpgReglerHasard(duel, rng);
  duel.joueur.ia = { niveau: niveauJoueur, style: 'equilibre' };
  let retourne = false;
  let bloquee = false;
  for (let tour = 0; tour < TOURS_MAX && !moteur.rpgVainqueur(duel); tour += 1) {
    if (duel.tour === 'joueur') { retournerPartie(duel); retourne = !retourne; }
    if (!jouerTour(duel, rng) && !moteur.rpgVainqueur(duel)) { bloquee = true; break; }
    if (moteur.rpgVainqueur(duel)) break;
    const avant = duel.numeroTour;
    const camp = duel.tour;
    moteur.rpgFinDeTour(duel);
    for (let i = 0; i < 6 && duel.tour === camp && duel.numeroTour === avant && !moteur.rpgVainqueur(duel); i += 1) {
      if (!reglerAttentes(duel)) break;
      moteur.rpgFinDeTour(duel);
    }
    if (duel.tour === camp && !moteur.rpgVainqueur(duel)) { bloquee = true; break; }
  }
  const brut = moteur.rpgVainqueur(duel);
  const gagnant = bloquee ? 'bloquee' : !brut ? 'longue' : brut === 'egalite' ? brut : retourne ? autre(brut) : brut;
  return { gagnant, tours: duel.numeroTour };
}

function etagesDemandes(tourId) {
  return RPG_STORY_TOURS.filter((tour) => !tourId || tour.id === tourId)
    .flatMap((tour) => tour.etages.map((etage, index) => ({ tour, etage, index })));
}

if (!isMainThread && workerData?.simulationTours) {
  const etages = new Map(etagesDemandes(null).map((fiche) => [fiche.etage.id, fiche.etage]));
  for (const { etageId, deckId, numero, niveauJoueur } of workerData.travaux) {
    const choisi = RPG_DECKS_PRECONSTRUITS.find((d) => d.id === deckId);
    let resultat;
    try {
      resultat = simulerPartie({ etage: etages.get(etageId), deck: choisi.cardIds, structure: choisi.structureId ?? null,
        niveauJoueur, graine: `${etageId}|${deckId}|${numero}` });
    } catch (erreur) {
      resultat = { gagnant: 'erreur', tours: 0, erreur: String(erreur?.stack ?? erreur).split('\n').slice(0, 3).join(' ') };
    }
    parentPort.postMessage({ etageId, deckId, ...resultat });
  }
}

async function principal() {
  const option = (nom, defaut) => { const i = process.argv.indexOf(`--${nom}`); return i < 0 ? defaut : process.argv[i + 1]; };
  const parties = Math.max(1, Number(option('parties', 40)));
  const niveauJoueur = option('joueur', 'normale');
  const duree = Math.max(5, Number(option('secondes', 60))) * 1000;
  const fiches = etagesDemandes(option('tour', null));
  const decks = RPG_DECKS_PRECONSTRUITS;
  const travaux = [];
  // Par vague : couper à l'échéance laisse chaque étage avec le même effort.
  for (let numero = 0; numero * decks.length < parties; numero += 1) {
    for (const deck of decks) for (const { etage } of fiches) travaux.push({ etageId: etage.id, deckId: deck.id, numero, niveauJoueur });
  }
  const fils = Math.max(1, Math.min(12, Math.floor(os.availableParallelism() / 2), travaux.length));
  const bilans = new Map(fiches.map(({ etage }) => [etage.id, { joueur: 0, n: 0, tours: 0, rebuts: 0, parDeck: {} }]));
  const erreurs = new Map();
  const debut = Date.now();
  await Promise.all(Array.from({ length: fils }, (_, f) => new Promise((fini, rejet) => {
    const fil = new Worker(new URL(import.meta.url), { workerData: { simulationTours: true, travaux: travaux.filter((_t, i) => i % fils === f) } });
    const minuterie = setTimeout(() => fil.terminate(), duree);
    fil.on('message', ({ etageId, deckId, gagnant, tours, erreur }) => {
      const b = bilans.get(etageId);
      if (gagnant !== 'joueur' && gagnant !== 'sorcier') {
        b.rebuts += 1;
        const cle = erreur ?? gagnant;
        erreurs.set(cle, (erreurs.get(cle) ?? 0) + 1);
        return;
      }
      const d = b.parDeck[deckId] ??= { joueur: 0, n: 0 };
      b.n += 1; d.n += 1; b.tours += tours;
      if (gagnant === 'joueur') { b.joueur += 1; d.joueur += 1; }
    });
    fil.on('error', rejet);
    fil.on('exit', () => { clearTimeout(minuterie); fini(); });
  })));
  const pc = (g, n) => (n ? `${Math.round((g / n) * 100)}%`.padStart(4) : '   –');
  console.log(`Joueur : IA « ${niveauJoueur} », cinq préconstruits · ${fils} fils · ${Math.round((Date.now() - debut) / 1000)} s`);
  console.log(`${'étage'.padEnd(16)}victoires  parties  tours  rebuts   ${decks.map((d) => d.id.replace('preconstruit-depart-', '').slice(0, 8).padEnd(9)).join('')}`);
  for (const { etage } of fiches) {
    const b = bilans.get(etage.id);
    console.log(`${etage.id.padEnd(16)}${pc(b.joueur, b.n).padStart(9)}${String(b.n).padStart(9)}${(b.n ? b.tours / b.n : 0).toFixed(1).padStart(7)}${String(b.rebuts).padStart(8)}   ${decks.map((d) => pc(b.parDeck[d.id]?.joueur ?? 0, b.parDeck[d.id]?.n ?? 0).padEnd(9)).join('')}`);
  }
  for (const [cause, n] of [...erreurs].sort((a, b) => b[1] - a[1]).slice(0, 6)) console.log(`rebut ×${n} : ${cause}`);
}

if (isMainThread && process.argv[1] && import.meta.url.endsWith(encodeURI(process.argv[1].replaceAll('\\', '/').split('/').pop()))) await principal();
