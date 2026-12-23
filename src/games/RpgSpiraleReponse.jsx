import './rpg-spirale-reponse.css';

/** Une spirale bleue en relief, distincte de l'éclair des effets activés. */
export default function RpgSpiraleReponse() {
  const trace = 'M20.8 13.7c-.7 5-4.8 7.5-9.4 6.8C6.4 19.8 3 16.5 3.4 12 3.8 7.7 7.5 4.6 12 4.6c3.9 0 6.6 2.5 6.6 5.7 0 2.8-2.1 4.9-4.9 4.9-2.5 0-4.1-1.5-4.1-3.4 0-1.6 1.2-2.7 2.6-2.7 1.2 0 1.9.7 1.9 1.6';
  return (
    <svg className="rpg-spirale-reponse" viewBox=".9 1.7 22.9 22.9" aria-hidden="true" focusable="false">
      {/* Tranche décalée, bord sombre, face bleue et arête éclairée. */}
      <path d={trace} transform="translate(.5 1.1)" fill="none" stroke="#063047" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d={trace} fill="none" stroke="#064360" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d={trace} fill="none" stroke="#0a9fdb" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d={trace} transform="translate(-.35 -.55)" fill="none" stroke="#b5f4ff" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.3 14.7c1.2 3.3 4.4 5 7.7 5.2m5.7-7.3c-.7 1.4-2.1 2.1-3.7 2.1" fill="none" stroke="#0674aa" strokeWidth=".8" strokeLinecap="round" />
    </svg>
  );
}
