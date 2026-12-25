import { cibleAttaquePermiseDefenseur } from './rpgDefenseur.js';
import { cardById } from './rpgCards.js';
import { estEtourdie } from './rpgEtourdissement.js';
import { rpgSouffreMalInvocation } from './rpgStatutsCreature.js';

/** Présentation uniquement. La disponibilité réelle est fournie par le plateau. */
export function etatActionCreature(entite, { peutAttaquer = false, actionLegale = false, monTour = false } = {}) {
  if (!entite || entite.site || entite.kind === 'site' || entite.structure || cardById(entite.carteId)?.kind === 'site' || entite.pv <= 0) return null;
  const etat = (id, label, description) => ({ id, label, description });
  if (estEtourdie(entite)) return etat('etourdie', 'Étourdie', 'Étourdie : aucune action possible tant que l’étourdissement est actif.');
  if (entite.gelToursRestants > 0) return etat('gelee', 'Gelée', 'Gelée : ne peut ni attaquer ni bloquer tant que le gel est actif.');
  if (entite.attaquee) return etat('engagee', 'Engagée', 'Cette créature est engagée : elle ne peut plus attaquer avant son dégagement.');
  if (entite.defensePreparee) return etat('defense', 'Défense', 'Défense préparée : cette créature ne peut pas attaquer.');
  if (!cibleAttaquePermiseDefenseur(entite)) return etat('defenseur', 'Défenseur', 'Défenseur : ne peut pas attaquer.');
  if (entite.mur || entite.nePeutPasAttaquer) return etat('sans-attaque', 'Sans ATQ', 'Cette créature ne peut pas attaquer.');
  if (entite.interditePremierTour) return etat('premier-tour', '1er tour', 'Attaque indisponible au premier tour de la partie.');
  if (rpgSouffreMalInvocation(entite)) return etat('invocation', 'Arrivée', 'Mal d’invocation : ne peut pas encore attaquer. Rapidité permet d’ignorer ce mal.');
  if (entite.empecheAttaqueToursRestants > 0) return etat('attaque-bloquee', 'Bloquée', 'Un effet empêche cette créature d’attaquer pour le moment.');
  if (peutAttaquer && actionLegale && monTour) return etat('prete', 'Prête', 'Prête au combat : une cible légale est disponible.');
  return null;
}
