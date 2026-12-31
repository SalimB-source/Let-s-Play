/**
 * La puissance d'une carte du Sablier — l'échelle qui classe le catalogue.
 *
 * Deux questions se posent à chaque fois qu'un deck se compose : *quelle carte
 * est la meilleure ?* et *la meilleure de quel palier ?* Ce module répond aux
 * deux, avec une règle unique et vérifiable, pour que « les meilleures cartes
 * d'abord » ne soit pas une intention mais un calcul :
 *
 * 1. **Le palier de rareté** (`RPG_RANGS_RARETE`) passe avant tout : une
 *    mythique est une carte d'exception, une rare vaut mieux qu'une commune,
 *    même quand la commune a de bons chiffres. C'est la règle du jeu imprimé —
 *    la rareté dit ce que la carte vaut à la table.
 * 2. **La puissance** (`puissanceCarte`) départage les cartes d'un même
 *    palier : les chiffres (⚔ attaque, 🛡 défense), les capacités imprimées
 *    (envol, attaque ciblée, furie, overkill, résonance, esquive, protection, rapidité),
 *    les effets d'arrivée et le texte du sort — rapportés à ce que la carte
 *    coûte en mana. Une carte chère doit être plus forte qu'une carte bon
 *    marché pour la dépasser.
 *
 * Rien ici ne connaît le catalogue : les fonctions prennent une fiche de carte
 * (celle de `rpgCards.js`) et rendent un nombre. C'est ce qui permet aux
 * recettes de deck (`rpgDeckRecipes.js`) et au composeur (`rpgDeckComposer.js`)
 * de classer les cartes sans jamais importer le catalogue — donc sans cycle.
 */

/**
 * Les paliers de rareté, du plus faible au plus fort. Les clés sont celles de
 * `CARD_RARITIES` ; l'échelle reprend exactement l'ordre du jeu (commune <
 * inhabituelle < rare < mythique).
 */
export const RPG_RANGS_RARETE = {
  commune: 1,
  inhabituelle: 2,
  rare: 3,
  mythique: 4,
};

/** Rang d'une rareté inconnue : une carte sans rareté lisible compte comme commune. */
export function rangRarete(carte) {
  return RPG_RANGS_RARETE[carte?.rarity] ?? RPG_RANGS_RARETE.commune;
}

/** Valeur moyenne de l'affliction différée, avec un léger bonus pour une
 *  portée qui touche tout un camp ou les deux camps. Le plafond évite qu'une
 *  durée anormalement longue ne domine le calcul de puissance. */
function valeurPoison(poison = {}, cible = null) {
  const degats = Math.max(0, Number(poison.degats) || 0);
  const tours = Math.min(3, Math.max(0, Number(poison.tours ?? poison.toursRestants) || 0));
  const portee = cible === 'creatures-adverses' ? 1.25
    : cible === 'toutes-creatures' ? 1.15 : 1;
  return Math.min(4, degats * tours * 0.55 * portee);
}

/**
 * La valeur d'un effet, sur la même échelle que les corps : les points de
 * dégâts, de soin, de bouclier ou de pioche, pondérés par ce qu'ils changent
 * réellement à la table. Une frappe sur *toutes* les créatures adverses vaut
 * plus qu'une frappe sur une seule ; un contresort qui arrête n'importe quelle
 * carte vaut mieux qu'un contresort qui n'arrête qu'un sort.
 */
function valeurEffet(effet = {}) {
  const montant = Number(effet.amount) || 0;
  switch (effet.type) {
    case 'degats': {
      const facteur = effet.cible === 'toutes-creatures' ? 1.9
        : effet.cible === 'toutes-autres' ? 1.4
        : effet.cible === 'sorcier' ? 1
          : 1.25;
      const echo = Number(effet.echo?.amount) || 0;
      // Le gel qui accompagne les dégâts (la Poigne de givre, le Verglas)
      // vaut un retrait de tempo en plus de la blessure ; un gel probabiliste
      // (la Brume du fjord, le Hurlement) se paie à son espérance.
      const chanceGel = Math.min(1, Math.max(0, Number(effet.gelChance) || 0));
      const gel = effet.gel ? 1.5 : chanceGel * 1.5;
      const chanceEtourdissement = Math.min(1, Math.max(0, Number(effet.etourdissementChance) || 0));
      const etourdissement = chanceEtourdissement * 1.8;
      // `etSorcier` : le feu qui déborde de la table jusqu'au visage (le
      // Braisier du souk) se paie au même taux qu'un sort de dégâts direct.
      const exces = effet.etSorcier ? effet.etSorcier * 1.25 : 0;
      const poison = effet.poison ? valeurPoison(effet.poison, effet.cible) : 0;
      return montant * facteur + echo * 0.9 + gel + etourdissement + exces + poison;
    }
    case 'transfert':
      // Le cœur pesé (set Ténèbres) : N PV quittent l'adversaire pour revenir
      // au camp — la valeur d'un dégât direct (1×) plus un demi-soin (0,5×),
      // jamais nommée « dégâts ». La pioche enchaînée (Grande Pesée) paie en plus.
      return montant * 1.5 + (Number(effet.pioche) || 0) * 1.5;
    case 'defausse-adverse':
      // UNE carte arrachée à une main adverse — la victime choisit, donc
      // toujours sa moins utile : valeur d'un tempo lent, plafonnée.
      return 2.4;
    case 'defaussePaquet':
      // Une carte du paquet adverse au cimetière : usure du paquet, et
      // fatigue du mode sans terrains à terme.
      return montant * 0.9;
    case 'soin':
      return montant * 0.5;
    case 'gain-or':
      // Une pièce accélère un achat sans égaler une pioche ; le bonus de pioche
      // éventuel reste valorisé séparément.
      return montant * 0.3 + (Number(effet.pioche) || 0) * 1.5;
    case 'poison':
      return valeurPoison(effet, effet.cible);
    case 'soin-creatures':
      return montant * 0.65;
    case 'pioche':
      // Une pioche tribale garantit une carte du type cherché s'il en reste
      // dans le deck : elle vaut davantage qu'une pioche aveugle, sans valoir
      // un choix libre dans tout le paquet.
      return montant * (effet.tribu ? 2.1 : 1.5);
    case 'payer-vie-pioche':
      return (Number(effet.pioche) || 0) * 1.5 - (Number(effet.amount) || 0) * 0.6;
    case 'pioche-defausse':
      return (Number(effet.pioche) || 0) * 1.2 - (Number(effet.defausse) || 0) * 0.4;
    case 'bouclier':
      // Une parade anti-sort : un sort adverse entier annulé, une seule fois.
      // Sa valeur ne dépend plus du montant imprimé (toujours 1 désormais).
      // `cible: 'soi'` (Salem) vaut la même chose : la parade est garantie
      // sur le corps qui arrive, sans allié à désigner.
      return 2.2 + (effet.donneDefenseur ? 1 : 0);
    case 'bouclier-lumiere':
      return 2.5;
    case 'brouillard':
      // Une attaque entière annulée : la même échelle qu'un bon retrait.
      return 3;
    case 'blocage-force':
      return 1.5;
    case 'arme':
      return (Number(effet.atk) || 0) * 0.8 + (Number(effet.def) || 0) * 0.6 + (effet.coupRapide ? 2 : 0);
    case 'buff': {
      const atk = Number(effet.atk) || 0;
      const def = Number(effet.def) || 0;
      // Un débuff (l'Embuscade) vaut par ce qu'il retire à l'adversaire :
      // ses chiffres comptent en valeur absolue, plus le blocage forcé.
      if (effet.cible === 'creatures-adverses' || atk < 0 || def < 0) {
        return Math.abs(atk) * 0.8 + Math.abs(def) * 0.6 + (effet.blocageForce ? 1 : 0) + 0.5;
      }
      const plein = atk * 0.8 + def * 0.6 + (effet.overkill ? 1.2 : 0)
        + (effet.arriveesAbordage ? 1.5 : 0);
      // Le Grand Débarquement ne renforce que les cales pleines : le renfort
      // ne tient que si la course a déjà pris — rabais pour conditionnel.
      return effet.caleOccupeeSeulement ? plein * 0.7 : plein;
    }
    case 'arrivees-abordage':
      // La Lettre de marque : chaque créature du reste du tour accoste en
      // prenant — lu comme le mot-clé Abordage prêté à toute une vague.
      return 1.5;
    case 'prochaine-arrivee-abordage':
      // Le Pilote de la Carreira : une seule prochaine pose accoste en
      // prenant — une capture d’Abordage, pas davantage.
      return 1.5;
    case 'debuff': {
      // Le venin de la Vipère : les chiffres retirés valent comme un débuff
      // de `buff`, et les interdits de combat ont leur prix — la défense
      // réduite tue, l'attaque volée se remplace, le blocage interdit non.
      const atk = Math.abs(Number(effet.atk) || 0);
      const def = Math.abs(Number(effet.def) || 0);
      return atk * 0.8 + def * 0.6
        + (effet.empecheAttaque ? 1.5 : 0)
        + (effet.empecheBlocage ? 1 : 0);
    }
    case 'silence':
      // Réduit durablement au silence une créature adverse, sans toucher à son équipement.
      return 4;
    case 'empeche-blocage':
      // La lune dévorée de Bakunawa : la défense adverse s'éteint un tour.
      return 1.5;
    case 'donne':
      // Le Faiseur de passage : un mot-clé prêté pour le tour.
      return effet.donne?.infiltration ? 2.5 : (effet.donne?.rapidite ? 0.5 : 0);
    case 'infiltration': {
      // +X/+Y durable si la carte les porte (`atk`/`def`), et le passe-droit
      // Infiltration pour l'échange en cours. Tin Hinan n'accorde ni stats ni
      // passe-droit à elle-même — sa valeur tient dans le +2 du camp.
      const bonus = (Number(effet.atk) || 0) * 0.8 + (Number(effet.def) || 0) * 0.6;
      return bonus + 2;
    }
    case 'choix-zone':
      return effet.destination === 'main' ? 1.5 : 1;
    case 'recyclage':
      // Cimetière → main : la carte recyclée vaut un peu moins qu'une pioche
      // (elle est connue), le choix libre — toute la Liste — un cran au-dessus.
      return effet.cible === 'carte-cimetiere' ? 2 : 1.5;
    case 'reanimation-porteur':
      return 4; // Retour conditionnel, sans l’arme et avec seulement 1 DEF.
    case 'reanimation':
      // Cimetière → table : un corps qui revient, arrivées comprises. C'est
      // une créature entière à crédit, d'où le prix de carte entière.
      return 6;
    case 'heures': {
      // Le compte à rebours du beffroi : l'effet final à crédit, minoré pour
      // l'attente (deux tours en général — le dernier compteur fait sonner).
      const effets = Array.isArray(effet.effetFinal) ? effet.effetFinal : [effet.effetFinal].filter(Boolean);
      return effets.reduce((total, sous) => total + valeurEffet(sous ?? {}), 0) * 0.7;
    }
    case 'destruction-cible':
      return 5;
    case 'destruction-totale':
      return 8; // Nettoyage symétrique : détruit aussi le champ allié.
    case 'destruction-coutmax': {
      // Celui qui juge : détruire les créatures à petit coût est un nettoyage
      // de terrain sélectif, plus faible qu'une destruction totale. La Neige
      // noire y ajoute le gel sur ce qu'elle n'a pas brisé — mais elle balaie
      // toute la table, les siens compris. Une vague qui épargne son propre
      // camp (`creatures-adverses`) vaut un bonus.
      let valeur = 5 + Math.min(2, Number(effet.coutMax) || 0);
      if (effet.cible === 'creatures-adverses') valeur += 1.5;
      if (effet.gel) valeur += 3;
      return valeur;
    }
    case 'exil':
      return 6;
    case 'retour-main':
      // La vague du Léviathan : renvoyer toute la table entière vaut une
      // tempête ; le renvoi ciblé reste un rebond ordinaire.
      return effet.cible === 'toutes-autres' ? 6 : 2;
    case 'degats-tueur':
      // Le Brûlot : 2 dégâts à la créature qui le détruit — une riposte de
      // mort, comptée comme des dégâts ciblés mais conditionnés au combat
      // (protections, boucliers et esquives s'appliquent).
      return montant * 0.9;
    case 'retour-apres-tours': {
      // Le retour d'Anqa : différé et dégressif — deux tours valent 2,5,
      // chaque tour de plus retire 0,375 (quatre tours ≈ 1,75). Le sorcier a
      // le temps de préparer la tombe.
      const tours = Math.max(2, Number(effet.tours) || 2);
      return Math.max(1, 2.5 - (tours - 2) * 0.375);
    }
    case 'contresort':
      return effet.cible === 'carte' ? 3.5 : 2.5;
    case 'destruire-terrain-aleatoire':
      return 2;
    case 'combat':
      return 2;
    case 'jetons': {
      // Un jeton 1/1 vaut un petit corps gratuit ; plusieurs jetons sont
      // comptés individuellement. Les effets qui remplissent le champ ont
      // une valeur moyenne, sans importer le catalogue des modèles.
      const nombre = effet.remplirChamp
        ? 4
        : Math.max(0, Math.floor(Number(effet.nombre) || 1));
      return nombre * (effet.ephemere ? 1.2 : 3.2);
    }
    // Les trois effets nés avec le lot d'équipements du Sable : un mana rendu
    // vaut un peu plus qu'un mana posé (il arrive au moment de l'attaque), une
    // lecture de deck vaut la moitié d'une pioche (le terrain n'est pas
    // garanti), et un compteur de Jitte vaut le mode qu'il paiera.
    case 'sable':
      return montant * 1.2;
    case 'regarder-dessus':
      return 1.5;
    case 'compteurs-arme':
      return montant * 2;
    case 'gel':
      // Le froid qui fige une table : un retrait de tempo par créature prise,
      // et la morsure du souffle (le Géant des banquises y ajoute `degats`).
      return 1.5 + (Number(effet.degats) || 0) * (effet.cible === 'toutes-creatures' ? 1.9 : 1.25);
    case 'destruction-arme':
      // Brise-lame : retirer l'équipement adverse vaut un contre conditionnel,
      // et la carte qu'elle pioche se paie comme une pioche ordinaire.
      return 3 + (Number(effet.pioche) || 0) * 1.5;
    case 'destruction-navire':
      // Le Kraken : une destruction ciblée, mais conditionnée au type Navire —
      // un cran sous l'exil qui prend n'importe quelle cible.
      return 4.5;
    case 'recherche-deck':
      // Le Pilote de la Carreira : un tuteur tribal sans révéler, garanti tant
      // que le paquet contient le type cherché — entre la pioche et le tuteur.
      return 2.5;
    case 'mue-mondiale':
      // La mue du Serpent du monde : les deux camps vident leur main et
      // repiochent — un reset symétrique, lu comme une grosse pioche neutre.
      return (Number(effet.pioche) || 0) * 0.8;
    default:
      return 0;
  }
}

/**
 * La valeur brute d'une carte : ses chiffres, ses capacités, son texte. C'est
 * le « corps » de la carte, avant toute considération de mana — les terrains
 * valent zéro (ils ne se choisissent pas pour leur puissance mais pour le mana
 * qu'ils produisent).
 */
export function valeurCarte(carte) {
  if (!carte || carte.kind === 'terrain') return 0;
  if (carte.kind === 'arme') {
    // Une arme vaut ce qu'elle ajoute à son porteur : les chiffres d'abord,
    // puis le mot-clé donné (aux mêmes prix que sur une créature), puis le
    // déclenché de combat, lu comme un effet de dégâts ordinaire.
    let valeur = 1.3 * (carte.bonus?.atk ?? 0) + (carte.bonus?.def ?? 0);
    if (carte.donne?.envol) valeur += 2.5;
    if (carte.donne?.bouclier) valeur += 1.1;
    if (carte.donne?.infiltration) valeur += 2.5;
    if (carte.donne?.esquive) valeur += 1.5;
    if (carte.donne?.furie) valeur += 0.7 + 0.55 * carte.donne.furie;
    if (carte.donne?.overkill) valeur += 1.2;
    if (carte.donne?.fauchage) valeur += 1.2;
    if (carte.donne?.immunite) valeur += 2;
    // Une protection de couleur permanente (la Jitte d'Amayas) : ni ciblage ni
    // blessure de cette couleur tant que l'arme tient — au prix d'une immunité.
    if (carte.donne?.protection) valeur += 2.5;
    if (carte.donne?.coupRapide) valeur += 2;
    if (carte.donne?.tribut) valeur += 1.6 * carte.donne.tribut;
    // L'Abordage d'arme (le Grappin d'abordage) : la capture à l'attachement,
    // au seuil imprimé — le même prix que le mot-clé sur une créature, saisi
    // au moment où le crochet mord.
    if (Number.isFinite(carte.abordage)) valeur += 1.5;
    // Le Grappin « dynamique » : le seuil suit le coût du porteur augmenté,
    // presque toujours plus haut que l’ancien seuil fixe — un cran au-dessus.
    if (carte.abordageDynamique) valeur += 2;
    // La prime de prise en cale (le Grappin) : un soin conditionnel, une fois
    // par capture — lu comme l'effet de soin qu'il est.
    if (carte.priseEnCale) valeur += valeurEffet(carte.priseEnCale);
    // L'arme qui pose une parade sur son porteur (la Hache de la banquise) :
    // le premier sort adverse qui l'atteint est bloqué, une seule fois — y
    // compris un sort de zone, qui n'épargnera alors que lui. Même prix que
    // la parade donnée par un sort, et jamais deux fois.
    if (carte.donne?.bouclier) valeur += 1.1;
    // Le prix de l'attachement : l'arme qui blesse son porteur vaut moins,
    // d'autant plus que la morsure est profonde.
    if (carte.blessurePorteur) valeur -= 1.2 * carte.blessurePorteur;
    if (carte.declenche?.effet) valeur += valeurEffet(carte.declenche.effet);
    // Les déclencheurs du porteur (lot du Sable,
    // `docs/rpg/14-equipements-du-sable.md`) : ce que l'arme rapporte à
    // CHAQUE attaque vaut davantage que le même effet joué une seule fois —
    // d'où le coefficient. Un jeton appelé au combat vaut son corps.
    if (carte.porteurAttaque) valeur += valeurEffet(carte.porteurAttaque) * 1.5;
    if (carte.porteurBlesseCreature) valeur += valeurEffet(carte.porteurBlesseCreature) * 1.5;
    if (carte.porteurBlesseSorcier) {
      valeur += valeurEffet(carte.porteurBlesseSorcier) * 1.5
        + (carte.porteurBlesseSorcier.type === 'jetons' ? 2.5 : 0);
    }
    if (carte.porteurBlesse) valeur += valeurEffet(carte.porteurBlesse) * 2;
    // Le Licou du chien de sable : deux cartes, payées du porteur.
    if (carte.porteurMeurt) valeur += valeurEffet(carte.porteurMeurt) * 0.8;
    // L'arme vivante se joue la table vide : elle apporte son propre bras.
    if (carte.armeVivante) valeur += 2.5;
    // Un jeton appelé à l'arrivée (le serpent du Bâton) vaut sa frappe d'un
    // tour ; la capacité activée vaut l'option de le rappeler à volonté.
    if (carte.arrivee?.type === 'jetons') valeur += 3;
    if (carte.activation) valeur += 3;
    return valeur;
  }
  if (carte.kind === 'magie') {
    let valeur = valeurEffet(carte.effet ?? {});
    // Un sort qui pioche en plus de son effet (le Courant de retour, la
    // Défection) vaut ce que vaut la carte qu'il ramène.
    if (carte.effet?.pioche) valeur += Number(carte.effet.pioche) * 1.5;
    return valeur;
  }
  if (carte.kind === 'site') {
    const attente = Math.max(1, Number(carte.site?.compteurs) || 1);
    const finale = carte.site?.recompense === 'bimini'
      ? 13 // +3/+3, soin complet, Protection contre les sorts et Tenacité
      : carte.site?.recompense === 'effets'
        ? (carte.site.effets ?? []).reduce((total, effet) => total + valeurEffet(effet), 0)
        : Math.max(0, Number(carte.site?.pioche) || 0) * 1.5;
    // La persistance et l'indestructibilité ont un prix, minoré par l'attente.
    return 2 + finale * Math.max(0.45, 1 - attente * 0.12);
  }
  let valeur = 1.3 * (carte.atk ?? 0) + (carte.def ?? 0);
  if (carte.envol) valeur += 2.5;
  if (carte.infiltration) valeur += 2.5;
  if (carte.coupRapide) valeur += 2;
  // La Traque du Chasseur : +N/+0 contre les seules proies de la course —
  // un tiers de la force brute, elle ne frappe pas à tous les combats.
  if (carte.traquePirates) valeur += 0.4 * carte.traquePirates;
  // Défenseur attire les attaques adverses accessibles.
  if (carte.defenseur || carte.prioriteAttaqueRapide) valeur += 1;
  // Une créature qui ne peut pas attaquer garde sa force en blocage, mais
  // ne menace jamais directement le sorcier adverse.
  if (carte.nePeutPasAttaquer) valeur -= 0.5 * Math.max(0, Number(carte.atk) || 0);
  if (carte.rapidite) valeur += 0.5;
  if (carte.esquive) valeur += 1.5;
  // Contre-attaque : chaque coup porté contre elle se paie — une épine dans
  // le jeu agressif, qui décourage l’Attaque ciblée et les sorts ciblés.
  if (carte.contreAttaque) valeur += 2;
  if (carte.protection) valeur += 1.5;
  // Protection permanente historique, ou parade imprimée à usage unique.
  if (carte.protectionSorts) valeur += 1.2;
  if (carte.bouclierInitial) valeur += 1.1;
  // Une productrice de mana (Tiziri) : un terrain sur pattes, qui coûte une
  // créature et s'engage — le prix d'un demi-terrain plus la flexibilité.
  if (carte.manaEngagement) valeur += 1.5 * (Number(carte.manaEngagement.amount) || 1);
  // Le Furtif (l'Ifrit furtif) se consume à la fin du tour : une frappe
  // éphémère, son corps ne tient pas la table — escompte d'obsolescence.
  if (carte.furtif) valeur -= 0.8;
  if (carte.furie) valeur += 0.7 + 0.55 * carte.furie;
  // Croissance permanente, mais conditionnée à la survie d'un combat contre
  // une créature : un peu moins qu'un +1/+1 déjà acquis à la pose.
  if (carte.croissanceSurvieCombat) {
    const croissance = carte.croissanceSurvieCombat;
    valeur += (Number(croissance.atk) || 0) * 0.8 + (Number(croissance.def) || 0) * 0.8;
  }
  if (carte.regeneration) valeur += 0.8 * carte.regeneration;
  if (carte.natureSauvage) valeur += 1.4;
  if (carte.overkill) valeur += 1.5;
  if (carte.fauchage) valeur += 1.5;
  // Les mots-clés que la Furie prête (le Maître du marteau) ne comptent que
  // sous la Furie : une fraction de leur prix imprimé.
  if (carte.furieGains?.overkill) valeur += 0.8;
  if (carte.furieGains?.envol) valeur += 1.1;
  if (carte.furieGains?.poison && !carte.poison) valeur += 0.6;
  if (carte.furieGains?.degradation && !carte.degradation) valeur += 0.8;
  if (carte.resonance) valeur += 2 + 2 * carte.resonance;
  // Compagnie : un renfort qui monte avec la tribu présente — deux frères
  // d'armes valent déjà +2/+2, mais la table peut les reprendre : même prix
  // qu'une Aura, un cran au-dessus parce qu'il grandit avec le deck.
  if (carte.compagnie) valeur += 2;
  if (carte.honneur) valeur += carte.honneur;
  if (carte.combat) valeur += 2;
  // Une Aura ne touche plus que les deux créatures adjacentes : elle vaut
  // moins qu'un renfort de camp entier, mais plus qu'un simple mot-clé.
  if (carte.aura) valeur += 1.8;
  // Bannière : chaque attaque d'un Samouraï du camp laisse un +X/+X définitif
  // à l'attaquant — un renfort récurrent, un cran au-dessus d'une aura fixe.
  if (carte.banniere) valeur += 3;
  // Butin (le set Sable) : chaque contact avec le sorcier adverse fait
  // piocher puis défausser — une carte qui creuse, jouée à chaque attaque.
  if (carte.butin) valeur += 1.2;
  // Poison : deux pertes de PV si la piqûre touche une créature qui survit ;
  // moins qu'un effet garanti à l'arrivée, mais mieux qu'une simple 1/2.
  if (carte.poison) valeur += 1.2;
  if (carte.degradation) valeur += 1.6;
  // Tribut (set Ténèbres) : chaque contact avec le sorcier adverse transfère
  // des PV — pesé au même rythme que le Butin, un peu en dessous.
  if (carte.tribut) valeur += 0.9 * carte.tribut;
  // Abordage (set Lettres de Marque) : la capture à L'ARRIVÉE — un retrait de
  // table garanti à la pose, qu'un exil ou un renvoi peut défaire, entre le
  // Butin et l'Envol.
  if (carte.abordage) valeur += 1.5;
  // La Malédiction (La Barbe Noire) : un -2/-0 permanent à TOUT le camp
  // adverse vaut plus qu'une Aura de voisinage, mais reste un effet de
  // présence que le camp d'en face peut faire tomber.
  if (carte.malediction) valeur += 1 + Math.max(0, Number(carte.malediction.atk) || 0) * 0.9;
  // L'insaisissable (La Barbe Noire) : la cale adverse ne la prend jamais —
  // une rébellion permanente contre la signature du set d'en face.
  if (carte.insaisissable) valeur += 1;
  // Cargaison (set Lettres de Marque) : l'assurance du convoi — la pioche ne
  // joue qu'à la mort ou à la prise, donc sous le prix d'une pioche sèche.
  if (carte.cargaison) valeur += 0.9 * carte.cargaison;
  // Le déclencheur de prise (le Négociant) : une carte par créature mise en
  // cale, des deux côtés de la mer — un rendement incertain, un prix modéré.
  if (carte.declenchePrise) valeur += 1.2 * carte.declenchePrise;
  if (carte.arrivee) valeur += valeurEffet(carte.arrivee);
  // L'effet de destruction n'arrive que si la créature tombe : compté, mais
  // à 80 % — la mort n'est pas une garantie, et certaines tombent trop tard.
  if (carte.destruction) valeur += valeurEffet(carte.destruction) * 0.8;
  if (carte.activation) valeur += valeurEffet(carte.activation.effet) + 1;
  return valeur;
}

/**
 * La puissance d'une carte : son palier de rareté d'abord (×10, pour qu'aucune
 * carte d'un palier ne puisse dépasser une carte du palier supérieur), puis sa
 * valeur rapportée à son mana — le rendement. Une carte à 1 mana qui rend 4
 * vaut mieux qu'une carte à 6 manas qui rend 14 : la première se joue plus tôt
 * et laisse du mana pour la suite.
 */
export function puissanceCarte(carte) {
  if (!carte || carte.kind === 'terrain') return 0;
  // Un Prix en PV (set Ténèbres) alourdit le vrai coût : à rendement égal,
  // une carte qui se paie en vie vaut moins qu'une carte au mana seul.
  const cout = Math.max(1.5, (carte.cost == null ? 1.5 : Number(carte.cost) || 1) + (Number(carte.prixPv) || 0) * 0.6);
  return rangRarete(carte) * 10 + valeurCarte(carte) / cout;
}

/**
 * Le comparateur des decks : le palier d'abord, la puissance ensuite, puis le
 * mana le plus bas (à puissance égale, la carte la plus jouable d'abord), et
 * l'identifiant pour que deux cartes ex æquo gardent toujours le même ordre —
 * une recette doit rendre exactement la même liste à chaque exécution.
 */
export function comparerCartesParPuissance(a, b) {
  return rangRarete(b) - rangRarete(a)
    || puissanceCarte(b) - puissanceCarte(a)
    || (a?.cost ?? Infinity) - (b?.cost ?? Infinity)
    || String(a?.id).localeCompare(String(b?.id));
}
