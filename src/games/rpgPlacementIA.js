import { RPG_MODE_MANA_ESSAI } from './rpgManaEssai.js';
import { cardById, cardColors } from './rpgCards.js';
import { casesLibresPour, champMax, ligneDePose, lignesActives } from './rpgLignes.js';
import { rpgCasesPose } from './rpgRecul.js';
import { cibleEffetCreatureAccessible } from './rpgCiblageActivation.js';
import { rpgCiblesIndividuellesClassique } from './rpgCombatIndividuelClassique.js';
import { estEtourdie } from './rpgEtourdissement.js';
import { cibleAttaquePermiseDefenseur } from './rpgDefenseur.js';
import { valeurEntite } from './rpgAI.js';
import * as moteur from './rpgDuel.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';

/** Lecture publique et sans mutation : seules les cases physiquement libres
 * de la ligne imposée sont candidates. Les anciens envahisseurs et les
 * matériaux d'Ascension sont pris en compte, sans déplacer personne. */
export function rpgChoisirPlacementIA(duel, cote, carte, { sansIds = [], cibleId = null } = {}) {
  if (!carte || duel.moba || duel.modeMana !== RPG_MODE_MANA_ESSAI || !lignesActives(duel)) return null;
  const adv = autre(cote);
  const vue = { ...duel };
  for (const side of [cote, adv]) vue[side] = { ...duel[side], creatures: duel[side].creatures.filter(e => !sansIds.includes(e.id)) };
  const ouvertes = new Set(['front', 'fond'].flatMap(l => rpgCasesPose(vue, cote, l)).filter(c => !c.occupant).map(c => c.index));
  const libres = casesLibresPour(vue[cote], carte, champMax(duel)).filter(i => ouvertes.has(i));
  if (!libres.length) return null;
  const cible = [...vue[cote].creatures, ...vue[adv].creatures].find(e => e.id === cibleId);
  const ciblesAvant = new Map(vue[adv].creatures.map(e => [e.id, rpgCiblesIndividuellesClassique(vue, adv, e.id)]));
  const id = '__placement_ia__';
  let meilleure = null;
  let maximum = -Infinity;
  for (const emplacement of libres) {
    const source = { ...carte, id, carteId: carte.id, emplacement, campPose: cote,
      pv: carte.def ?? 1, pvMax: carte.def ?? 1, atk: carte.atk ?? 0,
      ready: true, malInvocation: false, attaquee: false };
    const essai = { ...vue, [cote]: { ...vue[cote], creatures: [...vue[cote].creatures, source] } };
    const colonne = emplacement % 4;
    let score = -Math.abs(colonne - 1.5) * .05;
    if (carte.kind === 'site') {
      // Une économie non combattante ne remplace pas un écran de créatures.
      score += emplacement >= 4 ? 1 : 0;
    } else if (!duel.brouillardCombat) {
      const attaque = rpgCiblesIndividuellesClassique(essai, cote, id);
      if (cibleAttaquePermiseDefenseur(source) && source.atk > 0) {
        if (attaque.directe) score += 1 + source.atk * .25;
        const proies = vue[adv].creatures.filter(e => attaque.cibles.includes(e.id));
        score += Math.max(0, ...proies.map(e => Math.min(source.atk, e.pv) * .2
          + (source.atk >= e.pv ? valeurEntite(e) * .3 : 0)));
      }
      let danger = 0;
      for (const ennemi of vue[adv].creatures) {
        if (ennemi.pv <= 0 || ennemi.atk <= 0 || !cibleAttaquePermiseDefenseur(ennemi) || estEtourdie(ennemi) || ennemi.gelToursRestants > 0) continue;
        const avant = ciblesAvant.get(ennemi.id);
        const apres = rpgCiblesIndividuellesClassique(essai, adv, ennemi.id);
        const urgence = ennemi.atk >= duel[cote].pv + (duel[cote].bouclier ?? 0) ? 2 : 1;
        if (avant.directe && !apres.directe) score += Math.min(10, ennemi.atk) * urgence;
        for (const allie of vue[cote].creatures) {
          if (avant.cibles.includes(allie.id) && !apres.cibles.includes(allie.id)) {
            score += Math.min(valeurEntite(allie), ennemi.atk * 1.2) * .65;
          }
        }
        if (apres.cibles.includes(id)) {
          const perte = ennemi.atk >= source.pv ? valeurEntite(source) * .55 : Math.min(source.pv, ennemi.atk) * .25;
          danger = Math.max(danger, perte);
        }
      }
      score -= danger;
      // La géométrie réelle des activations (restrictions, protections,
      // Infiltration, colonne, etc.) est relue par le moteur.
      const activation = carte.activation;
      if (activation && !(activation.niveauMinimum > 1) && !activation.reponseAttaque && activation.effet?.type !== 'contresort') {
        const legales = new Set(moteur.rpgCiblesActivationLegales(essai, cote, id) ?? []);
        const effet = activation.effet;
        const occasions = vue[adv].creatures.filter(e => legales.has(e.id)).map(e => {
          if (effet.type === 'degats') {
            if (moteur.rpgBouclierEstActif(e) || e.bouclierLumiere) return 0;
            const montant = effet.selonAttaque ? source.atk : effet.amount ?? 0;
            return Math.min(montant, e.pv) * .4 + (montant >= e.pv ? valeurEntite(e) * .35 : 0);
          }
          return ['exil', 'destruction-cible', 'retour-main', 'etourdissement', 'destruction-arme'].includes(effet.type)
            ? Math.min(5, valeurEntite(e) * .4) : 0;
        });
        score += Math.max(0, ...occasions);
      }
    }
    if (cible && moteur.arriveeCiblePortee(carte)) {
      const campCible = vue[cote].creatures.includes(cible) ? cote : adv;
      const accessible = cibleEffetCreatureAccessible(vue, cote, source, campCible, cible, { cibleSoi: Boolean(carte.arrivee?.cibleSoi) });
      // Conserver la cible stratégique déjà choisie, plutôt que perdre son
      // arrivée en plaçant la source hors de portée.
      if (accessible && !moteur.rpgEstProtegee(cible, cardColors(carte))) score += 20;
    }
    // Départage discret seulement : pas d'agglutinement systématique.
    score += vue[cote].creatures.filter(e => ligneDePose(cardById(e.carteId)) === ligneDePose(carte)
      && Math.abs((e.emplacement ?? -10) - emplacement) === 1).length * .02;
    if (score > maximum) { maximum = score; meilleure = emplacement; }
  }
  return meilleure;
}
