import { effetsDetailles } from '../src/games/effetIcons.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgCiblesActivationLegales, rpgActiverCapacite,
  rpgResoudreEffetCreatureEnAttente, rpgReprendreActivationApresFlash, rpgFinDeTour, rpgBlesserCreature, rpgDeclencherBlocage, rpgLancerMagie, rpgJouerArme, rpgPeutAttaquer, rpgPeutDefendre, rpgPeutActiverCapacite, rpgReglerHasard, rpgCiblesContresortBoualem, rpgResoudreContresortBoualem } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: true, rng: () => .9 });
  d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  d.numeroTour = 10; d.premierTour = false;
  for (const cote of ['joueur', 'sorcier']) {
    d[cote].main = []; d[cote].deck = []; d[cote].manaChoixEnAttente = null;
    d[cote].or = 100;
  }
  if (!moba) d.lignes = true;
  return d;
}
function poser(d, cote, carteId, emplacement = 0) {
  d.tour = cote; d[cote].invocationNormaleJouee = false; d[cote].main.push(carteId);
  if (d.moba) { d.moba.creaturesJouees[cote] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[cote] = []; }
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carteId, 'left', emplacement)
    : rpgJouerCreature(d, cote, carteId);
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false });
  if (!d.moba) r.entite.emplacement = emplacement;
  return r.entite;
}
function activer(d, cote, source, cible, options = {}) {
  d.tour = cote;
  const r = d.moba ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: cible?.id ?? null, ...options })
    : rpgActiverCapacite(d, cote, source.id, cible?.id ?? null, options);
  assert.ok(r.ok, JSON.stringify(r));
  if (r.effetEnAttente) assert.ok(rpgResoudreEffetCreatureEnAttente(d, autre(cote)).ok);
  return r;
}

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel'} ${cote}`;
  test(`${mode} : une aura de défense n’efface pas la blessure ni la Furie`, () => {
    const d = partie(moba), v = poser(d, cote, 'gardien-viking-du-fjord', 1);
    rpgBlesserCreature(d, cote, v.id, 1);
    assert.equal(v.furieDeclenchee, true);
    const attaque = v.atk, blessures = v.pvMax - v.pv;
    const g = poser(d, cote, 'guerrier-au-bouclier-rond', 0);
    rpgBlesserCreature(d, cote, v.id, 0);
    assert.equal(v.pvMax - v.pv, blessures);
    assert.equal(v.furieDeclenchee, true); assert.equal(v.atk, attaque);
    rpgBlesserCreature(d, cote, g.id, 99);
    assert.equal(v.pvMax - v.pv, blessures);
    assert.equal(v.furieDeclenchee, true); assert.equal(v.atk, attaque);
  });
}

test('un renfort temporaire ne soigne pas et son expiration conserve la Furie', () => {
  const d = partie(), v = poser(d, 'joueur', 'gardien-viking-du-fjord');
  rpgBlesserCreature(d, 'joueur', v.id, 1);
  d.joueur.main.push('essor-des-dragons');
  assert.ok(rpgLancerMagie(d, 'joueur', 'essor-des-dragons', v.id).ok);
  if (d.effetCreatureEnAttente) rpgResoudreEffetCreatureEnAttente(d, 'sorcier');
  assert.equal(v.pvMax - v.pv, 1); assert.equal(v.furieDeclenchee, true);
  rpgFinDeTour(d);
  assert.equal(v.pvMax - v.pv, 1); assert.equal(v.furieDeclenchee, true);
});

test('un vrai soin complet éteint la Furie même avec une défense renforcée', () => {
  const d = partie(), v = poser(d, 'joueur', 'gardien-viking-du-fjord', 1);
  rpgBlesserCreature(d, 'joueur', v.id, 1);
  poser(d, 'joueur', 'guerrier-au-bouclier-rond', 0);
  rpgBlesserCreature(d, 'joueur', v.id, 0);
  assert.equal(v.furieDeclenchee, true);
  d.joueur.main.push('festin-des-vaillants');
  assert.ok(rpgLancerMagie(d, 'joueur', 'festin-des-vaillants').ok);
  assert.equal(v.pv, v.pvMax); assert.equal(v.furieDeclenchee, false);
});

test('une arme n’éteint pas la Furie et les dégâts absorbés seuls ne la déclenchent pas', () => {
  for (const blesse of [true, false]) {
    const d = partie(), v = poser(d, 'joueur', 'gardien-viking-du-fjord');
    if (blesse) rpgBlesserCreature(d, 'joueur', v.id, 1);
    d.joueur.main.push('cuirasse-de-sel');
    assert.ok(rpgJouerArme(d, 'joueur', 'cuirasse-de-sel', v.id).ok);
    if (!blesse) rpgBlesserCreature(d, 'joueur', v.id, 1);
    assert.equal(v.furieDeclenchee, blesse);
  }
});
