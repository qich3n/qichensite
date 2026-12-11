import {useCallback, useEffect, useRef, useState} from "react";
import {arcadeStore, stopSaver, unlock} from "../arcade/store";
import {sfx} from "../arcade/sound";
import {local, useStore} from "../arcade/createStore";
import {useReducedMotion} from "../hooks";
import {LOGO} from "./logo";

const IDLE_MS = 75000;
const COLORS = [
  "#ffb000",
  "#3dff8f",
  "#36d6ff",
  "#a98bff",
  "#ff5fcf",
  "#ff7a59",
  "#f4f1ea"
];
const WAKE_EVENTS = [
  "pointermove",
  "pointerdown",
  "keydown",
  "wheel",
  "touchstart"
];

function Saver({onWake}) {
  const logoRef = useRef(null);
  const [color, setColor] = useState(0);
  const [corners, setCorners] = useState(() => local.get("qich3n:corners", 0));
  const [flash, setFlash] = useState(0);
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    const logo = logoRef.current;
    let x = Math.random() * Math.max(1, window.innerWidth - logo.offsetWidth);
    let y = Math.random() * Math.max(1, window.innerHeight - logo.offsetHeight);
    let vx = (Math.random() < 0.5 ? -1 : 1) * 165;
    let vy = (Math.random() < 0.5 ? -1 : 1) * 120;
    let ci = 0;
    let lastCorner = 0;
    let hits = local.get("qich3n:corners", 0);
    let last = performance.now();
    let raf;
    const tol = 16;
    const frame = now => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const maxX = window.innerWidth - logo.offsetWidth;
      const maxY = window.innerHeight - logo.offsetHeight;
      x += vx * dt;
      y += vy * dt;
      let hitX = false;
      let hitY = false;
      if (x <= 0) [x, vx, hitX] = [0, Math.abs(vx), true];
      else if (x >= maxX) [x, vx, hitX] = [maxX, -Math.abs(vx), true];
      if (y <= 0) [y, vy, hitY] = [0, Math.abs(vy), true];
      else if (y >= maxY) [y, vy, hitY] = [maxY, -Math.abs(vy), true];
      if (hitX || hitY) {
        ci = (ci + 1) % COLORS.length;
        setColor(ci);
        const corner =
          (hitX && hitY) ||
          (hitX && (y < tol || y > maxY - tol)) ||
          (hitY && (x < tol || x > maxX - tol));
        if (corner && now - lastCorner > 1500) {
          lastCorner = now;
          hits += 1;
          local.set("qich3n:corners", hits);
          setCorners(hits);
          setFlash(now);
          sfx.corner();
          unlock("corner");
        }
      }
      logo.style.transform = `translate(${x}px, ${y}px)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Wake on any input, after a short grace period. The overlay stays up
  // while it fades, so the waking click doesn't land on the page.
  useEffect(() => {
    let timer;
    let woke = false;
    const wake = () => {
      if (woke) return;
      woke = true;
      setWaking(true);
      timer = setTimeout(onWake, 280);
    };
    const arm = setTimeout(() => {
      WAKE_EVENTS.forEach(e =>
        window.addEventListener(e, wake, {once: true, passive: true})
      );
    }, 700);
    return () => {
      clearTimeout(arm);
      clearTimeout(timer);
      WAKE_EVENTS.forEach(e => window.removeEventListener(e, wake));
    };
  }, [onWake]);

  return (
    <div className={`saver ${waking ? "is-waking" : ""}`} aria-hidden="true">
      <div className="saver__logo" ref={logoRef} style={{color: COLORS[color]}}>
        <pre>{LOGO.join("\n")}</pre>
        <span>qich3n</span>
      </div>
      {flash > 0 && (
        <div className="saver__corner" key={flash}>
          ★ corner! ★
        </div>
      )}
      <p className="saver__hint">
        screensaver · move or press any key to wake · corner hits: {corners}
      </p>
    </div>
  );
}

// Kicks in after a while with no input (or via the `screensaver` command).
export default function Screensaver({enabled}) {
  const reduced = useReducedMotion();
  const forced = useStore(arcadeStore, s => s.saver);
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (!enabled || reduced) return;
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!document.hidden) setIdle(true);
      }, IDLE_MS);
    };
    const events = [...WAKE_EVENTS, "scroll"];
    events.forEach(e => window.addEventListener(e, reset, {passive: true}));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach(e => window.removeEventListener(e, reset));
    };
  }, [enabled, reduced]);

  const wake = useCallback(() => {
    setIdle(false);
    stopSaver();
  }, []);

  const on = forced || (idle && enabled && !reduced);
  return on ? <Saver onWake={wake} /> : null;
}
