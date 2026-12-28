import { CARD_FRAME_COLORS, RPG_ELEMENTS, cardColors } from './rpgCards.js';
import { ElementEmblem } from './rpgEmblemes.jsx';
import './rpg-element-carte.css';

/** Les éléments d'une carte, dans l'ordre canonique des couleurs : le même que
 * celui du cadre, pour qu'une hybride se lise dans le même sens partout. */
export function elementsDeCarte(carte) {
  const presents = cardColors(carte);
  return RPG_ELEMENTS.filter((element) => presents.includes(element));
}

/**
 * L'élément d'une créature posée sur le plateau : une gemme par couleur dans le
 * coin haut droit, en face de la pièce du coût. L'emblème est celui de la jauge
 * de mana et des boîtiers (`rpgEmblemes.jsx`) : Braise, Eau, Sable, Neige ou
 * Ténèbres se reconnaissent sans survoler la carte. Une hybride porte ses deux
 * gemmes côte à côte. Décoratif : le libellé de la carte annonce déjà sa couleur.
 */
export default function RpgElementCarte({ carte }) {
  const elements = elementsDeCarte(carte);
  if (!elements.length) return null;
  return (
    <span className="rpg-card__element" data-elements={elements.join(' ')} aria-hidden="true">
      {elements.map((element) => (
        <span
          key={element}
          className={`rpg-card__element-gemme rpg-card__element-gemme--${element}`}
          data-element={element}
          data-nom={CARD_FRAME_COLORS[element]?.label}
        >
          <ElementEmblem element={element} />
        </span>
      ))}
    </span>
  );
}
