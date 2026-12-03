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
 * ses frères bergers), une Eau, un Sable, une Neige, une Ténèbres. Rien ne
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
    id: 'cyclope-berger', name: 'Cyclope berger',
    element: 'braise', cost: 3, atk: 4, def: 5, rarity: 'inhabituelle',
    typeLine: 'Créature — Géant · Cyclope',
    overkill: true,
    text: ECRASEMENT,
    flavor: 'Il a troqué le bâton de berger contre une lame de braise.',
  }),
  carte({
    id: 'polypheme-le-cyclope', name: 'Polyphème, le Cyclope',
    element: 'braise', cost: 7, atk: 9, def: 8, rarity: 'mythique',
    typeLine: 'Créature légendaire — Géant · Cyclope',
    overkill: true,
    // Le pan de falaise : le même geste que la Sentinelle des sables, sans
    // condition — le Cyclope ne vise pas, il décroche.
    arrivee: { type: 'degats', amount: 3, cible: 'creature' },
    text: `${ECRASEMENT} Quand Polyphème arrive : il décroche un pan de falaise — il inflige 3 dégâts à une créature adverse ciblée.`,
    flavor: '« Personne ne m’a crevé l’œil. » Le nom lui a coûté la vue.',
  }),
  carte({
    id: 'antiphates-roi-des-lestrygons', name: 'Antiphatès, roi des Lestrygons',
    element: 'eau', cost: 6, atk: 7, def: 7, rarity: 'mythique',
    typeLine: 'Créature légendaire — Géant · Lestrygon',
    overkill: true,
    // La pluie de rocs sur la flotte : la coque visée repart au large, comme
    // le renvoi du Cavalier sans nom — coût 4 ou moins, puis une carte piochée.
    arrivee: { type: 'retour-main', cible: 'creature', coutMax: 4, pioche: 1 },
    text: `${ECRASEMENT} Quand Antiphatès arrive : les rocs pleuvent sur la flotte — renvoyez une créature adverse ciblée de coût 4 ou moins dans la main de son propriétaire, puis piochez une carte. ${RENVOI_OR}`,
    flavor: 'Onze coques sur douze ne sont pas reparties du port de Lamos.',
  }),
  carte({
    id: 'lestrygon-lanceur-de-rocs', name: 'Lestrygon lanceur de rocs',
    element: 'sable', cost: 4, atk: 5, def: 5, rarity: 'rare',
    typeLine: 'Créature — Géant · Lestrygon',
    distance: true,
    overkill: true,
    text: `À distance. ${ECRASEMENT}`,
    flavor: 'Les pyramides montent, et les flottes descendent.',
  }),
  carte({
    id: 'lestrygon-des-brumes', name: 'Lestrygon des brumes',
    element: 'neige', cost: 5, atk: 5, def: 8, rarity: 'rare',
    typeLine: 'Créature — Géant · Lestrygon',
    defenseur: true,
    // Le port de Lamos n'a qu'une bouche : il la garde, et son souffle fige.
    arrivee: { type: 'gel', cible: 'creature' },
    text: 'Défenseur. À son arrivée : gelez une créature adverse ciblée ; elle ne peut ni attaquer ni bloquer jusqu’à la fin de son prochain tour.',
    flavor: 'La brume du port n’a qu’une bouche, et c’est lui qui la garde.',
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
