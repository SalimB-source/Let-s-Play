import React, { useEffect, useState } from 'react';
import '../quiz.css';
import './live.css';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { unlockQuizAudio } from '../quizSounds';
import {
  LIVE_CODE_LENGTH, LIVE_QUESTION_COUNTS, LIVE_SEATS, cleanLiveCode, liveAction, liveEnabled,
} from './liveApi';
import { fill, liveCopy } from './liveCopy';
import { rememberLiveRoom } from './liveReturn';
import LiveRoom from './LiveRoom';

function SignInGate({ copy, code }) {
  const remember = () => rememberLiveRoom(code);
  return (
    <div className="quiz-player"><div className="quiz-player-intro">
      <h2>{code ? fill(copy.signInRoom, { code }) : copy.signInTitle}</h2>
      <p>{copy.signInText}</p>
      <div className="quiz-player-actions">
        <Link className="quiz-cta quiz-cta--primary" to="/auth?mode=signin" onClick={remember}>{copy.signIn}</Link>
        <Link className="quiz-cta quiz-cta--ghost" to="/auth?mode=signup" onClick={remember}>{copy.signUp}</Link>
      </div>
    </div></div>
  );
}

function CreateForm({ copy, onOpen }) {
  const [name, setName] = useState('');
  const [seats, setSeats] = useState(10);
  const [count, setCount] = useState(10);
  const [open, setOpen] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    unlockQuizAudio();
    setBusy(true);
    setError(null);
    try {
      const room = await liveAction('create', {
        name, max_players: seats, question_count: count, public: open,
      });
      onOpen(room.code);
    } catch (e) {
      setError(copy.errors[e.code] || copy.errors.network);
      setBusy(false);
    }
  };

  return (
    <form className="quiz-player-intro ql-form ql-create" onSubmit={submit}>
      <h2>{copy.createTitle}</h2>
      <label className="ql-field">
        <span>{copy.nameLabel}</span>
        <input type="text" value={name} maxLength={40} placeholder={copy.namePlaceholder} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="ql-field">
        <span>
          {copy.seatsLabel}
          <output>{seats === 1 ? copy.seatsOne : fill(copy.seatsValue, { n: seats })}</output>
        </span>
        <input
          type="range" min={LIVE_SEATS.min} max={LIVE_SEATS.max} value={seats}
          onChange={(e) => setSeats(Number(e.target.value))}
        />
      </label>
      <fieldset className="ql-field">
        <legend>{copy.countLabel}</legend>
        <div className="ql-counts">
          {LIVE_QUESTION_COUNTS.map((n) => (
            <label key={n} className={`quiz-filter-chip${n === count ? ' is-active' : ''}`}>
              <input type="radio" name="ql-count" checked={n === count} onChange={() => setCount(n)} />{n}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="ql-check">
        <input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} />
        <span>{copy.publicLabel}<small>{copy.publicHint}</small></span>
      </label>
      {error && <p className="ql-error" role="alert">{error}</p>}
      <button type="submit" className="quiz-cta quiz-cta--primary" disabled={busy}>{copy.create}</button>
    </form>
  );
}

function JoinForm({ copy, onOpen }) {
  const [code, setCode] = useState('');
  return (
    <form className="quiz-player-intro ql-form" onSubmit={(e) => { e.preventDefault(); if (code.length === LIVE_CODE_LENGTH) { unlockQuizAudio(); onOpen(code); } }}>
      <h2>{copy.joinTitle}</h2>
      <label className="ql-field">
        <span>{copy.codeLabel}</span>
        <input
          type="text" className="ql-code-input" dir="ltr" value={code} placeholder="·····" autoComplete="off" autoCapitalize="characters" spellCheck="false"
          onChange={(e) => setCode(cleanLiveCode(e.target.value))}
        />
      </label>
      <button type="submit" className="quiz-cta quiz-cta--primary" disabled={code.length !== LIVE_CODE_LENGTH}>{copy.join}</button>
    </form>
  );
}

function OpenRooms({ copy, onOpen }) {
  const [rooms, setRooms] = useState(null);
  useEffect(() => {
    let stopped = false;
    let timer = null;
    const load = async () => {
      if (document.visibilityState !== 'hidden') {
        try {
          const data = await liveAction('list');
          if (!stopped) setRooms(data.rooms);
        } catch { /* la prochaine lecture réessaiera */ }
      }
      if (!stopped) timer = window.setTimeout(load, 4000);
    };
    load();
    return () => { stopped = true; window.clearTimeout(timer); };
  }, []);

  return (
    <section className="quiz-player-intro">
      <h2>{copy.openTitle}</h2>
      {rooms && rooms.length === 0 && <p className="ql-muted">{copy.openEmpty}</p>}
      <ul className="ql-open">
        {(rooms || []).map((room) => (
          <li key={room.code} className="quiz-board-row">
            <span className="quiz-board-name">{room.name}<small>{fill(copy.hostedBy, { name: room.host_name })}{room.open ? '' : ` · ${copy.playing}`}</small></span>
            <span className="quiz-board-score">{room.players}/{room.max_players}</span>
            <button type="button" className="quiz-cta quiz-cta--ghost" disabled={room.players >= room.max_players} onClick={() => { unlockQuizAudio(); onOpen(room.code); }}>{copy.enter}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** `/quizz/direct` (accueil des rooms) et `/quizz/direct/:code` (une room). */
export default function LiveQuizPage() {
  const { code: rawCode } = useParams();
  const code = cleanLiveCode(rawCode);
  const { lang } = useLanguage();
  const { user, isDemo, loading } = useAuth();
  const navigate = useNavigate();
  const copy = liveCopy(lang);
  const signedIn = Boolean(user) && !isDemo;
  const open = (next) => navigate(`/quizz/direct/${next}`);

  if (rawCode && signedIn && liveEnabled()) {
    return (
      <div className="quiz-page ql-page ql-page--room">
        <LiveRoom key={code} code={code} copy={copy} lang={lang} onExit={() => navigate('/quizz/direct')} />
      </div>
    );
  }

  return (
    <div className="quiz-page ql-page">
      <section className="quiz-header wrap">
        <div className="section-label"><span>{copy.eyebrow}</span><Link to="/quizz">{copy.back}</Link></div>
        <h1>{copy.titleA}<br /><em>{copy.titleB}</em></h1>
        <p className="quiz-intro">{copy.intro}</p>
      </section>
      <section className="wrap">
        {!liveEnabled() && <div className="quiz-player"><div className="quiz-player-intro"><p className="ql-muted">{copy.offline}</p></div></div>}
        {liveEnabled() && !loading && !signedIn && <SignInGate copy={copy} code={code} />}
        {liveEnabled() && signedIn && (
          <div className="ql-hub">
            <CreateForm copy={copy} onOpen={open} />
            <div className="ql-hub-side">
              <JoinForm copy={copy} onOpen={open} />
              <OpenRooms copy={copy} onOpen={open} />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
