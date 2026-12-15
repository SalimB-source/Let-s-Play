import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { RELEASES, dansUneCoque, useTextesTelechargement } from './gamesTelechargements.js';
import '../games/games.css';

// La vitrine est volontairement consacrée au Sablier : la carte ouvre son
// parcours navigateur ; les téléchargements restent des options secondaires.
const GAMES = [
  {
    id: 'sablier-de-bab-el',
    title: 'LE SABLIER DE BAB EL',
    thumb: 'sablier-de-bab-el-thumb.jpg',
    route: '/jeu/sablier-de-bab-el',
    telechargements: RELEASES.sablier,
  },
];

const HEAD = {
  fr: {
    eyebrow: 'LET’S PLAY · JEU EN LIGNE',
    h2a: 'JOUEZ EN LIGNE',
    h2b: 'AU SABLIER.',
    intro: 'Le RPG tactique de cartes de Let’s Play se lance directement dans votre navigateur — aucune application à télécharger.',
    play: 'JOUER EN LIGNE',
    playLabel: 'Jouer en ligne à',
    accountNote: 'Une connexion à un compte Let’s Play est nécessaire pour commencer.',
  },
  en: {
    eyebrow: 'LET’S PLAY · BROWSER GAME',
    h2a: 'PLAY ONLINE',
    h2b: 'THE HOURGLASS.',
    intro: 'Let’s Play’s tactical card RPG launches directly in your browser — no app download needed.',
    play: 'PLAY ONLINE',
    playLabel: 'Play online',
    accountNote: 'A Let’s Play account is required to start playing.',
  },
  ar: {
    eyebrow: 'LET’S PLAY · لعبة عبر المتصفح',
    h2a: 'العب عبر الإنترنت',
    h2b: 'ساعة باب الوادي.',
    intro: 'لعبة تقمص أدوار تكتيكية بالبطاقات، تُلعب مباشرة في المتصفح دون الحاجة إلى تنزيل تطبيق.',
    play: 'العب عبر الإنترنت',
    playLabel: 'العب عبر الإنترنت',
    accountNote: 'يلزم تسجيل الدخول إلى حساب Let’s Play لبدء اللعب.',
  },
};

/**
 * Rangée de téléchargements d'un jeu : Windows et Android. Masquée dans une
 * coque (`dansUneCoque`) — on est déjà dans l'application, et les liens en
 * sortiraient —, et absente pour un jeu qui n'a pas encore d'application.
 */
function TelechargementsJeu({ liens, textes, jeu }) {
  return (
    <div className="game-downloads" aria-label={`${textes.titre} — ${textes.windows} / ${textes.android}`}>
      <a className="game-download game-download--windows" href={liens.windows} rel="noopener" title={textes.aideWindows}>
        <span className="game-download__os" aria-hidden="true">⊞</span>
        <span className="game-download__nom">{textes.windows}<small>{textes.exe}</small></span>
      </a>
      <a className="game-download game-download--android" href={liens.apk} rel="noopener" title={textes.aideAndroid} aria-label={`${textes.telechargerApk} — ${jeu}`}>
        <span className="game-download__os" aria-hidden="true">▲</span>
        <span className="game-download__nom"><span className="game-download__android-court">{textes.android}<small>{textes.apk}</small></span><span className="game-download__android-mobile">{textes.telechargerApk}</span></span>
      </a>
    </div>
  );
}

export default function Games() {
  const { lang } = useLanguage();
  const head = HEAD[lang] || HEAD.fr;
  const textes = useTextesTelechargement();
  // Dans l'exe ou l'APK, proposer de télécharger l'application qu'on utilise
  // n'aurait aucun sens (et le lien sortirait de la coque).
  const montreTelechargements = !dansUneCoque();

  return (
    <section className="games-page wrap" id="jeux">
      <div className="section-label"><span>{head.eyebrow}</span><span>01 / 01</span></div>
      <div className="featured-dossiers-head games-page-head">
        <div>
          <p className="eyebrow"><span className="live-dot" /> {head.eyebrow}</p>
          <h2>{head.h2a}<br /><em>{head.h2b}</em></h2>
          <p className="games-page-intro">{head.intro}</p>
        </div>
      </div>

      <div className="games-grid">
        {GAMES.map((game, index) => {
          const contenu = (
            <>
              <div className="game-disc-stage" aria-hidden="true">
                <div className="game-disc">
                  <img className="game-disc__art" src={`${import.meta.env.BASE_URL}${game.thumb}`} alt="" loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
                  <span className="game-disc__sheen" />
                  <span className="game-disc__ring" />
                  <span className="game-disc__hole" />
                  <span className="game-disc__serial">LET’S PLAY · {String(index + 1).padStart(2, '0')}</span>
                </div>
              </div>
              <h3 className="game-disc-title">{game.title}</h3>
              <span className="game-disc-status">{head.play}<span aria-hidden="true"> →</span></span>
            </>
          );
          return (
            <article key={game.id} className="game-entry" data-game={game.id}>
              <Link className="game-disc-link" to={game.route} aria-label={`${head.playLabel} ${game.title}`}>
                {contenu}
              </Link>
              {/* Les téléchargements restent secondaires au lien de jeu en ligne. */}
              {montreTelechargements && game.telechargements && (
                <TelechargementsJeu liens={game.telechargements} textes={textes} jeu={game.title} />
              )}
            </article>
          );
        })}
      </div>
      <p className="games-page-account-note">{head.accountNote}</p>
    </section>
  );
}
