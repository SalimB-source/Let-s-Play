import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgActiverEffetReponse } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaLancerMagie, rpgMobaJouerCreature, rpgMobaActiverEffetReponse } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote) {
  const d = (mode === 'conquete' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'neige'], sorcierCouleurs: ['sable', 'neige'], rng: () => .99, pvp: mode === 'pvp' });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of [d.joueur, d.sorcier]) Object.assign(camp, { or: 50, main: [], deck: [], manaChoixEnAttente: false });
  d.animationsOr = [];
  return d;
}
function placer(d, cote, id) {
  const c = cardById(id);
  const e = { id: `${cote}-${id}`, carteId: id, name: c.name, pv: c.def, pvMax: c.def, atk: c.atk, ready: true, malInvocation: false };
  d[cote].creatures.push(e);
  return e;
}

for (const mode of ['duel', 'pvp', 'conquete']) for (const cote of ['joueur', 'sorcier']) {
  for (const id of ['rapport-du-greffier', 'offrande-de-lin', 'gardienne-des-portes-de-sable', 'dune-marchante']) {
    // Les anciens sorts ne se jouent plus en Conquête.
    if (mode === 'conquete' && cardById(id).kind === 'magie') continue;
    test(`${mode} ${cote} : ${id} contrée rembourse la moitié du coût imprimé`, () => {
      let d = partie(mode, cote);
      const carte = cardById(id), creature = carte.kind === 'creature';
      const defenseur = autre(cote);
      const contreId = creature ? 'garde-du-voile' : 'ombre-des-hauts-fonds';
      let entite;
      if (mode === 'conquete') {
        d.tour = defenseur; d[defenseur].main = [contreId];
        entite = rpgMobaJouerCreature(d, defenseur, contreId, 'left', 0).entite;
        assert.ok(entite); d.tour = cote;
      } else entite = placer(d, defenseur, contreId);
      d[cote].main = [id]; d[cote].deck = ['chien-du-guet', 'loup-des-neiges'];
      d[cote].or = carte.cost;
      const pvAvant = d[cote].pv;
      const voiePrix = d.moba?.lanes.find(l => l.id === 'left');
      const pvVoieAvant = voiePrix?.hp[cote];
      const orDefenseur = d[defenseur].or;
      if (mode === 'conquete') {
        const annonce = creature
          ? rpgMobaJouerCreature(d, cote, id, 'right', 0, { ouvrirReponse: true })
          : rpgMobaLancerMagie(d, cote, id, null, carte.prixPv ? 'left' : null, null, { ouvrirReponse: true });
        assert.ok(annonce.creatureEnAttente || annonce.sortEnAttente, JSON.stringify(annonce));
        assert.equal(d[cote].or, 0, 'coût réservé avant réponse');
        d = JSON.parse(JSON.stringify(d));
      } else {
        d.annonce = { cote, carteId: id }; d.fenetreReponse = true;
      }
      const repondre = () => mode === 'conquete'
        ? rpgMobaActiverEffetReponse(d, defenseur, entite.id)
        : mode === 'pvp'
          ? rpgPvpAppliquer(d, defenseur, { type: 'activer-reponse', entiteId: entite.id })
          : rpgActiverEffetReponse(d, defenseur, entite.id);
      const resultat = repondre();
      assert.equal(resultat.ok, true, JSON.stringify(resultat));
      if (mode === 'pvp') d = resultat.duel;
      else assert.equal(resultat.contre, true);
      assert.equal(d[cote].or, Math.floor(carte.cost / 2));
      assert.equal(d[defenseur].or, orDefenseur, 'pas de remboursement au contreur');
      assert.equal(d[cote].pv, pvAvant - (mode === 'conquete' ? 0 : carte.prixPv ?? 0), 'le prix en PV reste payé');
      if (mode === 'conquete') assert.equal(d.moba.lanes.find(l => l.id === 'left').hp[cote], pvVoieAvant - (carte.prixPv ?? 0));
      assert.equal(d[cote].cimetiere.filter(c => c === id).length, 1);
      assert.ok(!d[cote].main.includes(id));
      assert.equal(d[cote].deck.length, 2, 'aucune pioche de la carte contrée');
      assert.ok(!d[cote].creatures.some(e => e.carteId === id));
      const gains = (d.animationsOr ?? []).filter(g => g.cote === cote);
      assert.equal(gains.length, 1);
      assert.equal(gains[0].montant, Math.floor(carte.cost / 2));
      assert.match(d.log.join('\n'), /carte contrée/);
      const avant = JSON.stringify(d);
      assert.equal(repondre().ok, false, 'impossible de rembourser deux fois');
      assert.equal(JSON.stringify(d), avant);
    });
  }
}

test('une carte sans coût en or contrée ne crée aucun gain', () => {
  const d = partie('duel', 'sorcier');
  const e = placer(d, 'joueur', 'ombre-des-hauts-fonds');
  d.sorcier.main = ['silence-decume'];
  d.annonce = { cote: 'sorcier', carteId: 'silence-decume' }; d.fenetreReponse = true;
  assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).contre, true);
  assert.equal(d.sorcier.or, 50);
  assert.equal(d.animationsOr?.length ?? 0, 0);
});

test('un contre invalide ne paie ni ne rembourse', () => {
  const d = partie('duel', 'sorcier');
  const e = placer(d, 'joueur', 'ombre-des-hauts-fonds');
  d.sorcier.main = ['dune-marchante'];
  d.annonce = { cote: 'sorcier', carteId: 'dune-marchante' }; d.fenetreReponse = true;
  const avant = JSON.stringify(d);
  assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).ok, false);
  assert.equal(JSON.stringify(d), avant);
});

test('contrer seulement un effet de créature ne rembourse pas sa carte', () => {
  const d = partie('duel', 'sorcier');
  const e = placer(d, 'joueur', 'sentinelle-du-brasier');
  const source = placer(d, 'sorcier', 'vampire-des-braises');
  d.effetCreatureEnAttente = { cote: 'sorcier', carteId: source.carteId, entiteId: source.id, type: 'activation' };
  d.fenetreReponse = true;
  assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).effetContre, true);
  assert.equal(d.sorcier.or, 50);
  assert.equal(d.animationsOr?.length ?? 0, 0);
  assert.ok(d.sorcier.creatures.includes(source));
});
