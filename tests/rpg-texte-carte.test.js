import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ASCENSION_CARDS, RPG_DUEL_CARDS, cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { corpsNom, corpsTexte } from '../src/games/rpgCadreSablier.js';
import { TEXTES_COURTS } from '../src/games/rpgTextesCourts.js';
import { nomSurCarte, texteSurCarte, typeSurCarte } from '../src/games/rpgTexteCarte.js';

const cartes = [...RPG_DUEL_CARDS, ...RPG_ASCENSION_CARDS];
const ecrit = (carte) => {
  const { motsCles, regles, activation } = texteSurCarte(carte);
  return [motsCles, ...regles.map(({ titre, texte }) => `${titre ?? ''} ${texte}`), activation?.texte ?? ''].join(' | ');
};

test('la carte nomme ses effets sans réexpliquer leur règle', () => {
  for (const carte of cartes) {
    assert.doesNotMatch(ecrit(carte), /récupère en or la moitié|riposte même si|perd \d+ PV et vous en gagnez \d+ (?:quand|lorsqu)|ne peuvent ni attaquer ni bloquer|Au début de chacun de vos tours, gagne un niveau|En Conquête|compteurs d’Heures|Effet activé —/u, carte.id);
  }
  assert.equal(texteSurCarte(cardById('faucon-du-zenith')).motsCles, 'À distance, Envol, Tribut 3, Bouclier');
  assert.deepEqual(texteSurCarte(cardById('faucon-du-zenith')).regles, []);
});

test('aucune carte ne déborde de son encadré', () => {
  for (const carte of cartes) {
    const texte = texteSurCarte(carte);
    assert.ok(texte.longueur <= 185, `${carte.id} : ${texte.longueur} signes`);
    const ecu = texte.motsCles.includes('Défenseur');
    assert.ok(corpsTexte(texte, { ecu, stats: carte.kind !== 'site' }) > 16 / 5, `${carte.id} : texte trop petit`);
    assert.ok(corpsNom(nomSurCarte(carte)) >= 3.6, `${carte.id} : nom trop petit`);
  }
});

test('un texte court vise une carte réelle et n’invente aucun nombre', () => {
  // « deux », « trois »… sont acceptés comme leur chiffre.
  const lettres = { une: 1, un: 1, deux: 2, trois: 3, quatre: 4, premier: 1, première: 1, troisième: 3 };
  const nombres = (texte) => [...(texte.match(/\d+/gu) ?? []), ...(texte.toLowerCase().match(/\p{L}+/gu) ?? []).map((mot) => lettres[mot]).filter(Boolean)].map(Number);
  for (const [id, court] of Object.entries(TEXTES_COURTS)) {
    const carte = cardById(id);
    assert.ok(carte, `${id} : carte inconnue`);
    const source = new Set([...nombres(`${carte.text} ${texteActivation(carte) ?? ''} ${JSON.stringify(carte.activation ?? {})}`), 1]);
    const textes = [...(court.regles ?? []).flat().filter(Boolean), court.activation ?? ''].join(' ');
    for (const nombre of nombres(textes)) assert.ok(source.has(nombre), `${id} : ${nombre} absent de la règle`);
  }
});

test('une carte sans texte et une carte absente restent vides', () => {
  assert.equal(ecrit(cardById('viking-des-neiges')).replace(/[ |]/gu, ''), '');
  assert.deepEqual(texteSurCarte(null).regles, []);
  assert.equal(typeSurCarte(cardById('la-lance-d-ares')), 'Arme · Lance');
  assert.equal(nomSurCarte(cardById('la-barbe-noire')), 'La Barbe Noire');
});
