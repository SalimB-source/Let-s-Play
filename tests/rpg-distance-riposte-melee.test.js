import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgBlesserCreature, rpgReglerHasard, rpgAttaquerCreature, rpgLancerAttaque, rpgReductionDegatsDistance } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, scoreFrappeIndividuelle } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { cardById } from '../src/games/rpgCards.js';
import { resultatBlocage } from '../src/games/rpgAI.js';
import { rpgMobaChoisirAttaqueIndividuelleIA } from '../src/games/rpgMobaAI.js';
const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function scene(mode, side, ciblee = false, cibleCarteId = 'chien-du-guet') {
  const moba = mode === 'Conquête';
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'neige'], sorcierCouleurs: ['sable', 'neige'], modeMana: 'essai', lignes: !moba, pvp: mode === 'PvP', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { main: [], or: 100, manaChoixEnAttente: null });
  const poser = (camp, carteId = 'chien-du-guet') => {
    d.tour = camp; d[camp].main = [carteId];
    const r = moba ? rpgMobaJouerCreature(d, camp, carteId, 'left', 0) : rpgJouerCreature(d, camp, carteId, null, { emplacement: 0 });
    assert.ok(r.ok, JSON.stringify(r)); return r.entite;
  };
  const a = poser(side), c = poser(autre(side), cibleCarteId); d.tour = side;
  Object.assign(a, { distance: true, coupRapide: ciblee, atk: 3, pv: 10, pvMax: 10, def: 10, ready: true, malInvocation: false });
  Object.assign(c, { atk: 4, pv: 8, pvMax: 8, def: 8, distance: false, coupRapide: false });
  rpgReglerHasard(d, () => .99);
  return { d, a, c, mode, side, jouer({ rater = false, attaquant = a } = {}) {
    const annonce = moba ? rpgMobaDeclarerAttaqueIndividuelle(d, side, attaquant.id, c.id)
      : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'attaquer', declarer: true, attaquants: [attaquant.id], cibleId: c.id })
        : rpgDeclarerAttaqueIndividuelleClassique(d, side, attaquant.id, c.id);
    assert.ok(annonce.ok, JSON.stringify(annonce));
    if (rater) { Object.assign(attaquant, { esquiveChance: 0, esquiveBaseIncluse: true }); rpgReglerHasard(d, () => 0); }
    const r = moba ? rpgMobaResoudreAttaqueIndividuelle(d, side)
      : mode === 'PvP' ? rpgPvpAppliquer(d, autre(side), { type: 'bloquer', blocages: {} })
        : rpgResoudreAttaqueIndividuelleClassique(d, side);
    assert.ok(r.ok, JSON.stringify(r)); return r;
  } };
}
function equiperCuirasse(d, mode, cote, cible) {
  d.tour = cote; d.phase = 'principale'; d[cote].main = ['cuirasse-de-sel'];
  const r = mode === 'Conquête' ? rpgMobaJouerArme(d, cote, 'cuirasse-de-sel', cible.id)
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: 'cuirasse-de-sel', cibleId: cible.id })
      : rpgJouerArme(d, cote, 'cuirasse-de-sel', cible.id);
  assert.ok(r.ok, JSON.stringify(r));
  d.tour = autre(cote); d.phase = 'principale';
  Object.assign(cible, { atk: 4, pv: 8, pvMax: 8, def: 8, distance: false, coupRapide: false });
}
function poserSecondTireur({ d, mode, side }) {
  d.tour = side; d.phase = 'principale'; d[side].main = ['chien-du-guet'];
  const r = mode === 'Conquête' ? rpgMobaJouerCreature(d, side, 'chien-du-guet', 'left', 1)
    : rpgJouerCreature(d, side, 'chien-du-guet', null, { emplacement: 1 });
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { distance: true, coupRapide: false, atk: 3, pv: 10, pvMax: 10, def: 10, ready: true, malInvocation: false });
  d.tour = side; d.phase = 'principale';
  return r.entite;
}
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) for (const ciblee of [false, true]) {
  const titre = `${mode} ${side}, tir ${ciblee ? 'ciblé' : 'ordinaire'}`;
  test(`${titre} : seule une attaque ordinaire reçoit la réponse de la mêlée, sans consommer son action`, () => {
    const { a, c, jouer } = scene(mode, side, ciblee);
    const actionAvant = { ready: c.ready, attaquee: c.attaquee };
    const res = jouer(); assert.equal(c.pv, 5); assert.equal(a.pv, ciblee ? 10 : 6);
    assert.deepEqual({ ready: c.ready, attaquee: c.attaquee }, actionAvant);
    if (mode !== 'PvP') assert.deepEqual(res.resume.blessures.map(b => b.entiteId), ciblee ? [c.id] : [c.id, a.id], 'attaque ciblée sans réponse, tir ordinaire puis retour');
  });
  test(`${titre} : pas de riposte posthume de la mêlée`, () => {
    const { d, a, c, jouer } = scene(mode, side, ciblee); c.pv = 3;
    jouer(); assert.equal(d[autre(side)].creatures.some(e => e.id === c.id), false); assert.equal(a.pv, 10);
  });
  test(`${titre} : seul un tir ordinaire peut recevoir le retour mortel de la mêlée`, () => {
    const { d, a, c, jouer } = scene(mode, side, ciblee); a.pv = 4;
    jouer(); assert.equal(c.pv, 5); assert.equal(d[side].creatures.some(e => e.id === a.id), ciblee);
  });
  for (const etat of ['gelToursRestants', 'etourdissementToursRestants']) test(`${titre} : cible neutralisée (${etat}), aucun retour`, () => {
    const { a, c, jouer } = scene(mode, side, ciblee); c[etat] = 1;
    jouer(); assert.equal(c.pv, 5); assert.equal(a.pv, 10);
  });
  test(`${titre} : l’Attaque ciblée n’est jamais attaquée en réponse ; Infiltration reste annulée par Clairvoyance`, () => {
    for (const clairvoyance of [false, true]) {
      const { a, c, jouer } = scene(mode, side, ciblee); a.infiltration = true; c.clairvoyance = clairvoyance;
      jouer(); assert.equal(a.pv, ciblee ? 10 : clairvoyance ? 6 : 10);
    }
  });
  test(`${titre} : seul un tir ordinaire provoque une réponse quand le tir rate`, () => {
    const { a, c, jouer } = scene(mode, side, ciblee);
    jouer({ rater: true }); assert.equal(c.pv, 8); assert.equal(a.pv, ciblee ? 10 : 6);
  });
  test(`${titre} : seule la capacité explicite Contre-attaque répond, même si le coup est mortel`, () => {
    for (const pv of [3, 8]) {
      const { a, c, jouer } = scene(mode, side, ciblee); c.pv = pv; c.contreAttaque = true;
      jouer(); assert.equal(a.pv, 6);
    }
  });
  test(`${titre} : une cible qui esquive ne répond qu’à un tir ordinaire`, () => {
    const { a, c, jouer } = scene(mode, side, ciblee); c.esquive = true; c.esquiveChance = 1;
    jouer(); assert.equal(c.pv, 8); assert.equal(a.pv, ciblee ? 10 : 6);
  });
}

test('une Attaque ciblée sans À distance n’est pas attaquée en réponse', () => {
  const { a, c, jouer } = scene('Duel', 'joueur', true); a.distance = false;
  jouer(); assert.equal(c.pv, 5); assert.equal(a.pv, 10);
});
test('le raccourci direct conserve la règle ciblée et l’exception de Contre-attaque', () => {
  const { d, a, c } = scene('Duel', 'joueur', true);
  assert.ok(rpgAttaquerCreature(d, 'joueur', a.id, c.id).ok);
  assert.equal(a.pv, 10, 'sans capacité de retour, la cible ne l’attaque pas');
  const avecContreAttaque = scene('Duel', 'joueur', true);
  avecContreAttaque.c.contreAttaque = true;
  assert.ok(rpgAttaquerCreature(avecContreAttaque.d, 'joueur', avecContreAttaque.a.id, avecContreAttaque.c.id).ok);
  assert.ok(avecContreAttaque.a.pv < 10, 'Contre-attaque demeure une exception explicite');
});
test('les échanges mêlée / mêlée et tireur / tireur restent simultanés', () => {
  for (const distance of [false, true]) {
    const { d, a, c, jouer } = scene('Duel', 'joueur'); a.distance = distance; c.distance = distance; a.pv = 4; c.pv = 3;
    jouer(); assert.equal(d.joueur.creatures.length, 0); assert.equal(d.sorcier.creatures.length, 0);
  }
});
test('les raccourcis historiques gardent le retour des tirs ordinaires, pas des Attaques ciblées', () => {
  for (const collectif of [false, true]) for (const pv of [3, 8]) {
    const { d, a, c } = scene('Duel', 'joueur', collectif); c.pv = pv;
    const r = collectif ? rpgLancerAttaque(d, 'joueur', [a.id], null, null, null, { [a.id]: c.id }) : rpgAttaquerCreature(d, 'joueur', a.id, c.id);
    assert.ok(r.ok, JSON.stringify(r)); assert.equal(a.pv, collectif || pv === 3 ? 10 : 6, `collectif=${collectif}, pv=${pv}`);
  }
});
test('le score IA tient compte du retour d’une mêlée survivante, pas d’une cible tuée', () => {
  const { d, a, c } = scene('Duel', 'joueur'); a.pv = 4;
  const danger = scoreFrappeIndividuelle(d, 'joueur', a, c);
  a.pv = 10;
  assert.ok(danger < scoreFrappeIndividuelle(d, 'joueur', a, c));
});
test('le score IA ignore les ripostes ordinaires contre Attaque ciblée mais compte Contre-attaque', () => {
  const { d, a, c } = scene('Duel', 'joueur', true); a.pv = 4; c.atk = 4; c.pv = 8;
  const sansTir = scoreFrappeIndividuelle(d, 'joueur', a, c);
  c.distance = true;
  assert.equal(scoreFrappeIndividuelle(d, 'joueur', a, c), sansTir, 'À distance ne renvoie pas sa volée contre Attaque ciblée');
  c.contreAttaque = true;
  assert.ok(scoreFrappeIndividuelle(d, 'joueur', a, c) < sansTir, 'la capacité explicite reste un risque');
});

for (const mode of ['Duel', 'PvP', 'Conquête']) {
  test(`${mode} : la lumière absorbe le tir mais la mêlée survivante répond`, () => {
    const { a, c, jouer } = scene(mode, 'joueur'); c.bouclierLumiere = true;
    jouer(); assert.equal(c.pv, 8); assert.equal(a.pv, 6); assert.equal(c.bouclierLumiere, false);
  });
  test(`${mode} : la riposte peut être esquivée par le tireur`, () => {
    const { a, c, jouer } = scene(mode, 'joueur'); a.esquiveChance = 1; a.esquiveBaseIncluse = true;
    jouer(); assert.equal(c.pv, 5); assert.equal(a.pv, 10);
  });
  test(`${mode} : un bouclier de lumière du tireur absorbe le retour`, () => {
    const { a, c, jouer } = scene(mode, 'joueur'); a.bouclierLumiere = true;
    jouer(); assert.equal(c.pv, 5); assert.equal(a.pv, 10); assert.equal(a.bouclierLumiere, false);
  });
  if (mode !== 'Conquête') test(`${mode} : Vol de vie s’applique au coup de retour`, () => {
    const { d, a, c, jouer } = scene(mode, 'joueur'); c.volDeVie = true;
    d.sorcier.pv = 10;
    jouer(); assert.equal(a.pv, 6); assert.equal(d.sorcier.pv, 12);
  });
}

test('la riposte différée conserve Fauchage et ses blessures secondaires', () => {
  const { d, a, c, jouer } = scene('Duel', 'joueur'); c.fauchage = true;
  d.joueur.invocationNormaleJouee = false; d.joueur.main = ['chien-du-guet'];
  const r = rpgJouerCreature(d, 'joueur', 'chien-du-guet', null, { emplacement: 1 }); assert.ok(r.ok);
  r.entite.pv = 10;
  const result = jouer();
  assert.equal(a.pv, 6); assert.equal(r.entite.pv, 8);
  assert.ok(result.resume.blessures.some(b => b.entiteId === r.entite.id && b.montant === 2));
});

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : la Cuirasse réduit de 1 chaque coup d’une créature À distance`, () => {
    const s = scene(mode, side);
    equiperCuirasse(s.d, mode, autre(side), s.c);
    const pvAvant = s.c.pv;
    s.jouer();
    assert.equal(s.c.pv, pvAvant - 2, 'le tir de 3 dégâts en inflige 2');
    assert.ok(s.d.log.some((ligne) => ligne.includes('protection contre les tirs')));
  });

  test(`${mode} ${side} : le Seigneur des mâchoires existant réduit aussi les tirs`, () => {
    const s = scene(mode, side, false, 'seigneur-des-machoires');
    s.jouer();
    assert.equal(s.c.pv, 6, 'le coup de 3 dégâts en inflige 2');
    assert.equal(cardById('seigneur-des-machoires').activation.nom, 'Lame de mer');
  });
}

for (const mode of ['Duel', 'PvP', 'Conquête']) test(`${mode} : la réduction s’applique à chaque coup, pas une fois par tour`, () => {
  const s = scene(mode, 'joueur');
  equiperCuirasse(s.d, mode, 'sorcier', s.c);
  const second = poserSecondTireur(s);
  const pvAvant = s.c.pv;
  s.jouer(); assert.equal(s.c.pv, pvAvant - 2);
  s.jouer({ attaquant: second }); assert.equal(s.c.pv, pvAvant - 4);
  assert.equal(s.d.log.filter((ligne) => ligne.includes('protection contre les tirs')).length, 2);
});

test('Cuirasse du Crocodile ne cumule pas une deuxième réduction de dégâts', () => {
  const s = scene('Duel', 'joueur', false, 'seigneur-des-machoires');
  equiperCuirasse(s.d, 'Duel', 'sorcier', s.c);
  s.jouer();
  assert.equal(s.c.pv, 6, 'la protection commune réduit le coup de 3 à 2, sans cumul');
});

test('la réduction ne vient pas de la seule inspiration du Lion', () => {
  const s = scene('Duel', 'joueur', false, 'lion-des-salines');
  s.jouer();
  assert.equal(s.c.pv, 5, 'le Lion sans Cuirasse réellement équipée reçoit les 3 dégâts');
  assert.equal(cardById('lion-des-salines').reductionDegatsDistance, undefined);
});

test('chaque chevalier de sel réduit de 1 les dégâts des créatures À distance', () => {
  const ids = ['chevalier-reptile-du-sel', 'chevalier-serpent-des-salines',
    'girafe-cuirasse-de-sel', 'chevalier-chat-cuirasse-de-sel', 'chevalier-dragon-des-salines'];
  for (const id of ids) {
    const cible = { carteId: id, pv: 6, def: 6 };
    assert.equal(rpgReductionDegatsDistance(cible), 1, id);
    assert.equal(rpgReductionDegatsDistance({ ...cible, silence: true }), 0, `${id}: Silence neutralise la protection`);
  }
  const sceneDragon = scene('Duel', 'joueur', false, 'chevalier-dragon-des-salines');
  sceneDragon.jouer();
  assert.equal(sceneDragon.c.pv, 6, 'le tir de 3 inflige 2 dégâts au Chevalier-dragon');
});

test('la réduction de la Cuirasse ne s’applique ni aux coups de mêlée ni aux capacités', () => {
  const melee = scene('Duel', 'joueur');
  equiperCuirasse(melee.d, 'Duel', 'sorcier', melee.c);
  melee.a.distance = false;
  const pvAvantMelee = melee.c.pv;
  melee.jouer();
  assert.equal(melee.c.pv, pvAvantMelee - 3);

  const effet = scene('Duel', 'joueur');
  equiperCuirasse(effet.d, 'Duel', 'sorcier', effet.c);
  const blessure = rpgBlesserCreature(effet.d, 'sorcier', effet.c.id, 3, null, null,
    'effet-creature', 'test-capacite', { cote: 'joueur', id: effet.a.id }, 'joueur');
  assert.equal(blessure.recus, 3);
});

for (const mode of ['Duel', 'PvP']) test(`${mode} : l’IA évalue les dégâts réduits contre la Cuirasse`, () => {
  const s = scene(mode, 'joueur');
  equiperCuirasse(s.d, mode, 'sorcier', s.c);
  Object.assign(s.c, { pv: 3, pvMax: 3, def: 3, esquiveChance: 0, esquiveBaseIncluse: true });
  const avecCuirasse = resultatBlocage(s.a, s.c);
  const sansCuirasse = resultatBlocage(s.a, { ...s.c, arme: null, armes: [], esquive: false });
  assert.equal(avecCuirasse.bloqueurMeurt, false);
  assert.equal(sansCuirasse.bloqueurMeurt, true);
  assert.ok(scoreFrappeIndividuelle(s.d, 'joueur', s.a, { ...s.c, arme: null, armes: [], esquive: false })
    > scoreFrappeIndividuelle(s.d, 'joueur', s.a, s.c));
});

test('le texte et les fiches affichent la réduction sans remplacer les capacités existantes', () => {
  const cuirasse = cardById('cuirasse-de-sel');
  const crocodile = cardById('seigneur-des-machoires');
  assert.equal(cuirasse.donne.reductionDegatsDistance, 1);
  assert.match(cuirasse.text, /Chaque coup d’une créature À distance lui inflige 1 dégât de moins/);
  assert.equal(crocodile.reductionDegatsDistance, 1);
  assert.match(crocodile.text, /Chaque coup d’une créature À distance lui inflige 1 dégât de moins/);
  assert.equal(crocodile.activation.nom, 'Lame de mer');
});

test('les raccourcis et le combat collectif réduisent aussi le coup de la créature À distance', () => {
  const direct = scene('Duel', 'joueur');
  equiperCuirasse(direct.d, 'Duel', 'sorcier', direct.c);
  assert.ok(rpgAttaquerCreature(direct.d, 'joueur', direct.a.id, direct.c.id).ok);
  assert.equal(direct.c.pv, 6);

  const collectif = scene('Duel', 'joueur');
  equiperCuirasse(collectif.d, 'Duel', 'sorcier', collectif.c);
  collectif.c.ready = true;
  const resultat = rpgLancerAttaque(collectif.d, 'joueur', [collectif.a.id], {
    [collectif.a.id]: [collectif.c.id],
  });
  assert.ok(resultat.ok, JSON.stringify(resultat));
  assert.equal(collectif.c.pv, 6);
});

test('le résumé d’une Attaque ciblée rapporte les dégâts nets, sans double réduction', () => {
  const s = scene('Duel', 'joueur', true);
  equiperCuirasse(s.d, 'Duel', 'sorcier', s.c);
  const resultat = rpgLancerAttaque(s.d, 'joueur', [s.a.id], {}, null, null, { [s.a.id]: s.c.id });
  assert.ok(resultat.ok, JSON.stringify(resultat));
  assert.equal(s.c.pv, 6);
  assert.equal(resultat.resume.coupsRapides[0].degats, 2);
});

test('deux tirs simultanés contre la Cuirasse subissent chacun leur réduction', () => {
  const s = scene('Duel', 'joueur', true);
  equiperCuirasse(s.d, 'Duel', 'sorcier', s.c);
  const second = poserSecondTireur(s);
  s.a.coupRapide = true; second.coupRapide = true;
  const resultat = rpgLancerAttaque(s.d, 'joueur', [s.a.id, second.id], {}, null, null, {
    [s.a.id]: s.c.id, [second.id]: s.c.id,
  });
  assert.ok(resultat.ok, JSON.stringify(resultat));
  assert.equal(s.c.pv, 4, 'deux tirs de 3 infligent chacun 2');
  assert.deepEqual(resultat.resume.coupsRapides.map((coup) => coup.degats), [2, 2]);
  assert.equal(s.d.log.filter((ligne) => ligne.includes('protection contre les tirs')).length, 2);
});

test('un tir ramené à zéro garde le déclenchement de Contre-attaque', () => {
  const s = scene('Duel', 'joueur', true);
  equiperCuirasse(s.d, 'Duel', 'sorcier', s.c);
  s.a.atk = 1; s.a.pv = 10; s.c.contreAttaque = true; s.c.atk = 4;
  const resultat = rpgLancerAttaque(s.d, 'joueur', [s.a.id], {}, null, null, { [s.a.id]: s.c.id });
  assert.ok(resultat.ok, JSON.stringify(resultat));
  assert.equal(s.c.pv, 8, 'la réduction absorbe entièrement le tir d’un point');
  assert.equal(s.a.pv, 6, 'la Contre-attaque reste déclenchée par le coup porté');
});

test('l’IA MOBA simule les attaques avec la réduction et laisse le duel réel intact', () => {
  const s = scene('Conquête', 'joueur');
  equiperCuirasse(s.d, 'Conquête', 'sorcier', s.c);
  Object.assign(s.c, { atk: 1, pv: 3, pvMax: 3, def: 3, esquiveChance: 0, esquiveBaseIncluse: true });
  const avant = JSON.stringify(s.d);
  const choix = rpgMobaChoisirAttaqueIndividuelleIA(s.d, 'joueur');
  assert.ok(choix);
  assert.equal(choix.attaquantId, s.a.id);
  assert.equal(choix.cibleId, s.c.id);
  assert.equal(JSON.stringify(s.d), avant, 'la simulation de l’IA ne change pas le duel réel');

  const copie = JSON.parse(avant); rpgReglerHasard(copie, () => .99);
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(copie, 'joueur', choix.attaquantId, choix.cibleId, choix.voie).ok);
  assert.ok(rpgMobaResoudreAttaqueIndividuelle(copie, 'joueur').ok);
  assert.equal(copie.sorcier.creatures[0].pv, 1, '3 PV moins le tir réduit à 2');
});
