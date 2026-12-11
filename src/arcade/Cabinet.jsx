import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {GAME_BY_ID} from "./games";
import {closeGame, submitScore, unlock, useBest} from "./store";
import {sfx, setSound, soundStore} from "./sound";
import {useStore} from "./createStore";
import {readColors} from "./canvas";
import Snake from "./games/Snake";
import Breakout from "./games/Breakout";
import TypeRacer from "./games/TypeRacer";

const GAMES = {snake: Snake, breakout: Breakout, type: TypeRacer};

// The pop-up "arcade cabinet" every game runs in. It owns the game's
// lifecycle (ready → playing ⇄ paused → over), the score bar, keyboard
// shortcuts, and the start / pause / game-over screens.
export default function Cabinet({gameId}) {
  const meta = GAME_BY_ID[gameId];
  const Game = GAMES[gameId];
  const typing = gameId === "type";
  const best = useBest(gameId);
  const soundOn = useStore(soundStore, s => s.on);
  const [status, setStatus] = useState("ready");
  const [run, setRun] = useState(0);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState(null);
  const [colors, setColors] = useState(readColors);
  const panelRef = useRef(null);
  const overAt = useRef(0);

  const start = useCallback(() => setStatus("playing"), []);
  const restart = useCallback(() => {
    setScore(0);
    setResult(null);
    setRun(r => r + 1);
    setStatus("playing");
  }, []);
  const togglePause = useCallback(
    () =>
      setStatus(s =>
        s === "playing" ? "paused" : s === "paused" ? "playing" : s
      ),
    []
  );

  const api = useMemo(
    () => ({
      score: n => setScore(n),
      over: ({score: final, win = false, extra = ""}) => {
        const {best: newBest, isNew} = submitScore(gameId, final);
        overAt.current = performance.now();
        setResult({score: final, best: newBest, isNew, win, extra});
        setStatus("over");
      },
      unlock,
      sfx
    }),
    [gameId]
  );

  // Lock page scroll and move focus into the cabinet; restore on close.
  useEffect(() => {
    const prev = document.activeElement;
    document.documentElement.classList.add("is-locked");
    panelRef.current?.focus();
    return () => {
      document.documentElement.classList.remove("is-locked");
      prev?.focus?.();
    };
  }, []);

  // Shortcuts. While a typing game is running, letters belong to the game.
  useEffect(() => {
    const onKey = e => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeGame();
        return;
      }
      if (status === "playing" && typing) return;
      // Ignore stray keys for a moment after game over, so a key pressed
      // mid-action doesn't skip the results screen.
      if (status === "over" && performance.now() - overAt.current < 900) return;
      const k = e.key.toLowerCase();
      if ((e.key === " " || e.key === "Enter") && status !== "playing") {
        e.preventDefault();
        if (status === "ready") start();
        else if (status === "paused") togglePause();
        else restart();
      } else if (k === "p") {
        togglePause();
      } else if (k === "r" && status !== "ready") {
        restart();
      } else if (k === "m") {
        setSound(!soundStore.get().on);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [status, typing, start, restart, togglePause]);

  // Pause when the tab is hidden (the typing test keeps its own clock).
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && !typing)
        setStatus(s => (s === "playing" ? "paused" : s));
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [typing]);

  // Recolor the canvas when the theme or accent color changes.
  useEffect(() => {
    const mo = new MutationObserver(() => setColors(readColors()));
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "style"]
    });
    return () => mo.disconnect();
  }, []);

  return (
    <div
      className="cab"
      role="dialog"
      aria-modal="true"
      aria-label={`${meta.title}, a game`}
    >
      <div className="cab__backdrop" onClick={closeGame} />
      <div className="cab__panel" ref={panelRef} tabIndex={-1}>
        <div className="cab__bar">
          <span className="window__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="cab__file">~/arcade/{meta.file}</span>
          <span className="cab__score" aria-live="off">
            {meta.scoreLabel} <b>{score}</b>
            <span className="dim"> · best {best}</span>
          </span>
          <button
            className="cab__x"
            onClick={closeGame}
            aria-label="Close game"
          >
            esc ✕
          </button>
        </div>

        <div className="cab__screen">
          <Game key={run} status={status} api={api} colors={colors} />

          {status === "ready" && (
            <div className="cab__overlay">
              <p className="cab__title glow">{meta.title}</p>
              <p className="cab__blurb">{meta.blurb}</p>
              <button className="btn btn--solid" onClick={start} autoFocus>
                ▶ start
              </button>
              <p className="dim cab__small">or press space · {meta.controls}</p>
            </div>
          )}

          {status === "paused" && (
            <div className="cab__overlay">
              <p className="cab__title">paused</p>
              <button
                className="btn btn--solid"
                onClick={togglePause}
                autoFocus
              >
                ▶ resume
              </button>
              <p className="dim cab__small">space to resume · esc to quit</p>
            </div>
          )}

          {status === "over" && result && (
            <div className="cab__overlay" role="status">
              <p className={`cab__title ${result.win ? "ok" : "err"}`}>
                {result.win ? "you win!" : "game over"}
              </p>
              <p className="cab__final">
                <b className="glow">{result.score}</b> {meta.scoreLabel}
              </p>
              {result.extra && <p className="dim">{result.extra}</p>}
              <p className={result.isNew ? "ok" : "dim"}>
                {result.isNew ? "★ new high score!" : `best: ${result.best}`}
              </p>
              <div className="cab__actions">
                <button className="btn btn--solid" onClick={restart} autoFocus>
                  ↻ play again
                </button>
                <button className="btn" onClick={closeGame}>
                  quit
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="cab__foot">
          <span className="dim cab__controls">{meta.controls}</span>
          <span className="cab__btns">
            {!typing && (
              <button
                onClick={togglePause}
                disabled={status === "ready" || status === "over"}
              >
                [p] {status === "paused" ? "resume" : "pause"}
              </button>
            )}
            <button onClick={restart}>[r] restart</button>
            <button onClick={() => setSound(!soundOn)} aria-pressed={soundOn}>
              [m] sound {soundOn ? "on" : "off"}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
