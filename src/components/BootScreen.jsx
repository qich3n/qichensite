import {useEffect, useRef, useState} from "react";
import {bootLog} from "../data";
import {useReducedMotion} from "../hooks";
import {unlock} from "../arcade/store";
import {sfx} from "../arcade/sound";

const SEEN_KEY = "qich3n:booted";

// The loading screen: the site "boots" Qi's history like an old terminal,
// then the screen collapses to a line and switches off like a CRT.
// - First visit in a session: full boot. Later page loads: a quick one.
// - Any key, click or tap skips ahead.
// - `full` forces the full sequence (used by the `reboot` command).
export default function BootScreen({onDone, full = false}) {
  const reduced = useReducedMotion();
  const quick = useRef(
    !full &&
      typeof sessionStorage !== "undefined" &&
      !!sessionStorage.getItem(SEEN_KEY)
  ).current;
  const [lines, setLines] = useState([]); // [{text, status, kind, typed}]
  const [phase, setPhase] = useState("typing"); // typing → off → gone
  const skipRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const sleep = ms =>
      new Promise(r => setTimeout(r, skipRef.current ? 0 : ms));

    async function run() {
      const instant = reduced || quick;
      setLines([]);
      if (full) sfx.boot();
      for (const [text, status] of bootLog) {
        if (cancelled) return;
        const kind = ["head", "note", "last"].includes(status) ? status : "ok";
        const line = {
          text,
          status: kind === "ok" ? status : null,
          kind,
          typed: 0
        };
        setLines(prev => [...prev, line]);
        if (!instant) {
          for (let i = 0; i <= text.length; i += 3) {
            if (cancelled) return;
            if (skipRef.current) break;
            line.typed = i;
            setLines(prev => [...prev.slice(0, -1), {...line}]);
            await sleep(9);
          }
        }
        line.typed = text.length;
        line.done = true;
        setLines(prev => [...prev.slice(0, -1), {...line}]);
        if (!instant) await sleep(kind === "head" ? 220 : 110);
      }
      await sleep(instant ? (reduced ? 650 : 280) : 520);
      if (cancelled) return;
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* private mode: fine */
      }
      setPhase("off");
      await new Promise(r => setTimeout(r, reduced ? 300 : 620));
      if (cancelled) return;
      setPhase("gone");
      onDone();
      // Sat through the whole thing, or skipped it? Both earn a trophy.
      if (!quick) unlock(skipRef.current && !reduced ? "skip" : "boot");
    }
    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const skip = () => {
      skipRef.current = true;
    };
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    document.documentElement.classList.add("is-booting");
    return () => {
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
      document.documentElement.classList.remove("is-booting");
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      className={`boot ${phase === "off" ? "boot--off" : ""} ${reduced ? "boot--reduced" : ""}`}
      role="status"
      aria-label="Loading qich3n.me"
    >
      <div className="boot__screen">
        <pre className="boot__log" aria-hidden="true">
          {lines.map((l, i) => (
            <div key={i} className={`boot__line boot__line--${l.kind}`}>
              <span className="boot__text">{l.text.slice(0, l.typed)}</span>
              {l.status && l.done && (
                <>
                  <span className="boot__dots" />
                  <span className="boot__status">
                    <b>[ ok ]</b> {l.status}
                  </span>
                </>
              )}
              {l.kind === "last" && l.done && <span className="cursor" />}
            </div>
          ))}
        </pre>
        <div className="boot__skip" aria-hidden="true">
          press any key to skip
        </div>
      </div>
    </div>
  );
}
