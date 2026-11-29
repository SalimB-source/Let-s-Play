/** Compatibilité des anciennes parties : le mal d'invocation ne grise plus
 * la créature et ne bloque pas ses attaques. L'attente des capacités activées
 * utilise séparément le marqueur historique ci-dessous. */
export const rpgSouffreMalInvocation = () => false;

/** Une nouvelle présence ne peut activer sa capacité avant le début du
 * prochain tour de son contrôleur, même avec Rapidité. Ce marqueur est aussi
 * conservé dans les sauvegardes et remis à zéro au début du tour du camp. */
export const rpgActivationAttendProchainTour = (entite) => Boolean(entite && !entite.site && entite.kind !== 'site' && entite.malInvocation);
