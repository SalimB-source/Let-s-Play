/**
 * Le Chant des Géants — cycle de géants guerriers réparti sur les cinq couleurs.
 *
 * Inspiration : *L'Odyssée* de Christopher Nolan (2026) — les deux peuples de
 * géants du voyage d'Ulysse. **Polyphème**, le Cyclope de la grotte, qu'un
 * pieu d'olivier allumé prive de son œil unique ; et les **Lestrygons**
 * d'Antiphatès, qui du haut de leurs falaises écrasent la flotte à coups de
 * rocs — onze coques sur douze ne repartent pas du port de Lamos.
 *
 * Identité de jeu : **Écrasement** (`overkill`). Un géant ne frappe pas une
 * ligne, il l'enfonce : l'excédent de ses dégâts de combat traverse les
 * bloqueurs vaincus et atteint le sorcier adverse. Chaque carte du cycle y
 * ajoute un moment du voyage — le rocher décroché de la falaise, la coque
 * renvoyée au large, le souffle qui gèle, la malédiction criée dans le noir.
 *
 * Leur signature, c'est le corps : **beaucoup de vie et une force de
 * destruction**. Chaque géant est une masse — une attaque et une défense
 * élevées pour son coût — qui tient la table et la brise.
 *
 * Le cycle est **éparpillé sur les cinq couleurs** : deux Braise (le Cyclope et
 * ses frères bergers), une Eau, un Sable, une Neige, une Ténèbres, puis un gardien hybride
 * Sable / Ténèbres en armure. Rien ne
 * dépend d'une autre carte du set : chaque géant se joue seul.
 */

export const RPG_GEANTS_ODYSSEE_SET_ID = 'chant-des-geants';

/** La phrase d'Écrasement, écrite une fois pour que le cycle reste identique. */
const ECRASEMENT = 'Overkill — L’excédent de ses dégâts de combat traverse les bloqueurs vaincus et atteint le sorcier adverse.';

/** Le renvoi en main rembourse son propriétaire : la règle est rappelée. */
const RENVOI_OR = 'Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.';

const carte = (definition) => ({
  ...definition,
  kind: 'creature',
  set: RPG_GEANTS_ODYSSEE_SET_ID,
  art: definition.art ?? definition.id,
});

export const RPG_GEANTS_ODYSSEE_CREATURES = [
  carte({
    id: 'lestrygon-en-armure', name: 'Lestrygon en armure',
    element: 'sable', colors: ['sable', 'tenebres'], colorCost: { sable: 1, tenebres: 1 },
    cost: 8, atk: 3, def: 8, rarity: 'mythique',
    typeLine: 'Créature — Géant · Lestrygon',
    defenseur: true, contreAttaque: true, fauchage: true,
    text: 'Défenseur. Contre-attaque. Fauchage.',
    flavor: 'Sous le bronze et les racines, sa garde traverse les siècles.',
  }),
  carte({
    id: 'cyclope-berger', name: 'Cyclope berger',
    element: 'braise', cost: 4, atk: 4, def: 5, rarity: 'inhabituelle',
    typeLine: 'Créature — Géant · Cyclope',
    overkill: true,
    activation: {
      nom: 'Lancer de mouton',
      cible: 'creature-adverse',
      effet: { type: 'degats', amount: 3, cible: 'creature', adversaireSeulement: true, distanceSeulement: true, atteintFond: true },
    },
    text: `${ECRASEMENT} Effet activé — Inflige 3 dégâts à une créature adverse À distance ciblée dans sa zone d’attaque, y compris derrière le front.`,
    flavor: 'Il a troqué le bâton de berger contre une lame de braise.',
  }),
  carte({
    id: 'polypheme-le-cyclope', name: 'Polyphème, le Cyclope',
    element: 'braise', cost: 8, atk: 9, def: 8, rarity: 'mythique',
    typeLine: 'Créature légendaire — Géant · Cyclope',
    overkill: true,
    arrivee: { type: 'degats-colonne', amount: 3 },
    text: `${ECRASEMENT} Quand Polyphème arrive : il inflige 3 dégâts aux créatures adverses sur sa colonne.`,
    flavor: '« Personne ne m’a crevé l’œil. » Le nom lui a coûté la vue.',
  }),
  carte({
    id: 'antiphates-roi-des-lestrygons', name: 'Antiphatès, roi des Lestrygons',
    element: 'eau', cost: 6, atk: 7, def: 7, rarity: 'mythique',
    typeLine: 'Créature légendaire — Géant · Lestrygon',
    fauchage: true,
    // La pluie de rocs sur la flotte : la coque visée repart au large, comme
    // le renvoi du Cavalier sans nom — coût 4 ou moins, puis une carte piochée.
    arrivee: { type: 'retour-main', cible: 'creature', coutMax: 4, pioche: 1 },
    text: `Fauchage. Quand Antiphatès arrive : les rocs pleuvent sur la flotte — renvoyez une créature adverse ciblée de coût 4 ou moins dans la main de son propriétaire, puis piochez une carte. ${RENVOI_OR}`,
    flavor: 'Onze coques sur douze ne sont pas reparties du port de Lamos.',
  }),
  carte({
    id: 'lestrygon-lanceur-de-rocs', name: 'Lestrygon lanceur de rocs',
    element: 'sable', cost: 4, atk: 4, def: 2, rarity: 'rare',
    typeLine: 'Créature — Géant · Lestrygon',
    distance: true, defenseur: true,
    arrivee: { type: 'detruire-site-legendaire' },
    text: 'À distance. Défenseur. À son arrivée : détruit un site légendaire adverse.',
    flavor: 'Les pyramides montent, et les monuments ennemis s’effondrent.',
  }),
  carte({
    id: 'lestrygon-des-brumes', name: 'Lestrygon des brumes',
    element: 'neige', cost: 5, atk: 5, def: 8, rarity: 'rare',
    typeLine: 'Créature — Géant · Lestrygon',
    defenseur: true,
    finTour: { type: 'degats-autour', amount: 2 },
    text: 'Défenseur. À la fin de votre tour : inflige 2 dégâts à chaque créature adjacente (alliée et adverse).',
    flavor: 'La brume du port n’a qu’une bouche, et quiconque s’en approche brûle de froid.',
  }),
  carte({
    id: 'polypheme-l-aveugle', name: 'Polyphème l’aveuglé',
    element: 'tenebres', cost: 5, atk: 6, def: 6, rarity: 'rare',
    typeLine: 'Créature légendaire — Géant · Cyclope',
    overkill: true,
    malediction: { atk: 1, def: 0 },
    text: `Malédiction 1 — Les créatures adverses perdent 1 ATK tant que Polyphème l’aveuglé est en jeu. ${ECRASEMENT}`,
    flavor: 'Il tâtonne dans le noir et maudit un nom qu’on ne lui a pas donné.',
  }),
];

export default RPG_GEANTS_ODYSSEE_CREATURES;
