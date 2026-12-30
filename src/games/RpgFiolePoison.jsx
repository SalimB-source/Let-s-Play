import './rpg-fiole-poison.css';

/** Une fiole de poison en relief : la créature est empoisonnée. */
export default function RpgFiolePoison({ degradation = false }) {
  const fiole = 'M8.6 2.2h6.8v3h-1.1v3.6c3.6 1 6.1 3.8 6.1 7 0 3.7-3.7 6.4-8.4 6.4s-8.4-2.7-8.4-6.4c0-3.2 2.5-6 6.1-7V5.2H8.6Z';
  return (
    <svg className={`rpg-fiole-poison${degradation ? ' rpg-fiole-degradation' : ''}`} data-fiole={degradation ? 'degradation' : 'poison'} viewBox=".8 1.3 22.9 22.9" aria-hidden="true" focusable="false">
      {/* Tranche décalée, verre, liquide et son ombre, bouchon, puis bulles. */}
      <path d={fiole} transform="translate(.4 1.2)" fill={degradation ? '#401317' : '#16301a'} stroke={degradation ? '#200609' : '#07140a'} strokeWidth="1.6" strokeLinejoin="round" />
      <path d={fiole} fill={degradation ? '#f4dedf' : '#e2f3df'} stroke={degradation ? '#401014' : '#122a14'} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M4.7 14.6c2.4-1.3 4.6 1 7.3 0s5-.9 7.3 0c.9 4-2.7 6.7-7.3 6.7s-8.2-2.7-7.3-6.7Z" fill={degradation ? '#e43345' : '#6fd31f'} />
      <path d="M5.2 17.6c1.4 2.2 4 3.1 6.8 3.1s5.4-.9 6.8-3.1c-.7 2.5-3.5 3.8-6.8 3.8s-6.1-1.3-6.8-3.8Z" fill={degradation ? '#a91527' : '#3c8f10'} />
      <path d="M8.6 2.2h6.8v3H8.6Z" fill="#a9713a" stroke={degradation ? '#401014' : '#122a14'} strokeWidth="1.1" />
      <circle cx="9" cy="17.4" r="1.4" fill={degradation ? '#ffb3bb' : '#d8ff8a'} />
      <circle cx="14.4" cy="18.4" r="1" fill={degradation ? '#ffb3bb' : '#d8ff8a'} />
      <circle cx="13.2" cy="12" r="1" fill={degradation ? '#e43345' : '#6fd31f'} />
    </svg>
  );
}
