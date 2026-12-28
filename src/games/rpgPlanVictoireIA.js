import * as moteur from './rpgDuel.js';
import { armeById, duelCardById, magieById } from './rpgCards.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from './rpgCombatIndividuelClassique.js';

const camps = ['joueur', 'sorcier'];

function enAttente(d) {
  return Boolean(d.annonce || d.combatDeclare || d.fenetreReponse || d.finDeTour
    || d.arriveeEnAttente || d.effetCreatureEnAttente || d.renfortChoixEnAttente
    || d.destructionsEnAttente?.length || d.defausseEnAttente || d.siteEnAttente
    || d.boualemEnAttente || d.activationFlashEnAttente || d.transitionRetours);
}

function copier(d) {
  return typeof structuredClone === 'function' ? structuredClone(d) : JSON.parse(JSON.stringify(d));
}

/** Ne jamais essayer les vraies prochaines pioches, ni lire la main adverse.
 * Les sentinelles inconnues ne sont pas des cartes jouables. Une simulation
 * qui touche à ces zones est abandonnée, pas prolongée avec ces sentinelles. */
function vueConnue(d, cote) {
  const probe = copier(d);
  for (const side of camps) {
    probe[side].deck = probe[side].deck.map(() => null);
    if (side !== cote) probe[side].main = probe[side].main.map(() => null);
  }
  return probe;
}

function zonesConnuesInchangees(avant, apres) {
  return camps.every(side => JSON.stringify(avant[side].main) === JSON.stringify(apres[side].main)
    && JSON.stringify(avant[side].deck) === JSON.stringify(apres[side].deck));
}

/** Une carte jouée peut quitter la main, mais aucune autre carte ne doit
 * apparaître, être défaussée ou provenir d'un paquet dans ce plan certain. */
function consommationConnue(avant, apres, cote, carteId) {
  const attendu = copier(avant);
  const index = attendu[cote].main.indexOf(carteId);
  if (index < 0) return false;
  attendu[cote].main.splice(index, 1);
  return zonesConnuesInchangees(attendu, apres);
}

/** Cherche seulement une victoire sans hasard, en supposant les réponses
 * adverses passées. Ce n'est pas un minimax ni une garantie contre une réponse
 * cachée. Chaque racine a son propre budget : l'ordre des candidats ne donne
 * pas toute la réflexion au premier. Un échec signifie « non trouvé ». */
export function planifierVictoireCarteIA(duel, cote, candidats, profil) {
  if (profil.niveau === 'recit' || duel.moba || duel.brouillardCombat
    || duel.tour !== cote || duel.phase !== 'principale' || enAttente(duel)) return undefined;
  const profondeurMax = profil.prescience ? 4 : 3;
  const budgetMax = profil.prescience ? 80 : 40;
  const racinesMax = profil.prescience ? 12 : 8;
  return moteur.rpgAvecCompteurEntitesIsole(() => {
    try {
      const base = vueConnue(duel, cote);
      const gagnerParAttaques = (racine) => {
        let essais = 0;
        const chercher = (etat, reste) => {
          if (moteur.rpgVainqueur(etat) === cote) return true;
          if (reste <= 0 || moteur.rpgVainqueur(etat) || enAttente(etat)) return false;
          const attaques = etat[cote].creatures.filter(moteur.rpgPeutAttaquer).flatMap(e => {
            const cibles = rpgCiblesIndividuellesClassique(etat, cote, e.id);
            return [...(cibles.directe ? [null] : []), ...cibles.cibles].map(cibleId => ({
              attaquantId: e.id, cibleId, force: Math.max(0, Number(e.atk) || 0),
            }));
          }).sort((a, b) => Number(b.cibleId === null) - Number(a.cibleId === null)
            || (a.cibleId === null ? b.force - a.force : a.force - b.force));
          for (const attaque of attaques) {
            if (essais++ >= budgetMax) return false;
            const probe = copier(etat);
            let jets = 0;
            moteur.rpgReglerHasard(probe, () => { jets++; return .5; });
            if (!rpgDeclarerAttaqueIndividuelleClassique(probe, cote, attaque.attaquantId, attaque.cibleId).ok
              || !rpgResoudreAttaqueIndividuelleClassique(probe, cote).ok || jets
              || enAttente(probe) || !zonesConnuesInchangees(etat, probe)) continue;
            if (chercher(probe, reste - 1)) return true;
          }
          return false;
        };
        return chercher(racine, profondeurMax);
      };
      // null = les attaques seules suffisent : garder les ressources en main.
      if (gagnerParAttaques(base)) return null;
      // Une victoire vaut plus qu'un score de plateau. À victoire égale,
      // préférer la dépense la plus faible puis le score existant.
      const racines = candidats.slice(0, racinesMax).sort((a, b) =>
        (duelCardById(a.carteId)?.cost ?? magieById(a.carteId)?.cost ?? armeById(a.carteId)?.cost ?? 0)
        - (duelCardById(b.carteId)?.cost ?? magieById(b.carteId)?.cost ?? armeById(b.carteId)?.cost ?? 0)
        || b.score - a.score);
      for (const coup of racines) {
        const probe = copier(base);
        let jets = 0;
        moteur.rpgReglerHasard(probe, () => { jets++; return .5; });
        let resultat;
        if (armeById(coup.carteId)) {
          resultat = moteur.rpgJouerArme(probe, cote, coup.carteId, coup.cibleId);
        } else if (duelCardById(coup.carteId)) {
          resultat = moteur.rpgJouerCreature(probe, cote, coup.carteId, coup.cibleId, {
            retourIds: coup.retourIds ?? coup.sacrificeIds ?? null, emplacement: coup.emplacement ?? null,
          });
        } else if (magieById(coup.carteId)) {
          resultat = moteur.rpgLancerMagie(probe, cote, coup.carteId, coup.cibleId, coup.cibleAllieeId);
        }
        if (!resultat?.ok || jets || enAttente(probe)
          || !consommationConnue(base, probe, cote, coup.carteId)) continue;
        if (gagnerParAttaques(probe)) return coup;
      }
      return undefined;
    } catch {
      // Effet ancien/non pris en charge : l'heuristique habituelle continue.
      return undefined;
    }
  });
}
