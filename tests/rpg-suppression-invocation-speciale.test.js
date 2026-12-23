import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS, RPG_ASCENSION_CARDS, cardById } from '../src/games/rpgCards.js';
import { pastillesPourCarte, texteCombatIndividuel } from '../src/games/effetIcons.js';
import { conditionEmbuscadeCourtePourApercu } from '../src/games/rpgCardResume.js';
import { rpgMobaCartePourApercu, rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';
import { invocationPossible, limiteInvocationMoba, marquerInvocationMoba, rpgInvocationSpecialeSurSonTour } from '../src/games/rpgInvocation.js';
import { rpgCarteEmbuscade } from '../src/games/rpgEmbuscade.js';
import { rpgJouerCreature, rpgNouveauDuel, rpgFinDeTour, rpgActiverCapacite, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaChoisirCreatureIA } from '../src/games/rpgMobaAI.js';
import { rpgMobaInvocationSpecialeDisponible, rpgMobaJouerCreature, rpgMobaNouveauDuel, rpgMobaPeutPayer, rpgMobaPasserCreature } from '../src/games/rpgMobaLocal.js';
import { RPG_TUTORIELS, paquetDeLaLecon, preparerDuelTutoriel } from '../src/games/rpgTutorial.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('kenshi-de-la-forge', 'pretre-de-la-bouche', 'momie-de-lin', 'valkyrie-au-corbeau');

const anciens = ['sentinelle-des-sables','ninja-samourai-des-toits','ronin-du-soleil-rouge','kenshi-de-la-forge','tojiro-le-pourfendeur','chacal-du-seuil','pretre-de-la-bouche','momie-de-lin','lionne-du-midi-ardent','pilote-de-la-carreira','le-renegat','le-chasseur-d-ocracoke','veilleuse-des-citernes','bouchra-guerriere-des-cretes','djinn-de-la-fleche-ardente','djinn-des-ailes-de-cendre','volva-soigneuse','veilleuse-au-corbeau-noir','garde-du-trone-givre','gardienne-du-croissant','sorcier-du-ressac-noir','sanguinaire-des-dunes','porte-etendard-de-leclipse','danseuse-des-ombres-de-dune'];
function duel() {
 const d=rpgNouveauDuel({joueurDeck:[],sorcierDeck:[],pvp:true});
 d.premierTour=false; d.numeroTour=8; d.mulliganFait={joueur:true,sorcier:true}; d.joueur.or=50;
 return d;
}

test('toutes les fiches et leurs aperçus ne montrent plus l’étoile ni sa condition', () => {
 for (const id of anciens) assert.ok(cardById(id), id);
 for (const c of RPG_DUEL_CARDS) {
  assert.equal(rpgCarteEmbuscade(c),false,c.id);
  assert.ok(!c.reactionTourAdverse,c.id);
  assert.ok(!pastillesPourCarte(c).some(p=>p.cle==='reactionTourAdverse'),c.id);
  assert.equal(conditionEmbuscadeCourtePourApercu(c),null,c.id);
  assert.doesNotMatch(texteCombatIndividuel(c),/^Invocation spéciale\s*—/u,c.id);
  const m=rpgMobaCartePourApercu(c);
  assert.ok(!pastillesPourCarte(m).some(p=>p.cle==='reactionTourAdverse'),c.id);
  assert.doesNotMatch(m.text ?? '',/^Invocation spéciale\s*—/u,c.id);
  assert.ok(rpgMobaNotesCarte(c).every(n=>!n.includes('Invocation spéciale')),c.id);
 }
 const ancienne={...cardById('ninja-samourai-des-toits'),reactionTourAdverse:true,conditionEmbuscade:'attaquant'};
 assert.ok(!pastillesPourCarte(ancienne).some(p=>p.cle==='reactionTourAdverse'));
 assert.equal(conditionEmbuscadeCourtePourApercu(ancienne),null);
});

test('duel et PvP : quota normal respecté même avec les anciennes options forcées', () => {
 for (const id of ['ronin-du-soleil-rouge','tojiro-le-pourfendeur','ninja-samourai-des-toits']) {
  const d=duel(); d.joueur.main=['chien-du-guet',id,'sabre-maudit'];
  assert.ok(rpgJouerCreature(d,'joueur','chien-du-guet').ok);
  const avant=JSON.stringify(d);
  assert.equal(rpgInvocationSpecialeSurSonTour(d,'joueur',cardById(id)),false);
  assert.equal(limiteInvocationMoba(d,'joueur',cardById(id),true,true),'creature-limite');
  assert.equal(invocationPossible(d,'joueur',cardById(id),true,true),false);
  assert.equal(rpgJouerCreature(d,'joueur',id,null,{invocationSpecialeMoba:true,choixCoutInvocation:'sabre-maudit'}).ok,false);
  assert.equal(rpgPvpAppliquer(d,'joueur',{type:'jouer-carte',carteId:id,choixCoutInvocation:'sabre-maudit'}).ok,false);
  assert.equal(JSON.stringify(d),avant,id);
 }
});

test('une ancienne carte spéciale se joue normalement et paie son or sans défausse', () => {
 const d=duel(); d.joueur.main=['tojiro-le-pourfendeur','sabre-maudit'];
 const avant=d.joueur.or; const res=rpgJouerCreature(d,'joueur','tojiro-le-pourfendeur');
 assert.ok(res.ok,JSON.stringify(res)); assert.equal(d.joueur.or,avant-cardById('tojiro-le-pourfendeur').cost);
 assert.deepEqual(d.joueur.main,['sabre-maudit']); assert.equal(d.joueur.invocationNormaleJouee,true);
 rpgFinDeTour(d); rpgFinDeTour(d); assert.equal(d.joueur.invocationNormaleJouee,false);
});

test('Conquête : même quota, même prix et aucun choix de coût spécial', () => {
 const deck=Array(30).fill('ronin-du-soleil-rouge');
 const d=rpgMobaNouveauDuel({joueurDeck:deck,sorcierDeck:deck});
 d.premierTour=false; d.numeroTour=8; d.manaEssaiDemarre=true; d.mulliganFait={joueur:true,sorcier:true};
 d.joueur.or=20; d.joueur.main=['ronin-du-soleil-rouge','ninja-samourai-des-toits'];
 assert.equal(rpgMobaInvocationSpecialeDisponible(d,'joueur','ronin-du-soleil-rouge'),false);
 const pose=rpgMobaJouerCreature(d,'joueur','ronin-du-soleil-rouge','left',0); assert.ok(pose.ok,JSON.stringify(pose));
 assert.equal(d.joueur.or,17); assert.equal(d.moba.creaturesJouees.joueur,true);
 const avant=JSON.stringify(d);
 assert.equal(rpgMobaPeutPayer(d,'joueur',cardById('ninja-samourai-des-toits')),false);
 assert.equal(rpgMobaJouerCreature(d,'joueur','ninja-samourai-des-toits','left',1,{choixCoutAuto:true}).ok,false);
 assert.equal(JSON.stringify(d),avant);
});

test('les arrivées, Rapidité, Ascension et l’Embuscade activée restent distinctes', () => {
 assert.equal(cardById('sentinelle-des-sables').arrivee,undefined);
 assert.equal(cardById('sentinelle-des-sables').activation.effet.type,'combat');
 assert.equal(cardById('gardienne-du-croissant').arrivee.type,'bouclier');
 assert.equal(cardById('ronin-du-soleil-rouge').rapidite,true);
 assert.equal(cardById('gardien-viking-du-fjord').activation.nom,'Frappe du fjord');
 assert.ok(cardById('sorcier-du-ressac-noir').activation);
 assert.equal(cardById('reanimation').effet.type,'reanimation');
 assert.ok(RPG_ASCENSION_CARDS.every(c=>c.ascension));
});

test('la leçon vampire reste jouable sans mécanique supprimée', () => {
 const t=RPG_TUTORIELS.find(t=>t.id==='embuscade-de-la-lune-noire');
 assert.ok(t && t.steps.length>=7);
 assert.ok(t.steps.every(e=>!/Invocation spéciale/i.test(e.text)));
 const deck=paquetDeLaLecon(t); const d=rpgNouveauDuel({joueurDeck:deck,sorcierDeck:deck,modeMana:RPG_MODE_MANA_ESSAI});
 preparerDuelTutoriel(d,t);
 const res=rpgJouerCreature(d,'joueur','porte-etendard-de-leclipse');
 assert.ok(res.ok,JSON.stringify(res)); assert.equal(d.joueur.invocationNormaleJouee,true);
 assert.ok(d.joueur.creatures.some(e=>e.carteId==='porte-etendard-de-leclipse'));
});


test('une annonce ancienne déjà payée se résout et consomme le quota normal', () => {
 const deck=Array(30).fill('ronin-du-soleil-rouge');
 const d=rpgMobaNouveauDuel({joueurDeck:deck,sorcierDeck:deck});
 d.premierTour=false; d.numeroTour=8; d.manaEssaiDemarre=true; d.mulliganFait={joueur:true,sorcier:true};
 d.joueur.or=20; d.joueur.main=['ronin-du-soleil-rouge','ninja-samourai-des-toits'];
 assert.ok(rpgMobaJouerCreature(d,'joueur','ronin-du-soleil-rouge','left',0,{ouvrirReponse:true}).ok);
 const or=d.joueur.or; d.moba.creaturesJouees.joueur=false;
 d.mobaCreatureEnAttente.invocationSpecialeMoba=true;
 const res=rpgMobaPasserCreature(d,'sorcier'); assert.ok(res.ok,JSON.stringify(res));
 assert.equal(d.joueur.or,or); assert.equal(d.moba.creaturesJouees.joueur,true);
 assert.equal(rpgMobaJouerCreature(d,'joueur','ninja-samourai-des-toits','left',1).ok,false);
});

test('un ancien marqueur forcé ne permet plus de contourner le quota', () => {
 const d=duel(); marquerInvocationMoba(d,'joueur',cardById('ronin-du-soleil-rouge'),true,true);
 assert.equal(d.joueur.invocationNormaleJouee,true);
});

test('Ascension reste possible après une invocation normale', () => {
 const d=duel(); d.joueur.reserveAscension=['samourai-du-dragon-rouge'];
 function poser(id) { d.joueur.invocationNormaleJouee=false; d.joueur.main.push(id); const r=rpgJouerCreature(d,'joueur',id); assert.ok(r.ok,JSON.stringify(r)); return r.entite; }
 const a=poser('ronin-du-soleil-rouge'), b=poser('onna-musha-des-cendres');
 const r=rpgJouerCreature(d,'joueur','samourai-du-dragon-rouge',null,{sacrificeIds:[a.id,b.id]});
 assert.ok(r.ok,JSON.stringify(r)); assert.equal(d.joueur.invocationNormaleJouee,true); assert.equal(r.entite.carteId,'samourai-du-dragon-rouge');
});

test('la capacité activée du Gardien viking inflige deux dégâts et gèle', () => {
 const d=duel(); d.joueur.main=['gardien-viking-du-fjord']; d.sorcier.main=['gardien-viking-du-fjord'];
 const g=rpgJouerCreature(d,'joueur','gardien-viking-du-fjord'); assert.ok(g.ok,JSON.stringify(g));
 d.tour='sorcier'; d.sorcier.or=50; const cible=rpgJouerCreature(d,'sorcier','gardien-viking-du-fjord'); assert.ok(cible.ok,JSON.stringify(cible));
 d.tour='joueur'; g.entite.malInvocation=false;
 const avant=cible.entite.pv; const r=rpgActiverCapacite(d,'joueur',g.entite.id,cible.entite.id);
 assert.ok(r.ok,JSON.stringify(r)); assert.equal(cible.entite.pv,avant-2); assert.ok(cible.entite.gelToursRestants>0);
});

test('un effet de renfort invoque toujours une créature après la pose normale', () => {
 const d=duel(); d.joueur.main=['valkyrie-au-corbeau','jarl-au-marteau-de-guerre'];
 const source=rpgJouerCreature(d,'joueur','valkyrie-au-corbeau'); assert.ok(source.ok,JSON.stringify(source));
 source.entite.malInvocation=false;
 const r=rpgActiverCapacite(d,'joueur',source.entite.id,null); assert.ok(r.ok,JSON.stringify(r));
 const choix=rpgResoudreRenfortChoisi(d,'joueur',0); assert.ok(choix.ok,JSON.stringify(choix));
 assert.ok(d.joueur.creatures.some(e=>e.carteId==='jarl-au-marteau-de-guerre'));
 assert.equal(d.joueur.invocationNormaleJouee,true);
});

test('la réanimation par capacité continue de fonctionner après une pose normale', () => {
 const d=duel(); d.joueur.main=['djinn-des-cendres-vengeresses']; d.joueur.cimetiere=['djinn-de-foudre'];
 const source=rpgJouerCreature(d,'joueur','djinn-des-cendres-vengeresses'); assert.ok(source.ok,JSON.stringify(source));
 source.entite.malInvocation=false;
 const r=rpgActiverCapacite(d,'joueur',source.entite.id,null); assert.ok(r.ok,JSON.stringify(r));
 const choix=rpgResoudreRenfortChoisi(d,'joueur',0); assert.ok(choix.ok,JSON.stringify(choix));
 assert.ok(d.joueur.creatures.some(e=>e.carteId==='djinn-de-foudre'));
});


test('même lorsque son ancien déclencheur est satisfait, le Ninja utilise le quota et paie son prix', () => {
 for (const side of ['joueur','sorcier']) {
  const d=duel(); const autre=side==='joueur'?'sorcier':'joueur';
  d.tour=autre; d[autre].or=50; d[autre].main=['chien-du-guet'];
  assert.ok(rpgJouerCreature(d,autre,'chien-du-guet').ok);
  d.tour=side; d[side].or=0; d[side].main=['ninja-samourai-des-toits'];
  const avant=JSON.stringify(d); assert.equal(rpgJouerCreature(d,side,'ninja-samourai-des-toits').raison,'mana');
  assert.equal(JSON.stringify(d),avant);
  d[side].or=2; const r=rpgJouerCreature(d,side,'ninja-samourai-des-toits'); assert.ok(r.ok,JSON.stringify(r));
  assert.equal(d[side].or,0); assert.equal(d[side].invocationNormaleJouee,true);
 }
});

test('Conquête : l’IA ne propose pas de seconde créature au titre de l’ancien effet', () => {
 const deck=Array(30).fill('ronin-du-soleil-rouge');
 const d=rpgMobaNouveauDuel({joueurDeck:deck,sorcierDeck:deck});
 d.tour='sorcier'; d.premierTour=false; d.numeroTour=8; d.manaEssaiDemarre=true; d.mulliganFait={joueur:true,sorcier:true};
 d.sorcier.or=20; d.sorcier.main=['ronin-du-soleil-rouge']; d.moba.creaturesJouees.sorcier=true;
 const avant=JSON.stringify(d); assert.equal(rpgMobaChoisirCreatureIA(d,'sorcier'),null); assert.equal(JSON.stringify(d),avant);
});
