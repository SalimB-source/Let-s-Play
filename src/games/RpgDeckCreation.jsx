/**
 * Le parcours de création d'un deck maison — l'orchestrateur derrière
 * « Créer un deck ».
 *
 *   - `depart` — un seul écran (`RpgDeckAssistant`) : un ou deux éléments, une
 *     façon de jouer, et le jeu compose un deck complet. On peut aussi partir
 *     d'un deck vide. L'édition et la copie d'un deck sautent cet écran ;
 *   - `atelier` — `RpgDeckAtelier`, où chaque carte reste remplaçable. Son
 *     bouton « Compléter » passe par `completerDeck`.
 *
 * La composition reste un calcul pur et hors ligne (`rpgDeckAuto.js`), borné par
 * la collection et le stock d'exemplaires : un deck composé est enregistrable
 * tel quel.
 */

import { useMemo, useState } from 'react';
import './rpg-deck-atelier.css';
import './rpg-bouclier.css';
import RpgDeckAtelier from './RpgDeckAtelier.jsx';
import RpgDeckAssistant from './RpgDeckAssistant.jsx';
import { RPG_DUEL_CARDS, cardColors, carteJouableSansTerrain } from './rpgCards.js';
import { plafondVisible } from './rpgCollection.js';
import { completerDeck, genererDeckAssiste } from './rpgDeckAuto.js';
import { peutAjouterCarte } from './rpgDeckBuilder.js';

export function RpgDeckCreation({
  mode = 'nouveau',
  collection = [],
  exemplaires = null,
  surSfx = () => {},
  ...atelierProps
}) {
  const [vue, setVue] = useState(mode === 'nouveau' ? 'depart' : 'atelier');
  const [depart, setDepart] = useState(null);

  const catalogue = useMemo(() => ({
    // Une carte retirée du jeu n'est jamais proposée, même encore possédée.
    cartes: RPG_DUEL_CARDS.filter((carte) => carteJouableSansTerrain(carte)
      && peutAjouterCarte(carte.id, []).ok),
    couleursDe: cardColors,
    limiteDe: (carte) => (carte ? plafondVisible(collection, carte.id, exemplaires) : 0),
  }), [collection, exemplaires]);

  const composer = ({ couleurs, style, intention = null }) => {
    const { cardIds, embleme } = genererDeckAssiste({ couleurs, style, intention, collection, catalogue });
    // Un seul élément peut manquer de cartes : un second complète, pour arriver sur un deck jouable.
    setDepart({ cardIds: completerDeck({ cardIds, couleurs, catalogue, collection }).cardIds, boxArt: embleme ?? '', couleurs: [] });
    setVue('atelier');
  };

  if (vue === 'depart') {
    return (
      <RpgDeckAssistant
        collection={collection}
        exemplaires={exemplaires}
        onGenerer={composer}
        onVide={(couleurs) => { setDepart({ cardIds: [], boxArt: '', couleurs }); setVue('atelier'); }}
        onFermer={atelierProps.onAnnuler}
        surSfx={surSfx}
      />
    );
  }

  return (
    <RpgDeckAtelier
      {...atelierProps}
      collection={collection}
      exemplaires={exemplaires}
      surSfx={surSfx}
      cardIdsInitiaux={depart?.cardIds ?? atelierProps.cardIdsInitiaux ?? []}
      boxArtInitial={depart?.boxArt ?? ''}
      couleursInitiales={depart?.couleurs ?? []}
      // Un deck déjà composé s'ouvre sur sa liste ; un deck vide, sur les cartes.
      vueInitiale={depart?.cardIds.length || mode === 'edition' ? 'deck' : 'cartes'}
      neuf={mode === 'nouveau' && Boolean(depart?.cardIds.length)}
      completer={(cardIds, couleurs) => completerDeck({ cardIds, couleurs, catalogue, collection })}
    />
  );
}

export default RpgDeckCreation;
