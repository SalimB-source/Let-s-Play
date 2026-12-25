/**
 * Les enquêtes des tours : une énigme posée à l'entrée, un indice arraché à
 * chaque gardien battu, et un choix au sommet dont l'histoire se souvient.
 *
 * Du récit seulement : rien ici ne change un duel, un deck, un gain ou un
 * verrou. Une tour absente de ce registre garde sa chronique habituelle.
 * `personnage` renvoie au registre des figures (`rpgStoryCast.js`).
 */
const geler = (valeur) => {
  if (valeur && typeof valeur === 'object') { Object.values(valeur).forEach(geler); Object.freeze(valeur); }
  return valeur;
};

export const RPG_ENQUETES_TOURS = geler({
  'tour-du-souk': {
    question: 'Pourquoi cette caisse revient-elle toujours au Souk ?',
    decor: 'souk',
    boss: 'L’Ogre des dettes',
    gardiens: {
      'souk-1': {
        personnage: 'marchand',
        avant: [
          { interlocuteur: 'Le Marchand de sable', texte: 'Approchez ! J’ai du sable, du bois, et une caisse qui n’arrive jamais.' },
          { interlocuteur: 'Vous', texte: 'C’est elle que je viens voir.' },
          { interlocuteur: 'Le Marchand de sable', texte: 'Alors payez d’avance. En duel.' },
        ],
        battu: 'D’accord, d’accord ! Je vends cette caisse chaque matin. Chaque soir, elle revient. Pourquoi m’en plaindre ?',
        indice: 'Le Marchand revend la même caisse chaque jour, et il se tait.',
      },
      'souk-2': {
        personnage: 'amani',
        avant: [
          { interlocuteur: 'La Gardienne des ksour', texte: 'Aucune caisse ne passe ma porte sans papier.' },
          { interlocuteur: 'Vous', texte: 'Et celle qui tourne en rond ?' },
          { interlocuteur: 'La Gardienne des ksour', texte: 'Elle a un papier. C’est bien ce qui m’inquiète.' },
        ],
        battu: 'Tenez, lisez. C’est le sceau de la Reine. Elle sait que la caisse revient.',
        indice: 'Le papier de la caisse porte le sceau de la Reine des étals.',
      },
      'souk-3': {
        personnage: 'djinn-souk',
        avant: [
          { interlocuteur: 'Le Djinn du tournant', texte: 'Tu sens cette odeur ? Du poivre, du safran… et de la peur.' },
          { interlocuteur: 'Vous', texte: 'Qui a peur ?' },
          { interlocuteur: 'Le Djinn du tournant', texte: 'Tout le Souk. Même la Reine. Surtout la Reine.' },
        ],
        battu: 'Assez ! La Reine doit de l’or à l’Ogre des dettes. Ici, personne ne dit ce nom tout haut.',
        indice: 'La Reine doit de l’or à l’Ogre des dettes.',
      },
      'souk-4': {
        personnage: 'reine-etals',
        avant: [
          { interlocuteur: 'Vous', texte: 'Vous saviez que cette route tournait en rond.' },
          { interlocuteur: 'La Reine des étals', texte: 'Depuis le premier jour. Chaque passage de la caisse paie une part de ma dette.' },
          { interlocuteur: 'L’Ogre des dettes', texte: 'Encore une part, ma Reine. Encore une.', ombre: true },
          { interlocuteur: 'La Reine des étals', texte: 'Il entend tout. S’il se lève pendant le duel, je ne pourrai pas le retenir.' },
        ],
        battu: 'C’est fini. Approchez, cartographe. Je vous dois la vérité.',
        indice: 'Chaque passage de la caisse payait l’Ogre. La Reine a gardé le silence.',
      },
    },
    choix: {
      question: 'Que faire du secret de la Reine ?',
      options: [
        {
          id: 'denoncer',
          titre: 'Dire la vérité au Souk',
          consequence: 'Les voyageurs seront prévenus. La Reine ne l’oubliera pas.',
          epilogue: 'Vous lisez le registre à voix haute. Les étals se taisent. Puis les voyageurs approchent, un par un, pour y chercher un nom. La Reine vous tend la carte du désert sans vous regarder.',
        },
        {
          id: 'taire',
          titre: 'Garder son secret',
          consequence: 'La Reine vous devra une faveur. La route restera dangereuse.',
          epilogue: 'Vous refermez le registre. La Reine glisse la carte du désert dans votre main. « Je paie toujours mes dettes, cartographe. » Dehors, la caisse repart déjà.',
        },
      ],
    },
    // Ce que le choix change plus loin : une réplique de plus dans ces scènes.
    echos: {
      'atlas-03-entree': {
        denoncer: { interlocuteur: 'Le Dernier Fennec', texte: 'On parle de toi sur les pistes. Deux caravanes ont fait demi-tour à temps, grâce au registre du Souk.' },
        taire: { interlocuteur: 'Le Dernier Fennec', texte: 'Une caravane s’est perdue hier sur la route du Souk. Personne ne l’avait prévenue.' },
      },
      'atlas-12-entree': {
        denoncer: { interlocuteur: 'La Reine des étals', texte: 'Vous m’avez coûté ma couronne. Mais on peut croire vos cartes. Le Souk vous suivra.' },
        taire: { interlocuteur: 'La Reine des étals', texte: 'Vous avez gardé mon secret, alors le Souk vous soutiendra. Mais que cachez-vous d’autre ?' },
      },
    },
    epilogueFinal: {
      denoncer: 'Au Souk, un registre ouvert à tous signale désormais les routes dangereuses.',
      taire: 'Au Souk, la Reine a fini de payer sa dette. Elle n’a jamais dit combien de voyageurs manquaient.',
    },
  },
});

export function enqueteDeTour(tourId) {
  return Object.hasOwn(RPG_ENQUETES_TOURS, tourId) ? RPG_ENQUETES_TOURS[tourId] : null;
}

const GARDIENS = new Map(Object.values(RPG_ENQUETES_TOURS)
  .flatMap((enquete) => Object.entries(enquete.gardiens).map(([etageId, gardien]) => [etageId, { ...gardien, decor: enquete.decor }])));

export function gardienDeLEnquete(etageId) {
  return GARDIENS.get(etageId) ?? null;
}

/** Les indices de la tour, dans l'ordre ; `trouve` suit les étages vaincus. */
export function indicesDeTour(tourId, etagesVaincus = []) {
  const enquete = enqueteDeTour(tourId);
  if (!enquete) return [];
  return Object.entries(enquete.gardiens).map(([etageId, { indice }]) => ({ etageId, indice, trouve: etagesVaincus.includes(etageId) }));
}

/** Tous les gardiens sont battus et la question du sommet est sans réponse. */
export function tourAttendChoix(tourId, progression) {
  const indices = indicesDeTour(tourId, progression?.etagesVaincus);
  return indices.length > 0 && indices.every((indice) => indice.trouve) && !progression?.recitConquete?.choixTours?.[tourId];
}

export function optionDuChoixTour(tourId, optionId) {
  return enqueteDeTour(tourId)?.choix.options.find((option) => option.id === optionId) ?? null;
}

/** Les répliques que les choix passés ajoutent à cette scène. */
export function echosDeScene(sceneId, choixTours = {}) {
  return Object.entries(RPG_ENQUETES_TOURS)
    .map(([tourId, enquete]) => enquete.echos[sceneId]?.[choixTours?.[tourId]])
    .filter(Boolean);
}

/** L'épilogue de Conquête, prolongé par les choix faits dans les tours. */
export function epilogueAvecChoix(epilogue, choixTours = {}) {
  return [epilogue, ...Object.entries(RPG_ENQUETES_TOURS)
    .map(([tourId, enquete]) => enquete.epilogueFinal[choixTours?.[tourId]])
    .filter(Boolean)].join('\n\n');
}
