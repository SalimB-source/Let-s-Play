import { cardArt, cardArtEntite } from './rpgCardArt.js';
import { rpgCarteEvolution } from './rpgEvolution.js';

/** Illustration de l'étape ou de la forme figée dans le signal, même après
 * le retrait de la source du plateau. Les anciens signaux gardent l'art de base. */
export function visuelFlashCarte(carte, evenement) {
  if (evenement.type !== 'site') {
    const art = carte.evolution && evenement.niveauEvolution != null
      ? cardArtEntite({ carteId: carte.id, niveauEvolution: evenement.niveauEvolution, furieDeclenchee: evenement.furieDeclenchee })
      : cardArt(carte);
    return { art, titre: evenement.type === 'activation' ? 'Effet activé' : 'Effet réponse', description: '' };
  }
  const restants = evenement.restants;
  // Les sites élémentaires n'ont pas de peinture 0 ; conserver leur dernière
  // image. Bimini et Lima possèdent quant à eux une vraie illustration finale.
  const etapeArt = restants === 0 && !carte.site?.arts?.[0] ? 1 : restants;
  const titre = restants === 0 ? 'Étape finale' : restants === carte.site?.compteurs ? 'Site révélé' : 'Nouvelle étape';
  return {
    art: cardArtEntite({ carteId: carte.id, heures: { restants: etapeArt } }),
    titre,
    description: `, ${restants} heure${restants > 1 ? 's' : ''} restante${restants > 1 ? 's' : ''}`,
  };
}

/** La fiche à imprimer sur la carte agrandie : le niveau et les statistiques
 * figés au déclenchement. Une arme et les anciens signaux gardent les leurs. */
export function carteFlash(carte, evenement) {
  const fiche = carte.evolution && evenement.niveauEvolution != null
    ? rpgCarteEvolution(carte, { niveauEvolution: evenement.niveauEvolution }) : carte;
  return { ...fiche, atk: evenement.atk ?? fiche.atk, def: evenement.pv ?? fiche.def };
}
