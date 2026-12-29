import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { legalFor } from '../legal/legalContent';
import { LEGAL_CONTACT } from '../legal/legalLinks';
import '../legal/legal.css';

/** Mentions légales (`page="notice"`) et confidentialité (`page="privacy"`). */
export default function Legal({ page }) {
  const { lang } = useLanguage();
  const copy = legalFor(lang);
  const { title, sections } = copy[page];

  return (
    <article className="legal-page wrap">
      <h1>{title}</h1>
      <p className="legal-updated">{copy.updated}</p>
      {sections.map(([heading, paragraphs]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          {paragraphs.map((text) => <p key={text}>{text}</p>)}
        </section>
      ))}
      <a className="button button-yellow" href={`mailto:${LEGAL_CONTACT}`}>{copy.contact}</a>
    </article>
  );
}
