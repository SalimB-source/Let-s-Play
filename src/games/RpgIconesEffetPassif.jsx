import './rpg-icones-effet-passif.css';

/** Un crâne d'ivoire en relief : la créature a un effet de mort. */
export function RpgCraneMort() {
  const crane = 'M12 2C6.6 2 2.8 5.8 2.8 10.8c0 3 1.3 5.1 3.4 6.5v3.2c0 .9.6 1.5 1.5 1.5h8.6c.9 0 1.5-.6 1.5-1.5v-3.2c2.1-1.4 3.4-3.5 3.4-6.5C21.2 5.8 17.4 2 12 2Z';
  return (
    <svg className="rpg-icone-effet-passif rpg-icone-effet-passif--mort" viewBox=".8 1.2 22.9 22.9" aria-hidden="true" focusable="false">
      {/* Tranche décalée, os clair, puis orbites, nez et dents. */}
      <path d={crane} transform="translate(.4 1.2)" fill="#5d5140" stroke="#1d150c" strokeWidth="1.6" strokeLinejoin="round" />
      <path d={crane} fill="#efe6d2" stroke="#2a2015" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M12 3C7.3 3 3.9 6.3 3.8 10.6 5.4 6.9 8.3 5 12 5s6.6 1.9 8.2 5.6C20.1 6.3 16.7 3 12 3Z" fill="#fffaf0" />
      <path d="M8 9.3c1.9 0 3 1.3 3 2.9s-1.3 2.9-3.1 2.9-2.9-1.1-2.9-2.7S6.2 9.3 8 9.3Zm8 0c-1.9 0-3 1.3-3 2.9s1.3 2.9 3.1 2.9 2.9-1.1 2.9-2.7-1.2-3.1-3-3.1ZM12 14.7l1.4 2.7h-2.8Z" fill="#21160d" />
      <path d="M9.4 18.9v2.7m2.6-2.7v2.7m2.6-2.7v2.7" fill="none" stroke="#21160d" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/** Une flèche verte vers le bas : la créature a un effet d'arrivée en jeu. */
export function RpgFlecheArrivee() {
  const fleche = 'M8.3 2h7.4v9.6h5.5L12 22.2 2.8 11.6h5.5Z';
  return (
    <svg className="rpg-icone-effet-passif rpg-icone-effet-passif--arrivee" viewBox=".8 1.3 22.9 22.9" aria-hidden="true" focusable="false">
      <path d={fleche} transform="translate(.4 1.2)" fill="#0c4a2c" stroke="#04210f" strokeWidth="1.6" strokeLinejoin="round" />
      <path d={fleche} fill="#35c46f" stroke="#0a3d22" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M9.2 2.9h2.5v9.6H4.7l-.1-.1h4.6Z" fill="#c9ffdc" />
      <path d="M12 20.8 19.4 12.4h-4.6L12 16.8Z" fill="#1c8f4c" />
    </svg>
  );
}

/** Un double chevron violet vers le haut : la créature évolue. */
export function RpgChevronsEvolution() {
  const haut = 'M12 2.2 21.4 11.4V15.6L12 8.8 2.6 15.6V11.4Z';
  const bas = 'M12 10.8 21.4 18V22.2L12 16.6 2.6 22.2V18Z';
  return (
    <svg className="rpg-icone-effet-passif rpg-icone-effet-passif--evolution" viewBox=".8 1.3 22.9 22.9" aria-hidden="true" focusable="false">
      {[bas, haut].map((chevron) => <g key={chevron}>
        <path d={chevron} transform="translate(.4 1.2)" fill="#43207a" stroke="#1a0838" strokeWidth="1.6" strokeLinejoin="round" />
        <path d={chevron} fill="#a263f2" stroke="#33155f" strokeWidth="1.3" strokeLinejoin="round" />
      </g>)}
      <path d="M12 3.3 3.6 11.5v1.3L12 5.9l8.4 6.9v-1.3ZM12 11.9l-8.4 6.4v1.2L12 14l8.4 5.5v-1.2Z" fill="#ecdcff" />
    </svg>
  );
}
