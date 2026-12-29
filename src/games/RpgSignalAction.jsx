import './rpg-signal-action.css';

/** Pourquoi une créature en couleurs, mais assombrie, n'agit plus ce tour :
 * un sablier après une action ou pendant le mal d'invocation (`arrivee`), un
 * écu pour une défense préparée. */
export default function RpgSignalAction({ entite, arrivee = false }) {
  const etat = entite.defensePreparee ? 'defense' : entite.attaquee || entite.aActiveEffetCeTour ? 'agi' : arrivee ? 'arrivee' : null;
  if (!etat) return null;
  return <span className={`rpg-signal-action is-${etat}`} data-signal-action={etat} aria-hidden="true">
    <svg viewBox="0 0 24 24" focusable="false">
      {etat === 'defense'
        ? <path d="M12 2.5 4.5 5.300v6.200c0 4.8 3.1 8.3 7.5 10 4.4-1.7 7.5-5.2 7.5-10V5.300L12 2.500Z" fill="currentColor" />
        : <>
          <path d="M6 3h12M6 21h12M7.5 3v3.500c0 2.5 3.5 3.8 3.5 5.500s-3.5 3-3.5 5.500V21M16.5 3v3.500c0 2.5-3.5 3.8-3.5 5.500s3.5 3 3.5 5.500V21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8.5 20.500c0-2.6 1.7-3.7 3.5-3.700s3.5 1.1 3.5 3.700h-7Z" fill="currentColor" />
        </>}
    </svg>
  </span>;
}
