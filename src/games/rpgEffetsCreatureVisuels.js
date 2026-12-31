/** Vocabulaire décoratif, sans dépendance au moteur ni aux règles de ciblage.
 * Les signatures déjà spécifiques (Archonte, Salve, soins, stats, retours)
 * restent prioritaires. Les anciennes sauvegardes gardent leur `variante`. */
const ELEMENTS = Object.freeze({ braise: 'feu', neige: 'tempete', eau: 'vague', sable: 'sable', tenebres: 'ombre' });
const EFFETS = Object.freeze({
  poison: 'poison',
  'destruction-site-legendaire': 'ruine', 'destruction-cible': 'ruine', 'destruction-coutmax': 'ruine', 'destruction-totale': 'ruine',
  'destruction-arme': 'bris', 'equiper-cimetiere': 'forge',
  'exil-cimetiere-adverse': 'exil', exil: 'exil', 'exil-temporaire': 'exil',
  bouclier: 'egide', 'bouclier-tour': 'egide', 'bouclier-lumiere': 'egide',
  combat: 'duel', 'combat-cible': 'duel', 'gain-or': 'or',
  etourdissement: 'entrave', transfert: 'drain', 'souffle-drain': 'drain',
  'prochaine-arrivee-abordage': 'traque',
  pioche: 'plume', 'pioche-defausse': 'plume', 'defausse-adverse': 'defausse', defaussePaquet: 'defausse',
  'soin-creatures': 'soin', soin: 'soin', 'soin-tout': 'soin',
  buff: 'bonus-stats', 'buff-allies-tour': 'bonus-stats', debuff: 'malus-stats',
  reanimation: 'reanimation', 'renfort-choisi': 'portail-jeton', 'renfort-ascension': 'portail-jeton', jetons: 'portail-jeton',
  'retour-main': 'renvoi', 'renvoi-main': 'renvoi', 'retour-apres-tours': 'renvoi',
  contresort: 'contre', 'redirection-attaque': 'interception',
});
export const RPG_SIGNATURES_CREATURE_NOUVELLES = Object.freeze([
  'feu', 'tempete', 'vague', 'sable', 'ombre', 'poison', 'egide', 'plume', 'defausse',
  'ruine', 'bris', 'exil', 'renfort', 'forge', 'duel', 'entrave', 'drain', 'traque', 'or', 'interception',
]);

export function rpgAnimationEffetCreature(carte) {
  if (!carte?.activation) return null;
  if (carte.id === 'archonte-du-sablier-noir') return 'orbe-chaos';
  if (carte.activation.effet?.etourdissement) return 'entrave';
  if (carte.id === 'archere-viking-du-givre') return 'fleches-glace';
  return EFFETS[carte.activation.effet?.type] ?? ELEMENTS[carte.element] ?? 'sable';
}

/** Le contexte du signal prime sur la capacité imprimée : un lanceur de
 * dégâts peut émettre un soin secondaire ; un réanimé peut avoir sa propre
 * capacité différente. Ne jamais changer la signature de ces événements. */
export function rpgDetailsVisuelsCreature(carte, variante) {
  const preserves = ['foudre', 'interception', 'or', 'orbe-chaos', 'fleches-glace', 'poison', 'soin', 'renvoi', 'reanimation', 'bonus-stats', 'malus-stats', 'contre', 'portail-jeton'];
  const signature = preserves.includes(variante) ? variante
    : carte?.activation ? rpgAnimationEffetCreature(carte) : variante;
  return { effetVisuel: signature, ...(carte?.element && ELEMENTS[carte.element] ? { elementVisuel: carte.element } : {}) };
}

export function rpgTransmettreDetailsVisuels(event) {
  return { ...(event.effetVisuel ? { effetVisuel: event.effetVisuel } : {}),
    ...(event.elementVisuel ? { elementVisuel: event.elementVisuel } : {}) };
}
