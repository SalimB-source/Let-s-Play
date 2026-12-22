import React from 'react';
import ArticleGallery from './ArticleGallery';

// Répartit les images sur l'ensemble des paragraphes, sans couper une phrase
// ni dépendre du nombre de sections (certaines ne contiennent qu'une citation).
// S'il y a moins de paragraphes que d'images, les dernières partagent un point
// d'insertion plutôt que de disparaître.
export function reviewImagePositions(paragraphCount, imageCount) {
  if (paragraphCount < 1 || imageCount < 1) return [];
  return Array.from({ length: imageCount }, (_, i) =>
    Math.min(paragraphCount - 1, Math.floor(((i + 1) * paragraphCount) / (imageCount + 1))),
  );
}

export default function ReviewArticleContent({ sections = [], gallery }) {
  const paragraphCount = sections.reduce((count, section) => count + (section.ps?.length || 0), 0);

  const renderSections = (inlineImage, imageCount = 0) => {
    const positions = reviewImagePositions(paragraphCount, imageCount);
    let paragraphIndex = 0;
    return sections.map((section, sectionIndex) => (
      <React.Fragment key={sectionIndex}>
        {section.h2 && <h2>{section.h2}</h2>}
        {section.ps?.map((paragraph, index) => {
          const current = paragraphIndex++;
          return (
            <React.Fragment key={index}>
              <p>{paragraph}</p>
              {positions.map((position, imageIndex) => position === current ? inlineImage(imageIndex) : null)}
            </React.Fragment>
          );
        })}
        {section.pull && (
          <div className="article-pullquote">
            <span>“</span>
            <p>{section.pull.text}</p>
            <small>— {section.pull.by}</small>
          </div>
        )}
      </React.Fragment>
    ));
  };

  // Une galerie vide ne doit jamais faire disparaître le texte de la review.
  if (!gallery?.items?.length) return renderSections();
  if (!paragraphCount) return <>{renderSections()}<ArticleGallery {...gallery} /></>;
  return <ArticleGallery {...gallery} renderInline={renderSections} />;
}
