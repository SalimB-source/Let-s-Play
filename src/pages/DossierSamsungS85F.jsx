import React, { useRef } from 'react';
import '../dossier-article.css';
import '../news-article.css'; // galerie de captures : grille en colonnes
import { Link } from 'react-router-dom';
import useChapterVideo from '../lib/useChapterVideo';
import { youTubeEmbedUrl } from '../lib/videoPlayback';
import ArticleGallery from '../components/ArticleGallery';
import { getArticleGallery } from '../articleGalleries';

const videoId = 'xMb0k-M425s';
const gallery = getArticleGallery('dossier-samsung');

const chapters = [
  ['00:00', 0, 'Introduction'],
  ['00:52', 52, 'Le S85F OLED 77 pouces'],
  ['02:12', 132, 'GTA VI à 60 fps : comment ça marche'],
  ['03:27', 207, 'Les conseils aux parents'],
  ['03:57', 237, 'Les specs du S85F OLED'],
  ['05:16', 316, 'Pas de brûlure sur l’OLED ?'],
  ['05:34', 334, 'Les jeux testés sur le téléviseur'],
  ['06:29', 389, 'L’expérience visuelle'],
  ['07:01', 421, 'Conclusion'],
];

function Arrow() { return <span aria-hidden="true">↗</span>; }

export default function DossierSamsungS85F() {
  const videoRef = useRef(null);
  const { seekTo } = useChapterVideo(videoRef);

  return (
    <article className="dossier-article">
      <header className="dossier-hero wrap">
        <div className="section-label"><span><b>DOSSIER</b> / MATÉRIEL &amp; JEU</span><span>LECTURE LONGUE · 8 MIN</span></div>
        <div className="dossier-hero-copy">
          <p className="eyebrow"><span className="live-dot" /> Aya Ngamiw × Samsung</p>
          <h1>L’ÉCRAN<br /><em>COMPTE AUSSI.</em></h1>
          <p className="dossier-dek">Dans le showroom Samsung, Aya Ngamiw met le S85F OLED 77 pouces à l’épreuve sur GTA VI, Call of Duty, EA SPORTS FC 27 et Street Fighter 6 — et repose la seule question qui vaille : qu’est-ce qu’on demande vraiment à un écran de jeu en 2026 ?</p>
          <div className="dossier-byline"><span>PAR LA RÉDACTION LET’S PLAY</span><span>04.12.2026</span></div>
        </div>
      </header>

      <section className="dossier-reading wrap">
        <div className="dossier-video-block">
          <div className="dossier-video hud-frame" ref={videoRef}>
            <iframe src={youTubeEmbedUrl(videoId)} title="Samsung S85F 77 pouces OLED et GTA VI à 60 fps — Let’s Play Official" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
          </div>
          <p className="dossier-video-note">Épisode réalisé dans le showroom Samsung avec Aya Ngamiw : visite, entretien avec le Training Manager et sessions de jeu sur le S85F OLED 77 pouces.</p>
          {gallery ? <ArticleGallery {...gallery} /> : null}
        </div>

        <aside className="dossier-sidebar">
          <div className="dossier-sidebar-inner">
            <p className="dossier-kicker">DANS CET ÉPISODE</p>
            <h3>LE CHAPITRAGE</h3>
            <ol className="chapter-list">
              {chapters.map(([time, seconds, label]) => (
                <li key={time}>
                  <button type="button" onClick={() => seekTo(seconds)} aria-label={`Lire la vidéo du dossier à ${time} : ${label}`}>
                    <time>{time}</time>
                    <span>{label}</span>
                    <span aria-hidden="true">▸</span>
                  </button>
                </li>
              ))}
            </ol>
            <a className="button button-yellow dossier-sidebar-button" href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer">Voir l’épisode <Arrow /></a>
          </div>
        </aside>

        <div className="dossier-main-column">
          <div className="dossier-intro">
            <p className="dossier-kicker">LE SUJET</p>
            <p className="dossier-lead">Choisir un écran pour jouer ne se résume plus à comparer des diagonales. Il faut regarder ce que le téléviseur accepte en entrée, ce qu’il fait des images qu’il reçoit, et le temps qu’il met à répondre.</p>
            <p>Le showroom Samsung est un bon terrain d’observation : des dizaines de dalles, toutes les tailles, tous les prix, et une question qui revient dès qu’on branche une console. Le S85F OLED 77 pouces sert de fil rouge à l’épisode, avec une session GTA VI au centre et une promesse à vérifier — celle des 60 images par seconde.</p>
          </div>

          <div className="dossier-section-grid">
            <aside className="dossier-pullquote">« Un écran 120 Hz ne fabrique pas des images : il restitue celles que la console lui envoie. »</aside>
            <div>
              <h2>60 FPS,<br /><em>MODE D’EMPLOI.</em></h2>
              <p>À 60 images par seconde, chaque image dispose de 16,7 millisecondes pour être calculée et affichée. À 30 images, ce budget double, à 33,3 millisecondes. Toute la différence tient dans cette arithmétique : une dalle rapide ne compense pas un moteur de jeu qui plafonne, et un jeu fluide ne sauve pas un écran qui répond trop lentement.</p>
              <p>Le point mérite d’être posé clairement, parce que le titre de l’épisode est une question. GTA VI, sorti le 19 novembre 2026 sur PS5, PS5 Pro et Xbox Series X|S, vise 30 images par seconde sur toutes les consoles : Rockstar l’a écrit noir sur blanc à l’ouverture des préchargements, et Digital Foundry mesure une résolution interne d’environ 1440p, sans mode 40 ni 60 fps au lancement. Un téléviseur 120 Hz ne change pas ce plafond. Il rend simplement le 30 images le plus propre possible, et il laisse de la marge pour les jeux qui, eux, montent à 60 ou à 120.</p>
            </div>
          </div>

          <div className="dossier-dark-panel">
            <p className="dossier-kicker">LA FICHE TECHNIQUE</p>
            <h2>CE QU’IL<br /><em>ACCEPTE VRAIMENT.</em></h2>
            <p>Derrière la diagonale de 77 pouces, le S85F OLED est un écran 4K (3 840 × 2 160) à dalle 120 Hz, avec quatre entrées HDMI 2.1 capables de recevoir du 4K à 120 Hz. C’est cette combinaison — bande passante, fréquence et compatibilité — qui décide de ce qu’une PS5 ou une Xbox peut réellement envoyer.</p>
            <p>S’y ajoutent les outils qui comptent manette en main : le VRR FreeSync Premium pour absorber les variations d’images, l’ALLM qui bascule le téléviseur en mode jeu dès qu’une console démarre, et le HGiG pour que le HDR suive les réglages du jeu plutôt que ceux de la dalle. Le processeur NQ4 AI Gen2 et l’OLED HDR s’occupent du reste, y compris du HDR10+ adaptatif.</p>
          </div>

          <div className="dossier-section-grid dossier-section-grid-reverse">
            <div>
              <h2>PAS DE<br /><em>BRÛLURE ?</em></h2>
              <p>La question revient à chaque OLED, et l’épisode y consacre un chapitre entier. La réponse honnête tient en deux temps. D’abord, les constructeurs ont empilé des garde-fous : décalage régulier des pixels, baisse de luminosité des logos fixes, rafraîchissement des pixels, et économiseur d’écran déclenché après deux minutes d’image figée — une fonction que Samsung documente comme non désactivable.</p>
              <p>Ensuite, ces protections réduisent le risque, elles ne l’annulent pas. Une interface de jeu affichée des centaines d’heures au même endroit reste le pire cas de figure pour une dalle organique. Sur une utilisation familiale et variée — séries, sport, jeux différents — le sujet reste théorique ; sur un jeu de tir joué tous les soirs avec la même barre de vie, mieux vaut connaître les réglages Panel Care et ne pas pousser la luminosité en permanence.</p>
            </div>
            <aside className="dossier-stat-card"><strong>120</strong><span>HZ SUR LA DALLE,<br />4 ENTRÉES HDMI 2.1</span><b>VRR · ALLM · HGiG</b></aside>
          </div>

          <div className="dossier-section-grid">
            <aside className="dossier-pullquote">« La bonne diagonale est celle qui laisse encore de la place pour s’asseoir. »</aside>
            <div>
              <h2>LA TAILLE,<br /><em>ET LA DISTANCE.</em></h2>
              <p>Un 77 pouces impressionne dans un showroom, beaucoup moins dans un salon de 18 mètres carrés. Plus l’écran est grand, plus le recul nécessaire augmente : trop près, l’image perd en cohérence et l’œil fatigue ; trop loin, la définition 4K devient un argument théorique.</p>
              <p>L’épisode consacre aussi un passage aux parents, et ce n’est pas un détail. L’écran du salon est souvent partagé : dessins animés le matin, match l’après-midi, jeu le soir. Choisir un téléviseur, c’est arbitrer entre ces usages, pas seulement optimiser une session de jeu — et c’est peut-être là que le S85F, avec ses modes d’image et son traitement anti-reflet, trouve sa vraie place.</p>
            </div>
          </div>
        </div>

      </section>

      <section className="dossier-take wrap">
        <div><p className="eyebrow"><span className="live-dot" /> Le point de vue Let’s Play</p><h2>LE MATÉRIEL<br /><em>NE JOUE PAS SEUL.</em></h2></div>
        <p>Un bon téléviseur ne rend pas un jeu plus rapide : il rend visible ce que la console a calculé, sans le trahir. C’est un maillon de la chaîne, pas un argument de vente. La vraie question reste celle du jeu qu’on veut jouer, de la pièce où on le joue et du recul dont on dispose.</p>
      </section>

      <section className="dossier-next wrap">
        <div><p className="dossier-kicker">DOSSIER PRÉCÉDENT</p><h2>LA PS2,<br /><em>LA REINE.</em></h2></div>
        <Link className="button button-ghost" to="/dossiers/25-ans-playstation-2">Lire le dossier <Arrow /></Link>
      </section>
    </article>
  );
}
