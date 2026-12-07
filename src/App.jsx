import {useCallback, useEffect, useState} from "react";
import BootScreen from "./components/BootScreen";
import TopBar from "./components/TopBar";
import Hero from "./components/Hero";
import {
  About,
  Work,
  Projects,
  Stack,
  Education,
  Contact
} from "./components/Sections";
import Terminal from "./components/Terminal";
import Footer from "./components/Footer";
import NotFound from "./components/NotFound";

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

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  // "/" or "`" opens the terminal (unless you're typing somewhere).
  useEffect(() => {
    const onKey = e => {
      const typing = /input|textarea|select/i.test(e.target.tagName);
      if (!typing && !booting && (e.key === "/" || e.key === "`")) {
        e.preventDefault();
        setTermOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [booting]);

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
        <Contact />
      </main>
      <Footer onReboot={reboot} />
      <Terminal
        isOpen={termOpen}
        onClose={() => setTermOpen(false)}
        theme={theme}
        setTheme={setTheme}
        onReboot={reboot}
      />
    </>
  );
}
