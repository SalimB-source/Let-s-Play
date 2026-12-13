import './rpg-miss.css';

/** Signal commun aux cartes de duel et aux deux rendus de Conquête. */
export default function RpgMissVisuel({ esquive = false }) {
  return <span className="rpg-card__miss" data-esquive={esquive ? 'true' : undefined} aria-hidden="true">{esquive ? 'ESQUIVE' : 'MISS'}</span>;
}
