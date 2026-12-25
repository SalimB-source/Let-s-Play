import { useEffect, useRef, useState } from 'react';

const DUREE_DECHIRURE = 420;

/** Le dessin du sachet, partagé par le grand booster et ceux du coffret. */
export function SachetVisuel({ art, nom, marque, dechirable = false }) {
  return (
    <span className="rpg-sachet__volume" aria-hidden="true">
      <span className="rpg-sachet__bouche" />
      <span className="rpg-sachet__corps">
        {art && <img src={art} alt="" draggable="false" />}
        <span className="rpg-sachet__voile" />
        <span className="rpg-sachet__texte"><b>{nom}</b><small>{marque}</small></span>
        <span className="rpg-sachet__plis" />
        <span className="rpg-sachet__reflet" />
      </span>
      <span className="rpg-sachet__bande rpg-sachet__bande--reste" />
      {dechirable && <span className="rpg-sachet__bande rpg-sachet__bande--levee" />}
      {dechirable && <span className="rpg-sachet__fente" />}
    </span>
  );
}

/**
 * Le booster à déchirer.
 *
 * On glisse le doigt ou la souris le long du haut : la bande se soulève sous le
 * geste, dans les deux sens. Un simple toucher, Entrée ou Espace déchirent tout
 * seuls. Le geste ne fait que passer à la suite : les cartes sont déjà tirées
 * et rangées.
 */
export default function RpgBoosterSachet({ art, nom, marque, teinte, ouvert, onDebut, onProgres, onDechire }) {
  const boutonRef = useRef(null);
  const progresRef = useRef(0);
  const gesteRef = useRef(null);
  const minuterieRef = useRef(null);
  const finiRef = useRef(false);
  const [commence, setCommence] = useState(false);

  useEffect(() => () => clearTimeout(minuterieRef.current), []);

  const demarrer = (sens) => {
    if (commence || progresRef.current > 0) return;
    boutonRef.current.dataset.sens = sens;
    setCommence(true);
    onDebut?.();
  };
  const poser = (valeur) => {
    const p = Math.min(1, Math.max(progresRef.current, valeur));
    if (p === progresRef.current) return;
    progresRef.current = p;
    const bouton = boutonRef.current;
    if (!bouton) return;
    bouton.style.setProperty('--dechire', p.toFixed(3));
    const r = bouton.getBoundingClientRect();
    const x = bouton.dataset.sens === 'gauche' ? 1 - p : p;
    onProgres?.({ x: r.left + r.width * x, y: r.top + r.height * .1 });
    if (p >= 1 && !finiRef.current) { finiRef.current = true; onDechire?.(); }
  };
  /** Termine la déchirure toute seule, depuis l'endroit où elle en est. */
  const finir = () => {
    if (finiRef.current || minuterieRef.current) return;
    demarrer('droite');
    const depart = performance.now(), debut = progresRef.current;
    const pas = () => {
      const t = Math.min(1, (performance.now() - depart) / (DUREE_DECHIRURE * (1 - debut) + 1));
      poser(debut + (1 - debut) * t);
      if (t < 1) minuterieRef.current = setTimeout(pas, 16);
    };
    minuterieRef.current = setTimeout(pas, 16);
  };

  const appuyer = (event) => {
    if (finiRef.current || event.button > 0) return;
    gesteRef.current = { id: event.pointerId, x: event.clientX, base: progresRef.current, glisse: false };
    try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch { /* optionnel */ }
  };
  const suivre = (event) => {
    const r = boutonRef.current.getBoundingClientRect();
    if (event.pointerType === 'mouse' && !ouvert) {
      boutonRef.current.style.setProperty('--px', ((event.clientX - r.left) / r.width - .5).toFixed(3));
      boutonRef.current.style.setProperty('--py', ((event.clientY - r.top) / r.height - .5).toFixed(3));
    }
    const geste = gesteRef.current;
    if (!geste || geste.id !== event.pointerId || finiRef.current || minuterieRef.current) return;
    const dx = event.clientX - geste.x;
    if (!geste.glisse && Math.abs(dx) < 8) return;
    geste.glisse = true;
    demarrer(dx < 0 ? 'gauche' : 'droite');
    const avance = boutonRef.current.dataset.sens === 'gauche' ? -dx : dx;
    poser(geste.base + avance / (r.width * .8));
  };
  const relacher = () => {
    const geste = gesteRef.current;
    if (!geste) return;
    gesteRef.current = null;
    // Une bande déjà bien entamée finit de céder ; sinon elle attend la suite.
    if (geste.glisse && progresRef.current > .45) finir();
    if (geste.glisse) {
      const bouton = boutonRef.current;
      bouton.dataset.glisse = '1';
      setTimeout(() => { delete bouton.dataset.glisse; }, 60);
    }
  };
  const cliquer = () => {
    // Le clic qui suit un glissé n'est pas un toucher.
    if (!boutonRef.current.dataset.glisse) finir();
  };
  const redresser = () => { boutonRef.current?.style.setProperty('--px', 0); boutonRef.current?.style.setProperty('--py', 0); };

  return (
    <button
      ref={boutonRef}
      type="button"
      className={`rpg-sachet rpg-sachet--grand rpg-souk__rayon--${teinte}${commence ? ' is-entame' : ''}${ouvert ? ' is-ouvert' : ''}`}
      data-booster-dechirer
      data-sens="droite"
      disabled={ouvert}
      aria-label={`Déchirer le booster ${nom}`}
      onPointerDown={appuyer}
      onPointerMove={suivre}
      onPointerUp={relacher}
      onPointerCancel={relacher}
      onPointerLeave={redresser}
      onClick={cliquer}
    >
      <span className="rpg-sachet__ombre" aria-hidden="true" />
      <SachetVisuel art={art} nom={nom} marque={marque} dechirable />
      {!commence && <span className="rpg-sachet__guide" aria-hidden="true" />}
    </button>
  );
}
