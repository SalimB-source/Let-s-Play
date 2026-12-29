/**
 * Les grandes icônes des modes de la page Jouer — `src/games/RpgModeIcon.jsx`
 *
 * Un dessin par porte, en `currentColor` : l'icône prend l'encre de la carte
 * qui l'accueille (bleu du récit, laiton du duel en ligne, braise de « Jouer »,
 * sable de la « Conquête »). Le tutoriel reprend le même dessin en petit, dans
 * le lien texte sous les quatre cartes. Le trait est pensé pour une grille de
 * 64 px : il reste lisible à 42 px dans une carte carrée comme à 64 px sur un
 * grand écran. Décorative : le libellé de la carte dit déjà le mode.
 */
const DESSINS = {
  // Le livre ouvert et la plume : la campagne de Bab El s'écrit.
  histoire: (
    <>
      <path d="M12 17c6-4 13-4 20 0v31c-7-4-14-4-20 0V17Z" />
      <path d="M32 17c7-4 14-4 20 0v31c-6-4-13-4-20 0V17Z" />
      <path d="M32 17v31M18 25h8M18 31h6M38 25h8M38 31h6" />
      <path d="m45 9 8-6-2 11-6-5Z" />
      <path d="M18 41h8M38 41h8" />
    </>
  ),
  // Deux lames croisées sous une étoile : le défi entre deux joueurs.
  'en-ligne': (
    <>
      <path d="M16 9 50 43M48 9 14 43" />
      <path d="M10 15l8 8M46 41l8 8M54 15l-8 8M18 41l-8 8" />
      <path d="M32 22l2.6 5.4L40 30l-5.4 2.6L32 38l-2.6-5.4L24 30l5.4-2.6L32 22Z" />
      <path d="M20 50h24" />
    </>
  ),
  // Deux cartes qui se chevauchent, l'éclair du duel immédiat au milieu.
  jouer: (
    <>
      <rect x="13" y="14" width="25" height="35" rx="3" transform="rotate(-8 25.5 31.5)" />
      <rect x="26" y="15" width="25" height="35" rx="3" transform="rotate(8 38.5 32.5)" />
      <path d="m34 20-9 15h7l-2 12 11-17h-7l2-10Z" fill="currentColor" stroke="none" opacity=".9" />
    </>
  ),
  // La toque pleine et son gland : les leçons guidées.
  tutoriel: (
    <g fill="currentColor" stroke="none">
      <path d="M15 34.5 32 43l17-8.5V45c0 1.3-.7 2.5-1.9 3.200C43 50.7 37.8 52 32 52s-11-1.3-15.1-3.800A3.7 3.7 0 0 1 15 45V34.500Z" opacity=".55" />
      <path d="M29.9 12.600a4.7 4.7 0 0 1 4.2 0l24.3 12.100a2.6 2.6 0 0 1 0 4.600L34.1 41.400a4.7 4.7 0 0 1-4.2 0L5.6 29.300a2.6 2.6 0 0 1 0-4.600l24.3-12.100Z" />
      <path d="M53.5 31.500h4V43a4.5 4.5 0 1 1-4 0V31.500Z" />
    </g>
  ),
  // La tour crénelée et son sablier gravé : la Conquête des Tours de Bab El.
  conquete: (
    <>
      <path d="M14 56h36" />
      <path d="M18 56V16h7v-6h5v6h4v-6h5v6h7v40" />
      <path d="M18 24h28" />
      <path d="M25 31h14l-7 9-7-9Z" />
      <path d="M25 50h14l-7-9-7 9Z" />
      <path d="M29 56v-3a3 3 0 0 1 6 0v3" />
      <circle cx="32" cy="40.5" r="1.3" fill="currentColor" stroke="none" opacity=".9" />
    </>
  ),
  // Le sablier de la marque : le bouton qui ramène à l'accueil Jouer.
  accueil: (
    <>
      <path d="M18 9h28M18 55h28" />
      <path d="M22 9v8c0 6 10 9 10 15s-10 9-10 15v8M42 9v8c0 6-10 9-10 15s10 9 10 15v8" />
      <path d="M26 20h12l-6 7-6-7Z" fill="currentColor" stroke="none" opacity=".22" />
      <path d="M26 44h12l-6-7-6 7Z" fill="currentColor" stroke="none" opacity=".22" />
    </>
  ),
  // Trois cartes en éventail, celle du dessus frappée d'un losange : l'onglet Deck.
  deck: (
    <g fill="currentColor" stroke="none">
      <rect x="9" y="15" width="24" height="35" rx="4.5" transform="rotate(-14 21 32.5)" opacity=".45" />
      <rect x="31" y="15" width="24" height="35" rx="4.5" transform="rotate(14 43 32.5)" opacity=".45" />
      <path fillRule="evenodd" d="M23.5 9h17a5 5 0 0 1 5 5v33a5 5 0 0 1-5 5h-17a5 5 0 0 1-5-5V14a5 5 0 0 1 5-5Zm8.5 12-7 9.5 7 9.5 7-9.5-7-9.500Z" />
    </g>
  ),
  // Le grimoire ouvert et son signet : l'onglet Catalogue.
  catalogue: (
    <g fill="currentColor" stroke="none">
      <path d="M30 17.500C24.5 13 17 11.5 9.5 12A3.7 3.7 0 0 0 6 15.700v29.600c0 2 1.6 3.6 3.6 3.7 7.4.2 14.5 1.5 20.4 5V17.500Z" />
      <path d="M34 17.500C39.5 13 47 11.5 54.5 12a3.7 3.7 0 0 1 3.5 3.700v29.600c0 2-1.6 3.6-3.6 3.7-7.4.2-14.5 1.5-20.4 5V17.500Z" opacity=".55" />
      <path d="M43 11h8v17.500l-4-3.5-4 3.500V11Z" />
    </g>
  ),
  // La roue dentée pleine : l'onglet Paramètres.
  parametres: (
    <g fill="currentColor" stroke="none">
      <path fillRule="evenodd" d="M27.9 7h8.200l1.5 6.100c1.5.5 3 1.1 4.4 1.900l5.4-3.3 5.9 5.9-3.3 5.400c.8 1.4 1.4 2.9 1.9 4.400l6.1 1.500v8.200l-6.1 1.500c-.5 1.5-1.1 3-1.9 4.400l3.3 5.4-5.9 5.9-5.4-3.300c-1.4.8-2.9 1.4-4.4 1.900L36.1 57h-8.200l-1.5-6.100c-1.5-.5-3-1.1-4.4-1.900l-5.4 3.3-5.9-5.9 3.3-5.400c-.8-1.4-1.4-2.9-1.9-4.400L6 35.100v-8.200l6.1-1.500c.5-1.5 1.1-3 1.9-4.400l-3.3-5.4 5.9-5.9 5.4 3.300c1.4-.8 2.9-1.4 4.4-1.900L27.9 7ZM32 21a11 11 0 1 0 0 22 11 11 0 0 0 0-22Z" />
      <circle cx="32" cy="32" r="5.5" opacity=".6" />
    </g>
  ),
  // L'étoile au-dessus de deux chevrons : l'onglet dédié à la progression d'XP.
  progression: (
    <g fill="currentColor" stroke="none">
      <path d="m32 5 4.3 8.9 9.7 1.4-7 6.9 1.7 9.700L32 27.300l-8.7 4.6 1.7-9.7-7-6.9 9.7-1.400L32 5Z" />
      <path d="M32 33.5 52 44v7.500L32 41 12 51.500V44l20-10.500Z" opacity=".75" />
      <path d="M32 46.5 47 54.400V61l-15-7.800L17 61v-6.600l15-7.900Z" opacity=".45" />
    </g>
  ),
};

export default function RpgModeIcon({ nom, className = '' }) {
  const dessin = DESSINS[nom] ?? DESSINS.accueil;
  return (
    <svg
      className={`rpg-mode-icone${className ? ` ${className}` : ''}`}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {dessin}
    </svg>
  );
}
