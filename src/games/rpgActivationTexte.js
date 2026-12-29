/**
 * La règle d'un effet activé, écrite dans les mots du sort dont elle vient.
 *
 * Un seul texte pour trois lecteurs : l'aperçu au survol de la fiche (la ligne
 * ⚡ sous la carte), la lecture à voix haute de la carte posée (`aria-label`)
 * et le journal de la partie. Sans cette source unique, chaque lecture
 * recopiait la règle à sa façon — l'`aria-label` annonçait encore « inflige N
 * blessures à une créature au choix » pour un bouclier prêté, un soin de zone
 * ou un renvoi en main.
 *
 * Le texte est construit depuis la fiche et le modèle du jeton ; le module
 * n'importe pas le moteur de duel, donc aucun cycle de résolution.
 */

import { jetonById } from './rpgCards.js';
import { zoneFormeCarte } from './rpgZoneCartes.js';

/** Les portées de zone, dans les mots de la table. */
const CIBLES_ZONE = Object.freeze({
  'toutes-creatures': 'toutes les créatures',
  'toutes-creatures-deux-camps': 'toutes les créatures des deux camps',
  'toutes-autres': 'toutes les autres créatures',
  'toutes-alliees': 'vos créatures',
  'creatures-adverses': 'toutes les créatures adverses',
});

const cartes = (nombre) => (nombre > 1 ? 's' : '');

const degats = (nombre) => (nombre > 1 ? 'dégâts' : 'dégât');

/** « une carte », « 2 cartes » : le 1 s'écrit en toutes lettres, comme les
 *  sorts imprimés (Papyrus, Brise-lame). */
function nombreCartes(nombre) {
  return nombre === 1 ? 'une carte' : `${nombre} carte${cartes(nombre)}`;
}

/** Un malus s'écrit tel quel, un gain garde son signe : « -2/+0 », « +0/+3 ». */
function signe(valeur) {
  const n = Number(valeur) || 0;
  return n < 0 ? String(n) : `+${n}`;
}

/** La phrase qui dit ce que fait l'effet, sans la fréquence ni le coût. */
export function texteEffetActivation(effet = {}, { moba = false } = {}) {
  const montant = Math.max(0, Number(effet.amount) || 0);
  // Une vague de dégâts épargne le camp de sa source, sauf `inclutAllies`.
  const zone = CIBLES_ZONE[effet.type === 'degats' && effet.cible === 'toutes-creatures'
    ? (effet.inclutAllies ? 'toutes-creatures-deux-camps' : 'creatures-adverses')
    : effet.cible];
  switch (effet.type) {
    case 'etourdissement': {
      if (effet.zoneAttaqueSource) return `Étourdit toutes les créatures adverses de mêlée dans sa zone d’attaque (les trois cases devant elle : en face et en diagonale, à une case) jusqu’à la fin de leur prochain tour : elles ne peuvent effectuer aucune action. Ne cible pas.`;
      const portee = effet.porteeMelee
        ? (moba ? ' en face, dans la même colonne physique' : ' dans sa zone d’attaque en mêlée (devant elle ou en diagonale, à une case)')
        : '';
      return `Étourdit une créature adverse ciblée${portee} : elle ne peut effectuer aucune action jusqu’à la fin de son prochain tour (ni attaquer, ni bloquer, ni riposter, ni esquiver, ni activer de capacité).`;
    }
    case 'degats': {
      if (effet.zoneAttaqueSource) return moba && effet.colonneMobaSource
        ? `Inflige ${montant} dégâts à chaque créature adverse dans la même colonne physique.`
        : `Inflige ${montant} dégâts à chaque créature adverse de mêlée dans sa zone d’attaque (les trois cases devant elle : en face et en diagonale, à une case).`;
      if (effet.bonusAvantCombat && effet.selonAttaque) {
        const bonus = effet.bonusAvantCombat;
        const gains = [
          Number(bonus.atk) ? `${signe(bonus.atk)} ATQ` : null,
          Number(bonus.def) ? `${signe(bonus.def)} DEF` : null,
          bonus.poison ? 'Poison' : null,
        ].filter(Boolean);
        return `${gains.length ? `Gagne ${gains.join(' et ')}${bonus.jusquaFinDuTour ? ' jusqu’à la fin du tour' : ''}, puis ` : ''}inflige des dégâts égaux à sa nouvelle ATQ à une créature adverse ciblée.`;
      }
      if (effet.selonAttaque && effet.distanceSeulement) return 'Inflige des dégâts égaux à son attaque à une créature adverse À distance ciblée.';
      if (effet.selonAttaque) return `Inflige des dégâts égaux à son attaque à une créature${effet.adversaireSeulement ? ' adverse' : ''} ciblée.`;
      if (effet.soinAllies) return `Inflige ${montant} ${degats(montant)} à chaque créature adverse et soigne chacune de vos créatures de ${effet.soinAllies} PV.`;
      if (effet.choixDegats) return `Inflige ${montant} dégâts à une créature adverse ou ${effet.secondAmount ?? 2} dégâts à chacune de deux créatures adverses ciblées.`;
      const gel = effet.gel ? (zone ? ' et les gèle' : ' et la gèle') : '';
      const gelProbable = !effet.gel && Number(effet.gelChance) > 0
        ? `, avec ${Math.round(Number(effet.gelChance) * 100)} % de chances de ${zone ? 'les geler' : 'la geler'}`
        : '';
      const chanceEtourdissement = Math.min(1, Math.max(0, Number(effet.etourdissementChance) || 0));
      const etourdissementProbable = chanceEtourdissement > 0
        ? `, chacune ayant ${Math.round(chanceEtourdissement * 100)} % de chances d’être étourdie jusqu’à la fin de son prochain tour`
        : '';
      const poisonDegats = Math.max(0, Number(effet.poison?.degats) || 0);
      const poisonTours = Math.max(0, Math.floor(Number(effet.poison?.tours ?? effet.poison?.toursRestants) || 0));
      const poison = poisonDegats > 0 && poisonTours > 0
        ? `, puis empoisonne les survivantes touchées : elles perdent ${poisonDegats} PV ${poisonTours === 1
          ? 'au début de leur prochain tour'
          : `au début de chacun de leurs ${poisonTours} prochains tours`}`
        : '';
      if (zone) {
        return `Inflige ${montant} ${degats(montant)} à ${zone}${effet.exclutSoi ? ', sauf elle-même' : ''}${gelProbable}${gel}${etourdissementProbable}${poison}.`;
      }
      const portee = effet.zoneAttaque
        ? (moba ? ' en face, dans la même colonne physique'
          : ` dans sa zone d’attaque${effet.atteintFond ? ', y compris À distance derrière le front dans sa colonne' : ''}`)
        : effet.porteeMelee
          ? (moba ? ' en face, dans la même colonne physique' : ' dans sa zone d’attaque en mêlée (devant elle ou en diagonale, à une case)')
          : '';
      if (effet.distanceSeulement) return `Inflige ${montant} ${degats(montant)} à une créature adverse À distance ciblée${portee}${effet.etourdissement ? ' et l’étourdit jusqu’à la fin de son prochain tour' : ''}${poison}.`;
      if (effet.etourdissement) return `Inflige ${montant} ${degats(montant)} à une créature adverse ciblée${portee}, et l’étourdit : elle ne peut effectuer aucune action jusqu’à la fin de son prochain tour (ni attaquer, ni bloquer, ni riposter, ni activer de capacité)${poison}.`;
      return `Inflige ${montant} ${degats(montant)} à une créature${effet.adversaireSeulement ? ' adverse' : ''} ciblée${portee}${gelProbable}${gel}${poison}.`;
    }
    case 'bouclier-tour':
      return 'La créature alliée ciblée gagne un bouclier jusqu’à la fin du tour.';
    case 'bouclier':
    case 'bouclier-lumiere':
      return effet.cible === 'creature-amie'
        ? 'Une créature alliée ciblée reçoit un bouclier : le prochain effet de créature adverse qui l’atteint est bloqué.'
        : 'Vous recevez un bouclier : les prochains dégâts qui vous atteignent sont bloqués.';
    case 'renvoi-main':
      return 'Renvoie une créature ciblée dans la main de son propriétaire. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.';
    case 'retour-main':
      if (effet.zoneAttaque) {
        const portee = moba ? ' dans la même colonne physique'
          : ` dans sa zone d’attaque${effet.atteintFond ? ', y compris À distance derrière le front dans sa colonne' : ''}`;
        return `Renvoyez dans la main de son propriétaire une créature adverse ciblée${portee}. Le propriétaire récupère en or la moitié du coût imprimé, arrondie à l’inférieur.`;
      }
      if (effet.premiereRangee) return 'Renvoyez une créature adverse en face ou en diagonale dans sa main : seule la première rangée occupée dans ces colonnes est accessible. Son propriétaire récupère en or la moitié du coût imprimé, arrondie à l’inférieur.';
      return `Renvoyez une créature adverse ciblée dans la main de son propriétaire${effet.pioche ? `, puis piochez ${nombreCartes(Number(effet.pioche))}` : ''}. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.`;
    case 'retour-apres-tours':
    case 'exil-temporaire':
      return 'Renvoyez une créature ciblée dans la main de son propriétaire.';
    case 'soin-tout':
      return `Soigne vos créatures et vous de ${montant} PV.`;
    case 'soin-creatures':
      if (effet.cibleSoi) {
        const soin = montant > 0 ? `Récupère ${montant} PV, sans dépasser ses PV maximum.` : '';
        const gainsProchainTour = [
          effet.fauchageProchainTour ? 'Fauchage' : null,
          effet.envolProchainTour ? 'Envol' : null,
          effet.volDeVieProchainTour ? 'Vol de vie' : null,
          Number(effet.bonusDefProchainTour) > 0 ? `+${Number(effet.bonusDefProchainTour)} DEF` : null,
        ].filter(Boolean);
        const espace = soin ? ' ' : '';
        const listeGains = gainsProchainTour.join(', ').replace(/, ([^,]*)$/, ' et $1');
        if (gainsProchainTour.length && effet.perdDefenseurProchainTour
          && (effet.envolProchainTour || Number(effet.bonusDefProchainTour) > 0))
          return `${soin}${espace}Perd Défenseur et gagne ${listeGains} pendant son prochain tour, puis le récupère à la fin de ce tour.`;
        if (gainsProchainTour.length && effet.perdDefenseurProchainTour)
          return `${soin}${espace}Gagne ${listeGains} et perd Défenseur pendant son prochain tour, puis le récupère à la fin de ce tour.`;
        if (gainsProchainTour.length)
          return `${soin}${espace}Gagne ${gainsProchainTour.join(', ').replace(/, ([^,]*)$/, ' et $1')} pendant son prochain tour.`;
        return `${soin}${effet.perdDefenseurProchainTour ? `${espace}Perd Défenseur pendant son prochain tour, puis le récupère à la fin de ce tour.` : ''}`;
      }
      if (effet.ouSorcier) return `Soigne une créature alliée ou votre sorcier de ${montant} PV.`;
      return effet.cible === 'creature-amie'
        ? `Une créature alliée ciblée récupère ${montant} PV.`
        : `Soigne chacune de vos créatures de ${montant} PV${Number(effet.etJoueur) > 0 ? ` et vous de ${effet.etJoueur}` : ''}.`;
    case 'soin':
      return `Vous récupérez ${montant} point${cartes(montant)} de vie.`;
    case 'buff-allies-tour':
      return `Vos créatures gagnent +${Number(effet.atk) || 0}/+${Number(effet.pv ?? effet.def) || 0}.`;
    case 'buff': {
      // `creatures-adverses` (l'Embuscade) retourne le renfort en maléfice :
      // c'est la table adverse qui maigrit, jamais la vôtre.
      const sujet = effet.cible === 'porteur' ? null
        : effet.cible === 'creature' ? 'Une créature ciblée'
        : effet.cible === 'creature-amie' ? (effet.exclutSoi ? 'Une autre créature alliée ciblée' : 'Une créature alliée ciblée')
          : effet.cible === 'creatures-adverses' ? 'Les créatures adverses'
            : 'Vos créatures';
      const duree = effet.jusquaFinProchainTour ? ' jusqu’à la fin de son prochain tour'
        : Number(effet.tours) > 0 ? ' jusqu’à la fin du tour' : '';
      const stats = `${signe(effet.atk)}/${signe(effet.def)}`;
      if (effet.caleOccupeeSeulement) return `Vos créatures dont la cale est occupée gagnent ${stats} et Overkill${duree}.`;
      const motsCles = `${effet.infiltration ? ' et Infiltration' : ''}${effet.coupCritique ? ` et Coup critique (${Math.round(effet.coupCritique * 100)} %)` : ''}${effet.tribut ? ` et Tribut ${effet.tribut}` : ''}${effet.overkill ? ' et Overkill' : ''}${effet.envol ? ' et Envol' : ''}${effet.volDeVie ? ' et Vol de vie' : ''}${effet.rapidite ? ' et Rapidité' : ''}`;
      const plancher = Number.isFinite(effet.minimum) ? `, aucune ne tombe sous ${effet.minimum}` : '';
      if (!sujet) return `Elle gagne ${stats}${motsCles}${duree}.`;
      return `${sujet} gagne${sujet.startsWith('Une') ? '' : 'nt'} ${stats}${motsCles}${duree}${plancher}.`;
    }
    case 'debuff': {
      const plancher = Number.isFinite(effet.minimum) ? `, son attaque ne descend pas sous ${effet.minimum}` : '';
      const duree = effet.jusquaFinTourAdverse
        ? ' jusqu’à la fin du tour de l’adversaire'
        : (Number(effet.tours) > 0 ? ' jusqu’à la fin du tour' : '');
      return `La créature ciblée gagne ${signe(effet.atk)}/${signe(effet.def)}${duree}${plancher}${effet.exilEnMourant ? ' ; si sa défense tombe sous 1, elle est exilée' : ''}.`;
    }
    case 'exil-cimetiere-adverse':
      return 'Exile une créature au hasard du cimetière adverse.';
    case 'combat-cible':
      return 'Affronte une créature adverse ciblée.';
    case 'gain-or':
      return `Gagnez ${montant === 1 ? 'une pièce' : `${montant} pièces`} d’or${effet.pioche ? ` et piochez ${nombreCartes(effet.pioche)}` : ''}.`;
    case 'pioche':
      return `Piochez ${nombreCartes(montant)}.`;
    case 'pioche-defausse':
      return `Piochez ${Number(effet.pioche) || 0} carte${cartes(Number(effet.pioche) || 0)}, puis défaussez-en ${Number(effet.defausse) || 0}.`;
    case 'souffle-drain':
      return `Inflige ${montant} dégâts au sorcier adverse et vous fait gagner ${montant} PV.`;
    case 'transfert':
      return `Le sorcier adverse perd ${montant} PV et vous en gagnez ${montant}${effet.pioche ? `, puis piochez ${nombreCartes(Number(effet.pioche))}` : ''}.`;
    case 'defausse-adverse':
      return 'L’adversaire défausse une carte.';
    case 'defaussePaquet':
      return `Les ${montant} cartes du dessus du paquet adverse partent au cimetière.`;
    case 'renfort-ascension':
      if (effet.zone === 'deck') return 'Invoquez spécialement le premier Élémental Sable de coût 4 depuis le dessus de votre pioche.';
      return 'Invoquez spécialement depuis votre main jusqu’à deux Djinns Braise : le premier de coût 1, puis le premier de coût 3.';
    case 'jetons': {
      const nombre = Math.max(1, Math.floor(Number(effet.nombre) || 1));
      const modele = jetonById(effet.jeton);
      const nom = effet.nomJeton ?? modele?.name ?? String(effet.jeton ?? 'jeton')
        .replace(/-/gu, ' ')
        .replace(/^./u, lettre => lettre.toLocaleUpperCase('fr'));
      const pluriel = effet.plurielJeton ?? modele?.pluriel ?? `${nom}s`;
      const statistiques = modele && Number.isFinite(modele.atk) && Number.isFinite(modele.def)
        ? ` ${modele.atk}/${modele.def}` : '';
      const motsCles = [
        modele?.rapidite ? 'Rapidité' : null,
        modele?.poison ? 'Poison' : null,
        modele?.envol ? 'Envol' : null,
        modele?.overkill ? 'Overkill' : null,
      ].filter(Boolean);
      const capacites = motsCles.length ? ` avec ${motsCles.join(' et ')}` : '';
      if (effet.remplirChamp) return `Créez un ${nom}${statistiques}${capacites} sur chaque emplacement allié libre, sans coût.`;
      const quantite = nombre === 1 ? `un ${nom}` : `${nombre} ${pluriel}`;
      const emplacement = nombre === 1 ? 'sur un emplacement allié libre' : 'sur des emplacements alliés libres';
      return `Créez ${quantite}${statistiques}${capacites} ${emplacement}, sans coût.`;
    }
    case 'renfort-choisi':
      if (effet.zone === 'deck' && effet.typeImprime === 'Djinn') return `Invoquez spécialement un Djinn de coût ${effet.coutMax} ou moins choisi dans votre deck.`;
      if (effet.automatique && effet.typeImprime === 'Djinn') return 'Invoquez spécialement les deux premiers Djinns de coût 3 ou moins depuis votre main, selon les places disponibles.';
      if (effet.dessus) return 'Parmi les trois cartes du dessus du deck, invoquez spécialement une créature Eau de coût 3 ou moins choisie ; placez les autres dessous, dans l’ordre.';
      if (effet.ephemere) return 'Invoquez spécialement une créature Braise de coût 3 choisie dans votre main ; détruisez-la à la fin du tour.';
      return 'Invoquez spécialement une créature de coût 5 choisie dans votre main.';
    case 'poison':
      return `Empoisonne toutes les créatures adverses : elles perdent ${effet.degats} PV au début de chacun de leurs ${effet.tours} prochains tours. Une nouvelle application renouvelle la durée.`;
    case 'reanimation':
      if (effet.mortesCeTour) return `Réanimez toutes vos créatures de coût ${effet.coutMax} ou moins mortes pendant ce tour, selon les places disponibles.`;
      if (effet.typeImprime === 'Djinn') return `Invoquez spécialement un Djinn de coût ${effet.coutMax} ou moins choisi dans votre cimetière.`;
      if (Number.isFinite(effet.coutMax) && !effet.sansAscension) return `Réanimez une créature de coût ${effet.coutMax} ou moins choisie dans votre cimetière.`;
      return effet.sansAscension ? 'Réanimez une créature Ténèbres non-Ascension de coût 3 ou moins choisie dans votre cimetière.' : 'Réanimez une créature choisie dans votre cimetière.';
    case 'destruction-totale':
      return 'Détruisez toutes les créatures des deux camps.';
    case 'prochaine-arrivee-abordage':
      return 'La prochaine créature jouée ce tour gagne Abordage au seuil de son coût moins un. Piochez une carte.';
    case 'destruction-cible':
      if (effet.piocheControleur) return `Détruisez une créature ciblée. Son contrôleur pioche ${effet.piocheControleur === 1 ? 'une carte' : `${effet.piocheControleur} cartes`}.`;
      if (effet.envolSeulement) return 'Détruisez une créature ciblée avec Envol.';
      if (Number.isFinite(effet.coutMax)) return `Détruisez une créature ciblée de coût ${effet.coutMax} ou moins.`;
      if (Number.isFinite(effet.coutMin)) return `Détruisez une créature ciblée de coût ${effet.coutMin} ou plus.`;
      return `Détruisez une créature${effet.adversaireSeulement ? ' adverse' : ''} ciblée.`;
    case 'combat': {
      const portee = effet.zoneAttaque
        ? (moba ? ' dans la même colonne physique'
          : ` dans sa zone d’attaque${effet.atteintFond ? ', y compris une créature À distance derrière le front' : ''}`)
        : '';
      if (effet.orSiSurvit) return `Cette créature affronte une créature adverse ciblée${portee} : chacune inflige à l’autre des dégâts égaux à son attaque. Si elle survit, vous gagnez ${effet.orSiSurvit === 1 ? 'une pièce' : `${effet.orSiSurvit} pièces`} d’or.`;
      if (effet.bonusAvantCombat) return `Cette créature gagne +${effet.bonusAvantCombat.atk}/+${effet.bonusAvantCombat.def}, puis affronte une créature adverse ciblée${portee} : chacune inflige à l’autre des dégâts égaux à son attaque.`;
      return effet.sourceCible === 'creature-amie' ? 'Une créature alliée choisie se bat avec une créature adverse choisie : chacune subit des dégâts égaux à l’attaque de l’autre.' : 'Cette créature se bat contre une créature adverse ciblée : chacune inflige à l’autre des dégâts égaux à son attaque.';
    }
    case 'equiper-cimetiere':
      return 'Équipez une créature alliée ciblée avec une arme choisie dans votre cimetière.';
    case 'destruction-site-legendaire':
      return 'Détruisez un Site légendaire adverse ciblé, même avant son éveil, à partir de votre prochain tour et à la place de l’attaque.';
    case 'destruction-arme': {
      const portee = effet.zoneAttaque
        ? (moba ? ' dans la même colonne physique' : ' dans sa zone d’attaque')
        : '';
      if (Number(effet.degatsPorteur) > 0) return `Détruit une arme équipée à une créature ciblée${portee}, puis inflige ${effet.degatsPorteur} dégâts à cette créature.`;
      return `Détruisez une arme équipée à une créature ciblée${portee}${Number(effet.pioche) > 0 ? `, puis piochez ${nombreCartes(Number(effet.pioche))}` : ''}.`;
    }
    case 'exil':
      return Number.isFinite(effet.coutMax)
        ? `Exilez une créature ciblée de coût ${effet.coutMax} ou moins.`
        : `Exilez une créature${effet.adversaireSeulement ? ' adverse' : ''} ciblée.`;
    case 'brouillard':
      return 'Aucune créature ne peut infliger de dégâts de combat ce tour.';
    default:
      return 'Active son effet.';
  }
}

/** La ligne entière : le nom, le prix éventuel, puis la règle. */
function texteActivationBase(carte) {
  const activation = carte?.activation;
  if (!activation || activation.niveauMinimum > (carte.niveauEvolution ?? 1)) return null;
  const nom = `${activation.nom ?? 'Effet activé'} — `;
  const blessure = activation.blessureSoi > 0 ? `S’inflige ${activation.blessureSoi} ${degats(activation.blessureSoi)}, puis ` : '';
  const sacrifice = activation.sacrificeSoi ? 'Se sacrifie, puis ' : '';
  const prix = activation.prixPv > 0 ? `Payez ${activation.prixPv} PV : ` : '';
  const forme = zoneFormeCarte(activation.zoneCarteId ?? activation.sortAssocie);
  const effet = activation.effet;
  // « Une rangée au choix » se dit partout pareil ; en Conquête, chaque camp
  // n'a qu'une rangée, il ne reste donc à choisir que le camp.
  const symetrique = effet?.cible === 'toutes-autres' || effet?.inclutAllies;
  const rangee = forme === 'carre' ? 'd’un carré' : symetrique ? 'd’une rangée au choix, alliée ou adverse'
    : carte.presentationCombatMoba ? 'de la rangée adverse' : 'd’une rangée adverse au choix';
  if (effet?.type === 'teleportation-frappe') return `${nom}Choisissez un emplacement vide légal de votre camp. S’y téléporte, puis inflige son ATQ à la première créature, Structure ou Site légendaire adverse de sa colonne, même non éveillé, sans riposte de combat. Sans cible, se téléporte seulement.`;
  if (effet?.type === 'exil' && Number.isFinite(effet.coutMin)) return `${nom}Exilez une créature adverse de coût ${effet.coutMin} ou plus${effet.colonneSource ? ' dans sa colonne' : ''}.`;
  if (activation.defenseFinale && effet?.zoneAttaqueSource) return `${nom}Passe à ${activation.defenseFinale} DEF (actuelle et maximale), perd son Bouclier, puis ${texteEffetActivation(effet).replace(/^Inflige/, 'inflige')} Conserve Défenseur.`;
  if (effet?.zoneAttaqueSource) return `${nom}${texteEffetActivation(effet, { moba: carte.presentationCombatMoba })}`;
  if (activation.sacrificeSoi && effet?.type === 'degats' && effet.cible === 'toutes-creatures' && !effet.inclutAllies) return `${nom}Se sacrifie, puis inflige ${effet.amount} ${degats(effet.amount)} à toutes les créatures adverses.`;
  if (activation.reponseAttaque && effet.type === 'redirection-attaque') return `${nom}Réponse — Lorsqu’une créature adverse À distance attaque une autre de vos créatures : redirigez l’attaque sur cette créature. Elle gagne +0/+${effet.def} avant le combat, jusqu’à la fin du tour.`;
  if (activation.reponseAttaque) return `${nom}Réponse à la déclaration d’une attaque adverse : inflige ${effet.amount} dégâts à une créature adverse ciblée en jeu, sans limite de portée.`;
  if (carte.kind === 'arme' && activation.cible && effet?.type === 'degats') {
    const cible = activation.cible === 'ennemi' ? 'une créature adverse ciblée' : 'une créature ciblée';
    const voisins = effet.degatsAdjacents ? ` et ${effet.degatsAdjacents} dégât à chaque créature adjacente, alliée ou adverse` : '';
    return `${nom}${prix}inflige ${effet.amount} ${degats(effet.amount)} à ${cible}${voisins}.`;
  }
  if (effet?.type === 'contresort') {
    // Les clés mixtes restent comprises pour les anciennes parties ; les
    // créatures actuelles n'annoncent plus de cartes de sort jouables.
    const creature = ['creature', 'hero'].includes(carte.kind);
    const quoi = (effet.cible === 'activation' || (creature && effet.cible === 'sort-ou-activation')) ? 'un effet activé adverse annoncé'
      : (effet.cible === 'effet-creature' || (creature && effet.cible === 'sort-ou-effet-creature')) && effet.cibleSoiSeulement ? 'un effet de créature adverse qui cible spécifiquement cette créature (hors effets de zone)'
      : effet.cible === 'sort-ou-effet-creature' ? 'un sort ou un effet de créature adverse qui cible spécifiquement cette créature (hors effets de zone)' : effet.cible === 'sort-ou-activation' ? 'un sort ou un effet activé adverse annoncé' : effet.cible === 'creature' ? 'une créature adverse annoncée' : effet.cible === 'sort' ? 'un sort adverse annoncé' : effet.cible === 'effet-creature' ? 'un effet d’arrivée, de mort ou activé adverse annoncé' : 'une carte adverse annoncée';
    const bonus = effet.pioche > 0 ? `, puis piochez ${effet.pioche} carte${effet.pioche > 1 ? 's' : ''}` : '';
    return `${nom}Contrez ${quoi}${bonus}.`;
  }
  if (forme && effet?.type === 'retour-main' && effet.exclutType === 'Vampire') {
    return `${nom}${prix}Renvoyez les créatures ${rangee}, sauf les Vampires, dans la main de leur propriétaire. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.`;
  }
  if (forme && effet?.type === 'destruction-coutmax' && effet.gel) {
    return `${nom}${prix}Détruisez les créatures de coût ${effet.coutMax} ou moins ${rangee}, puis gelez les survivantes.`;
  }
  if (forme && effet?.type === 'buff' && effet.cible === 'creatures-adverses') {
    return `${nom}${prix}Chaque créature ${rangee} gagne ${signe(effet.atk)}/${signe(effet.def)} jusqu’à la fin du tour, sans descendre sous ${effet.minimum}/1.`;
  }
  if (forme && effet?.type === 'degats') {
    const cibles = `à chaque créature ${rangee}`;
    const montant = effet.amountMax > effet.amount ? `${effet.amount} ou ${effet.amountMax} dégâts au hasard` : `${effet.amount} ${degats(effet.amount)}`;
    const tirage = effet.amountMax > effet.amount ? ' (tirage indépendant par créature)' : '';
    const etourdit = effet.etourdissementChance ? `, chacune ayant ${Math.round(effet.etourdissementChance * 100)} % de chances d’être étourdie jusqu’à la fin de son prochain tour` : '';
    const gel = effet.gel ? ' et les gèle' : effet.gelChance ? `, avec ${Math.round(effet.gelChance * 100)} % de chances de geler chacune` : '';
    const echo = effet.echo ? ` ; ${effet.echo.amount} dégât supplémentaire aux créatures adverses au début de votre prochain tour` : '';
    return `${nom}${prix}Inflige ${montant} ${cibles}${tirage}${effet.exclutSoi ? ', sauf elle-même' : ''}${gel}${etourdit}${effet.etSorcier ? ` et ${effet.etSorcier} dégât au sorcier adverse` : ''}${echo}.`;
  }
  if (forme === 'rangee' && effet?.type === 'soin-creatures') {
    return `${nom}${prix}Soigne de ${effet.amount} PV chaque créature ${carte.presentationCombatMoba ? 'de votre rangée' : 'd’une de vos rangées au choix'}.`;
  }
  const description = texteEffetActivation(effet, { moba: carte.presentationCombatMoba });
  return `${nom}${prix}${sacrifice}${blessure}${blessure || sacrifice ? description.charAt(0).toLocaleLowerCase('fr') + description.slice(1) : description}`;
}

/** La cadence commune reste dans l’aide, pas dans le texte de chaque carte. */
export function texteActivation(carte) {
  return texteActivationBase(carte);
}

/** La preview annonce TOUS les résultats de l’effet (dégâts ET gel, soin,
 * pioche, etc.). Seules les explications de portée et de fonctionnement
 * quittent la ligne courte : elles restent dans le « ? » via texteActivation.
 * Partir de la règle complète évite qu’un nouvel effet composé soit réduit
 * à son seul nom ou perde silencieusement un de ses résultats. */
export function texteActivationCourte(carte) {
  const texte = texteActivation(carte);
  if (!texte) return null;
  if (carte?.activation?.effet?.zoneAttaqueSource) return texte;
  return texte
    .replace(/ : elle ne peut effectuer aucune action[^.]*\./gu, '.')
    .replace(/ : chacune (?:inflige à l’autre|subit) des dégâts égaux à (?:son attaque|l’attaque de l’autre)\./gu, '.')
    .replace(/ : le prochain effet de créature adverse qui l’atteint est bloqué\./gu, '.')
    .replace(/ : les prochains dégâts qui vous atteignent sont bloqués\./gu, '.')
    .replace(/Le propriétaire récupère en or la moitié du coût imprimé(?: de chaque carte renvoyée en main)?, arrondie à l’inférieur\./gu, 'Rembourse la moitié du coût en or.')
    .trim();
}
