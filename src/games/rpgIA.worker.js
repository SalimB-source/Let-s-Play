import { calculerDecisionIA } from './rpgIAWorkerTasks.js';

self.onmessage = ({ data }) => {
  try {
    self.postMessage({ id: data.id, ok: true, valeur: calculerDecisionIA(data) });
  } catch {
    // Ne pas exposer l'état de la partie dans un message d'erreur.
    self.postMessage({ id: data.id, ok: false });
  }
};
