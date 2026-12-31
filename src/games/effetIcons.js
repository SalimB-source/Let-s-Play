import { rpgCarteEvolution } from './rpgEvolution.js';
import { estDefenseur } from './rpgDefenseur.js';
import { rpgCarteEmbuscade } from './rpgEmbuscade.js';
import { rpgActivationRechargeRestante } from './rpgActivationRecharge.js';
/**
 * Le sprite des icônes d’effets du duel — les symboles validés
 * (`preview-effets-icone.html`), monochromes, dessin au trait 24×24 ;
 * Abordage est une silhouette pleine pour rester lisible sur sa petite pierre.
 *
 * Deux usages :
 * 1. Injecter `EFFETS_SPRITE` une fois dans le DOM (idéalement dans le `<body>`
 *    de la page du duel) — les `<use href="#i-…">` le référencent ensuite sans
 *    coût ;
 * 2. Demander une icône avec `effetIcon()` — un `<svg>` déjà câblé.
 *
 * Grammaire visuelle (voir le HTML de preview) : les **pastilles** (mots-clés
 * passifs sous la ligne de type) montrent l’icône seule ; les effets de texte
 * sont **interlinéaires** — l’icône précède la règle qu’elle annonce.
 */

import { libelleModificationStats, modificationStats } from './rpgCards.js';
import { estLigneDeLien } from './rpgLienTexte.js';

/** Les symboles, à injecter une seule fois par page. */
export const EFFETS_SPRITE = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-invocation-speciale" viewBox="0 0 24 24"><polygon points="12,2.5 14.8,8.5 21.3,9.3 16.5,13.8 17.8,20.4 12,17.2 6.2,20.4 7.5,13.8 2.7,9.3 9.2,8.5" fill="currentColor" stroke-width="1.4"/></symbol>
  <symbol id="i-poison" viewBox="0 0 24 24"><path d="M12 2c-2 4-7 8-7 13a7 7 0 0 0 14 0c0-5-5-9-7-13z"/><path d="M9 12l2 3 1-2 1 2 2-3"/></symbol>
  <symbol id="i-butin" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05"/><path d="M12 22.08V12"/></symbol>
  <symbol id="i-furie" viewBox="0 0 24 24"><path d="M7.1 11.3C5.3 10.3 3.8 8.2 3.1 5.4c1.6 1.9 3.1 3.2 4.8 4"/><path d="M16.9 11.3c1.8-1 3.3-3.1 4-5.9C19.3 7.3 17.8 8.6 16.1 9.4"/><path d="M6.7 15.2v-2.7c0-3 2.4-5.4 5.3-5.4s5.3 2.4 5.3 5.4v2.7"/><path d="M5.4 15.2h13.2"/><path d="M12 7.1v8.1"/><path d="M10.9 15.2h2.2l-.4 4.2h-1.4z"/><path d="M7 15.2v3M17 15.2v3"/></symbol>
  <symbol id="i-esquive" viewBox="0 0 24 24"><path d="M9.59 4.59A2 2 0 1 1 11 8H2"/><path d="M12.59 19.41A2 2 0 1 0 14 16H2"/><path d="M17.73 7.73A2.5 2.5 0 1 1 19.5 12H2"/></symbol>
  <symbol id="i-contre-attaque" viewBox="0 0 24 24"><path d="M3 3 L21 21"/><path d="M21 3 L3 21"/><path d="M7 7 L5 5 M17 17 L19 19"/><path d="M17 7 L19 5 M7 17 L5 19"/><circle cx="12" cy="12" r="1.5"/></symbol>
  <symbol id="i-envol" viewBox="0 0 24 24"><path d="M2 10.5c3.2.4 5.8 2.2 7.2 5.2h5.6c1.4-3 4-4.8 7.2-5.2"/><path d="M12 15.7c-.6 2-.6 3.6 0 5.3"/></symbol>
  <symbol id="i-rapidite" viewBox="0 0 24 24"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></symbol>
  <symbol id="i-coup-rapide" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6"/><path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22"/></symbol>
  <symbol id="i-traque" viewBox="0 0 24 24"><path d="M2 12C4.5 7.2 8.2 4.6 12 4.5c3.8.1 7.5 2.7 10 7.5-2.5 4.8-6.2 7.4-10 7.5-3.8-.1-7.5-2.7-10-7.5Z"/><circle cx="12" cy="12" r="3.4"/><path d="M12 8.6v1.8M12 13.6v1.8M8.6 12h1.8M13.6 12h1.8"/></symbol>
  <symbol id="i-coup-critique" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6"/><path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22"/><path d="M8 8l8 8M16 8l-8 8"/></symbol>
  <symbol id="i-blocage" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M7 13l3 3 7-7"/></symbol>
  <symbol id="i-defenseur" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><circle cx="12" cy="11" r="3"/><path d="M12 6v2M12 14v2M7 11h2M15 11h2"/></symbol>
  <symbol id="i-tenacite" viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.5"/><path d="M12 22V7.5"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/></symbol>
  <symbol id="i-vol-de-vie" viewBox="0 0 24 24"><path d="M12 21s-8-4.8-8-10a4.6 4.6 0 0 1 8-3.1A4.6 4.6 0 0 1 20 11c0 5.2-8 10-8 10z"/><path d="M12 9s-2.2 2.5-2.2 4a2.2 2.2 0 0 0 4.4 0c0-1.5-2.2-4-2.2-4z"/></symbol>
  <symbol id="i-clairvoyance" viewBox="0 0 24 24"><path d="M2 12C4.5 7.2 8.2 4.6 12 4.5c3.8.1 7.5 2.7 10 7.5-2.5 4.8-6.2 7.4-10 7.5-3.8-.1-7.5-2.7-10-7.5Z"/><circle cx="12" cy="12" r="3.4"/><path d="M12 2v1.5M12 20.5V22"/></symbol>
  <symbol id="i-infiltration" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><path d="M1 1l22 22"/></symbol>
  <symbol id="i-protection" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></symbol>
  <symbol id="i-bouclier" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8.5v5M9.5 11h5"/></symbol>
  <symbol id="i-aura" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></symbol>
  <symbol id="i-resonance" viewBox="0 0 24 24"><path d="M8 3v9a4 4 0 0 0 8 0V3"/><path d="M12 16v5"/><path d="M5 7a6 6 0 0 0 0 8"/><path d="M19 7a6 6 0 0 1 0 8"/></symbol>
  <symbol id="i-honneur" viewBox="0 0 24 24"><path d="M22 2 10.5 11.5l2 2L22 2z"/><path d="m8.5 10.5 5 5M10 14l-6 6 1 1 6-6M3 20l2 2"/></symbol>
  <symbol id="i-pioche" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1"/></symbol>
  <symbol id="i-soin" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></symbol>
  <symbol id="i-degats" viewBox="0 0 24 24"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></symbol>
  <symbol id="i-contresort" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></symbol>
  <symbol id="i-silence" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="m16 9 5 6m0-6-5 6"/></symbol>
  <symbol id="i-rebond" viewBox="0 0 24 24"><path d="M12 21V4M4.5 11.5 12 4l7.5 7.5"/></symbol>
  <symbol id="i-exil" viewBox="0 0 24 24"><path d="M19 7a9 9 0 1 0 2 5c0-4-3-7-7-7a6 6 0 0 0-6 6 4 4 0 0 0 4 4 3 3 0 0 0 3-3"/></symbol>
  <symbol id="i-recyclage" viewBox="0 0 24 24"><path d="M21 4v6h-6"/><path d="M3 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L21 8"/><path d="M21 15a9 9 0 0 1-14.9 3.4L3 16"/></symbol>
  <symbol id="i-reanimation" viewBox="0 0 24 24"><path d="M12 20V4"/><path d="M6 10l6-6 6 6"/><path d="M4 22h16"/></symbol>
  <symbol id="i-heures" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></symbol>
  <symbol id="i-tribut" viewBox="0 0 24 24"><path d="M4 8h16M12 8v11M8 21h8"/><path d="M4 8 1.5 13.5h5L4 8zm16 0-2.5 5.5h5L20 8z"/><path d="M12 5.4c0 0-2-1.4-2-2.7A1.1 1.1 0 0 1 12 2a1.1 1.1 0 0 1 2 .7c0 1.3-2 2.7-2 2.7z"/></symbol>
  <symbol id="i-transfert" viewBox="0 0 24 24"><path d="M3.5 8.5h13.5"/><path d="M13.5 5.5 17 8.5l-3.5 3"/><path d="M20.5 15.5H7"/><path d="M10.5 12.5 7 15.5l3.5 3"/></symbol>
  <symbol id="i-overkill" viewBox="0 0 24 24"><path d="M2.5 12h12"/><path d="M10.5 7.5 15 12l-4.5 4.5"/><path d="M18.5 3.5V9"/><path d="M18.5 15v5.5"/><path d="M15 12h6.5"/></symbol>
  <symbol id="i-fauchage" viewBox="0 0 24 24"><path d="m14 8-11 11 2 2 11-11"/><path d="m10 4 4-2 4 4 3-2c2 4 2 8-1 11l-5-4-2-2z"/><path d="m5 17 2 2"/></symbol>
  <symbol id="i-defausse" viewBox="0 0 24 24"><rect x="4" y="3" width="10" height="14" rx="1.5"/><path d="M17 8v8m0 0-3-3m3 3 3-3"/><path d="M7 19h10"/></symbol>
  <symbol id="i-paquet" viewBox="0 0 24 24"><rect x="5" y="3" width="12" height="9" rx="1.5"/><path d="M8 6.5h6M8 9h4"/><path d="M19 13v6m0 0-2.5-2.5M19 19l2.5-2.5"/></symbol>
  <symbol id="i-malediction" viewBox="0 0 24 24"><path d="M5 10a7 7 0 0 1 14 0v4l-2 1.5V19H7v-3.5L5 14z"/><circle cx="9.5" cy="10" r="1.4"/><circle cx="14.5" cy="10" r="1.4"/><path d="M9 19v-2M12 19v-2M15 19v-2"/></symbol>
  <symbol id="i-abordage" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M2 2.5 9.2 9.7 8 10.9 2 5V2.5Zm20 0V5l-6 5.9-1.2-1.2L22 2.5ZM2 21.5V19l6-5.9 1.2 1.2L2 21.5Zm20 0-7.2-7.2 1.2-1.2L22 19v2.5Z"/><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 3a6.5 6.5 0 0 0-6.5 6.5c0 2.8 1.4 5 3.6 6.2v2.1c0 1.2.9 2.2 2 2.2h1.8c1.1 0 2-1 2-2.2v-2.1c2.2-1.2 3.6-3.4 3.6-6.2A6.5 6.5 0 0 0 12 3ZM7.5 9.6c1.1.05 2.2.42 3.2 1.05l-.65 1.25c-1.05-.28-1.92-.8-2.55-2.3ZM16.5 9.6c-1.1.05-2.2.42-3.2 1.05l.65 1.25c1.05-.28 1.92-.8 2.55-2.3Z"/></symbol>
  <symbol id="i-cargaison" viewBox="0 0 24 24"><path d="M6.5 9V7.5a5.5 5.5 0 0 1 11 0V9"/><rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M9 9v11M15 9v11"/><path d="M12 13v3"/></symbol>
  <symbol id="i-furtif" viewBox="0 0 24 24"><path d="M12 3a7 7 0 0 0-7 7v10l2.3-2 2.4 2 2.3-2 2.3 2 2.4-2 2.3 2V10a7 7 0 0 0-7-7z"/><circle cx="9.5" cy="10" r="1.2"/><circle cx="14.5" cy="10" r="1.2"/></symbol>
  <symbol id="i-mana" viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></symbol>
  <symbol id="i-recherche" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 5.1 5.1"/></symbol>
  <symbol id="i-lien" viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></symbol>
</svg>`.trim();

/**
 * La couleur du bouclier de Protection selon l'élément tenu à distance.
 * `sable: null` est volontaire : sa Protection garde l'encre dorée ordinaire
 * des icônes, sans teinte spéciale.
 */
export const PROTECTION_COULEURS = Object.freeze({
  braise: '#ff3b30',
  eau: '#2f7bff',
  sable: null,
  tenebres: '#a855f7',
  neige: '#8fd8ff',
});

/** Les éléments contre lesquels une fiche est protégée, imprimés ou donnés par son arme. */
export function couleursProtectionCarte(carte) {
  const contre = carte?.protection?.contre ?? carte?.protectionSortsContre ?? carte?.donne?.protection?.contre;
  return [...new Set([contre].flat(Infinity).filter(Boolean))];
}

/** La couleur d'une Protection élémentaire, ou `null` quand l'encre ordinaire reste. */
export function couleurProtection(contre) {
  return PROTECTION_COULEURS[contre] ?? null;
}

/**
 * Du vocabulaire de jeu à l’id de symbole. Les clés couvrent les mots-clés
 * (drapeaux de fiche) et les types d’effet (`appliquer`, `valeurEffet`) ;
 * les ids interlinéaires servent aussi aux libellés de texte de carte.
 */
export const EFFET_ICONE = {
  reactionTourAdverse: 'i-invocation-speciale',
  butin: 'i-butin',
  poison: 'i-poison',
  poisonActif: 'i-poison',
  degradation: 'i-poison',
  degradationActive: 'i-poison',
  abordage: 'i-abordage',
  malediction: 'i-malediction',
  cargaison: 'i-cargaison',
  prise: 'i-abordage',
  cale: 'i-cargaison',
  furie: 'i-furie',
  natureSauvage: 'i-resonance',
  regeneration: 'i-soin',
  esquive: 'i-esquive',
  contreAttaque: 'i-contre-attaque',
  envol: 'i-envol',
  rapidite: 'i-rapidite',
  coupRapide: 'i-coup-rapide',
  coupCritique: 'i-coup-critique',
  traque: 'i-traque',
  traquePirates: 'i-traque',
  defenseur: 'i-defenseur',
  blocage: 'i-blocage',
  tenacite: 'i-tenacite',
  infiltration: 'i-infiltration',
  clairvoyance: 'i-clairvoyance',
  volDeVie: 'i-vol-de-vie',
  protection: 'i-protection',
  protectionSorts: 'i-protection',
  protectionSortsContre: 'i-protection',
  overkill: 'i-overkill',
  // Une hache au trait pour le Fauchage, distincte de la flamme des dégâts.
  fauchage: 'i-fauchage',
  bouclier: 'i-bouclier',
  'bouclier-lumiere': 'i-bouclier',
  aura: 'i-aura',
  resonance: 'i-resonance',
  // La Compagnie grandit avec sa tribu, comme la Résonance la renforce : même
  // symbole, un effet de présence qui se lit sur le type imprimé.
  compagnie: 'i-resonance',
  honneur: 'i-honneur',
  tribut: 'i-tribut',
  defausse: 'i-defausse',
  transfert: 'i-transfert',
  'defausse-adverse': 'i-defausse',
  defaussePaquet: 'i-paquet',
  pioche: 'i-pioche',
  'pioche-defausse': 'i-pioche',
  soin: 'i-soin',
  'soin-creatures': 'i-soin',
  degats: 'i-degats',
  contresort: 'i-contresort',
  'retour-main': 'i-rebond',
  recyclage: 'i-recyclage',
  reanimation: 'i-reanimation',
  'renfort-ascension': 'i-reanimation',
  'renfort-choisi': 'i-reanimation',
  // Le Lien : la seule icône qui ne décrit PAS un effet de la carte, mais le
  // fait que sa phrase nomme une ancre. Deux maillons.
  lien: 'i-lien',
  heures: 'i-heures',
  debuff: 'i-degats',
  silence: 'i-silence',
  'empeche-blocage': 'i-esquive',
  'empeche-attaque': 'i-esquive',
  buff: 'i-aura',
  banniere: 'i-aura',
  jetons: 'i-aura',
  exil: 'i-exil',
  'destruction-cible': 'i-degats',
  'destruction-totale': 'i-degats',
  'retour-apres-tours': 'i-rebond',
  furtif: 'i-furtif',
  manaEngagement: 'i-mana',
  recherche: 'i-recherche',
  'recherche-deck': 'i-recherche',
  'destruction-navire': 'i-degats',
  'destruction-arme': 'i-degats',
  'destruction-site-legendaire': 'i-degats',
  'mue-mondiale': 'i-defausse',
};

/**
 * Les effets qui se jouent une fois et que la règle raconte déjà : exil,
 * destruction, pioche… Ils se lisent en toutes lettres, sans icône ni
 * pastille. Les icônes restent aux capacités que la carte garde en jeu.
 */
export const EFFETS_PONCTUELS = new Set([
  'exil', 'destruction-cible', 'destruction-totale', 'destruction-navire', 'destruction-arme', 'destruction-site-legendaire',
  'retour-main', 'retour-apres-tours', 'reanimation', 'renfort-ascension', 'renfort-choisi', 'recyclage',
  'recherche', 'recherche-deck', 'pioche', 'pioche-defausse', 'defausse', 'defausse-adverse', 'defaussePaquet', 'mue-mondiale',
  'degats', 'soin', 'soin-creatures', 'transfert', 'buff', 'debuff', 'jetons',
  'silence', 'empeche-blocage', 'empeche-attaque', 'contresort',
]);
export const estEffetPonctuel = (cle) => EFFETS_PONCTUELS.has(cle);

/**
 * Un `<svg>` d’icône prêt à poser.
 *
 * @param {string} cle — une clé d’`EFFET_ICONE` ou un id `i-…` déjà résolu ;
 * @param {{ size?: number, classe?: string, titre?: string }} [options]
 */
export function effetIcon(cle, { size = 16, classe = '', titre = '' } = {}) {
  const id = cle.startsWith('i-') ? cle : (EFFET_ICONE[cle] ?? 'i-degats');
  const aria = titre ? ` role="img" aria-label="${titre}"` : ' aria-hidden="true"';
  return `<svg class="rpg-effet-icone${classe ? ` ${classe}` : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"${aria}><use href="#${id}"/></svg>`;
}

/**
 * Les pastilles d’une fiche : ses mots-clés passifs, dans l’ordre de lecture
 * (type de combat d’abord, puis les protections et le Harakiri).
 */
export const MOTS_CLES_PASTILLES = [
  'reactionTourAdverse', 'envol', 'rapidite', 'infiltration', 'clairvoyance', 'volDeVie', 'coupRapide', 'coupCritique', 'traquePirates', 'defenseur', 'blocage', 'overkill', 'fauchage', 'furie', 'esquive',
  'contreAttaque',
  'tenacite', 'regeneration', 'natureSauvage', 'resonance', 'protection', 'protectionSorts', 'protectionSortsContre', 'bouclier', 'aura', 'honneur', 'butin',
  'abordage', 'malediction', 'cargaison', 'furtif', 'manaEngagement', 'poison', 'degradation',
];

/** Les pastilles d’une carte, en HTML — `carte` = fiche `rpgCards.js`. */
export function pastillesCarte(carte, { size = 15, classe = 'rpg-chip' } = {}) {
  return MOTS_CLES_PASTILLES
    .filter((cle) => cle === 'defenseur' ? estDefenseur(carte) : Boolean(carte?.[cle]) || (cle === 'bouclier' && carte?.bouclierInitial))
    .flatMap((cle) => {
      if (cle !== 'protection' && cle !== 'protectionSortsContre') return [`<span class="${classe}">${effetIcon(cle, { size })}</span>`];
      const contres = couleursProtectionCarte(carte);
      if (!contres.length) return [`<span class="${classe}">${effetIcon(cle, { size })}</span>`];
      return contres.map((contre) => {
        const couleur = couleurProtection(contre);
        const style = couleur ? ` style="color:${couleur};border-color:${couleur}"` : '';
        return `<span class="${classe}" data-protection-contre="${contre}"${style}>${effetIcon(cle, { size })}</span>`;
      });
    })
    .join('');
}

/* ── La lecture structurée des pastilles et des lignes de règle ──────────────
   Les composants React (`effetIcons.jsx`) consomment ces deux fonctions pures :
   elles disent QUELLES pastilles une fiche porte, et QUELLE icône précède une
   ligne de règle — sans aucun DOM, donc testables telles quelles. */

/** Le libellé français de chaque clé d’icône. */
export const EFFET_LIBELLES = {
  reactionTourAdverse: 'Invocation spéciale',
  butin: 'Butin',
  poison: 'Poison',
  degradation: 'Dégradation',
  abordage: 'Abordage',
  malediction: 'Malédiction',
  cargaison: 'Cargaison',
  prise: 'Prise',
  cale: 'Cale',
  furie: 'Furie',
  furie: 'Furie',
  esquive: 'Esquive',
  contreAttaque: 'Contre-attaque',
  envol: 'Envol',
  rapidite: 'Rapidité',
  coupRapide: 'Attaque ciblée',
  coupCritique: 'Coup critique',
  traque: 'Traque',
  traquePirates: 'Traque',
  defenseur: 'Défenseur',
  blocage: 'Défense',
  tenacite: 'Tenacité',
  infiltration: 'Infiltration',
  clairvoyance: 'Clairvoyance',
  volDeVie: 'Vol de vie',
  protection: 'Bouclier',
  protectionSorts: 'Protection contre les effets de créature',
  protectionSortsContre: 'Protection contre les effets de créature',
  overkill: 'Overkill',
  fauchage: 'Fauchage',
  bouclier: 'Bouclier',
  aura: 'Aura',
  natureSauvage: 'Nature sauvage',
  regeneration: 'Régénération',
  banniere: 'Bannière',
  resonance: 'Résonance',
  // Le mot-clé du set Soleil rouge se nomme Harakiri : un mot, pas une
  // statistique — la pastille ne porte donc aucun chiffre derrière elle.
  honneur: 'Harakiri',
  tribut: 'Tribut',
  defausse: 'Défausse',
  transfert: 'Transfert',
  'defausse-adverse': 'Défausse adverse',
  defaussePaquet: 'Défausse de paquet',
  pioche: 'Pioche',
  soin: 'Soin',
  degats: 'Dégâts',
  contresort: 'Contresort',
  'retour-main': 'Rebond',
  recyclage: 'Recyclage',
  reanimation: 'Réanimation',
  heures: 'Heures',
  buff: 'Renfort',
  debuff: 'Affaiblissement',
  silence: 'Silence',
  'empeche-blocage': 'Blocage interdit',
  exil: 'Exil',
  'destruction-cible': 'Destruction',
  'destruction-totale': 'Destruction totale',
  furtif: 'Furtivité',
  manaEngagement: 'Mana',
  recherche: 'Recherche',
  'recherche-deck': 'Recherche',
  'destruction-navire': 'Destruction de navire',
  'destruction-arme': 'Destruction d’arme',
  'destruction-site-legendaire': 'Destruction de Site légendaire',
  'mue-mondiale': 'Mue mondiale',
  // Les effets qui n'avaient pas encore de nom lisible : la planche de revue
  // les affichait par leur clé de code, ce qui n'est pas un libellé de carte.
  'bouclier-lumiere': 'Bouclier parfait',
  compagnie: 'Compagnie',
  'pioche-defausse': 'Pioche et défausse',
  'soin-creatures': 'Soin des créatures',
  lien: 'Lien',
  'empeche-attaque': 'Attaque interdite',
  jetons: 'Jetons',
  'retour-apres-tours': 'Retour différé',
};

const capitaliser = (mot = '') => (mot ? mot.charAt(0).toUpperCase() + mot.slice(1) : mot);

/**
 * Les pastilles d’une fiche, structurées : `[{ cle, icone, label, valeur }]`.
 * Les mots-clés passifs d’abord (l’ordre de lecture validé sur la preview :
 * combat, protections, Harakiri, butin), puis — pour les sorts et les arrivées
 * signées — la pastille de l’effet principal (Contresort, Réanimation…).
 */
export function pastillesPourCarte(carte) {
  if (!carte) return [];
  const pastilles = [];
  const ajouter = (cle, label, valeur = null, details = {}) => {
    if (pastilles.some((pastille) => pastille.cle === cle)) return;
    pastilles.push({ cle, icone: EFFET_ICONE[cle] ?? 'i-degats', label, valeur, ...details });
  };

  if (carte.contreAnnonceCreature && !rpgCarteEmbuscade(carte)) ajouter('contresort', 'Contresort');
  if (carte.envol || carte.donne?.envol || carte.effet?.envol) ajouter('envol', 'Envol');
  // L'Envol que la Furie prête (le Maître du marteau) ne s'imprime pas : la
  // pastille dit d'où il vient, tant que la Furie n'est pas allumée.
  if (carte.furieGains?.envol) ajouter('envol', 'Envol (furie)');
  if (carte.infiltration || carte.donne?.infiltration || carte.arrivee?.type === 'infiltration') ajouter('infiltration', 'Infiltration');
  if (carte.clairvoyance || carte.donne?.clairvoyance) ajouter('clairvoyance', 'Clairvoyance');
  if (carte.volDeVie || carte.donne?.volDeVie || carte.effet?.volDeVie) ajouter('volDeVie', 'Vol de vie');
  if (carte.rapidite || carte.donne?.rapidite) ajouter('rapidite', 'Rapidité');
  if (carte.coupRapide) ajouter('coupRapide', 'Attaque ciblée');
  if (carte.coupCritique || carte.effet?.coupCritique || carte.donne?.coupCritique) ajouter('coupCritique', 'Coup critique');
  if (carte.traquePirates) ajouter('traque', 'Traque', Number(carte.traquePirates) || null);
  if (estDefenseur(carte)) ajouter('defenseur', 'Défenseur');
  if (carte.defensePreparee) ajouter('blocage', 'Défense');
  // Les Lettres de Marque : l'Abordage imprimé (créature au seuil « coût − 1 »,
  // Grappin à l'attachement — la pastille porte le seuil), la Cargaison du
  // convoi, et le déclencheur de prise du Négociant.
  if (carte.abordage) ajouter('abordage', 'Abordage', Number.isFinite(carte.abordage) ? carte.abordage : null,
    carte.effetEvolution?.type === 'abordage-automatique' ? { evolutionAutomatique: true } : {});
  // Le Grappin dynamique : son seuil se lit sur le porteur, pas sur la fiche —
  // la pastille nomme le mot-clé sans chiffre.
  if (carte.abordageDynamique) ajouter('abordage', 'Abordage');
  // L'Overkill peut être imprimé, prêté par une arme, accordé par un sort
  // (le Mur de boucliers) ou par la Furie (le Maître du marteau) : la pastille
  // suit l'effet, pas seulement la fiche.
  const overkillImprime = carte.overkill || carte.effet?.overkill
    || carte.arrivee?.overkill || carte.donne?.overkill;
  if (overkillImprime) ajouter('overkill', 'Overkill');
  else if (carte.furieGains?.overkill) ajouter('overkill', 'Overkill (furie)');
  if (carte.fauchage || carte.donne?.fauchage) ajouter('fauchage', 'Fauchage');
  if (carte.furie) ajouter('furie', 'Furie', Number(carte.furie) || null);
  if (carte.esquive) ajouter('esquive', 'Esquive', null);
  if (carte.contreAttaque || carte.donne?.contreAttaque) ajouter('contreAttaque', 'Contre-attaque');
  if (carte.tenacite) ajouter('tenacite', 'Tenacité');
  if (carte.compagnie) {
    // La Compagnie se nomme par la tribu qu'elle compte : « Compagnie viking ».
    const tribus = { samourai: 'samouraï', viking: 'viking' };
    ajouter('compagnie', `Compagnie ${tribus[carte.compagnie.tribu] ?? carte.compagnie.tribu}`);
  }
  if (carte.resonance) {
    // La Résonance se nomme par le TYPE imprimé de la carte : aujourd’hui,
    // « Résonance samouraï ».
    const tribus = { samourai: 'samouraï', viking: 'viking' };
    ajouter('resonance', carte.resonanceTribu
      ? `Résonance ${tribus[carte.resonanceTribu] ?? carte.resonanceTribu}`
      : 'Résonance');
  }
  if (carte.protection?.contre) {
    // Libellés accentués des couleurs (« Ténèbres », pas « Tenebres »).
    const labels = { braise: 'Braise', eau: 'Eau', sable: 'Sable', neige: 'Neige', tenebres: 'Ténèbres' };
    const contres = couleursProtectionCarte(carte);
    const contre = contres
      .map((couleur) => labels[couleur] ?? capitaliser(couleur)).join(' et ');
    ajouter('protection', `Bouclier ${contre}`, null, { contres });
  }
  if (carte.protectionSorts) {
    ajouter('protectionSorts', 'Protection contre les effets de créature');
  }
  if (carte.protectionSortsContre) {
    const labels = { braise: 'Braise', eau: 'Eau', sable: 'Sable', neige: 'Neige', tenebres: 'Ténèbres' };
    const contres = [carte.protectionSortsContre].flat(Infinity).filter(Boolean);
    const contre = contres.map((couleur) => labels[couleur] ?? capitaliser(couleur)).join(' et ');
    ajouter('protectionSortsContre', `Protection contre les effets de créature de ${contre}`, null, { contres });
  }
  if (carte.aura) ajouter('aura', 'Aura');
  if (carte.regeneration) ajouter('regeneration', 'Régénération', Number(carte.regeneration) || 1);
  if (carte.natureSauvage) ajouter('natureSauvage', EFFET_LIBELLES.natureSauvage);
  if (carte.banniere) ajouter('banniere', 'Bannière');
  // Le Harakiri est un mot-clé, pas une statistique : le chiffre de dégâts
  // reste dans la donnée (le glossaire s'en sert) mais ne s'imprime pas
  // derrière le nom.
  if (carte.honneur) {
    ajouter('honneur', 'Harakiri', Number(carte.honneur) || null, { valeurMasquee: true });
  }
  if (carte.butin) ajouter('butin', 'Butin');
  if (carte.poison || carte.furieGains?.poison) ajouter('poison', carte.poison ? 'Poison' : 'Poison (furie)');
  if (carte.degradation || carte.furieGains?.degradation) ajouter('degradation', carte.degradation ? 'Dégradation' : 'Dégradation (furie)');
  if (carte.tribut) ajouter('tribut', 'Tribut', Number(carte.tribut) || null);
  // La Malédiction (La Barbe Noire) : -2/-0 à toutes les créatures adverses
  // tant que la source reste en jeu — sans adjacence, contrairement à l'Aura.
  if (carte.malediction) ajouter('malediction', 'Malédiction', Number(carte.malediction.atk) || null);
  if (carte.cargaison) ajouter('cargaison', 'Cargaison', Number(carte.cargaison) || null);
  if (carte.declenchePrise) ajouter('prise', 'Prise', Number(carte.declenchePrise) || null);
  // L'Ifrit furtif : sa présence s'éteint à la fin du tour — la pastille
  // annonce ce caractère éphémère, distinct de la Rapidité qu'il garde.
  if (carte.furtif) ajouter('furtif', 'Furtivité');
  // Tiziri s'engage pour produire du mana : la pastille nomme l'élément et
  // la quantité (« Mana d'eau 1 »), la goutte restant monochrome sur la face.
  if (carte.manaEngagement) {
    const libellesMana = { braise: 'Braise', eau: 'Eau', sable: 'Sable', neige: 'Neige', tenebres: 'Ténèbres' };
    const nom = libellesMana[carte.manaEngagement.couleur] ?? capitaliser(carte.manaEngagement.couleur);
    ajouter('manaEngagement', `Mana de ${nom}`, Number(carte.manaEngagement.amount) || 1, {
      couleurMana: carte.manaEngagement.couleur,
    });
  }
  // Une arme peut accorder un bouclier à son porteur (la Hache de la
  // banquise) : la pastille se lit sur la fiche de l'arme comme sur celle
  // d'une créature qui arrive avec un bouclier.
  if (carte.bouclierInitial) ajouter('bouclier', 'Bouclier');
  if (carte.donne?.bouclier) ajouter('bouclier', 'Bouclier', Number(carte.donne.bouclier) || null, { valeurMasquee: true });
  if (carte.porteurMeurt?.type === 'reanimation-porteur') ajouter('reanimation', 'Réanimation');

  // L’effet signé des sorts (et des arrivées qui se lisent d’un coup d’œil).
  const typeEffet = carte.effet?.type ?? carte.arrivee?.type;
  const pastilleEffet = {
    contresort: ['contresort', 'Contresort'],
    reanimation: ['reanimation', 'Réanimation'],
    recyclage: ['recyclage', 'Recyclage'],
    heures: ['heures', 'Heures'],
    'retour-main': ['retour-main', 'Rebond'],
    exil: ['exil', 'Exil'],
    'destruction-cible': ['destruction-cible', 'Destruction'],
    'destruction-totale': ['destruction-totale', 'Destruction totale'],
    'empeche-blocage': ['empeche-blocage', 'Blocage interdit'],
    silence: ['silence', 'Silence'],
    transfert: ['transfert', 'Transfert'],
    'defausse-adverse': ['defausse-adverse', 'Défausse adverse'],
    defaussePaquet: ['defaussePaquet', 'Défausse de paquet'],
    // Le sceau de la Lettre de marque se lit « Abordage » sur la face :
    // c’est ce que gagne la prochaine créature, même si le seuil n’existe
    // qu’à sa pose. Le Pilote, lui, cherche désormais un Navire au deck.
    'arrivees-abordage': ['abordage', 'Abordage'],
    'prochaine-arrivee-abordage': ['abordage', 'Abordage'],
    'recherche-deck': ['recherche', 'Recherche'],
    'destruction-navire': ['destruction-navire', 'Destruction de navire'],
    'destruction-arme': ['destruction-arme', 'Destruction d’arme'],
    'mue-mondiale': ['mue-mondiale', 'Mue mondiale'],
  }[typeEffet];
  if (pastilleEffet) ajouter(...pastilleEffet);
  if (typeEffet === 'bouclier-lumiere') ajouter('bouclier', 'Bouclier parfait', null, { parfait: true });
  if (typeEffet === 'bouclier') {
    ajouter('bouclier', 'Bouclier', Number(carte.effet?.amount ?? carte.arrivee?.amount) || null, { valeurMasquee: true });
  }

  // La modification de statistiques, écrite en clair : « Lame de mer » porte
  // « Affaiblissement -2/-2 », l'Embuscade autant, le Serment de la forge
  // « Renfort +2/+1 ». Sans elle, le chiffre ne se lisait que dans la règle —
  // que les faces de cartes n'affichent pas.
  const modif = modificationStats(carte);
  if (modif) {
    const cle = modif.atk < 0 || modif.def < 0 ? 'debuff' : 'buff';
    ajouter(cle, EFFET_LIBELLES[cle], libelleModificationStats(carte));
    // Les deux chiffres restent lisibles séparément : la bulle écrit « perd 2
    // en attaque » plutôt que de répéter un « -2/0 » trompeur en défense.
    const pastille = pastilles.find((candidate) => candidate.cle === cle);
    if (pastille) pastille.stats = modif;
  }

  return pastilles;
}

/**
 * Les mots-clés que la Furie prête, mais qui ne sont pas encore actifs.
 * L'état réel de l'entité décide : Envol et Overkill restent visibles sur le
 * Maître, grisés tant qu'il ne les possède pas, puis se colorent dès que sa
 * Furie les lui donne. Sans entité (main, catalogue), ils sont évidemment
 * encore en attente. Une autre source peut n'en activer qu'un : chaque icône
 * suit alors son propre état au lieu de regarder seulement le drapeau Furie.
 */
export function effetsFurieInactifs(carte, entite = null) {
  if (!carte?.furieGains) return [];
  const effective = rpgCarteEvolution(carte, entite);
  return ['envol', 'overkill', 'poison', 'degradation'].filter((cle) => carte.furieGains[cle]
    && !(['poison', 'degradation'].includes(cle) ? entite && effective?.[cle] : entite?.[cle]));
}

/**
 * Les effets d'une créature posée qu'elle a déjà dépensés : sa Tenacité
 * quand elle l'a sauvée une fois, son Bouclier quand il a bloqué son sort
 * (Salem, Tour de sable, Parade de verre…) ou que le bouclier de lumière de la
 * Dame aux ailes d'or a été touché. L'aperçu grise alors
 * la pastille, son explication et les lignes de règle de cet effet. Une carte
 * en main ou au catalogue n'a pas d'entité : rien n'y est jamais épuisé. Un
 * nouveau bouclier réarme l'état — tant qu'il tient, rien n'est grisé.
 *
 * Le bouclier **prêté** compte comme les autres : une Parade de verre ou la
 * Hache de la banquise ne s'impriment pas sur la fiche de la créature, mais
 * `bouclierEpuise` garde la trace de la parade tombée, pour que son icône
 * violette reste affichée en gris au lieu de s'évaporer sans laisser de trace.
 */
export function effetsEpuisesPourEntite(carte, entite) {
  if (!carte || !entite) return [];
  carte = rpgCarteEvolution(carte, entite);
  const epuises = [];
  if (carte.infiltration && entite.infiltrationImprimeeConsommee && !entite.infiltration) epuises.push('infiltration');
  if (carte.tenacite && entite.tenaciteDisponible === false) epuises.push('tenacite');
  // L'icône d'activation reste grisée pendant toute la recharge de trois tours.
  if (carte.activation && rpgActivationRechargeRestante(entite) > 0) epuises.push('activation');
  if (carte.protection && !entite.protection) epuises.push('protection');
  const bouclierImprime = [carte.arrivee?.type, carte.effet?.type]
    .some((type) => type === 'bouclier' || type === 'bouclier-lumiere')
    || Boolean(carte.donne?.bouclier) || Boolean(carte.bouclierInitial);
  const bouclierActif = Number(entite.bouclier) > 0 || Boolean(entite.bouclierLumiere);
  // Les entités du moteur portent `bouclierEpuise` ; les fixtures anciennes
  // qui ne le portent pas retombent sur la simple absence de bouclier d'une
  // carte qui en imprime un. Sans bouclier imprimé, seul `bouclierEpuise`
  // témoigne qu'une parade a existé — c'est le cas d'un bouclier prêté.
  const bouclierTombe = entite.bouclierEpuise === true
    || (bouclierImprime && entite.bouclierEpuise === undefined);
  if (!bouclierActif && bouclierTombe) epuises.push('bouclier');
  return epuises;
}

/** Les motifs qui font reconnaître une ligne de règle, dans le texte français. */
const MOTIFS_LIGNE = [
  ['reactionTourAdverse', /\b(?:embuscade|invocation spéciale)\b/iu],
  ['natureSauvage', /\bnature sauvage\b/iu],
  ['regeneration', /régénération/iu],
  ['traque', /\btraque\b/iu],
  ['butin', /\bbutin\b/iu],
  ['poison', /\bpoison\b/iu],
  ['degradation', /dégradation/iu],
  ['abordage', /\babordage\b/iu],
  ['malediction', /\bmalédiction\b/iu],
  ['cargaison', /\bcargaison\b/iu],
  ['prise', /\bprises? en cale\b/iu],
  ['cale', /\bcale\b/iu],
  ['furtif', /\bfurtif\b|\bfurtivit[ée]/iu],
  ['furie', /\bfurie\b/iu],
  ['esquive', /\besquive/iu],
  ['contreAttaque', /\bcontre[- ]attaque/iu],
  ['envol', /\benvol\b/iu],
  ['rapidite', /\brapidité/iu],
  ['coupRapide', /\battaque ciblée/iu],
  ['coupCritique', /\bcoup critique/iu],
  ['defenseur', /\bd[ée]fenseur/iu],
  ['blocage', /\bblocage\b/iu],
  ['overkill', /\boverkill\b/iu],
  ['fauchage', /\bfauchage\b/iu],
  ['tenacite', /\bténacité/iu],
  ['infiltration', /\binfiltration/iu],
  ['volDeVie', /\bvol de vie\b/iu],
  ['resonance', /\brésonance/iu],
  ['honneur', /\bharakiri\b|\bhonneur\b/iu],
  ['tribut', /\btribut\b/iu],
  ['transfert', /\bperd\s+\d+\s*PV\b[^.]*\bgagnez\b|\btransfert\b/iu],
  ['contresort', /(?:^|[—:]\s*)contre(?:z|s)?\b|\bcontresort\b|\bcontrez\b/iu],
  ['reanimation', /\bréanimation|fait revenir|cimetière[^.]*en jeu/iu],
  ['recyclage', /\brecycl|cimetière[^.]*\b(?:dans|en)\b[^.]*\bmain\b/iu],
  ['heures', /\bheures\b|\bcompteur/iu],
  ['retour-main', /\brenvoy|retour[^.]*\bmain\b|revient en main/iu],
  ['exil', /\bexil|retire[rz]?\s+de la partie|retirée?\s+de la partie/iu],
  ['defaussePaquet', /dessus du paquet[^.]*cimetière|paquet adverse[^.]*cimetière/iu],
  ['empeche-blocage', /empêche de bloquer|ne pourra pas bloquer|ne peut pas bloquer/iu],
  ['silence', /\b(?:réduite?|réduisez|réduire)\s+au silence\b/iu],
  ['destruction-totale', /détruisez toutes les créatures/iu],
  ['destruction-arme', /d[ée]truis(?:ez|ent|ons)?[^.]*\barme\b/iu],
  ['jetons', /\bcré(?:e|ez|éent|er)\b[^.]*\b(?:créatures?-jetons?|jetons?|chiens? de sable)\b|\bcréatures?-jetons?\b/iu],
  ['protectionSortsContre', /\bprotection contre les sorts\b/iu],
  ['protection', /\bprotection\b|\bprot[ée]g/iu],
  ['bouclier', /\bbouclier/iu],
  ['pioche', /\bpioch/iu],
  ['soin', /\bsoign|\bsoin\b|récupérez|regagnez|gagnez\s+\d+\s*PV|points de vie/iu],
  ['debuff', /retire\s+\d+\s+attaques?|perdent\s+\d+\s+attaque|donne\s+-\d+\s*\/\s*-\d+|gagnent\s+-\d+\s*\/\s*-\d+/iu],
  ['degats', /\bd[ée]g[âa]ts|\binflige/iu],
  ['defausse', /\bd[ée]fauss/iu],
];

const TYPES_SANS_ICONE_LIGNE = new Set(['brouillard', 'combat', 'blocage-force']);

function motifPourTexte(texte) {
  let meilleure = null;
  for (const [cle, motif] of MOTIFS_LIGNE) {
    const correspondance = motif.exec(texte);
    if (correspondance && (meilleure === null || correspondance.index < meilleure.index)) {
      meilleure = { cle, index: correspondance.index };
    }
  }
  return meilleure?.cle ?? null;
}

function iconeEffetStructure(effet) {
  if (!effet?.type || TYPES_SANS_ICONE_LIGNE.has(effet.type)) return null;
  if (effet.type === 'buff'
    && (effet.cible === 'creatures-adverses' || (Number(effet.atk) || 0) < 0 || (Number(effet.def) || 0) < 0)) {
    return 'debuff';
  }
  return EFFET_ICONE[effet.type] ? effet.type : null;
}

/**
 * L’icône qui précède une ligne de règle : celle de l'action écrite dans
 * CETTE phrase, jamais un tampon appliqué à toute la fiche.
 *
 * Trois lectures, dans l'ordre :
 * 1. les cas où un mot seul induirait en erreur — prévenir des dégâts n'est
 *    pas en infliger, un brouillard qui les annule ne porte aucune icône,
 *    un retour du cimetière vers la main est un recyclage et pas un rebond ;
 * 2. pour un déclencheur, l'action après les deux-points (« Quand le porteur
 *    inflige… : piochez » se lit Pioche), sinon le motif le plus tôt ;
 * 3. à défaut de motif, l'effet structuré correspondant au déclencheur de la
 *    phrase — jamais l'arrivée d'une créature collée sur ses mots-clés, ni
 *    son effet de mort. Certaines magies (`brouillard`, combat entre deux
 *    créatures, blocage forcé) n'ont pas d'icône qui les dise : `null`.
 */
export function iconePourLigne(carte, ligne = '') {
  const cle = effetDeLigne(carte, ligne);
  return estEffetPonctuel(cle) ? null : cle;
}

/** L'effet que nomme une ligne de règle, qu'il porte une icône ou non. */
export function effetDeLigne(carte, ligne = '') {
  const texte = String(ligne);
  const phrase = texte.trim();

  // La phrase d'un LIEN — « Avec <ancre> en jeu : … » — ne porte pas le
  // pictogramme d'un effet : elle ne décrit pas ce que fait la carte, elle dit
  // ce que son ancre y ajoute. Elle a donc son propre symbole, les deux
  // maillons du Lien — et jamais celui de la ligne du dessus, qui annonçait
  // des dégâts sur une phrase conditionnelle.
  if (estLigneDeLien(phrase)) return 'lien';
  // « avec Envol » restreint la victime, ce n’est pas un mot-clé du sort.
  if (carte?.kind === 'magie' && carte.effet?.type === 'destruction-cible' && /^Détruisez\b/u.test(phrase)) return 'destruction-cible';
  if (carte?.kind === 'magie' && TYPES_SANS_ICONE_LIGNE.has(carte.effet?.type)) return null;
  if (/^(?:Mur|Doit bloquer|Priorité d’attaque rapide)\s*—/u.test(phrase)) return null;
  if (/^Si\b/u.test(phrase)) return null;
  if (/\bne peut pas attaquer\.?$/u.test(phrase)) return null;
  if (/prévient les [^.]*dégâts|ne peut pas subir de dégâts/iu.test(phrase)) return 'bouclier';
  if (/cimetière[^.]*\b(?:dans|en)\b[^.]*\bmain\b/iu.test(phrase)) return 'recyclage';

  const declencheur = phrase.match(/^(?:Quand|Lorsque|Au début)\b[^:]*:\s*(.+)$/u);
  if (declencheur) {
    const consequence = motifPourTexte(declencheur[1]);
    if (consequence) return consequence;
  }

  const motif = motifPourTexte(phrase);
  if (motif) return motif;

  if (carte?.kind === 'magie') return iconeEffetStructure(carte.effet);

  if (/\bporteur\b[^.]*\b(?:meurt|détruit)\b/iu.test(phrase)) {
    return iconeEffetStructure(carte?.porteurMeurt);
  }
  if (/\bporteur\b[^.]*blessures de combat[^.]*sorcier/iu.test(phrase)) {
    return iconeEffetStructure(carte?.porteurBlesseSorcier ?? carte?.porteurBlesse);
  }
  if (/\bporteur\b[^.]*blessures de combat[^.]*créature/iu.test(phrase)) {
    return iconeEffetStructure(carte?.porteurBlesseCreature ?? carte?.porteurBlesse);
  }
  if (/\bporteur\b[^.]*\battaque\b/iu.test(phrase)) {
    return iconeEffetStructure(carte?.porteurAttaque);
  }
  if (/\b(?:meurt|détruite?|est détruit)\b/iu.test(phrase)) {
    return iconeEffetStructure(carte?.destruction);
  }
  if (/\b(?:arrive|arrivée)\b/iu.test(phrase)) {
    return iconeEffetStructure(carte?.arrivee);
  }
  if (/^Tant qu/iu.test(phrase)) {
    if (carte?.banniere) return 'banniere';
    if (carte?.aura) return 'aura';
    if (carte?.malediction) return 'malediction';
  }
  if (carte?.butin && /touche (?:le sorcier|directement l.adversaire)/iu.test(phrase)) return 'butin';
  return null;
}

/* ── Ce que fait chaque effet : l’explication de la pastille ──────────────────
   Dans un aperçu de carte la pastille se **déplie** : son détail s’écrit sous le
   mot, parce que le volet ne se survole pas. Ailleurs (grille du catalogue,
   guide), elle reste une puce et son détail s’ouvre au survol (ou au toucher).
   Le texte imprimé prime pour les autres effets. Les mots-clés du combat
   individuel utilisent les définitions à jour même si le texte imprimé décrit
   encore les bloqueurs. Le glossaire sert aussi lorsque la carte nomme le mot-clé sans
   l’expliquer (« Rapidité. ») ou ne le nomme pas du tout (Exil, Contresort…). */

/** La définition de chaque effet, au féminin de « la créature » (ou de la carte). */
export const EFFET_DEFINITIONS = {
  reactionTourAdverse: 'Si sa condition est remplie, vous pouvez jouer cette carte pendant votre phase principale, sans sacrifice ni invocation normale. Sinon, vous pouvez l’invoquer normalement pendant votre tour.',
  envol: 'Seuls Envol, À distance et Attaque ciblée peuvent la viser. Elle passe au-dessus des Défenseurs pour attaquer le sorcier ou une créature À distance, sauf si l’adversaire contrôle un Défenseur avec Envol.',
  infiltration: 'Ignore la priorité des Défenseurs. Seules les créatures avec Infiltration ou Clairvoyance peuvent la viser par une attaque. À sa première attaque avec Infiltration, elle perd cet effet dès la déclaration, mais cette attaque conserve ses avantages : sa cible ne riposte pas, sauf si elle a Clairvoyance. Utiliser un effet activé (y compris celui d’une arme) ou un effet de réponse lui fait aussi perdre Infiltration dès son annonce, même si cet effet est ensuite contré. Une nouvelle Infiltration peut lui être accordée. Les effets activés, même alliés, ne peuvent pas la cibler tant qu’elle a Infiltration. Les zones, arrivées et morts restent possibles.',
  clairvoyance: 'Permet de viser les créatures avec Infiltration et de riposter à leurs attaques.',
  volDeVie: 'Chaque fois que cette créature inflige des dégâts, son contrôleur gagne la moitié de ces dégâts en points de vie, arrondie à l’entier supérieur.',
  rapidite: 'Peut attaquer ou utiliser son effet activé dès son arrivée, sauf pendant le premier tour de la partie. Sans Rapidité, elle attend le prochain tour de son camp.',
  furtif: 'Cette créature est détruite à la fin du tour où elle arrive en jeu.',
  coupRapide: 'Attaque une créature sans subir sa riposte ordinaire ; seule une Contre-attaque peut encore la frapper. Peut viser une créature avec Envol. Un Défenseur adverse doit être attaqué en premier, sauf si l’attaquante a Infiltration.',
  coupCritique: 'En combat, 8 % de chances de multiplier les dégâts contre une créature ou l’adversaire : ×4 pour Kagutsuchi, ×2 pour les autres créatures, les armes et le Serment de la forge. Contre une créature déjà blessée, le critique est garanti : aucun tirage n’est fait.',
  traque: (n) => `Quand elle attaque une créature avec Abordage, Butin ou une cale occupée, elle gagne +${n ?? 'N'}/+0 contre elle pour ce combat.`,
  blocage: 'Défendre : cette créature renonce à attaquer et gagne +0/+2 jusqu’à la fin du tour adverse.',
  defenseur: 'Ne peut pas attaquer, mais riposte normalement. Protège le sorcier et les autres créatures : les attaques adverses doivent viser un Défenseur en premier, au choix s’il y en a plusieurs. Infiltration l’ignore. Envol passe au-dessus pour attaquer le sorcier ou une créature À distance, sauf si un Défenseur a aussi Envol.',
  furie: (n) => `Tant qu’elle est blessée, hors armure des armes, elle gagne +${n ?? 'X'}/+0.`,
  overkill: 'Quand elle touche une créature, les dégâts qui dépassent la défense de celle-ci atteignent aussi le sorcier adverse et, en Duel, la créature juste derrière la cible.',
  fauchage: 'En Duel, quand elle frappe une créature, elle inflige aussi la moitié des dégâts, arrondie à l’inférieur, aux créatures adverses adjacentes à la cible sur la même rangée uniquement, sans toucher les diagonales ni les autres rangées.',
  esquive: () => 'Donne 8 % de chances d’esquiver une attaque ou un effet de créature adverse, notamment d’arrivée, de mort ou activé. Elle peut aussi esquiver la réplique lorsqu’elle attaque. Les effets alliés ne sont pas esquivés. Chaque source d’Esquive ajoute 8 points : deux sources donnent 16 %. Sans Esquive, une créature ne fait jamais rater une attaque.',
  contreAttaque: 'Elle riposte aux attaques à distance, à l’Attaque ciblée et aux effets de créature adverses sur leur source ; si la source de l’effet a quitté le jeu, elle frappe le sorcier adverse. Elle riposte même si elle esquive ou est détruite.',
  tenacite: 'Une fois par partie, quand elle meurt (sauf exilée ou sacrifiée), elle revient en jeu au prochain tour de son propriétaire avec 1 point de défense — son effet d’arrivée se déclenche de nouveau.',
  resonance: 'Tant qu’elle est en jeu, les créatures de sa famille gagnent le bonus indiqué sur la carte.',
  regeneration: (n) => `Au début de son tour, cette créature récupère ${n ?? 1} PV, sans dépasser ses PV maximums ni réparer l’armure. Le Poison, Dégradation et la Brûlure se résolvent d’abord : une créature morte ne revient pas. La Brûlure empêche ce soin et le Silence retire cette capacité.`,
  natureSauvage: 'Chaque fois qu’elle tue une créature, elle gagne définitivement +1 en attaque et +1 en défense. Le bonus de défense augmente aussi ses PV actuels et maximums de 1. Si son poison achève une créature, elle gagne également ce bonus.',
  compagnie: (n) => `Tant qu’elle est en jeu, elle gagne +${n ?? 1}/+${n ?? 1} pour chaque AUTRE créature de sa tribu dans son camp. Elle ne se compte pas elle-même, et une créature de la même tribu dans le camp adverse ne compte pas non plus : perdre un frère d’armes fait redescendre le bonus, jamais sous 1 PV.`,
  protection: (couleur) => `Bouclier ${couleur ?? 'de cette couleur'} : bloque le prochain effet adverse d’arrivée, de mort ou activé de cette couleur, puis se brise. Les attaques, les autres capacités et les effets alliés passent.`,
  protectionSorts: 'Les effets d’arrivée, de mort et activés des créatures ne peuvent ni la cibler ni la toucher.',
  protectionSortsContre: (couleur) => `Les effets d’arrivée, de mort et activés de créatures de ${couleur ?? 'cette couleur'} ne peuvent ni la cibler ni la toucher. Les attaques et autres capacités passent.`,
  bouclier: () => 'Le premier effet de créature adverse qui l’atteint est bloqué, puis son bouclier tombe. Cela couvre aussi les effets d’arrivée, de mort ou activés en zone : elle seule est épargnée. Les attaques et les effets alliés passent normalement.',
  aura: () => 'Tant qu’elle est en jeu, seules les créatures adjacentes de son camp reçoivent son renfort : celles des deux cases qui entourent la sienne. Une case vide coupe le voisinage, et la source ne se renforce jamais elle-même. Si elle quitte la table, le bonus disparaît.',
  banniere: 'Tant qu’elle est en jeu, les créatures de sa tribu gagnent un bonus.',
  honneur: (n) => `Quand cette créature meurt, elle inflige ${n ?? 'X'} dégât${n > 1 ? 's' : ''} à une créature adverse choisie au hasard, ou au sorcier adverse s’il n’y en a aucune.`,
  butin: 'Quand cette créature touche directement l’adversaire, son contrôleur gagne 1 or.',
  degradation: 'Quand cette créature blesse une créature, la victime subit -1/-1 au début de chacun de ses deux prochains tours, sans descendre sous 1 PV ni 1 de défense. Ces pertes restent acquises. Une nouvelle blessure renouvelle la durée sans cumuler les doses.',
  poison: 'Quand cette créature blesse une créature, la victime perd 1 PV au début de chacun de ses deux prochains tours. Une nouvelle blessure renouvelle la durée sans cumuler les dégâts.',
  abordage: (n, evolutionAutomatique = false) => `${n == null
    ? 'L’Abordage met une créature adverse éligible en cale, selon le seuil et le moment indiqués sur la carte.'
    : evolutionAutomatique
      ? `Au passage au niveau 3, cette créature prend automatiquement en cale une créature adverse éligible de coût ${n} ou moins à portée, une seule fois. La prise éligible de plus grande valeur est choisie ; sans cible ou avec une cale occupée, aucun effet ni nouvelle tentative aux tours suivants.`
      : `À son arrivée, cette créature prend en cale une créature adverse éligible de coût ${n} ou moins.`} La prise ne déclenche pas de mort et ne peut pas être rachetée. Si le capteur meurt, elle revient en jeu avec ses statistiques de prise, sans effet d’arrivée ; s’il est renvoyé ou exilé, elle revient en main. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.`,
  malediction: (n) => `Tant qu’elle est en jeu, les créatures du camp adverse perdent ${n ?? 'N'} point${n > 1 ? 's' : ''} d’attaque (et aucun de défense). Aucune adjacence en duel ; en MOBA, seules les voies partagées sont touchées. Cet effet continu ignore les boucliers sans les consommer. Les créatures arrivées ensuite sont aussi maudites ; les sources se cumulent et leur malus disparaît lorsqu’elles quittent le jeu.`,
  cargaison: (n) => `Quand cette créature meurt ou est prise en cale, son propriétaire pioche ${n ?? 'N'} carte${n > 1 ? 's' : ''} : le convoi est assuré.`,
  prise: (n) => `Chaque fois qu’une créature est prise en cale, vous piochez ${n ?? 1} carte${n > 1 ? 's' : ''} : la commission du négociant.`,
  cale: 'La créature détenue par ce capteur. Elle ne se rachète pas : il faut détruire le capteur (elle revient alors en jeu avec ses statistiques de prise, sans effet d’arrivée), ou l’exiler, ou le renvoyer en main (elle revient en main). Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
  tribut: (n) => `Quand cette créature frappe directement le sorcier adverse, elle gagne +${n ?? 'N'}/+0 pour cette frappe. Si elle le touche, il perd ${n ?? 'N'} PV et vous en gagnez ${n ?? 'N'}.`,
  transfert: (n) => `Le sorcier adverse perd ${n ?? 'X'} PV et vous en gagnez ${n ?? 'X'}.`,
  'defausse-adverse': 'L’adversaire défausse une carte : il en choisit une, sa moins utile.',
  defaussePaquet: 'Les cartes du dessus du paquet adverse partent au cimetière.',
  contresort: 'Annule une carte ou un effet annoncé par l’adversaire, selon les conditions indiquées sur la carte, avant sa résolution.',
  reanimation: 'Fait revenir en jeu une créature de votre cimetière.',
  recyclage: 'Renvoie une carte de votre cimetière dans votre main. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
  heures: 'Porte des compteurs d’Heures : on en retire un au début de chacun de vos tours ; quand le dernier part, l’effet se déclenche.',
  'retour-main': 'Renvoie une créature dans la main de son propriétaire : elle n’est pas détruite et pourra être rejouée. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
  'destruction-cible': 'Détruit une créature ciblée respectant les conditions de l’effet, sans infliger de dégâts ; ses capacités de mort se déclenchent.',
  'destruction-totale': 'Détruit les créatures des deux camps, sans infliger de dégâts. Les capacités de mort se déclenchent.',
  'destruction-site-legendaire': 'Détruit un Site légendaire adverse ciblé, même avant son éveil ; ne peut pas détruire une créature ou un Site ordinaire.',
  'destruction-arme': 'Détruit une arme équipée à une créature adverse : ses bonus et ses mots-clés quittent le porteur, et l’arme rejoint le cimetière.',
  exil: 'Retire une créature de la partie : elle ne va pas au cimetière.',
  'empeche-blocage': 'La créature visée ne peut pas bloquer pendant la durée indiquée.',
  silence: 'Jusqu’à ce qu’elle quitte le jeu, la créature ciblée ne peut utiliser ses capacités ni recevoir les bonus des effets. Son équipement reste actif.',
  debuff: (valeur) => `La créature visée encaisse un malus de ${valeur ?? '-X/-X'} : son attaque frappe moins fort et sa réserve de vie fond. Si sa défense tombe à 0, elle est détruite.`,
  buff: (valeur) => `La cible gagne un bonus de ${valeur ?? '+X/+X'} en attaque et en défense.`,
};

/** Les libellés tels qu’ils s’impriment en tête de phrase sur les fiches. */
const LIBELLES_IMPRIMES = [
  ['reactionTourAdverse', 'Invocation spéciale|Embuscade'],
  ['coupRapide', 'Attaque ciblée'],
  ['coupCritique', 'Coup critique'],
  ['traque', 'Traque'],
  ['defenseur', 'D[ée]fenseur'],
  ['blocage', 'Blocage|Défense'],
  ['overkill', 'Overkill'],
  ['fauchage', 'Fauchage'],
  ['envol', 'Envol'],
  ['infiltration', 'Infiltration'],
  ['clairvoyance', 'Clairvoyance'],
  ['volDeVie', 'Vol de vie'],
  ['rapidite', 'Rapidité'],
  ['furtif', 'Furtivit[ée]|Furtif'],
  ['furie', 'Furie(?: \\d+)?'],
  ['esquive', 'Esquive'],
  ['contreAttaque', 'Contre-attaque'],
  ['tenacite', 'T[ée]nacité'],
  ['resonance', 'Résonance(?: samouraï|viking| vampire| djinn)?'],
  ['natureSauvage', 'Nature sauvage'],
  ['regeneration', 'Régénération'],
  ['compagnie', 'Compagnie(?: viking| samouraï)?'],
  ['honneur', 'Harakiri(?: \\d+)?'],
  ['butin', 'Butin'],
  ['poison', 'Poison'],
  ['degradation', 'Dégradation'],
  ['tribut', 'Tribut(?: \\d+)?'],
  ['abordage', 'Abordage(?: \\d+)?'],
  ['protection', 'Bouclier d[’\'](?:Eau|Neige|Braise|Sable|Ténèbres)(?: et de (?:Eau|Neige|Braise|Sable|Ténèbres))?'],
  ['bouclier', 'Bouclier'],
  ['malediction', 'Malédiction'],
  ['cargaison', 'Cargaison(?: \\d+)?'],
  ['banniere', 'Bannière'],
  ['aura', 'Aura'],
  ['retour-main', 'Rebond'],
];

/**
 * Un mot-clé imprimé **en tête de phrase**, suivi soit d’un point
 * (« Rapidité. »), soit d’un tiret qui ouvre son explication
 * (« Attaque ciblée — … »). Le mot-clé cité au milieu d’une phrase (« sa Furie 3
 * s’enflamme ») n’est pas une tête de section : il reste dans le texte.
 */
const TETE_DE_SECTION = new RegExp(
  `(?:^|(?<=[.!?…]\\s+))(${LIBELLES_IMPRIMES.map(([, source]) => source).join('|')})(?:\\s*—\\s*|\\.(?=\\s|$))`,
  'gu',
);

/**
 * Où s’arrête l’explication d’un mot-clé : à la fin de sa phrase — plus les
 * phrases qui la précisent (« Si vous ne désignez personne, elle attaque
 * normalement. »). Une phrase qui ouvre un autre déclencheur (« Quand le
 * Faussoyeur arrive : … ») n’appartient pas au mot-clé : elle reste écrite.
 */
const PRECISION = /^(?:Si|Sinon|Sans)\b/u;
function finDeSection(texte, depuis, limite) {
  const finDePhrase = (debut) => {
    const reste = texte.slice(debut, limite);
    const point = /[.!?…](?=\s|$)/u.exec(reste);
    return point ? debut + point.index + 1 : limite;
  };
  let fin = finDePhrase(depuis);
  while (fin < limite) {
    const suite = texte.slice(fin, limite);
    const blancs = suite.length - suite.trimStart().length;
    if (!PRECISION.test(suite.trimStart())) break;
    fin = finDePhrase(fin + blancs);
  }
  return fin;
}

const cleDuLibelle = (libelle) => LIBELLES_IMPRIMES
  .find(([, source]) => new RegExp(`^(?:${source})$`, 'u').test(libelle))?.[0] ?? null;

/** Reformule les capacités déclenchées par un blocage en duel individuel.
 * Le retour en main garde le timing propre au MOBA, distinct du classique. */
function texteCapacitesCombat(carte) {
  let texte = carte?.text && carte.text !== '—' ? String(carte.text) : '';
  if (/^(?:Embuscade|Invocation spéciale)\s*[—-]/u.test(texte) && !carte.presentationCombatMoba) {
    texte = texte.replace(/^(?:Embuscade|Invocation spéciale)\s*[—-]\s*[^.]*\.\s*/u, '');
    if (carte.id === 'sentinelle-des-sables') texte = texte.replace('créature attaquante ciblée', 'créature adverse ciblée');
    if (carte.id === 'traqueur-des-nuits-sans-lune') texte = texte.replace('créature attaquante ciblée', 'créature adverse ciblée');
  }
  texte = texte.replace('Mur — Ne peut ni attaquer ni être équipée ; doit bloquer si possible.',
    'Mur — Ne peut ni attaquer ni être équipée.');
  if (carte?.id === 'vampire-des-braises') {
    texte = texte.replace('Quand elle est bloquée, elle inflige 1 dégât à chaque créature qui la bloque avant les blessures de combat. Quand elle bloque une créature, elle lui inflige aussi 1 dégât avant les blessures de combat.',
      'Quand elle attaque une créature ou est visée par une attaque normale, elle inflige 1 dégât à l’autre créature avant les blessures de combat.');
  } else if (carte?.id === 'sahir-des-braises') {
    texte = texte.replace('Quand il attaque ou bloque : avant les blessures de combat et leur répartition, il inflige 2 dégâts à la créature qui le bloque ou qu’il bloque.',
      'Quand il attaque une créature ou est visé par une attaque normale, il inflige 2 dégâts à l’autre créature avant les blessures de combat.');
  } else if (carte?.id === 'tour-de-braise') {
    texte = texte.replace('Quand la Tour bloque une créature, elle lui inflige 1 dégât avant les blessures de combat.',
      'Quand la Tour est visée par une attaque normale, elle inflige 1 dégât à l’attaquant avant les blessures de combat.');
  } else if (carte?.id === 'tour-des-flots') {
    texte = texte.replace('Quand elle bloque : après l’assignation des blessures de combat, elle renvoie l’attaquant dans la main de son propriétaire.',
      `Quand elle est visée par une attaque normale, elle renvoie l’attaquant dans la main de son propriétaire ${carte.presentationCombatMoba ? 'après' : 'avant'} les blessures de combat.`);
  } else if (carte?.id === 'le-cavalier-de-vapeur') {
    texte = texte.replace('Quand il bloque : après les blessures de combat, la créature qu’il bloque repart dans la main de son propriétaire.',
      `Quand il est visé par une attaque normale, il renvoie l’attaquant dans la main de son propriétaire ${carte.presentationCombatMoba ? 'après' : 'avant'} les blessures de combat.`);
  }
  return texte.replace(/Quand le porteur attaque : gagnez 1 mana de sable\./gu, 'La production de mana du Harnais n’a plus d’effet.')
    .replace(/qui coûtent 3 mana ou moins/gu, 'de coût imprimé 3 ou moins');
}

/** Les règles de combat imprimées historiques parlent de bloqueurs. Les
 * remplacer uniquement à la présentation, sans modifier le catalogue ni les
 * autres capacités de la carte (arrivées, durées et conditions comprises). */
const MOTS_COMBAT_INDIVIDUEL = new Set(['envol', 'infiltration', 'coupRapide', 'defenseur', 'overkill']);
export function texteCombatIndividuel(carte) {
  const brut = texteCapacitesCombat(carte);
  if (!brut) return brut;
  // Les Ascensions utilisent les noms courts : les pastilles interactives
  // expliquent les mots-clés, sans réinjecter leurs définitions dans la carte.
  if (carte?.ascension) return brut;
  const cles = new Set(pastillesPourCarte(carte).map((pastille) => pastille.cle));
  const sections = [...brut.matchAll(TETE_DE_SECTION)].map((match) => ({
    cle: cleDuLibelle(match[1]), label: match[1], debut: match.index,
    finTete: match.index + match[0].length, tiret: match[0].includes('—'),
  }));
  let curseur = 0;
  let texte = '';
  sections.forEach((section, index) => {
    if (!cles.has(section.cle) || !MOTS_COMBAT_INDIVIDUEL.has(section.cle)) return;
    const fin = section.tiret ? finDeSection(brut, section.finTete, sections[index + 1]?.debut ?? brut.length) : section.finTete;
    texte += `${brut.slice(curseur, section.debut)}${section.label} — ${EFFET_DEFINITIONS[section.cle]} `;
    curseur = fin;
  });
  return `${texte}${brut.slice(curseur)}`
    .replace(/Quand le porteur attaque : gagnez 1 mana de sable\./gu, 'La production de mana du Harnais n’a plus d’effet.')
    .replace(/qui coûtent 3 mana ou moins/gu, 'de coût imprimé 3 ou moins')
    .replace(/\s+/gu, ' ').trim();
}

/** La définition générique d’une pastille (valeur et couleur comprises). */
export function definitionPastille(pastille) {
  if (pastille?.cle === 'bouclier' && pastille.parfait) return 'Bloque la première attaque ou les premiers dégâts d’un effet d’arrivée, de mort ou activé adverse qui la touche, puis se brise. En Conquête, il prévient aussi les dégâts d’autres capacités sans se briser.';
  if (pastille.cle === 'debuff' || pastille.cle === 'buff') {
    // Un malus se lit par ce qu'il retire, statistique par statistique : la
    // vipère (-2/0) ne touche pas la défense, et la bulle ne doit pas le dire.
    const stats = pastille.stats ?? {};
    const atk = Math.abs(Number(stats.atk) || 0);
    const def = Math.abs(Number(stats.def) || 0);
    const genre = pastille.cle === 'debuff' ? 'perd' : 'gagne';
    const morceaux = [atk ? `${atk} en attaque` : null, def ? `${def} en défense` : null].filter(Boolean);
    const regle = morceaux.length
      ? `La cible ${genre} ${morceaux.join(' et ')}.`
      : EFFET_DEFINITIONS[pastille.cle](pastille.valeur ?? null);
    return pastille.cle === 'debuff'
      ? `${regle} Si sa défense tombe à 0, elle est détruite.`
      : regle;
  }
  const definition = EFFET_DEFINITIONS[pastille?.cle];
  if (typeof definition !== 'function') return definition ?? '';
  if (pastille.cle === 'protection') {
    const couleur = String(pastille.label ?? '').replace(/^(?:Protection|Bouclier)\s*/u, '');
    return definition(couleur || null);
  }
  if (pastille.cle === 'protectionSortsContre') {
    const couleurs = pastille.contres?.map((couleur) => capitaliser(couleur)).join(' et ');
    return definition(couleurs || null);
  }
  return pastille.cle === 'abordage'
    ? definition(pastille.valeur ?? null, pastille.evolutionAutomatique)
    : definition(pastille.valeur ?? null);
}

// Le sens d'un mot-clé en une ou deux phrases, pour la carte agrandie en partie.
// Les cas particuliers restent dans la définition complète du catalogue.
const EFFET_DEFINITIONS_COURTES = {
  natureSauvage: 'Quand elle tue une créature, elle gagne définitivement +1/+1, même si son poison l’achève.',
  clairvoyance: 'Voit les créatures avec Infiltration : elle peut les viser et leur riposter.',
  infiltration: 'Ne peut être visée que par Infiltration ou Clairvoyance, et jamais par un effet activé. Sa première attaque ignore les Défenseurs et la riposte, puis elle perd Infiltration.',
  coupCritique: 'Peut multiplier ses dégâts en combat (8 % de chances par source). Toujours réussi contre une créature déjà blessée.',
  defenseur: 'Ne peut pas attaquer. Protège le sorcier et les autres créatures : les attaques adverses doivent la viser en premier.',
  contreAttaque: 'Riposte aussi aux attaques à distance, aux Attaques ciblées et aux effets de créature adverses.',
  esquive: '8 % de chances d’éviter une attaque ou un effet de créature adverse. Les sources se cumulent.',
  overkill: 'Les dégâts en trop sur une créature touchent aussi le sorcier adverse et, en Duel, la créature derrière elle.',
  envol: 'Passe au-dessus des Défenseurs pour attaquer le sorcier ou une créature À distance, sauf face à un Défenseur avec Envol. Seuls Envol, À distance et Attaque ciblée peuvent l’attaquer.',
  fauchage: 'Inflige aussi la moitié de ses dégâts aux créatures voisines de sa cible, sur la même rangée.',
  bouclier: 'Bloque le premier effet de créature adverse qui la touche, puis se brise. Les attaques passent.',
  coupRapide: 'Attaque une créature sans subir sa riposte, même si elle a Envol. Les Défenseurs restent prioritaires.',
  abordage: 'Capture une créature adverse, selon la condition écrite sur la carte. Elle revient en jeu si son capteur meurt.',
};

/** Définition courte d'une pastille ; à défaut, sa description habituelle, ou
 * sa première phrase quand la suite ne traite que des cas particuliers. */
export function definitionCourtePastille(pastille) {
  const complete = String(pastille?.description || definitionPastille(pastille) || '').trim();
  if (pastille?.cle === 'bouclier' && pastille.parfait) return complete.split(/(?<=\.)\s+/u)[0];
  const courte = EFFET_DEFINITIONS_COURTES[pastille?.cle];
  if (courte) return courte;
  if (['aura', 'malediction'].includes(pastille?.cle)) return complete.split(/(?<=\.)\s+/u)[0];
  return complete && complete[0].toUpperCase() + complete.slice(1);
}

/** La place que prend une définition à l'écran : son titre, puis son texte. */
const poidsDefinition = (pastille) => 60 + definitionCourtePastille(pastille).length;
export const poidsMotsCles = (pastilles) => pastilles.reduce((total, pastille) => total + poidsDefinition(pastille), 0);

/** Les mots-clés de chaque côté de la carte agrandie, dans leur ordre : la
 * coupe qui donne les deux colonnes les plus proches. Un seul va à droite. */
export function repartirMotsCles(pastilles) {
  if (pastilles.length < 2) return { gauche: [], droite: pastilles };
  const coupes = pastilles.slice(1).map((_, index) => index + 1);
  const hauteur = (coupe) => Math.max(poidsMotsCles(pastilles.slice(0, coupe)), poidsMotsCles(pastilles.slice(coupe)));
  const coupe = coupes.reduce((meilleure, essai) => (hauteur(essai) < hauteur(meilleure) ? essai : meilleure));
  return { gauche: pastilles.slice(0, coupe), droite: pastilles.slice(coupe) };
}

/**
 * La lecture d’une fiche pour ses pastilles : chacune **avec ce qu’elle fait**
 * (`description`), et le texte de règle qui reste une fois les sections de
 * mots-clés passées aux pastilles.
 *
 * La `description` s’ouvre au survol ou au toucher de la pastille. Dans les
 * previews (`HoverCardPreview`), seuls les déclencheurs et précisions non
 * expliqués par ces bulles restent dans le bloc « Effets ».
 *
 * - « Attaque ciblée — Sélectionnée pour attaquer… » : la section court jusqu’à
 *   la fin de sa phrase (et des phrases qui la précisent, « Si vous ne
 *   désignez personne… ») ; elle devient l’explication de la pastille Coup
 *   rapide et quitte le texte ;
 * - « Rapidité. » : la pastille prend la définition du glossaire, le mot
 *   quitte le texte ;
 * - tout ce qui n’est pas une section de mot-clé (arrivées, morts, sorts…)
 *   reste écrit — aucune règle ne se cache derrière une pastille qui ne la
 *   nommerait pas.
 *
 * @returns {{ pastilles: Array<{ cle, icone, label, valeur, description }>, texte: string }}
 */
export function effetsDetailles(carte) {
  const pastilles = pastillesPourCarte(carte)
    .filter((pastille) => !estEffetPonctuel(pastille.cle))
    .map((pastille) => ({ ...pastille, description: '' }));
  const brut = texteCapacitesCombat(carte);
  if (!brut || carte?.kind === 'terrain') {
    for (const pastille of pastilles) pastille.description = definitionPastille(pastille);
    return { pastilles, texte: brut };
  }

  const sections = [...brut.matchAll(TETE_DE_SECTION)].map((correspondance) => ({
    cle: cleDuLibelle(correspondance[1]),
    debut: correspondance.index,
    finTete: correspondance.index + correspondance[0].length,
    tiret: correspondance[0].includes('—'),
  }));
  const retirees = [];
  sections.forEach((section, index) => {
    const pastille = pastilles.find((candidate) => candidate.cle === section.cle);
    if (!pastille) return;
    const fin = section.tiret
      ? finDeSection(brut, section.finTete, sections[index + 1]?.debut ?? brut.length)
      : section.finTete;
    if (section.tiret) {
      const explication = brut.slice(section.finTete, fin).trim();
      if (explication && !pastille.description) pastille.description = explication;
    }
    retirees.push([section.debut, fin]);
  });

  for (const pastille of pastilles) {
    if (MOTS_COMBAT_INDIVIDUEL.has(pastille.cle) || ['regeneration', 'esquive', 'blocage', 'contreAttaque', 'protection', 'protectionSorts', 'protectionSortsContre', 'bouclier'].includes(pastille.cle) || !pastille.description) pastille.description = definitionPastille(pastille);
    // Pour les sorts de réanimation sans restriction, la phrase imprimée dit
    // aussi que le joueur choisit la créature. La conserver dans la bulle évite
    // de la répéter sur la fiche sans perdre ce choix. Les autres variantes
    // gardent leur texte : déclencheur d'arrivée, coût ou type particuliers.
    if (pastille.cle === 'reanimation' && carte?.kind === 'magie'
      && carte.effet?.type === 'reanimation'
      && brut === 'Choisissez une créature de votre cimetière et invoquez-la spécialement.') {
      pastille.description = brut;
    }
  }

  let texte = '';
  let curseur = 0;
  for (const [debut, fin] of retirees) {
    texte += `${brut.slice(curseur, debut)} `;
    curseur = fin;
  }
  texte += brut.slice(curseur);
  return { pastilles, texte: texte.replace(/\s+/gu, ' ').trim() };
}
