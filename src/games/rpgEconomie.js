/** Or d'un sacrifice volontaire : coût imprimé, sans bonus de l'équipement.
 * Les sites restent à une pièce ; les coûts de jeu (ex. Ascension) ne
 * rapportent rien, car ils n'utilisent pas la commande volontaire. */
export function rpgOrSacrifice(carte) {
  if (carte?.kind === 'site') return 1;
  const cout = Math.max(0, Number(carte?.cost) || 0);
  return cout >= 7 ? 3 : cout >= 5 ? 2 : 1;
}
