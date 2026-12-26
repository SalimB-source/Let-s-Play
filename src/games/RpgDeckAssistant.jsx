/**
 * Le départ d'un nouveau deck : un seul écran.
 *
 *   1. un ou deux éléments ;
 *   2. une façon de jouer (`RPG_STYLES_JEU`), déjà réglée sur l'équilibre ;
 *   3. « Composer mon deck » : le moteur aligne 20 cartes possédées.
 *
 * Qui préfère choisir carte par carte prend « Partir d'un deck vide » ; les
 * éléments retenus filtrent alors la collection. L'idée écrite en toutes lettres
 * (`rpgDeckIntention.js`, lecture pure et hors ligne) reste possible : elle est
 * lue pendant la frappe et règle les deux choix du dessus.
 */

import { useMemo, useState } from 'react';
import { RPG_DECK_TAILLE } from './rpgDeckFormat.js';
import { RPG_DUEL_CARDS, RPG_ELEMENTS, cardColors, carteJouableSansTerrain } from './rpgCards.js';
import { plafondVisible } from './rpgCollection.js';
import { RPG_STYLES_JEU, profilStyle } from './rpgDeckAuto.js';
import {
  RPG_DEMANDES_EXEMPLES,
  RPG_LABELS_EFFETS,
  RPG_LABELS_FAMILLES,
  lireIntention,
  verifierIntention,
} from './rpgDeckIntention.js';
import { ElementEmblem } from './rpgEmblemes.jsx';

const GLYPHS = { braise: '🔥', eau: '💧', sable: '⏳', neige: '❄️', tenebres: '💀' };
const COULEUR_LABELS = { braise: 'Braise', eau: 'Eau', sable: 'Sable', neige: 'Neige', tenebres: 'Ténèbres' };
const STYLE_LABELS = { aggro: 'Rapide', mix: 'Équilibré', controle: 'Contrôle' };
const STYLES = ['aggro', 'mix', 'controle'].map((id) => RPG_STYLES_JEU.find((style) => style.id === id));

const CATALOGUE = {
  cartes: RPG_DUEL_CARDS.filter((carte) => carteJouableSansTerrain(carte)),
  couleursDe: cardColors,
};

/** La demande la plus courte qui vaille d'être lue. */
const DEMANDE_MINIMALE = 3;

/** Ce que la lecture a retenu en plus des éléments et du style, déjà montrés. */
function motsRetenus(intention) {
  return [
    ...intention.themes.map((theme) => theme.label),
    ...intention.effets.map((effet) => RPG_LABELS_EFFETS[effet] ?? effet),
    ...intention.familles.map((famille) => `avec ${RPG_LABELS_FAMILLES[famille] ?? famille}`),
    ...intention.exclusions.familles.map((famille) => `sans ${RPG_LABELS_FAMILLES[famille] ?? famille}`),
    ...(intention.courbe ? [intention.courbe === 'basse' ? 'courbe basse' : 'courbe haute'] : []),
    ...(intention.signature.length ? [`${intention.signature.length} carte${intention.signature.length > 1 ? 's' : ''} nommée${intention.signature.length > 1 ? 's' : ''}`] : []),
  ];
}

export function RpgDeckAssistant({
  collection = [],
  exemplaires = null,
  onGenerer,
  onVide,
  onFermer,
  surSfx = () => {},
}) {
  const [couleurs, setCouleurs] = useState([]);
  const [style, setStyle] = useState('mix');
  const [demande, setDemande] = useState('');

  const lire = (texte, retenues = null, styleRetenu = null) => {
    const intention = lireIntention(texte, CATALOGUE);
    return verifierIntention(
      retenues ? { ...intention, couleurs: retenues, style: styleRetenu } : intention,
      { catalogue: CATALOGUE, collection },
    );
  };
  const demandeLisible = demande.trim().length >= DEMANDE_MINIMALE;

  // Les choix du dessus gagnent toujours sur la phrase : la lecture affichée est
  // celle qui servira à composer.
  const lecture = useMemo(
    () => (demandeLisible ? lire(demande.trim(), couleurs.length ? couleurs : null, style) : null),
    [demande, demandeLisible, couleurs, style, collection],
  );

  const ecrireDemande = (texte) => {
    setDemande(texte);
    if (texte.trim().length < DEMANDE_MINIMALE) return;
    const { intention } = lire(texte.trim());
    if (intention.couleurs.length) setCouleurs(intention.couleurs.slice(0, 2));
    if (intention.style) setStyle(intention.style);
  };

  // Deux éléments au plus : un troisième remplace le plus ancien, sans refus.
  const basculerCouleur = (couleur) => {
    surSfx('menu');
    setCouleurs((actuelles) => (actuelles.includes(couleur)
      ? actuelles.filter((autre) => autre !== couleur)
      : [...actuelles, couleur].slice(-2)));
  };

  const copies = useMemo(() => {
    if (!couleurs.length) return 0;
    return CATALOGUE.cartes.reduce((total, carte) => {
      const siennes = cardColors(carte);
      if (!siennes.length || !collection.includes(carte.id)
        || !siennes.every((couleur) => couleurs.includes(couleur))) return total;
      return total + plafondVisible(collection, carte.id, exemplaires);
    }, 0);
  }, [couleurs, collection, exemplaires]);
  const tropJuste = couleurs.length > 0 && copies < RPG_DECK_TAILLE;

  const composer = () => {
    surSfx('apparition');
    onGenerer({ couleurs, style, intention: lecture?.intention ?? null });
  };
  const mots = lecture ? motsRetenus(lecture.intention) : [];

  return (
    <section className="rpg-depart" aria-label="Créer un nouveau deck">
      <header className="rpg-depart__tete">
        <button type="button" className="rpg-atelier__retour" aria-label="Retour aux decks"
          onClick={() => { surSfx('annuler'); onFermer(); }}>
          <span aria-hidden="true">←</span>
        </button>
        <h2>Nouveau deck</h2>
      </header>

      <div className="rpg-depart__corps">
        <section className="rpg-depart__bloc" aria-labelledby="rpg-depart-elements">
          <h3 id="rpg-depart-elements">Vos éléments <small>1 ou 2</small></h3>
          <div className="rpg-depart__elements" role="group" aria-label="Éléments du deck">
            {RPG_ELEMENTS.map((couleur) => (
              <button
                key={couleur}
                type="button"
                className={`rpg-depart__element rpg-depart__element--${couleur}${couleurs.includes(couleur) ? ' is-on' : ''}`}
                aria-pressed={couleurs.includes(couleur)}
                data-glyphe={GLYPHS[couleur]}
                onClick={() => basculerCouleur(couleur)}
              >
                <span><ElementEmblem element={couleur} /></span>
                <strong>{COULEUR_LABELS[couleur]}</strong>
              </button>
            ))}
          </div>
        </section>

        <section className="rpg-depart__bloc" aria-labelledby="rpg-depart-style">
          <h3 id="rpg-depart-style">Votre façon de jouer</h3>
          <div className="rpg-depart__styles" role="group" aria-label="Façon de jouer">
            {STYLES.map((profil) => (
              <button
                key={profil.id}
                type="button"
                className={`rpg-depart__style${style === profil.id ? ' is-on' : ''}`}
                data-style={profil.id}
                aria-pressed={style === profil.id}
                onClick={() => { surSfx('menu'); setStyle(profil.id); }}
              >
                <strong>{STYLE_LABELS[profil.id]}</strong>
                <small>{profilStyle(profil.id).accroche}</small>
              </button>
            ))}
          </div>
        </section>

        <details className="rpg-depart__idee">
          <summary>Décrire mon idée avec des mots</summary>
          <label className="sr-only" htmlFor="rpg-assistant-demande">Décrivez le deck que vous voulez</label>
          <textarea
            id="rpg-assistant-demande"
            rows={2}
            maxLength={240}
            value={demande}
            placeholder="Ex. : un deck viking neige ténèbres, avec quelques sorts de contrôle"
            onChange={(event) => ecrireDemande(event.target.value)}
          />
          <div className="rpg-depart__exemples" aria-label="Exemples">
            {RPG_DEMANDES_EXEMPLES.map((exemple) => (
              <button key={exemple.id} type="button" title={exemple.texte}
                onClick={() => { surSfx('menu'); ecrireDemande(exemple.texte); }}>
                {exemple.accroche}
              </button>
            ))}
          </div>
          {lecture && (
            <div className="rpg-depart__lecture" aria-live="polite">
              {mots.length > 0 && <p>Compris : <b>{mots.join(' · ')}</b></p>}
              {lecture.alertes.map((alerte) => <p key={alerte.texte}>{alerte.texte}</p>)}
            </div>
          )}
        </details>
      </div>

      <footer className="rpg-depart__pied">
        <p className={tropJuste ? 'is-alerte' : ''} role="status">
          {!couleurs.length
            ? 'Choisissez au moins un élément.'
            : tropJuste
              ? `Votre collection donne ${copies} cartes sur ${RPG_DECK_TAILLE}${couleurs.length > 1 ? ' dans ces éléments.' : ' : un second élément complétera.'}`
              : `${RPG_DECK_TAILLE} cartes choisies dans votre collection, toutes remplaçables ensuite.`}
        </p>
        <button type="button" className="rpg-atelier__principal" disabled={!couleurs.length} onClick={composer}>
          Composer mon deck
        </button>
        <button type="button" className="rpg-atelier__secondaire" onClick={() => { surSfx('select'); onVide(couleurs); }}>
          Partir d’un deck vide
        </button>
      </footer>
    </section>
  );
}

export default RpgDeckAssistant;
