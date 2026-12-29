import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAchievementAction } from '../../achievements/AchievementContext';
import { quizLabel } from '../../quizzesData';
import QuizConfetti from '../QuizConfetti';
import {
  playQuizAnswerSound, playQuizComboSound, playQuizLiveSound, playQuizResultFanfare, quizSoundEnabled,
  setQuizSoundEnabled, startQuizClock, stopQuizClock, unlockQuizAudio, updateQuizClock,
} from '../quizSounds';
import { streakLevel } from '../engine';
import { LIVE_DURATIONS, LIVE_REACTIONS, liveXp, previousRanks } from './liveApi';
import { fill } from './liveCopy';
import { useLiveRoom, useTimeLeft } from './useLiveRoom';

const SPIN_MS = 4200;
/** Difficulté d'une question → accent du lecteur solo (`.quiz-player--…`). */
const LEVEL_OF = { 1: 'easy', 2: 'medium', 3: 'hard' };

/** Teinte stable d'un joueur : la même sur tous les écrans du salon. */
function hueOf(id) {
  let hash = 0;
  for (const char of String(id)) hash = (hash * 31 + char.charCodeAt(0)) % 99991;
  return (hash * 137) % 360; // 137° : deux identifiants voisins restent bien distincts
}

function Avatar({ player, size = 44 }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="ql-avatar" style={{ '--hue': hueOf(player.id), '--size': `${size}px` }}>
      {player.avatar && !broken
        ? <img src={player.avatar} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
        : <span aria-hidden="true">{player.name.slice(0, 1).toUpperCase()}</span>}
      {player.reaction && <span key={player.reacted_at} className="ql-bubble" aria-hidden="true">{player.reaction}</span>}
    </span>
  );
}

function SoundToggle({ copy }) {
  const [on, setOn] = useState(quizSoundEnabled);
  const label = on ? copy.soundOff : copy.soundOn;
  return (
    <button type="button" className={`quiz-sound-toggle${on ? '' : ' is-muted'}`} aria-label={label} title={label} onClick={() => setOn(setQuizSoundEnabled(!on))}>
      <span aria-hidden="true">{on ? '🔊' : '🔇'}</span>
    </button>
  );
}

/** Le bandeau du lecteur solo : chrono à gauche, compteurs et son à droite. */
function Hud({ copy, left, total, calm = false, children }) {
  return (
    <div className="quiz-hud">
      <div className={`quiz-timer${!calm && left < 4000 ? ' is-low' : ''}`} role="timer">
        <span className="quiz-timer-count">{Math.ceil(left / 1000)}s</span>
        <span className="quiz-timer-track"><i style={{ width: `${Math.min(100, (left / total) * 100)}%` }} /></span>
      </div>
      {children}
      <SoundToggle copy={copy} />
    </div>
  );
}

/* ------------------------------------------------------------------ salon */

function Lobby({ state, copy, isHost, act, code }) {
  const [copied, setCopied] = useState(false);
  const host = state.players.find((p) => p.id === state.host_id);
  const link = `${window.location.origin}${(import.meta.env?.BASE_URL || '/').replace(/\/+$/, '')}/quizz/direct/${code}`;
  const known = useRef(state.players.length);
  useEffect(() => {
    if (state.players.length > known.current) playQuizLiveSound('join');
    known.current = state.players.length;
  }, [state.players.length]);

  const copyLink = async () => {
    try {
      if (navigator.share && window.matchMedia?.('(pointer: coarse)').matches) {
        await navigator.share({ title: state.name, url: link });
        return;
      }
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { /* partage annulé, ou presse-papiers refusé : le code reste affiché */ }
  };

  return (
    <div className="quiz-player">
      <div className="quiz-player-intro">
        <div className="quiz-chips">
          <span className="quiz-chip quiz-chip--daily">{copy.players} {state.players.length}/{state.max_players}</span>
          <span className="quiz-chip">{state.question_count} {copy.countLabel}</span>
        </div>
        <h1>{state.name}</h1>
        <div className="quiz-level ql-code">
          <div className="quiz-level-copy">
            <span className="quiz-level-meta">{copy.roomCode}</span>
            <span className="ql-num">{state.code}</span>
          </div>
          <button type="button" className="quiz-cta quiz-cta--ghost" onClick={copyLink}>{copied ? `✓ ${copy.copied}` : copy.copyLink}</button>
        </div>
        <div className="quiz-player-actions">
          {isHost
            ? <button type="button" className="quiz-cta quiz-cta--primary" onClick={() => { unlockQuizAudio(); act('start'); }}>{state.players.length > 1 ? copy.start : copy.startSolo} <span aria-hidden="true">↗</span></button>
            : <p className="ql-muted" role="status">{fill(copy.waitHost, { name: host?.name || '…' })}</p>}
          <SoundToggle copy={copy} />
        </div>

        <p className="quiz-levels-title">{copy.players}</p>
        <ul className="ql-crowd">
          {state.players.map((player, index) => (
            <li key={player.id} className={player.online ? '' : 'is-away'} style={{ '--i': index }}>
              <Avatar player={player} size={52} />
              <span className="ql-crowd-name">{player.name}</span>
              {player.id === state.host_id && <small className="is-host">♛ {copy.host}</small>}
              {player.id === state.me && player.id !== state.host_id && <small>{copy.you}</small>}
              {isHost && player.id !== state.me && (
                <button type="button" className="ql-kick" aria-label={fill(copy.kick, { name: player.name })} title={fill(copy.kick, { name: player.name })} onClick={() => act('kick', { value: player.id })}>×</button>
              )}
            </li>
          ))}
          {Array.from({ length: Math.min(5, state.max_players - state.players.length) }, (_, i) => (
            <li key={`empty-${i}`} aria-hidden="true"><span className="ql-seat" /></li>
          ))}
        </ul>

        <div className="quiz-confirm-rules">
          <h3 className="quiz-confirm-rulesTitle">{copy.rulesTitle}</h3>
          <ul className="quiz-confirm-list">
            {copy.rules.map((rule, index) => <li key={rule}><span aria-hidden="true">{['▤', '⏱', '⚡', '🔥', '★'][index]}</span> {fill(rule, { n: state.question_count })}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ vote & thème */

function Voters({ players, max, label }) {
  return (
    <span className="ql-voters" aria-label={label}>
      {players.slice(0, max).map((p) => <Avatar key={p.id} player={p} size={24} />)}
      {players.length > max && <b>+{players.length - max}</b>}
    </span>
  );
}

/** Les 5 thèmes, dans les cartes de la grille `/quizz`. */
function ThemeCards({ state, lang, copy, lit, onVote }) {
  const mine = state.players.find((p) => p.id === state.me)?.vote;
  return (
    <div className="ql-themes">
      {state.themes.map((theme) => {
        const voters = state.players.filter((p) => p.vote === theme.slug);
        const Tag = onVote ? 'button' : 'div';
        return (
          <Tag
            key={theme.slug}
            {...(onVote ? { type: 'button', 'aria-pressed': mine === theme.slug, onClick: () => onVote(theme.slug) } : {})}
            className={`quiz-card ql-theme${!lit && mine === theme.slug ? ' is-mine' : ''}${lit === theme.slug ? ' is-lit' : ''}${lit && lit !== theme.slug ? ' is-dim' : ''}`}
          >
            <span className="quiz-card-media hud-frame" aria-hidden="true">{theme.emoji}</span>
            <span className="quiz-card-copy">
              <h3>{quizLabel(theme.labels, lang)}</h3>
              <Voters players={voters} max={5} label={fill(copy.votes, { n: voters.length })} />
            </span>
          </Tag>
        );
      })}
    </div>
  );
}

function Vote({ state, lang, copy, act, left }) {
  return (
    <div className="quiz-player">
      <Hud copy={copy} left={left} total={LIVE_DURATIONS.vote} />
      <p className="quiz-progress-label"><span className="quiz-chip quiz-chip--daily">Vote</span> {copy.voteHint}</p>
      <h2 className="quiz-question">{copy.voteTitle}</h2>
      <ThemeCards state={state} lang={lang} copy={copy} onVote={(value) => { unlockQuizAudio(); act('vote', { value }); }} />
    </div>
  );
}

/** Cran de la roulette à l'instant `elapsed` : rapide, puis de plus en plus lent. */
function spinStep(elapsed, tied, winner) {
  const total = tied.length * Math.max(3, Math.round(18 / tied.length)) + tied.indexOf(winner);
  const t = Math.min(1, elapsed / SPIN_MS);
  return Math.min(total, Math.floor((1 - (1 - t) ** 3) * (total + 0.999)));
}

function ThemeReveal({ state, lang, copy, left }) {
  const elapsed = LIVE_DURATIONS.theme - left;
  const spinning = state.tied.length > 1 && elapsed < SPIN_MS;
  const step = spinning ? spinStep(elapsed, state.tied, state.theme) : -1;
  const count = left <= 3000 ? Math.ceil(left / 1000) : 0;
  const theme = state.themes.find((entry) => entry.slug === state.theme);
  const voted = state.players.some((p) => p.vote);

  useEffect(() => { if (step > 0) playQuizLiveSound('spin'); }, [step]);
  useEffect(() => { if (count > 0) playQuizLiveSound('count'); }, [count]);

  if (spinning) {
    return (
      <div className="quiz-player">
        <p className="quiz-progress-label"><span className="quiz-chip quiz-chip--daily">Vote</span></p>
        <h2 className="quiz-question" role="status">{voted ? copy.tieTitle : copy.noVoteTitle}</h2>
        <ThemeCards state={state} lang={lang} copy={copy} lit={state.tied[step % state.tied.length]} />
      </div>
    );
  }
  return (
    <div className="quiz-player">
      <div className="quiz-result">
        <p className="quiz-result-eyebrow">{count ? copy.getReady : copy.winTitle}</p>
        <h2 className="quiz-result-tier ql-champion ql-champion--theme">{quizLabel(theme?.labels, lang)}</h2>
        <p className="quiz-result-score">{state.question_count} {copy.countLabel}</p>
        {count
          ? <strong key={count} className="ql-num ql-count" role="timer">{count}</strong>
          : <span className="ql-emoji" aria-hidden="true">{theme?.emoji}</span>}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- question */

/** Classement animé : les lignes partent de l'ancien rang puis glissent. */
function MovingBoard({ state, copy, settled }) {
  const before = useMemo(() => previousRanks(state.players), [state.players]);
  const myRank = state.players.findIndex((p) => p.id === state.me);
  const shown = 5;
  const rows = state.players.filter((_, index) => index < shown || index === myRank);
  const slot = (rank) => (rank === myRank && myRank >= shown ? shown : rank);
  return (
    <section className="ql-board">
      <div className="section-label"><span>{copy.ranking}</span><span>{state.players.length} {copy.players}</span></div>
      <ol className="quiz-board-list" style={{ '--rows': rows.length }}>
        {rows.map((player) => {
          const rank = state.players.indexOf(player);
          const position = settled ? slot(rank) : Math.min(before[player.id], shown);
          const climbed = before[player.id] - rank;
          return (
            <li key={player.id} className={`quiz-board-row${player.id === state.me ? ' is-mine' : ''}`} style={{ transform: `translateY(calc(${position} * var(--row)))` }}>
              <span className="quiz-board-rank">{String((settled ? rank : before[player.id]) + 1).padStart(2, '0')}</span>
              <span className="quiz-board-name"><Avatar player={player} size={26} /><span className="ql-board-name">{player.name}{player.streak > 1 && <small> 🔥 ×{player.streak}</small>}</span></span>
              {settled && climbed > 0 && <span className="ql-up">▲ {climbed}</span>}
              <span className="quiz-board-score">⚡ {settled ? player.score : player.score - (player.gained || 0)}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Question puis révélation : un seul écran, rien ne bouge entre les deux. */
function Play({ state, lang, copy, act, left }) {
  const revealed = state.phase === 'reveal';
  const me = state.players.find((p) => p.id === state.me);
  // Le choix s'affiche au clic, sans attendre l'aller-retour ; le serveur
  // reste juge (il ignore un second clic).
  const [picked, setPicked] = useState(null);
  const locked = picked ?? me?.choice ?? null;
  const last = state.question_index === state.question_count - 1;
  const level = LEVEL_OF[state.question.difficulty];
  const online = state.players.filter((p) => p.online || p.answered);
  const myChoice = me?.choice ?? null;
  const right = revealed && myChoice !== null && myChoice === state.question.answer;
  const settled = left < LIVE_DURATIONS.reveal - 1300;
  const lines = right ? copy.right : copy.wrong;
  const history = state.history || [];
  const rights = history.filter(Boolean).length;
  // Avant la révélation, la série affichée est celle des questions passées.
  const streak = me?.streak || 0;

  const pick = (choice) => {
    if (revealed || locked !== null || left <= 0) return;
    unlockQuizAudio();
    setPicked(choice);
    act('answer', { choice, question_index: state.question_index }).catch(() => setPicked(null));
  };
  const pickRef = useRef(pick);
  pickRef.current = pick;
  useEffect(() => {
    const onKey = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (/^(input|textarea|select)$/i.test(event.target?.tagName || '')) return;
      if (/^[1-4]$/.test(event.key)) pickRef.current(Number(event.key) - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!revealed) {
      playQuizLiveSound('go');
      startQuizClock(LIVE_DURATIONS.question);
      return () => stopQuizClock();
    }
    playQuizAnswerSound(right, { timeout: myChoice === null });
    if (right && streak > 1) playQuizComboSound(streak);
    return undefined;
  // Une fois à l'arrivée de la question, une fois à sa révélation.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed]);
  useEffect(() => { if (!revealed) updateQuizClock(left, LIVE_DURATIONS.question); }, [left, revealed]);

  const choiceClass = (index) => {
    const classes = ['quiz-choice'];
    if (revealed) {
      classes.push('is-locked');
      if (index === state.question.answer) classes.push(index === myChoice ? 'is-correct' : 'is-reveal');
      else if (index === myChoice) classes.push('is-wrong');
    } else if (locked !== null) classes.push(index === locked ? 'is-picked' : 'is-off');
    return classes.join(' ');
  };

  return (
    <div className={`quiz-player quiz-player--${level} ql-play${revealed && !right ? ' is-shake' : ''}`}>
      <div className="quiz-pips" role="progressbar" aria-valuemin={1} aria-valuemax={state.question_count} aria-valuenow={state.question_index + 1}>
        {Array.from({ length: state.question_count }, (_, index) => {
          const done = index < history.length;
          const mark = done ? (history[index] ? ' is-right' : ' is-wrong') : index === state.question_index ? ' is-current' : '';
          return <i key={index} className={`quiz-pip${mark}`} />;
        })}
      </div>
      <Hud copy={copy} left={left} total={revealed ? LIVE_DURATIONS.reveal : LIVE_DURATIONS.question} calm={revealed}>
        <p className="quiz-live">
          <span className="quiz-live-item quiz-live-item--right">✓ <span key={rights} className="quiz-count-pop">{rights}</span></span>
          <span className="quiz-live-item quiz-live-item--wrong">✗ <span key={history.length - rights} className="quiz-count-pop">{history.length - rights}</span></span>
          <span className="quiz-live-item quiz-live-item--points">⚡ <span key={me?.score} className="quiz-count-pop">{me?.score || 0}</span></span>
          {streak >= 2 && <span key={streak} className={`quiz-live-item quiz-live-item--streak is-${streakLevel(streak)}`}>🔥 ×{streak}</span>}
        </p>
      </Hud>
      <p className="quiz-progress-label">
        <span className={`quiz-chip quiz-chip--${level}`}>{copy.difficulty[state.question.difficulty]}</span>
        {fill(copy.question, { n: state.question_index + 1, total: state.question_count })}
        {last && <span className="quiz-chip quiz-chip--daily">★ {copy.final}</span>}
      </p>
      <h2 className="quiz-question" dir="auto">{quizLabel(state.question.prompt, lang)}</h2>
      {revealed && (
        <p className={`quiz-verdict ${right ? 'is-right' : 'is-wrong'}`} role="status">
          <span>{myChoice === null ? copy.timeout : lines[state.question_index % lines.length]}</span>
          {right && (
            <span className="quiz-verdict-points">
              +{me.gained} {copy.points}
              {streak >= 2 && <span className="quiz-verdict-combo">COMBO ×{streak}</span>}
            </span>
          )}
        </p>
      )}
      <div className="quiz-choices">
        {state.question.choices.map((choice, index) => {
          const who = revealed ? state.players.filter((p) => p.choice === index) : [];
          return (
            <button
              key={index} type="button" data-key={index + 1} onClick={() => pick(index)}
              disabled={revealed || locked !== null} aria-pressed={locked === index}
              className={choiceClass(index)}
            >
              <span className="quiz-choice-label" dir="auto">{quizLabel(choice, lang)}</span>
              {who.length > 0 && <Voters players={who} max={5} />}
            </button>
          );
        })}
      </div>
      {revealed ? (
        <>
          <p className="ql-why" dir="auto">{quizLabel(state.question.why, lang)}</p>
          <MovingBoard state={state} copy={copy} settled={settled} />
        </>
      ) : (
        <div className="ql-status">
          <p className={locked !== null ? 'is-locked' : ''} role="status">{locked !== null ? `✓ ${copy.locked}` : `⌨ ${copy.keys}`}</p>
          <div className="ql-answered" role="img" aria-label={fill(copy.answeredCount, { n: online.filter((p) => p.answered).length, total: online.length })}>
            {online.map((p) => <span key={p.id} className={p.answered ? 'is-done' : ''}><Avatar player={p} size={26} /></span>)}
          </div>
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- podium */

function Podium({ state, lang, copy, isHost, act }) {
  const track = useAchievementAction();
  const { players } = state;
  const rank = players.findIndex((p) => p.id === state.me);
  const me = players[rank];
  const solo = players.length < 2;
  const xp = liveXp(state);
  const host = players.find((p) => p.id === state.host_id);
  const theme = state.themes.find((entry) => entry.slug === state.theme);
  const place = (index) => (index === 0 ? copy.first : fill(copy.place, { n: index + 1 }));

  useEffect(() => {
    const id = window.setTimeout(() => playQuizResultFanfare(rank === 0 ? 'legend' : rank < 3 ? 'veteran' : 'player'), 1200);
    if (xp > 0) track('quiz_live_played', { points: xp });
    return () => window.clearTimeout(id);
  // Une fois par manche : le composant est remonté à chaque nouvelle partie.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="quiz-player">
      <div className="quiz-result">
        <QuizConfetti />
        <p className="quiz-result-eyebrow">{quizLabel(theme?.labels, lang)} · {solo ? copy.soloTitle : copy.winner}</p>
        <h2 className="quiz-result-tier ql-champion">{solo ? `⚡ ${me?.score || 0}` : <><span aria-hidden="true">🏆 </span>{players[0].name}</>}</h2>
        {!solo && (
          <ol className="ql-podium">
            {players.slice(0, 3).map((player, index) => (
              <li key={player.id} className={`ql-step ql-step--${index + 1}`}>
                <Avatar player={player} size={index === 0 ? 64 : 50} />
                <span className="ql-step-name">{player.name}</span>
                <span className="ql-step-block"><b className="ql-num">{index + 1}</b><small>{player.score} {copy.points}</small></span>
              </li>
            ))}
          </ol>
        )}
        {me && (
          <ul className="quiz-stats">
            {!solo && <li className="quiz-stat"><strong>{place(rank)}</strong><span>{copy.statRank}</span></li>}
            <li className="quiz-stat"><strong>{me.score}</strong><span>{copy.points}</span></li>
            <li className="quiz-stat"><strong>{me.correct}/{state.question_count}</strong><span>{copy.statCorrect}</span></li>
            <li className="quiz-stat"><strong>×{Math.max(me.best_streak, 1)}</strong><span>{copy.statBest}</span></li>
          </ul>
        )}
        {xp > 0 && <span className="quiz-result-record">★ {fill(copy.xp, { n: xp })}</span>}
        <div className="quiz-result-actions">
          {isHost
            ? <button type="button" className="quiz-cta quiz-cta--primary" title={copy.rematchHint} onClick={() => { unlockQuizAudio(); act('start'); }}>{copy.rematch} <span aria-hidden="true">→</span></button>
            : <p className="ql-muted">{fill(copy.waitRematch, { name: host?.name || '…' })}</p>}
        </div>
      </div>
      {players.length > 3 && (
        <section className="quiz-board">
          <div className="section-label"><span>{copy.ranking}</span><span>{players.length} {copy.players}</span></div>
          <ol className="quiz-board-list">
            {players.map((player, index) => (
              <li key={player.id} className={`quiz-board-row${player.id === state.me ? ' is-mine' : ''}`}>
                <span className="quiz-board-rank">{String(index + 1).padStart(2, '0')}</span>
                <span className="quiz-board-name"><Avatar player={player} size={26} /><span className="ql-board-name">{player.name}</span></span>
                <span className="quiz-board-score">⚡ {player.score}<span className="quiz-board-detail">{player.correct}/{state.question_count}</span></span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- room */

export default function LiveRoom({ code, copy, lang, onExit }) {
  const { state, fatal, connected, now, act: rawAct } = useLiveRoom(code);
  const left = useTimeLeft(state?.phase_ends_at, now);
  const [error, setError] = useState(null);
  const scene = useRef(null);

  // Toute action ratée se dit au joueur ; `answer` a en plus besoin de le savoir.
  const act = async (action, args) => {
    setError(null);
    try {
      return await rawAct(action, args);
    } catch (e) {
      setError(copy.errors[e.code] || copy.errors.network);
      if (action === 'answer') throw e;
      return null;
    }
  };

  const phase = state?.phase;
  // Question et révélation partagent leur écran : pas de fondu entre les deux.
  const screen = phase === 'question' || phase === 'reveal' ? `play-${state.session}-${state.question_index}` : phase;
  useEffect(() => {
    // Chaque écran repart du haut (le précédent a pu faire défiler la page).
    if (!screen || !scene.current) return;
    const { top } = scene.current.getBoundingClientRect();
    if (top < 0) window.scrollBy({ top: top - 130 });
  }, [screen]);

  const label = (
    <section className="quiz-header wrap">
      <div className="section-label">
        <span>{copy.eyebrow}</span>
        <span className="ql-room-tools">
          {state && <span dir="ltr">{state.code}</span>}
          <button type="button" className="ql-leave" onClick={async () => { if (!fatal) await rawAct('leave').catch(() => {}); onExit(); }}>{copy.leave}</button>
        </span>
      </div>
    </section>
  );

  if (fatal) {
    return (
      <>
        {label}
        <section className="wrap"><div className="quiz-player"><div className="quiz-player-intro">
          <h2>{copy.errors[fatal]}</h2>
          <button type="button" className="quiz-cta quiz-cta--primary" onClick={onExit}>{copy.newRoom}</button>
        </div></div></section>
      </>
    );
  }
  if (!state) {
    return <>{label}<section className="wrap"><div className="quiz-player"><div className="quiz-player-intro"><p className="ql-muted" role="status">{connected ? copy.loading : copy.reconnecting}</p></div></div></section></>;
  }

  const isHost = state.host_id === state.me;
  return (
    <>
      {label}
      <section className="wrap" ref={scene}>
        {!connected && <p className="ql-error" role="alert">{copy.reconnecting}</p>}
        {error && <p className="ql-error" role="alert">{error}</p>}
        <div className="ql-scene" key={screen}>
          {phase === 'lobby' && <Lobby state={state} copy={copy} isHost={isHost} act={act} code={code} />}
          {phase === 'vote' && <Vote state={state} lang={lang} copy={copy} act={act} left={left} />}
          {phase === 'theme' && <ThemeReveal state={state} lang={lang} copy={copy} left={left} />}
          {(phase === 'question' || phase === 'reveal') && state.question && <Play state={state} lang={lang} copy={copy} act={act} left={left} />}
          {phase === 'finished' && <Podium state={state} lang={lang} copy={copy} isHost={isHost} act={act} />}
        </div>
        <div className="quiz-jokers ql-reactions">
          {LIVE_REACTIONS.map((emoji) => (
            <button key={emoji} type="button" className="quiz-joker" aria-label={fill(copy.react, { emoji })} onClick={() => act('react', { value: emoji })}>{emoji}</button>
          ))}
        </div>
      </section>
    </>
  );
}
