import { useEffect, useSyncExternalStore } from 'react';
import { RPG_FLUIDITE_MODES, abonnerFluidite, choisirModeFluidite, demarrerMesureFluidite, etatFluidite } from './rpgFluidite.js';
import { systemeMotionReduite } from './rpgAnimations.js';
import './rpg-fluidite.css';

const NOMS = ['complet', 'allégé', 'très allégé', 'figé'];

export function useFluidite() {
  return useSyncExternalStore(abonnerFluidite, etatFluidite, etatFluidite);
}

/** À poser une fois par page : mesure la cadence pendant un duel et annonce le
 * palier à la feuille par `<html data-rpg-fluide>`. */
export function useModeFluide(enDuel) {
  const { niveau } = useFluidite();
  useEffect(() => (enDuel ? demarrerMesureFluidite() : undefined), [enDuel]);
  useEffect(() => {
    const racine = document.documentElement;
    if (niveau) racine.dataset.rpgFluide = String(niveau);
    return () => { delete racine.dataset.rpgFluide; };
  }, [niveau]);
}

function resume({ mode, niveau, ips }) {
  const etat = mode === 'auto' ? `Décor ${NOMS[niveau]} en ce moment`
    : mode === 'leger' ? 'Décor figé, effets légers' : 'Tous les effets, même si ça ralentit';
  // Souvent l'économiseur de batterie : sans ce mot, le décor immobile passe pour une panne.
  if (systemeMotionReduite()) return 'Votre appareil demande moins d’animations : le décor reste immobile';
  return ips ? `${etat} · ${ips} images/s` : etat;
}

function Choix({ mode, onSon }) {
  return RPG_FLUIDITE_MODES.map(({ id, label }) => <button key={id} type="button"
    className={`rpg-settings__segment-btn${id === mode ? ' is-active' : ''}`} aria-pressed={id === mode}
    onClick={() => { onSon?.(); choisirModeFluidite(id); }}>{label}</button>);
}

/** La carte des paramètres du menu. */
export function RpgReglageFluidite({ onSon }) {
  const etat = useFluidite();
  return <section className="rpg-settings__card" aria-label="Mode fluide">
    <div className="rpg-settings__card-head">
      <div>
        <span className="rpg-settings__eyebrow">PERFORMANCES</span>
        <h3>Mode fluide</h3>
      </div>
      <span className={`rpg-settings__status${etat.niveau ? ' is-on' : ''}`}>{etat.niveau ? 'Allégé' : 'Complet'}</span>
    </div>
    <p className="rpg-settings__desc">
      En automatique, le jeu réduit le décor et les effets quand l’appareil ralentit. Les cartes et les règles ne changent jamais.
    </p>
    <div className="rpg-settings__speed" role="group" aria-label="Choix du mode fluide">
      <span className="rpg-settings__speed-label"><strong>Décor et effets</strong><small>{resume(etat)}</small></span>
      <div className="rpg-settings__segment"><Choix mode={etat.mode} onSon={onSon} /></div>
    </div>
  </section>;
}

/** Le même choix, dans les paramètres ouverts pendant un duel. */
export function RpgReglageFluiditeDuel() {
  const etat = useFluidite();
  return <div className="rpg-duel-nav__fluidite" role="group" aria-label="Mode fluide">
    <span className="rpg-duel-nav__setting-label">Mode fluide</span>
    <div className="rpg-settings__segment"><Choix mode={etat.mode} /></div>
    <small>{resume(etat)}</small>
  </div>;
}
