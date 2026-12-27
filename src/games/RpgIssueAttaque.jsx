import './rpg-issue-attaque.css';

const Crane = () => <svg className="rpg-issue__crane" viewBox="0 0 24 24" focusable="false">
  <path fillRule="evenodd" d="M12 2C6.8 2 3 5.7 3 10.4c0 2.9 1.4 5 3.5 6.3V20c0 1.1.9 2 2 2h7c1.1 0 2-.9 2-2v-3.3c2.1-1.3 3.5-3.4 3.5-6.3C21 5.7 17.2 2 12 2ZM8.3 9a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6Zm7.4 0a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6ZM12 13.8l1.5 2.7h-3L12 13.8Z" />
</svg>;

/** La créature visée, ou son attaquant, telle qu'elle sortira du combat : ses
 * chiffres sont déjà ceux d'après ; ici, le crâne et le filtre rouge si elle meurt. */
export function RpgApresCombat({ etat }) {
  if (!etat || !(etat.meurt || etat.incertain)) return null;
  return <span className={`rpg-apres-combat${etat.meurt ? ' is-mort' : ''}`} aria-hidden="true">
    {etat.meurt && <Crane />}{etat.incertain && <sup>?</sup>}
  </span>;
}

/** L'issue annoncée sur la cible : ce qu'elle perd, puis ce que rend la riposte. */
export default function RpgIssueAttaque({ issue }) {
  if (!issue) return null;
  if (issue.fatal) return <span className="rpg-issue is-fatal" data-issue="fatal" aria-hidden="true"><b>Coup fatal</b></span>;
  return <span className="rpg-issue" data-issue={issue.tue ? 'tue' : 'blesse'} aria-hidden="true">
    <b className={issue.tue ? 'is-mort' : ''}>{issue.tue ? <Crane /> : issue.degats ? `−${issue.degats}` : '0'}{issue.incertain && <sup>?</sup>}</b>
    {(issue.meurt || issue.riposte > 0) && <small className={issue.meurt ? 'is-mort' : ''}>Riposte {issue.meurt ? <Crane /> : `−${issue.riposte}`}</small>}
  </span>;
}
