import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { EFFET_DEFINITIONS } from '../src/games/effetIcons.js';
import { rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';
import * as e from '../src/games/rpgDuel.js';
import * as solo from '../src/games/rpgCombatIndividuelClassique.js';
import * as m from '../src/games/rpgMobaLocal.js';

function partie(moba, cote = 'joueur', id = 'fennec-des-decombres') {
  const d = (moba ? m.rpgMobaNouveauDuel : e.rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true }, tour: cote, phase: 'principale' });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 20, manaChoixEnAttente: false, main: [], deck: [] });
  e.rpgReglerHasard(d, () => .99);
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  function poser(camp, carte) {
    d.tour = camp; d.phase = 'principale'; d[camp].main = [carte];
    const r = moba ? m.rpgMobaJouerCreature(d, camp, carte, 'left', 0) : e.rpgJouerCreature(d, camp, carte);
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false });
    return r.entite;
  }
  const source = poser(cote, id);
  d[cote].deck = ['gerboise-des-ruines', 'chien-du-guet'];
  d[cote].main = ['gerboise-des-ruines'];
  const etatCartes = () => ({ main: [...d[cote].main], deck: [...d[cote].deck], cimetiere: [...d[cote].cimetiere] });
  function attaque(cibleId = null) {
    d.tour = cote; d.phase = 'principale';
    const declarer = moba ? m.rpgMobaDeclarerAttaqueIndividuelle : solo.rpgDeclarerAttaqueIndividuelleClassique;
    const resoudre = moba ? m.rpgMobaResoudreAttaqueIndividuelle : solo.rpgResoudreAttaqueIndividuelleClassique;
    const annonce = declarer(d, cote, source.id, cibleId, 'left'); assert.ok(annonce.ok, JSON.stringify(annonce));
    const r = resoudre(d, cote); assert.ok(r.ok, JSON.stringify(r)); return r;
  }
  return { d, source, cote, adv, poser, attaque, etatCartes };
}

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const label = `${moba ? 'Conquête' : 'Duel/PvP'} ${cote}`;
  test(`${label} : Butin donne 1 or sans piocher ni défausser`, () => {
    const p = partie(moba, cote), cartes = p.etatCartes(), avant = p.d[cote].or, ennemi = p.d[p.adv].or;
    const r = p.attaque(); assert.ok(r.resume.frappeSorcier > 0);
    assert.equal(p.d[cote].or, avant + 1); assert.equal(p.d[p.adv].or, ennemi);
    assert.deepEqual(p.etatCartes(), cartes); assert.ok(!p.d[cote].defausseEnAttente);
    assert.ok(p.d.animationsOr.some(a => a.cote === cote && a.montant === 1 && a.origine.entiteId === p.source.id));
  });
  test(`${label} : une grosse frappe ne donne qu’une pièce`, () => {
    const p = partie(moba, cote); p.source.atk = 10;
    const avant = p.d[cote].or; p.attaque(); assert.equal(p.d[cote].or, avant + 1);
  });
  test(`${label} : pas de Butin contre une créature, même avec Overkill`, () => {
    const p = partie(moba, cote), cible = p.poser(p.adv, 'chien-du-guet');
    Object.assign(cible, { atk: 0, pv: 20, pvMax: 20, def: 1, esquive: false });
    Object.assign(p.source, { atk: 10, overkill: true });
    const avant = p.d[cote].or; p.attaque(cible.id);
    assert.equal(p.d[cote].or, avant); assert.ok(!p.d.log.some(l => /Butin —/.test(l)));
  });
  test(`${label} : une frappe absorbée par le brouillard ne donne rien`, () => {
    const p = partie(moba, cote); p.d.brouillardCombat = true;
    const avant = p.d[cote].or; p.attaque(); assert.equal(p.d[cote].or, avant);
  });
  test(`${label} : une créature sans Butin ne gagne pas d’or`, () => {
    const p = partie(moba, cote, 'gerboise-des-ruines');
    const avant = p.d[cote].or; p.attaque(); assert.equal(p.d[cote].or, avant);
  });
}

test('catalogue : les textes explicites de Butin annoncent l’or, pas une pioche/défausse', () => {
  for (const c of RPG_DUEL_CARDS.filter(c => c.butin && /Butin\s*—/.test(c.text))) {
    assert.match(c.text, /son contrôleur gagne 1 or/, c.id);
    assert.doesNotMatch(c.text, /Butin —[^.]*pioche/, c.id);
  }
  assert.match(EFFET_DEFINITIONS.butin, /gagne 1 or/);
  assert.match(rpgMobaNotesCarte(cardById('chien-du-guet')).join(' '), /gagne 1 or/);
});

test('attaque directe historique : Butin reste un gain d’or sans mouvement de cartes', () => {
  const p = partie(false), cartes = p.etatCartes(), avant = p.d.joueur.or;
  assert.ok(e.rpgAttaquerSorcier(p.d, 'joueur', p.source.id).ok);
  assert.equal(p.d.joueur.or, avant + 1); assert.deepEqual(p.etatCartes(), cartes);
});

test('combat collectif : chaque porteur qui touche directement rapporte une pièce', () => {
  const p = partie(false);
  p.source.atk = 1;
  // Une seconde présence, sans repayer ni réutiliser la même identité en jeu.
  const second = { ...p.source, id: `${p.source.id}-second` };
  p.d.joueur.creatures.push(second);
  const avant = p.d.joueur.or, cartes = p.etatCartes();
  const r = e.rpgLancerAttaque(p.d, 'joueur', [p.source.id, second.id], {});
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(p.d.joueur.or, avant + 2); assert.deepEqual(p.etatCartes(), cartes);
});

test('Butin élémentaire du Sable : même récompense en or, chance inchangée', () => {
  const p = partie(false, 'joueur', 'guetteur-du-beffroi');
  const cartes = p.etatCartes(), avant = p.d.joueur.or;
  e.rpgReglerHasard(p.d, () => 0);
  const r = e.rpgLancerAttaque(p.d, 'joueur', [p.source.id], {}); assert.ok(r.ok, JSON.stringify(r));
  assert.equal(p.d.joueur.or, avant + 1); assert.deepEqual(p.etatCartes(), cartes);
});

test('Masque du guetteur : sa propre pioche/défausse reste distincte de Butin', () => {
  const masque = cardById('masque-du-guetteur');
  assert.deepEqual(masque.porteurBlesseSorcier, { type: 'pioche-defausse', pioche: 1, defausse: 1 });
  assert.equal(masque.butin, undefined);
});

test('combat collectif : les dégâts excédentaires ne sont pas un contact direct de Butin', () => {
  const p = partie(false), cible = p.poser('sorcier', 'chien-du-guet');
  Object.assign(cible, { atk: 0, pv: 20, pvMax: 20, def: 20 });
  Object.assign(p.source, { atk: 30, overkill: true });
  p.d.tour = 'joueur'; p.d.phase = 'principale';
  const r = e.rpgLancerAttaque(p.d, 'joueur', [p.source.id], { [p.source.id]: [cible.id] });
  assert.ok(r.ok, JSON.stringify(r)); assert.ok(r.resume.frappeSorcier > 0);
  assert.ok(!p.d.log.some(l => /Butin —/.test(l)));
});
