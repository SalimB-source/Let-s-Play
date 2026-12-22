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

// Une image peut aussi être ancrée après une section identifiée, indépendamment
// du nombre de paragraphes ou de la langue. Les images non ancrées se
// répartissent entre ces repères, dans l'ordre de la visionneuse. Un repère
// absent ou dans le désordre retombe sur la répartition automatique.
function inlineImageSlots(sections, items) {
  let paragraphIndex = 0;
  const paragraphs = sections.map((section) =>
    (section.ps || []).map(() => paragraphIndex++),
  );
  const afterParagraph = new Map();
  const afterSection = new Map();
  const append = (map, key, index) => map.set(key, [...(map.get(key) || []), index]);
  const distribute = (first, end, fromSection, toSection, fallbackSection) => {
    if (first >= end) return;
    const available = paragraphs.slice(fromSection, toSection + 1).flat();
    if (!available.length) {
      for (let i = first; i < end; i++) append(afterSection, fallbackSection, i);
      return;
    }
    reviewImagePositions(available.length, end - first).forEach((position, i) => {
      append(afterParagraph, available[position], first + i);
    });
  };

  let firstUnplaced = 0;
  let previousSection = -1;
  items.forEach((item, imageIndex) => {
    const sectionIndex = item.afterSectionId
      ? sections.findIndex((section) => section.id === item.afterSectionId)
      : -1;
    if (sectionIndex < 0 || sectionIndex < previousSection) return;
    distribute(firstUnplaced, imageIndex, previousSection + 1, sectionIndex,
      previousSection >= 0 ? previousSection : sectionIndex);
    append(afterSection, sectionIndex, imageIndex);
    firstUnplaced = imageIndex + 1;
    previousSection = sectionIndex;
  });
  distribute(firstUnplaced, items.length, previousSection + 1, sections.length - 1,
    Math.max(0, previousSection));
  return { afterParagraph, afterSection };
}

export default function ReviewArticleContent({ sections = [], gallery }) {
  const paragraphCount = sections.reduce((count, section) => count + (section.ps?.length || 0), 0);

  const renderSections = (inlineImage, imageCount = 0) => {
    const { afterParagraph, afterSection } = inlineImageSlots(sections, gallery?.items?.slice(0, imageCount) || []);
    const renderImages = (indices = []) => indices.map((index) => inlineImage(index));
    let paragraphIndex = 0;
    return sections.map((section, sectionIndex) => (
      <React.Fragment key={sectionIndex}>
        {section.h2 && <h2>{section.h2}</h2>}
        {section.ps?.map((paragraph, index) => {
          const current = paragraphIndex++;
          return (
            <React.Fragment key={index}>
              <p>{paragraph}</p>
              {renderImages(afterParagraph.get(current))}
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
        {renderImages(afterSection.get(sectionIndex))}
      </React.Fragment>
    ));
  };

  // Une galerie vide ne doit jamais faire disparaître le texte de la review.
  if (!gallery?.items?.length) return renderSections();
  if (!paragraphCount) return <>{renderSections()}<ArticleGallery {...gallery} /></>;
  return <ArticleGallery {...gallery} renderInline={renderSections} />;
}
