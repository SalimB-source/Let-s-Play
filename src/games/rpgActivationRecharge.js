/** Recharge commune des effets activés et des effets-réponse de créature. */
export const RPG_ACTIVATION_RECHARGE_TOURS = 2;

function rechargeRestante(entite, champRecharge, marqueurHistorique) {
  const valeur = entite?.[champRecharge];
  if (Number.isFinite(valeur)) {
    return Math.max(0, Math.min(RPG_ACTIVATION_RECHARGE_TOURS, Math.trunc(valeur)));
  }
  return entite?.[marqueurHistorique] ? RPG_ACTIVATION_RECHARGE_TOURS : 0;
}

/** Nombre de prochains tours du contrôleur avant que l'effet soit à nouveau prêt.
 * Les marqueurs historiques restent acceptés pour les sauvegardes antérieures. */
export function rpgActivationRechargeRestante(entite) {
  if (Number.isFinite(entite?.activationRechargeToursRestants)) {
    return rechargeRestante(entite, 'activationRechargeToursRestants', 'activationUtiliseeMatch');
  }
  return entite && (entite.activationUtiliseeMatch || entite.activationUtiliseeCeTour || entite.activationUtilisee)
    ? RPG_ACTIVATION_RECHARGE_TOURS
    : 0;
}

/** Recharge attachée à l'arme courante, distincte de la capacité du porteur.
 * Les champs historiques sur l'entité restent lus pour migrer les sauvegardes. */
export function rpgActivationArmeRechargeRestante(entite) {
  if (Number.isFinite(entite?.arme?.activationRechargeToursRestants)) {
    return rechargeRestante(entite.arme, 'activationRechargeToursRestants', 'activationUtilisee');
  }
  return rechargeRestante(entite, 'activationArmeRechargeToursRestants', 'activationArmeUtilisee');
}

/** Fraction de l'icône déjà recolorée : 0 à l'utilisation, 1 à la recharge finie. */
export function rpgProgressionRechargeActivation(entite) {
  const restants = rpgActivationRechargeRestante(entite);
  return restants > 0 ? (RPG_ACTIVATION_RECHARGE_TOURS - restants) / RPG_ACTIVATION_RECHARGE_TOURS : 1;
}

/** Débute un délai au moment où une activation ou une réponse est consommée. */
export function rpgMarquerActivationUtilisee(entite) {
  if (!entite) return;
  entite.activationRechargeToursRestants = RPG_ACTIVATION_RECHARGE_TOURS;
  // Compatibilité avec les sauvegardes et lecteurs historiques du moteur.
  entite.activationUtiliseeMatch = true;
  entite.activationUtiliseeCeTour = true;
}

/** Avance d'un tour du propriétaire. Renvoie true si l'effet redevient prêt. */
export function rpgAvancerRechargeActivation(entite) {
  const restants = rpgActivationRechargeRestante(entite);
  if (restants <= 0) return false;
  const suivants = restants - 1;
  if (suivants > 0) {
    entite.activationRechargeToursRestants = suivants;
    return false;
  }
  delete entite.activationRechargeToursRestants;
  entite.activationUtiliseeMatch = false;
  entite.activationUtiliseeCeTour = false;
  entite.activationUtilisee = false;
  return true;
}

/** Démarre la recharge sur l'arme courante, sans débiter la capacité du porteur. */
export function rpgMarquerActivationArmeUtilisee(entite) {
  if (!entite) return;
  if (entite.arme) entite.arme.activationRechargeToursRestants = RPG_ACTIVATION_RECHARGE_TOURS;
  // Miroir historique pour les sauvegardes ou lecteurs plus anciens.
  entite.activationArmeRechargeToursRestants = RPG_ACTIVATION_RECHARGE_TOURS;
  entite.activationArmeUtilisee = true;
}

/** Avance la recharge de l'arme courante au début d'un tour du contrôleur. */
export function rpgAvancerRechargeArme(entite) {
  if (!entite) return false;
  const restants = rpgActivationArmeRechargeRestante(entite);
  if (restants <= 0) return false;
  const suivants = restants - 1;
  if (suivants > 0) {
    if (entite.arme) entite.arme.activationRechargeToursRestants = suivants;
    entite.activationArmeRechargeToursRestants = suivants;
    return false;
  }
  if (entite.arme) delete entite.arme.activationRechargeToursRestants;
  delete entite.activationArmeRechargeToursRestants;
  entite.activationArmeUtilisee = false;
  return true;
}

/** Formulation partagée par les aperçus et les libellés accessibles. */
export function rpgTexteRechargeActivation(toursRestants) {
  const restants = Math.max(0, Math.min(RPG_ACTIVATION_RECHARGE_TOURS, Math.trunc(Number(toursRestants) || 0)));
  if (!restants) return null;
  return restants === 1
    ? 'Disponible au prochain tour de son camp.'
    : `Disponible dans ${restants} tours de son camp.`;
}
