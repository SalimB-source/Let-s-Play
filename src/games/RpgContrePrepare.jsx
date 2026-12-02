import './rpg-contre-prepare.css';

/** Un œil bleu indépendant des polices emoji, visible tant que le contre est réservé. */
export default function RpgContrePrepare() {
  return <span className="rpg-card__contre-prepare" title="Contre préparé pour le tour adverse" aria-hidden="true">
    <svg viewBox="0 0 28 18" focusable="false" aria-hidden="true">
      <path d="M1.5 9C4.4 4.4 8.7 2 14 2s9.6 2.4 12.5 7c-2.9 4.6-7.2 7-12.5 7S4.4 13.6 1.5 9Z" fill="#082b4a" stroke="#7dd3fc" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="14" cy="9" r="4.1" fill="#38bdf8" />
      <circle cx="14" cy="9" r="2" fill="#082b4a" />
      <circle cx="15.2" cy="7.7" r=".8" fill="#e0f7ff" />
    </svg>
  </span>;
}
