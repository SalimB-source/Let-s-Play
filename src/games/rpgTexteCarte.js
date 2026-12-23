import { effetsDetailles } from './effetIcons.js';
import { texteActivationCourte } from './rpgActivationTexte.js';
import { carteEstArme } from './rpgCards.js';
import { TEXTES_COURTS } from './rpgTextesCourts.js';

/** Le nom tel qu'il tient dans le bandeau : le titre complet reste lu à côté. */
export function nomSurCarte(carte) {
  const nom = String(carte?.name ?? '');
  return nom.length > 24 && nom.includes(',') ? nom.split(',')[0] : nom;
}

/** Le type sans la famille : « Kami · Tempête », « Arme · Lance », « Magie rapide ». */
export function typeSurCarte(carte) {
  const [famille = '', precision = ''] = String(carte?.typeLine ?? '').split(' — ');
  if (['creature', 'hero'].includes(carte?.kind)) return precision || famille;
  if (carteEstArme(carte)) return precision ? `Arme · ${precision}` : 'Arme';
  return famille.replace('Magie Rapide', 'Magie rapide');
}

// « 1 or » ou « 4 PV » ne se coupent pas en fin de ligne.
const souder = (texte) => texte.replace(/(\d) (?=(?:or|PV|ATQ|DEF|cartes?|dégâts?|%)(?![\p{L}]))/gu, '$1\u00a0');
const majuscule = (texte) => texte.charAt(0).toLocaleUpperCase('fr') + texte.slice(1);

// Le mot-clé suffit sur la carte : sa définition, la portée et les cas
// particuliers se lisent dans l'aperçu, qui garde la règle complète.
const REDITES = [
  /(?:Si la carte détenue revient en main, son|Le|Son) propriétaire récupère en or la moitié[^.]*\./gu,
  /Rembourse la moitié du coût en or\./gu,
  /Quand (?:il|elle) l[ea] touche, il perd \d+ PV et vous en gagnez \d+\./gu,
  /(?:Elle|Il) riposte même si (?:elle|il) esquive ou est détruite?\./gu,
  /Mur — Ne peut ni attaquer ni être équipée\./gu,
  /Le Drakkar ne peut pas attaquer\./gu,
  /Malédiction \d+(?: —[^.]*)?\./gu,
  /Ce retour depuis le cimetière ne rapporte pas d’or\./gu,
  /En Conquête, [^.]*\./gu,
  /À distance(?: — [^.]*)?\./gu,
  /Tribut \w+ — .*$/gu,
  /Ascension — .*? Coût total : \d+\./gu,
  /^Arme(?: \([^)]*\))? — /gu,
  /^(?:Magie [Rr]apide|Sorcellerie) — /gu,
  /Une nouvelle application renouvelle la durée\./gu,
  /Ne cible pas\./gu,
];

const ABREGES = [
  [/ \((?:8 %[^)]*|les trois cases[^)]*|hors effets[^)]*)\)/gu, ''],
  [/, sans dépasser ses PV maximum/gu, ''],
  [/,? (?:jusqu’à la fin du|pendant ce) tour/gu, ' ce tour'],
  [/ dans la main de (?:son|leur) propriétaire/gu, ' en main'],
  [/ dans votre main/gu, ' en main'],
  [/chaque créature d’une rangée adverse(?: au choix)?/gu, 'une rangée adverse'],
  [/chaque créature d’une rangée au choix, alliée ou adverse/gu, 'une rangée au choix'],
  [/chaque créature d’une de vos rangées(?: au choix)?/gu, 'une de vos rangées'],
  [/(créature (?:alliée|adverse)(?: À distance)?) (?:ciblée|choisie|de votre choix)/gu, '$1'],
  [/créature ciblée/gu, 'créature'],
  [/ choisie? dans votre/gu, ' de votre'],
  [/[Ii]nvoquez spécialement/gu, (mot) => `${mot[0]}nvoquez`],
  [/coût imprimé/gu, 'coût'],
  [/une pièce d’or|une? or\b/gu, '1 or'],
  [/1 pièce d’or/gu, '1 or'],
  [/points? de vie/gu, 'PV'],
  [/(?:vous|Vous) (?:récupérez|regagnez) /gu, (mot) => `${mot[0]}ous gagnez `],
  [/piochez une carte/giu, (mot) => `${mot[0]}iochez 1 carte`],
  [/défaussez une carte/gu, 'défaussez 1 carte'],
  [/, avec (\d+ %) de chances de geler chacune/gu, ' ($1 : gel)'],
  [/ adverse annoncée?/gu, ' adverse'],
  [/une créature-jeton /gu, 'un jeton '],
  [/créatures-jetons /gu, 'jetons '],
  [/[Cc]haque coup d’une créature À distance lui inflige 1 dégât de moins/gu, '−1 dégât des attaques À distance'],
  [/ tant qu(?:’il|’elle|e ce site) reste en jeu/gu, ''],
  [/((?:[ée]tourdi\w*|[Gg]èle[^.]*)) jusqu’à la fin de (?:son|leur) prochain tour/gu, '$1'],
  [/ jusqu’à la fin de (?:son|leur) prochain tour/gu, ' jusqu’au prochain tour'],
  [/La créature ciblée/gu, 'Une créature'],
];

const nettoyer = (texte) => texte.replace(/\s+/gu, ' ').replace(/^[\s:;,—]+/u, '').trim();

/** La règle ramenée à son résultat, sans les définitions déjà portées par les mots-clés. */
export function abregerRegle(texte) {
  let court = String(texte ?? '');
  for (const redite of REDITES) court = court.replace(redite, '');
  for (const [motif, remplacement] of ABREGES) court = court.replace(motif, remplacement);
  return nettoyer(court);
}

function sansActivation(texte, activation) {
  if (!activation) return texte;
  const reperes = ['Effet activé — ', 'Activation : ', 'Activé : ', 'Réponse — ', `${activation.nom} — `]
    .map((repere) => texte.indexOf(repere)).filter((place) => place >= 0);
  return reperes.length ? texte.slice(0, Math.min(...reperes)) : texte;
}

const MOMENTS = [
  ['Arrivée', /^(?:À (?:son|l’)\s?(?:arrivée|attachement)|Quand [^:,.]{2,45}? arrive(?: en jeu)?)\s*[:,]\s*/u],
  ['Mort', /^(?:À sa mort|Quand [^:,.]{2,45}? (?:meurt|est détruite?))\s*[:,]\s*/u],
];

function moments(texte) {
  if (!texte || texte === '—') return [];
  // Une phrase qui ouvre un nouveau moment commence sa propre ligne.
  const phrases = texte.split(/(?<=\.) (?=(?:À (?:son arrivée|l’arrivée|l’attachement|sa mort)|Quand [^:,.]{2,45}? (?:arrive(?: en jeu)?|meurt|est détruite?))\s*[:,])/u);
  return phrases.map((phrase) => {
    for (const [titre, motif] of MOMENTS) {
      const tete = phrase.match(motif);
      if (tete) return { titre, texte: majuscule(nettoyer(phrase.slice(tete[0].length))) };
    }
    return { titre: null, texte: majuscule(phrase) };
  }).filter((ligne) => ligne.texte);
}

/** Un site légendaire tient en deux faits : son éveil et son bonus durable. */
function texteSite(texte) {
  const heures = texte.match(/(\d+) compteurs d’Heures/u)?.[1];
  const eveil = texte.replace(/\s*Site — .*$/u, '').replace(/^Au dernier : /u, '');
  return { heures, eveil };
}

/**
 * Ce que la carte écrit dans son encadré : les mots-clés, la règle propre et
 * l'effet activé, sans jamais réexpliquer un mot-clé. La fiche complète garde
 * ces explications. Les règles qui restent trop longues ont une version écrite
 * à la main dans `TEXTES_COURTS`.
 */
export function texteSurCarte(carte) {
  if (!carte?.kind) return { motsCles: '', regles: [], activation: null, longueur: 0 };
  const { pastilles, texte = '' } = effetsDetailles(carte);
  const arme = carteEstArme(carte);
  const court = TEXTES_COURTS[carte.id] ?? {};
  const mots = arme ? [] : pastilles
    .filter(({ label }) => !/\(furie\)/u.test(label))
    .map(({ label, valeur, valeurMasquee }) => (valeur != null && !valeurMasquee && !new RegExp(` ${valeur}$`, 'u').test(label) ? `${label} ${valeur}` : label));
  if (carte.distance || /^Arme \(À distance\)/u.test(carte.text ?? '')) mots.unshift('À distance');
  const activation = carte.activation && !(carte.activation.niveauMinimum > (carte.niveauEvolution ?? 1)) ? carte.activation : null;

  let regles;
  if (court.regles) regles = court.regles.map(([titre, contenu]) => ({ titre, texte: contenu }));
  else if (carte.kind === 'site' && /compteurs d’Heures/u.test(texte ?? '')) {
    const { heures, eveil } = texteSite(texte);
    regles = [{ titre: `Éveil dans ${heures} tours`, texte: majuscule(abregerRegle(eveil)) }];
  } else {
    let regle = abregerRegle(sansActivation(texte ?? '', activation));
    if (arme) regle = regle.replace(/^(?:Le porteur gagne )?[+−-]\d+\/[+−-]\d+(?:\.\s*| et (?:un )?|, )?/u, '');
    regles = moments(regle);
  }
  const texteActive = activation ? court.activation
    ?? abregerRegle((texteActivationCourte(carte) ?? '').replace(`${activation.nom} — `, '')) : '';
  regles = regles.map((ligne) => ({ ...ligne, texte: souder(ligne.texte) }));
  const motsCles = mots.join(', ');
  const active = texteActive ? { titre: activation.nom, texte: souder(majuscule(texteActive)) } : null;
  const longueur = motsCles.length + regles.reduce((n, r) => n + (r.titre ? r.titre.length + 3 : 0) + r.texte.length, 0)
    + (active ? active.texte.length + 4 : 0);
  return { motsCles, regles, activation: active, longueur };
}
