import { combinaisonsAscension } from './rpgAscension.js';
import { cardById } from './rpgCards.js';
import { RPG_MODE_MANA_ESSAI } from './rpgManaEssai.js';
import { casesLibresPour, champMax, ligneDePose, lignesActives, RPG_LIGNE_FOND } from './rpgLignes.js';

/** Les invocations normales ne demandent plus de retour de cartes au deck. */
export function retoursAuDeckInvocation() { return 0; }

/** Numéro commun : il augmente à chaque changement de joueur. */
export function rpgNumeroTour(duel) {
  if (Number.isInteger(duel?.numeroTour) && duel.numeroTour >= 1) return duel.numeroTour;
  // Les sauvegardes antérieures ne portaient pas de compteur, mais le journal
  // garde une entrée à chaque changement de camp.
  return 1 + (duel?.log ?? []).filter((ligne) => typeof ligne === 'string' && /^— Au tour du (joueur|sorcier)\./u.test(ligne)).length;
}

/** Le coût imprimé se paie en or, sans seuil de tour pour les armes. */
export function limiteTourArme(duel, carte) {
  if (!duel || carte?.kind !== 'arme') return null;
  return null;
}
/** Un site respecte son seuil de tour et chaque famille ne se pose qu'une fois par tour. */
export function limiteTourSite(duel, carte, cote) {
  if (carte?.kind == null && carte?.id) carte = cardById(carte.id) ?? carte;
  if (!duel || carte?.kind !== 'site') return null;
  const tour = rpgNumeroTour(duel);
  if (tour < Math.max(0, Number(carte.cost) || 0)) return 'tour-insuffisant';
  if (duel.moba || !cote || !duel[cote]) return null;
  const marqueur = carte.structure ? 'structureJoueeTour' : 'siteJoueTour';
  return duel[cote][marqueur] === tour ? 'tour-insuffisant' : null;
}

/** Enregistre la famille posée pour le tour courant, sans bloquer l'autre slot. */
export function marquerTourSite(duel, cote, carte) {
  if (!duel || duel.moba || !duel[cote] || carte?.kind !== 'site') return;
  duel[cote][carte.structure ? 'structureJoueeTour' : 'siteJoueTour'] = rpgNumeroTour(duel);
}
/** Ce que l'Ascension exige encore du plateau : ses matériaux sont des corps. */
export function sacrificesInvocation(carte, duel = null, cote = null, specialeMoba = false, specialeForcee = undefined) {
  return carte?.ascension ? carte.ascension.nombre : 0;
}
/** Classement des petites créatures selon leur coût imprimé. */
export function petiteCreatureMoba(carte) {
  const kind = carte?.kind ?? cardById(carte?.id)?.kind;
  const cout = Number(carte?.cost);
  return ['creature', 'hero'].includes(kind) && cout >= 1 && cout <= 4;
}
/** La capacité d'invocation conditionnelle a été retirée du jeu. */
export function rpgInvocationSpecialeSurSonTour() { return false; }
/** Ligne de pose enregistrée à titre informatif pour les parties sauvegardées. */
export function ligneQuotaInvocation(carte) {
  return ligneDePose(carte) === RPG_LIGNE_FOND ? 'distance' : 'melee';
}
/** Aucun quota de créatures : l'or, les places et les autres règles restent dus. */
export function limiteInvocationMoba() { return null; }
export function marquerInvocationMoba(duel, cote, carte) {
  if (carte?.ascension) return;
  if (!duel || !['creature', 'hero'].includes(carte?.kind ?? cardById(carte?.id)?.kind)) return;
  const ligne = ligneQuotaInvocation(carte);
  if (duel.moba) {
    (duel.moba.creaturesJouees ??= {})[cote] = true;
    duel.moba.creaturesJoueesLignes ??= {};
    duel.moba.creaturesJoueesLignes[cote] = [...new Set([...(duel.moba.creaturesJoueesLignes[cote] ?? []), ligne])];
  } else {
    duel[cote].invocationNormaleJouee = true;
    duel[cote].invocationsNormalesLignes = [...new Set([...(duel[cote].invocationsNormalesLignes ?? []), ligne])];
  }
}
export function victimesInvocation(camp) {
  return (camp?.creatures ?? []).filter(e => !e.attaquee && cardById(e.carteId)?.kind !== 'site');
}
/** Ce que la main peut remettre dans le deck : la fiche le dit cas par cas
 *  (`retourDeck.types`), sinon toute créature en main. */
export function typesRetourDeck(carte) {
  return carte?.retourDeck?.types ?? carte?.defausseSacrifice?.types ?? ['creature'];
}
export function retourDeckAdmissible(idMain, cartePosee) {
  const kind = cardById(idMain)?.kind;
  return kind != null && typesRetourDeck(cartePosee).includes(kind);
}
/** La main du camp porte-t-elle de quoi payer le retour au deck (hors la carte jouée) ? */
export function retourDeckPossible(duel, cote, carte, nombre) {
  if (!nombre || !duel?.[cote]?.main) return false;
  const reste = [...duel[cote].main];
  const idxPose = reste.indexOf(carte.id ?? carte);
  if (idxPose >= 0) reste.splice(idxPose, 1);
  return reste.filter((id) => retourDeckAdmissible(id, carte)).length >= nombre;
}
export function invocationPossible(duel, cote, carte, specialeMoba = false, specialeForcee = undefined) {
  if ((carte?.kind ?? cardById(carte?.id)?.kind) === 'arme') return !limiteTourArme(duel, carte);
  if (limiteTourSite(duel, carte)) return false;
  if (!['creature', 'hero', 'site'].includes(carte?.kind ?? cardById(carte?.id)?.kind)) return true;
  const camp = duel[cote];
  if (carte?.ascension) {
    const corps = sacrificesInvocation(carte);
    return camp?.reserveAscension?.includes(carte.id)
      && combinaisonsAscension(camp, carte).length > 0
      && victimesInvocation(camp).length >= corps
      && (duel.modeMana !== RPG_MODE_MANA_ESSAI || camp.creatures.length - corps < champMax(duel));
  }
  if (limiteInvocationMoba(duel, cote, carte, specialeMoba, specialeForcee)) return false;
  const nombre = retoursAuDeckInvocation(carte, duel, cote, specialeMoba, specialeForcee);
  if (!nombre) {
    // Pas de coût de retour : la créature n'est jouable que s'il reste une
    // case libre sur sa ligne (sinon l'IA annonce en boucle une carte qui
    // échoue à la pose).
    if (duel.modeMana !== RPG_MODE_MANA_ESSAI) return true;
    if (lignesActives(duel)) return casesLibresPour(camp, carte, champMax(duel), []).length > 0;
    return camp.creatures.length < champMax(duel);
  }
  // Le prix se paie **depuis la main** : le plateau ne se vide plus, il faut
  // donc une case libre devant soi.
  if (!retourDeckPossible(duel, cote, carte, nombre)) return false;
  if (duel.modeMana !== RPG_MODE_MANA_ESSAI) return true;
  if (lignesActives(duel)) return casesLibresPour(camp, carte, champMax(duel), []).length > 0;
  return camp.creatures.length < champMax(duel);
}
/** Vérifie la disponibilité d'une invocation normale. */
export function rpgInvocationNormalePossible(duel, cote, carte) {
  if (!duel?.[cote] || !carte?.id) return false;
  return invocationPossible(duel, cote, carte, false, false);
}
