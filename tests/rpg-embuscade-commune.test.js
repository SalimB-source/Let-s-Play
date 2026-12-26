import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, RPG_CREATURE_CARDS } from '../src/games/rpgCards.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rpgCarteEmbuscade, rpgConditionEmbuscadeCommune, rpgTexteConditionEmbuscade } from '../src/games/rpgEmbuscade.js';
import { MOBA_EMBUSCADES_CONDITIONS } from '../src/games/rpgMobaEmbuscades.js';
import { MOBA_RAPIDITE_EMBUSCADES } from '../src/games/rpgMobaRapidite.js';
import { MOBA_EMBUSCADES_IMPRIMEES } from '../src/games/rpgMobaEmbuscadesImprimees.js';
import { rpgMulligan, rpgDemarrerManaEssai, rpgJouerCreature, rpgPeutRepondre, rpgSorcierMagieRapide } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { conditionEmbuscadePourApercu } from '../src/games/rpgCardResume.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { rpgNouveauDuel } from './helpers/rpg-duel-or.js';

function partie(pvp = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI, pvp, rng: () => .5 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  return d;
}
function poser(d, cote, id) {
  d.tour = cote; d[cote].invocationNormaleJouee = false; d[cote].main = [id];
  const res = rpgJouerCreature(d, cote, id);
  assert.ok(res.ok, JSON.stringify(res)); return res.entite;
}

test('tous les registres MOBA sont reconnus avec leur condition dans les deux camps et modes', () => {
  const d = partie();
  const a = poser(d, 'joueur', 'gardienne-des-portes-de-sable'); a.pv--;
  poser(d, 'sorcier', 'ashigaru-des-braises');
  for (const id of new Set([...Object.keys(MOBA_EMBUSCADES_CONDITIONS), ...Object.keys(MOBA_RAPIDITE_EMBUSCADES), ...Object.keys(MOBA_EMBUSCADES_IMPRIMEES)])) {
    assert.ok(rpgCarteEmbuscade(id), id);
    assert.ok(rpgTexteConditionEmbuscade(id), id);
    for (const cote of ['joueur', 'sorcier']) {
      const normal = rpgConditionEmbuscadeCommune(d, cote, id);
      d.moba = {};
      assert.equal(rpgConditionEmbuscadeCommune(d, cote, id), normal, `${id} ${cote}`);
      delete d.moba;
    }
  }
  // Une carte peut aussi ne garder qu'un déclencheur de tour adverse, sans
  // figurer dans une table d'Invocation spéciale (la Sentinelle des sables).
  for (const c of RPG_CREATURE_CARDS.filter(c => c.reactionTourAdverse)) {
    assert.ok(rpgCarteEmbuscade(c) || c.conditionEmbuscade, c.id);
  }
});

for (const defenseur of ['joueur', 'sorcier']) for (const pvp of [false, true]) {
  test(`condition non remplie refuse sans mutation (${defenseur}, ${pvp ? 'PvP' : 'solo'})`, () => {
    const d = partie(pvp); d.tour = defenseur === 'joueur' ? 'sorcier' : 'joueur';
    d[defenseur].main = ['ronin-du-soleil-rouge']; d.fenetreReponse = true;
    assert.equal(rpgPeutRepondre(d, defenseur), false);
    const avant = JSON.stringify(d);
    const res = pvp ? rpgPvpAppliquer(d, defenseur, { type: 'jouer-carte', carteId: 'ronin-du-soleil-rouge' }) : rpgJouerCreature(d, defenseur, 'ronin-du-soleil-rouge');
    assert.equal(res.ok, false); assert.equal(JSON.stringify(d), avant);
  });
}

test('IA solo ne répond plus avec une créature Invocation spéciale', () => {
  const d = partie(); const ennemi = poser(d, 'joueur', 'chien-du-guet'); ennemi.pv--;
  d.sorcier.main = ['fennec-des-decombres']; d.fenetreReponse = true;
  assert.equal(rpgSorcierMagieRapide(d, () => .5), null);
});

test('les aperçus ne montrent plus de condition ni de pastille Invocation spéciale', () => {
  for (const id of ['veilleuse-des-citernes', 'chacal-du-seuil', 'tojiro-le-pourfendeur']) {
    const carte = cardById(id);
    assert.equal(conditionEmbuscadePourApercu(carte), rpgTexteConditionEmbuscade(id));
    const lecture = effetsDetailles(carte);
    assert.ok(!lecture.pastilles.some(p => p.cle === 'reactionTourAdverse'));
    assert.equal(lecture.pastilles.some(p => p.cle === 'rapidite'), Boolean(carte.rapidite));
    assert.ok(!lecture.texte.includes('pendant le tour adverse seulement'));
  }
});

test('une créature sans Embuscade ne peut pas être invoquée pendant le tour adverse', () => {
  for (const pvp of [false, true]) {
    const d = partie(pvp); d.sorcier.main = ['chien-du-guet']; d.fenetreReponse = true;
    const res = pvp ? rpgPvpAppliquer(d, 'sorcier', { type: 'jouer-carte', carteId: 'chien-du-guet' }) : rpgJouerCreature(d, 'sorcier', 'chien-du-guet');
    assert.equal(res.ok, false);
  }
});
