/**
 * Les petites icônes des commandes d'un deck : pleines, en `currentColor`,
 * dimensionnées en `em`. Décoratives : le libellé du bouton dit l'action.
 */
const DESSINS = {
  jouer: <path d="M7 4.6c0-1 1.1-1.6 2-1.1l11 6.9a1.9 1.9 0 0 1 0 3.2l-11 6.9c-.9.5-2-.1-2-1.1V4.6Z" />,
  modifier: <path d="M16.4 3.3a2.3 2.3 0 0 1 3.2 0l1.1 1.1a2.3 2.3 0 0 1 0 3.2L19 9.3 14.7 5l1.7-1.7ZM13.3 6.4l4.3 4.3-9 9c-.3.3-.6.5-1 .6l-3.6 1c-.8.2-1.5-.5-1.3-1.3l1-3.6c.1-.4.3-.7.6-1l9-9Z" />,
  dupliquer: <><path d="M9.5 2.5h9A2.5 2.5 0 0 1 21 5v9a2.5 2.5 0 0 1-2.5 2.5H18V10a4 4 0 0 0-4-4H7V5a2.5 2.5 0 0 1 2.5-2.5Z" opacity=".55" /><rect x="3" y="7.5" width="13.5" height="14" rx="2.5" /></>,
  supprimer: <path d="M9.4 2.5h5.2c.5 0 1 .3 1.2.8l.5 1.2h3.2a1 1 0 0 1 0 2h-15a1 1 0 0 1 0-2h3.2l.5-1.2c.2-.5.7-.8 1.2-.8ZM5.7 8.5h12.6l-.8 11a2.2 2.2 0 0 1-2.2 2H8.7a2.2 2.2 0 0 1-2.2-2l-.8-11Z" />,
  retour: <path d="M10.7 4.3a1.3 1.3 0 0 1 0 1.9L6.2 10.7H20a1.3 1.3 0 0 1 0 2.6H6.2l4.5 4.5a1.3 1.3 0 0 1-1.9 1.9l-6.7-6.8a1.3 1.3 0 0 1 0-1.8l6.7-6.8c.5-.5 1.4-.5 1.9 0Z" />,
};

export default function RpgIconeAction({ nom }) {
  return (
    <svg className="rpg-icone-action" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      {DESSINS[nom]}
    </svg>
  );
}
