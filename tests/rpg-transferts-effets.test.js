import test from 'node:test';
import assert from 'node:assert/strict';
import { partieTransfert } from './helpers/rpgTransferts.js';
import { cardById } from '../src/games/rpgCards.js';
import { rpgJouerCreature, rpgFinDeTour, rpgActiverCapacite, rpgCiblesActivationLegales, rpgResoudreEffetCreatureEnAttente, rpgResoudreRenfortChoisi, rpgCartesRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaChoixActivation, rpgMobaActiverCapacite } from '../src/games/rpgMobaLocal.js';
import { mobaPlacer, mobaRetirer, mobaVoie } from '../src/games/rpgMoba.js';

import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('susanoo', 'daimyo-du-soleil-rouge', 'pretre-de-la-bouche', 'professeure-du-temps', 'leviathan', 'valkyrie-des-neuf-nuits');

const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function activer(f, mode, side, options = {}) {
  const { d, source } = f;
  let r;
  if (mode === 'moba') {
    const choix = rpgMobaChoixActivation(d, side, source.id).find(c => Object.entries(options).every(([k,v]) => JSON.stringify(c[k]) === JSON.stringify(v)));
    assert.ok(choix, JSON.stringify(options));
    r = rpgMobaActiverCapacite(d, side, source.id, choix);
  } else r = rpgActiverCapacite(d, side, source.id, options.cibleId ?? null, options);
  assert.ok(r.ok, JSON.stringify(r));
  if (d.effetCreatureEnAttente) assert.ok(rpgResoudreEffetCreatureEnAttente(d, autre(side)).ok);
  return r;
}
function solide(e) { Object.assign(e, { pv: 30, pvMax: 30, def: 30, bouclier: 0, bouclierLumiere: false }); }
function deplacer(f, side, e, lane, slot) {
  mobaRetirer(f.d.moba, side, e.id);
  // Réarranger uniquement la scène initiale : en partie, une affectation ne change pas.
  f.d.moba.assignments = f.d.moba.assignments.filter(a => a.entityId !== e.id);
  assert.ok(mobaPlacer(f.d.moba, side, lane, slot, e.id).ok);
  e.mobaLane = lane; e.emplacement = ({left:0,center:2,right:3})[lane] + slot;
}
for (const mode of ['classique', 'moba']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode}/${side} : l’Oni entre sans infliger de dégâts ni ouvrir de choix d’arrivée`, () => {
    const f = partieTransfert(mode, side, 'guetteur-du-beffroi');
    solide(f.faible); solide(f.fort);
    f.d[side].main = ['oni-de-la-fournaise'];
    const r = mode === 'moba'
      ? rpgMobaJouerCreature(f.d, side, 'oni-de-la-fournaise', 'right', 0)
      : rpgJouerCreature(f.d, side, 'oni-de-la-fournaise');
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(cardById('oni-de-la-fournaise').arrivee, undefined);
    assert.equal(r.entite.fauchage, true);
    assert.equal(f.faible.pv, 30); assert.equal(f.fort.pv, 30);
    assert.ok(!f.d.arriveeEnAttente && !f.d.effetCreatureEnAttente);
  });
  test(`${mode}/${side} : le Daimyō accorde +2/+1, jamais +3/+1 avec lui-même en jeu`, () => {
    const f = partieTransfert(mode, side, 'daimyo-du-soleil-rouge');
    const avant = [f.source, f.allie].map(e => ({ atk: e.atk, pvMax: e.pvMax }));
    activer(f, mode, side);
    for (const [i, e] of [f.source, f.allie].entries()) {
      assert.equal(e.atk, avant[i].atk + 2);
      assert.equal(e.pvMax, avant[i].pvMax + 1);
    }
    assert.equal(f.source.activationRechargeToursRestants, 2, 'cadence inchangée');
  });
  for (const camp of ['allie', 'adverse']) test(`${mode}/${side} : Kagutsuchi inflige 3 dégâts dans la rangée ${camp}`, () => {
    const f = partieTransfert(mode, side, 'kagutsuchi-flamme-originelle');
    for (const e of [f.source, f.allie, f.faible, f.fort]) solide(e);
    const cibleCamp = camp === 'allie' ? side : autre(side);
    const zone = mode === 'moba' ? { forme: 'rangee-moba', camp: cibleCamp }
      : { forme: 'rangee', camp: cibleCamp, ligne: 'front' };
    activer(f, mode, side, { zone });
    for (const e of [f.source, f.allie]) assert.equal(e.pv, camp === 'allie' ? 27 : 30);
    for (const e of [f.faible, f.fort]) assert.equal(e.pv, camp === 'adverse' ? 27 : 30);
  });
  test(`${mode}/${side} : Susanoo inflige 2 puis 1, sans bonus quand il est en jeu`, () => {
    const f = partieTransfert(mode, side, 'susanoo');
    solide(f.faible); solide(f.fort);
    const c = cardById('susanoo');
    assert.equal(c.activation.lienSort, undefined);
    assert.equal(c.activation.texteLienSort, undefined);
    assert.doesNotMatch(texteActivation(c), /Avec Susanoo|3 dégâts|au lieu de 2/);
    const pvSource = f.source.pv, pvAllie = f.allie.pv;
    activer(f, mode, side);
    assert.equal(f.faible.pv, 28);
    assert.equal(f.fort.pv, 28);
    assert.equal(f.source.pv, pvSource);
    assert.equal(f.allie.pv, pvAllie);
    for (let i = 0; i < 2; i++) {
      if (mode === 'moba') {
        const cote = f.d.tour;
        assert.ok(rpgMobaTerminerTour(f.d, cote).ok);
        assert.ok(rpgMobaPasserFinDeTour(f.d, autre(cote)).ok);
      } else rpgFinDeTour(f.d);
    }
    assert.equal(f.faible.pv, 27);
    assert.equal(f.fort.pv, 27);
    assert.equal(f.source.pv, pvSource);
  });
  test(`${mode}/${side} : Feux conserve le choix 4 dégâts ou 2 + 2, même avec son Oni`, () => {
    for (const double of [false, true]) {
      const f = partieTransfert(mode, side, 'oni-de-la-fournaise'); solide(f.faible); solide(f.fort);
      activer(f, mode, side, { cibleId: f.faible.id, ...(double ? { cibleSecondaireId: f.fort.id } : {}) });
      assert.equal(f.faible.pv, double ? 28 : 26); assert.equal(f.fort.pv, double ? 28 : 30);
    }
  });
  test(`${mode}/${side} : Feux reste à 4 dégâts après la réponse, même si l’Oni disparaît`, () => {
    const f = partieTransfert(mode, side, 'oni-de-la-fournaise'); solide(f.faible);
    // Un contre de créature disponible ouvre réellement la fenêtre.
    f.fort.carteId = 'sentinelle-du-brasier';
    const r = rpgActiverCapacite(f.d, side, f.source.id, f.faible.id, { attendreReponse: true, ...(mode === 'moba' ? { optionsMobaValide: true } : {}) });
    assert.ok(r.ok); assert.ok(f.d.effetCreatureEnAttente);
    f.d[side].creatures = f.d[side].creatures.filter(e => e.id !== f.source.id);
    if (mode === 'moba') mobaRetirer(f.d.moba, side, f.source.id);
    assert.ok(rpgResoudreEffetCreatureEnAttente(f.d, autre(side)).ok);
    assert.equal(f.faible.pv, 26, '4 dégâts, sans bonus conditionnel');
  });
  test(`${mode}/${side} : Offrande paie exactement 1 PV et inclut le porteur`, () => {
    const f=partieTransfert(mode,side,'pretre-de-la-bouche');
    const atk=f.source.atk, a=f.allie.atk, pv=mode==='moba'?mobaVoie(f.d.moba,'left').hp[side]:f.d[side].pv;
    activer(f,mode,side);
    assert.equal(mode==='moba'?mobaVoie(f.d.moba,'left').hp[side]:f.d[side].pv,pv-1);
    assert.equal(f.source.atk,atk+1); assert.equal(f.allie.atk,a+1); assert.ok(f.source.tribut>=1);
  });
  test(`${mode}/${side} : le Passeur prépare une réanimation sans payer de PV ni piocher`, () => {
    const f=partieTransfert(mode,side,'passeur-au-masque-de-chacal');
    const pv=f.d[side].pv, advpv=f.d[autre(side)].pv, main=f.d[side].main.length;
    const voies=f.d.moba?.lanes.map(l=>({...l.hp}));
    activer(f,mode,side);
    assert.equal(f.d[side].pv,pv); assert.equal(f.d[autre(side)].pv,advpv);
    assert.equal(f.d[side].main.length,main);
    assert.ok(f.d.renfortChoixEnAttente || f.d.mobaRechercheEnAttente);
    if(voies) assert.deepEqual(f.d.moba.lanes.map(l=>l.hp),voies);
  });
  test(`${mode}/${side} : Courant renvoie une seule cible et pioche une carte avec Léviathan`, () => {
    const f=partieTransfert(mode,side,'leviathan'), n=f.d[side].main.length, or=f.d[autre(side)].or;
    activer(f,mode,side,{cibleId:f.fort.id});
    assert.ok(!f.d[autre(side)].creatures.includes(f.fort)); assert.ok(f.d[autre(side)].creatures.includes(f.faible));
    assert.equal(f.d[side].main.length,n+1);
    assert.equal(f.d[autre(side)].or,or+Math.floor(cardById(f.fort.carteId).cost/2));
  });
  test(`${mode}/${side} : Dernier Savoir détruit et fait piocher le contrôleur de la victime`, () => {
    const f=partieTransfert(mode,side,'professeure-du-temps'), n=f.d[autre(side)].main.length, or=f.d[autre(side)].or;
    activer(f,mode,side,{cibleId:f.fort.id});
    assert.ok(!f.d[autre(side)].creatures.includes(f.fort));
    assert.equal(f.d[autre(side)].main.length,n+1);
    assert.equal(f.d[autre(side)].or,or+Math.floor(cardById(f.fort.carteId).cost/2));
  });
  test(`${mode}/${side} : Jugement et Chute filtrent coût et Envol avant paiement`, () => {
    for(const [id,legal,illegal]of [['celui-qui-juge','fort','faible'],['archer-du-pachyderme-ardent','fort','faible']]){
      const f=partieTransfert(mode,side,id), c=rpgCiblesActivationLegales(f.d,side,f.source.id);
      assert.ok(c.includes(f[legal].id),id); assert.ok(!c.includes(f[illegal].id),id);
      const avant=JSON.stringify(f.d); assert.equal(rpgActiverCapacite(f.d,side,f.source.id,f[illegal].id).ok,false); assert.equal(JSON.stringify(f.d),avant);
      activer(f,mode,side,{cibleId:f[legal].id}); assert.ok(!f.d[autre(side)].creatures.includes(f[legal]));
    }
  });
  test(`${mode}/${side} : Dernière Pesée atteint les deux camps et sa propre porteuse`, () => {
    const f=partieTransfert(mode,side,'la-devoreuse');
    if(mode==='moba')deplacer(f,autre(side),f.fort,'right',1);
    activer(f,mode,side);
    assert.ok(!f.d[side].creatures.includes(f.source)); assert.ok(!f.d[side].creatures.includes(f.allie));
    assert.ok(!f.d[autre(side)].creatures.includes(f.fort)); assert.ok(!f.d[autre(side)].creatures.includes(f.faible));
  });
  test(`${mode}/${side} : le renfort éphémère ouvre un vrai choix sérialisable et garde sa destruction différée`,()=>{
    const f=partieTransfert(mode,side,'veilleuse-des-cendres');
    if(mode==='moba')deplacer(f,side,f.allie,'right',0);
    activer(f,mode,side);
    const avant=JSON.parse(JSON.stringify(f.d));
    const choix=rpgCartesRenfortChoisi(avant,side).find(c=>c.admissible);
    assert.ok(choix);assert.equal(cardById(choix.id).cost,3);
    const r=rpgResoudreRenfortChoisi(avant,side,choix.index);assert.ok(r.ok,JSON.stringify(r));
    assert.ok(r.entite?.detruireFinDuTourActuel); assert.ok(r.entite?.detruireFinDuTour);
  });
}
for(const side of ['joueur','sorcier']){
  test(`Conquête/${side} : Tempête de sable atteint toute la rangée adverse, pas la nôtre`,()=>{
    const f=partieTransfert('moba',side,'faucon-du-zenith');solide(f.faible);solide(f.fort);solide(f.allie);
    deplacer(f,autre(side),f.fort,'right',1);
    activer(f,'moba',side,{zone:{forme:'rangee-moba',camp:autre(side)}});
    assert.equal(f.faible.pv,27);assert.equal(f.fort.pv,27);assert.equal(f.allie.pv,30);
  });
  test(`Conquête/${side} : la foudre peut viser la rangée alliée, source comprise`,()=>{
    const f=partieTransfert('moba',side,'gardien-du-croissant-givre');for(const e of [f.source,f.allie,f.faible,f.fort])solide(e);
    activer(f,'moba',side,{zone:{forme:'rangee-moba',camp:side}});
    assert.equal(f.source.pv,27);assert.equal(f.allie.pv,27);assert.equal(f.faible.pv,30);assert.equal(f.fort.pv,30);
  });
  test(`Conquête/${side} : Neige noire paie trois PV sur la voie et ne détruit/gèle que le carré choisi`,()=>{
    const f=partieTransfert('moba',side,'valkyrie-des-neuf-nuits');deplacer(f,autre(side),f.fort,'right',1);solide(f.fort);
    activer(f,'moba',side,{zone:{forme:'carre-moba',camp:autre(side),colonne:0},voieSoin:'left'});
    assert.equal(mobaVoie(f.d.moba,'left').hp[side],17);assert.ok(!f.d[autre(side)].creatures.includes(f.faible));
    assert.equal(f.fort.pv,30);assert.ok(!f.fort.gelToursRestants);assert.ok(f.d[side].creatures.includes(f.allie));
  });
  test(`Conquête/${side} : un prix impayable ou une zone forgée ne consomme rien`,()=>{
    const f=partieTransfert('moba',side,'valkyrie-des-neuf-nuits');mobaVoie(f.d.moba,'left').hp[side]=3;
    const avant=JSON.stringify(f.d);assert.deepEqual(rpgMobaChoixActivation(f.d,side,f.source.id),[]);
    assert.equal(rpgMobaActiverCapacite(f.d,side,f.source.id,{cibleId:null,voieSoin:'right',zone:{forme:'carre-moba',camp:autre(side),colonne:99}}).ok,false);
    assert.equal(JSON.stringify(f.d),avant);
  });
}

for(const side of ['joueur','sorcier']) test(`Conquête/${side} : les deux Feux peuvent viser des voies différentes`,()=>{
  const f=partieTransfert('moba',side,'oni-de-la-fournaise');solide(f.faible);solide(f.fort);
  deplacer(f,autre(side),f.fort,'right',1);
  activer(f,'moba',side,{cibleId:f.faible.id,cibleSecondaireId:f.fort.id});
  assert.equal(f.faible.pv,28);assert.equal(f.fort.pv,28);
});
