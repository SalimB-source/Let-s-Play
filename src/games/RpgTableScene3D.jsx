import { useEffect, useRef, useState } from 'react';
import { estErreurDeMorceau } from './chargementJeu.js';
import { chargerMontageScene } from './rpgSceneModules.js';
import { useFluidite } from './RpgFluidite.jsx';
import { NIVEAU_MAX } from './rpgFluidite.js';
import { tablePlaqueFile, tableSceneTheme } from './rpgTableSceneThemes.js';

/**
 * Le décor 3D de la table du duel (voir `rpgTableScene.js`).
 *
 * Décoratif et jamais interactif : `aria-hidden`, `pointer-events: none`, sous
 * tout le chrome du duel (`z-index: -1` dans l'isolat de `.card-table`). La
 * peinture CSS de la table reste en dessous : tant que la 3D n'est pas prête
 * — et pour toujours sans WebGL2, sans la peinture, ou si le contexte est
 * perdu — c'est elle que le joueur voit, exactement comme avant.
 * Three.js n'est téléchargé que si le décor est activé, dès l'ouverture du
 * Sablier (voir `rpgSceneModules.js`).
 */
export default function RpgTableScene3D({ plateau, enabled = true, paused = false, cote = 'entier' }) {
  const { peintureFixe: fixe, terrainModele = null } = tableSceneTheme(plateau.id);
  const peintureFixe = Boolean(fixe);
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  // Mode fluide : la scène s'allège, puis se fige sur une image.
  const { niveau } = useFluidite();
  const enPause = paused || niveau === NIVEAU_MAX;
  const pausedRef = useRef(enPause);
  const niveauRef = useRef(niveau);
  const [ready, setReady] = useState(false);
  const [diagnostic, setDiagnostic] = useState('');
  pausedRef.current = enPause;
  niveauRef.current = niveau;

  useEffect(() => {
    setReady(false);
    setDiagnostic('Initialisation du moteur 3D…');
    if (hostRef.current) delete hostRef.current.dataset.rendererError;
    if (!enabled || peintureFixe || !hostRef.current) return undefined;
    if (!window.WebGL2RenderingContext) {
      const detail = 'WebGL 2 indisponible dans cette application. Vérifier l’accélération matérielle.';
      setDiagnostic(detail);
      hostRef.current.dataset.rendererError = detail;
      return undefined;
    }
    let disposed = false;
    const start = async () => {
      try {
        const mountTableScene = await chargerMontageScene();
        if (disposed) return;
        const scene = mountTableScene({
          host: hostRef.current,
          canvas: canvasRef.current,
          plateauId: plateau.id,
          // La plaque « vide » quand le plateau pose des objets 3D ; sinon la peinture.
          imageUrl: `${import.meta.env.BASE_URL}${tablePlaqueFile(plateau)}`,
          terrainUrl: terrainModele ? `${import.meta.env.BASE_URL}${terrainModele.fichier}` : null,
          allegement: niveauRef.current,
          coarse: window.matchMedia?.('(pointer: coarse)')?.matches ?? false,
          onReady: () => { if (!disposed) { setReady(true); setDiagnostic(''); } },
          onUnavailable: (error) => {
            if (disposed) return;
            setReady(false);
            const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error ?? 'Erreur WebGL inconnue');
            setDiagnostic(detail);
            if (hostRef.current) hostRef.current.dataset.rendererError = detail.slice(0, 240);
            console.error('[Le Sablier] Échec du rendu 3D du plateau :', error);
          },
        });
        sceneRef.current = scene;
        scene?.setPaused(pausedRef.current);
      } catch (error) {
        // Conserver le repli visuel et exposer la cause pour le diagnostic.
        if (!disposed) {
          setReady(false);
          const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
          // Fichier disparu ou réseau coupé : une phrase pour le joueur, pas une
          // URL. Aucun rechargement automatique : il couperait le duel en cours.
          setDiagnostic(estErreurDeMorceau(error)
            ? 'le décor n’a pas pu être téléchargé. Le duel continue sans lui ; recharge la page après la partie pour le retrouver.'
            : detail);
          if (hostRef.current) hostRef.current.dataset.rendererError = detail.slice(0, 240);
          console.error('[Le Sablier] Impossible de charger la scène 3D :', error);
        }
      }
    };
    start();
    return () => {
      disposed = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [plateau.id, plateau.fichier, enabled, peintureFixe]);

  useEffect(() => { sceneRef.current?.setAllegement(niveau); }, [niveau]);
  useEffect(() => { sceneRef.current?.setPaused(enPause); }, [enPause]);

  if (!enabled || peintureFixe) return null;
  return (
    <div
      ref={hostRef}
      className={`rpg-table-3d rpg-table-3d--${cote}${ready ? ' is-ready' : ''}`}
      data-table-3d={plateau.id}
      data-renderer={ready ? '3d' : 'fallback'}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="rpg-table-3d__canvas" width="1" height="1" />
      {diagnostic && (
        <div
          role="status"
          style={{ position: 'absolute', left: 8, bottom: 8, zIndex: 20, maxWidth: 'min(420px, calc(100% - 16px))', padding: '8px 10px', borderRadius: 6, background: 'rgba(8, 13, 20, 0.94)', color: '#fff', border: '1px solid rgba(120, 220, 220, 0.55)', font: '12px/1.4 monospace', whiteSpace: 'normal', overflowWrap: 'anywhere', pointerEvents: 'none' }}
        >
          Diagnostic 3D : {diagnostic}
        </div>
      )}
    </div>
  );
}
