import { carteEstArme } from './rpgCards.js';
import { texteActivation } from './rpgActivationTexte.js';

/** Présentation seulement, quand l'encadré de capacité est rendu à côté.
 * Ne déduit jamais une activation d'un verbe (« inflige », « gagne ») : cela
 * effacerait aussi les arrivées, morts, auras ou règles d'évolution.
 * Seules les sections explicitement étiquetées sont déplacées vers l'encadré.
 */
export function texteSansActivationDecrite(carte, texte = carte?.text) {
  const original = String(texte ?? '');
  if (!texteActivation(carte) || carteEstArme(carte)) return original;
  const reponse = carte.activation.reponseAttaque || carte.activation.effet?.type === 'contresort';
  const phrases = original.split(/(?<=[.!?])\s+|\n+/u);
  let section = false;
  let retire = false;
  const conservees = phrases.filter(phrase => {
    if (/^(?:Effet activé\s*[-—:]|Activation\s*(?:\([^)]*\)\s*)?[-—:])/iu.test(phrase.trim())
      || (reponse && /^Réponse\s*[-—:]/iu.test(phrase.trim()))) {
      section = true;
      retire = true;
      return false;
    }
    if (section && /^(?:Une fois par (?:présence|tour|partie|match)\b|Recharge(?: (?:pendant|de))? (?:deux|2|trois|3) tours\b|À partir de votre prochain tour\b|À la place de (?:son|l[’'])attaque\b)/iu.test(phrase.trim())) return false;
    // La phrase suivante peut porter un effet indépendant : on la conserve.
    section = false;
    return true;
  });
  return retire ? conservees.join(' ').trim() : original;
}
