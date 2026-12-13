/** Le contact correspond à la fin du vol (950 ms d'attente + 950 ms). */
export const ORBE_CHAOS_IMPACT_MS = 1900;

export function orbesChaosNouveaux(animations, dejaVus = new Set()) {
  return (animations ?? []).filter(e => e.type === 'projectile-combat'
    && e.variante === 'orbe-chaos' && !dejaVus.has(e.id));
}

let sequenceFace = 0;

/** Copie décorative de la face AVANT les dégâts, jamais un état de règles. */
export function instantaneCarteOrbe(element, surface) {
  if (!element || !surface) return null;
  const rect = element.getBoundingClientRect(), origine = surface.getBoundingClientRect();
  const scaleX = (surface.offsetWidth && origine.width / surface.offsetWidth) || 1;
  const scaleY = (surface.offsetHeight && origine.height / surface.offsetHeight) || 1;
  const copie = element.cloneNode(true);
  const nodes = [copie, ...copie.querySelectorAll('*')];
  const prefixe = `orbe-face-${++sequenceFace}-`;
  const ids = new Map(nodes.filter(node => node.id).map(node => [node.id, prefixe + node.id]));
  for (const node of nodes) {
    for (const attr of [...node.attributes]) {
      if (attr.name.startsWith('data-') || attr.name.startsWith('on') || attr.name.startsWith('aria-')) {
        node.removeAttribute(attr.name);
      } else if (attr.name === 'id') {
        node.setAttribute('id', ids.get(attr.value));
      } else {
        // Les gradients et filtres SVG de la carte doivent rester valides,
        // sans dupliquer les identifiants de la vraie carte sur le plateau.
        let valeur = attr.value;
        for (const [id, copieId] of ids) {
          valeur = valeur.replaceAll(`url(#${id})`, `url(#${copieId})`);
          if ((attr.name === 'href' || attr.name === 'xlink:href') && valeur === `#${id}`) valeur = `#${copieId}`;
        }
        if (valeur !== attr.value) node.setAttribute(attr.name, valeur);
      }
    }
    node.removeAttribute('autofocus');
    node.setAttribute('tabindex', '-1');
  }
  return { html: copie.outerHTML, left: (rect.left - origine.left) / scaleX, top: (rect.top - origine.top) / scaleY, width: rect.width / scaleX, height: rect.height / scaleY };
}
