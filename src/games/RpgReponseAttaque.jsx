import './rpg-reponse-attaque.css';
import { cardById } from './rpgCards.js';
import { rpgCiblesReponseAttaque } from './rpgDuel.js';

/** L’annonce et le choix de réponse restent dans le même panneau de combat. */
export default function RpgReponseAttaque({ duel, sources, onActiver, onPasser }) {
  const combat = duel.combatDeclare;
  if (!combat || combat.cote !== 'sorcier' || !sources.length) return null;
  const noms = combat.attaquants.map(id => duel.sorcier.creatures.find(e => e.id === id)?.name).filter(Boolean);
  return <section className="rpg-attack-response" aria-label="Réponse à la déclaration d’attaque">
    <p role="status">{noms.map(nom => `La créature ${nom} déclare une attaque.`).join(' ')}</p>
    {sources.map(source => cardById(source.carteId)?.activation?.effet?.type === 'redirection-attaque'
      ? <div key={source.id}>
        <p>{source.name} peut intercepter cette attaque À distance et gagner +0/+2 avant le combat.</p>
        <button type="button" className="rpg-btn" onClick={() => onActiver(source.id, source.id)}>Rediriger l’attaque sur {source.name} (+0/+2)</button>
      </div>
      : <div key={source.id}>
      <p>Utiliser {cardById(source.carteId)?.activation?.nom} de {source.name} ? Choisissez une créature adverse pour lui infliger 3 dégâts :</p>
      <div className="moba__buttons">{rpgCiblesReponseAttaque(duel, 'joueur', source.id).map(id => {
        const cible = duel.sorcier.creatures.find(e => e.id === id);
        const position = cible.mobaLane ? `voie ${{ left: 'gauche', center: 'centrale', right: 'droite' }[cible.mobaLane]}` : `case ${(cible.emplacement ?? duel.sorcier.creatures.indexOf(cible)) + 1}`;
        return <button type="button" className="rpg-btn" key={id} onClick={() => onActiver(source.id, id)}>{cible.name} · {position} · {cible.pv} PV</button>;
      })}</div>
    </div>)}
    {onPasser && <button type="button" className="rpg-btn rpg-btn--ghost" onClick={onPasser}>Ne pas utiliser et résoudre l’attaque →</button>}
  </section>;
}
