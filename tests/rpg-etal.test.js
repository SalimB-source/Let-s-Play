import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rpgAmeliorerEtal, rpgAmeliorerEtalIA, rpgDemarrerManaEssai, rpgEnvoyerCreatureCimetiere, rpgFinDeTour, rpgJouerCreature, rpgNouveauDuel, rpgPiocher, rpgRefusRenouvelerEtal, rpgRenouvelerEtal, rpgRenouvelerEtalIA, rpgTourSorcierPreparationIA } from '../src/games/rpgDuel.js';
import { RPG_ETAL_NIVEAUX, RPG_ETAL_TAILLE, rpgTailleEtal, rpgTirerIndexEtal } from '../src/games/rpgEtal.js';
import { cardById } from '../src/games/rpgCards.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { RPG_TUTORIELS, paquetDeLaLecon, preparerDuelTutoriel } from '../src/games/rpgTutorial.js';
import { etatInitial } from '../src/server/sablierArbitre.js';

const DECK = Array.from({ length: 20 }, (_, i) => ['tislit-des-aures', 'chien-du-guet', 'fennec-des-decombres', 'gardienne-des-portes-de-sable', 'convoi-des-dunes'][i % 5]);
const partie = (options = {}) => {
  const duel = rpgNouveauDuel({ joueurDeck: DECK, sorcierDeck: DECK, modeMana: RPG_MODE_MANA_ESSAI, lignes: true, etal: true, rng: () => .5, ...options });
  if (!duel.etal) { duel.mulliganFait = { joueur: true, sorcier: true }; rpgDemarrerManaEssai(duel); }
  return duel;
};
const passer = (duel) => { const tour = duel.tour; for (let i = 0; i < 4 && duel.tour === tour; i += 1) rpgFinDeTour(duel); };

test('l’étal présente quatre cartes de son propre paquet ; sans le drapeau, la main de départ ne change pas', () => {
  const duel = partie();
  assert.equal(duel.joueur.main.length, RPG_ETAL_TAILLE);
  assert.equal(duel.sorcier.main.length, RPG_ETAL_TAILLE);
  assert.equal(duel.joueur.deck.length, 16);
  assert.equal(partie({ etal: false }).joueur.main.length, 3);
});

test('aucune carte ni fatigue au début du tour : les places vides le restent', () => {
  const duel = partie();
  duel.joueur.main = duel.joueur.main.slice(0, 1);
  const gardees = [...duel.joueur.main];
  const { pv } = duel.joueur;
  for (let i = 0; i < 6; i += 1) passer(duel);
  assert.equal(duel.tour, 'joueur');
  assert.deepEqual(duel.joueur.main, gardees);
  assert.equal(duel.joueur.deck.length, 16);
  duel.joueur.deck = [];
  passer(duel); passer(duel);
  assert.equal(duel.joueur.pv, pv);
});

test('renouveler ramène l’étal à quatre cartes, même vide ou entamé', () => {
  for (const main of [[], ['chien-du-guet'], ['chien-du-guet', 'tislit-des-aures']]) {
    const duel = partie();
    duel.joueur.or = 1;
    duel.joueur.main = [...main];
    assert.equal(rpgRenouvelerEtal(duel, 'joueur').ok, true);
    assert.equal(duel.joueur.main.length, 4);
    assert.equal(duel.joueur.or, 0);
  }
});

test('un étal agrandi par une pioche garde sa taille au renouvellement', () => {
  const duel = partie();
  duel.joueur.or = 1;
  rpgPiocher(duel, 'joueur');
  assert.equal(rpgRenouvelerEtal(duel, 'joueur').ok, true);
  assert.equal(duel.joueur.main.length, 5);
});

test('une créature ne se sacrifie plus contre de l’or', () => {
  const duel = partie();
  duel.joueur.or = 9;
  duel.joueur.main = ['chien-du-guet'];
  assert.equal(rpgJouerCreature(duel, 'joueur', 'chien-du-guet').ok, true);
  passer(duel); passer(duel);
  const { or } = duel.joueur;
  const [creature] = duel.joueur.creatures;
  assert.equal(rpgEnvoyerCreatureCimetiere(duel, 'joueur', creature.id).raison, 'creature-non-sacrifiable');
  assert.equal(duel.joueur.or, or);
  assert.equal(duel.joueur.creatures.length, 1);
});

test('renouveler coûte 1 pièce, ne garde aucune carte et les range sous le paquet', () => {
  const duel = partie();
  duel.joueur.or = 3;
  duel.joueur.main = ['tislit-des-aures', 'chien-du-guet', 'fennec-des-decombres', 'convoi-des-dunes'];
  const paquet = [...duel.joueur.deck];
  assert.deepEqual(rpgRenouvelerEtal(duel, 'joueur', 2), { ok: true, sortantes: 4 });
  assert.equal(duel.joueur.or, 2);
  for (const id of duel.joueur.main) paquet.splice(paquet.indexOf(id), 1);
  assert.deepEqual([...duel.joueur.deck.slice(4)].sort(), paquet.sort(), 'les nouvelles cartes viennent toutes du paquet');
  assert.deepEqual(duel.joueur.deck.slice(0, 4), ['tislit-des-aures', 'chien-du-guet', 'fennec-des-decombres', 'convoi-des-dunes']);
  assert.equal(duel.joueur.main.length + duel.joueur.deck.length, 20);
});

test('une seule fois par tour, et de nouveau au tour suivant', () => {
  const duel = partie();
  duel.joueur.or = 5;
  assert.equal(rpgRenouvelerEtal(duel, 'joueur').ok, true);
  assert.equal(rpgRenouvelerEtal(duel, 'joueur').raison, 'etal-renouvele');
  passer(duel);
  assert.equal(rpgRefusRenouvelerEtal(duel, 'joueur'), 'moment-invalide');
  passer(duel);
  assert.equal(rpgRefusRenouvelerEtal(duel, 'joueur'), null);
});

test('un renouvellement refusé ne change rien', () => {
  const refus = (preparer, raison) => {
    const duel = partie();
    duel.joueur.or = 3;
    preparer(duel);
    const avant = JSON.stringify(duel);
    assert.equal(rpgRenouvelerEtal(duel, 'joueur').raison, raison);
    assert.equal(JSON.stringify(duel), avant);
  };
  refus((d) => { d.joueur.or = 0; }, 'or');
  refus((d) => { d.joueur.deck = []; }, 'paquet-vide');
  refus((d) => { d.tour = 'sorcier'; }, 'moment-invalide');
  refus((d) => { delete d.etal; }, 'sans-etal');
});

test('un gardien de Tour a quatre cartes en vente comme le joueur, son boss compris', () => {
  const duel = partie({ sorcierAtouts: { main: 3 } });
  assert.deepEqual([duel.joueur.main.length, duel.sorcier.main.length], [4, 4]);
  const gardien = partie({ sorcierBoss: 'titan-des-heures' });
  assert.equal(gardien.sorcier.main.length + gardien.sorcier.reserveBoss.length, RPG_ETAL_TAILLE);
  gardien.sorcier.reserveBoss = [];
  assert.equal(rpgTailleEtal(gardien, 'sorcier'), RPG_ETAL_TAILLE);
});

test('l’IA renouvelle un étal dégarni et garde sa dernière pièce si l’étal est plein', () => {
  const duel = partie();
  duel.tour = 'sorcier';
  duel.sorcier.or = 5;
  duel.sorcier.main = ['cavalier-amazigh-du-desert', 'cavalier-amazigh-du-desert'];
  assert.equal(rpgRenouvelerEtalIA(duel).ok, true);
  assert.equal(duel.sorcier.or, 4);
  assert.equal(duel.sorcier.main.length, 4);
  const riche = partie();
  riche.tour = 'sorcier';
  riche.sorcier.or = 1;
  assert.equal(rpgRenouvelerEtalIA(riche).ok, false);
  riche.sorcier.main = [];
  assert.equal(rpgRenouvelerEtalIA(riche).ok, true);
  assert.equal(riche.sorcier.main.length, 4);
});

test('en ligne, l’arbitre donne un étal et applique le renouvellement sans montrer le paquet', () => {
  const etat = etatInitial(DECK, DECK, 7);
  assert.equal(etat.etal, true);
  assert.equal(etat.joueur.main.length, 4);
  assert.equal(etat.manaEssaiDemarre, true, 'pas de mulligan : le premier tour est ouvert');
  etat.joueur.or = 3;
  const vue = rpgPvpVue(etat, 'joueur');
  assert.equal(rpgRefusRenouvelerEtal(vue, 'joueur'), null, 'la vue suffit à activer le bouton');
  const anciennes = [...etat.joueur.main];
  // Une page pas encore rechargée peut demander à garder une carte : l'arbitre l'ignore.
  const reponse = rpgPvpAppliquer(etat, 'joueur', { type: 'renouveler-etal', reserve: 0 });
  assert.equal(reponse.ok, true, reponse.raison);
  assert.deepEqual((reponse.etat ?? etat).joueur.deck.slice(0, 4), anciennes);
});

test('chaque leçon commence avec un étal plein', () => {
  for (const tutoriel of RPG_TUTORIELS) {
    const paquet = paquetDeLaLecon(tutoriel);
    const duel = preparerDuelTutoriel(partie({ joueurDeck: paquet, sorcierDeck: paquet }), tutoriel);
    assert.ok(duel.joueur.main.length >= 4, tutoriel.id);
    for (const id of [...(tutoriel.openingHand ?? []), ...(tutoriel.playerDraws ?? [])].slice(0, 4)) assert.ok(duel.joueur.main.includes(id), `${tutoriel.id} : ${id}`);
  }
});

test('l’interface branche l’étal : prix, envoi en ligne et adversaire', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(page, /<RpgEtalPrix carte=\{carte\}/);
  assert.match(page, /type: 'renouveler-etal' \}/);
  assert.match(page, /rpgRenouvelerEtalIA\(duel, 'sorcier'\)/);
  const debutPreparatifs = page.indexOf("// Avant ses achats, le sorcier prépare d'abord son boss");
  const finPreparatifs = page.indexOf("if (!tutorielActif && rng === Math.random)", debutPreparatifs);
  const preparatifs = page.slice(debutPreparatifs, finPreparatifs);
  assert.ok(preparatifs.indexOf('rpgPreparerBossIA') < preparatifs.indexOf('rpgAmeliorerEtalIA'));
  assert.ok(preparatifs.indexOf('rpgAmeliorerEtalIA') < preparatifs.indexOf('rpgAmeliorerStructureIA'));
  assert.match(page, /const etalAmeliorable = etalVisible && \(!tutorielActif \|\| Boolean\(tutorielCourant\?\.economie\)\);/);
  assert.match(page, /<RpgEtalDecor niveau=\{etalAmeliorable \? rpgNiveauEtal\(duel\.joueur\) : null\} \/>/, 'les lanternes du joueur');
  assert.match(page, /etalNiveau=\{etalAmeliorable \? rpgNiveauEtal\(duel\.sorcier\) : null\}/, 'les lanternes de l’adversaire');
  assert.match(page, /etalAmeliorable && <div className="rpg-etal__actions">\s*<RpgEtalRenouveler[^>]*\/>\s*<RpgEtalAmeliorer/, 'dans les leçons, seule celle du shop montre le bouton');
});

// Coûts 1 à 6 et 8 : assez de cartes à chaque niveau de l'étal.
const DECK_VARIE = ['tislit-des-aures', 'viking-des-neiges', 'chien-du-guet', 'fennec-des-decombres', 'convoi-des-dunes', 'gardienne-des-portes-de-sable',
  'vieille-tortue-des-salines', 'guetteur-du-beffroi', 'chevalier-reptile-du-sel', 'chevalier-serpent-des-salines', 'cavalier-amazigh-du-desert',
  'lion-des-salines', 'girafe-cuirasse-de-sel', 'chevalier-dragon-des-salines', 'chevalier-dragon-des-salines'];
const alea = (graine) => () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
const coutMax = (ids) => Math.max(...ids.map((id) => cardById(id).cost));
const varie = (graine) => partie({ joueurDeck: DECK_VARIE, sorcierDeck: DECK_VARIE, rng: alea(graine) });

test('pas de mulligan : le duel s’ouvre sur des cartes de coût 1 à 3', () => {
  for (let graine = 1; graine <= 30; graine += 1) {
    const duel = varie(graine);
    assert.equal(duel.manaEssaiDemarre, true);
    assert.equal(rpgPvpAppliquer(duel, 'joueur', { type: 'mulligan', index: [0] }).ok, false);
    assert.ok(coutMax([...duel.joueur.main, ...duel.sorcier.main]) <= 3);
    duel.joueur.or = 1;
    rpgRenouvelerEtal(duel, 'joueur');
    assert.ok(coutMax(duel.joueur.main) <= 3, 'renouveler sans améliorer garde les mêmes coûts');
  }
});

test('améliorer coûte 2 or, change aussitôt les cartes et laisse le renouvellement du tour', () => {
  const vus = { 2: 0, 3: 0 };
  for (let graine = 1; graine <= 30; graine += 1) {
    for (const niveau of [2, 3]) {
      const duel = varie(graine);
      const cartes = () => [...duel.joueur.main, ...duel.joueur.deck].sort();
      const avant = cartes();
      duel.joueur.main.pop();
      duel.joueur.or = 2 * (niveau - 1) + 1;
      for (let n = 2; n <= niveau; n += 1) assert.deepEqual(rpgAmeliorerEtal(duel, 'joueur'), { ok: true, niveau: n });
      assert.equal(duel.joueur.or, 1);
      assert.equal(duel.joueur.main.length, 4, 'la place vide est remplie');
      const max = coutMax(duel.joueur.main);
      assert.ok(max <= (niveau === 2 ? 5 : 10));
      vus[niveau] = Math.max(vus[niveau], max);
      assert.equal(cartes().length, avant.length - 1, 'aucune carte perdue ni créée');
      assert.equal(rpgRenouvelerEtal(duel, 'joueur').ok, true);
    }
  }
  assert.deepEqual(vus, { 2: 5, 3: 6 });
});

test('paquet vide, améliorer garde les cartes en vente', () => {
  const duel = varie(3);
  const avant = [...duel.joueur.main];
  Object.assign(duel.joueur, { or: 2, deck: [] });
  assert.equal(rpgAmeliorerEtal(duel, 'joueur').ok, true);
  assert.deepEqual(duel.joueur.main, avant);
});

test('les coûts débloqués sont favorisés par rapport à un tirage égal', () => {
  const part = (niveau, seuil) => {
    const rng = alea(7);
    let n = 0;
    for (let i = 0; i < 4000; i += 1) if (cardById(DECK_VARIE[rpgTirerIndexEtal(DECK_VARIE, niveau, rng)]).cost >= seuil) n += 1;
    return n / 4000;
  };
  const duPaquet = (seuil, max) => {
    const possibles = DECK_VARIE.filter((id) => cardById(id).cost <= max);
    return possibles.filter((id) => cardById(id).cost >= seuil).length / possibles.length;
  };
  assert.ok(part(2, 4) > 1.4 * duPaquet(4, 5));
  assert.ok(part(3, 6) > 2 * duPaquet(6, 10));
});

test('amélioration refusée sans or, hors de son tour ou au niveau maximal', () => {
  const duel = partie();
  duel.joueur.or = 1;
  assert.equal(rpgAmeliorerEtal(duel, 'joueur').raison, 'or');
  duel.sorcier.or = 9;
  assert.equal(rpgAmeliorerEtal(duel, 'sorcier').raison, 'moment-invalide');
  duel.joueur.or = 9;
  assert.equal(rpgAmeliorerEtal(duel, 'joueur').ok, true);
  assert.equal(rpgAmeliorerEtal(duel, 'joueur').ok, true);
  assert.equal(rpgAmeliorerEtal(duel, 'joueur').raison, 'niveau-max');
  assert.equal(duel.joueur.or, 5);
});

test('limite stricte : sans carte à ces coûts, l’étal reste vide jusqu’à l’amélioration', () => {
  const cher = [...Array(6).fill('lion-des-salines'), ...Array(14).fill('chevalier-dragon-des-salines')];
  const duel = partie({ joueurDeck: cher, sorcierDeck: cher });
  assert.deepEqual(duel.joueur.main, []);
  duel.joueur.or = 9;
  assert.equal(rpgRefusRenouvelerEtal(duel, 'joueur'), 'etal-epuise');
  assert.equal(rpgRenouvelerEtal(duel, 'joueur').ok, false);
  assert.equal(duel.joueur.or, 9, 'rien n’est payé pour un étal qui resterait vide');
  while (rpgAmeliorerEtal(duel, 'joueur').ok) assert.ok(coutMax(duel.joueur.main) <= RPG_ETAL_NIVEAUX[duel.joueur.etalNiveau - 1].coutMax);
  assert.equal(duel.joueur.main.length, 4);
  duel.tour = 'sorcier';
  duel.sorcier.or = 2;
  assert.equal(rpgAmeliorerEtalIA(duel).ok, true, 'l’adversaire ne reste pas bloqué');
});

test('limite stricte : il ne reste qu’une carte à ces coûts, elle est seule en vente', () => {
  const duel = partie({ joueurDeck: ['tislit-des-aures', ...Array(19).fill('chevalier-dragon-des-salines')] });
  assert.deepEqual(duel.joueur.main, ['tislit-des-aures']);
});

test('l’IA améliore avec son or libre, et le boss débloqué passe avant l’étal', () => {
  const duel = partie({ joueurDeck: DECK_VARIE, sorcierDeck: DECK_VARIE });
  duel.tour = 'sorcier';
  duel.sorcier.or = 5;
  duel.sorcier.creatures.push({ id: 'sorcier-deja-en-jeu', carteId: 'fennec-des-decombres', atk: 2, pv: 5 });
  assert.equal(rpgAmeliorerEtalIA(duel).ok, true);
  assert.equal(duel.sorcier.or, 3);
  const gardien = partie({ joueurDeck: DECK_VARIE, sorcierDeck: DECK_VARIE, sorcierBoss: 'titan-des-heures', structuresEvolutives: true });
  gardien.tour = 'sorcier';
  gardien.sorcier.creatures.push({ id: 'gardien-deja-en-jeu', carteId: 'fennec-des-decombres', atk: 2, pv: 5 });
  // Sans étal au niveau maximal, le boss n'est pas jouable : il ne retient pas l'or.
  Object.assign(gardien.sorcier, { or: 5 });
  assert.equal(rpgAmeliorerEtalIA(gardien).ok, true);
  // Une fois débloqué et payable, il passe avant un renouvellement.
  Object.assign(gardien.sorcier, { or: 8, etalNiveau: 3, main: [] });
  assert.equal(rpgRenouvelerEtalIA(gardien).raison, 'boss');
});

test('l’IA accélère l’étal avant d’acheter une créature chère, mais pose son premier achat avant l’investissement', () => {
  const duel = partie({ sorcierDeck: ['chevalier-reptile-du-sel'], structuresEvolutives: true });
  duel.tour = 'sorcier';
  duel.sorcier.or = 2;
  duel.sorcier.main = ['fennec-des-decombres'];
  assert.equal(rpgJouerCreature(duel, 'sorcier', 'fennec-des-decombres').ok, true);
  Object.assign(duel.sorcier, {
    or: 6,
    etalNiveau: 1,
    main: ['chien-du-guet'],
    deck: ['chevalier-reptile-du-sel'],
    structureAmelioree: true,
  });
  duel.sorcier.structure.niveauStructure = 6;
  const jouees = rpgTourSorcierPreparationIA(duel, () => 0.5);
  assert.equal(duel.sorcier.etalNiveau, 2, 'le niveau 2 est débloqué avant de consommer l’or en achats bon marché');
  assert.ok(jouees.some((entite) => entite.carteId === 'chevalier-reptile-du-sel'));
  assert.ok(duel.sorcier.creatures.some((entite) => entite.carteId === 'chevalier-reptile-du-sel'));

  const premier = partie({ sorcierDeck: ['chien-du-guet', 'chevalier-reptile-du-sel'], structuresEvolutives: true });
  premier.tour = 'sorcier';
  Object.assign(premier.sorcier, { or: 5, etalNiveau: 1, main: ['chien-du-guet'], deck: ['chevalier-reptile-du-sel'] });
  premier.sorcier.structure.niveauStructure = 3;
  const refus = rpgAmeliorerEtalIA(premier);
  assert.deepEqual(refus, { ok: false, raison: 'creature' });
  assert.equal(premier.sorcier.or, 5, 'l’amélioration ne prive pas la première créature payable');
});

test('une avance adverse ou un boss payable retient l’or de l’amélioration du shop', () => {
  const menace = partie({ sorcierDeck: ['chien-du-guet', 'chevalier-reptile-du-sel'], structuresEvolutives: true });
  menace.tour = 'sorcier';
  Object.assign(menace.sorcier, { or: 8, main: ['chien-du-guet'], deck: ['chevalier-reptile-du-sel'] });
  menace.sorcier.creatures.push({ id: 'sorcier-garde', carteId: 'fennec-des-decombres', atk: 1, pv: 5 });
  menace.joueur.creatures.push({ id: 'menace-joueur', carteId: 'dragon-du-brasier', atk: 3, pv: 12 });
  assert.equal(rpgAmeliorerEtalIA(menace).raison, 'defense');
  assert.equal(menace.sorcier.etalNiveau ?? 1, 1);

  const gardien = partie({ sorcierDeck: DECK_VARIE, sorcierBoss: 'titan-des-heures', structuresEvolutives: true });
  gardien.tour = 'sorcier';
  Object.assign(gardien.sorcier, { or: 8, etalNiveau: 2, main: ['chien-du-guet'], deck: ['chevalier-dragon-des-salines'] });
  gardien.sorcier.creatures.push({ id: 'gardien-garde', carteId: 'fennec-des-decombres', atk: 1, pv: 5 });
  assert.equal(rpgAmeliorerEtalIA(gardien).raison, 'boss');
  assert.equal(gardien.sorcier.etalNiveau, 2);
  assert.equal(gardien.sorcier.or, 8);
});

test('en ligne, l’amélioration passe par l’arbitre et se lit dans la vue', () => {
  const etat = etatInitial(DECK, DECK, 7);
  etat.joueur.or = 2;
  assert.equal(rpgPvpAppliquer(etat, 'joueur', { type: 'ameliorer-etal' }).ok, true);
  assert.equal(rpgPvpVue(etat, 'joueur').joueur.etalNiveau, 2);
  assert.equal(etat.joueur.or, 0);
});

test('à l’étal et en main, l’illustration seule ; la colonne du téléphone couché s’élargit jusqu’au rail de vie', () => {
  const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');
  assert.match(lire('RpgDuelPage.jsx'), /className="rpg-hand__img"[\s\S]{0,500}?<RpgCadreCarte carte=\{carte\} table \/>\s*<RpgBadgeEffetPassif carte=\{carte\} \/>/);
  assert.match(lire('RpgMobaBoard.jsx'), /className="rpg-hand__img"[\s\S]{0,200}?<RpgCadreCarte carte=\{card\} table \/>/);
  // L'aperçu et les cartes des boosters gardent leur texte.
  assert.match(lire('RpgDuelPage.jsx'), /<RpgCadreCarte carte=\{carte\} entite=\{entite\} afficherActivation=\{false\} chrome=\{!faceSeulement\}[^/]*\/>/);
  assert.match(lire('RpgFaceCarte.jsx'), /<RpgCadreCarte carte=\{carte\} afficherActivation=\{false\} complete haute=\{haute\} chrome=\{chrome\} \/>/);
  const css = lire('rpg-etal.css');
  assert.match(css, /--pay-identite: min\(\s*clamp\(136px, 28vw, 300px\),\s*calc\(var\(--pay-rail-gauche\) - var\(--pay-bord\) - 4px\)/);
});
