import { useEffect, useRef } from 'react';
import { cardById, jetonById } from './rpgCards.js';
import { cardArt } from './rpgCardArt.js';
import { rpgCartesRenfortChoisi, rpgEmplacementsChamp } from './rpgDuel.js';
import { lignesActives, RPG_LIGNES_CASES } from './rpgLignes.js';
import { rpgCasesPose } from './rpgRecul.js';
import './rpg-placement-retour.css';

/** Même choix de case pour les retours, les réanimations et chaque jeton.
 * La liste des cases autorisées vient du moteur, jamais de la présentation. */
export default function RpgPlacementRetour({ duel, cote = 'joueur', attente, onChoisir }) {
  const entite = attente.placementRetour.entite;
  const panelRef = useRef(null);
  useEffect(() => { panelRef.current?.querySelector('button:not(:disabled)')?.focus(); }, [entite.id]);
  const carte = cardById(entite.carteId) ?? jetonById(entite.carteId);
  const possibles = rpgCartesRenfortChoisi(duel, cote);
  const legales = new Set(possibles.map(c => c.index));
  const moba = Boolean(duel.moba);
  const lignes = !moba && lignesActives(duel);
  const maximum = moba ? 5 : lignes ? RPG_LIGNES_CASES * 2 : 4;
  const cases = moba ? Array.from({ length: 5 }, (_, index) => {
    const voie = duel.moba.lanes.find(v => index >= ({ left: 0, center: 2, right: 3 }[v.id])
      && index < ({ left: 0, center: 2, right: 3 }[v.id]) + v.slots[cote].length);
    const id = voie?.slots[cote][index - ({ left: 0, center: 2, right: 3 }[voie.id])];
    return duel[cote].creatures.find(e => e.id === id) ?? null;
  }) : lignes ? ['front', 'fond'].flatMap(ligne => rpgCasesPose(duel, cote, ligne)).map(c => c.occupant)
    : rpgEmplacementsChamp(duel[cote], maximum, cote);
  const labelCase = index => moba
    ? `${index < 2 ? 'Voie gauche' : index === 2 ? 'Centre' : 'Voie droite'} · Case ${index + 1}`
    : `${lignes ? index < RPG_LIGNES_CASES ? 'Front' : 'Fond' : 'Case'} ${index % RPG_LIGNES_CASES + 1}`;
  return <div className="rpg-placement-retour" role="dialog" aria-modal="true" aria-labelledby="rpg-placement-retour-titre" aria-describedby="rpg-placement-retour-consigne">
    <section ref={panelRef} className="rpg-placement-retour__panel">
      <header><img className="rpg-placement-retour__illustration" src={cardArt(entite.carteId)} alt="" />
        <div><small>{entite.jeton ? 'CRÉATION DE JETON' : 'ENTRÉE EN JEU'}</small>
          <h2 id="rpg-placement-retour-titre">Où poser {carte?.name ?? entite.name} ?</h2>
          <p id="rpg-placement-retour-consigne">Choisissez une case libre autorisée. Les effets d’arrivée se déclenchent après le placement.</p>
        </div>
      </header>
      <div className={`rpg-placement-retour__cases${moba ? ' rpg-placement-retour__cases--moba' : ''}`} role="group" aria-label="Votre plateau — choix d’emplacement">
        {Array.from({ length: maximum }, (_, index) => {
          const occupant = cases[index];
          return <button key={index} type="button" disabled={!legales.has(index)} autoFocus={index === possibles[0]?.index}
            onClick={() => onChoisir(index)} aria-label={`${labelCase(index)} — ${occupant?.name ?? (legales.has(index) ? 'libre' : 'non autorisée')}`}>
            <span>{labelCase(index)}</span>
            {occupant ? <><img src={cardArt(occupant.carteId)} alt="" /><strong>{occupant.name}</strong></>
              : <strong>{legales.has(index) ? '+ Poser ici' : 'Non autorisée'}</strong>}
          </button>;
        })}
      </div>
      {!possibles.length && <button type="button" autoFocus onClick={() => onChoisir(null)}>Aucune case légale · Continuer</button>}
    </section>
  </div>;
}
