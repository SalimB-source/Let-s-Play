import './rpg-signatures-activation.css';

/** Signatures centrées sur la destination, jamais sur le porteur.
 * Les chiffres des PV, le retour de carte et les règles restent à leurs calques. */
export default function RpgSignatureActivation({ tir, moba = false }) {
  const type = tir.variante;
  const element = ['braise', 'eau', 'neige', 'sable', 'tenebres'].includes(tir.elementVisuel) ? tir.elementVisuel : null;
  return <span className={`rpg-signature-activation rpg-signature-activation--${type}${type === 'contre' && element ? ` rpg-signature-activation--element-${element}` : ''}`}
    data-signature-activation={type} data-moba-projectile={moba ? type : undefined} aria-hidden="true"
    style={{ left: tir.x + tir.dx, top: tir.y + tir.dy }}>
    <span className="rpg-signature-activation__halo" />
    <span className="rpg-signature-activation__anneau" />
    {type === 'contre' ? <>
      <svg className="rpg-signature-activation__contre" viewBox="0 0 100 100">
        <g className="rpg-signature-activation__sceau-gauche"><path d="M48 10a40 40 0 0 0 0 80L42 64l12-17-15-15z" /><path d="m28 30 44 40" /></g>
        <g className="rpg-signature-activation__sceau-droite"><path d="M52 10a40 40 0 0 1 0 80L46 64l12-17-15-15z" /><path d="M72 30 28 70" /></g>
        <path className="rpg-signature-activation__fissure" d="m50 9-10 23 16 15-12 17 7 27" />
      </svg>
      {Array.from({ length: 6 }, (_, i) => <i key={i} className="rpg-signature-activation__fragment" style={{ '--angle': `${i * 60}deg` }} />)}
    </> : type === 'portail-jeton' ? <>
      <span className="rpg-signature-activation__portail" />
      <span className="rpg-signature-activation__colonne" />
      {Array.from({ length: 8 }, (_, i) => <i key={i} className="rpg-signature-activation__etincelle" style={{ '--i': i, '--angle': `${i * 45}deg` }} />)}
    </> : ['bonus-stats', 'malus-stats'].includes(type) ? <>
      {type === 'bonus-stats' ? <span className="rpg-signature-activation__runes">
        {['ᛉ', 'ᛞ', 'ᛟ', 'ᛇ'].map((rune, i) => <i key={i} style={{ '--angle': `${i * 90}deg` }}>{rune}</i>)}
      </span> : <span className="rpg-signature-activation__liens">
        {[0, 1, 2].map(i => <i key={i} style={{ '--i': i }} />)}
      </span>}
      <span className="rpg-signature-activation__variation">
        {['atk', 'def'].filter(cle => tir.variation?.[cle]).map(cle => <b key={cle}>{tir.variation[cle] > 0 ? '+' : '−'}{Math.abs(tir.variation[cle])} {cle === 'atk' ? 'ATQ' : 'DEF'}</b>)}
      </span>
    </> : type === 'renvoi' ? <>
      {[0, 1, 2].map(i => <span key={i} className="rpg-signature-activation__spirale" style={{ '--i': i }} />)}
      {Array.from({ length: 8 }, (_, i) => <i key={i} className="rpg-signature-activation__goutte" style={{ '--i': i, '--angle': `${i * 45}deg` }} />)}
    </> : type === 'reanimation' ? <>
      <span className="rpg-signature-activation__carte">
        {[0, 1, 2, 3].map(i => <i key={i} style={{ '--i': i }} />)}
      </span>
      {[0, 1, 2].map(i => <span key={i} className="rpg-signature-activation__brume" style={{ '--i': i }} />)}
      <svg className="rpg-signature-activation__sceau" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" /><path d="m50 10 35 60H15zm0 80L15 30h70z" />
      </svg>
    </> : <>
      {Array.from({ length: 8 }, (_, i) => <i key={i} className={`rpg-signature-activation__lumiere${i % 3 === 0 ? ' is-croix' : ''}`}
        style={{ '--i': i, '--x': `${(i - 3.5) * 11}px` }} />)}
      <svg className="rpg-signature-activation__feuille" viewBox="0 0 40 40"><path d="M8 32C1 9 22 6 34 5c-1 15-3 29-22 25M8 32 29 11" /></svg>
    </>}
  </span>;
}
