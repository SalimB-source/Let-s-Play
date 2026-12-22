import React from 'react';

// Crédit de la synthèse, placé dès le début de l'article et distinct des
// sources officielles des visuels. Le lien identifie la publication d'origine.
export default function EditorialAttribution({ text, label, href }) {
  const position = text.indexOf(label);
  if (position < 0) return <p className="review-source-attribution">{text}</p>;
  return (
    <p className="review-source-attribution">
      {text.slice(0, position)}
      <a href={href} target="_blank" rel="noreferrer">{label}</a>
      {text.slice(position + label.length)}
    </p>
  );
}
