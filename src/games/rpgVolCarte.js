/** Ajuste la carte en vol dans sa destination sans déformer son illustration.
 * Une destination paysage reçoit une carte portrait centrée jusqu'à la pose. */
export function ajusterDestinationVol(source, destination) {
  const largeur = Math.max(1, source.width);
  const hauteur = Math.max(1, source.height);
  const echelle = Math.min(destination.width / largeur, destination.height / hauteur);
  const taille = Number.isFinite(echelle) && echelle > 0 ? echelle : 1;
  return {
    echelle: taille,
    left: destination.left + (destination.width - largeur * taille) / 2,
    top: destination.top + (destination.height - hauteur * taille) / 2,
  };
}
