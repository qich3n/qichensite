import {useEffect, useRef, useState} from "react";
import {unlock} from "../arcade/store";
import {sfx} from "../arcade/sound";
import {useReducedMotion} from "../hooks";

const SEEN_KEY = "qich3n:wildbug";

export function BugIcon({size = 36}) {
  return (
    <svg viewBox="-20 -20 40 40" width={size} height={size} aria-hidden="true">
      <g
        className="bug-legs"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M-5 0 L-8 -11 M-5 0 L-8 11 M1 0 L1 -12 M1 0 L1 12 M6 0 L9 -11 M6 0 L9 11" />
        <path d="M12 -2 L17 -8 M12 2 L17 8" />
      </g>
      <ellipse cx="-1" cy="0" rx="10" ry="7" fill="currentColor" />
      <circle cx="10" cy="0" r="4.5" fill="currentColor" />
      <path d="M-10 0 L7 0" stroke="rgba(0,0,0,.45)" strokeWidth="1" />
    </svg>
  );
}

// Once per visit, a single bug wanders across the screen. Catch it.
export default function WildBug({enabled}) {
  const reduced = useReducedMotion();
  const [bug, setBug] = useState(null);
  const [splat, setSplat] = useState(null);
  const ref = useRef(null);
  const pos = useRef({x: 0, y: 0});

  useEffect(() => {
    if (!enabled || bug) return;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch {
      return;
    }
    const t = setTimeout(
      () => {
        if (document.hidden) return;
        try {
          sessionStorage.setItem(SEEN_KEY, "1");
        } catch {
          /* ignore */
        }
        setBug({
          dir: Math.random() < 0.5 ? 1 : -1,
          y: window.innerHeight * (0.3 + Math.random() * 0.45)
        });
      },
      30000 + Math.random() * 40000
    );
    return () => clearTimeout(t);
  }, [enabled, bug]);

  useEffect(() => {
    if (!bug) return;
    const el = ref.current;
    const w = window.innerWidth;
    if (reduced) {
      // With reduced motion the bug doesn't crawl: it sits near the edge of
      // the screen for a while, then leaves.
      const x = w - 64;
      pos.current = {x, y: bug.y};
      el.style.transform = `translate(${x - 18}px, ${bug.y - 18}px) rotate(-90deg)`;
      const t = setTimeout(() => setBug(null), 15000);
      return () => clearTimeout(t);
    }
    const speed = 95;
    let x = bug.dir === 1 ? -40 : w + 40;
    const t0 = performance.now();
    let last = t0;
    let raf;
    const frame = now => {
      const dt = (now - last) / 1000;
      last = now;
      x += bug.dir * speed * dt;
      const t = (now - t0) / 1000;
      const y = bug.y + Math.sin(t * 2.2) * 18;
      const dy = Math.cos(t * 2.2) * 18 * 2.2;
      const angle = (Math.atan2(dy, bug.dir * speed) * 180) / Math.PI;
      pos.current = {x, y};
      el.style.transform = `translate(${x - 18}px, ${y - 18}px) rotate(${angle}deg)`;
      if ((bug.dir === 1 && x > w + 50) || (bug.dir === -1 && x < -50)) {
        setBug(null);
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [bug, reduced]);

  const squash = () => {
    setSplat({...pos.current});
    setBug(null);
    sfx.squash();
    unlock("wildbug");
    setTimeout(() => setSplat(null), 1500);
  };

  return (
    <>
      {bug && (
        <button
          ref={ref}
          className="wildbug"
          onClick={squash}
          aria-label="A bug got loose on the page. Click to squash it."
        >
          <BugIcon />
        </button>
      )}
      {splat && (
        <span
          className="wildbug__splat"
          style={{left: splat.x, top: splat.y}}
          aria-hidden="true"
        >
          ✶<span>got it!</span>
        </span>
      )}
    </>
  );
}
