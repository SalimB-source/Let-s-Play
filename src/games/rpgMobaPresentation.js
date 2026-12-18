import { estDefenseur } from './rpgDefenseur.js';
import { rpgActivationCibleUnique } from './rpgDuel.js';

/** Adaptations de présentation des effets aux voies de Conquête. */
export function rpgMobaCartePourApercu(carte) {
  if (!carte) return carte;
  // Les fiches doivent conserver le timing propre au MOBA pour les renvois.
  carte = { ...carte, presentationCombatMoba: true };
  if (carte.id === 'harponneur-des-digues') return { ...carte,
    text: carte.text.replace('vous récupérez 2 PV', 'votre voie récupère 2 PV') };
  if (carte.id === 'embuscade') return { ...carte, text: 'Sorcellerie — Dans la voie choisie, les créatures adverses gagnent -2/-2 jusqu’à la fin du tour, sans descendre sous 1/1. Les voies partagées du centre conquis comptent aussi.' };
  if (carte.id === 'serment-de-la-forge') return { ...carte, text: carte.text.replace('Vos créatures gagnent', 'Vos créatures dans la voie choisie gagnent') };
  if (carte.id === 'sandales-de-tislit') return { ...carte,
    bonus: { ...carte.bonus, atk: 1, def: 1 },
    text: 'Arme — Le porteur gagne +1/+1 et Envol en MOBA. Se joue uniquement pendant votre tour.' };
  if (['chien-de-sable', 'guepard'].includes(carte.id)) return { ...carte,
    text: `${carte.name} est créé par son invocateur avec Rapidité.` };
  if (carte.id === 'porte-etendard-de-leclipse') return { ...carte,
    text: carte.text.replace('jusqu’à la fin du tour', 'jusqu’à la fin du prochain tour adverse') };
  return carte;
}

export function rpgMobaNotesCarte(carte) {
  if (!carte) return [];
  const notes = [];
  if (carte.kind === 'magie' && !carte.instant) notes.push('Sorcellerie : se joue uniquement pendant votre tour.');
  if (carte.activation?.effet?.type === 'destruction-site-legendaire') notes.push('Effet activé : détruit un Site légendaire adverse dans une voie partagée avec sa source, même avant son éveil.');
  if (carte.kind === 'arme' && Number.isInteger(carte.cost)) notes.push(`Coûte ${carte.cost} pièces d’or.`);
  if (carte.kind === 'arme' && carte.activation?.cible && carte.activation?.effet?.type === 'degats') notes.push('Effet activé : cible une créature dans la même voie que le porteur.');
  else if (carte.activation?.effet?.type === 'degats' && carte.activation.cible !== 'aucune') {
    const activation = carte.activation;
    const effet = activation.effet;
    if (effet.choixDegats) {
      notes.push('Effet activé : une cible reste limitée à sa colonne physique ; le choix de deux cibles reste limité aux voies partagées avec la source.');
    } else if (rpgActivationCibleUnique(activation)) {
      notes.push('Effet activé : la position de la créature adverse ne limite pas le choix.');
    }
  }
  if (['dune-marchante', 'braisier-du-souk'].includes(carte.id)) notes.push('Effet activé : en Conquête, il agit dans la voie de sa source ; le centre conquis partage les deux voies latérales.');
  if (carte.id === 'scalde-des-runes') notes.push('Effet activé : soigne toutes les créatures alliées et une voie alliée active au choix.');
  const effetFront = carte.activation?.effet;
  if (effetFront?.frontSeulement && effetFront?.toutesVoies && effetFront.type === 'soin-creatures')
    notes.push('Effet activé : soigne les créatures alliées de toutes les voies actives. En Conquête, les voies n’ont pas de ligne arrière.');
  if (effetFront?.frontSeulement && effetFront?.toutesVoies && effetFront.type === 'degats' && effetFront.cible === 'toutes-creatures')
    notes.push(`Effet activé : inflige ${effetFront.amount ?? 0} dégât${Number(effetFront.amount) === 1 ? '' : 's'} à chaque créature adverse dans toutes les voies actives. En Conquête, les voies n’ont pas de ligne arrière.`);
  if (carte.id === 'sahir-des-braises') notes.push('Effet activé : choisissez un Djinn de coût 4 ou moins dans votre deck ; il entre dans une case libre d’une voie active.');
  if (carte.id === 'veilleuse-des-citernes') notes.push('Effet activé : choisissez une créature Eau admissible parmi les trois cartes du dessus ; elle entre dans une case libre d’une voie active.');
  if (carte.id === 'djinn-des-cendres-vengeresses') notes.push('Effet activé : choisissez un Djinn admissible du cimetière ; il entre dans une case libre d’une voie active.');
  if (carte.rapidite) notes.push('Rapidité : cette créature peut attaquer dès son arrivée, sauf pendant le premier tour de la partie.');
  if (carte.id === 'sandales-de-tislit') notes.push('Les Sandales donnent Envol au porteur. En MOBA, elles donnent aussi +1/+1 et ne se jouent que pendant votre tour ; en duel classique, elles donnent +0/+1.');
  if (Number(carte.reductionDegatsDistance) > 0) notes.push(`Protection contre les tirs : chaque coup d’une créature À distance lui inflige ${carte.reductionDegatsDistance} dégât${Number(carte.reductionDegatsDistance) === 1 ? '' : 's'} de moins.`);
  if (['chien-de-sable', 'guepard'].includes(carte.id)) notes.push('Jeton : ne se joue pas depuis la main ; il est créé par son invocateur.');

  if (estDefenseur(carte)) notes.push('Défenseur : ne peut pas attaquer. Peut bloquer et riposter. Les attaques sans Infiltration venant de sa voie doivent la viser en priorité si elle est accessible. À distance, elle n’impose pas cette priorité tant qu’une mêlée alliée tient sa voie.');
  if (carte.envol || carte.donne?.envol || carte.furieGains?.envol) notes.push('Envol : peut viser les créatures accessibles au sol ou en vol. Clairvoyance adverse empêche les attaques directes volantes dans sa voie.');
  if (carte.infiltration || carte.donne?.infiltration) notes.push('Infiltration : seules Infiltration et Clairvoyance peuvent viser cette créature en combat. Elle ignore la priorité Défenseur et frappe sans riposte, sauf contre Clairvoyance. Elle perd Infiltration dès la déclaration de sa première attaque, qui conserve ces avantages. Utiliser un effet activé ou de réponse lui fait aussi perdre Infiltration. Les sorts ne peuvent pas la cibler tant qu’elle est infiltrée ; les effets activés ne peuvent pas non plus la cibler. Les zones, arrivées et morts restent possibles.');
  if (carte.clairvoyance || carte.donne?.clairvoyance) notes.push('Clairvoyance : voit les créatures avec Infiltration, peut leur riposter et interdit les attaques directes des créatures avec Envol dans sa voie.');
  if (carte.butin) notes.push('Butin : quand cette créature touche directement une voie adverse, son contrôleur gagne 1 or.');
  if (carte.coupRapide || carte.donne?.coupRapide || carte.effet?.coupRapide) notes.push('Attaque ciblée : peut viser une créature sur tout le plateau ou attaquer directement selon les règles de la voie ; risque d’échec contre une créature.');
  if (carte.honneur) notes.push('Harakiri : à sa mort, frappe une créature adverse au hasard dans sa voie ; à défaut, frappe la voie adverse. Le centre conquis partage les deux flancs actifs.');
  if (carte.overkill || carte.furieGains?.overkill || carte.donne?.overkill || carte.effet?.overkill) notes.push('Overkill : les dégâts qui dépassent la défense de la créature touchée atteignent la voie adverse.');
  if (carte.fauchage || carte.donne?.fauchage) notes.push('Fauchage : cet effet ne s’applique pas en Conquête.');
  if (carte.combat?.type === 'degats-creature-combattue') notes.push('En MOBA, lors d’un duel normal entre créatures, ses dégâts « à l’attaque » ou « au blocage » sont infligés juste avant les blessures ordinaires. La frappe directe et l’Attaque ciblée ne déclenchent pas cet effet.');
  if (carte.combat?.quand === 'blocage' && carte.combat?.type === 'retour-main') notes.push('En MOBA, la créature attaquée déclenche cet effet lors d’un duel normal ; le renvoi indiqué après les blessures garde ce timing.');
  return notes;
}
