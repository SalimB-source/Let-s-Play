import * as moteur from './rpgDuel.js';
import { cardById, cardHasPrintedType } from './rpgCards.js';
import { rpgCarteEvolution } from './rpgEvolution.js';
import { estEtourdie } from './rpgEtourdissement.js';
import { evaluerPositionIA, valeurEntite } from './rpgAI.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from './rpgCombatIndividuelClassique.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
const EFFETS = new Set(['degats', 'gain-or', 'soin', 'soin-creatures', 'buff', 'buff-allies-tour',
  'debuff', 'bouclier', 'bouclier-tour', 'bouclier-lumiere', 'etourdissement', 'exil',
  'destruction-cible', 'destruction-arme', 'destruction-site-legendaire', 'teleportation-frappe', 'combat', 'poison']);

function enAttente(d) {
  return Boolean(d.annonce || d.arriveeEnAttente || d.effetCreatureEnAttente || d.renfortChoixEnAttente
    || d.destructionsEnAttente?.length || d.defausseEnAttente || d.siteEnAttente || d.boualemEnAttente
    || d.activationFlashEnAttente || d.transitionRetours);
}

function copiePublique(duel, cote) {
  const d = typeof structuredClone === 'function' ? structuredClone(duel) : JSON.parse(JSON.stringify(duel));
  for (const side of ['joueur', 'sorcier']) {
    d[side].deck = d[side].deck.map(() => 'chien-du-guet');
    if (side !== cote) d[side].main = d[side].main.map(() => 'chien-du-guet');
  }
  moteur.rpgReglerHasard(d, () => .5);
  return d;
}

// Une suite n'utilise jamais une carte piochée, un renfort issu du paquet ni
// un effet dont le contrôleur doit encore faire un choix obligatoire.
function exploitable(avant, apres) {
  return !enAttente(apres) && ['joueur', 'sorcier'].every(side =>
    avant[side].main.length === apres[side].main.length && avant[side].deck.length === apres[side].deck.length);
}

function valeurGainsProchainTour(duel, cote, coup) {
  const source = duel[cote].creatures.find((entite) => entite.id === coup.entiteId);
  const effet = rpgCarteEvolution(cardById(source?.carteId), source)?.activation?.effet;
  if (!source || !effet?.cibleSoi) return 0;
  let valeur = 0;
  const autresGainsFuturs = Boolean(effet.fauchageProchainTour || effet.envolProchainTour
    || effet.volDeVieProchainTour || Number(effet.bonusDefProchainTour) > 0);
  if (effet.perdDefenseurProchainTour && source.defenseur && autresGainsFuturs) valeur += 1.25;
  if (effet.fauchageProchainTour && !source.fauchage) valeur += 0.8;
  if (effet.envolProchainTour && !source.envol) valeur += 1.5;
  if (effet.volDeVieProchainTour && !source.volDeVie) valeur += 1.25;
  valeur += Math.min(3, Math.max(0, Number(effet.bonusDefProchainTour) || 0)) * 0.65;
  return valeur;
}

function valeur(d, cote) {
  // Juger les conséquences durables des coups, pas un bonus qui disparaîtra
  // sans avoir servi. Les vrais bonus restent actifs pendant les simulations.
  const vue = { ...d };
  for (const side of ['joueur', 'sorcier']) {
    const camp = d[side];
    vue[side] = { ...camp, creatures: camp.creatures.map(e => {
      const bonus = (camp.bonusTemporaires ?? []).filter(b => b.entiteId === e.id);
      const atk = bonus.reduce((n, b) => n + (b.atk ?? 0), 0);
      const def = bonus.reduce((n, b) => n + Math.max(0, b.def ?? 0), 0);
      const pvMax = Math.max(0, (e.pvMax ?? e.def) - def);
      const pv = !def ? e.pv : cardHasPrintedType(e.carteId, 'Viking')
        ? Math.min(pvMax, Math.max(1, e.pv - bonus.reduce((n, b) => n + (b.def > 0 ? b.pvDelta ?? b.def : 0), 0)))
        : Math.min(e.pv, pvMax);
      return { ...e, atk: Math.max(0, (e.atk ?? 0) - atk), pv, pvMax };
    }) };
  }
  let position = evaluerPositionIA(vue, cote);
  if (moteur.rpgVainqueur(d)) return position;
  // L'attaque non utilisée n'a pas une valeur supplémentaire à la feuille :
  // elle est déjà comparée comme action, et n'est plus disponible en principale2.
  for (const side of ['joueur', 'sorcier']) {
    const tempo = vue[side].creatures.filter(moteur.rpgPeutAttaquer)
      .reduce((n, e) => n + Math.max(0, e.atk ?? 0) * .12, 0);
    position += side === cote ? -tempo : tempo;
  }
  if (Math.abs(position) >= 100000 || moteur.rpgVainqueur(d)) return position;
  const complement = side => {
    const camp = d[side];
    const or = Math.max(0, camp.or ?? 0);
    // Le premier or prépare les prochaines poses ; une réserve abondante
    // ne justifie pas de renoncer à une attaque décisive pour une pièce.
    return Math.min(or, 8) * .6 + Math.max(0, or - 8) * .2
      - camp.creatures.reduce((n, e) => n + ((estEtourdie(e) || e.gelToursRestants > 0)
        ? valeurEntite(e) * .25 : 0), 0);
  };
  return position + complement(cote) - complement(autre(cote));
}

/** Compare activation + courte suite d'attaques avec les attaques seules.
 * Estimation au jet médian, en supposant les réponses adverses passées, jamais
 * une garantie de létal. Chaque racine dispose du MÊME budget indépendant de
 * son ordre dans le champ. Le moteur fournit les cibles et résout chaque coup.
 * undefined : conserver le choix historique pour un effet non pris en charge.
 * null : garder l'attaque ou la capacité au lieu d'activer maintenant.
 */
export function planifierActivationIA(duel, cote, candidats, profil) {
  if (!candidats.length) return null;
  if (candidats.length > 24) return undefined;
  if (candidats.some(c => {
    const e = duel[cote].creatures.find(e => e.id === c.entiteId);
    const activation = rpgCarteEvolution(cardById(e?.carteId), e)?.activation;
    return !EFFETS.has(activation?.effet?.type) || activation.effet.echo || activation.effet.amountMax;
  })) return undefined;
  return moteur.rpgAvecCompteurEntitesIsole(() => {
    try {
      const profondeur = profil.prescience ? 3 : 2;
      const budgetMax = profil.prescience ? 24 : 12;
      const largeur = 3;
      const chercher = (d, reste, budget) => {
        let meilleur = valeur(d, cote);
        if (reste <= 0 || budget.n >= budgetMax || moteur.rpgVainqueur(d)
          || d.phase !== 'principale' || enAttente(d)) return meilleur;
        const coups = d[cote].creatures.filter(moteur.rpgPeutAttaquer).flatMap(e => {
          const cibles = rpgCiblesIndividuellesClassique(d, cote, e.id);
          return [...(cibles.directe ? [null] : []), ...cibles.cibles].map(cibleId => ({
            attaquantId: e.id, cibleId,
            priorite: cibleId === null ? 100 + e.atk : valeurEntite(d[autre(cote)].creatures.find(c => c.id === cibleId)),
          }));
        }).sort((a, b) => b.priorite - a.priorite).slice(0, largeur);
        for (const c of coups) {
          if (budget.n++ >= budgetMax) break;
          const probe = copiePublique(d, cote);
          if (!rpgDeclarerAttaqueIndividuelleClassique(probe, cote, c.attaquantId, c.cibleId).ok
            || !rpgResoudreAttaqueIndividuelleClassique(probe, cote).ok || !exploitable(d, probe)) continue;
          meilleur = Math.max(meilleur, chercher(probe, reste - 1, budget));
        }
        return meilleur;
      };
      const base = copiePublique(duel, cote);
      let maximum = chercher(base, profondeur, { n: 0 });
      let meilleur = null;
      for (const coup of candidats) {
        const probe = copiePublique(duel, cote);
        const res = moteur.rpgActiverCapacite(probe, cote, coup.entiteId, coup.cibleId, {
          zone: coup.zone ?? null, championId: coup.championId ?? null,
          cibleSecondaireId: coup.cibleSecondaireId ?? null, armeCarteId: coup.armeCarteId ?? null,
        });
        if (!res.ok || !exploitable(base, probe)) return undefined;
        // Les capacités partagent une recharge de trois tours du contrôleur.
        // La réserve reste une préférence stratégique légère, pas une règle
        // de fréquence propre à la carte. Un poison renouvelé apporte souvent
        // un seul tic marginal : ne pas le neutraliser par la réserve générique.
        const source = duel[cote].creatures.find((entite) => entite.id === coup.entiteId);
        const effet = rpgCarteEvolution(cardById(source?.carteId), source)?.activation?.effet;
        const reserve = effet?.type === 'poison' ? .25 : .35;
        const score = chercher(probe, profondeur, { n: 0 }) - reserve + valeurGainsProchainTour(duel, cote, coup);
        if (score > maximum + .05) { maximum = score; meilleur = coup; }
      }
      return meilleur;
    } catch {
      return undefined;
    }
  });
}
