import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { RPG_DUEL_CARDS, RPG_ELEMENTS, cardById, magieById } from '../src/games/rpgCards.js';
import { retoursAuDeckInvocation } from '../src/games/rpgInvocation.js';
import {
  rpgActiverCapacite,
  rpgCiblesActivationLegales,
  rpgChampionsActivationLegales,
  rpgConsommerSoins,
  rpgFinDeTour,
  rpgJouerCreature,
  rpgLancerAttaque,
  rpgNouveauDuel,
  rpgPeutActiverCapacite,
  rpgPeutAttaquer,
  rpgLancerMagie,
  rpgResoudreEffetCreatureEnAttente,
  rpgCartesRenfortChoisi,
  rpgResoudreRenfortChoisi,
  rpgSorcierActiverCapacitesIA,
} from '../src/games/rpgDuel.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('chercheuse-des-armes-ensevelies', 'guetteuse-des-marees', 'susanoo', 'tengu-du-mont-ardent', 'daimyo-du-soleil-rouge', 'momie-de-lin', 'lecteur-du-dernier-nom', 'la-barbe-rousse', 'porteuse-de-cruches', 'vipere-de-verre', 'dune-marchante', 'scribe-de-la-liste', 'scalde-des-runes', 'valkyrie-au-corbeau', 'drakkar-a-tete-de-dragon', 'kraken', 'bakunawa', 'valkyrie-des-neuf-nuits', 'souverain-de-la-lune-noire', 'pere-des-corbeaux', 'maitre-des-corbeaux');

const hotes = RPG_DUEL_CARDS.filter((carte) => carte.activation);

function duel(rng = () => 0.9) {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng });
  d.premierTour = false; // Les cas généraux commencent après le tour d'ouverture.
  for (const c of ['joueur', 'sorcier']) {
    d[c].or = 100;
    d[c].mana = Object.fromEntries(RPG_ELEMENTS.map((e) => [e, 20]));
    d[c].deck = Array(12).fill('gerboise-des-ruines');
  }
  return d;
}

function poser(d, cote, id, { malade = false } = {}) {
  const tour = d.tour; d.tour = cote; d[cote].invocationNormaleJouee = false;
  d[cote].main.push(id);
  const monnaie = ['chien-du-guet', 'porteuse-de-cruches', 'gerboise-des-ruines'];
  const retourIds = [];
  for (let i = 0; i < retoursAuDeckInvocation(cardById(id)); i++) { d[cote].main.push(monnaie[i]); retourIds.push(monnaie[i]); }
  const res = rpgJouerCreature(d, cote, id, null, retourIds.length ? { retourIds } : {});
  d.tour = tour;
  assert.equal(res.ok, true, `pose ${id} : ${res.raison}`);
  assert.ok(res.entite, `pose ${id} sans entité : ${JSON.stringify(res)}`);
  res.entite.ready = !malade; res.entite.malInvocation = malade;
  return res.entite;
}

function activer(d, sourceId, cibleId = null) {
  const avant = Number(d.combatAnimationSeq) || 0;
  rpgConsommerSoins(d);
  const res = rpgActiverCapacite(d, 'joueur', sourceId, cibleId);
  const tirs = (d.combatAnimations ?? []).filter((a) => a.id > avant && a.type === 'projectile-combat');
  return { res, tirs: tirs.map((t) => ({ v: t.variante, c: t.cible })) };
}

test('l’attaque et l’effet sont le même geste : ni l’un après l’autre', () => {
  const d = duel();
  d.tour = 'joueur';
  const oni = poser(d, 'joueur', 'vampire-des-braises');
  const proie = poser(d, 'sorcier', 'dune-marchante');

  // L'effet d'abord : la créature retombe, l'attaque ne se propose plus.
  assert.equal(rpgPeutAttaquer(oni), true, 'elle pouvait frapper');
  assert.equal(activer(d, oni.id, proie.id).res.ok, true);
  assert.equal(oni.ready, false, 'activer fait tomber `ready`');
  assert.equal(rpgPeutAttaquer(oni), false, 'et donc l’attaque du tour');

  // L'attaque d'abord : le bouton ⚡ ne doit pas rester allumé.
  const tojiro = poser(d, 'joueur', 'vampire-des-braises');
  const coup = rpgLancerAttaque(d, 'joueur', [tojiro.id]);
  assert.equal(coup.ok, true, `attaque : ${coup.raison}`);
  assert.equal(tojiro.attaquee, true);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', tojiro.id), false,
    'la fenêtre d’effet ne se propose plus après la frappe');
  assert.equal(rpgActiverCapacite(d, 'joueur', tojiro.id).raison, 'deja-attaquee');
});

// ── Demande 2 : les sorts confiés à des créatures ───────────────────────────


test('le Lecteur du dernier nom vide une carte de la main adverse', () => {
  const d = duel();
  d.tour = 'joueur';
  const lecteur = poser(d, 'joueur', 'lecteur-du-dernier-nom');
  d.sorcier.main.push('chien-du-guet', 'gerboise-des-ruines');
  assert.equal(rpgCiblesActivationLegales(d, 'joueur', lecteur.id), null);
  const { res, tirs } = activer(d, lecteur.id);
  assert.equal(res.ok, true);
  assert.equal(d.sorcier.main.length, 1);
  assert.equal(d.sorcier.cimetiere.length, 1);
  assert.deepEqual(tirs.map((t) => t.c.type), ['sorcier'], 'la plume part au sorcier adverse');
});

test('l’Ifrit brise une arme équipée, puis pioche', () => {
  const d = duel();
  d.tour = 'joueur';
  const ifrit = poser(d, 'joueur', 'ifrit-des-ergs');
  const porteur = poser(d, 'sorcier', 'dune-marchante');
  const nu = poser(d, 'sorcier', 'chien-du-guet');
  porteur.arme = { carteId: 'lame-de-mer', restant: 2 };
  assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', ifrit.id), [porteur.id],
    'seule une créature équipée se brise');
  const avant = d.joueur.main.length;
  const { res } = activer(d, ifrit.id, porteur.id);
  assert.equal(res.ok, true);
  assert.equal(porteur.arme, null);
  assert.equal(d.joueur.main.length, avant + 1);
  assert.ok(nu, 'le porteur reste en jeu, son arme non');
});



// ── Demande 1 : les boutons passent au-dessus de la carte ───────────────────

test('attaquer et effet activé s’ouvrent au-dessus de la carte, plus grands et centrés', () => {
  const css = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  const blocs = (selecteur) => css.match(new RegExp(`${selecteur.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{[^}]*\\}`, 'gu')) ?? [];

  // Une seule définition du menu : la seconde contredisait la première.
  const menus = blocs('.rpg-card__effet-menu');
  assert.equal(menus.length, 1, 'une seule définition du menu');
  assert.match(menus[0], /position:\s*absolute/u, 'menu sur la couche du duel');
  assert.match(menus[0], /z-index:\s*44/u);
  assert.match(menus[0], /justify-content:\s*center/u);

  // Les boutons sont des cases de la barre, plus des boîtes absolues : c'est le
  // menu qui se place, et la paire reste centrée sur la carte.
  const bouton = blocs('.rpg-card__effet-btn')[0];
  assert.ok(bouton, 'le bouton d’effet a sa règle');
  assert.match(bouton, /position:\s*static/u, 'le bouton ne se place plus tout seul');
  assert.doesNotMatch(bouton, /transform:/u, 'aucun `transform` que l’animation viendrait figer');
  assert.match(bouton, /width:\s*52px/u);
  assert.match(bouton, /height:\s*52px/u);
  assert.match(bouton, /justify-content:\s*center/u);
  assert.match(bouton, /touch-action:\s*manipulation/u, 'la case reste la cible au doigt');

  // L'apparition ne joue que sur `scale`/`opacity` : un `transform` en image
  // clé remplacerait celui du bouton et, remplissage `both` oblige, le
  // laisserait décalé d'une demi-largeur — les deux cases se chevauchaient.
  const pop = css.match(/@keyframes rpgEffetBtnPop\s*\{[^@]*?\}\s*\}/u)?.[0] ?? '';
  assert.ok(pop.length > 0, 'l’animation d’apparition existe');
  assert.doesNotMatch(pop, /transform/u, 'aucun `transform` dans les images clés');

  // Le retour à l'appui se voit, sinon le clic semble perdu.
  assert.match(css, /\.rpg-card__effet-btn:active\s*\{[^}]*transform:\s*translateY\(2px\)/u);
  assert.match(css, /\.rpg-card__effet-btn:focus-visible\s*\{/u);

  // Au doigt, la case grandit encore.
  assert.match(css, /@media \(hover: none\) and \(pointer: coarse\)\s*\{[^@]*?\.rpg-card__effet-btn\s*\{[^}]*width:\s*58px/su);
});

test('le badge d’effet activé chevauche le milieu du bord inférieur', () => {
  const css = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  const bloc = css.match(/\.rpg-battle \.rpg-card--img \.rpg-card__effet-badge\s*\{[^}]*\}/u)?.[0] ?? '';
  assert.match(bloc, /top:\s*auto/u);
  assert.match(bloc, /bottom:\s*0/u);
  assert.match(bloc, /left:\s*50%/u);
  assert.match(bloc, /transform:\s*translate\(-50%,\s*50%\)/u);
  assert.match(bloc, /width:\s*36px/u);
  assert.match(bloc, /height:\s*34px/u);
});

test('la colonne des effets de Salem ne descend plus à cause du badge d’activation', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(page, /rpg-card-icones--sous-activation/u);
  const css = readFileSync(new URL('../src/games/rpg-mana-essai.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /rpg-card-icones--sous-activation/u);
});

test('l’aperçu au survol s’efface devant la fenêtre d’effet ouverte', () => {
  const jsx = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  // Devenu interactif après 450 ms, l'aperçu prend les clics des deux boutons
  // s'il les recouvre : la créature au menu ouvert n'a donc plus d'aperçu.
  const rendus = jsx.match(/apercuSurvol\.entiteId !== menuEffetEntiteId/gu) ?? [];
  assert.equal(rendus.length, 2, 'les deux emplacements de l’aperçu gardent la même priorité');
  // Les boutons arrêtent la propagation : un clic sur ⚔ ou ⚡ ne referme pas le
  // menu en déclenchant le clic de la carte.
  const menu = jsx.slice(jsx.indexOf('function MenuActionsCreature'), jsx.indexOf('export function TableCard'));
  assert.equal((menu.match(/event\.stopPropagation\(\)/gu) ?? []).length, 8,
    'clics et pointeurs des deux actions restent dans le menu');
  assert.match(menu, /createPortal/u, 'commandes séparées du bouton de carte');
});

test('Le Jugement des colosses ne touche que les créatures de coût 4 ou plus', () => {
  const d = duel();
  const juge = poser(d, 'joueur', 'celui-qui-juge');
  const petite = poser(d, 'sorcier', 'chien-du-guet');
  const grande = poser(d, 'sorcier', 'dame-des-neuf-mondes');
  assert.ok(!rpgCiblesActivationLegales(d, 'joueur', juge.id).includes(petite.id));
  assert.ok(rpgCiblesActivationLegales(d, 'joueur', juge.id).includes(grande.id));
  assert.ok(rpgActiverCapacite(d, 'joueur', juge.id, grande.id).ok);
  assert.ok(!d.sorcier.creatures.some(e => e.id === grande.id));
});

test('une activation dont la cible disparaît en réponse conserve sa recharge', () => {
  const d = duel(); d.pvp = true;
  const oni = poser(d, 'joueur', 'vampire-des-braises');
  const cible = poser(d, 'sorcier', 'chien-du-guet');
  d.sorcier.creatures.push({ id: 'reponse', carteId: 'vipere-de-verre', pv: 3, ready: true });
  d.log.length = 0;
  const annonce = rpgActiverCapacite(d, 'joueur', oni.id, cible.id, { attendreReponse: true });
  assert.ok(annonce.ok && annonce.effetEnAttente, JSON.stringify(annonce));
  assert.equal(oni.activationUtiliseeMatch, true);
  assert.match(d.log[0], /annonce un effet/);
  d.sorcier.creatures = d.sorcier.creatures.filter(e => e.id !== cible.id);
  const resultat = rpgResoudreEffetCreatureEnAttente(d, 'sorcier');
  assert.ok(resultat.ok && resultat.dissipe);
  assert.equal(rpgActiverCapacite(d, 'joueur', oni.id, null).raison, 'deja-activee');
});

test('PvP : l’arbitre refuse la seconde activation au tour suivant', () => {
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const source = poser(d, 'joueur', 'scribe-de-la-liste');
  const intention = { type: 'activer', capacite: true, entiteId: source.id };
  assert.ok(rpgPvpAppliquer(d, 'joueur', intention).ok);
  rpgFinDeTour(d); rpgFinDeTour(d);
  const result = rpgPvpAppliquer(d, 'joueur', intention);
  assert.equal(result.ok, false);
  assert.equal(result.raison, 'deja-activee');
});

test('les nouvelles capacités reprennent leurs sorts de base sans le Lien', () => {
  for (const [id, sort] of [
    ['bakunawa', 'le-routier'],
    ['le-chasseur-d-ocracoke', 'lettre-de-marque'],
    ['maitre-des-corbeaux', 'la-derniere-pesee'],
  ]) {
    const carte = cardById(id); const magie = magieById(sort);
    assert.equal(carte.activation.sortAssocie, sort);
    assert.deepEqual(carte.activation.effet, magie.effet);
    assert.ok(texteActivation(carte).startsWith(`${carte.activation.nom} — `));
    assert.doesNotMatch(texteActivation(carte), /Active son effet/u);
  }
  assert.equal(cardById('maitre-des-corbeaux').cost, 7, 'la destruction totale est confiée à une grosse créature');
});

test('La Dernière Pesée du Maître des corbeaux détruit toutes les créatures, source comprise', () => {
  const d = duel();
  const maitre = poser(d, 'joueur', 'maitre-des-corbeaux');
  const allie = poser(d, 'joueur', 'chien-du-guet');
  const adversaire = poser(d, 'sorcier', 'chien-du-guet');
  assert.ok(rpgActiverCapacite(d, 'joueur', maitre.id).ok);
  assert.ok(!d.joueur.creatures.some(e => [maitre.id, allie.id].includes(e.id)));
  assert.ok(!d.sorcier.creatures.some(e => e.id === adversaire.id));
  assert.ok(d.joueur.cimetiere.includes('maitre-des-corbeaux'));
  assert.ok(d.joueur.retoursProgrammes?.some(e => e.carteId === 'maitre-des-corbeaux'), 'Ténacité reste possible');
});

test('Lettre de marque du Chasseur : une pioche et un Abordage coût moins un, sans bonus de Lien', () => {
  const d = duel();
  const chasseur = poser(d, 'joueur', 'le-chasseur-d-ocracoke');
  const avant = d.joueur.main.length;
  assert.ok(rpgActiverCapacite(d, 'joueur', chasseur.id).ok);
  assert.equal(d.joueur.main.length, avant + 1);
  assert.equal(d.joueur.prochaineArriveeAbordage, true);
  assert.equal(d.joueur.prochaineArriveeAbordageSeuilPlein, false);
});

for (const cote of ['joueur', 'sorcier']) test(`Le Routier de Bakunawa : pioche puis choix de défausse pour le siège PvP ${cote}`, () => {
  const d = duel(); d.pvp = true;
  const bakunawa = poser(d, cote, 'bakunawa');
  d.tour = cote;
  const avant = d[cote].main.length;
  assert.ok(rpgActiverCapacite(d, cote, bakunawa.id).ok);
  assert.equal(d[cote].main.length, avant + 2, 'le Lien ne s’applique pas');
  assert.equal(d.defausseEnAttente?.cote, cote);
  assert.equal(d.defausseEnAttente?.restant, 1);
});

test('Grand Débarquement renforce les cales pleines, y compris celle de la source', () => {
  const d = duel(); const barbe = poser(d, 'joueur', 'la-barbe-rousse');
  // Remplir les cales directement : la prise elle-même est testée ailleurs.
  const allie = d.joueur.creatures.find(e => e.id !== barbe.id);
  const sansCale = poser(d, 'joueur', 'chien-du-guet');
  barbe.enCale = { carteId: 'chien-du-guet' }; allie.enCale = { carteId: 'chien-du-guet' };
  const avant = [barbe.atk, allie.atk, sansCale.atk];
  assert.ok(rpgActiverCapacite(d, 'joueur', barbe.id).ok);
  assert.equal(barbe.atk, avant[0] + 2); assert.equal(allie.atk, avant[1] + 2);
  assert.equal(sansCale.atk, avant[2]); assert.equal(allie.overkill, true);
});

for (const cote of ['joueur', 'sorcier']) test(`PvP : ${cote} choisit la défausse après l’activation de Bakunawa`, () => {
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const source = poser(d, cote, 'bakunawa'); d.tour = cote;
  assert.ok(rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id }).ok);
  assert.equal(d.defausseEnAttente?.cote, cote);
  const carte = d[cote].main[0];
  assert.ok(rpgPvpAppliquer(d, cote, { type: 'defausser', index: 0 }).ok);
  assert.ok(d[cote].cimetiere.includes(carte));
  assert.ok(!d.defausseEnAttente);
});

test('une créature capturée puis libérée en jeu retrouve son activation', () => {
  const d = duel(); const scribe = poser(d, 'joueur', 'scribe-de-la-liste');
  assert.ok(rpgActiverCapacite(d, 'joueur', scribe.id).ok);
  d.tour = 'sorcier'; d.sorcier.invocationNormaleJouee = false;
  const pirateId = 'la-vengeance-de-la-reine-anne';
  d.sorcier.main.push(pirateId);
  const monnaie = ['chien-du-guet', 'porteuse-de-cruches', 'gerboise-des-ruines'];
  const retourIds = monnaie.slice(0, retoursAuDeckInvocation(cardById(pirateId)));
  d.sorcier.main.push(...retourIds);
  const pirate = rpgJouerCreature(d, 'sorcier', pirateId, scribe.id, { retourIds });
  assert.ok(pirate.ok, JSON.stringify(pirate));
  assert.equal(pirate.entite.enCale?.entite?.id, scribe.id);
  d.tour = 'joueur';
  const juge = poser(d, 'joueur', 'celui-qui-juge');
  assert.ok(rpgActiverCapacite(d, 'joueur', juge.id, pirate.entite.id).ok);
  const revenue = d.joueur.creatures.find(e => e.id === scribe.id);
  assert.ok(revenue, 'la prisonnière revient sur le champ');
  assert.equal(revenue.activationUtiliseeMatch, false);
  revenue.malInvocation = false; revenue.ready = true;
  assert.ok(rpgActiverCapacite(d, 'joueur', revenue.id).ok);
});

test('IA : la destruction totale est gardée pour une table adverse plus précieuse', () => {
  const d = duel();
  const maitre = poser(d, 'sorcier', 'maitre-des-corbeaux');
  d.tour = 'sorcier';
  assert.equal(choisirActivationIA(d, 'sorcier'), null);
  poser(d, 'joueur', 'kraken'); poser(d, 'joueur', 'seigneur-des-machoires');
  assert.equal(choisirActivationIA(d, 'sorcier')?.entiteId, maitre.id);
});

test('aucune nouvelle association ne copie une magie rapide ou un contresort', () => {
  for (const carte of RPG_DUEL_CARDS.filter(c => c.activation?.sortAssocie)) {
    const sort = magieById(carte.activation.sortAssocie);
    assert.ok(sort, `${carte.id} : sort existant`);
    assert.notEqual(sort.instant, true, `${carte.id} : ${sort.id} est une magie rapide`);
    assert.notEqual(sort.vitesse, 'rapide', `${carte.id} : ${sort.id} est une magie rapide`);
    assert.notEqual(sort.effet?.type, 'contresort', `${carte.id} : contresort exclu`);
  }
  assert.notEqual(cardById('souverain-de-la-lune-noire').activation?.sortAssocie, 'voile-de-la-lune-noire');
  assert.ok(!cardById('dame-des-neuf-mondes').activation);
  assert.ok(cardById('guetteuse-des-marees').activation, 'la capacité préexistante reste indépendante');
});

test('Mur de boucliers renforce même sa source et expire en fin de tour', () => {
  const d = duel(); const guerrier = poser(d, 'joueur', 'drakkar-a-tete-de-dragon');
  const allie = poser(d, 'joueur', 'chien-du-guet'); const avant = [guerrier.atk, allie.atk];
  assert.ok(rpgActiverCapacite(d, 'joueur', guerrier.id).ok);
  assert.equal(guerrier.atk, avant[0] + 2); assert.equal(allie.atk, avant[1] + 2);
  assert.ok(guerrier.overkill && allie.overkill);
  rpgFinDeTour(d); assert.equal(guerrier.atk, avant[0]); assert.equal(allie.atk, avant[1]);
});

test('Lame de mer cible les adversaires, exile si létale et ne profite pas du Lien', () => {
  const d = duel(); const seigneur = poser(d, 'joueur', 'seigneur-des-machoires');
  const ami = poser(d, 'joueur', 'chien-du-guet'); const faible = poser(d, 'sorcier', 'chien-du-guet');
  assert.ok(!rpgCiblesActivationLegales(d, 'joueur', seigneur.id).includes(ami.id));
  assert.equal(rpgActiverCapacite(d, 'joueur', seigneur.id, ami.id).ok, false);
  assert.ok(rpgActiverCapacite(d, 'joueur', seigneur.id, faible.id).ok);
  assert.ok(d.sorcier.exil.includes('chien-du-guet')); assert.ok(!d.sorcier.cimetiere.includes('chien-du-guet'));
  const d2 = duel(); const s2 = poser(d2, 'joueur', 'seigneur-des-machoires'); const fort = poser(d2, 'sorcier', 'kraken');
  const avant = [fort.atk, fort.pv]; assert.ok(rpgActiverCapacite(d2, 'joueur', s2.id, fort.id).ok);
  assert.equal(fort.atk, avant[0] - 3); assert.equal(fort.pv, avant[1] - 3);
});

test('Confluence invoque les premiers Djinns admissibles et ne retire pas la source', () => {
  const d = duel(); const ifrit = poser(d, 'joueur', 'ifrit-al-ahmar');
  d.joueur.main.push('djinn-de-la-premiere-etincelle', 'djinn-de-la-flamme-mourante');
  assert.ok(rpgActiverCapacite(d, 'joueur', ifrit.id).ok);
  assert.ok(d.joueur.creatures.some(e => e.carteId === 'djinn-de-la-premiere-etincelle'));
  assert.ok(d.joueur.creatures.some(e => e.carteId === 'djinn-de-la-flamme-mourante'));
  assert.ok(d.joueur.creatures.includes(ifrit));
});

test('Dune marchante se sacrifie pour blesser les adversaires sans toucher les alliés', () => {
  const d = duel(); const dune = poser(d, 'joueur', 'dune-marchante');
  const ami = poser(d, 'joueur', 'chien-du-guet'); const cible = poser(d, 'sorcier', 'kraken');
  const avant = [ami.pv, cible.pv];
  assert.ok(rpgActiverCapacite(d, 'joueur', dune.id, null).ok);
  assert.equal(cible.pv, avant[1] - 1);
  assert.equal(ami.pv, avant[0]);
  assert.ok(!d.joueur.creatures.includes(dune));
});

test('Veilleur ne possède plus de capacité activée', () => {
  assert.equal(cardById('veilleur-des-cendres').activation, undefined);
});

test('Appel des marées respecte le choix, les trois cartes et leur ordre sous le deck', () => {
  const d = duel(); const veilleuse = poser(d, 'joueur', 'veilleuse-des-citernes');
  d.joueur.deck = ['chien-du-guet', 'gerboise-des-ruines', 'porteuse-de-cruches', 'pilote-de-la-carreira'];
  assert.ok(rpgActiverCapacite(d, 'joueur', veilleuse.id).ok);
  const choix = rpgCartesRenfortChoisi(d, 'joueur');
  assert.deepEqual(choix.map(c => c.id), ['pilote-de-la-carreira', 'porteuse-de-cruches', 'gerboise-des-ruines']);
  assert.ok(rpgResoudreRenfortChoisi(d, 'joueur', choix.find(c => c.id === 'porteuse-de-cruches').index).ok);
  assert.deepEqual(d.joueur.deck, ['gerboise-des-ruines', 'pilote-de-la-carreira', 'chien-du-guet']);
  assert.ok(d.joueur.creatures.some(e => e.carteId === 'porteuse-de-cruches'));
});

test('Ralliement des neiges laisse choisir une créature de coût 5 depuis la main', () => {
  const d = duel(); const valkyrie = poser(d, 'joueur', 'valkyrie-au-corbeau');
  d.joueur.main.push('ifrit-des-ergs', 'chien-du-guet');
  assert.ok(rpgActiverCapacite(d, 'joueur', valkyrie.id).ok);
  const choix = rpgCartesRenfortChoisi(d, 'joueur');
  assert.ok(choix.some(c => c.id === 'ifrit-des-ergs' && c.admissible));
  assert.ok(rpgResoudreRenfortChoisi(d, 'joueur', choix.find(c => c.id === 'ifrit-des-ergs').index).ok);
  assert.ok(d.joueur.creatures.some(e => e.carteId === 'ifrit-des-ergs'));
});

for (const [id, admissible, refuse] of [
  ['souverain-de-la-lune-noire', 'chien-du-guet', null],
]) test(`réanimation par ${id} : choix contrôlé au cimetière`, () => {
  const d = duel(); const source = poser(d, 'joueur', id); d.renfortChoixEnAttente = null;
  d.joueur.cimetiere = [admissible, ...(refuse ? [refuse] : [])];
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id).ok);
  const choix = rpgCartesRenfortChoisi(d, 'joueur');
  assert.ok(choix.some(c => c.id === admissible && c.admissible));
  if (refuse) assert.ok(!choix.some(c => c.id === refuse && c.admissible));
  assert.ok(rpgResoudreRenfortChoisi(d, 'joueur', choix.find(c => c.id === admissible).index).ok);
  assert.ok(d.joueur.creatures.some(e => e.carteId === admissible));
  assert.ok(!d.joueur.cimetiere.includes(admissible));
});

for (const cote of ['joueur', 'sorcier']) test(`PvP : le siège ${cote} choisit son Ralliement`, () => {
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const valkyrie = poser(d, cote, 'valkyrie-au-corbeau'); d.tour = cote;
  d[cote].main.push('ifrit-des-ergs');
  assert.ok(rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: valkyrie.id }).ok);
  const choix = rpgCartesRenfortChoisi(d, cote).find(c => c.id === 'ifrit-des-ergs');
  assert.ok(choix?.admissible);
  assert.ok(rpgPvpAppliquer(d, cote, { type: 'choisir-renfort', index: choix.index }).ok);
  assert.ok(d[cote].creatures.some(e => e.carteId === 'ifrit-des-ergs'));
});

test('l’IA invoque un renfort choisi, mais ne dépense rien sans candidat', () => {
  const d = duel(); const valkyrie = poser(d, 'sorcier', 'valkyrie-au-corbeau'); d.tour = 'sorcier';
  d.sorcier.main = ['chien-du-guet'];
  assert.equal(choisirActivationIA(d, 'sorcier'), null);
  d.sorcier.main = ['ifrit-des-ergs'];
  assert.equal(choisirActivationIA(d, 'sorcier')?.entiteId, valkyrie.id);
  assert.ok(rpgActiverCapacite(d, 'sorcier', valkyrie.id).ok);
  assert.ok(d.sorcier.creatures.some(e => e.carteId === 'ifrit-des-ergs'));
  assert.ok(!d.renfortChoixEnAttente, 'l’IA résout son propre choix');
});

for (const [id, sort, forme, montant] of [
  ['susanoo', 'nuage-de-cendres', 'rangee', 2],
  ['tengu-du-mont-ardent', 'vent-rouge', 'rangee', 2],
  ['faucon-du-zenith', 'tempete-de-sable', 'rangee', 3],
  ['pere-des-corbeaux', 'tempete-de-foudre-et-de-givre', 'rangee', 3],
]) test(`${sort} : une zone choisie, sans Lien ni dégâts hors zone`, () => {
  const d = duel(); const source = poser(d, 'joueur', id);
  const cible = poser(d, 'sorcier', 'kraken');
  const loin = poser(d, 'sorcier', 'seigneur-des-machoires');
  source.emplacement = 7; cible.emplacement = 0; loin.emplacement = 6;
  const zone = { forme, camp: 'sorcier', ligne: 'front' };
  const avant = [cible.pv, loin.pv];
  assert.deepEqual(cardById(id).activation.effet, magieById(sort).effet);
  const res = rpgActiverCapacite(d, 'joueur', source.id, null, { zone });
  assert.ok(res.ok, JSON.stringify(res));
  assert.equal(cible.pv, avant[0] - montant, 'effet de base, pas de Lien');
  assert.equal(loin.pv, avant[1], 'la seconde créature est hors zone');
  assert.match(texteActivation(cardById(id)), /rangée/u);
  assert.equal(source.activationUtiliseeMatch, true);
  if (sort === 'verglas') assert.ok(cible.gelToursRestants > 0);
  if (sort === 'nuage-de-cendres') assert.equal(d.sorcier.degatsEchos.at(-1)?.amount, 1);
});

test('la Tempête du Père peut atteindre sa source dans la rangée choisie', () => {
  const d = duel(); const pere = poser(d, 'joueur', 'pere-des-corbeaux');
  const cible = poser(d, 'sorcier', 'kraken'); pere.emplacement = 0; cible.emplacement = 5;
  const avant = pere.pv;
  assert.ok(rpgActiverCapacite(d, 'joueur', pere.id, null, { zone: { forme: 'rangee', camp: 'joueur', ligne: 'front' } }).ok);
  assert.equal(pere.pv, avant - 3);
});

test('une zone mal formée ou de mauvaise forme ne dépense pas la capacité', () => {
  for (const zone of [{ forme: 'colonne', colonne: 0 }, { forme: 'carre', camp: 'sorcier', colonne: 999 }]) {
    const d = duel(); const faucon = poser(d, 'joueur', 'faucon-du-zenith');
    assert.equal(rpgActiverCapacite(d, 'joueur', faucon.id, null, { zone }).raison, 'zone');
    assert.ok(!faucon.activationUtiliseeMatch);
  }
});

for (const cote of ['joueur', 'sorcier']) test(`PvP : zone explicite transmise à l’arbitre par ${cote}`, () => {
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const adversaire = cote === 'joueur' ? 'sorcier' : 'joueur';
  const source = poser(d, cote, 'faucon-du-zenith'); const cible = poser(d, adversaire, 'kraken');
  d.tour = cote; cible.emplacement = 0; const pv = cible.pv;
  const zone = { forme: 'rangee', camp: adversaire, ligne: 'front' };
  const res = rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id, zone });
  assert.ok(res.ok, JSON.stringify(res)); assert.equal(cible.pv, pv - 3);
});

test('Nuage de cendres : son écho retombe au prochain tour du lanceur, sur tout le camp adverse', () => {
  const d = duel(); const source = poser(d, 'joueur', 'susanoo');
  const cible = poser(d, 'sorcier', 'kraken'); const loin = poser(d, 'sorcier', 'seigneur-des-machoires');
  cible.emplacement = 0; loin.emplacement = 3;
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id, null, { zone: { forme: 'rangee', camp: 'sorcier', ligne: 'front' } }).ok);
  const pv = [cible.pv, loin.pv];
  rpgFinDeTour(d); rpgFinDeTour(d);
  assert.equal(cible.pv, pv[0] - 1); assert.equal(loin.pv, pv[1] - 1);
});

test('une capacité de zone ne crée pas de fausse fenêtre ciblée avec un cibleId superflu', () => {
  const d = duel(); const source = poser(d, 'joueur', 'faucon-du-zenith'); const cible = poser(d, 'sorcier', 'kraken');
  d.pvp = true; d.sorcier.main.push('trait-de-braise'); const pv = cible.pv;
  const res = rpgActiverCapacite(d, 'joueur', source.id, cible.id, { attendreReponse: true, zone: { forme: 'rangee', camp: 'sorcier', ligne: 'front' } });
  assert.ok(res.ok); assert.ok(!res.effetEnAttente); assert.equal(cible.pv, pv - 3);
});

test('les projectiles de la zone ne montrent que les créatures atteintes, source de la tempête comprise', () => {
  const d = duel(); const source = poser(d, 'joueur', 'pere-des-corbeaux');
  const allie = poser(d, 'joueur', 'porteuse-de-cruches');
  const cible = poser(d, 'sorcier', 'kraken'); const loin = poser(d, 'sorcier', 'seigneur-des-machoires');
  source.emplacement = 0; cible.emplacement = 0; loin.emplacement = 2; allie.emplacement = 3;
  const seq = d.combatAnimationSeq ?? 0;
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id, null, { zone: { forme: 'rangee', camp: 'joueur', ligne: 'front' } }).ok);
  const ids = (d.combatAnimations ?? []).filter(a => a.id > seq && a.type === 'projectile-combat' && a.source?.entiteId === source.id).map(a => a.cible?.entiteId);
  assert.ok(ids.includes(source.id)); assert.ok(ids.includes(allie.id)); assert.ok(!ids.includes(cible.id)); assert.ok(!ids.includes(loin.id));
});



test('PvP : zone invalide rejetée avant toute dépense', () => {
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const source = poser(d, 'joueur', 'faucon-du-zenith');
  const res = rpgPvpAppliquer(d, 'joueur', { type: 'activer', capacite: true, entiteId: source.id,
    zone: { forme: 'rangee', camp: 'sorcier', ligne: 'ailleurs' } });
  assert.equal(res.raison, 'zone'); assert.ok(!source.activationUtiliseeMatch); assert.ok(source.ready);
});



test('Neige noire : prix 3 PV, destruction limitée au carré puis gel des survivantes', () => {
  const d = duel(); const source = poser(d, 'joueur', 'valkyrie-des-neuf-nuits');
  const faible = poser(d, 'sorcier', 'chien-du-guet'); const forte = poser(d, 'sorcier', 'kraken');
  const dehors = poser(d, 'sorcier', 'seigneur-des-machoires');
  faible.emplacement = 0; forte.emplacement = 1; dehors.emplacement = 2;
  const pv = d.joueur.pv;
  assert.deepEqual(cardById(source.carteId).activation.effet, magieById('neige-noire').effet);
  const res = rpgActiverCapacite(d, 'joueur', source.id, null, { zone: { forme: 'carre', camp: 'sorcier', colonne: 0 } });
  assert.ok(res.ok, JSON.stringify(res)); assert.equal(d.joueur.pv, pv - 3);
  assert.ok(!d.sorcier.creatures.some(e => e.id === faible.id));
  assert.ok(d.sorcier.cimetiere.includes(faible.carteId)); assert.ok(forte.gelToursRestants > 0);
  assert.equal(dehors.gelToursRestants, 0);
  assert.match(texteActivation(cardById(source.carteId)), /Payez 3 PV.*coût 3.*carré.*gelez/u);
});

test('Neige noire touche aussi la source et les autres alliés dans le carré choisi', () => {
  const d = duel(); const source = poser(d, 'joueur', 'valkyrie-des-neuf-nuits');
  const faible = poser(d, 'joueur', 'chien-du-guet'); source.emplacement = 0; faible.emplacement = 1;
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id, null, { zone: { forme: 'carre', camp: 'joueur', colonne: 0 } }).ok);
  assert.ok(source.gelToursRestants > 0); assert.ok(!d.joueur.creatures.some(e => e.id === faible.id));
});

test('Neige noire : prix insuffisant et zone invalide ne dépensent rien', () => {
  const d = duel(); const source = poser(d, 'joueur', 'valkyrie-des-neuf-nuits'); d.joueur.pv = 3;
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, null).raison, 'prix-pv');
  assert.equal(d.joueur.pv, 3); assert.ok(source.ready); assert.ok(!source.activationUtiliseeMatch);
  d.joueur.pv = 10;
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, null, { zone: { forme: 'rangee', camp: 'joueur', ligne: 'front' } }).raison, 'zone');
  assert.equal(d.joueur.pv, 10); assert.ok(source.ready); assert.ok(!source.activationUtiliseeMatch);
});

for (const [id, forme] of [['valkyrie-des-neuf-nuits', 'carre']]) {
  test(`IA : ${id} choisit une zone adverse rentable`, () => {
    const d = duel(); const source = poser(d, 'sorcier', id); const cible = poser(d, 'joueur', 'chien-du-guet');
    source.emplacement = 3; cible.emplacement = 0; d.tour = 'sorcier';
    const choix = choisirActivationIA(d, 'sorcier');
    assert.equal(choix?.entiteId, source.id); assert.equal(choix.zone.forme, forme); assert.equal(choix.zone.camp, 'joueur');
    assert.ok(rpgActiverCapacite(d, 'sorcier', source.id, null, { zone: choix.zone }).ok);
    assert.ok(!d.joueur.creatures.some(e => e.id === cible.id));
  });
}

for (const [id, forme] of [['valkyrie-des-neuf-nuits', 'carre']]) {
  test(`PvP : ${id} transmet sa zone au siège sorcier`, () => {
    const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
    const source = poser(d, 'sorcier', id); const cible = poser(d, 'joueur', 'chien-du-guet');
    d.tour = 'sorcier'; cible.emplacement = 0;
    const zone = forme === 'carre' ? { forme, camp: 'joueur', colonne: 0 } : { forme, camp: 'joueur', ligne: 'front' };
    assert.ok(rpgPvpAppliquer(d, 'sorcier', { type: 'activer', capacite: true, entiteId: source.id, zone }).ok);
    assert.ok(!d.joueur.creatures.some(e => e.id === cible.id));
  });
}

test('Neige noire : bouclier adverse bloque destruction et gel, mais pas les autres victimes', () => {
  const d = duel(); const source = poser(d, 'joueur', 'valkyrie-des-neuf-nuits');
  const protegee = poser(d, 'sorcier', 'chien-du-guet'); const cible = poser(d, 'sorcier', 'novice-des-cendres');
  protegee.emplacement = 0; cible.emplacement = 1; protegee.bouclier = 1;
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id, null, { zone: { forme: 'carre', camp: 'sorcier', colonne: 0 } }).ok);
  assert.ok(d.sorcier.creatures.some(e => e.id === protegee.id));
  assert.equal(protegee.bouclier, 0); assert.equal(protegee.gelToursRestants, 0);
  assert.ok(!d.sorcier.creatures.some(e => e.id === cible.id));
});



test('le texte explique qu’une nouvelle présence peut utiliser sa capacité', () => {
  assert.match(texteActivation(cardById('valkyrie-des-neuf-nuits')), /^Neige noire — /u);
});



test('la zone automatique de Neige noire choisit les proies plutôt que la source', () => {
  const d = duel(); const source = poser(d, 'joueur', 'valkyrie-des-neuf-nuits');
  const cible = poser(d, 'sorcier', 'chien-du-guet'); source.emplacement = 0; cible.emplacement = 0;
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id, null).ok);
  assert.equal(source.gelToursRestants, 0); assert.ok(!d.sorcier.creatures.some(e => e.id === cible.id));
});

test('IA : pas de Neige noire sans proie ni avec un prix PV impayable', () => {
  const d = duel(); const source = poser(d, 'sorcier', 'valkyrie-des-neuf-nuits');
  source.emplacement = 0; d.tour = 'sorcier';
  assert.equal(choisirActivationIA(d, 'sorcier'), null);
  poser(d, 'joueur', 'chien-du-guet'); d.sorcier.pv = 3;
  assert.equal(choisirActivationIA(d, 'sorcier'), null);
  assert.ok(!source.activationUtiliseeMatch);
});

test('Mémoire : arme absente ou illégale et cible adverse ne consomment rien', () => {
  const d = duel(); const source = poser(d, 'joueur', 'chercheuse-des-armes-ensevelies');
  const porteur = poser(d, 'joueur', 'chien-du-guet'); const ennemi = poser(d, 'sorcier', 'chien-du-guet');
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), false);
  d.joueur.cimetiere.push('chien-du-guet', 'javelot-du-beffroi');
  for (const [cible, arme, raison] of [[porteur.id, null, 'arme-cimetiere'], [porteur.id, 'chien-du-guet', 'arme-cimetiere'], [porteur.id, 'sabre-maudit', 'arme-cimetiere'], [ennemi.id, 'javelot-du-beffroi', 'cible']]) {
    const res = rpgActiverCapacite(d, 'joueur', source.id, cible, { armeCarteId: arme });
    assert.equal(res.raison, raison); assert.ok(!source.activationUtiliseeMatch); assert.ok(source.ready);
    assert.ok(d.joueur.cimetiere.includes('javelot-du-beffroi'));
  }
});

for (const cote of ['joueur', 'sorcier']) test(`PvP : Mémoire de la Chercheuse choisit l’arme du siège ${cote}`, () => {
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const source = poser(d, cote, 'chercheuse-des-armes-ensevelies');
  const porteur = poser(d, cote, 'kraken'); d[cote].cimetiere.push('sabre-maudit'); d.tour = cote;
  const res = rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id, cibleId: porteur.id, armeCarteId: 'sabre-maudit' });
  assert.ok(res.ok, JSON.stringify(res)); assert.equal(porteur.arme?.carteId, 'sabre-maudit'); assert.ok(!d[cote].cimetiere.includes('sabre-maudit'));
});

test('PvP : une arme choisie dans le cimetière adverse est refusée', () => {
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const source = poser(d, 'joueur', 'chercheuse-des-armes-ensevelies'); d.sorcier.cimetiere.push('sabre-maudit');
  const res = rpgPvpAppliquer(d, 'joueur', { type: 'activer', capacite: true, entiteId: source.id, cibleId: source.id, armeCarteId: 'sabre-maudit' });
  assert.equal(res.raison, 'arme-cimetiere'); assert.ok(!source.activationUtiliseeMatch); assert.ok(d.sorcier.cimetiere.includes('sabre-maudit'));
});

test('IA : la Chercheuse choisit une arme du cimetière et une alliée légale', () => {
  const d = duel(); const source = poser(d, 'sorcier', 'chercheuse-des-armes-ensevelies');
  const porteur = poser(d, 'sorcier', 'kraken'); d.sorcier.cimetiere.push('javelot-du-beffroi'); d.tour = 'sorcier';
  const choix = choisirActivationIA(d, 'sorcier');
  assert.equal(choix?.entiteId, source.id); assert.equal(choix?.cibleId, porteur.id); assert.equal(choix?.armeCarteId, 'javelot-du-beffroi');
  assert.ok(rpgActiverCapacite(d, 'sorcier', source.id, choix.cibleId, { armeCarteId: choix.armeCarteId }).ok);
  assert.equal(porteur.arme?.carteId, 'javelot-du-beffroi');
});

test('Conquête : la récupération d’une arme activée est refusée sans choix de voie', () => {
  const d = duel(); const source = poser(d, 'joueur', 'chercheuse-des-armes-ensevelies');
  d.joueur.cimetiere.push('javelot-du-beffroi'); d.moba = {};
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), true);
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, source.id, { armeCarteId: 'javelot-du-beffroi' }).raison, 'adaptateur-voie');
  assert.ok(!source.activationUtiliseeMatch); assert.ok(d.joueur.cimetiere.includes('javelot-du-beffroi'));
});

test('Mémoire : les blessures liées à l’arme et les morts sont résolues', () => {
  for (const arme of ['hache-de-la-banquise', 'sabre-maudit']) {
    const d = duel(); const source = poser(d, 'joueur', 'chercheuse-des-armes-ensevelies');
    const cible = poser(d, 'joueur', 'chien-du-guet'); cible.pv = 1; cible.def = 1;
    d.joueur.cimetiere.push(arme);
    assert.ok(rpgActiverCapacite(d, 'joueur', source.id, cible.id, { armeCarteId: arme }).ok);
    assert.ok(!d.joueur.creatures.some(e => e.id === cible.id), arme);
    assert.ok(d.joueur.cimetiere.includes(arme), arme);
  }
});

test('la carte Mémoire de l’armurerie retirée ne peut plus être jouée', () => {
  const d = duel(); const porteur = poser(d, 'joueur', 'kraken');
  d.joueur.cimetiere.push('sabre-maudit'); d.joueur.main.push('memoire-de-l-armurerie');
  assert.equal(rpgLancerMagie(d, 'joueur', 'memoire-de-l-armurerie', porteur.id, 'sabre-maudit').raison, 'sort-transfere');
  assert.ok(!(porteur.armes ?? []).includes('sabre-maudit')); assert.ok(d.joueur.cimetiere.includes('sabre-maudit'));
  assert.ok(d.joueur.main.includes('memoire-de-l-armurerie'));
});

test('Mémoire : un mur ne peut pas être choisi comme porteur', () => {
  const d = duel(); const source = poser(d, 'joueur', 'chercheuse-des-armes-ensevelies');
  const porteur = poser(d, 'joueur', 'chien-du-guet'); porteur.mur = true;
  d.joueur.cimetiere.push('sabre-maudit');
  assert.ok(!rpgCiblesActivationLegales(d, 'joueur', source.id).includes(porteur.id));
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, porteur.id, { armeCarteId: 'sabre-maudit' }).raison, 'cible');
  assert.ok(!source.activationUtiliseeMatch); assert.ok(d.joueur.cimetiere.includes('sabre-maudit'));
});

test('l’exécution réelle de l’IA transmet le choix de l’arme', () => {
  const d = duel(); const source = poser(d, 'sorcier', 'chercheuse-des-armes-ensevelies');
  const porteur = poser(d, 'sorcier', 'kraken'); d.sorcier.cimetiere.push('javelot-du-beffroi'); d.tour = 'sorcier';
  const res = rpgSorcierActiverCapacitesIA(d);
  assert.ok(res.some(r => r.ok)); assert.equal(porteur.arme?.carteId, 'javelot-du-beffroi');
  assert.ok(source.activationUtiliseeMatch);
});

test('la Chercheuse peut s’équiper elle-même, sans réutiliser sa capacité', () => {
  const d = duel(); const source = poser(d, 'joueur', 'chercheuse-des-armes-ensevelies');
  d.joueur.cimetiere.push('javelot-du-beffroi', 'sabre-maudit');
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id, source.id, { armeCarteId: 'javelot-du-beffroi' }).ok);
  assert.equal(source.arme?.carteId, 'javelot-du-beffroi');
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, source.id, { armeCarteId: 'sabre-maudit' }).raison, 'deja-activee');
  assert.ok(d.joueur.cimetiere.includes('sabre-maudit'));
});

test('IA : la Chercheuse ne sacrifie pas son porteur à une arme mortelle', () => {
  const d = duel(); const source = poser(d, 'sorcier', 'chercheuse-des-armes-ensevelies');
  source.pv = 1; d.sorcier.cimetiere.push('hache-de-la-banquise'); d.tour = 'sorcier';
  assert.equal(choisirActivationIA(d, 'sorcier'), null);
  assert.ok(!source.activationUtiliseeMatch);
});

test('Défi activé : les champions choisis s’infligent leurs dégâts simultanément', () => {
  const d = duel(); const jarl = poser(d, 'joueur', 'jarl-au-marteau-de-guerre');
  const champion = poser(d, 'joueur', 'chien-du-guet'); const ennemi = poser(d, 'sorcier', 'chien-du-guet');
  champion.atk = ennemi.atk = 3; champion.pv = ennemi.pv = 2;
  assert.deepEqual(cardById(jarl.carteId).activation.effet, magieById('defi-du-jarl').effet);
  assert.deepEqual(rpgChampionsActivationLegales(d, 'joueur', jarl.id), [jarl.id, champion.id]);
  assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', jarl.id), [ennemi.id]);
  const res = rpgActiverCapacite(d, 'joueur', jarl.id, ennemi.id, { championId: champion.id });
  assert.ok(res.ok, JSON.stringify(res)); assert.ok(jarl.activationUtiliseeMatch); assert.equal(jarl.ready, false);
  assert.ok(!d.joueur.creatures.some(e => e.id === champion.id));
  assert.ok(!d.sorcier.creatures.some(e => e.id === ennemi.id));
  assert.ok(d.joueur.creatures.some(e => e.id === jarl.id));
  assert.match(texteActivation(cardById(jarl.carteId)), /alliée choisie.*adverse choisie/u);
});

test('Défi activé : le Jarl lui-même peut être le champion', () => {
  const d = duel(); const jarl = poser(d, 'joueur', 'jarl-au-marteau-de-guerre');
  const ennemi = poser(d, 'sorcier', 'chien-du-guet'); const vie = jarl.pv;
  assert.ok(rpgActiverCapacite(d, 'joueur', jarl.id, ennemi.id, { championId: jarl.id }).ok);
  assert.equal(jarl.pv, vie - ennemi.atk); assert.ok(!d.sorcier.creatures.some(e => e.id === ennemi.id));
});

test('Défi activé : désignations invalides refusées sans consommation', () => {
  for (const variante of ['champion-absent', 'champion-adverse', 'cible-alliee', 'cible-absente', 'champion-protege']) {
    const d = duel(); const jarl = poser(d, 'joueur', 'jarl-au-marteau-de-guerre');
    const champion = poser(d, 'joueur', 'chien-du-guet'); const ennemi = poser(d, 'sorcier', 'chien-du-guet');
    if (variante === 'champion-protege') champion.carteId = 'source-de-bimini';
    const cible = variante === 'cible-alliee' ? champion.id : variante === 'cible-absente' ? 'absent' : ennemi.id;
    const choisi = variante === 'champion-adverse' ? ennemi.id : variante === 'champion-absent' ? null : champion.id;
    const res = rpgActiverCapacite(d, 'joueur', jarl.id, cible, { championId: choisi });
    assert.equal(res.ok, false, variante); assert.ok(!jarl.activationUtiliseeMatch, variante); assert.ok(jarl.ready, variante);
  }
  const vide = duel(); const jarl = poser(vide, 'joueur', 'jarl-au-marteau-de-guerre');
  assert.equal(rpgPeutActiverCapacite(vide, 'joueur', jarl.id), false);
});

for (const cote of ['joueur', 'sorcier']) test(`PvP : le siège ${cote} désigne ses deux combattants`, () => {
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur'; const jarl = poser(d, cote, 'jarl-au-marteau-de-guerre');
  const champion = poser(d, cote, 'kraken'); const cible = poser(d, adv, 'chien-du-guet'); d.tour = cote;
  const res = rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: jarl.id, cibleId: cible.id, championId: champion.id });
  assert.ok(res.ok, JSON.stringify(res)); assert.ok(!d[adv].creatures.some(e => e.id === cible.id));
});

test('Conquête : le défi activé est refusé sans sélection de voie', () => {
  const d = duel(); const jarl = poser(d, 'joueur', 'jarl-au-marteau-de-guerre'); const cible = poser(d, 'sorcier', 'chien-du-guet'); d.moba = {};
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', jarl.id), true);
  assert.equal(rpgActiverCapacite(d, 'joueur', jarl.id, cible.id, { championId: jarl.id }).raison, 'adaptateur-voie');
  assert.ok(!jarl.activationUtiliseeMatch);
});

test('IA : pas de défi inutile si son champion serait sacrifié sans effet', () => {
  const d = duel(); const jarl = poser(d, 'sorcier', 'jarl-au-marteau-de-guerre');
  const cible = poser(d, 'joueur', 'kraken'); d.tour = 'sorcier'; jarl.atk = 1; jarl.pv = 1; cible.atk = 8;
  assert.equal(choisirActivationIA(d, 'sorcier'), null); assert.ok(!jarl.activationUtiliseeMatch);
});

test('PvP : un champion adverse est refusé avant l’annonce du défi', () => {
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const jarl = poser(d, 'joueur', 'jarl-au-marteau-de-guerre'); const cible = poser(d, 'sorcier', 'chien-du-guet');
  const res = rpgPvpAppliquer(d, 'joueur', { type: 'activer', capacite: true, entiteId: jarl.id, cibleId: cible.id, championId: cible.id });
  assert.equal(res.raison, 'champion'); const source = d.joueur.creatures.find(e => e.id === jarl.id);
  assert.ok(!source.activationUtiliseeMatch); assert.ok(source.ready); assert.ok(!d.effetCreatureEnAttente);
});








test('Festin des vaillants soigne Eirik, ses alliés et leur sorcier de 2 sans Lien', () => {
  const d = duel(); const source = poser(d, 'joueur', 'scalde-des-runes');
  const ami = poser(d, 'joueur', 'porteuse-de-cruches');
  source.pv = source.pvMax - 2; ami.pv = ami.pvMax - 2; d.joueur.pv = 10;
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id).ok);
  assert.equal(source.pv, source.pvMax); assert.equal(ami.pv, ami.pvMax); assert.equal(d.joueur.pv, 12);
});


test('Nom effacé fait défausser exactement une carte adverse', () => {
  const d = duel(); const source = poser(d, 'joueur', 'lecteur-du-dernier-nom');
  d.sorcier.main = ['porteuse-de-cruches', 'trait-de-braise']; const avant = d.sorcier.cimetiere.length;
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id).ok);
  assert.equal(d.sorcier.main.length, 1); assert.equal(d.sorcier.cimetiere.length, avant + 1);
});

test('Djinn des cendres choisit un Djinn de coût 3 ou moins au cimetière', () => {
  const d = duel(); const source = poser(d, 'joueur', 'djinn-des-cendres-vengeresses');
  d.joueur.cimetiere = ['djinn-des-braises-voilees', 'chien-du-guet', 'ifrit-al-ahmar'];
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id).ok);
  const choix = rpgCartesRenfortChoisi(d, 'joueur');
  assert.ok(choix.some(c => c.id === 'djinn-des-braises-voilees' && c.admissible));
  assert.ok(!choix.some(c => c.id === 'chien-du-guet' && c.admissible));
  assert.ok(!choix.some(c => c.id === 'ifrit-al-ahmar' && c.admissible));
  assert.ok(rpgResoudreRenfortChoisi(d, 'joueur', choix.find(c => c.id === 'djinn-des-braises-voilees').index).ok);
  assert.ok(d.joueur.creatures.some(c => c.carteId === 'djinn-des-braises-voilees'));
});

test('Braisier : la zone et le sorcier ne sont touchés qu’à son activation', () => {
  const d = duel(); const cible = poser(d, 'sorcier', 'chien-du-guet');
  cible.pv = 8; cible.pvMax = 8; cible.def = 8;
  const pv = cible.pv, sorcier = d.sorcier.pv;
  const source = poser(d, 'joueur', 'braisier-du-souk');
  assert.equal(cible.pv, pv); assert.equal(d.sorcier.pv, sorcier);
  cible.emplacement = 0;
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id, null, { zone: { forme: 'rangee', camp: 'sorcier', ligne: 'front' } }).ok);
  assert.equal(cible.pv, pv - 1); assert.equal(d.sorcier.pv, sorcier - 1);
});

test('Daimyō crée deux Samouraïs lorsque deux places sont libres', () => {
  const d = duel(); poser(d, 'joueur', 'daimyo-du-soleil-rouge');
  assert.equal(d.joueur.creatures.filter(e => e.carteId === 'samourai-du-daimyo').length, 2);
});

for (const cote of ['joueur', 'sorcier']) test(`PvP ${cote} : le Djinn choisit au cimetière puis ne peut pas réactiver sa présence`, () => {
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const source = poser(d, cote, 'djinn-des-cendres-vengeresses'); d.tour = cote;
  d[cote].cimetiere = ['chien-du-guet', 'djinn-des-braises-voilees'];
  assert.ok(rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id }).ok);
  const choix = rpgCartesRenfortChoisi(d, cote).find(c => c.id === 'djinn-des-braises-voilees');
  assert.ok(choix?.admissible);
  assert.ok(rpgPvpAppliquer(d, cote, { type: 'choisir-renfort', index: choix.index }).ok);
  assert.ok(d[cote].creatures.some(e => e.carteId === 'djinn-des-braises-voilees'));
  assert.equal(rpgActiverCapacite(d, cote, source.id).raison, 'deja-activee');
});

test('Dune : sa disparition en réponse ne dissipe pas la vague annoncée', () => {
  const d = duel(); const source = poser(d, 'joueur', 'dune-marchante');
  const cible = poser(d, 'sorcier', 'chien-du-guet'); const pv = cible.pv;
  // État différé restauré : les anciennes magies rapides ne sont plus jouables.
  source.activationUtiliseeMatch = true; source.activationUtiliseeCeTour = true;
  d.effetCreatureEnAttente = { cote: 'joueur', carteId: 'dune-marchante', entiteId: source.id, cibleId: null, type: 'activation' };
  d.fenetreReponse = true;
  d.joueur.creatures = d.joueur.creatures.filter(e => e.id !== source.id);
  const resultat = rpgResoudreEffetCreatureEnAttente(d, 'sorcier');
  assert.ok(resultat.ok && !resultat.dissipe); assert.equal(cible.pv, pv - 1);
});
