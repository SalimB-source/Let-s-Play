/** Les réponses à une annonce et à une attaque partagent leur présentation.
 * `activation` est leur conteneur technique, pas une activation ordinaire.
 * Sans import du moteur : utilisable sur la fiche, l'aperçu et les plateaux. */
export function rpgEstEffetReponse(carte) {
  return Boolean(carte?.activation && (carte.activation.reponseAttaque
    || carte.activation.effet?.type === 'contresort'));
}
