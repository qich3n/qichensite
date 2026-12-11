import {lazy, Suspense, useCallback, useEffect, useRef, useState} from "react";
import BootScreen from "./components/BootScreen";
import TopBar from "./components/TopBar";
import Hero from "./components/Hero";
import {
  About,
  Work,
  Projects,
  Stack,
  Education,
  Arcade,
  Contact
} from "./components/Sections";
import Terminal from "./components/Terminal";
import Footer from "./components/Footer";
import NotFound from "./components/NotFound";
import Toasts from "./components/Toasts";
import WildBug from "./components/WildBug";
import Screensaver from "./components/Screensaver";
import {
  arcadeStore,
  setAccent,
  showMatrix,
  unlock,
  useAccent,
  useArcade
} from "./arcade/store";
import {darken, withAlpha} from "./arcade/canvas";
import {useKonami, useReducedMotion} from "./hooks";

// The games and effects load on first use, so they don't slow the first paint.
const Cabinet = lazy(() => import("./arcade/Cabinet"));
const BugHunt = lazy(() => import("./arcade/BugHunt"));
const MatrixRain = lazy(() => import("./arcade/MatrixRain"));

const THEME_KEY = "qich3n:theme";

function initialTheme() {
  try {
    return localStorage.getItem(THEME_KEY) || "amber";
  } catch {
    return "amber";
  }
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const [booting, setBooting] = useState(true);
  const [bootKey, setBootKey] = useState(0);
  const [ready, setReady] = useState(false);
  const [termOpen, setTermOpen] = useState(false);
  const [theme, setTheme] = useState(initialTheme);
  const accent = useAccent();
  const {game, bugs, matrix, saver} = useArcade();
  const reduced = useReducedMotion();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  // A picked accent color overrides the theme's. On the light theme it's
  // darkened so text stays readable.
  useEffect(() => {
    const root = document.documentElement.style;
    if (!accent) {
      root.removeProperty("--accent");
      root.removeProperty("--glow");
      return;
    }
    const light = theme === "paper";
    root.setProperty("--accent", light ? darken(accent, 0.45) : accent);
    root.setProperty(
      "--glow",
      light ? "none" : `0 0 22px ${withAlpha(accent, 0.38)}`
    );
  }, [accent, theme]);

  const changeTheme = useCallback(next => {
    setTheme(next);
    setAccent(null);
    unlock("theme");
  }, []);

  // "/" or "`" opens the terminal (unless you're typing or playing).
  useEffect(() => {
    const onKey = e => {
      const typing = /input|textarea|select/i.test(e.target.tagName);
      const {game, bugs, saver} = arcadeStore.get();
      if (typing || booting || game || bugs || saver) return;
      if (e.key === "/" || e.key === "`") {
        e.preventDefault();
        setTermOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [booting]);

  // ↑ ↑ ↓ ↓ ← → ← → B A
  useKonami(
    useCallback(() => {
      const {game, bugs} = arcadeStore.get();
      if (booting || game || bugs) return;
      const first = unlock("konami");
      const wasSynth = themeRef.current === "synth";
      setTheme("synth");
      setAccent(null);
      if (!reduced) {
        showMatrix(
          first
            ? "synth theme unlocked · switch back anytime with ◐ in the footer"
            : wasSynth
              ? "you already know the code ;)"
              : "synth mode on"
        );
      }
    }, [booting, reduced])
  );

  const onBootDone = useCallback(() => {
    setBooting(false);
    setReady(true);
  }, []);

  const reboot = useCallback(() => {
    window.scrollTo({top: 0});
    setBootKey(k => k + 1);
    setBooting(true);
  }, []);

  if (path !== "/") return <NotFound path={path} />;

  const calm = ready && !booting && !termOpen && !game && !bugs && !matrix;

  return (
    <>
      {booting && (
        <BootScreen key={bootKey} full={bootKey > 0} onDone={onBootDone} />
      )}
      <a className="skip-link" href="#about">
        Skip to content
      </a>
      <TopBar onOpenTerminal={() => setTermOpen(true)} />
      <Hero ready={ready} onOpenTerminal={() => setTermOpen(true)} />
      <main>
        <About />
        <Work />
        <Projects />
        <Stack />
        <Education />
        <Arcade />
        <Contact />
      </main>
      <Footer onReboot={reboot} theme={theme} setTheme={changeTheme} />
      <Terminal
        isOpen={termOpen}
        onClose={() => setTermOpen(false)}
        theme={theme}
        setTheme={changeTheme}
        onReboot={reboot}
      />
      <Suspense fallback={null}>
        {game && <Cabinet key={game} gameId={game} />}
        {bugs && <BugHunt />}
        {matrix && <MatrixRain key={matrix.at} message={matrix.message} />}
      </Suspense>
      <WildBug enabled={calm && !saver} />
      <Screensaver enabled={calm} />
      <Toasts />
    </>
  );
}
