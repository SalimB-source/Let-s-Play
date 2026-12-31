import { useId, useLayoutEffect, useRef } from 'react';
import './rpg-conquete-choix-carte.css';

/** Un choix de destination à chaque nouvelle visite, sans modifier la sauvegarde. */
export default function RpgConqueteChoixCarte({ bilanBabEl, bilanMondeSauvage, onChoisir, onRetour }) {
  const titreId = useId();
  const titreRef = useRef(null);
  useLayoutEffect(() => {
    const avant = document.activeElement;
    titreRef.current?.focus({ preventScroll: true });
    return () => { if (avant?.isConnected) avant.focus?.({ preventScroll: true }); };
  }, []);
  const cartes = [
    { id: 'bab-el', nom: 'Bab El', chapitre: 'LA PREMIÈRE CONQUÊTE',
      description: 'Retrouvez les douze tours, leurs gardiens et les routes de Veyra.',
      image: 'bab-el', numero: '01', bilan: bilanBabEl,
      action: 'Revenir à Bab El' },
    { id: 'monde-sauvage', nom: 'Le Monde sauvage', chapitre: 'L’EXPÉDITION DÉBLOQUÉE',
      description: 'Explorez la Sylve, affrontez les Prédateurs et les Colosses, puis rejoignez le Sanctuaire des Marées.',
      image: 'monde-sauvage', numero: '02', bilan: bilanMondeSauvage,
      action: 'Explorer le Monde sauvage' },
  ];
  return <section className="rpg-conquete-choix" role="dialog" aria-modal="true" aria-labelledby={titreId}
    data-conquete-choix-carte onKeyDown={(event) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onRetour(); }
      if (event.key !== 'Tab') return;
      const boutons = [...event.currentTarget.querySelectorAll('button')];
      const premier = boutons[0], dernier = boutons.at(-1);
      if (event.shiftKey && (document.activeElement === premier || document.activeElement === titreRef.current)) {
        event.preventDefault(); dernier?.focus();
      } else if (!event.shiftKey && document.activeElement === dernier) {
        event.preventDefault(); premier?.focus();
      }
    }}>
    <div className="rpg-conquete-choix__contenu">
      <button type="button" className="rpg-conquete-choix__retour" onClick={onRetour}>← Retour à l’accueil</button>
      <header>
        <p className="rpg-conquete-choix__surtitre">CONQUÊTE · LES ROUTES DE VEYRA</p>
        <h2 id={titreId} tabIndex={-1} ref={titreRef}>Choisissez votre carte</h2>
        <p>Bab El est conquise. Poursuivez l’expédition ou retrouvez vos premières tours.</p>
      </header>
      <div className="rpg-conquete-choix__cartes">
        {cartes.map(({ id, nom, chapitre, description, image, numero, bilan, action }) => <button type="button" key={id}
          className="rpg-conquete-choix__carte" data-choisir-carte={id} onClick={() => onChoisir(id)}>
          <span className="rpg-conquete-choix__visuel">
            <img src={`${import.meta.env.BASE_URL}sablier-conquete/destinations/${image}.webp?v=dioramas-v1`}
              width="960" height="600" alt="" draggable="false" decoding="async" />
            <span className="rpg-conquete-choix__numero">MONDE {numero}</span>
            <span className="rpg-conquete-choix__statut">{bilan.terminees === bilan.tours.length ? 'Conquis' : bilan.etages > 0 ? 'En cours' : 'À explorer'}</span>
          </span>
          <span className="rpg-conquete-choix__details">
            <small>{chapitre}</small><strong>{nom}</strong>
            <span className="rpg-conquete-choix__description">{description}</span>
            <span className="rpg-conquete-choix__progression">
              <span>{bilan.terminees} / {bilan.tours.length} tours conquises · {bilan.etages} / {bilan.totalEtages} étages</span>
              <span className="rpg-conquete-choix__jalons" aria-hidden="true">{bilan.tours.map(({ tour, terminee }) =>
                <i key={tour.id} className={terminee ? 'is-conquis' : undefined} />)}</span>
            </span>
            <span className="rpg-conquete-choix__action">{action}<span aria-hidden="true"> →</span></span>
          </span>
        </button>)}
      </div>
      <p className="rpg-conquete-choix__note">Votre progression est conservée sur les deux cartes. Vous pourrez changer de destination depuis l’atlas.</p>
    </div>
  </section>;
}
