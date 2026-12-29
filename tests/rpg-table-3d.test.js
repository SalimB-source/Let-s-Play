import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { RPG_PLATEAUX, plateauParId } from '../src/games/rpgPlateaux.js';
import {
  RPG_TABLE_3D_KEY,
  RPG_TABLE_SCENE_THEMES,
  particleAt,
  particleLayout,
  plateauxSansDecor3d,
  readRpgTable3dPref,
  tableSceneBudget,
  tableSceneTheme,
  writeRpgTable3dPref,
} from '../src/games/rpgTableSceneThemes.js';
import { existsSync, readFileSync } from 'node:fs';
import { abyssTerrainHeightAt, buildAbyssTerrainGeometry, buildModeledTerrainGeometry, buildTableGeometry, buildTableBaseGeometry, buildTipazaEdgeMasonry, buildTipazaStoneTexture, buildTipazaOcean, buildTipazaSeabed, buildTipazaSeabedTexture, buildTipazaPavingGeometry, coverTransform, rimHeight, tableCameraPosition, tableObjectTransform, tileableNoise } from '../src/games/rpgTableScene.js';
import { RPG_TABLE_OBJECT_KINDS, createTableObject, disposeTableObject, updateTableObject } from '../src/games/rpgTableObjects.js';
import { tablePlaqueFile } from '../src/games/rpgTableSceneThemes.js';
import { RPG_DECORS_ANIMES } from '../src/games/rpgDecorsAnimes.js';
import { ASTROLABE_CRAN, angleAnneau } from '../src/games/rpgAstrolabeVivant.js';
import { directionMer, balancementNavire, NAVIRE_ECART } from '../src/games/rpgMerPeinte.js';
import { CORBEAUX_PASSAGE, CORBEAUX_TOUR, CORBEAUX_VOL } from '../src/games/rpgCorbeauxVivants.js';
import { LICE_CYCLE, LICE_TOUR } from '../src/games/rpgLiceVivante.js';
import { NAVIRE_DEBATTEMENT, courseNavire, decalagePont, porterCreatures } from '../src/games/rpgCreaturesNavire.js';

test('Tipaza garde les colonnes et ruines périphériques sans pavage superposé', () => {
  const geometry = buildTipazaPavingGeometry(10, 6);
  const uv = geometry.attributes.uv;
  let minU = 1, maxU = 0, minV = 1, maxV = 0;
  for (let i = 0; i < uv.count; i += 1) {
    minU = Math.min(minU, uv.getX(i));
    maxU = Math.max(maxU, uv.getX(i));
    minV = Math.min(minV, uv.getY(i));
    maxV = Math.max(maxV, uv.getY(i));
  }
  assert.ok(minU >= 0.01 && maxU <= 0.99, 'le pavage agrandi conserve une marge périphérique pour les piliers');
  assert.ok(minV > 0.05 && maxV < 0.95, 'le champ de jeu reste compact et laisse des marges aux extrémités');
  assert.ok(maxU - minU < 0.86 && maxV - minV < 0.88, 'la surface jouable ne déborde plus sur les marges du plateau');
  let topMin = Infinity, topMax = -Infinity, bottomMin = Infinity, bottomMax = -Infinity;
  let centreMin = Infinity, centreMax = -Infinity;
  for (let i = 0; i < uv.count; i += 1) {
    const u = uv.getX(i), v = uv.getY(i);
    if (v < 0.18) {
      topMin = Math.min(topMin, u);
      topMax = Math.max(topMax, u);
    } else if (v > 0.82) {
      bottomMin = Math.min(bottomMin, u);
      bottomMax = Math.max(bottomMax, u);
    }
    if (v > 0.4 && v < 0.6) {
      centreMin = Math.min(centreMin, u);
      centreMax = Math.max(centreMax, u);
    }
  }
  const centreWidth = centreMax - centreMin;
  assert.ok(topMax - topMin < centreWidth && bottomMax - bottomMin < centreWidth,
    'les deux extrémités sont resserrées et la zone garde une silhouette non rectangulaire');
  const z = geometry.attributes.position;
  let minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < z.count; i += 1) { minZ = Math.min(minZ, z.getZ(i)); maxZ = Math.max(maxZ, z.getZ(i)); }
  assert.ok(maxZ - minZ >= 0.055, 'les dalles possèdent une épaisseur 3D réelle');
  geometry.dispose();
});

test('Tipaza sans WebGL montre simplement sa peinture, qui contient déjà la mer', () => {
  const css = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  assert.ok(!css.includes('data-table-3d="ruines-de-tipaza"][data-renderer="fallback"]'),
    'aucun faux bandeau d’eau par-dessus la peinture');
});

test('Tipaza conserve la peinture originale au centre et ne fait plus défiler les textures', () => {
  const sceneSource = readFileSync(new URL('../src/games/rpgTableScene.js', import.meta.url), 'utf8');
  assert.match(sceneSource, /hasTipazaPaving \? buildTipazaPavingGeometry\(width, height\)/, 'le centre utilise le pavage 3D agrandi');
  assert.match(sceneSource, /bumpMap: hasTipazaPaving \? \(tipazaPavingBumpTexture = createTipazaPavingBumpTexture\(\)\)/, 'le relief du pavage utilise une texture dédiée');
  assert.match(sceneSource, /if \(overlay && !hasTipazaPaving\)/,
    'les ombres nuageuses de Tipaza restent fixes et ne créent plus de bande mobile');
});

test('Tipaza possède une nappe d’eau au-dessus des marges, avec le centre du terrain dégagé', () => {
  const ocean = buildTipazaOcean(10, 6);
  const bounds = new THREE.Box3().setFromObject(ocean);
  assert.ok(bounds.max.x > 7 && bounds.min.x < -7, 'la mer déborde largement sur les côtés');
  assert.ok(bounds.max.y > 4 && bounds.min.y < -4, 'la mer déborde au-delà des extrémités');
  assert.ok(ocean.position.z > 0.14, 'la surface passe au-dessus du rebord pour masquer la marge brune et immerger les bases des piliers');
  assert.equal(ocean.geometry.attributes.position.count, 97 * 97, 'la surface conserve une géométrie régulière sans ondulation verticale parasite');
  assert.ok(ocean.material.opacity > 0.5 && ocean.material.opacity < 0.65, 'l’eau possède une couleur plus dense tout en laissant voir le fond marin');
  assert.ok(ocean.material.roughness <= 0.2 && ocean.material.metalness < 0.15, 'la surface produit des reflets brillants et naturels');
  assert.ok(ocean.material.clearcoat >= 0.5, 'le vernis conserve des reflets contrôlés à la surface');
  const mask = ocean.material.alphaMap.image.data;
  const size = ocean.material.alphaMap.image.width;
  const center = (Math.floor(size / 2) * size + Math.floor(size / 2)) * 4;
  const outer = (Math.floor(size / 2) * size + size - 2) * 4;
  assert.ok(mask[center + 1] < 20, 'le centre reste transparent pour ne pas recouvrir le terrain jouable');
  const verticalClear = (Math.floor(size * 0.08) * size + Math.floor(size / 2)) * 4;
  assert.ok(mask[verticalClear + 1] > 200, 'la mer recouvre les marges au-delà des deux extrémités verticales');
  const horizontalClear = (Math.floor(size / 2) * size + Math.floor(size * 0.2)) * 4;
  assert.ok(mask[horizontalClear + 1] < 20, 'la mer ne recouvre pas les dalles sur les deux côtés du champ');
  assert.ok(ocean.material.normalMap, 'la surface possède une normale animable pour les vagues et les reflets');
  assert.ok(ocean.material.envMapIntensity > 2.5 && ocean.material.roughness < 0.08, 'les reflets physiques sont nets et visibles');
  assert.ok(ocean.material.normalScale.x > 0.3 && ocean.material.specularIntensity === 1,
    'les vagues et les reflets spéculaires ont une intensité visible');
  assert.ok(mask[outer + 1] > 220, 'les bords sont couverts par la nappe d’eau');
  const seabed = buildTipazaSeabed(10, 6);
  assert.ok(seabed.position.z < ocean.position.z, 'le fond marin se trouve sous la surface');
  assert.ok(seabed.material.map && seabed.material.alphaMap, 'le fond marin possède une texture et le même masque de bord');
  const seabedTexture = buildTipazaSeabedTexture(64);
  assert.ok(new Set(seabedTexture.image.data.filter((_, i) => i % 4 === 0)).size > 20, 'le fond marin présente des variations de couleur');
  seabedTexture.dispose();
  seabed.geometry.dispose(); seabed.material.map.dispose(); seabed.material.alphaMap.dispose(); seabed.material.dispose();
  ocean.geometry.dispose();
  ocean.material.alphaMap.dispose();
  ocean.material.normalMap.dispose();
  ocean.material.dispose();
});

test('les Îles Célestes ont leur relief modelé et une aurore qui ondule sur la glace', () => {
  const theme = tableSceneTheme('iles-celestes');
  assert.deepEqual(theme.objets, [], 'la peinture porte tout le décor');
  assert.deepEqual(theme.reliefs, [], 'aucun volume posé par-dessus la peinture');
  assert.equal(theme.cameraFixe, true);
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  const { aurore } = RPG_DECORS_ANIMES['iles-celestes'];
  assert.equal(aurore.cieux.length, 2, 'le vide borde l’île à gauche et à droite');
  assert.ok(aurore.sapins.every(([x]) => x < 340 || x > 890), 'les sapins restent sur les rives');
  assert.equal(aurore.lanternes.length, theme.lights.length, 'une lumière 3D par lanterne peinte');
  const source = readFileSync(new URL('../src/games/rpgAuroreVivante.js', import.meta.url), 'utf8');
  assert.match(source, /auroreRideau/);
  assert.match(source, /animer\(temps\)/);
});

test('le Désert de Verre a son relief modelé, ses coulées et sa rose qui se décharge', () => {
  const theme = tableSceneTheme('desert-de-verre');
  assert.deepEqual(theme.objets, [], 'la peinture porte tout le décor');
  assert.deepEqual(theme.reliefs, [], 'aucun volume posé par-dessus la peinture');
  assert.equal(theme.cameraFixe, true);
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  const { verre } = RPG_DECORS_ANIMES['desert-de-verre'];
  assert.deepEqual(verre.rose.slice(0, 2), [600, 400], 'la rose est centrée sur la table');
  assert.equal(verre.coulees.length, 2, 'une coulée de verre en fusion par bord');
  assert.ok(verre.cristaux.every(([x]) => x < 340 || x > 860), 'les cristaux restent sur les rives');
  const source = readFileSync(new URL('../src/games/rpgVerreVivant.js', import.meta.url), 'utf8');
  assert.match(source, /VERRE_DECHARGE/);
  assert.match(source, /animer\(temps\)/);
});

const PLATEAUX_SANS_RELIEFS = Object.freeze(['table-des-heures', 'palais-du-pharaon', 'necropole-des-dalles', 'navire-pirate', 'ruines-de-tipaza', 'abysses-phosphorescentes', 'iles-celestes', 'desert-de-verre', 'place-du-souk', 'cour-de-l-empereur', 'sablier-renverse', 'village-viking', 'erg-du-sahara', 'caravane-de-gourara', 'fosse-de-l-oubliee', 'cimetiere-des-noms-effaces', 'cour-du-fleau', 'cercle-des-corbeaux', 'champ-de-bataille-viking', 'plaines-de-yotei', 'galaxie-des-heures', 'sylve-des-anciens', 'predateurs-de-la-canopee', 'colosses-du-sous-bois']);

test('chaque plateau possède des reliefs adaptés à son décor, sur les bordures', () => {
  for (const [id, theme] of Object.entries(RPG_TABLE_SCENE_THEMES)) {
    // Plateaux dont le volume vient de la peinture ou du terrain modelé : aucun objet 3D ne s'y ajoute.
    if (PLATEAUX_SANS_RELIEFS.includes(id)) {
      assert.deepEqual(theme.reliefs, [], `${id} : aucun volume 3D ne se superpose à l'illustration`);
      continue;
    }
    assert.ok(theme.reliefs.length >= 2, `${id} : au moins deux volumes décoratifs`);
    for (const relief of theme.reliefs) {
      assert.ok(RPG_TABLE_OBJECT_KINDS.includes(relief.kind), `${id} : genre ${relief.kind} connu`);
      assert.ok(relief.size >= 0.05 && relief.size <= 0.3, `${id}/${relief.kind} : taille contenue`);
      assert.ok(relief.u <= 0.2 || relief.u >= 0.8 || relief.v <= 0.1 || relief.v >= 0.9,
        `${id}/${relief.kind} : le relief reste en bordure`);
    }
  }
});

test('la Cour de l’Empereur a son relief modelé et anime eau, carpes, feuillages et lanternes', () => {
  const plateau = plateauParId('cour-de-l-empereur');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.objets, []);
  assert.deepEqual(theme.reliefs, [], 'aucun volume posé par-dessus la peinture');
  assert.equal(theme.plaque, null);
  assert.equal(theme.cameraFixe, true);
  assert.equal(tablePlaqueFile(plateau), plateau.fichier);
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  const { cour } = RPG_DECORS_ANIMES[plateau.id];
  assert.deepEqual(cour.sceau.slice(0, 2), [600, 400], 'le chrysanthème est centré sur la table');
  assert.equal(cour.ruisseaux.length, 2, 'un ruisseau par bord');
  assert.ok(cour.carpes.every(({ bassin: [x] }) => x < 130 || x > 1070), 'les carpes restent dans les ruisseaux');
  assert.ok(cour.arbres.every(([x, , rx]) => x + rx < 340 || x - rx > 860), 'les feuillages laissent les dalles libres');
  assert.match(readFileSync(new URL('../src/games/rpgCourVivante.js', import.meta.url), 'utf8'), /animer\(temps\)/);
  const feuille = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  assert.match(feuille, /\.card-table--plateau-cour-de-l-empereur::before[\s\S]*?transform:\s*scale\(1\)/,
    'le fond CSS de repli garde le même zoom que WebGL');
  // Les pétales de cerisier tombent en dérivant, comme la neige du fjord.
  const petals = theme.particles;
  assert.ok(petals.vy < 0, 'les pétales descendent');
  assert.ok(petals.vx > 0, 'le vent les pousse vers la droite');
  const item = particleLayout(petals, 1, 3)[0];
  assert.ok(particleAt(petals, item, 3).y < item.y, 'la chute se voit');
  // Le clair de lune peint vient d'en haut à gauche : la lumière 3D aussi.
  assert.ok(theme.keyDirection[0] < 0 && theme.keyDirection[1] > 0, 'clair de lune');
});

test('le Sablier renversé a son relief modelé et anime sable, engrenages, gemmes et lampes', () => {
  const plateau = plateauParId('sablier-renverse');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.objets, []);
  assert.deepEqual(theme.reliefs, [], 'aucun volume posé par-dessus la peinture');
  assert.equal(theme.cameraFixe, true);
  assert.equal(tablePlaqueFile(plateau), plateau.fichier);
  const { sablier } = RPG_DECORS_ANIMES[plateau.id];
  for (const fichier of [theme.terrainModele.fichier, sablier.imageRoue]) {
    assert.ok(existsSync(new URL(`../public/${fichier}`, import.meta.url)), `${fichier} est livré`);
  }
  assert.equal(sablier.rivieres.length, 2, 'une rivière de sable par bord');
  assert.ok(sablier.axes.every((axe) => axe.length === 17 && axe.every((x) => x < 230 || x > 950)), 'le sable reste aux bords');
  assert.equal(sablier.roues.length, 3);
  assert.ok(sablier.roues.every(({ x, r, vitesse }) => (x + r < 340 || x - r > 860) && Math.abs(vitesse) < 0.2), 'les roues tournent lentement, hors du centre');
  assert.ok(sablier.roues[1].vitesse * sablier.roues[2].vitesse < 0, 'les deux roues voisines tournent en sens inverse');
  assert.equal(sablier.gemmes.length, 6);
  assert.match(readFileSync(new URL('../src/games/rpgSablierVivant.js', import.meta.url), 'utf8'), /animer\(temps\)/);
  assert.ok(theme.particles.vy > 0, 'le sable remonte');
});

test('la Sylve des Anciens garde le cercle peint libre et ses lucioles aux marges', () => {
  const plateau = plateauParId('sylve-des-anciens');
  const theme = tableSceneTheme(plateau.id);
  const decor = RPG_DECORS_ANIMES[plateau.id];
  assert.deepEqual(theme.objets, [], 'la peinture porte tout le décor');
  assert.deepEqual(theme.reliefs, [], 'aucun volume ne recouvre la peinture');
  assert.equal(theme.plaque, null);
  assert.equal(tablePlaqueFile(plateau), plateau.fichier);
  assert.equal(theme.cameraFixe, true);
  assert.equal(theme.lights.length, 0, 'aucune lumière artificielle dans la clairière');
  assert.equal(theme.particles.count, 32, 'pollen léger dans le rayon de lumière');
  assert.equal(decor.type, 'sylve');
  assert.equal(decor.sylve.lucioles.length, 9);
  assert.ok(decor.sylve.lucioles.every(([x, y]) => x < 300 || x > 900 || y < 80 || y > 720),
    'les lucioles restent hors du cercle de pierre jouable');
});

test('la Canopée et le Sous-Bois gardent le centre libre sous leurs effets propres', () => {
  const cas = [
    ['predateurs-de-la-canopee', 'predateurs', '#e5a566'],
    ['colosses-du-sous-bois', 'caustiques', '#9debe1'],
  ];
  for (const [id, type, couleur] of cas) {
    const plateau = plateauParId(id);
    const theme = tableSceneTheme(id);
    assert.ok(plateau, `${id} : plateau connu`);
    assert.deepEqual(theme.objets, [], `${id} : aucun accessoire sur la peinture`);
    assert.deepEqual(theme.reliefs, [], `${id} : aucun volume ne couvre l'arène`);
    assert.equal(theme.cameraFixe, true, `${id} : la peinture garde son cadrage`);
    assert.equal(tablePlaqueFile(plateau), plateau.fichier);
    assert.ok(theme.particles.count > 0, `${id} : ambiance discrète`);
    assert.equal(RPG_DECORS_ANIMES[id].type, type);
  }
  assert.equal(tableSceneTheme('predateurs-de-la-canopee').particles.color, cas[0][2]);
  assert.equal(tableSceneTheme('colosses-du-sous-bois').particles.color, cas[1][2]);
});

test('le village viking a son relief modelé et anime eau, glaçons, braseros, fumée et drakkar', () => {
  const plateau = plateauParId('village-viking');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.objets, []);
  assert.deepEqual(theme.reliefs, [], 'aucun volume posé par-dessus la peinture');
  assert.equal(theme.plaque, null);
  assert.equal(theme.cameraFixe, true);
  assert.equal(tablePlaqueFile(plateau), plateau.fichier);
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  assert.equal(theme.lights.length, 4, 'une lumière par brasero');
  assert.ok(theme.lights.every((lamp) => lamp.flicker > 0), 'chaque brasero vacille');
  assert.ok(theme.particles.vy < 0, 'la neige tombe sur la place du village');
  assert.ok(theme.particles.count >= 120, 'la neige profite du profil graphique renforcé');
  const { village } = RPG_DECORS_ANIMES[plateau.id];
  assert.equal(village.bras.length, 2, 'un bras de fjord par bord');
  assert.ok(village.axes.every((axe) => axe.length === 17 && axe.every((x) => x < 170 || x > 1030)), 'l’eau reste aux bords');
  assert.equal(village.braseros.length, 4);
  assert.equal(village.foyers.length, 2, 'un trou à fumée par toit');
  assert.match(readFileSync(new URL('../src/games/rpgVillageVivant.js', import.meta.url), 'utf8'), /animer\(temps\)/);
});

test('l’Erg du Sahara a son relief modelé et anime dunes, tentes, palmes, feux et soleil gravé', () => {
  const plateau = plateauParId('erg-du-sahara');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.reliefs, [], 'aucun volume posé par-dessus la peinture');
  assert.equal(theme.cameraFixe, true);
  assert.equal(tablePlaqueFile(plateau), plateau.fichier);
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  const { erg } = RPG_DECORS_ANIMES[plateau.id];
  assert.equal(erg.dunes.length, 4, 'une dune par coin');
  assert.equal(erg.tentes.length, 2);
  assert.equal(erg.feux.length, theme.lights.length, 'une lumière par feu de camp');
  assert.ok(erg.palmes.every(([x, , r]) => x + r < 400 || x - r > 800), 'les palmes laissent la place aux cartes');
  assert.equal(erg.gemmes.length, 8);
  assert.match(readFileSync(new URL('../src/games/rpgErgVivant.js', import.meta.url), 'utf8'), /animer\(temps\)/);
  assert.ok(theme.particles.vx > 0, 'le vent pousse le sable vers la droite');
});

test('la Caravane de Gourara a son relief modelé et anime l’eau, l’aiguille, les palmes, les lanternes et les ambres', async () => {
  const plateau = plateauParId('caravane-de-gourara');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.reliefs, [], 'aucun volume posé par-dessus la peinture');
  assert.equal(theme.cameraFixe, true);
  assert.equal(tablePlaqueFile(plateau), plateau.fichier);
  const { gourara } = RPG_DECORS_ANIMES[plateau.id];
  for (const fichier of [theme.terrainModele.fichier, gourara.imageAiguille]) {
    assert.ok(existsSync(new URL(`../public/${fichier}`, import.meta.url)), fichier);
  }
  assert.equal(gourara.eau.length, 2, 'un canal par bord');
  assert.equal(gourara.lanternes.length, theme.lights.length, 'une lumière par lanterne');
  assert.ok(gourara.palmes.every(([x, , r]) => x + r < 400 || x - r > 800), 'les palmes laissent la place aux cartes');
  assert.equal(gourara.ambres.length, 8);
  // L'aiguille hésite autour du cap peint, puis fait un tour sans saut.
  const { angleAiguille, GOURARA_AFFOLEMENT } = await import('../src/games/rpgGouraraVivant.js');
  for (let t = 0; t < GOURARA_AFFOLEMENT - 6; t += 0.1) assert.ok(Math.abs(angleAiguille(t)) < 0.17);
  for (let t = 0; t < GOURARA_AFFOLEMENT * 2; t += 0.02) {
    const pas = angleAiguille(t + 0.02) - angleAiguille(t);
    assert.ok(Math.abs(Math.atan2(Math.sin(pas), Math.cos(pas))) < 0.08, `saut à ${t.toFixed(2)} s`);
  }
});

test('la Fosse de l’Oubliée a son relief modelé et anime l’œil, la chaîne, l’eau, la brume et les lueurs', async () => {
  const plateau = plateauParId('fosse-de-l-oubliee');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.reliefs, [], 'aucun volume posé par-dessus la peinture');
  assert.equal(theme.cameraFixe, true);
  assert.equal(tablePlaqueFile(plateau), plateau.fichier);
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  const { fosse } = RPG_DECORS_ANIMES[plateau.id];
  assert.equal(fosse.canaux.length, 2, 'un canal par bord');
  assert.equal(fosse.cristaux.length, 8);
  assert.equal(fosse.bougies.length, 3);
  // L'œil dort la plupart du temps, regard au centre quand il est clos.
  const { ouvertureOeil, regardOeil, FOSSE_EVEIL } = await import('../src/games/rpgFosseVivante.js');
  let ouvert = 0, pas = 0;
  for (let t = 0; t < FOSSE_EVEIL; t += 0.05, pas += 1) {
    const o = ouvertureOeil(t);
    assert.ok(o >= 0 && o <= 1);
    assert.ok(Math.abs(regardOeil(t)) <= 1 + 1e-9);
    if (o > 0.5) ouvert += 1;
  }
  assert.ok(ouvert > 0 && ouvert / pas < 0.4, 'l’éveil reste rare');
  assert.equal(ouvertureOeil(0), 0);
  assert.ok(Math.abs(regardOeil(FOSSE_EVEIL - 0.01)) < 1e-9);
});

test('le Cimetière des noms effacés a son relief modelé et anime la lune, la brume, les lampes et les feux follets', async () => {
  const plateau = plateauParId('cimetiere-des-noms-effaces');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.reliefs, [], 'aucun volume posé par-dessus la peinture');
  assert.equal(theme.cameraFixe, true);
  assert.equal(tablePlaqueFile(plateau), plateau.fichier);
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  const { cimetiere } = RPG_DECORS_ANIMES[plateau.id];
  assert.equal(cimetiere.lampes.length, theme.lights.length, 'une lumière par lampe à huile');
  assert.equal(cimetiere.perles.length, 8);
  // L'errance d'un feu follet couvre moins de 60 unités autour de son centre.
  assert.ok(cimetiere.follets.every(([x]) => x + 60 < 400 || x - 60 > 800), 'les feux follets laissent la place aux cartes');
  const { phaseLune, CIMETIERE_LUNAISON } = await import('../src/games/rpgCimetiereVivant.js');
  assert.equal(phaseLune(0), -1, 'le croissant seul au départ');
  assert.ok(Math.abs(phaseLune(CIMETIERE_LUNAISON / 2) - 1) < 1e-9, 'pleine lune à mi-cycle');
});

test('la Cour du Fléau a son relief modelé et anime la lave, l’éclipse, les bannières et les braises', () => {
  const plateau = plateauParId('cour-du-fleau');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.reliefs, [], 'aucun volume posé par-dessus la peinture');
  assert.equal(theme.cameraFixe, true);
  assert.equal(tablePlaqueFile(plateau), plateau.fichier);
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  const { fleau } = RPG_DECORS_ANIMES[plateau.id];
  assert.equal(fleau.braseros.length, theme.lights.length, 'une lumière par brasero');
  assert.equal(fleau.grenats.length, 8);
  assert.ok(fleau.tranchees.every(([gauche, droite]) => droite < 200 || gauche > 1000), 'la lave reste au bord');
  assert.ok(fleau.bannieres.every(([x, , portee]) => (portee > 0 ? x + portee < 400 : x + portee > 800)), 'les bannières laissent la place aux cartes');
  assert.ok(theme.particles.vy > 0, 'les escarbilles montent');
});

test('le Cercle des corbeaux a son relief modelé et anime l’eau, les pierres de lune, les plumes et l’ombre', () => {
  const plateau = plateauParId('cercle-des-corbeaux');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.reliefs, [], 'aucun volume posé par-dessus la peinture');
  assert.equal(theme.cameraFixe, true);
  assert.equal(tablePlaqueFile(plateau), plateau.fichier);
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  const { corbeaux } = RPG_DECORS_ANIMES[plateau.id];
  const [cx, cy, rayon] = corbeaux.sceau;
  assert.equal(corbeaux.lunes.length, 8);
  assert.ok(corbeaux.lunes.every(([x, y]) => Math.abs(Math.hypot(x - cx, y - cy) - 194) < 6), 'les pierres de lune font le tour du sceau');
  assert.ok(corbeaux.plumes.every(([x, y]) => Math.hypot(x - cx, y - cy) > rayon), 'les plumes sont dans la neige');
  assert.equal(corbeaux.ruisseaux.length, 2);
  for (const contour of corbeaux.ruisseaux) {
    const xs = [...contour.matchAll(/(\d+) \d+/g)].map(([, x]) => Number(x));
    assert.ok(xs.every((x) => x < 200) || xs.every((x) => x > 980), 'l’eau reste au bord');
  }
  assert.ok(CORBEAUX_TOUR > 0.6 + 0.95 * 8 && CORBEAUX_PASSAGE + 6 < CORBEAUX_VOL, 'chaque cycle a le temps de finir');
  assert.ok(theme.lights.every(({ flicker }) => !flicker), 'aucune flamme : le brasero reste éteint');
  assert.ok(theme.particles.vy < 0, 'la neige tombe');
});

test('le Champ de bataille viking a son relief modelé et anime les herbes, les bannières et le Valknut', () => {
  const plateau = plateauParId('champ-de-bataille-viking');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.reliefs, [], 'aucun volume posé par-dessus la peinture');
  assert.equal(theme.cameraFixe, true);
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  const { lice } = RPG_DECORS_ANIMES[plateau.id];
  const [cx, cy] = lice.sceau;
  assert.equal(lice.ombons.length, 8);
  assert.ok(lice.ombons.every(([x, y]) => Math.abs(Math.hypot(x - cx, y - cy) - 193) < 6), 'les ombons font le tour du sceau');
  assert.equal(lice.herbes.length, 4);
  for (const contour of lice.herbes) {
    const xs = [...contour.matchAll(/(\d+) \d+/g)].map(([, x]) => Number(x));
    assert.ok(xs.every((x) => x <= 270) || xs.every((x) => x >= 870), 'l’herbe laisse la place aux cartes');
  }
  assert.ok(LICE_TOUR + 5 < LICE_CYCLE, 'le Valknut a le temps de s’éteindre');
});

test('la Place du Souk a son relief modelé et anime toiles, eau, lanternes et poussière', () => {
  const plateau = plateauParId('place-du-souk');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.objets, [], 'les étals restent peints aux bords');
  assert.equal(theme.plaque, null);
  assert.equal(tablePlaqueFile(plateau), 'plateau-place-du-souk-4k-v3.jpg');
  assert.equal(theme.cameraFixe, true);
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  const { souk } = RPG_DECORS_ANIMES['place-du-souk'];
  assert.deepEqual(souk.medaillon.slice(0, 2), [600, 400], 'le médaillon est centré sur la table');
  assert.equal(souk.toiles.length, 4, 'une toile par étal');
  assert.equal(souk.rigoles.length, 2, 'une rigole par bord');
  assert.ok(souk.toiles.flat().every(([x]) => x < 270 || x > 930), 'les toiles restent hors du centre');
  assert.match(readFileSync(new URL('../src/games/rpgSoukVivant.js', import.meta.url), 'utf8'), /animer\(temps\)/);
  assert.equal(theme.lights.length, 4, 'quatre lumières au plus, posées sur des lanternes peintes');
  assert.ok(theme.lights.every((lampe) => lampe.flicker > 0), 'les lanternes vacillent');
  assert.ok(theme.particles.count > 0 && theme.particles.vx > 0, 'la poussière dérive');
});

test('le Palais du Pharaon pose sa peinture sur un terrain modelé, caméra fixe', () => {
  const plateau = plateauParId('palais-du-pharaon');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.reliefs, [], 'le volume vient du terrain, pas d’objets ajoutés');
  assert.equal(tablePlaqueFile(plateau), 'plateau-palais-du-pharaon-dark-fantasy-v1.jpg');
  assert.ok(existsSync(new URL(`../public/${plateau.fichier}`, import.meta.url)));
  assert.equal(theme.peintureFixe, undefined, 'la scène 3D est active');
  assert.equal(theme.cameraFixe, true, 'le fond ne subit aucun mouvement de caméra');
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)), 'la carte de hauteurs est livrée');
  assert.ok(theme.terrainModele.bas < 0 && theme.terrainModele.haut > 0, 'canaux en creux, socles en relief');
  assert.equal(theme.lights.length, 2, 'les deux braseros éclairent les pierres');
  assert.ok(theme.lights.every((lamp) => lamp.flicker > 0 && lamp.flicker < 0.6), 'leur lumière vacille sans s’éteindre');
  assert.ok(theme.lights.every((lamp) => lamp.jitter > 0 && lamp.jitter <= 0.03), 'le foyer tremble autour de la braise, sans quitter le brasero');
  assert.equal(theme.particles, null, 'aucune poussière ajoutée');
  assert.equal(theme.overlay, null, 'aucun voile animé sur l’architecture');
});

test('la Nécropole des dalles est en relief, sans volume posé sur la peinture', () => {
  const theme = tableSceneTheme('necropole-des-dalles');
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)), 'la carte de hauteurs est livrée');
  assert.ok(theme.terrainModele.bas < 0, 'la berge descend vers le Nil');
  assert.ok(theme.terrainModele.haut > 0.05, 'les pyramides s’élèvent');
  assert.deepEqual(theme.reliefs, [], 'plus de dunes ni de colonnes flottantes');
  assert.ok(theme.particles, 'la poussière du désert reste en suspension');
});

test('le terrain modelé suit le cadrage cover de la peinture', () => {
  const heightMap = { width: 2, height: 1, data: new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]) };
  const geometry = buildModeledTerrainGeometry(3, 2, heightMap, coverTransform(1.5, 1.5), { bas: -0.1, haut: 0.2 });
  geometry.computeBoundingBox();
  assert.ok(geometry.boundingBox.min.z < 0, 'le creux descend sous la table');
  assert.ok(geometry.boundingBox.max.z > 0.5, 'le relief monte vers la caméra');
  geometry.dispose();
});

test('le navire pirate vertical a son relief modelé, ses fanaux et une caméra calée sur la mer animée', () => {
  const plateau = plateauParId('navire-pirate');
  const theme = tableSceneTheme(plateau.id);
  assert.deepEqual(theme.objets, []);
  assert.deepEqual(theme.reliefs, [], 'aucun bloc posé sur les canons peints');
  assert.equal(tablePlaqueFile(plateau), 'plateau-navire-pirate-4k-v3.jpg');
  assert.equal(theme.terrainModele.fichier, 'plateau-navire-pirate-relief.png');
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  assert.ok(theme.terrainModele.bas < 0 && theme.terrainModele.haut > 0.05, 'mer en creux, bastingages en relief');
  assert.equal(theme.cameraFixe, true, 'la mer animée reste calée sur la peinture');
  assert.equal(theme.lights.length, 4, 'les fanaux des angles éclairent le pont');
  assert.ok(theme.lights.every((lamp) => lamp.flicker > 0 && Math.abs(lamp.x) > 0.5), 'ils vacillent, sur les bords');
  assert.ok(theme.particles.vy < 0, 'les embruns filent vers la poupe');
});

test('chaque plateau du catalogue a son décor 3D, et seulement eux', () => {
  assert.deepEqual(plateauxSansDecor3d(), []);
  assert.deepEqual(Object.keys(RPG_TABLE_SCENE_THEMES).sort(), RPG_PLATEAUX.map((plateau) => plateau.id).sort());
  // Un identifiant inconnu retombe sur la table d'origine, jamais sur undefined.
  assert.equal(tableSceneTheme('plateau-inconnu'), RPG_TABLE_SCENE_THEMES['table-des-heures']);
  assert.equal(tableSceneTheme(undefined), RPG_TABLE_SCENE_THEMES['table-des-heures']);
});

test('les ambiances sont distinctes et leurs réglages restent dans les bornes', () => {
  const signatures = new Set();
  for (const [id, theme] of Object.entries(RPG_TABLE_SCENE_THEMES)) {
    // La peinture garde sa luminosité d'origine : ambiante + clé ≈ 1 en face.
    const exposure = theme.ambientIntensity + theme.keyIntensity;
    assert.ok(exposure > 0.9 && exposure < 1.2, `${id} : exposition ${exposure}`);
    if (theme.peintureFixe) {
      assert.equal(theme.relief, 0); assert.equal(theme.particles, null);
      signatures.add(`peinture-fixe-${id}`); continue;
    }
    assert.ok(theme.relief > 0 && theme.relief <= 2, `${id} : relief`);
    assert.ok(theme.roughness >= 0.2 && theme.roughness <= 1, `${id} : rugosité`);
    assert.ok(Object.isFrozen(theme), `${id} : thème gelé`);
    for (const lamp of theme.lights) {
      assert.ok(Math.abs(lamp.x) <= 1 && Math.abs(lamp.y) <= 1, `${id} : lampe dans la table`);
      assert.ok(lamp.intensity > 0 && lamp.intensity <= 6, `${id} : intensité de lampe`);
      assert.ok(lamp.flicker + lamp.pulse < 0.95, `${id} : une lampe ne s'éteint pas complètement`);
    }
    assert.ok(theme.lights.length <= 4, `${id} : au plus quatre lampes (coût du fragment shader)`);
    // Un plateau à caméra fixe peut renoncer à toute poussière en suspension.
    const motes = theme.particles ?? (theme.cameraFixe ? {} : null);
    if (theme.particles || !theme.cameraFixe) {
      assert.ok(motes.count > 0 && motes.count <= 150, `${id} : budget de particules`);
      assert.ok(motes.opacity > 0 && motes.opacity <= 0.9);
    }
    if (theme.overlay) {
      assert.ok(['ombre', 'caustiques', 'nuages'].includes(theme.overlay.kind));
      assert.ok(theme.overlay.opacity > 0 && theme.overlay.opacity <= (theme.overlay.kind === 'nuages' ? 0.4 : 0.25), `${id} : opacité adaptée au type de voile`);
    }
    signatures.add(JSON.stringify([theme.key, theme.lights.length, motes.color, motes.vx, motes.vy, theme.overlay?.kind]));
  }
  assert.equal(signatures.size, RPG_PLATEAUX.length, 'neuf ambiances, pas neuf recolorations');
});

test('les particules sont déterministes, bornées et se replient dans la table', () => {
  const theme = tableSceneTheme('village-viking');
  const a = particleLayout(theme.particles, 1, 7);
  const b = particleLayout(theme.particles, 1, 7);
  assert.deepEqual(a, b, 'même ciel à chaque ouverture');
  assert.equal(a.length, theme.particles.count);
  assert.equal(particleLayout(theme.particles, 0.5, 7).length, Math.round(theme.particles.count * 0.5));
  assert.equal(particleLayout(theme.particles, 0, 7).length, 0);
  assert.equal(particleLayout(null, 1, 7).length, 0);
  for (const item of a) {
    assert.ok(item.x >= 0 && item.x <= 1 && item.y >= 0 && item.y <= 1 && item.z > 0);
    // Une longue partie (3 h) ne fait ni sortir ni dériver les particules.
    for (const t of [0, 1.5, 60, 3600, 3 * 3600]) {
      const at = particleAt(theme.particles, item, t);
      assert.ok(at.x >= -0.1 && at.x <= 1.1 && at.y >= -0.1 && at.y <= 1.1, `t=${t} : (${at.x}, ${at.y})`);
    }
  }
  const sample = a[0];
  const start = particleAt(theme.particles, sample, 0);
  assert.ok(Math.abs(start.x - sample.x) < 0.02 + theme.particles.sway * 0.1 && Math.abs(start.y - sample.y) < 1e-9);
  // La neige tombe, les bulles montent.
  const later = particleAt(theme.particles, { ...sample, y: 0.5 }, 2);
  assert.ok(later.y < 0.5, 'la neige descend');
  const bubble = tableSceneTheme('abysses-phosphorescentes').particles;
  assert.ok(particleAt(bubble, { ...sample, y: 0.5 }, 2).y > 0.5, 'les bulles montent');
});

test('le budget de rendu borne les pixels, la cadence et les particules', () => {
  const desktop = tableSceneBudget({ width: 2560, height: 1440, devicePixelRatio: 2 });
  assert.ok(desktop.pixelRatio * 2560 * desktop.pixelRatio * 1440 <= 900000 * 1.03, 'environ 900 000 pixels au plus (plancher de ratio 0,5)');
  assert.equal(desktop.particles, 1);
  const phone = tableSceneBudget({ width: 844, height: 390, devicePixelRatio: 3, coarse: true });
  assert.ok(phone.pixelRatio <= 1.25);
  assert.ok(phone.particles < desktop.particles && phone.fps <= 30 && phone.textureSize <= 1536);
  const small = tableSceneBudget({ width: 568, height: 320, devicePixelRatio: 1 });
  assert.equal(small.pixelRatio, 1, 'une petite fenêtre garde sa netteté native');
  const slow1 = tableSceneBudget({ width: 1280, height: 720, devicePixelRatio: 1, degraded: 1 });
  const slow2 = tableSceneBudget({ width: 1280, height: 720, devicePixelRatio: 1, degraded: 2 });
  assert.ok(slow1.particles < 1 && slow1.fps <= 30);
  assert.equal(slow2.particles, 0, 'second palier : plus de particules');
  const huge = tableSceneBudget({ width: 7680, height: 4320, devicePixelRatio: 2 });
  assert.ok(huge.pixelRatio >= 0.5);
});

test('les données de relief facultatives modulent les récifs sans toucher au centre', () => {
  const width = 10, height = 6;
  const makeMap = (tone) => {
    const data = new Uint8ClampedArray(64 * 48 * 4);
    for (let i = 0; i < data.length; i += 4) data[i] = tone;
    return { data, width: 64, height: 48 };
  };
  const low = buildAbyssTerrainGeometry(width, height, makeMap(0));
  const high = buildAbyssTerrainGeometry(width, height, makeMap(255));
  try {
    const average = (geometry, predicate) => {
      const p = geometry.attributes.position;
      let total = 0, count = 0;
      for (let i = 0; i < p.count; i += 1) {
        const x = p.getX(i), y = p.getY(i);
        if (predicate(x, y)) { total += p.getZ(i); count += 1; }
      }
      return total / count;
    };
    const edge = (x, y) => Math.abs(x / (width / 2)) > 0.9 && Math.abs(y / (height / 2)) < 0.3;
    const centre = (x, y) => Math.max(Math.abs(x / (width / 2)), Math.abs(y / (height / 2))) < 0.3;
    assert.ok(average(high, edge) > average(low, edge) + 0.08, 'la luminance positive relève les reliefs périphériques');
    assert.ok(Math.abs(average(high, centre) - average(low, centre)) < 1e-6, 'le centre reste plat et stable');
  } finally {
    low.dispose();
    high.dispose();
  }
});

test('les Abysses disposent d’un terrain autonome coloré, avec des falaises et un centre jouable', () => {
  const width = 10, height = 6;
  const data = new Uint8ClampedArray(64 * 48 * 4);
  for (let i = 0; i < data.length; i += 4) data[i] = data[i + 1] = data[i + 2] = 180;
  const geometry = buildAbyssTerrainGeometry(width, height, { data, width: 64, height: 48 });
  try {
    const positions = geometry.attributes.position;
    let centre = 0, maximum = 0, edgeSamples = 0;
    for (let i = 0; i < positions.count; i += 1) {
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
      assert.ok(Number.isFinite(z));
      const edge = Math.max(Math.abs(x / (width / 2)), Math.abs(y / (height / 2)));
      if (edge < 0.3) centre = Math.max(centre, z);
      if (edge > 0.82) { maximum = Math.max(maximum, z); edgeSamples += 1; }
    }
    assert.ok(edgeSamples > 1000, 'maillage dense sur les récifs');
    assert.ok(geometry.attributes.color, 'le terrain possède ses propres couleurs, sans texture peinte');
    assert.ok(maximum > centre + 0.5, 'les bordures forment des falaises nettement plus hautes que le centre');
    assert.ok(geometry.attributes.normal.array.every(Number.isFinite));
    assert.ok(geometry.attributes.position.count > 20000, 'densité suffisante pour les reliefs');
  } finally { geometry.dispose(); }
});

test('le cadrage de la peinture est un « cover » centré, comme le fond CSS', () => {
  // Fenêtre plus large que l'image 3:2 : on rogne en hauteur, centré.
  const wide = coverTransform(2, 1.5);
  assert.equal(wide.repeatX, 1);
  assert.ok(Math.abs(wide.repeatY - 0.75) < 1e-9 && Math.abs(wide.offsetY - 0.125) < 1e-9 && wide.offsetX === 0);
  // Fenêtre plus étroite (téléphone portrait) : on rogne en largeur.
  const narrow = coverTransform(1, 1.5);
  assert.equal(narrow.repeatY, 1);
  assert.ok(Math.abs(narrow.repeatX - 2 / 3) < 1e-9 && Math.abs(narrow.offsetX - 1 / 6) < 1e-9);
  const same = coverTransform(1.5, 1.5);
  assert.deepEqual([same.repeatX, same.repeatY, same.offsetX, same.offsetY], [1, 1, 0, 0]);
  const close = coverTransform(2, 1.5, 1.16);
  assert.ok(close.repeatX < wide.repeatX && close.repeatY < wide.repeatY, 'un zoom resserre le recadrage');
  assert.ok(Math.abs(close.offsetX - (1 - close.repeatX) / 2) < 1e-9);
  assert.ok(Math.abs(close.offsetY - (1 - close.repeatY) / 2) < 1e-9, 'le zoom reste centré');
});

test('la table est plate au centre, relevée au bord, avec des normales valides', () => {
  const geometry = buildTableGeometry(10, 6);
  try {
    const positions = geometry.attributes.position;
    let centre = 0, rim = 0, flat = 0;
    for (let i = 0; i < positions.count; i += 1) {
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
      assert.ok(Number.isFinite(z) && z >= 0 && z <= 0.12);
      const edge = Math.max(Math.abs(x) / 5, Math.abs(y) / 3);
      if (edge < 0.8) { flat += 1; assert.equal(z, 0, 'la peinture reste à plat sous les cartes'); }
      if (edge < 0.05) centre = Math.max(centre, z);
      if (edge > 0.99) rim = Math.max(rim, z);
    }
    assert.ok(flat > 500 && centre === 0 && rim > 0.08, 'bord relevé seulement');
    assert.ok(geometry.attributes.normal.array.every(Number.isFinite));
    assert.ok(geometry.attributes.uv, 'les UV portent la peinture');
  } finally { geometry.dispose(); }
});

test('la halle et la maison longue viking restent de vraies géométries 3D', () => {
  for (const kind of ['halle-jarl-3d', 'maison-longue-viking-3d']) {
    const group = createTableObject(kind);
    try {
      assert.ok(group.getObjectByName('pan-toiture'), 'toit volumétrique');
      assert.ok(group.getObjectByName('rondin-mur'), 'murs en rondins');
      assert.ok(group.getObjectByName('cheminee'), 'cheminée présente');
      const solidParts = [];
      group.traverse((part) => { if (part.isMesh && part.name !== 'fumee') solidParts.push(part); });
      assert.ok(solidParts.length > 0);
      assert.ok(solidParts.every((part) => /bois|rondin|bardeau|porte|lame|linteau|poutre|socle|traverse|faitage|ornement|poignee/i.test(part.material.name)),
        'toutes les pièces solides de la halle et des maisons sont en bois');
      assert.equal(group.userData.smoke.length, 3, 'fumée animable');
      const smoke = group.userData.smoke[0];
      const before = smoke.position.z;
      updateTableObject(group, 4.5, 0.7);
      assert.notEqual(smoke.position.z, before, 'la fumée monte');
    } finally { disposeTableObject(group); }
  }
});

test('le budget graphique du village viking privilégie la haute définition sur PC et reste adaptatif', () => {
  const ultra = tableSceneBudget({ width: 1920, height: 1080, devicePixelRatio: 2, ultra: true });
  const standard = tableSceneBudget({ width: 1920, height: 1080, devicePixelRatio: 2 });
  assert.ok(ultra.pixelRatio > standard.pixelRatio, 'résolution supérieure en profil ultra');
  assert.ok(ultra.pixelRatio > 1.2, 'sur écran PC 1080p, le rendu dépasse nettement le pixel ratio standard');
  assert.equal(ultra.fps, 60, 'cadence cible 60 images/s sur PC');
  assert.equal(ultra.textureSize, 4096, 'textures 4K');
  assert.equal(ultra.reliefSize, 1024, 'carte de relief détaillée');
  assert.equal(ultra.shadowSize, 4096, 'ombres haute définition');
  const mobile = tableSceneBudget({ width: 900, height: 1600, devicePixelRatio: 3, coarse: true, ultra: true });
  assert.ok(mobile.pixelRatio <= 1.35, 'le tactile garde une limite de résolution');
  const fallback = tableSceneBudget({ width: 1920, height: 1080, devicePixelRatio: 2, ultra: true, degraded: 1 });
  assert.equal(fallback.fps, 30, 'réduction automatique si la machine peine');
  assert.ok(fallback.pixelRatio < ultra.pixelRatio, 'la qualité baisse progressivement si nécessaire');
});

test('les bruits de nuages et de caustiques sont locaux, raccordables et utiles', () => {
  const viking = tableSceneTheme('village-viking');
  assert.equal(viking.overlay.kind, 'nuages', 'le village viking utilise les ombres de nuages dédiées');
  assert.ok(viking.overlay.opacity >= 0.2 && viking.overlay.opacity <= 0.3, 'ombres de nuages visibles sans éteindre la neige');
  const cloudTexture = tileableNoise('nuages');
  try {
    const { data } = cloudTexture.image;
    let total = 0;
    for (let i = 0; i < data.length; i += 4) total += data[i];
    assert.ok(total / (data.length / 4) > 55, 'les masses nuageuses couvrent une part visible du plateau');
  } finally { cloudTexture.dispose(); }
  for (const kind of ['ombre', 'caustiques', 'nuages']) {
    const texture = tileableNoise(kind);
    try {
      assert.ok(texture.isDataTexture, 'généré localement, sans image à charger');
      assert.equal(texture.wrapS, THREE.RepeatWrapping);
      const { data, width } = texture.image;
      const tone = (x, y) => data[(y * width + x) * 4];
      // Raccord : la dernière colonne est aussi proche de la première que de sa voisine.
      let seam = 0, inner = 0;
      for (let y = 0; y < width; y += 1) {
        seam += Math.abs(tone(width - 1, y) - tone(0, y));
        inner += Math.abs(tone(width - 2, y) - tone(width - 1, y));
      }
      assert.ok(seam <= inner * 3 + width * 8, `${kind} : raccord sans couture (${seam} vs ${inner})`);
      const values = new Set();
      for (let i = 0; i < data.length; i += 4) values.add(data[i]);
      assert.ok(values.size > 12, `${kind} : un vrai dégradé, pas un aplat`);
    } finally { texture.dispose(); }
  }
});

test('la préférence du décor 3D est mémorisée, et activée par défaut', () => {
  const memory = new Map();
  const storage = { getItem: (key) => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) };
  assert.equal(readRpgTable3dPref(storage), true, 'activé par défaut');
  writeRpgTable3dPref(false, storage);
  assert.equal(memory.get(RPG_TABLE_3D_KEY), 'off');
  assert.equal(readRpgTable3dPref(storage), false);
  writeRpgTable3dPref(true, storage);
  assert.equal(readRpgTable3dPref(storage), true);
  const broken = { getItem() { throw new Error('refusé'); }, setItem() { throw new Error('refusé'); } };
  assert.equal(readRpgTable3dPref(broken), true, 'stockage refusé : le décor reste actif');
  assert.doesNotThrow(() => writeRpgTable3dPref(false, broken));
});

const jpegSize = (file) => {
  // Lit la taille d'un JPEG sans dépendance : premier marqueur SOFn.
  const data = readFileSync(file);
  for (let i = 2; i < data.length;) {
    if (data[i] !== 0xff) { i += 1; continue; }
    const marker = data[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { height: data.readUInt16BE(i + 5), width: data.readUInt16BE(i + 7) };
    i += 2 + data.readUInt16BE(i + 2);
  }
  return null;
};

test('les objets 3D déclarés sont valides, et chacun a sa peinture « vide »', () => {
  for (const [id, theme] of Object.entries(RPG_TABLE_SCENE_THEMES)) {
    const plateau = RPG_PLATEAUX.find((candidate) => candidate.id === id);
    assert.ok(Object.isFrozen(theme.objets), `${id} : objets gelés`);
    if (!theme.objets.length) {
      assert.equal(theme.plaque, null, `${id} : pas d'objets, donc la peinture d'origine sert de plan`);
      assert.equal(tablePlaqueFile(plateau), plateau.fichier);
      continue;
    }
    // Des objets 3D sans plaque vide feraient deux objets : le peint et le 3D.
    assert.ok(theme.plaque, `${id} : des objets exigent la plaque sans les objets peints`);
    assert.notEqual(theme.plaque, plateau.fichier, `${id} : la plaque n'est pas la peinture d'origine`);
    assert.equal(tablePlaqueFile(plateau), theme.plaque);
    const file = new URL(`../public/${theme.plaque}`, import.meta.url);
    assert.ok(existsSync(file), `${id} : ${theme.plaque} existe`);
    const size = jpegSize(file);
    assert.ok(size && Math.abs(size.width / size.height - 1.5) < 0.01, `${id} : plaque en 3:2 comme la peinture (${JSON.stringify(size)})`);
    assert.ok(size.width <= 2048, `${id} : plaque bornée à 2048 px (c'est la taille de texture maximale)`);
    assert.ok(theme.objets.length <= 24, `${id} : au plus vingt-quatre objets`);
    for (const objet of theme.objets) {
      assert.ok(RPG_TABLE_OBJECT_KINDS.includes(objet.kind), `${id} : genre ${objet.kind} connu`);
      assert.ok(objet.u >= -0.05 && objet.u <= 1.05 && objet.v >= -0.05 && objet.v <= 1.05, `${id}/${objet.kind} : dans l'image`);
      assert.ok(objet.size > 0.015 && objet.size <= 0.4, `${id}/${objet.kind} : taille plausible`);
      assert.ok(Number.isFinite(objet.angle));
    }
  }
  for (const id of ['erg-du-sahara', 'caravane-de-gourara']) {
    assert.deepEqual(RPG_TABLE_SCENE_THEMES[id].objets, [], `${id} : accessoires désormais peints dans la refonte 4K`);
    assert.equal(tablePlaqueFile(plateauParId(id)), plateauParId(id).fichier);
  }
});

test('chaque objet se construit sous Node, posé au sol, borné et sans valeur invalide', () => {
  assert.equal(createTableObject('licorne'), null);
  // Le catalogue grandit avec les plateaux : on exige les genres déjà livrés, pas une liste figée.
  for (const kind of ['astrolabe', 'baton', 'corde-chanvre', 'rose-rouge', 'rose-verte', 'rose-rose', 'rose-mauve', 'sapin', 'rocher', 'bol', 'compas', 'cor', 'corde', 'corde-brune', 'galets', 'gourde', 'hache', 'lanterne', 'lanterne-fer', 'tapis', 'chaine-montagne', 'foret-sapins-3d', 'maison-longue-viking-3d', 'halle-jarl-3d', 'dunes-relief', 'palmiers-relief', 'ruines-relief', 'colonnes-relief', 'remparts-relief', 'coraux-relief', 'cristaux-relief', 'rochers-relief']) {
    assert.ok(RPG_TABLE_OBJECT_KINDS.includes(kind), `genre livré : ${kind}`);
  }
  const byKind = {};
  for (const kind of RPG_TABLE_OBJECT_KINDS) {
    let triangles = 0;
    const group = createTableObject(kind);
    try {
      const bounds = new THREE.Box3().setFromObject(group);
      const size = bounds.getSize(new THREE.Vector3());
      const { extent } = group.userData;
      assert.equal(group.userData.kind, kind);
      assert.ok(bounds.min.z >= -0.03, `${kind} : ne s'enfonce pas dans la table (${bounds.min.z})`);
      assert.ok(bounds.min.z <= 0.03, `${kind} : ne flotte pas (${bounds.min.z})`);
      const verticalReliefs = ['chaine-montagne', 'foret-sapins-3d', 'maison-longue-viking-3d', 'halle-jarl-3d', 'dunes-relief', 'palmiers-relief', 'ruines-relief', 'colonnes-relief', 'remparts-relief', 'coraux-relief', 'cristaux-relief', 'rochers-relief', 'japanese-stone-lantern-3d', 'japanese-pine-3d'];
      if (verticalReliefs.includes(kind)) assert.ok(size.z > 0.12, `${kind} : volume vertical visible`);
      else assert.ok(size.z < Math.max(size.x, size.y), `${kind} : posé à plat, pas dressé`);
      // La plus grande dimension suit l'`extent` annoncé : c'est lui qui règle l'échelle à l'écran.
      assert.ok(Math.max(size.x, size.y) / extent > 0.6 && Math.max(size.x, size.y) / extent < 2.6, `${kind} : encombrement ${Math.max(size.x, size.y)} pour extent ${extent}`);
      group.traverse((part) => {
        if (!part.isMesh) return;
        triangles += (part.geometry.index ? part.geometry.index.count : part.geometry.attributes.position.count) / 3;
        for (const attribute of Object.values(part.geometry.attributes)) assert.ok(attribute.array.every(Number.isFinite), `${kind}/${part.name} : aucun sommet invalide`);
        assert.ok(part.geometry.attributes.normal, `${kind}/${part.name} : réagit à la lumière`);
        for (const material of [].concat(part.material)) {
          for (const value of Object.values(material)) if (value?.isTexture) assert.ok(value.isDataTexture, `${kind} : textures locales, sans image à charger`);
        }
      });
      byKind[kind] = triangles;
      assert.ok(triangles > 100 && triangles < 20000, `${kind} : ${triangles} triangles`);
    } finally { disposeTableObject(group); }
  }
  // Le budget se tient par plateau : c'est lui qui est dessiné en même temps.
  for (const [id, theme] of Object.entries(RPG_TABLE_SCENE_THEMES)) {
    const total = [...theme.objets, ...(theme.reliefs ?? [])].reduce((sum, objet) => sum + byKind[objet.kind], 0);
    assert.ok(total < 60000, `${id} : budget de géométrie des objets : ${total} triangles`);
  }
});

test('les objets font de l\'ombre, sauf le verre ; seule la lanterne vit', () => {
  const lantern = createTableObject('lanterne');
  try {
    const glass = lantern.getObjectByName('globe');
    assert.equal(glass.castShadow, false, 'le verre ne projette pas d\'ombre pleine');
    assert.equal(lantern.getObjectByName('pied').castShadow, true);
    const lamp = lantern.getObjectByName('lueur');
    const values = [];
    for (let t = 0; t < 6; t += 0.37) { updateTableObject(lantern, t, 1.9); values.push(lamp.intensity); }
    assert.ok(Math.max(...values) - Math.min(...values) > 0.05, 'la flamme vacille');
    assert.ok(values.every((value) => value > 0.5 && value < 1.4), 'sans jamais s\'éteindre ni aveugler');
  } finally { disposeTableObject(lantern); }
  const bowl = createTableObject('bol');
  assert.doesNotThrow(() => updateTableObject(bowl, 3), 'un objet inerte ignore l\'animation');
  disposeTableObject(bowl);
});

test('disposeTableObject libère géométries, matériaux et textures', () => {
  const group = createTableObject('gourde');
  const freed = new Set();
  group.traverse((part) => {
    if (part.geometry) part.geometry.addEventListener('dispose', () => freed.add(part.geometry));
    for (const material of [].concat(part.material ?? [])) {
      material.addEventListener('dispose', () => freed.add(material));
      for (const value of Object.values(material)) if (value?.isTexture) value.addEventListener('dispose', () => freed.add(value));
    }
  });
  disposeTableObject(group);
  let meshes = 0;
  group.traverse((part) => { if (part.isMesh) meshes += 1; });
  assert.ok(freed.size >= meshes * 2, `${freed.size} ressources libérées pour ${meshes} maillages`);
});

test('un objet reste collé à son emplacement peint, à toutes les tailles d\'écran', () => {
  // Fixture de projection indépendante des accessoires présents dans le catalogue.
  const lantern = { kind: 'lanterne', u: 0.0574, v: 0.9234, size: 0.217, angle: 63 };
  const imageAspect = 1.5;
  const place = (aspect, spec = lantern) => {
    const planeHeight = 5.16, planeWidth = planeHeight * aspect;
    const cover = coverTransform(aspect, imageAspect);
    return { planeWidth, planeHeight, cover, result: tableObjectTransform(spec, { planeWidth, planeHeight, cover, imageAspect }) };
  };
  // Aux deux bouts du cadrage : le coin bas-gauche de l'image reste en bas à gauche.
  for (const aspect of [1, 1.5, 16 / 9, 2.4]) {
    const { planeWidth, planeHeight, result } = place(aspect);
    assert.ok(result.x < 0 && result.y < 0, `${aspect} : en bas à gauche`);
    // Écran carré ou ultra-large : l'image est rognée, la lanterne (près du bord) sort du cadre — comme sa peinture.
    if (aspect >= 1.5 && aspect <= 16 / 9) assert.ok(Math.abs(result.x) <= planeWidth / 2 * 1.3 && Math.abs(result.y) <= planeHeight / 2 * 1.3, `${aspect} : près du cadre`);
    assert.ok(result.z >= rimHeight(result.x, result.y, planeWidth, planeHeight) - 1e-9, `${aspect} : jamais sous le rebord de la table`);
    assert.ok(result.z <= 0.1, `${aspect} : pas en lévitation`);
    assert.equal(result.normal, undefined, 'posé à plat : le plan tangent d\'une cuvette passe sous la table');
  }
  // À 3:2 l'image remplit exactement le plan : taille = fraction de la largeur.
  const exact = place(1.5);
  assert.ok(Math.abs(exact.result.size - lantern.size * exact.planeWidth) < 1e-9);
  assert.ok(Math.abs(exact.result.x - (lantern.u - 0.5) * exact.planeWidth) < 1e-9, 'exactement où la peinture le disait');
  // Écran plus large : l'image déborde en largeur, l'objet grandit avec elle.
  assert.ok(place(16 / 9).result.size > exact.result.size);
  // Écran plus étroit : l'image est rognée sur les côtés, la taille suit la hauteur.
  const narrow = place(1);
  assert.ok(Math.abs(narrow.result.size - lantern.size * narrow.planeHeight * 1.5) < 1e-9);
  // Les objets de droite restent à droite.
  const bowl = { kind: 'bol', u: 0.9216, v: 0.8756, size: 0.097, angle: 0 };
  assert.ok(place(16 / 9, bowl).result.x > 0 && place(16 / 9, bowl).result.y < 0);
});

test('Tipaza applique une texture de calcaire usé aux pierres périphériques', () => {
  const texture = buildTipazaStoneTexture(64);
  const pixels = texture.image.data;
  const tones = new Set();
  for (let i = 0; i < pixels.length; i += 4) tones.add(pixels[i]);
  assert.ok(tones.size > 35, 'le calcaire présente des variations de grain et de patine');
  const masonry = buildTipazaEdgeMasonry(10, 6);
  const stones = masonry.children.filter((child) => child.isMesh && child.geometry.type === 'BoxGeometry' && child.material?.map && child.material?.bumpMap);
  assert.ok(stones.length > 20, 'la maçonnerie comprend plusieurs blocs de pierre');
  assert.ok(stones.length > 20, 'plus de vingt blocs reçoivent une texture colorée et un relief de surface');
  assert.ok(stones.every((stone) => stone.material.roughness >= 0.9), 'la pierre conserve un aspect minéral mat');
  texture.dispose();
  masonry.traverse((child) => {
    if (child.isMesh) {
      child.geometry.dispose();
      child.material?.dispose();
    }
  });
});

test('les dalles et les colonnes de Tipaza utilisent des textures minérales haute définition', () => {
  const scene = readFileSync(new URL('../src/games/rpgTableScene.js', import.meta.url), 'utf8');
  const objects = readFileSync(new URL('../src/games/rpgTableObjects.js', import.meta.url), 'utf8');
  assert.match(scene, /const size = 768;[\s\S]*?const pores = hash\(x, y\)/, 'le relief des dalles combine plusieurs échelles de grain et des pores');
  assert.match(scene, /bumpScale: hasTipazaPaving \? 0\.115/, 'les fissures et micro-reliefs restent lisibles sous la lumière');
  assert.match(objects, /createTipazaLimestoneTexture\(size = 512\)/, 'le calcaire des colonnes dispose d’une texture dédiée');
  assert.match(objects, /bumpScale: 0\.052/, 'les colonnes ont un relief minéral visible');
  const ruin = createTableObject('tipaza-ruines-romaines-3d');
  try {
    const textured = [];
    ruin.traverse((part) => {
      if (!part.isMesh || !part.material?.bumpMap) return;
      textured.push(part);
    });
    assert.ok(textured.length >= 25, 'les fûts, chapiteaux et blocs reçoivent le relief du calcaire');
    assert.ok(textured.every((part) => part.material.roughness >= 0.9), 'la pierre reste mate et ancienne');
  } finally {
    disposeTableObject(ruin);
  }
});

test('Tipaza possède une maçonnerie 3D sur les quatre côtés du socle', () => {
  const masonry = buildTipazaEdgeMasonry(10, 6);
  try {
    const meshes = [];
    masonry.traverse((part) => { if (part.isMesh) meshes.push(part); });
    assert.ok(meshes.length > 60, 'les quatre côtés sont composés de nombreux blocs distincts');
    assert.ok(meshes.every((part) => part.castShadow || part.receiveShadow), 'les pierres et le mortier réagissent à la lumière');
    assert.ok(meshes.filter((part) => part.castShadow).length > 50, 'les blocs projettent leurs ombres');
    const bounds = new THREE.Box3().setFromObject(masonry);
    assert.ok(bounds.max.x > 5.1 && bounds.min.x < -5.1, 'les deux côtés latéraux sont présents');
    assert.ok(bounds.max.y > 3.1 && bounds.min.y < -3.1, 'les deux côtés avant et arrière sont présents');
    assert.ok(bounds.max.z > -0.04 && bounds.min.z < -0.4, 'la maçonnerie couvre l’épaisseur du socle');
    const coping = meshes.filter((part) => part.position.z > -0.04);
    assert.ok(coping.length > 20, 'un couronnement segmenté termine les quatre murs');
    assert.equal(coping.filter((part) => part.geometry.parameters?.width === 0.22
      && part.geometry.parameters?.height === 0.22).length, 4, 'les quatre angles ont des pierres de liaison');
  } finally {
    disposeTableObject(masonry);
  }
});

test('Tipaza utilise un pavage romain 3D fin et un relief indépendant de la peinture', () => {
  const width = 10, height = 6;
  const paving = buildTipazaPavingGeometry(width, height);
  const base = buildTableBaseGeometry(width, height);
  try {
    const positions = paving.attributes.position;
    let centreMin = Infinity, centreMax = -Infinity;
    for (let i = 0; i < positions.count; i += 1) {
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
      assert.ok(Number.isFinite(z), 'chaque dalle garde une hauteur valide');
      if (z > 0.058 && Math.abs(x) < width * 0.3 && Math.abs(y) < height * 0.3) {
        centreMin = Math.min(centreMin, z);
        centreMax = Math.max(centreMax, z);
      }
    }
    assert.ok(positions.count > 10000, 'le pavage a assez de subdivisions pour ses joints');
    assert.ok(paving.attributes.normal.array.every(Number.isFinite), 'les dalles réagissent à la lumière');
    assert.ok(centreMax - centreMin > 0.005, 'les dalles ont un léger relief réel');
    assert.ok(centreMax - centreMin < 0.04, 'la zone de pose des cartes reste presque plane');

    base.computeBoundingBox();
    assert.ok(Math.abs(base.boundingBox.max.z - 0.505) < 1e-6, 'le dessus du socle garde son chanfrein');
    assert.ok(base.boundingBox.max.z - base.boundingBox.min.z > 0.5, 'le socle possède une vraie épaisseur');
    const scene = readFileSync(new URL('../src/games/rpgTableScene.js', import.meta.url), 'utf8');
    assert.match(scene, /bumpMap: hasTipazaPaving \? \(tipazaPavingBumpTexture = createTipazaPavingBumpTexture\(\)\)/,
      'le relief ne vient plus des plis de luminosité de la peinture');
    assert.match(scene, /bumpScale: hasTipazaPaving \? 0\.115/,
      'la texture accentue les joints des dalles sans exagérer le relief');
    assert.match(scene, /table\.geometry =[\s\S]*?hasTipazaPaving \? buildTipazaPavingGeometry/,
      'le pavage est un vrai maillage Three.js');
  } finally {
    paving.dispose();
    base.dispose();
  }
});


test('Tipaza a son relief modelé, quatre braseros et une caméra calée sur la mer animée', () => {
  const theme = tableSceneTheme('ruines-de-tipaza');
  assert.equal(theme.terrainModele.fichier, 'plateau-ruines-de-tipaza-relief.png');
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  assert.ok(theme.terrainModele.bas < 0 && theme.terrainModele.haut > 0.05, 'mer en creux, ruines en relief');
  assert.deepEqual(theme.reliefs, [], 'plus de colonnes grises posées sur la peinture');
  assert.equal(theme.cameraFixe, true);
  assert.equal(theme.sunOrbit, undefined, 'la lumière suit les ombres peintes');
  assert.equal(theme.lights.length, 4);
  assert.ok(theme.lights.every((lamp) => lamp.flicker > 0), 'les braseros vacillent');
  const scene = readFileSync(new URL('../src/games/rpgTableScene.js', import.meta.url), 'utf8');
  assert.match(scene, /hasTipazaPaving = plateauId === 'ruines-de-tipaza' && !hasModeledTerrain/, 'plus de pavage qui découpe la peinture');
});

test('les Ruines de Tipaza utilisent la nouvelle peinture en 2D et en 3D', () => {
  const plateau = plateauParId('ruines-de-tipaza');
  const theme = tableSceneTheme(plateau.id);
  assert.equal(plateau.fichier, 'plateau-ruines-de-tipaza-4k-v4.jpg');
  assert.ok(existsSync(new URL(`../public/${plateau.fichier}`, import.meta.url)));
  assert.deepEqual(theme.objets, [], 'aucun objet de l’ancienne peinture ne flotte sur la nouvelle');
  assert.equal(theme.plaque, null);
  assert.equal(tablePlaqueFile(plateau), plateau.fichier);
  assert.ok(theme.particles, 'la brise marine est conservée');
});


test('le décor 3D ne suit plus la souris, mais conserve sa respiration et le mouvement réduit', () => {
  const scene = readFileSync(new URL('../src/games/rpgTableScene.js', import.meta.url), 'utf8');
  const composant = readFileSync(new URL('../src/games/RpgTableScene3D.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(scene, /pointermove|pointerleave|mousemove|mouseleave|pointerTarget|pointerHost|clientX|clientY/);
  assert.doesNotMatch(composant, /pointerHost/);
  assert.match(scene, /const position = tableCameraPosition\(t, calm\)/);
  assert.deepEqual(tableCameraPosition(0), { x: 0, y: 0.12, z: 10 });
  assert.notDeepEqual(tableCameraPosition(10), tableCameraPosition(0), 'la respiration indépendante de la souris subsiste');
  for (const temps of [0, 10, 100]) assert.deepEqual(tableCameraPosition(temps, true), { x: 0, y: 0, z: 10 });
  assert.match(scene, /updateTableObject\(entry.group, t, entry.phase\)/, 'les objets animés restent actifs');
  assert.match(scene, /particleAt\(theme.particles, layout\[i\], t\)/, 'les particules restent actives');
});


test('les deux plateaux d’un duel partagé disposent chacun de leur scène 3D', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(page, /const decor3dVisible = decor3dActif;/);
  assert.doesNotMatch(page, /decor3dDisponible/);
  assert.match(page, /RpgTableScene3D plateau=\{plateau\} cote=\{plateauDecoupe \? 'joueur' : 'entier'\} enabled=\{decor3dVisible\}/);
  assert.match(page, /\{plateauDecoupe && \(\s*<RpgTableScene3D plateau=\{plateauAdverse\} cote="adverse" enabled=\{decor3dVisible\}/);
});


test('les Abysses ont leur relief modelé, leurs lueurs animées, et leur peinture sans WebGL', () => {
  const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');
  assert.ok(!lire('rpg-battle.css').includes('data-table-3d="abysses-phosphorescentes"][data-renderer="fallback"]'),
    'aucun dégradé ne recouvre la peinture quand la 3D manque');
  const theme = tableSceneTheme('abysses-phosphorescentes');
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  assert.equal(theme.cameraFixe, true);
  assert.deepEqual(theme.reliefs, []);
  const scene = lire('rpgTableScene.js');
  assert.match(scene, /hasTerrainRelief = plateauId === 'abysses-phosphorescentes' && !hasModeledTerrain/, 'l’ancien terrain ne cache plus la peinture');
  assert.match(scene, /vivant = installerAbysseVivant\(tableMaterial, abysse\)/);
  assert.ok(THREE.ShaderLib.standard.fragmentShader.includes('#include <emissivemap_fragment>'));
  const { abysse } = RPG_DECORS_ANIMES['abysses-phosphorescentes'];
  for (const [x] of [...abysse.algues, ...abysse.anemones]) assert.ok(x < 300 || x > 900, 'rien n’ondule sous les cartes');
  for (const contour of abysse.fosses) assert.match(contour, /^M[\d ML]+Z$/);
});

test('les Plaines de Yōtei ont leur relief modelé et un vent qui épargne la place des cartes', () => {
  const theme = tableSceneTheme('plaines-de-yotei');
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  assert.equal(theme.cameraFixe, true);
  const scene = readFileSync(new URL('../src/games/rpgTableScene.js', import.meta.url), 'utf8');
  assert.match(scene, /vivant = installerPlaineVivante\(tableMaterial, plaine\)/);
  const { plaine, feux } = RPG_DECORS_ANIMES['plaines-de-yotei'];
  for (const contour of plaine.herbes) {
    assert.match(contour, /^M[\d L]+Z$/);
    const abscisses = [...contour.matchAll(/[ML](\d+) /g)].map((m) => Number(m[1]));
    assert.ok(Math.max(...abscisses) <= 400 || Math.min(...abscisses) >= 800, 'les herbes restent sur les bords');
  }
  for (const [x, , rx] of [...plaine.feuillages, ...plaine.fixes]) assert.ok(x + rx < 400 || x - rx > 800);
  assert.equal(feux.length, 2, 'une lueur par lanterne');
});

test('les erreurs du moteur 3D sont exposées au diagnostic sans masquer le repli', () => {
  const scene = readFileSync(new URL('../src/games/rpgTableScene.js', import.meta.url), 'utf8');
  const composant = readFileSync(new URL('../src/games/RpgTableScene3D.jsx', import.meta.url), 'utf8');
  assert.match(scene, /const unavailable = \(error = new Error\('Rendu 3D indisponible'\)\)/);
  assert.match(scene, /onUnavailable\(error\)/);
  assert.match(scene, /catch \(error\) \{\s*unavailable\(error\)/);
  assert.match(composant, /hostRef\.current\.dataset\.rendererError = detail\.slice\(0, 240\)/);
  assert.match(composant, /console\.error\('\[Le Sablier\] Échec du rendu 3D du plateau :'/);
});


test('le diagnostic 3D reste lisible à l’écran si WebGL 2 est absent ou échoue', () => {
  const composant = readFileSync(new URL('../src/games/RpgTableScene3D.jsx', import.meta.url), 'utf8');
  assert.match(composant, /WebGL 2 indisponible dans cette application/);
  assert.match(composant, /Diagnostic 3D : \{diagnostic\}/);
  assert.match(composant, /setDiagnostic\(detail\)/);
  assert.match(composant, /setDiagnostic\(''\)/);
});


test('le redimensionnement des Abysses ignore les textures de peinture absentes', () => {
  const scene = readFileSync(new URL('../src/games/rpgTableScene.js', import.meta.url), 'utf8');
  assert.match(scene, /for \(const texture of \[paintTexture, reliefTexture\]\) \{\s*if \(!texture\) continue;/);
  assert.match(scene, /Les Abysses utilisent une géométrie autonome/);
});

test('les Abysses ont des falaises hautes et un bassin central dégagé', () => {
  const centre = abyssTerrainHeightAt(0.5, 0.5);
  const edge = Math.max(
    abyssTerrainHeightAt(0.04, 0.5),
    abyssTerrainHeightAt(0.96, 0.5),
    abyssTerrainHeightAt(0.5, 0.04),
    abyssTerrainHeightAt(0.5, 0.96),
  );
  assert.ok(centre < 0.01, `bassin central presque plat : ${centre}`);
  assert.ok(edge > 1.4, `falaises périphériques franchement surélevées : ${edge}`);
  assert.ok(edge > centre + 1.4);
});


test('les Abysses utilisent plusieurs échelles de crêtes et des blocs rocheux facettés', () => {
  const scene = readFileSync(new URL('../src/games/rpgTableScene.js', import.meta.url), 'utf8');
  assert.match(scene, /const medium = Math\.sin\(u \* 31/);
  assert.match(scene, /const sharp = Math\.sin\(u \* 67/);
  assert.match(scene, /new THREE\.IcosahedronGeometry\(0\.22, 1\)/);
  assert.match(scene, /stratumMaterial/);
  assert.match(scene, /boulder\.castShadow = true/);
  assert.match(scene, /new THREE\.ConeGeometry\(0\.11 \* scale, 0\.9 \* scale, 5\)/);
});


test('les ruines romaines 3D restent un objet détaillé du catalogue', () => {
  const ruin = createTableObject('tipaza-ruines-romaines-3d');
  assert.ok(ruin);
  assert.equal(ruin.userData.kind, 'tipaza-ruines-romaines-3d');
  const names = [];
  ruin.traverse((part) => { if (part.name) names.push(part.name); });
  for (const name of ['fut-cannele', 'cannelure-colonne', 'chapiteau-dalle', 'bloc-mur-antique', 'tambour-colonne-tombe']) {
    assert.ok(names.includes(name), 'géométrie 3D présente : ' + name);
  }
  assert.ok(names.length > 45, 'les éléments architecturaux sont détaillés');
  disposeTableObject(ruin);
});


test('les nuages de Tipaza ont une texture haute définition et des formes irrégulières', () => {
  const cloud = tileableNoise('nuages');
  assert.equal(cloud.image.width, 256);
  assert.equal(cloud.image.height, 256);
  const values = cloud.image.data;
  const unique = new Set();
  for (let i = 1; i < values.length; i += 4) unique.add(values[i]);
  assert.ok(unique.size > 80, 'les contours nuageux présentent plusieurs niveaux de douceur');
  cloud.dispose();
});


test('les vagues de Tipaza gardent une houle naturelle et des textures marines détaillées', () => {
  const scene = readFileSync(new URL('../src/games/rpgTableScene.js', import.meta.url), 'utf8');
  assert.match(scene, /waveAmplitude = Math\.min\(width, height\) \* 0\.0042/);
  assert.match(scene, /const swellOne = Math\.sin\(x \* 0\.72/);
  assert.match(scene, /const calmWaterDamping = 0\.28 \+ edgeStrength \* 0\.72/);
  assert.match(scene, /buildTipazaOceanNormalTexture\(size = 512\)/);
  assert.match(scene, /buildTipazaOceanColorTexture\(size = 768\)/);
  assert.match(scene, /const causticField = noise/);
  assert.match(scene, /map: buildTipazaOceanColorTexture\(\)/);
  assert.match(scene, /normalScale: new THREE\.Vector2\(0\.52, 0\.46\)/);
});

test('la mer du Navire et de Tipaza coule dans la scène 3D, le SVG ne sert que de repli', () => {
  const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');
  assert.match(lire('rpgTableScene.js'), /if \(mers\) vivant = installerMerPeinte\(tableMaterial, mers, navire\)/);
  assert.match(lire('rpgTableScene.js'), /vivant\?\.animer\(elapsed, /, 'la mer avance avec l’horloge de la scène');
  for (const cote of ['joueur', 'adverse', 'entier']) {
    assert.ok(lire('rpg-decor-anime.css').includes(`.rpg-table-3d--${cote}.is-ready ~ .rpg-decor-anime--${cote} [data-peint-animation="mer"]`));
  }
  // Les points d'ancrage du shader existent toujours dans la version de Three.js installée.
  const { fragmentShader } = THREE.ShaderLib.standard;
  for (const morceau of ['common', 'map_fragment', 'normal_fragment_maps']) assert.ok(fragmentShader.includes(`#include <${morceau}>`), morceau);
  assert.match(THREE.ShaderChunk.normal_fragment_begin, /nonPerturbedNormal/);
  assert.deepEqual(directionMer({ dx: 90, dy: 0 }), { x: 1, y: 0 });
  assert.deepEqual(directionMer({}), { x: 0, y: 1 }, 'par défaut l’eau descend le long du bateau');
});

test('le Navire Pirate se balance de gauche à droite, Tipaza reste à terre', () => {
  assert.equal(RPG_DECORS_ANIMES['ruines-de-tipaza'].navire, undefined);
  const { navire, feux } = RPG_DECORS_ANIMES['navire-pirate'];
  assert.deepEqual(navire.feux, feux, 'les halos suivent les fanaux peints');
  let gauche = 0, droite = 0;
  for (let t = 0; t < 120; t += 0.1) {
    const { ecart, lacet, roulis } = balancementNavire(t);
    gauche = Math.min(gauche, ecart); droite = Math.max(droite, ecart);
    assert.ok(Math.abs(ecart) <= NAVIRE_ECART && Math.abs(lacet) < 0.01 && Math.abs(roulis) < 0.07);
    assert.ok(Math.abs(balancementNavire(t + 0.1).ecart - ecart) < 1.6, 'aucun à-coup');
  }
  assert.ok(gauche < -14 && droite > 14, 'le mouvement va franchement des deux côtés');
  for (const morceau of ['common', 'uv_vertex', 'beginnormal_vertex', 'begin_vertex']) assert.ok(THREE.ShaderLib.standard.vertexShader.includes(`#include <${morceau}>`), morceau);
});

test('sur le Navire Pirate, les créatures font exactement le mouvement du pont', () => {
  const rangee = (offsetTop) => ({ style: {}, offsetTop, offsetHeight: 200 });
  const rangees = { ennemi: rangee(100), equipe: rangee(420) };
  let visee = false;
  const table = {
    querySelector: () => (visee ? {} : null),
    querySelectorAll: (s) => Object.entries(rangees).filter(([nom]) => s.endsWith('.card-row') || s.endsWith(`--${nom}`)).map(([, r]) => r),
  };
  const host = (cote) => ({ closest: () => table, classList: { contains: (c) => c === `rpg-table-3d--${cote}` } });
  const entier = porterCreatures(host('entier'));

  // La pose CSS d'un point de rangée tombe sur celle du pont peint (`navireEcart`), à l'image près.
  for (const [peinture, largeur, hauteur] of [[1440, 1440, 810], [1290, 412, 860]]) {
    const course = courseNavire(peinture, largeur);
    assert.equal(course === 1, largeur > 1000, 'pleine course sur ordinateur, réduite sur téléphone');
    for (let t = 0; t < 40; t += 0.25) {
      const route = entier.animer(t, peinture, { width: largeur, height: hauteur });
      assert.ok(Math.abs(route.ecart - balancementNavire(t).ecart * course) < 1e-9, 'la coque garde sa route');
      assert.ok(Math.abs(route.ecart) * peinture / 1200 <= largeur * NAVIRE_DEBATTEMENT + 1e-9, 'une rangée pleine reste à l’écran');
      for (const { style, offsetTop } of Object.values(rangees)) {
        const pente = Number(style.transform.match(/^matrix\(1, 0, (-?[\d.]+), 1, 0, 0\)$/)[1]);
        for (const y of [0, 100, 200]) {
          const css = parseFloat(style.translate) + pente * (y - 100);
          const yPeinture = 400 + (offsetTop + y - hauteur / 2) * 1200 / peinture;
          const pont = (route.ecart + route.lacet * (400 - yPeinture)) * peinture / 1200;
          assert.ok(Math.abs(css - pont) < 0.02, `${css} ≠ ${pont}`);
        }
      }
    }
    entier.reposer();
  }
  assert.equal(rangees.equipe.style.translate, '');
  assert.equal(rangees.equipe.style.transform, '');
  assert.equal(decalagePont({ ecart: 12, lacet: 0 }, 0, 0), 0, 'table pas encore mesurée');

  // Pendant une visée, coque et créatures s'arrêtent ensemble, puis repartent sans saut.
  for (let t = 0; t < 3; t += 0.05) entier.animer(t, 1440, { width: 1440, height: 810 });
  const avant = entier.animer(3, 1440, { width: 1440, height: 810 });
  const pose = rangees.equipe.style.translate;
  visee = true;
  const vise = entier.animer(9, 1440, { width: 1440, height: 810 });
  assert.equal(vise.ecart, avant.ecart);
  assert.equal(Math.abs(vise.elan), 0);
  assert.equal(rangees.equipe.style.translate, pose);
  visee = false;
  assert.ok(Math.abs(entier.animer(9.05, 1440, { width: 1440, height: 810 }).ecart - avant.ecart) < 0.1);
  // Animations réduites : tout reste droit, chaque créature sur sa case.
  assert.equal(entier.animer(10, 1440, { width: 1440, height: 810 }, true).ecart, 0);
  assert.equal(Math.abs(parseFloat(rangees.equipe.style.translate)), 0);
  entier.reposer();

  // Table découpée : seule la moitié du Navire bouge.
  porterCreatures(host('adverse')).animer(3, 1440, { width: 1440, height: 810 });
  assert.notEqual(rangees.ennemi.style.translate, '');
  assert.equal(rangees.equipe.style.translate, '');
});

test('la Table des Heures a son relief modelé et un astrolabe dont les anneaux tournent', () => {
  const theme = tableSceneTheme('table-des-heures');
  assert.ok(existsSync(new URL(`../public/${theme.terrainModele.fichier}`, import.meta.url)));
  assert.equal(theme.cameraFixe, true);
  assert.deepEqual(theme.reliefs, [], 'plus de colonnes grises posées sur la peinture');
  const { astrolabe } = RPG_DECORS_ANIMES['table-des-heures'];
  assert.deepEqual(astrolabe.centre, [600, 400], 'au centre : les deux moitiés de table se rejoignent');
  astrolabe.anneaux.slice(1).forEach((anneau, i) => assert.equal(anneau.r0, astrolabe.anneaux[i].r1, 'les anneaux se touchent sans se chevaucher'));
  for (const [x] of astrolabe.flammes) assert.ok(x < 200 || x > 1000, 'les bougies restent aux bords');
  // L'anneau d'horlogerie avance, puis attend le cran suivant.
  const lunes = astrolabe.anneaux.find((anneau) => anneau.cran);
  assert.equal(angleAnneau(lunes, ASTROLABE_CRAN * 0.5), angleAnneau(lunes, ASTROLABE_CRAN * 0.9));
  assert.ok(Math.abs(angleAnneau(lunes, ASTROLABE_CRAN) - angleAnneau(lunes, ASTROLABE_CRAN * 0.9)) < 1e-9, 'aucun saut entre deux crans');
  assert.match(readFileSync(new URL('../src/games/rpgTableScene.js', import.meta.url), 'utf8'), /installerAstrolabeVivant\(tableMaterial, astrolabe\)/);
});

test('la galerie impériale garde sa charpente détaillée au catalogue des volumes', () => {
  const galerie = createTableObject('japanese-palace-gallery-3d');
  const pieces = (nom) => galerie.children.filter((part) => part.name === nom).length;
  assert.ok(pieces('chevron-charpente-toiture') >= 18, 'chevrons apparents rapprochés');
  assert.ok(pieces('embout-chevron-laiton') >= 36, 'embouts métalliques aux extrémités des chevrons');
  assert.ok(pieces('bague-de-faîtage') >= 16, 'le faîtage est rythmé par des bagues');
  disposeTableObject(galerie);
});
