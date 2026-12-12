/** Un calcul à la fois, un seul worker réutilisé par plateau, créé à la demande.
 * Le worker ne reçoit qu'un instantané JSON et ne peut jamais muter la partie.
 * Le navigateur reste maître de l'ordonnancement des cœurs et de la fréquence.
 */
const abandon = () => new DOMException('Calcul IA annulé', 'AbortError');
export const rpgInstantaneIA = duel => JSON.stringify(duel);
export const rpgInstantaneIAToujoursValide = (duel, instantane) => rpgInstantaneIA(duel) === instantane;

export function creerClientIAWorker({
  creerWorker = () => new Worker(new URL('./rpgIA.worker.js', import.meta.url), { type: 'module' }),
  secours = async (demande, active) => {
    const { calculerDecisionIA } = await import('./rpgIAWorkerTasks.js');
    if (!active()) throw abandon();
    return calculerDecisionIA(demande);
  },
  delaiMax = 30000,
} = {}) {
  let worker = null;
  let indisponible = false;
  let numero = 0;
  let attente = null;
  const arreterWorker = () => { worker?.terminate(); worker = null; };
  const annuler = () => {
    if (!attente) return;
    const courante = attente;
    arreterWorker(); // Ne pas laisser un calcul obsolète bloquer le suivant.
    courante.finir();
    courante.rejeter(abandon());
  };
  return {
    annuler,
    detruire() { annuler(); arreterWorker(); },
    calculer(type, instantane, { signal, graine = Math.floor(Math.random() * 4294967296) } = {}) {
      annuler();
      if (signal?.aborted) return Promise.reject(abandon());
      const demande = { id: ++numero, type, instantane, graine };
      return new Promise((resoudre, rejeter) => {
        let timer;
        let repliEnCours = false;
        const finir = () => {
          clearTimeout(timer);
          signal?.removeEventListener('abort', annuler);
          if (attente?.id === demande.id) attente = null;
        };
        const active = () => attente?.id === demande.id && !signal?.aborted;
        const repli = async () => {
          if (!active() || repliEnCours) return;
          repliEnCours = true;
          indisponible = true;
          arreterWorker();
          clearTimeout(timer);
          try {
            // Import asynchrone, puis mêmes sélecteurs et même graine.
            const valeur = await secours(demande, active);
            if (active()) { finir(); resoudre(valeur); }
          } catch (erreur) { if (active()) { finir(); rejeter(erreur); } }
        };
        attente = { id: demande.id, finir, rejeter };
        signal?.addEventListener('abort', annuler, { once: true });
        if (indisponible) { void repli(); return; }
        try {
          if (!worker) worker = creerWorker();
          worker.onmessage = ({ data }) => {
            if (!active() || data?.id !== demande.id) return;
            if (!data.ok) { void repli(); return; }
            finir(); resoudre(data.valeur);
          };
          worker.onerror = event => { event?.preventDefault?.(); void repli(); };
          worker.onmessageerror = () => { void repli(); };
          timer = setTimeout(repli, delaiMax);
          worker.postMessage(demande);
        } catch { void repli(); }
      });
    },
  };
}
