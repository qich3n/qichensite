import {useEffect, useState} from "react";
import {profile} from "../data";
import {ACHIEVEMENTS, availableThemes, useUnlocked} from "../arcade/store";
import {setSound, soundStore} from "../arcade/sound";
import {useStore} from "../arcade/createStore";

function useUptime() {
  const [secs, setSecs] = useState(() => Math.floor(performance.now() / 1000));
  useEffect(() => {
    const id = setInterval(
      () => setSecs(Math.floor(performance.now() / 1000)),
      1000
    );
    return () => clearInterval(id);
  }, []);
  const m = Math.floor(secs / 60);
  return `${m}:${String(secs % 60).padStart(2, "0")}`;
}

export default function Footer({onReboot, theme, setTheme}) {
  const uptime = useUptime();
  const unlocked = useUnlocked();
  const soundOn = useStore(soundStore, s => s.on);
  const got = ACHIEVEMENTS.filter(a => unlocked[a.id]).length;
  const themes = availableThemes(unlocked);
  const nextTheme = themes[(themes.indexOf(theme) + 1) % themes.length];

  return (
    <footer className="footer">
      <p>
        <span className="prompt">qi@chen:~$</span> logout
      </p>
      <p className="dim">Connection to {profile.handle}.me closed.</p>
      <div className="footer__row">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span className="dim">
          psst: press <kbd>/</kbd> and try <code>sudo hire qi</code>
        </span>
      </div>
      <div className="footer__row footer__tools">
        <span className="dim" title="time on this page">
          up {uptime}
        </span>
        <a href="#arcade">
          ★ {got}/{ACHIEVEMENTS.length} trophies
        </a>
        <button
          className="link-btn"
          onClick={() => setTheme(nextTheme)}
          title={`switch to ${nextTheme}`}
        >
          ◐ theme: {theme}
        </button>
        <button
          className="link-btn"
          onClick={() => setSound(!soundOn)}
          aria-pressed={soundOn}
        >
          ♪ sound: {soundOn ? "on" : "off"}
        </button>
        <button className="link-btn" onClick={onReboot}>
          ↻ reboot
        </button>
      </div>
    </footer>
  );
}
