import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CARD_FRAME_COLORS,
  CARD_RARITIES,
  RPG_ASCENSION_CARDS,
  RPG_DUEL_CARDS,
  RPG_ELEMENTS,
  cardById,
  carteEstCadree,
  motifCarte,
  cardColors,
  cardFrameClass,
  cardFrameColor,
  cardFrameInfo,
  cardHybridGradient,
  cardHasMythicFrame,
  cardHasShinyFrame,
  cardRarityInfo,
  RPG_ARME_CARDS,
} from '../src/games/rpgCards.js';

test('une mythique mono garde la couleur de son élément, avec un cadre brillant', () => {
  for (const element of RPG_ELEMENTS) {
    const mythique = { kind: 'arme', element, rarity: 'mythique' };
    const rare = { kind: 'arme', element, rarity: 'rare' };
    assert.equal(cardFrameColor(mythique), CARD_FRAME_COLORS[element].color, element);
    assert.equal(cardFrameColor(mythique), cardFrameColor(rare), element);
    assert.equal(cardFrameClass(mythique), `rpg-card--frame-${element} rpg-card--frame-brillant rpg-card--mythique`, element);
    assert.equal(cardFrameClass(rare), `rpg-card--frame-${element}`, element);
    assert.equal(cardHasShinyFrame(mythique), true, element);
    assert.equal(cardHasShinyFrame(rare), false, element);
  }
  // La pastille de rareté conserve sa couleur propre, distincte du cadre.
  assert.equal(cardRarityInfo({ element: 'eau', rarity: 'mythique' }).color, CARD_RARITIES.mythique.color);
});

test('seules les armes et armures ont un cadre', () => {
  for (const kind of ['creature', 'hero', 'magie', 'terrain', 'site']) {
    const carte = { kind, element: 'eau', rarity: 'rare' };
    assert.equal(cardFrameClass(carte), '', `${kind} rare sans cadre`);
    assert.equal(cardFrameColor(carte), CARD_FRAME_COLORS.eau.color, `${kind} conserve sa couleur de référence`);
    assert.equal(cardFrameClass({ ...carte, rarity: 'mythique' }), 'rpg-card--mythique',
      `${kind} mythique garde ses effets de rareté sans classe de cadre`);
  }

  for (const kind of ['arme', 'armure']) {
    assert.equal(cardFrameClass({ kind, element: 'eau' }), 'rpg-card--frame-eau', `${kind} garde le cadre de l’Eau`);
  }
  for (const carte of [...RPG_DUEL_CARDS, ...RPG_ASCENSION_CARDS]) {
    assert.equal(/rpg-card--frame-/.test(cardFrameClass(carte)), carteEstCadree(carte), carte.id);
    if (!carteEstCadree(carte)) assert.equal(motifCarte(carte), null, carte.id);
  }
  assert.equal(carteEstCadree(cardById('sabre-maudit')), true, 'une magie qui est une arme conserve son cadre');
});

test('une hybride garde la diagonale de sa combinaison sans reflet, même mythique', () => {
  const hybride = { kind: 'arme', element: 'braise', colors: ['sable', 'braise'], rarity: 'mythique' };
  const rare = { ...hybride, rarity: 'rare' };
  assert.equal(cardFrameInfo(hybride).key, 'hybride-braise-sable');
  assert.equal(cardFrameColor(hybride), CARD_FRAME_COLORS['hybride-braise-sable'].color);
  assert.equal(cardFrameColor(hybride), cardFrameColor(rare));
  assert.equal(cardFrameClass(hybride), 'rpg-card--frame-hybride-braise-sable rpg-card--mythique');
  assert.equal(cardFrameClass(rare), 'rpg-card--frame-hybride-braise-sable');
  assert.equal(cardHasShinyFrame(hybride), false);
  assert.equal(cardHasShinyFrame(rare), false);
});

test('les coûts hybrides se partagent nettement les couleurs de la carte', () => {
  assert.equal(cardHybridGradient(cardById('trait-de-braise')), null, 'une mono garde son coût ordinaire');
  assert.equal(cardHybridGradient(cardById('desert')), null, 'un terrain mono n’a pas de dégradé');
  const rouge = CARD_FRAME_COLORS.braise.color;
  const sable = CARD_FRAME_COLORS.sable.color;
  assert.equal(cardHybridGradient('vent-rouge'),
    `linear-gradient(to bottom right, ${rouge} 0% 50%, ${sable} 50% 100%)`,
    'Vent rouge : Braise en haut à gauche, Sable en bas à droite');
  assert.equal(cardHybridGradient('djinn-de-foudre'),
    `linear-gradient(to bottom right, ${rouge} 0% 50%, ${sable} 50% 100%)`,
    'Djinn de foudre : le coût partage le cadre dans le même sens que la carte, quel que soit l’ordre déclaré');
  assert.equal(cardHybridGradient({ colors: ['braise', 'eau', 'neige'] }),
    `linear-gradient(to bottom right, ${rouge} 0% 33%, ${CARD_FRAME_COLORS.eau.color} 33% 67%, ${CARD_FRAME_COLORS.neige.color} 67% 100%)`,
    'une future tricolore recevra trois bandes sans changer les couleurs des cartes mono');
});

test('chaque combinaison, y compris future, garde ses couleurs sans fond brillant', () => {
  for (const key of Object.keys(CARD_FRAME_COLORS).filter((key) => key.startsWith('hybride-'))) {
    const colors = key.replace('hybride-', '').split('-');
    const carte = { kind: 'arme', element: 'hybride', colors: colors.slice().reverse(), rarity: 'mythique' };
    assert.equal(cardFrameInfo(carte).key, key);
    assert.equal(cardFrameClass(carte), `rpg-card--frame-${key} rpg-card--mythique`);
    assert.equal(cardHasShinyFrame(carte), false);
  }
  for (const carte of RPG_DUEL_CARDS.filter((entry) => cardFrameInfo(entry).key.startsWith('hybride-'))) {
    assert.equal(cardHasShinyFrame(carte), false, carte.id);
  }
});

test('le catalogue applique les mêmes cadres aux vraies mythiques, sans violet imposé', () => {
  for (const carte of RPG_DUEL_CARDS.filter((c) => c.rarity === 'mythique')) {
    assert.equal(cardFrameColor(carte), cardFrameInfo(carte).color, carte.id);
    assert.equal(cardHasMythicFrame(carte), true, carte.id);
    const sansCadre = !carteEstCadree(carte);
    assert.equal(cardFrameClass(carte).includes('rpg-card--frame-brillant'),
      !sansCadre && !cardFrameInfo(carte).key.startsWith('hybride-'), carte.id);
    if (sansCadre) assert.equal(cardFrameClass(carte), 'rpg-card--mythique', `${carte.id} garde la rareté sans cadre`);
  }
  assert.equal(cardFrameColor(cardById('anqa-des-braises')), CARD_FRAME_COLORS.braise.color);
  assert.equal(cardFrameColor(cardById('kraken')), CARD_FRAME_COLORS.eau.color);
  assert.equal(cardFrameColor(cardById('tin-hinan')), CARD_FRAME_COLORS.sable.color);
  assert.equal(cardFrameColor(cardById('maitre-du-marteau')), CARD_FRAME_COLORS.neige.color);
});

test('les armes n’ont plus de cadre spécifique : elles suivent leur élément', () => {
  for (const carte of RPG_ARME_CARDS) {
    const cle = cardFrameInfo(carte).key;
    // Une arme suit son élément. Une arme qui déclare deux couleurs garde le
    // cadre hybride de sa combinaison : la sphère de rotation est une boule
    // d'acier Eau + Sable (`colors: ['eau', 'sable']`, doc 14), et ses deux
    // couleurs comptent pour la protection.
    const couleurs = cardColors(carte);
    if (couleurs.length > 1) {
      assert.ok(cle.startsWith('hybride-'), `${carte.id} : cadre hybride, pas « ${cle} »`);
      for (const couleur of couleurs) assert.ok(cle.includes(couleur), `${carte.id} : ${couleur} dans ${cle}`);
    } else {
      // Deux armures portent encore l'élément « terre », qui n'existe plus : elles prennent le cadre Sable.
      assert.equal(cle, carte.element === 'terre' ? 'sable' : carte.element, carte.id);
    }
    assert.equal(cardFrameColor(carte), CARD_FRAME_COLORS[cle].color, carte.id);
    assert.equal(cardFrameClass(carte).includes('rpg-card--frame-arme'), false, carte.id);
  }
  const takouba = cardById('takouba-des-pistes');
  const baton = cardById('baton-des-citernes');
  assert.equal(cardFrameClass(takouba), 'rpg-card--frame-sable');
  assert.equal(cardFrameClass(baton), 'rpg-card--frame-eau');
  const armure = cardById('armure-de-cendres');
  assert.equal(cardFrameClass(armure), 'rpg-card--frame-braise rpg-card--frame-brillant rpg-card--mythique');
  assert.equal(cardHasShinyFrame(armure), true);
  assert.equal(cardHasShinyFrame(takouba), false);
  assert.equal(cardFrameInfo(cardById('kraken')).key, 'eau');
});
