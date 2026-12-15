/**
 * Interrupteurs d'activation des pages du site (feature flags).
 *
 * Passer un interrupteur à `false` cache la page sans supprimer son code :
 * son lien disparaît du menu principal et du pied de page, et ses routes
 * redirigent vers l'accueil. Remettre `true` suffit à la réactiver à
 * l'identique — aucun autre fichier à modifier.
 */

/**
 * Vitrine « Jeux » (`/jeu` et ses alias `/jeux`, `/jeux-video`,
 * `/lets-play`) : elle présente Le Sablier, jouable dans le navigateur.
 */
export const PAGE_JEUX_ACTIVEE = true;
