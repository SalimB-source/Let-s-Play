import { lectureDeck } from './rpgLectureDeck.js';
import { cardById } from './rpgCards.js';
import { cardArt } from './rpgCardArt.js';
import { rpgStructureDuDeck } from './rpgStructuresNiveaux.js';
import { RpgStructureLigne } from './RpgStructureNiveau.jsx';
import './rpg-deck-bilan-moderne.css';

const familles = { creatures: 'Créatures', armes: 'Armes', magies: 'Magies', sites: 'Sites légendaires', terrains: 'Terrains' };

export default function RpgDeckLecture({ deck, onOpenCard }) {
  const lecture = lectureDeck(deck);
  const maximum = Math.max(1, ...lecture.courbe);
  const structure = cardById(rpgStructureDuDeck(deck?.cardIds, deck?.structureId));
  return <section className="rpg-deck-lecture" aria-label="Comprendre ce deck">
    <RpgStructureLigne carte={structure} artUrl={cardArt} onOpenCard={onOpenCard} />
    <div className="rpg-deck-lecture__repartition" aria-label="Types de cartes, exemplaires inclus">
      {Object.entries(familles).map(([id, nom]) => <div key={id} className={lecture.repartition[id] ? undefined : 'is-vide'}><b>{lecture.repartition[id]}</b><span>{nom}</span></div>)}
    </div>
    <section className="rpg-deck-courbe" aria-label="Répartition des coûts imprimés">
      <h3>Courbe des coûts</h3>
      <p>Nombre de cartes par coût en or · exemplaires inclus · 5+ regroupe les coûts de 5 et plus.</p>
      <ol>{lecture.courbe.map((nombre, cout) => <li key={cout} aria-label={`Coût ${cout === 5 ? '5 et plus' : cout} : ${nombre} carte${nombre > 1 ? 's' : ''}`}>
        <strong>{nombre}</strong><div className="rpg-deck-courbe__colonne" aria-hidden="true"><i style={{ height: `${nombre / maximum * 100}%` }} /></div><span>{cout === 5 ? '5+' : cout}</span>
      </li>)}</ol>
      <small>Coûts imprimés, hors réductions et conditions d’invocation. Les terrains sont comptés à 0.</small>
    </section>
    {lecture.associations.length > 0 && <section className="rpg-deck-associations" aria-label="Associations présentes dans le deck">
      <h3>À associer en partie</h3><p>Ces porteurs et leurs équipements sont dans la liste. L’arme reste à jouer : aucun bonus automatique.</p>
      <ul>{lecture.associations.map(({ porteur, arme }) => <li key={porteur.id}>
        {onOpenCard ? <button type="button" onClick={() => onOpenCard(porteur)} aria-label={`Voir ${porteur.name}`}>{porteur.name}</button> : <span>{porteur.name}</span>}
        <span aria-hidden="true"> + </span>
        {onOpenCard ? <button type="button" onClick={() => onOpenCard(arme)} aria-label={`Voir ${arme.name}`}>{arme.name}</button> : <span>{arme.name}</span>}
      </li>)}</ul>
    </section>}
    {lecture.inconnues > 0 && <p role="status">{lecture.inconnues} carte(s) inconnue(s), non comptée(s) dans l’analyse.</p>}
  </section>;
}
