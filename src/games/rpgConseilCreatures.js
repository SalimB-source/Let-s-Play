/**
 * Quelle créature acheter, laquelle fait attaquer, et pourquoi — src/games/rpgConseilCreatures.js
 *
 * L'entraîneur du premier duel (`rpgPremierDuel.js`) nomme une carte précise et
 * explique ses capacités avec des mots de débutant. Pour une attaque, il joue
 * d'abord le coup à blanc avec le vrai moteur : ce qu'il annonce est ce qui arrivera.
 */
import { cardById, carteEstArme } from './rpgCards.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from './rpgCombatIndividuelClassique.js';
import { estDefenseur } from './rpgDefenseur.js';
import { rpgAvecCompteurEntitesIsole, rpgPeutAttaquer, rpgReglerHasard, rpgVainqueur } from './rpgDuel.js';
import { pastillesPourCarte } from './effetIcons.js';
import { texteSurCarte } from './rpgTexteCarte.js';

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
export const nomCourt = (nom) => String(nom ?? '').split(',')[0];
const estCreature = (carte) => ['creature', 'hero'].includes(carte?.kind);

/** Les mots-clés dits à un débutant. Les règles complètes restent sur la carte. */
const EXPLICATIONS = {
  rapidite: (_, __, { premierTour }) => premierTour
    ? 'peut attaquer dès son arrivée, sauf pendant ce tout premier tour.'
    : 'peut attaquer tout de suite, sans attendre votre prochain tour.',
  envol: () => 'passe au-dessus des Défenseurs au sol pour frapper le gardien. La mêlée au sol ne peut pas l’attaquer.',
  infiltration: () => 'sa première attaque ignore les Défenseurs et évite la riposte.',
  coupRapide: () => 'attaque une créature sans subir sa riposte.',
  contreAttaque: () => 'riposte même aux attaques à distance et aux effets de créature.',
  volDeVie: () => 'vous rend en PV la moitié des dégâts infligés.',
  tribut: (n) => `en frappant le gardien, gagne +${n} d’attaque, puis lui prend ${n} PV pour vous.`,
  butin: () => 'chaque coup porté au gardien vous rapporte 1 or.',
  overkill: () => 'les dégâts en trop sur une créature touchent aussi le gardien.',
  fauchage: () => 'blesse aussi les créatures voisines de sa cible, pour la moitié des dégâts.',
  degradation: () => 'la créature blessée subit -1/-1 au début de chacun de ses deux prochains tours, sans descendre sous 1 PV ni 1 de défense.',
  poison: () => 'la créature blessée perd 1 PV au début de ses deux prochains tours.',
  regeneration: (n) => `récupère ${n} PV au début de votre tour, sans dépasser ses PV maximums.`,
  natureSauvage: () => 'chaque créature qu’elle tue lui donne définitivement +1/+1, même si son poison l’achève.',
  malediction: () => 'toutes les créatures adverses gagnent -1/-0 tant qu’elle est en jeu.',
  bouclier: () => 'bloque le premier effet de créature adverse. Les attaques, elles, passent.',
  coupCritique: () => '8 % de chances de doubler ses dégâts. C’est garanti contre une créature déjà blessée.',
  esquive: () => '8 % de chances d’éviter une attaque ou un effet de créature.',
  furie: (n, carte) => `une fois blessée, la créature gagne +${n} d’attaque${carte.defenseur ? ' et peut attaquer, mais ne protège plus.' : '.'}`,
  honneur: (n) => `en mourant, inflige ${pluriel(n, 'dégât')} à une créature adverse au hasard, ou au gardien s’il n’en a pas.`,
  resonance: (n, carte) => carte.resonanceTribu === 'samourai' && `tous les Samouraïs de la table gagnent +${n}/+${n}, dans les deux camps.`,
  aura: (_, { aura }) => aura?.type === 'buff-autres' && `les créatures alliées juste à côté gagnent +${aura.atk ?? 0}/+${aura.def ?? 0}.`,
  clairvoyance: () => 'peut attaquer les créatures avec Infiltration et leur riposter.',
};
const MOMENTS = { Arrivée: 'À l’arrivée', Mort: 'À sa mort', Évolue: 'Évolue à chaque tour' };

/** Ce que la créature sait faire, du plus utile au plus accessoire : { nom, texte }. */
export function traitsCreature(carte, { premierTour = false } = {}) {
  const traits = [];
  const ajouter = (nom, texte) => { if (texte) traits.push({ nom, texte }); };
  if (carte.defenseur) ajouter('Défenseur', 'protège votre sorcier et vos autres créatures : l’ennemi doit l’attaquer d’abord. Ne peut pas attaquer.');
  if (carte.distance && !carte.defenseur) ajouter('À distance', 'frappe de loin. Si son coup détruit une créature de mêlée, il n’y a pas de riposte.');
  const pastilles = new Map(pastillesPourCarte(carte).map((p) => [p.cle, p]));
  for (const [cle, dire] of Object.entries(EXPLICATIONS)) {
    const p = pastilles.get(cle);
    // Un Défenseur n'attaque pas : sa Rapidité n'aide pas un débutant à choisir.
    if (p && !(cle === 'rapidite' && carte.defenseur)) ajouter(p.label, dire(p.valeur ?? carte[cle] ?? 1, carte, { premierTour }));
  }
  const { regles, activation } = texteSurCarte(carte);
  for (const { titre, texte } of regles) if (texte && texte !== '—') ajouter(MOMENTS[titre] ?? titre ?? 'Effet', texte.replace(/\bN(?=[23] :)/gu, 'niveau '));
  if (traits.length < 2 && !carte.defenseur && !carte.distance && !carte.infiltration && !carte.coupRapide) {
    traits.unshift({ nom: 'Mêlée', texte: 'combat au corps à corps. Une créature attaquée riposte, même si elle est détruite.' });
  }
  const pouvoir = activation && { nom: `Pouvoir ⚡ ${activation.titre}`, texte: activation.texte };
  // Quatre lignes au plus ; le reste se lit sur la carte.
  return pouvoir ? [...traits.slice(0, 3), pouvoir] : traits.slice(0, 4);
}

const BONUS_POUVOIR = 10;
/** Ce pouvoir ⚡ se lance-t-il simplement, à son tour ? */
export const pouvoirPratique = ({ activation }) => Boolean(activation?.effet) && !activation.niveauMinimum && !activation.reponseAttaque
  && !['contresort', 'combat', 'destruction-arme'].includes(activation.effet.type);
const AGILES = ['distance', 'rapidite', 'envol', 'infiltration', 'coupRapide', 'volDeVie', 'tribut', 'butin', 'contreAttaque', 'overkill', 'fauchage', 'malediction'];

/** La créature de l'étal à conseiller : un gardien s'il en manque un derrière une
 * première attaquante, sinon la plus forte. `null` si aucune n'est achetable. */
export function conseilAchat(duel, jouable, cote = 'joueur') {
  const camp = duel[cote];
  const adverses = duel[cote === 'joueur' ? 'sorcier' : 'joueur'].creatures.filter((e) => estCreature(cardById(e.carteId)));
  const alliees = camp.creatures.filter((e) => estCreature(cardById(e.carteId)));
  const protegee = alliees.some(estDefenseur);
  const attaquantes = alliees.filter((e) => !estDefenseur(e)).length;
  const veutDefenseur = !protegee && attaquantes > 0;
  const aPouvoir = alliees.some((e) => pouvoirPratique(cardById(e.carteId)));
  const valeur = (carte) => {
    const defenseur = Boolean(carte.defenseur);
    return (carte.atk ?? 0) * (defenseur ? 1 : 2) + (carte.def ?? 0)
      + AGILES.filter((cle) => carte[cle]).length * 1.5
      + (defenseur ? (veutDefenseur ? 5 : -5) : 0)
      // Une première créature à pouvoir ⚡, pour le pratiquer dès le tour suivant.
      + (pouvoirPratique(carte) && !aPouvoir ? BONUS_POUVOIR : 0)
      // Un choix de plus à l'arrivée embrouille un premier duel.
      - (carte.arrivee?.choisirCible || carte.arrivee?.type === 'choix-zone' ? 3 : 0);
  };
  const cartes = [...new Set(camp.main)].map(cardById).filter((c) => estCreature(c) && jouable(c.id));
  if (!cartes.length) return null;
  const carte = cartes.reduce((a, b) => (valeur(b) > valeur(a) ? b : a));
  const pourquoi = carte.defenseur && !protegee
    ? adverses.length ? 'Le gardien a des créatures et personne ne vous protège.' : 'Personne ne vous protège encore.'
    : pouvoirPratique(carte) && !aPouvoir ? 'Son pouvoir ⚡ servira dès votre prochain tour.'
    : !alliees.length ? 'Il vous faut une première créature sur la table.'
      : adverses.length > alliees.length ? 'Le gardien a plus de créatures que vous.'
        : carte.defenseur ? 'Une protection de plus pour votre camp.' : 'Une attaque de plus à chaque tour.';
  return {
    id: carte.id, nom: nomCourt(carte.name), cout: carte.cost ?? 0, atk: carte.atk ?? 0, pv: carte.def ?? 0,
    pourquoi, traits: traitsCreature(carte, { premierTour: Boolean(duel.premierTour) }),
  };
}

/** L'arme de l'étal à conseiller, avec ce qu'elle donne. */
export function conseilArme(duel, jouable, cote = 'joueur') {
  const armes = duel[cote].main.map(cardById).filter((c) => carteEstArme(c) && jouable(c.id));
  if (!armes.length) return null;
  const poids = (c) => (c.bonus?.atk ?? 0) * 2 + (c.bonus?.def ?? 0);
  const arme = armes.reduce((a, b) => (poids(b) > poids(a) ? b : a));
  const gains = [arme.bonus?.atk && `+${arme.bonus.atk} d’attaque`, arme.bonus?.def && `+${arme.bonus.def} de vie`].filter(Boolean).join(' et ');
  return {
    id: arme.id, nom: nomCourt(arme.name), cout: arme.cost ?? 0, gains,
    traits: texteSurCarte(arme).regles.filter((r) => r.texte).map((r) => ({ nom: MOMENTS[r.titre] ?? 'Effet', texte: r.texte })),
  };
}

/** Le résultat d'une attaque, joué à blanc par le vrai moteur sans coup de chance.
 * `null` si l'issue dépend d'un choix encore à faire. */
export function issueAttaque(duel, cote, attaquantId, cibleId) {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const trouver = (etat, c, id) => etat[c].creatures.find((e) => e.id === id);
  try {
    return rpgAvecCompteurEntitesIsole(() => {
      const essai = structuredClone(duel);
      rpgReglerHasard(essai, () => 0.5);
      if (!rpgDeclarerAttaqueIndividuelleClassique(essai, cote, attaquantId, cibleId).ok
        || !rpgResoudreAttaqueIndividuelleClassique(essai, cote).ok) return null;
      const avant = trouver(duel, cote, attaquantId); const apres = trouver(essai, cote, attaquantId);
      const cible = cibleId && trouver(duel, adv, cibleId); const cibleApres = cibleId && trouver(essai, adv, cibleId);
      return {
        victoire: rpgVainqueur(essai) === cote,
        degatsGardien: Math.max(0, duel[adv].pv - essai[adv].pv),
        tue: Boolean(cible && !cibleApres), reste: cibleApres?.pv ?? 0,
        meurt: !apres, perte: apres ? Math.max(0, avant.pv - apres.pv) : avant.pv,
      };
    });
  } catch {
    return null;
  }
}

function valeurAttaque(attaquant, cible, issue) {
  if (issue.victoire) return 1000;
  const cout = issue.meurt ? attaquant.atk * 2 + attaquant.pv + 1 : issue.perte * 0.5;
  if (!cible) return 6 + issue.degatsGardien * 3 - cout;
  const gain = issue.tue ? 4 + cible.atk * 2 + cible.pv : Math.max(0, cible.pv - issue.reste) * 2;
  // Sans perte, retirer une créature vaut mieux que quelques PV ; sinon, viser le gardien.
  return gain * (issue.tue && !issue.perte ? 1.5 : 0.8) + issue.degatsGardien * 3 - cout;
}

function raisonAttaque(duel, adv, attaquant, cible, issue) {
  const a = nomCourt(attaquant.name);
  if (!cible) {
    const coup = pluriel(issue.degatsGardien, 'dégât');
    if (issue.victoire) return `${a} inflige ${coup} : c’est assez pour vaincre le gardien !`;
    const adverses = duel[adv].creatures.filter((e) => estCreature(cardById(e.carteId)));
    if (!adverses.length) return `La voie est libre : ${a} inflige ${coup} au gardien.`;
    if (!adverses.some(estDefenseur)) return `Aucun Défenseur en face : ${a} inflige ${coup} au gardien.`;
    if (attaquant.infiltration) return `Infiltration : ${a} ignore les Défenseurs et inflige ${coup} au gardien.`;
    if (attaquant.envol) return `Envol : ${a} passe au-dessus des Défenseurs et inflige ${coup} au gardien.`;
    return `${a} inflige ${coup} au gardien.`;
  }
  const b = nomCourt(cible.name);
  const regle = estDefenseur(cible) ? `${b} est Défenseur : il faut l’attaquer en premier. ` : '';
  // La règle vient de nommer la cible : ne pas la répéter.
  const detruit = regle ? 'l’élimine' : `détruit ${b}`;
  if (issue.tue && !issue.perte) return regle + (attaquant.distance
    ? `À distance, ${a} ${detruit} d’un seul coup : aucune riposte.`
    : `${a} ${detruit} sans perdre de PV.`);
  if (issue.tue && !issue.meurt) return `${regle}${a} ${detruit} et survit à la riposte (−${issue.perte} PV).`;
  if (issue.tue) return `${regle}${a} ${detruit}, mais meurt dans la riposte. L’échange dégage la voie.`;
  const suite = `${regle}${a} ${regle ? 'l’affaiblit' : `affaiblit ${b}`} (${issue.reste} PV restants)`;
  if (issue.meurt) return `${suite}, mais meurt dans la riposte.`;
  return issue.perte ? `${suite} et perd ${issue.perte} PV dans la riposte.` : `${suite}, sans riposte.`;
}

/** Toutes les attaques possibles, avec leur issue et leur valeur. */
export function optionsAttaque(duel, cote, impose = null) {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  return duel[cote].creatures.filter((e) => (impose ? e.id === impose : rpgPeutAttaquer(e))).flatMap((attaquant) => {
    const { cibles, directe } = rpgCiblesIndividuellesClassique(duel, cote, attaquant.id);
    return [...cibles, ...(directe ? [null] : [])].flatMap((cibleId) => {
      const issue = issueAttaque(duel, cote, attaquant.id, cibleId);
      if (!issue) return [];
      const cible = cibleId && duel[adv].creatures.find((e) => e.id === cibleId);
      return [{ attaquant, cible, issue, valeur: valeurAttaque(attaquant, cible, issue) }];
    });
  });
}

function calculerAttaque(duel, cote, impose) {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const options = optionsAttaque(duel, cote, impose);
  if (!options.length) return null;
  const { attaquant, cible, issue, valeur } = options.reduce((a, b) => (b.valeur > a.valeur ? b : a));
  const pouvoir = texteSurCarte(cardById(attaquant.carteId)).activation;
  return {
    attaquantId: attaquant.id, nom: nomCourt(attaquant.name), cibleId: cible?.id ?? null, cibleNom: cible ? nomCourt(cible.name) : null,
    conseillee: valeur > 0, victoire: issue.victoire, pouvoir: pouvoir?.titre ?? null,
    raison: raisonAttaque(duel, adv, attaquant, cible, issue),
  };
}

let memoire = { cle: null, resultat: null };
/** La meilleure attaque du moment. `impose` : l'attaquante que le joueur a déjà
 * choisie. L'écran la redemande à chaque rendu : on ne rejoue que si la table change. */
export function conseilAttaque(duel, cote = 'joueur', impose = null) {
  const cle = JSON.stringify([cote, impose, duel.tour, duel.phase, duel.premierTour, duel.joueur.pv, duel.sorcier.pv, duel.joueur.creatures, duel.sorcier.creatures]);
  if (memoire.cle !== cle) memoire = { cle, resultat: calculerAttaque(duel, cote, impose) };
  return memoire.resultat;
}
