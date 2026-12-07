import {useEffect, useState} from "react";
import {profile, education, tools} from "../data";
import {useTypewriter} from "../hooks";

const LOGO = [
  " ▄█████▄   ▄█████▄ ",
  "██     ██ ██       ",
  "██     ██ ██       ",
  "██  ▄▄ ██ ██       ",
  " ▀█████▀   ▀█████▀ ",
  "      ▀▀           "
];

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
        <h1 className={`hero__name ${step >= 1 ? "is-in" : ""}`}>
          <span className="glow">qi</span>
          <span className="hero__underscore">_</span>
          <span className="glow">chen</span>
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
          <div className="fetch__swatches" aria-hidden="true">
            {Array.from({length: 8}, (_, i) => (
              <span key={i} style={{"--i": i}} />
            ))}
          </div>
        </div>
      </aside>
    </header>
  );
}
