/** Le grossissement du texte réglé sur le téléphone.
 *
 * La WebView Android multiplie chaque corps par la taille de police du système.
 * Le texte d'une carte est mesuré pour son encadré : agrandi, il en sort. On
 * mesure donc ce facteur une fois, et la feuille des cartes le compense. Les
 * explications à côté de la carte, elles, suivent toujours le réglage. */
export function mesurerZoomTexte(doc = globalThis.document) {
  if (!doc?.body) return 1;
  const sonde = doc.createElement('span');
  sonde.textContent = 'M';
  sonde.setAttribute('aria-hidden', 'true');
  sonde.style.cssText = 'position:absolute;visibility:hidden;display:block;padding:0;border:0;font-size:100px;line-height:1';
  doc.body.append(sonde);
  const zoom = sonde.getBoundingClientRect().height / 100;
  sonde.remove();
  return zoom >= 0.5 && zoom <= 4 ? zoom : 1;
}

export function installerZoomTexte(doc = globalThis.document) {
  doc?.documentElement?.style.setProperty('--zoom-texte', mesurerZoomTexte(doc).toFixed(3));
}
