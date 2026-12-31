import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  RPG_ART_PROVISOIRE,
  cardArtId,
  cardById,
  cardColors,
  rpgValiderDeck,
} from '../src/games/rpgCards.js';
import { RPG_NIVEAUX_IA, RPG_STYLES_IA } from '../src/games/rpgAI.js';
import {
  chargerProgressionHistoire,
  etageEstDebloque,
  etageEstVaincu,
  marquerEtageVaincu,
  normaliserProgressionHistoire,
  progressionHistoireVide,
  reinitialiserProgressionHistoire,
  resumeTourHistoire,
  RPG_STORY_STORAGE_KEY,
  sauverProgressionHistoire,
  tourEstDebloquee,
} from '../src/games/rpgStory.js';
import {
  deckHistoire,
  etageHistoireParId,
  etagePrecedent,
  prochainEtage,
  RPG_CONQUETE_TOURS,
  RPG_STORY_DECKS,
  RPG_STORY_TOURS,
  tourHistoireParId,
  tousLesEtages,
} from '../src/games/rpgStoryTours.js';
import { RPG_STORY_CAMPAIGN_MINIATURE } from '../src/games/rpgStoryScenes.js';
import { RPG_RECETTES_HISTOIRE } from '../src/games/rpgDeckRecipes.js';

// ── Données des tours ───────────────────────────────────────────────────────

test('chaque deck de campagne est un deck valide de 30 cartes', () => {
  for (const [deckId, cartes] of Object.entries(RPG_STORY_DECKS)) {
    const validation = rpgValiderDeck(cartes);
    assert.equal(validation.ok, true, `deck ${deckId} : ${validation.raison}`);
    assert.equal(deckHistoire(deckId), cartes);
  }
  assert.equal(deckHistoire('deck-inconnu'), null);
});

test('les decks de campagne ne contiennent plus de terrain ni de variante', () => {
  for (const [deckId, cartes] of Object.entries(RPG_STORY_DECKS)) {
    assert.equal(cartes.length, 30, deckId);
    assert.ok(cartes.every((id) => cardById(id)?.kind !== 'terrain'), deckId);
  }
});

test('les cartes retirées du jeu ne subsistent dans aucun deck de campagne', () => {
  // Rafale du minaret, Sentence de la Liste et Fureur du souk ont quitté le
  // catalogue : la campagne, qui compose ses propres listes, ne doit plus les
  // jouer.
  for (const [deckId, cartes] of Object.entries(RPG_STORY_DECKS)) {
    for (const idRetire of ['rafale-du-minaret', 'sentence-de-la-liste', 'fureur-du-souk']) {
      assert.equal(cartes.includes(idRetire), false, `${idRetire} a quitté le deck ${deckId}`);
    }
  }
});

test('les étages ont identifiants uniques, profils IA et puissances lisibles', () => {
  const vus = new Set();
  for (const { tour, etage } of tousLesEtages()) {
    assert.ok(!vus.has(etage.id), `identifiant dupliqué : ${etage.id}`);
    vus.add(etage.id);
    assert.equal(typeof etage.nom, 'string');
    assert.ok(etage.nom.length > 0, `${etage.id} : nom vide`);
    assert.ok(RPG_STORY_DECKS[etage.deck], `${etage.id} : deck inconnu ${etage.deck}`);
    assert.ok(Number.isInteger(etage.puissance) && etage.puissance >= 0, `${etage.id} : puissance invalide`);
    assert.ok(RPG_NIVEAUX_IA.includes(etage.ia.niveau), `${etage.id} : niveau IA inconnu`);
    assert.ok(RPG_STYLES_IA.includes(etage.ia.style), `${etage.id} : style IA inconnu`);
    assert.equal(etageHistoireParId(etage.id).tour.id, tour.id);
  }
  assert.ok(vus.size >= 9, 'la campagne compte au moins neuf étages');
});

test('la Tour du Fjord affronte les Vikings neige/eau à chaque étage', () => {
  const tour = tourHistoireParId('tour-du-fjord');
  assert.ok(tour, 'la Tour du Fjord fait partie de la campagne');
  assert.match(tour.resume, /glace|hiver|fjord/i, 'son résumé annonce le froid');
  assert.ok(tour.etages.length >= 3, 'la tour a ses étages');

  for (const etage of tour.etages) {
    const deck = deckHistoire(etage.deck);
    const validation = rpgValiderDeck(deck);
    assert.equal(validation.ok, true, `${etage.id} : ${validation.raison}`);
    assert.equal(validation.terrains, deck.filter((id) => cardById(id)?.kind === 'terrain').length,
      `${etage.id} pose ses terrains Neige, variantes comprises`);
    for (const id of new Set(deck)) {
      assert.ok(cardColors(cardById(id)).every((couleur) => ['neige', 'eau'].includes(couleur)),
        `${etage.id} reste neige/eau (${id} fait exception)`);
    }
  }

  // La difficulté monte d'étage en étage, et le sommet est le boss.
  const puissances = tour.etages.map((etage) => etage.puissance);
  assert.deepEqual(puissances, [...puissances].sort((a, b) => a - b), 'les étages montent en puissance');
  assert.equal(tour.etages.at(-1).ia.niveau, 'veilleur', 'le sommet se joue contre un Veilleur');

  // Le boss réunit les figures du Nord — sans jamais les appeler dieux.
  const boss = deckHistoire(tour.etages.at(-1).deck);
  assert.ok(boss.includes('eirik-du-premier-serment') && boss.includes('valkyrie-au-corbeau'),
    'le deck Viking relie Eirik à la Valkyrie');
  for (const id of new Set(boss)) {
    const carte = cardById(id);
    assert.doesNotMatch(`${carte.name} ${carte.text ?? ''} ${carte.flavor ?? ''}`, /\bdieu(x)?\b/i,
      `${id} ne nomme pas de divinité`);
  }

  // Chaque sorcier de la campagne qui porte un portrait le voit livré avec le jeu.
  for (const { etage } of tousLesEtages()) {
    if (!etage.avatar) continue;
    const carte = cardById(etage.avatar);
    assert.ok(carte, `${etage.id} : l’avatar ${etage.avatar} est une carte du catalogue`);
    assert.ok(!RPG_ART_PROVISOIRE.includes(etage.avatar),
      `${etage.id} : le portrait ${etage.avatar} est une peinture définitive`);
    assert.ok(existsSync(fileURLToPath(new URL(`../public/cards/${cardArtId(carte)}.jpg`, import.meta.url))),
      `${etage.id} : le portrait ${etage.avatar} est livré dans public/cards/`);
  }
});

test('la Tour du Soleil rouge joue les Samouraïs neige/braise', () => {
  const tour = tourHistoireParId('tour-du-soleil-rouge');
  assert.ok(tour, 'la Tour du Soleil rouge fait partie de la campagne');
  assert.match(tour.resume, /soleil|samouraï|ardent|écarlate/i);
  assert.ok(tour.etages.length >= 4);

  for (const etage of tour.etages) {
    const deck = deckHistoire(etage.deck);
    const validation = rpgValiderDeck(deck);
    assert.equal(validation.ok, true, `${etage.id} : ${validation.raison}`);
    for (const id of new Set(deck)) {
      assert.ok(cardColors(cardById(id)).every((couleur) => ['neige', 'braise'].includes(couleur)),
        `${etage.id} reste neige/braise (${id} fait exception)`);
    }
  }

  const puissances = tour.etages.map((etage) => etage.puissance);
  assert.deepEqual(puissances, [...puissances].sort((a, b) => a - b));
  assert.equal(tour.etages.at(-1).ia.niveau, 'veilleur');

  const boss = deckHistoire(tour.etages.at(-1).deck);
  assert.ok(boss.includes('samourai-du-torii') && boss.includes('onna-musha-des-cendres'));
});

test('la Tour de la Nécropole joue les Tombes neige/ténèbres', () => {
  const tour = tourHistoireParId('tour-de-la-necropole');
  assert.ok(tour, 'la Tour de la Nécropole fait partie de la campagne');
  assert.match(tour.resume, /nécropole|ténèbres|prix|tribut|lin/i);
  assert.ok(tour.etages.length >= 4);

  for (const etage of tour.etages) {
    const deck = deckHistoire(etage.deck);
    const validation = rpgValiderDeck(deck);
    assert.equal(validation.ok, true, `${etage.id} : ${validation.raison}`);
    for (const id of new Set(deck)) {
      assert.ok(cardColors(cardById(id)).every((couleur) => ['neige', 'tenebres'].includes(couleur)),
        `${etage.id} reste neige/ténèbres (${id} fait exception)`);
    }
  }

  const puissances = tour.etages.map((etage) => etage.puissance);
  assert.deepEqual(puissances, [...puissances].sort((a, b) => a - b));
  assert.equal(tour.etages.at(-1).ia.niveau, 'veilleur');

  const boss = deckHistoire(tour.etages.at(-1).deck);
  assert.ok(boss.includes('momie-de-lin') && boss.includes('la-devoreuse'));
});

test('la Tour du Sablier renversé aligne sept étages de types différents, au-dessus de toutes les tours', () => {
  const tour = tourHistoireParId('tour-du-sablier-renverse');
  assert.ok(tour, 'la Tour du Sablier renversé fait partie des tours de Bab El');
  // Depuis la Tour Oubliée (dossier 23), le Sablier n'est plus la dernière
  // carte de la galerie : l'Oubliée puis les Souverains viennent après lui.
  assert.equal(RPG_STORY_TOURS.at(-3).id, tour.id, 'elle se dresse après les neuf tours du récit');
  assert.equal(RPG_STORY_TOURS.at(-2).id, 'tour-oubliee', 'la Tour Oubliée la suit');
  assert.equal(tour.etages.length, 7, 'sept étages');
  assert.match(tour.resume, /Sablier|sept|maîtres/i, 'son résumé annonce le retour des maîtres');

  // La difficulté dépasse l'échelle historique (0 à 7) dès le premier
  // palier, monte à chaque étage et culmine au Sablier lui-même.
  const puissances = tour.etages.map((etage) => etage.puissance);
  assert.deepEqual(puissances, [8, 9, 10, 11, 12, 13, 14]);
  const maxAutres = Math.max(...tousLesEtages()
    .filter(({ tour: autre }) => RPG_STORY_TOURS.indexOf(autre) < RPG_STORY_TOURS.indexOf(tour))
    .map(({ etage }) => etage.puissance));
  assert.ok(puissances[0] > maxAutres, `son premier étage (${puissances[0]}) dépasse le boss le plus fort des autres tours (${maxAutres})`);

  // Tous les gardiens jouent au niveau Sablier — le plus fort du jeu —
  // et les quatre styles tactiques passent sur la montée.
  for (const etage of tour.etages) {
    assert.equal(etage.ia.niveau, 'sablier', `${etage.id} se joue contre un maître absolu`);
  }
  assert.deepEqual(new Set(tour.etages.map((etage) => etage.ia.style)), new Set(RPG_STYLES_IA),
    'les quatre manières de jouer sont représentées');

  // Les noms et niveaux d'étage restent stables, mais les adversaires sont
  // désormais sept archétypes bicolores distincts du catalogue partagé.
  const signatures = tour.etages.map((etage) => {
    const deck = deckHistoire(etage.deck);
    assert.equal(rpgValiderDeck(deck).ok, true, etage.deck);
    assert.equal(new Set(deck.flatMap((id) => cardColors(cardById(id)))).size, 2, etage.deck);
    return deck.join('|');
  });
  assert.equal(new Set(tour.etages.map((etage) => etage.deck)).size, 7);
  assert.equal(new Set(signatures).size, 7, 'les sept combats jouent sept listes différentes');
  const veilleurs = deckHistoire('veilleurs-absolus');
  assert.ok(veilleurs.includes('eirik-du-premier-serment') && veilleurs.includes('valkyrie-au-corbeau'));
  assert.ok(deckHistoire('course-absolue').includes('la-barbe-rousse'));
  assert.ok(deckHistoire('le-sablier').includes('archonte-du-sablier-noir'));

  // Les portraits de campagne restent des peintures, même si le catalogue
  // commun ne contient plus chaque ancienne figure dans son paquet.
  for (const etage of tour.etages.slice(0, 6)) {
    assert.ok(etage.avatar, `${etage.id} a son portrait`);
    assert.equal(cardById(etage.avatar).rarity, 'mythique');
  }
  assert.equal(tour.etages.at(-1).avatar, null, 'le Sablier n’a pas de visage');
});

test('chaque tour garde une peinture de repli livrée pour les appareils sans WebGL', () => {
  const vus = new Set();
  for (const tour of RPG_STORY_TOURS) {
    assert.ok(tour.miniature, `${tour.id} : miniature absente`);
    assert.ok(!vus.has(tour.miniature), `miniature dupliquée : ${tour.miniature}`);
    vus.add(tour.miniature);
    assert.ok(existsSync(fileURLToPath(new URL(`../public/sablier-tours/${tour.miniature}`, import.meta.url))),
      `${tour.id} : la miniature ${tour.miniature} est livrée dans public/sablier-tours/`);
  }
  assert.equal(vus.size, RPG_STORY_TOURS.length, 'chaque tour a la sienne');
});

test('le mode histoire dispose de sa propre miniature dédiée livrée dans public/sablier-story/', () => {
  assert.ok(RPG_STORY_CAMPAIGN_MINIATURE, 'miniature déclarée pour le mode histoire');
  assert.ok(
    existsSync(fileURLToPath(new URL(`../public/${RPG_STORY_CAMPAIGN_MINIATURE}`, import.meta.url))),
    `${RPG_STORY_CAMPAIGN_MINIATURE} est livrée dans public/`,
  );
});

test('les tours s’enchaînent étage par étage', () => {
  for (const tour of RPG_STORY_TOURS) {
    assert.ok(tour.etages.length >= 3, `tour ${tour.id} : au moins trois étages`);
    tour.etages.forEach((etage, index) => {
      const precedent = etagePrecedent(etage.id);
      if (index === 0) assert.equal(precedent, null, `${etage.id} est le premier étage`);
      else assert.equal(precedent.id, tour.etages[index - 1].id);
      const suivant = prochainEtage(etage.id);
      if (index === tour.etages.length - 1) assert.equal(suivant, null, `${etage.id} est le sommet`);
      else assert.equal(suivant.id, tour.etages[index + 1].id);
    });
    assert.equal(tourHistoireParId(tour.id).id, tour.id);
  }
  assert.equal(etageHistoireParId('inconnu'), null);
  assert.equal(prochainEtage('inconnu'), null);
});

// ── Progression ─────────────────────────────────────────────────────────────

test('la progression normalise les étages inconnus et les doublons', () => {
  const normalisee = normaliserProgressionHistoire({ etagesVaincus: ['listes-1', 'inconnu', 'listes-1', 42, 'listes-2'] });
  assert.deepEqual(normalisee, { ...progressionHistoireVide(), etagesVaincus: ['listes-1', 'listes-2'] });
  assert.deepEqual(normaliserProgressionHistoire(null), progressionHistoireVide());
  assert.deepEqual(normaliserProgressionHistoire('n’importe quoi'), progressionHistoireVide());
});

test('un étage se débloque après l’étage précédent de sa tour', () => {
  const vide = progressionHistoireVide();
  assert.equal(etageEstDebloque(vide, 'listes-1'), true, 'le premier étage est toujours ouvert');
  assert.equal(etageEstDebloque(vide, 'listes-2'), false);
  assert.equal(etageEstDebloque(vide, 'souk-1'), false, 'le Souk attend la fin de la tour des Listes');

  const uneVictoire = marquerEtageVaincu(vide, 'listes-1');
  assert.equal(etageEstDebloque(uneVictoire, 'listes-2'), true);
  assert.equal(etageEstDebloque(uneVictoire, 'listes-3'), false, 'pas de saut d’étage');
  assert.equal(etageEstDebloque(uneVictoire, 'souk-2'), false, 'le Souk reste verrouillé tant que les Listes ne sont pas finies');
  assert.equal(etageEstDebloque(uneVictoire, 'inconnu'), false);
});

test('les tours se débloquent séquentiellement : la première est libre, les autres attendent la précédente', () => {
  const vide = progressionHistoireVide();
  // Seule la première tour est ouverte au départ.
  assert.equal(tourEstDebloquee(vide, 'tour-des-listes'), true, 'la première tour est libre');
  for (const tour of RPG_STORY_TOURS.slice(1)) {
    assert.equal(tourEstDebloquee(vide, tour.id), false, `${tour.id} est verrouillée au départ`);
  }

  // Finir la première tour ouvre la deuxième, pas la troisième.
  const listes = tourHistoireParId('tour-des-listes');
  let progression = vide;
  for (const etage of listes.etages) progression = marquerEtageVaincu(progression, etage.id);
  assert.equal(tourEstDebloquee(progression, 'tour-des-listes'), true, 'une tour conquise reste ouverte');
  assert.equal(tourEstDebloquee(progression, 'tour-du-souk'), true, 'la tour du Souk s’ouvre');
  assert.equal(tourEstDebloquee(progression, 'tour-des-sables'), false, 'la troisième attend encore');

  // Finir la deuxième ouvre la troisième.
  const souk = tourHistoireParId('tour-du-souk');
  for (const etage of souk.etages) progression = marquerEtageVaincu(progression, etage.id);
  assert.equal(tourEstDebloquee(progression, 'tour-des-sables'), true, 'la tour des Sables s’ouvre à son tour');
});

test('l’expédition du Monde sauvage suit les Souverains sans déplacer l’Atlas de Bab El', () => {
  assert.equal(RPG_STORY_TOURS.length, 12, 'Bab El garde ses douze tours historiques');
  assert.equal(RPG_STORY_TOURS.at(-1).id, 'tour-des-souverains');
  assert.deepEqual(RPG_CONQUETE_TOURS.slice(0, RPG_STORY_TOURS.length), RPG_STORY_TOURS);
  assert.deepEqual(RPG_CONQUETE_TOURS.slice(RPG_STORY_TOURS.length).map(({ id }) => id), [
    'tour-de-la-sylve', 'tour-des-predateurs', 'tour-des-colosses', 'tour-des-marees',
  ]);

  let progression = progressionHistoireVide();
  assert.equal(tourEstDebloquee(progression, 'tour-de-la-sylve'), false,
    'la première escale attend la conquête des Souverains');
  for (const etage of tourHistoireParId('tour-des-souverains').etages) {
    progression = marquerEtageVaincu(progression, etage.id);
  }
  assert.equal(tourEstDebloquee(progression, 'tour-de-la-sylve'), true);
  assert.equal(tourEstDebloquee(progression, 'tour-des-predateurs'), false,
    'les tours de l’expédition s’ouvrent elles aussi dans l’ordre');
  for (const etage of tourHistoireParId('tour-de-la-sylve').etages) {
    progression = marquerEtageVaincu(progression, etage.id);
  }
  assert.equal(tourEstDebloquee(progression, 'tour-des-predateurs'), true);
});

test('marquer un étage vaincu est immuable et idempotent', () => {
  const vide = progressionHistoireVide();
  const premiere = marquerEtageVaincu(vide, 'listes-1');
  const seconde = marquerEtageVaincu(premiere, 'listes-1');
  assert.deepEqual(vide, progressionHistoireVide(), 'la progression d’origine n’est pas mutée');
  assert.deepEqual(premiere.etagesVaincus, ['listes-1']);
  assert.equal(seconde, premiere, 'rejouer un étage déjà déblayé ne change rien');
  assert.deepEqual(marquerEtageVaincu(premiere, 'inconnu'), premiere);
});

test('le résumé de tour compte les déblayés et propose le prochain étage', () => {
  let progression = progressionHistoireVide();
  assert.deepEqual(resumeTourHistoire('tour-des-listes', progression),
    { total: 5, vaincus: 0, prochainId: 'listes-1' });
  progression = marquerEtageVaincu(progression, 'listes-1');
  progression = marquerEtageVaincu(progression, 'listes-2');
  assert.deepEqual(resumeTourHistoire('tour-des-listes', progression),
    { total: 5, vaincus: 2, prochainId: 'listes-3' });
  for (const id of ['listes-3', 'listes-4', 'listes-5']) progression = marquerEtageVaincu(progression, id);
  assert.deepEqual(resumeTourHistoire('tour-des-listes', progression),
    { total: 5, vaincus: 5, prochainId: null });
  assert.deepEqual(resumeTourHistoire('tour-inconnu', progression),
    { total: 0, vaincus: 0, prochainId: null });
});

test('la progression survit à un aller-retour de sauvegarde', () => {
  const donnees = new Map();
  const precedent = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (cle) => donnees.get(cle) ?? null,
      setItem: (cle, valeur) => donnees.set(cle, valeur),
      removeItem: (cle) => donnees.delete(cle),
    },
  });
  try {
    let progression = marquerEtageVaincu(progressionHistoireVide(), 'listes-1');
    progression = marquerEtageVaincu(progression, 'listes-2');
    assert.equal(sauverProgressionHistoire(progression), true);
    assert.deepEqual(chargerProgressionHistoire(), progression, 'la sauvegarde est relue fidèlement');

    donnees.set(RPG_STORY_STORAGE_KEY, '{corrompu');
    assert.deepEqual(chargerProgressionHistoire(), progressionHistoireVide(),
      'une sauvegarde illisible retombe sur une progression vide');

    assert.deepEqual(reinitialiserProgressionHistoire(), progressionHistoireVide());
    assert.equal(donnees.has(RPG_STORY_STORAGE_KEY), false);
    assert.deepEqual(chargerProgressionHistoire(), progressionHistoireVide());
  } finally {
    if (precedent) Object.defineProperty(globalThis, 'localStorage', precedent);
    else delete globalThis.localStorage;
  }
});

test('la progression se lit aussi sans aucun stockage disponible', () => {
  const precedent = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw new Error('mode privé'); },
  });
  try {
    assert.deepEqual(chargerProgressionHistoire(), progressionHistoireVide());
    assert.equal(sauverProgressionHistoire(progressionHistoireVide()), false);
  } finally {
    if (precedent) Object.defineProperty(globalThis, 'localStorage', precedent);
    else delete globalThis.localStorage;
  }
});
