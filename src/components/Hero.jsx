import {useEffect, useRef, useState} from "react";
import {profile, education, tools} from "../data";
import {useReducedMotion, useTypewriter} from "../hooks";
import {ACCENTS, setAccent, useAccent, useUnlocked} from "../arcade/store";
import {sfx} from "../arcade/sound";
import {LOGO} from "./logo";

const GLYPHS = "!<>-_\\/[]{}=+*^?#01";

// Scrambles from the current text to `target`, resolving left to right.
function useScramble(target) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (reduced || from.current === target) {
      from.current = target;
      setShown(target);
      return;
    }
    from.current = target;
    let frame = 0;
    const frames = 9;
    const id = setInterval(() => {
      frame += 1;
      const settled = Math.floor((frame / frames) * target.length);
      setShown(
        [...target]
          .map((ch, i) =>
            i < settled ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          )
          .join("")
      );
      if (frame >= frames) {
        clearInterval(id);
        setShown(target);
      }
    }, 38);
    return () => clearInterval(id);
  }, [target, reduced]);
  return shown;
}

function Swatches() {
  const accent = useAccent();
  const unlocked = useUnlocked();
  const pick = hex => {
    setAccent(hex);
    sfx.blip();
  };
  return (
    <div className="fetch__swatches">
      <div className="swatches" role="group" aria-label="Accent color">
        <button
          className="swatch swatch--reset"
          onClick={() => pick(null)}
          aria-pressed={!accent}
          title="theme default"
        >
          <span className="sr-only">Theme default</span>
        </button>
        {ACCENTS.map(a => (
          <button
            key={a.hex}
            className="swatch"
            style={{"--c": a.hex}}
            onClick={() => pick(a.hex)}
            aria-pressed={accent === a.hex}
            title={a.name}
          >
            <span className="sr-only">{a.name}</span>
          </button>
        ))}
        <span className="swatch swatch--fg" aria-hidden="true" />
      </div>
      {!unlocked.painter && (
        <span className="fetch__pick dim" aria-hidden="true">
          ← pick a color
        </span>
      )}
    </div>
  );
}

function lastLogin() {
  const d = new Date();
  const day = d.toLocaleDateString("en-US", {weekday: "short"});
  const mon = d.toLocaleDateString("en-US", {month: "short"});
  const time = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  return `Last login: ${day} ${mon} ${d.getDate()} ${time} on ttys001`;
}

export default function Hero({ready, onOpenTerminal}) {
  const [login] = useState(lastLogin);
  const [cmd, cmdDone] = useTypewriter("whoami", ready, {
    speed: 85,
    delay: 250
  });
  const [step, setStep] = useState(0);
  const [handle, setHandle] = useState(false);
  const last = useScramble(handle ? "ch3n" : "chen");

  useEffect(() => {
    if (!cmdDone) return;
    const t1 = setTimeout(() => setStep(1), 180);
    const t2 = setTimeout(() => setStep(2), 520);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [cmdDone]);

  const fetchRows = [
    ["user", `${profile.name} (${profile.handle})`],
    ["role", profile.role.toLowerCase()],
    ["stack", tools.slice(0, 3).join(" · ")],
    ...education.map((e, i) => [i === 0 ? "edu" : "", e.short]),
    ["status", profile.openToWork ? "open to work" : "heads down"],
    ["shell", "press /"]
  ];

  return (
    <header className="hero" id="top">
      <div className="hero__main">
        <p className="dim">{login}</p>
        <p className="prompt-line">
          <span className="prompt">qi@chen:~$</span> {cmd}
          {!cmdDone && <span className="cursor" />}
        </p>
        <h1
          className={`hero__name ${step >= 1 ? "is-in" : ""}`}
          aria-label={profile.name}
          onPointerEnter={e => e.pointerType === "mouse" && setHandle(true)}
          onPointerLeave={e => e.pointerType === "mouse" && setHandle(false)}
          onPointerUp={e => e.pointerType !== "mouse" && setHandle(h => !h)}
        >
          <span className="glow" aria-hidden="true">
            qi
          </span>
          <span className="hero__underscore" aria-hidden="true">
            _
          </span>
          <span className="glow hero__last" aria-hidden="true">
            {[...last].map((ch, i) => (
              <span key={i} className={ch === "3" ? "hero__three" : undefined}>
                {ch}
              </span>
            ))}
          </span>
        </h1>
        <div className={`hero__rest ${step >= 2 ? "is-in" : ""}`}>
          <p className="hero__tagline">
            {profile.role}. {profile.tagline}
          </p>
          {profile.openToWork && (
            <p className="status-pill">
              <span className="status-dot" /> open_to_work=true
            </p>
          )}
          <div className="hero__actions">
            <a
              className="btn btn--solid"
              href={profile.resume}
              target="_blank"
              rel="noreferrer"
            >
              ./resume ↗
            </a>
            <a className="btn" href="#contact">
              ./contact
            </a>
            <button className="btn btn--ghost" onClick={onOpenTerminal}>
              <kbd>/</kbd> open terminal
            </button>
          </div>
        </div>
      </div>

      <aside
        className={`fetch ${step >= 2 ? "is-in" : ""}`}
        aria-label="Quick facts"
      >
        <pre className="fetch__logo" aria-hidden="true">
          {LOGO.join("\n")}
        </pre>
        <div className="fetch__info">
          <p className="fetch__title">
            <span className="accent">qi</span>@
            <span className="accent">chen</span>
          </p>
          <p className="fetch__rule" aria-hidden="true">
            -----------
          </p>
          <dl>
            {fetchRows.map(([k, v], i) => (
              <div key={i} className="fetch__row">
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <Swatches />
        </div>
      </aside>
    </header>
  );
}
