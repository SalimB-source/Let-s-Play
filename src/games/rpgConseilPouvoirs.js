/**
 * Quand utiliser un pouvoir ⚡, sur qui, et pourquoi — src/games/rpgConseilPouvoirs.js
 *
 * L'entraîneur du premier duel fait pratiquer les effets activés. Le pouvoir
 * remplace l'attaque de la créature : on le joue donc à blanc avec le vrai
 * moteur, puis on le compare à la meilleure attaque de cette même créature.
 */
import { cardById } from './rpgCards.js';
import { nomCourt, optionsAttaque } from './rpgConseilCreatures.js';
import { rpgActivationRechargeRestante } from './rpgActivationRecharge.js';
import { estDefenseur } from './rpgDefenseur.js';
import { rpgActiverCapacite, rpgAvecCompteurEntitesIsole, rpgCiblesActivationLegales, rpgPeutActiverCapacite, rpgPeutAttaquer, rpgReglerHasard, rpgVainqueur } from './rpgDuel.js';
import { rpgCarteEvolution } from './rpgEvolution.js';
import { texteSurCarte } from './rpgTexteCarte.js';
import { campDeZoneImpose, zoneFormeCarte } from './rpgZoneCartes.js';
import { zonesPossibles } from './rpgZones.js';

/** Ces effets demandent d'autres choix à l'écran : l'entraîneur les laisse au joueur. */
const TROP_COMPLEXES = ['combat', 'equiper-cimetiere', 'teleportation-frappe'];
const LECON = 0.15;
const estCreature = (e) => ['creature', 'hero'].includes(cardById(e.carteId)?.kind);
const neutralisee = (e) => (e.etourdissementToursRestants ?? 0) > 0 || (e.gelToursRestants ?? 0) > 0;
const somme = (liste, f) => liste.reduce((n, x) => n + f(x), 0);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const activationDe = (e) => rpgCarteEvolution(cardById(e.carteId), e)?.activation;

/** Les façons de lancer ce pouvoir : cible, deux cibles, rangée, ou rien à choisir. */
function choixPossibles(duel, cote, entite, activation) {
  const forme = zoneFormeCarte(activation.zoneCarteId ?? activation.sortAssocie);
  if (forme) return zonesPossibles(forme, cote, campDeZoneImpose(activation.effet, cote)).map((zone) => ({ zone }));
  if (activation.cible === 'aucune') return [{}];
  const ids = rpgCiblesActivationLegales(duel, cote, entite.id) ?? [];
  const choix = ids.map((cibleId) => ({ cibleId }));
  if (activation.effet.choixDegats) {
    ids.forEach((cibleId, i) => ids.slice(i + 1).forEach((cibleSecondaireId) => choix.push({ cibleId, cibleSecondaireId })));
  }
  return choix;
}

/** Ce que le pouvoir change sur la table, sans coup de chance. `null` s'il est refusé. */
export function issuePouvoir(duel, cote, entiteId, { cibleId = null, cibleSecondaireId = null, zone = null } = {}) {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  try {
    return rpgAvecCompteurEntitesIsole(() => {
      const essai = structuredClone(duel);
      rpgReglerHasard(essai, () => 0.5);
      if (!rpgActiverCapacite(essai, cote, entiteId, cibleId, { zone, cibleSecondaireId }).ok) return null;
      const comparer = (camp) => duel[camp].creatures.filter(estCreature).map((avant) => {
        const apres = essai[camp].creatures.find((e) => e.id === avant.id);
        return { avant, apres, perte: apres ? avant.pv - apres.pv : avant.pv };
      });
      const adverses = comparer(adv); const alliees = comparer(cote);
      return {
        essai, victoire: rpgVainqueur(essai) === cote, defaite: rpgVainqueur(essai) === adv,
        retirees: adverses.filter((c) => !c.apres).map((c) => c.avant),
        blessees: adverses.filter((c) => c.apres && c.perte > 0),
        neutralisees: adverses.filter((c) => c.apres && neutralisee(c.apres) && !neutralisee(c.avant)).map((c) => c.avant),
        empoisonnees: adverses.filter((c) => c.apres && JSON.stringify(c.apres.poison ?? null) !== JSON.stringify(c.avant.poison ?? null)).map((c) => c.avant),
        perdues: alliees.filter((c) => !c.apres).map((c) => c.avant),
        soignees: alliees.filter((c) => c.apres && c.perte < 0 && c.avant.pv < (c.avant.pvMax ?? c.avant.def)),
        blesseesAlliees: alliees.filter((c) => c.apres && c.perte > 0),
        degatsGardien: Math.max(0, duel[adv].pv - essai[adv].pv),
        pvSorcier: essai[cote].pv - duel[cote].pv,
        or: (essai[cote].or ?? 0) - (duel[cote].or ?? 0),
        cartes: essai[cote].main.length - duel[cote].main.length,
        arrivees: essai[cote].creatures.filter((e) => estCreature(e) && !duel[cote].creatures.some((a) => a.id === e.id)),
        renfort: Boolean(essai.renfortChoixEnAttente),
        defausse: Math.max(0, duel[adv].main.length - essai[adv].main.length),
      };
    });
  } catch {
    return null;
  }
}

const poids = (e) => 4 + (e.atk ?? 0) * 2 + (e.pv ?? 0);
/** La somme des meilleures attaques du camp, sauf celle de la créature qui agit. */
const forceAttaque = (duel, cote, saufId) => somme(duel[cote].creatures.filter((e) => e.id !== saufId && rpgPeutAttaquer(e)),
  (e) => Math.max(0, ...optionsAttaque(duel, cote, e.id).map((o) => o.valeur)));

function valeurPouvoir(duel, cote, entite, effet, r) {
  if (r.victoire) return 1000;
  if (r.defaite || r.perdues.some((e) => e.id === entite.id)) return -1000;
  const adverses = duel[cote === 'joueur' ? 'sorcier' : 'joueur'].creatures.filter(estCreature);
  let v = somme(r.retirees, poids) * (effet.type === 'retour-main' ? 0.7 : 1.5)
    + somme(r.blessees, (c) => c.perte) * 1.6
    + somme(r.neutralisees, (e) => 1 + (estDefenseur(e) ? 0 : e.atk * 1.5))
    + r.empoisonnees.length * 2
    - somme(r.perdues, poids) * 1.5 - somme(r.blesseesAlliees, (c) => c.perte)
    + somme(r.soignees, (c) => -c.perte) * 1.2
    + r.degatsGardien * 3 + r.pvSorcier * (duel[cote].pv <= 12 || r.pvSorcier < 0 ? 1 : 0.5)
    + r.or * 2.5 + Math.max(0, r.cartes) * 2 + somme(r.arrivees, poids) + (r.renfort ? 8 : 0) + r.defausse * 2;
  // Un renfort du camp ne vaut que par les attaques qu'il améliore tout de suite.
  if (['buff', 'buff-allies-tour'].includes(effet.type)) v += forceAttaque(r.essai, cote, entite.id) - forceAttaque(duel, cote, entite.id);
  // Perdre un Défenseur n'est bon que si personne ne menace.
  if (effet.perdDefenseurProchainTour) v += adverses.some((e) => e.atk > 0) ? -3 : 3;
  return v;
}

function raisonPouvoir(entite, cible, effet, r) {
  const a = nomCourt(entite.name); const phrases = [];
  // Le même nom dans les deux camps : dire lequel est visé.
  const b = (e) => (nomCourt(e.name) === a ? `${a} adverse` : nomCourt(e.name));
  const arretee = r.neutralisees.find((e) => !estDefenseur(e) && e.atk > 0);
  const blessees = r.blessees;
  if (r.victoire) return `Ce pouvoir inflige ${pluriel(r.degatsGardien, 'dégât')} au gardien : c’est assez pour gagner !`;
  if (effet.type === 'retour-main' && r.retirees.length) phrases.push(`${b(r.retirees[0])} quitte la table : le gardien devra la racheter.`);
  else if (r.retirees.length === 1 && !blessees.length) phrases.push(`Ce pouvoir détruit ${b(r.retirees[0])}${r.blesseesAlliees.length ? '' : ' sans riposte'}.`);
  else if (r.retirees.length && !blessees.length) phrases.push(`Ce pouvoir détruit ${r.retirees.length} créatures d’un coup.`);
  else if (r.retirees.length) phrases.push(`${pluriel(r.retirees.length + blessees.length, 'créature')} touchées, dont ${r.retirees.length} détruite${r.retirees.length > 1 ? 's' : ''}.`);
  else if (blessees.length === 1) phrases.push(`${b(blessees[0].avant)} perd ${blessees[0].perte} PV${arretee ? ' et ne pourra pas attaquer à son prochain tour' : ', sans riposte'}.`);
  else if (blessees.length) phrases.push(`${pluriel(blessees.length, 'créature')} adverses blessées d’un coup.`);
  else if (arretee) phrases.push(`${b(arretee)} ne pourra pas attaquer à son prochain tour.`);
  if (!phrases.length && r.empoisonnees.length) phrases.push('Les créatures empoisonnées perdent des PV à chaque tour.');
  if (r.degatsGardien) phrases.push(`Le gardien perd ${r.degatsGardien} PV.`);
  if (r.or > 0) phrases.push(`Vous gagnez ${r.or} or tout de suite.`);
  if (r.cartes > 0) phrases.push(`${r.cartes > 1 ? `${r.cartes} cartes arrivent` : 'Une carte de plus arrive'} dans votre étal.`);
  if (r.arrivees.length) phrases.push('Une créature de plus rejoint votre camp, sans la payer.');
  if (r.renfort) phrases.push('Si une créature convient, elle rejoint votre camp gratuitement.');
  if (['buff', 'buff-allies-tour'].includes(effet.type)) phrases.push(cible ? `${nomCourt(cible.name)} frappera plus fort ce tour-ci.` : 'Vos créatures frapperont plus fort ce tour-ci.');
  if (r.pvSorcier > 0) phrases.push(`Vous gagnez ${r.pvSorcier} PV.`);
  if (r.soignees.length) phrases.push(r.soignees.length > 1 ? 'Vos créatures blessées reprennent des PV.' : `${nomCourt(r.soignees[0].avant.name)} reprend ${-r.soignees[0].perte} PV.`);
  if (r.defausse) phrases.push('Le gardien perd une carte de son étal.');
  if (effet.perdDefenseurProchainTour) phrases.push('Au prochain tour, cette créature pourra attaquer.');
  return phrases.slice(0, 2).join(' ');
}

function calculerPouvoir(duel, cote, impose, exclus) {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const pretes = duel[cote].creatures.filter((e) => estCreature(e) && (impose ? e.id === impose : !exclus.includes(e.id))
    && rpgPeutActiverCapacite(duel, cote, e.id) && !TROP_COMPLEXES.includes(activationDe(e)?.effet?.type));
  if (!pretes.length) return null;
  const attaques = optionsAttaque(duel, cote);
  const direct = (id) => Math.max(0, ...attaques.filter((o) => o.attaquant.id === id && !o.cible).map((o) => o.issue.degatsGardien));
  // Les attaques suffisent à gagner ce tour-ci : rien d'autre ne presse.
  const gagne = somme(duel[cote].creatures, (e) => direct(e.id)) >= duel[adv].pv;
  const options = pretes.flatMap((entite) => {
    const activation = activationDe(entite);
    return choixPossibles(duel, cote, entite, activation).flatMap((choix) => {
      const issue = issuePouvoir(duel, cote, entite.id, choix);
      return issue ? [{ entite, activation, choix, issue, valeur: valeurPouvoir(duel, cote, entite, activation.effet, issue) }] : [];
    });
  });
  if (!options.length) return null;
  // Le premier pouvoir est une leçon : il passe devant une attaque, même meilleure.
  const premier = !duel[cote].creatures.some((e) => rpgActivationRechargeRestante(e) > 0);
  const attaqueDe = (e) => Math.max(0, ...attaques.filter((o) => o.attaquant.id === e.id).map((o) => o.valeur));
  const gain = (o) => o.valeur - attaqueDe(o.entite) * (premier ? LECON : 1);
  const { entite, activation, choix, issue, valeur } = options.reduce((a, b) => (gain(b) > gain(a) || (gain(b) === gain(a) && b.valeur > a.valeur) ? b : a));
  const trouver = (id) => (id ? [...duel.joueur.creatures, ...duel.sorcier.creatures].find((e) => e.id === id) : null);
  const cible = trouver(choix.cibleId); const seconde = trouver(choix.cibleSecondaireId);
  const texte = texteSurCarte(cardById(entite.carteId)).activation;
  return {
    entiteId: entite.id, nom: nomCourt(entite.name), defenseur: estDefenseur(entite),
    cibleId: cible?.id ?? null, cibleNom: cible ? nomCourt(cible.name) : null,
    secondeId: seconde?.id ?? null, secondeNom: seconde ? nomCourt(seconde.name) : null, deuxChoix: Boolean(activation.effet.choixDegats),
    zone: choix.zone ?? null,
    conseillee: issue.victoire || (!gagne && valeur > 0 && valeur > attaqueDe(entite) * (premier ? LECON : 1)),
    raison: raisonPouvoir(entite, cible, activation.effet, issue),
    traits: [
      { nom: `Pouvoir ⚡ ${texte?.titre ?? activation.nom}`, texte: texte?.texte ?? '' },
      { nom: 'À savoir', texte: estDefenseur(entite)
        ? 'un Défenseur n’attaque pas, mais son pouvoir fonctionne. Il se recharge ensuite pendant 3 tours.'
        : 'le pouvoir remplace l’attaque de cette créature, puis se recharge pendant 3 tours.' },
    ].filter((t) => t.texte),
  };
}

let memoire = { cle: null, resultat: null };
/** Le meilleur pouvoir du moment. `impose` : la créature que le joueur a déjà
 * choisie ; `exclus` : celles dont le menu ne s'ouvrira plus ce tour-ci. */
export function conseilPouvoir(duel, cote = 'joueur', impose = null, exclus = []) {
  const camp = duel[cote];
  const cle = JSON.stringify([cote, impose, exclus, duel.tour, duel.phase, duel.premierTour, duel.joueur.pv, duel.sorcier.pv, camp.or, camp.main.length, camp.deck.length, camp.cimetiere.length, duel.joueur.creatures, duel.sorcier.creatures]);
  if (memoire.cle !== cle) memoire = { cle, resultat: calculerPouvoir(duel, cote, impose, exclus) };
  return memoire.resultat;
}
