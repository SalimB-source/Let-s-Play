import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { cardById, RPG_ARME_CARDS, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgActiverCapacite, rpgResoudreEchangeIndividuelClassique, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';

const hache = 'hache-du-faucheur';
const ajouts = ['berserk-des-trois-hivers', 'berserk-du-crepuscule', 'oni-de-la-fournaise', 'kraken'];
function partie(moba = false) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, lignes: !moba, modeMana: 'essai', joueurCouleurs: ['neige'], sorcierCouleurs: ['neige'] });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  d.joueur.or = d.sorcier.or = 100;
  rpgReglerHasard(d, () => .99); return d;
}
function poser(d, cote, id = 'chien-du-guet', emplacement = 0) {
  d.tour = cote; d[cote].main.push(id); d[cote].invocationNormaleJouee = false;
  const r = rpgJouerCreature(d, cote, id, null, { emplacement });
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { malInvocation: false, ready: true, tourPose: 0 }); return r.entite;
}
function equiper(d, c, id = hache) {
  d.tour = 'joueur'; d.phase = 'principale'; d.joueur.main.push(id);
  const r = rpgJouerArme(d, 'joueur', id, c.id); assert.ok(r.ok, JSON.stringify(r));
}
function combattre(d, a, b) {
  d.tour = 'joueur'; d.phase = 'blocage'; d.fenetreReponse = true;
  d.combatDeclare = { cote: 'joueur', attaquants: [a.id], cibleIndividuelle: { cibleId: b.id, ciblee: false } };
  assert.ok(rpgResoudreEchangeIndividuelClassique(d, 'joueur', a.id, b.id, false).ok);
}

test('catalogue : quatre nouveaux Fauchages, hache +2/+0, badge et illustration locale', () => {
  for (const id of [...ajouts, hache]) {
    const c = cardById(id); assert.ok(c); assert.ok(RPG_DUEL_CARDS.some(c => c.id === id));
    assert.match(c.text, /Fauchage/);
    assert.ok(pastillesPourCarte(c).some(p => p.cle === 'fauchage'));
    assert.match(rpgMobaNotesCarte(c).join(' '), /Fauchage.*ne s’applique pas/);
  }
  assert.equal(RPG_ARME_CARDS.filter(c => c.id === hache).length, 1);
  assert.deepEqual(cardById(hache).bonus, { atk: 2, def: 0 });
  assert.deepEqual(cardById(hache).donne, { fauchage: true });
  assert.match(cardArt(hache), /cards\/hache-du-faucheur\.jpg/);
  assert.ok(existsSync(new URL('../public/cards/hache-du-faucheur.jpg', import.meta.url)));
  const image = readFileSync(new URL('../public/cards/hache-du-faucheur.jpg', import.meta.url));
  assert.ok(image.length > 10000);
});

test('la hache paie son coût, accorde exactement +2 ATQ et Fauchage sans modifier les PV', () => {
  const d = partie(), c = poser(d, 'joueur');
  const avant = { atk: c.atk, def: c.def, pv: c.pv, pvMax: c.pvMax, or: d.joueur.or };
  equiper(d, c);
  assert.equal(d.joueur.or, avant.or - 3);
  assert.equal(c.atk, avant.atk + 2); assert.equal(c.def, avant.def);
  assert.equal(c.pv, avant.pv); assert.equal(c.pvMax, avant.pvMax); assert.equal(c.fauchage, true);
  const vue = rpgPvpVue(d, 'sorcier'); assert.equal(vue.sorcier.creatures[0].fauchage, true);
});

test('paiement refusé sans mutation et attachement via intention PvP', () => {
  const d = partie(), c = poser(d, 'joueur'); d.joueur.main.push(hache); d.joueur.or = 2;
  const avant = JSON.stringify(d);
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'jouer-carte', carteId: hache, cibleId: c.id }).ok, false);
  assert.equal(JSON.stringify(d), avant);
  d.joueur.or = 3;
  assert.ok(rpgPvpAppliquer(d, 'joueur', { type: 'jouer-carte', carteId: hache, cibleId: c.id }).ok);
  assert.equal(d.joueur.creatures[0].fauchage, true);
});

test('Fauchage accordé touche les voisins et non les alliés, sans dégâts doublés', () => {
  const d = partie(), a = poser(d, 'joueur'), allie = poser(d, 'joueur', 'chien-du-guet', 1);
  const cible = poser(d, 'sorcier'), voisin = poser(d, 'sorcier', 'chien-du-guet', 1);
  for (const e of [a, allie, cible, voisin]) Object.assign(e, { atk: 0, pv: 20, def: 20, pvMax: 20 });
  equiper(d, a); a.atk = 5;
  combattre(d, a, cible);
  assert.equal(cible.pv, 15); assert.equal(voisin.pv, 18, 'moitié arrondie vers le bas');
  assert.equal(allie.pv, 20); assert.equal(a.pv, 20);
});

test('remplacement et destruction retirent Fauchage prêté, mais gardent Fauchage imprimé', () => {
  for (const id of ['chien-du-guet', 'berserk-des-trois-hivers']) for (const destruction of [false, true]) {
    const d = partie(), a = poser(d, 'joueur', id); const atk = a.atk;
    equiper(d, a);
    if (destruction) {
      const source = poser(d, 'sorcier', 'gardien-de-la-porte-ardente');
      const r = rpgActiverCapacite(d, 'sorcier', source.id, a.id); assert.ok(r.ok, JSON.stringify(r));
      assert.equal(a.atk, atk);
    } else equiper(d, a, 'sandales-de-tislit');
    assert.equal(a.fauchage, id !== 'chien-du-guet');
    assert.ok(d.joueur.cimetiere.includes(hache));
  }
});

test('la hache est jouable en Conquête ; ses bonus restent sans dégâts de voisinage', () => {
  const d = partie(true);
  const poserMoba = (cote, slot) => {
    d.tour = cote; d[cote].main.push('chien-du-guet'); d[cote].invocationNormaleJouee = false;
    const r = rpgMobaJouerCreature(d, cote, 'chien-du-guet', 'left', slot); assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0 }); return r.entite;
  };
  const a = poserMoba('joueur', 0), cible = poserMoba('sorcier', 0), voisin = poserMoba('sorcier', 1);
  Object.assign(cible, { pv: 20, def: 20, pvMax: 20, atk: 0 });
  const pv = voisin.pv, atk = a.atk;
  d.tour = 'joueur'; d.joueur.main.push(hache);
  assert.ok(rpgMobaJouerArme(d, 'joueur', hache, a.id).ok);
  assert.equal(a.atk, atk + 2);
  const annonce = rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, cible.id); assert.ok(annonce.ok, JSON.stringify(annonce));
  const r = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur'); assert.ok(r.ok, JSON.stringify(r));
  assert.equal(voisin.pv, pv);
  assert.equal((d.combatAnimations ?? []).some(a => a.type === 'fauchage'), false, 'pas d’animation d’un effet inactif en Conquête');
});

test('Fauchage imprimé et prêté ne se cumulent pas en deux déclenchements', () => {
  const d = partie(), a = poser(d, 'joueur', 'berserk-des-trois-hivers');
  const cible = poser(d, 'sorcier'), voisin = poser(d, 'sorcier', 'chien-du-guet', 1);
  for (const e of [cible, voisin]) Object.assign(e, { atk: 0, pv: 20, def: 20, pvMax: 20 });
  assert.equal(a.fauchage, true, 'mot-clé imprimé présent dès l’invocation');
  equiper(d, a); a.atk = 5;
  combattre(d, a, cible);
  assert.equal(voisin.pv, 18, 'un seul Fauchage, même avec deux sources');
});

test('le badge Fauchage de l’entité apparaît et disparaît avec la hache', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { createServer } = await import('vite');
  const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { IconesCarte } = await vite.ssrLoadModule('/src/games/effetIcons.jsx');
    const d = partie(), a = poser(d, 'joueur');
    const rendu = () => renderToStaticMarkup(React.createElement(IconesCarte, { carte: cardById(a.carteId), entite: a }));
    assert.doesNotMatch(rendu(), /data-effet="fauchage"/);
    equiper(d, a); assert.match(rendu(), /data-effet="fauchage"/);
    equiper(d, a, 'sandales-de-tislit'); assert.doesNotMatch(rendu(), /data-effet="fauchage"/);
  } finally { await vite.close(); }
});
