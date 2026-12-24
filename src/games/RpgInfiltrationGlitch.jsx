// Infiltration : la carte devient un hologramme qui « glitch ».
// Elle reste translucide (la table transparaît), traversée de lignes de
// balayage, et par salves irrégulières l'illustration se décale en tranches
// avec une aberration chromatique cyan / magenta et quelques pixels morts.
// Les copies de l'illustration reprennent exactement le cadrage de
// `.rpg-card__img` (plein cadre, `object-fit: cover`) pour rester alignées.
const TRANCHES = [1, 2, 3, 4];

export default function RpgInfiltrationGlitch({ src }) {
  return (
    <span className="rpg-card__glitch" aria-hidden="true">
      {src && <>
        <span className="rpg-card__glitch-rgb rpg-card__glitch-rgb--cyan"><img src={src} alt="" /></span>
        <span className="rpg-card__glitch-rgb rpg-card__glitch-rgb--magenta"><img src={src} alt="" /></span>
        {TRANCHES.map((n) => (
          <span key={n} className={`rpg-card__glitch-tranche rpg-card__glitch-tranche--${n}`}><img src={src} alt="" /></span>
        ))}
      </>}
      <span className="rpg-card__glitch-lignes" />
      <span className="rpg-card__glitch-balayage" />
      <span className="rpg-card__glitch-pixels" />
    </span>
  );
}
