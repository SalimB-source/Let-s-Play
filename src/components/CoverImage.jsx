import React, { useEffect, useRef, useState } from 'react';
import { coverSources, hasBlackBars, isYouTubePlaceholder } from '../lib/coverSources';
import '../cover-image.css';

// Les catalogues mélangent noms de fichiers, URL déjà préfixées et URL
// distantes : seul un nom de fichier reçoit le baseUrl.
const imageUrl = (src) => (/^(?:https?:\/\/|\/)/i.test(src) ? src : `${import.meta.env.BASE_URL}${src}`);

/**
 * Couverture d'article. Si une source manque, la suivante prend le relais ; si
 * toutes manquent, rien n'est affiché plutôt qu'une icône d'image cassée.
 */
export default function CoverImage({ image, fallbackImage, alt, ...rest }) {
  const sources = coverSources(image, fallbackImage);
  const key = sources.join('|');
  const [state, setState] = useState({ key, index: 0 });
  const index = state.key === key ? state.index : 0;
  const src = sources[index];
  const ref = useRef(null);

  // Une même source peut être signalée deux fois (évènement puis relecture) :
  // l'index visé est calculé depuis la source en cause, donc sans effet double.
  const skip = () => setState({ key, index: index + 1 });

  // Image déjà réglée avant que React n'écoute ses évènements (cache).
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.currentSrc && (img.naturalWidth === 0 || isYouTubePlaceholder(src, img.naturalWidth))) {
      // Un SVG sans taille propre annonce 0 : seul un vrai échec compte.
      if (img.naturalWidth === 0 && /\.svg(?:\?|$)/i.test(src)) return;
      skip();
    }
  }, [key, index]);

  if (!src) return null;
  const className = [
    rest.className,
    hasBlackBars(src) ? 'cover-black-bars' : '',
    /\.svg(?:\?|$)/i.test(src) ? 'cover-illustration' : '',
  ].filter(Boolean).join(' ') || undefined;

  return (
    <img
      {...rest}
      ref={ref}
      className={className}
      src={imageUrl(src)}
      data-fallback={index > 0 && src === fallbackImage ? 'true' : undefined}
      alt={alt}
      onError={skip}
      onLoad={(event) => { if (isYouTubePlaceholder(src, event.currentTarget.naturalWidth)) skip(); }}
    />
  );
}
