import { cardById, cardColors, cardHasPrintedType } from './rpgCards.js';
import { mobaVoie, mobaVieMaxPourCamp } from './rpgMoba.js';
import { entiteDansZoneMoba } from './rpgMobaZones.js';
import { candidatsRenfortChoisi, planRenfortAscension } from './rpgRenforts.js';

/** Estimation publique d'une capacité transférée. Ne lit jamais la main ni
 * l'ordre du deck adverse et ne change pas le duel pendant le choix. */
export function scoreTransfertMobaIA(duel, side, source, activation, choix, valeur, protegee) {
  const adv = side === 'joueur' ? 'sorcier' : 'joueur';
  const effet = activation.effet;
  const cible = [...duel[side].creatures, ...duel[adv].creatures].find(e => e.id === choix.cibleId);
  const amount = Number(effet.amount) || 0;
  const signe = e => duel[side].creatures.includes(e) ? -1 : 1;
  const creatures = [...duel[side].creatures, ...duel[adv].creatures].filter(e => cardById(e.carteId)?.kind !== 'site'
    && (!choix.zone || entiteDansZoneMoba(choix.zone, signe(e) < 0 ? side : adv, e, side))
    && !(effet.exclutSoi && e.id === source.id)
    && !(effet.exclutType && cardHasPrintedType(e.carteId, effet.exclutType))
    && !protegee(e, cardColors(cardById(source.carteId)))
    && !(signe(e) > 0 && (e.bouclier || e.bouclierLumiere) && !['soin', 'soin-creatures'].includes(effet.type)));
  const impact = (e, n) => Math.min(n, e.pv) + (e.pv <= n ? valeur(e) : 0);
  let score = 0;
  switch (effet.type) {
    case 'degats': {
      if (cible) {
        const seconde = duel[adv].creatures.find(e => e.id === choix.cibleSecondaireId);
        const n = seconde ? (effet.secondAmount ?? 2) : amount;
        score = [cible, seconde].filter(Boolean).reduce((s, e) => s + signe(e) * impact(e, n), 0);
      } else score = creatures.filter(e => effet.cible !== 'toutes-creatures' || signe(e) > 0)
        .reduce((s, e) => s + signe(e) * (impact(e, amount) + (effet.gel ? 1.5 : 0)), 0);
      break;
    }
    case 'poison': score = creatures.filter(e => signe(e) > 0 && !(e.poison?.toursRestants > 0)).reduce((s, e) => s + Math.min(e.pv, effet.degats * effet.tours), 0); break;
    case 'destruction-totale': score = creatures.reduce((s,e) => s + signe(e) * valeur(e), 0); break;
    case 'destruction-coutmax': score = creatures.reduce((s,e) => s + signe(e) * (cardById(e.carteId).cost <= effet.coutMax ? valeur(e) : effet.gel ? 1.5 : 0), 0); break;
    case 'destruction-cible': case 'debuff':
      score = cible ? signe(cible) * (effet.type === 'destruction-cible' ? valeur(cible) : impact(cible, Math.max(0, -effet.def)) + Math.max(0, -effet.atk)) : 0; break;
    case 'retour-main': score = cible ? signe(cible) * valeur(cible) * .7 : creatures.reduce((s,e) => s + signe(e) * valeur(e) * .7, 0); break;
    case 'buff': {
      const cibles = cible ? [cible] : creatures.filter(e => effet.cible === 'creatures-adverses' ? signe(e) > 0 : signe(e) < 0);
      score = cibles.filter(e => !effet.caleOccupeeSeulement || e.enCale).reduce((s,e) => {
        const bonus = (effet.atk || 0) * (e.ready && e.id !== source.id ? 1.2 : .3) + (effet.def || 0) * .6
          + (effet.envol && !e.envol ? 1 : 0) + (effet.volDeVie && !e.volDeVie ? 1 : 0);
        return s - signe(e) * bonus;
      }, 0); break;
    }
    case 'soin': case 'soin-creatures': {
      const voie = choix.voieSoin ?? source.mobaLane, hp = mobaVoie(duel.moba, voie)?.hp[side] ?? 0;
      if (effet.type === 'soin-creatures') score = duel[side].creatures.filter(e => !e.brulure).reduce((s,e) => s + Math.max(0, Math.min(amount, (e.pvMax ?? e.def) - e.pv)), 0);
      score += Math.max(0, Math.min(effet.type === 'soin' ? amount : effet.etJoueur ?? 0, mobaVieMaxPourCamp(duel.moba, side, voie) - hp)); break;
    }
    case 'transfert': {
      const voie = mobaVoie(duel.moba, choix.voieSoin ?? source.mobaLane);
      score = Math.min(amount, voie?.hp[adv] ?? 0) + (effet.pioche ?? 0) * 1.5; break;
    }
    case 'pioche': case 'pioche-defausse': score = duel[side].deck.length && duel[side].main.length <= 5 ? 3 : 0; break;
    case 'defausse-adverse': score = duel[adv].main.length ? 2 : 0; break;
    case 'defaussePaquet': score = duel[adv].deck.length ? 1.5 : 0; break;
    case 'renfort-ascension': score = planRenfortAscension(duel[side], effet).length * 4; break;
    case 'renfort-choisi': score = candidatsRenfortChoisi(duel[side], effet).length ? 4 : 0; break;
    case 'reanimation': score = candidatsRenfortChoisi(duel[side], { ...effet, type: 'renfort-choisi', zone: 'cimetiere', ascensionAutorisee: !effet.sansAscension }).length ? 4 : 0; break;
    case 'prochaine-arrivee-abordage': score = !duel[side].prochaineArriveeAbordage && duel[side].main.some(id => cardById(id)?.kind === 'creature') ? 3 : 0; break;
    // Combat et équipement conservent leurs estimateurs spécialisés existants.
    default: return null;
  }
  return score - (activation.prixPv ?? 0) * .75;
}
