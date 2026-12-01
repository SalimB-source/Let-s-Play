import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TableCard } from '../src/games/RpgDuelPage.jsx';
import RpgReponsesSurPlateau from '../src/games/RpgReponsesSurPlateau.jsx';
import '../src/styles.css';

function Fixture() {
  const surfaceRef = useRef(null);
  const [clics, setClics] = useState(0);
  const commune = { ready: true, malInvocation: false, atk: 3, def: 8, pv: 8, pvMax: 8 };
  const deux = { ...commune, id: 'large2', carteId: 'jarl-au-marteau-de-guerre', name: 'Jarl', largeurCases: 2, emplacement: 0 };
  const trois = { ...commune, id: 'large3', carteId: 'jarl-du-dernier-rempart', name: 'Jarl du dernier rempart', largeurCases: 3, emplacement: 0, arme: { carteId: 'sabre-maudit' } };
  const reponse = { ...commune, id: 'reponse', carteId: 'garde-du-voile', name: 'Garde du voile', largeurCases: 1, emplacement: 3 };
  return <div className="rpg-battle" data-mode-mana="essai" style={{ height: '100vh' }}>
    <div className="card-table" ref={surfaceRef} style={{ position: 'relative', width: '100%', height: '100%' }}>
      {[deux, trois].map((e, index) => <div key={e.id} className="card-row card-row--equipe" data-lignes="true" style={{ '--essai-colonne': '110px', width: '650px', height: '180px', position: 'absolute', top: index ? '440px' : '120px', left: '300px', margin: 0, display: 'grid', gridTemplateColumns: 'repeat(4, 110px)', columnGap: '20px' }}>
        <TableCard entite={e} cote="joueur" caseEssai={1} onClick={() => {}} />
        {e === deux && <TableCard entite={reponse} cote="joueur" caseEssai={4} onClick={() => {}} />}
      </div>)}
      <RpgReponsesSurPlateau surfaceRef={surfaceRef} entites={[deux]} onActiver={() => setClics(n => n + 1)} />
      <output data-clics>{clics}</output>
    </div>
  </div>;
}
createRoot(document.getElementById('root')).render(<Fixture />);
