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

/** Le coin d'où se comptent les coordonnées `position: fixed` d'un élément.
 * C'est la fenêtre, sauf si un ancêtre porte un filtre ou une transformation :
 * au doigt, l'ombre portée de la main (`filter`) déplaçait ainsi tout le vol,
 * et la carte atterrissait loin de sa case. */
export function origineFixe(element) {
  const fenetre = element?.ownerDocument?.defaultView;
  const actif = (valeur) => Boolean(valeur) && valeur !== 'none';
  for (let parent = element?.parentElement; parent; parent = parent.parentElement) {
    const style = fenetre?.getComputedStyle?.(parent);
    if (!style) break;
    if ([style.transform, style.translate, style.scale, style.rotate, style.filter, style.backdropFilter, style.perspective].some(actif)
      || /transform|filter|perspective|translate|scale|rotate/.test(style.willChange ?? '')
      || /paint|layout|strict|content/.test(style.contain ?? '')) {
      const rect = parent.getBoundingClientRect();
      return { left: rect.left + parent.clientLeft, top: rect.top + parent.clientTop };
    }
  }
  return { left: 0, top: 0 };
}
