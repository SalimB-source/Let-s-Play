import { requestNativeFullscreen, exitNativeFullscreen, nativeFullscreenElement } from './gameFullscreen.js';

/**
 * La session couvre toute la section Sablier. L'APK verrouille le paysage
 * via son pont natif. Dans un navigateur mobile, le verrou Screen Orientation
 * est tenté après la demande de plein écran, dans le geste de lancement.
 */
let sessionsOuvertes = 0;

export function sessionsSablierOuvertes() {
  return sessionsOuvertes;
}

export function reinitialiserSessionsSablier() {
  sessionsOuvertes = 0;
}

function annoncerSablier(win, actif) {
  const pont = win?.LetsPlayAndroid;
  if (!pont) return;
  try {
    if (typeof pont.setPaysageSablier === 'function') pont.setPaysageSablier(actif);
    if (typeof pont.setSablierActif === 'function') pont.setSablierActif(actif);
  } catch { /* une ancienne APK ne doit pas empêcher le jeu de démarrer */ }
}

function verrouillerPaysage(win) {
  try {
    const resultat = win?.screen?.orientation?.lock?.('landscape');
    resultat?.catch?.(() => {});
  } catch { /* certains navigateurs refusent le verrou d'orientation */ }
}

function libererOrientation(win) {
  try {
    win?.screen?.orientation?.unlock?.();
  } catch { /* API absente ou verrou déjà libéré */ }
}

export function createSessionSablier(win = window, doc = document) {
  let active = false;
  let annonce = false;
  let generation = 0;
  let ownsFullscreen = false;

  return {
    async enter({ fullscreen = true } = {}) {
      active = true;
      const token = ++generation;
      if (!annonce) {
        annonce = true;
        sessionsOuvertes += 1;
        if (sessionsOuvertes === 1) annoncerSablier(win, true);
      }

      if (fullscreen && !nativeFullscreenElement(doc)) {
        const ouvert = await requestNativeFullscreen(doc.documentElement);
        if (ouvert) {
          if (!active || token !== generation) {
            if (!active) await exitNativeFullscreen(doc);
            else ownsFullscreen = true;
            return;
          }
          ownsFullscreen = true;
        }
      }

      // L'API navigateur exige généralement le plein écran et un geste joueur.
      // L'APK utilise son verrou natif dès l'ouverture de la section.
      if (fullscreen) verrouillerPaysage(win);
    },
    leave() {
      active = false;
      generation += 1;
      if (annonce) {
        annonce = false;
        sessionsOuvertes = Math.max(0, sessionsOuvertes - 1);
        if (sessionsOuvertes === 0) {
          annoncerSablier(win, false);
          libererOrientation(win);
        }
      }
      if (ownsFullscreen) exitNativeFullscreen(doc);
      ownsFullscreen = false;
    },
  };
}
