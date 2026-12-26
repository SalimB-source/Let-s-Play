import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgLancerAttaque, rpgReglerHasard, rpgDefendre } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

function partie(mode, cote, contreAttaquant, contreBloqueur, fatal, carteBloqueur = null) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'tenebres'], sorcierCouleurs: ['sable', 'tenebres'],
    modeMana: 'essai', lignes: mode !== 'Conquête', pvp: true, rng: () => .99,
  });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false,
    manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, main: [], manaChoixEnAttente: false });
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const poser = (camp, contre, carteId = null) => {
    d.tour = camp;
    const id = carteId ?? (contre ? 'lestrygon-en-armure' : 'chien-du-guet');
    d[camp].main.push(id);
    const r = d.moba ? rpgMobaJouerCreature(d, camp, id, 'left', 0) : rpgJouerCreature(d, camp, id, null, { emplacement: 0 });
    assert.ok(r.ok, JSON.stringify(r));
    return r.entite;
  };
  // Les porteurs imprimés de Contre-attaque sont Défenseurs et n'attaquent pas : on la prête à un Chien.
  const a = poser(cote, false), b = poser(adv, contreBloqueur, carteBloqueur);
  Object.assign(a, { atk: fatal ? 10 : 3, pv: 10, pvMax: 10, def: 10, ready: true, malInvocation: false, contreAttaque: contreAttaquant });
  if (!carteBloqueur) Object.assign(b, { atk: 2, pv: 8, pvMax: 8, def: 8 });
  Object.assign(b, { ready: true, malInvocation: false });
  d.tour = cote;
  const jouer = () => {
    if (mode === 'Conquête') {
      assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, cote, a.id, b.id).ok);
      return rpgMobaResoudreAttaqueIndividuelle(d, cote);
    }
    if (mode === 'PvP') {
      assert.ok(rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: b.id }).ok);
      return rpgPvpAppliquer(d, adv, { type: 'bloquer', blocages: {} });
    }
    if (mode === 'Blocages assignés') return rpgLancerAttaque(d, cote, [a.id], { [a.id]: [b.id] });
    const decl = rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, b.id);
    assert.ok(decl.ok, JSON.stringify(decl));
    return rpgResoudreAttaqueIndividuelleClassique(d, cote);
  };
  return { d, a, b, adv, jouer };
}

for (const mode of ['Duel', 'PvP', 'Conquête', 'Blocages assignés']) {
  for (const cote of ['joueur', 'sorcier']) {
    for (const [contreAttaquant, contreBloqueur] of [[true, false], [false, true], [true, true]]) {
      for (const fatal of [false, true]) {
        test(`${mode}, ${cote} : blocage avec Contre-attaque ${contreAttaquant ? 'attaquant' : ''}/${contreBloqueur ? 'bloqueur' : ''}${fatal ? ', coup fatal' : ''}`, () => {
          const { d, a, b, adv, jouer } = partie(mode, cote, contreAttaquant, contreBloqueur, fatal);
          const pvSorcier = d[cote].pv, pvAdverse = d[adv].pv;
          const r = jouer();
          assert.ok(r.ok, JSON.stringify(r));
          assert.equal(a.pv, 8, 'le bloqueur frappe une fois en retour, même si le coup reçu est fatal');
          if (fatal) assert.equal(d[adv].creatures.some(e => e.id === b.id), false);
          else assert.equal(b.pv, 5, 'l’attaquant frappe une seule fois');
          assert.equal(d[cote].pv, pvSorcier);
          assert.equal(d[adv].pv, pvAdverse);
          assert.equal((d.combatAnimations ?? []).filter(e => e.type === 'contre-attaque').length, 0,
            'la capacité Contre-attaque n’ajoute pas de seconde frappe au combat de mêlée');
        });
      }
    }
  }
}

for (const mode of ['Duel', 'PvP', 'Conquête']) {
  test(`${mode} : un Blocage déclenché n’annule pas le coup en retour face à Contre-attaque`, () => {
    const { d, a, b, adv, jouer } = partie(mode, 'joueur', true, false, false);
    d.tour = adv; assert.ok(rpgDefendre(d, adv, b.id).ok); d.tour = 'joueur';
    let jets = 0; rpgReglerHasard(d, () => jets++ === 0 ? .01 : .99);
    assert.ok(jouer().ok);
    assert.equal(b.pv, 7, '8 PV + 2 DEF de Blocage − 3 dégâts');
    assert.equal(a.pv, 8, 'le bloqueur inflige toujours ses 2 dégâts');
    assert.equal(d.combatAnimations.filter(e => e.type === 'blocage').length, 1);
  });
}


// Un seul jet bas déclenche le vrai Blocage préparé. Les jets suivants
// évitent Esquive et les autres procs : on isole la riposte létale.
for (const mode of ['Duel', 'PvP', 'Conquête']) {
  for (const cote of ['joueur', 'sorcier']) {
    for (const fatal of [false, true]) {
      test(`${mode}, ${cote} : Blocage préparé, attaquant tué en retour${fatal ? ' et double mort' : ''}`, () => {
        const { d, a, b, adv, jouer } = partie(mode, cote, true, false, false, 'gardienne-des-portes-de-sable');
        d.tour = adv; assert.ok(rpgDefendre(d, adv, b.id).ok); d.tour = cote;
        const pvBloqueur = b.pv;
        Object.assign(a, { pv: b.atk, def: b.atk, pvMax: b.atk, atk: fatal ? b.pv + 3 : 1 });
        let jets = 0;
        rpgReglerHasard(d, () => jets++ === 0 ? .01 : .99);
        assert.ok(jouer().ok);
        assert.equal(d.combatAnimations.filter(e => e.type === 'blocage').length, 1, 'Blocage réellement déclenché');
        assert.equal(d[cote].creatures.some(e => e.id === a.id), false, 'l’attaquant disparaît du plateau');
        assert.ok(d[cote].cimetiere.includes(a.carteId), 'l’attaquant est bien au cimetière');
        if (fatal) {
          assert.equal(d[adv].creatures.some(e => e.id === b.id), false);
          assert.ok(d[adv].cimetiere.includes('gardienne-des-portes-de-sable'));
        } else {
          assert.equal(b.pv, pvBloqueur + 2 - 1, 'le bonus de Blocage ne supprime pas les blessures reçues');
        }
      });
    }
  }
}
