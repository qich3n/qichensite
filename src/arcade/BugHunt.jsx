import {useCallback, useEffect, useRef, useState} from "react";
import {closeBugs, submitScore, unlock, useBest} from "./store";
import {sfx} from "./sound";
import {MONO, readColors, setupCanvas} from "./canvas";

// Bugs crawl over the real page; squash as many as you can in 20 seconds.
const DURATION = 20;
const rand = (a, b) => a + Math.random() * (b - a);

export function drawBug(ctx, x, y, angle, size, phase, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(1.3, size * 0.14);
  for (let i = -1; i <= 1; i++) {
    const swing = Math.sin(phase + i * 1.4) * size * 0.28;
    const bx = i * size * 0.42;
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx + swing, -size * 0.98);
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx - swing, size * 0.98);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(size * 0.95, -size * 0.12);
  ctx.lineTo(size * 1.38, -size * 0.5);
  ctx.moveTo(size * 0.95, size * 0.12);
  ctx.lineTo(size * 1.38, size * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-size * 0.05, 0, size * 0.78, size * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size * 0.78, 0, size * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-size * 0.75, 0);
  ctx.lineTo(size * 0.5, 0);
  ctx.stroke();
  ctx.restore();
}

function spawn(w, h) {
  const fast = Math.random() < 0.2;
  const m = 24;
  const side = Math.floor(Math.random() * 4);
  let x;
  let y;
  let angle;
  if (side === 0)
    [x, y, angle] = [-m, rand(h * 0.15, h * 0.9), rand(-0.6, 0.6)];
  else if (side === 1)
    [x, y, angle] = [w + m, rand(h * 0.15, h * 0.9), Math.PI + rand(-0.6, 0.6)];
  else if (side === 2)
    [x, y, angle] = [rand(w * 0.1, w * 0.9), -m, Math.PI / 2 + rand(-0.6, 0.6)];
  else
    [x, y, angle] = [
      rand(w * 0.1, w * 0.9),
      h + m,
      -Math.PI / 2 + rand(-0.6, 0.6)
    ];
  return {
    x,
    y,
    angle,
    turn: 0,
    fast,
    speed: fast ? rand(150, 195) : rand(55, 100),
    size: fast ? 9 : rand(11, 14),
    phase: rand(0, 6),
    age: 0
  };
}

export default function BugHunt() {
  const canvasRef = useRef(null);
  const sim = useRef(null);
  const [phase, setPhase] = useState("ready");
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(DURATION);
  const [result, setResult] = useState(null);
  const best = useBest("bugs");
  const overAt = useRef(0);

  const start = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    sim.current = {
      bugs: Array.from({length: 5}, () => spawn(w, h)),
      splats: [],
      pops: [],
      misses: [],
      t: 0,
      spawnIn: 0.6,
      score: 0
    };
    setScore(0);
    setLeft(DURATION);
    setResult(null);
    setPhase("playing");
  }, []);

  const finish = useCallback(() => {
    const s = sim.current;
    const {best: newBest, isNew} = submitScore("bugs", s.score);
    if (s.score >= 20) unlock("exterminator");
    sfx.win();
    overAt.current = performance.now();
    setResult({score: s.score, best: newBest, isNew});
    setPhase("over");
  }, []);

  useEffect(() => {
    document.documentElement.classList.add("is-locked");
    return () => document.documentElement.classList.remove("is-locked");
  }, []);

  useEffect(() => {
    const onKey = e => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeBugs();
      } else if ((e.key === " " || e.key === "Enter") && phase !== "playing") {
        if (phase === "over" && performance.now() - overAt.current < 700)
          return;
        e.preventDefault();
        start();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, start]);

  // simulation + drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    let ctx = setupCanvas(canvas, window.innerWidth, window.innerHeight);
    const onResize = () => {
      ctx = setupCanvas(canvas, window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);
    let colors = readColors();
    let raf;
    let last = performance.now();
    let shownLeft = DURATION;

    const frame = now => {
      const dt = Math.min((now - last) / 1000, 1 / 20);
      last = now;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      const s = sim.current;
      if (s) {
        if (phase === "playing") {
          s.t += dt;
          const remaining = Math.max(0, DURATION - s.t);
          if (Math.ceil(remaining) !== shownLeft) {
            shownLeft = Math.ceil(remaining);
            setLeft(shownLeft);
          }
          if (remaining <= 0) {
            if (!s.done) {
              s.done = true;
              finish();
            }
          } else {
            s.spawnIn -= dt;
            if (s.spawnIn <= 0 && s.bugs.length < 16) {
              s.bugs.push(spawn(w, h));
              s.spawnIn = Math.max(0.28, 0.8 - s.t * 0.028);
            }
            const cx = w / 2;
            const cy = h / 2;
            for (const b of s.bugs) {
              b.age += dt;
              b.turn = Math.max(
                -2.2,
                Math.min(2.2, b.turn + (Math.random() - 0.5) * 7 * dt)
              );
              b.angle += b.turn * dt;
              const margin = 40;
              const outside =
                b.x < margin ||
                b.x > w - margin ||
                b.y < margin + 50 ||
                b.y > h - margin;
              if (outside && b.age > 0.8) {
                const want = Math.atan2(cy - b.y, cx - b.x);
                let diff = want - b.angle;
                diff = Math.atan2(Math.sin(diff), Math.cos(diff));
                b.angle += diff * Math.min(1, 3 * dt);
              }
              b.x += Math.cos(b.angle) * b.speed * dt;
              b.y += Math.sin(b.angle) * b.speed * dt;
              b.phase += b.speed * dt * 0.22;
            }
          }
        }
        // splats
        s.splats = s.splats.filter(p => now - p.at < 2600);
        for (const p of s.splats) {
          const a = 1 - (now - p.at) / 2600;
          ctx.save();
          ctx.globalAlpha = a * 0.85;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2;
          ctx.translate(p.x, p.y);
          for (let i = 0; i < 8; i++) {
            const r = p.r * (i % 2 ? 1.6 : 1);
            ctx.rotate(Math.PI / 4);
            ctx.beginPath();
            ctx.moveTo(3, 0);
            ctx.lineTo(r, 0);
            ctx.stroke();
          }
          ctx.restore();
        }
        for (const b of s.bugs) {
          drawBug(
            ctx,
            b.x,
            b.y,
            b.angle,
            b.size,
            b.phase,
            b.fast ? colors.accent : colors.err
          );
        }
        // "+1" pops and miss rings
        s.pops = s.pops.filter(p => now - p.at < 700);
        ctx.font = `800 16px ${MONO}`;
        ctx.textAlign = "center";
        for (const p of s.pops) {
          const k = (now - p.at) / 700;
          ctx.globalAlpha = 1 - k;
          ctx.fillStyle = colors.ok;
          ctx.fillText(p.text, p.x, p.y - 18 - k * 26);
        }
        s.misses = s.misses.filter(p => now - p.at < 350);
        for (const p of s.misses) {
          const k = (now - p.at) / 350;
          ctx.globalAlpha = 1 - k;
          ctx.strokeStyle = colors.muted;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6 + k * 14, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const mo = new MutationObserver(() => {
      colors = readColors();
    });
    mo.observe(document.documentElement, {attributes: true});
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      mo.disconnect();
    };
  }, [phase, finish]);

  const onPointerDown = e => {
    const s = sim.current;
    if (phase !== "playing" || !s) return;
    const x = e.clientX;
    const y = e.clientY;
    let hit = -1;
    let bestDist = Infinity;
    s.bugs.forEach((b, i) => {
      const d = Math.hypot(b.x - x, b.y - y);
      if (d < b.size * 1.7 + 10 && d < bestDist) {
        bestDist = d;
        hit = i;
      }
    });
    const now = performance.now();
    if (hit === -1) {
      s.misses.push({x, y, at: now});
      return;
    }
    const [bug] = s.bugs.splice(hit, 1);
    const colors = readColors();
    s.splats.push({
      x: bug.x,
      y: bug.y,
      r: bug.size,
      at: now,
      color: bug.fast ? colors.accent : colors.err
    });
    s.pops.push({
      x: bug.x,
      y: bug.y,
      at: now,
      text: bug.fast ? "+1 fast!" : "+1"
    });
    s.score += 1;
    setScore(s.score);
    sfx.squash();
  };

  return (
    <div
      className="hunt"
      role="dialog"
      aria-modal="true"
      aria-label="Bug hunt game"
    >
      <canvas
        ref={canvasRef}
        className="hunt__canvas"
        onPointerDown={onPointerDown}
        role="img"
        aria-label="Bugs crawling over the page. Click them to squash them."
      />
      <div className="hunt__hud">
        <span>
          bugs <b>{score}</b>
        </span>
        <span>
          ⏱ <b>{phase === "playing" ? left : DURATION}s</b>
        </span>
        <span className="dim">best {best}</span>
        <button onClick={closeBugs} aria-label="Quit bug hunt">
          esc ✕
        </button>
      </div>

      {phase === "ready" && (
        <div className="hunt__card">
          <p className="cab__title glow">Bug hunt</p>
          <p>
            Bugs got loose on qich3n.me. Squash as many as you can in {DURATION}{" "}
            seconds. The fast yellow ones are slippery.
          </p>
          <div className="cab__actions">
            <button className="btn btn--solid" onClick={start} autoFocus>
              ▶ start
            </button>
            <button className="btn" onClick={closeBugs}>
              cancel
            </button>
          </div>
          <p className="dim cab__small">click or tap the bugs · esc to quit</p>
        </div>
      )}

      {phase === "over" && result && (
        <div className="hunt__card" role="status">
          <p className="cab__title">time's up</p>
          <p className="cab__final">
            <b className="glow">{result.score}</b> bugs squashed
          </p>
          <p className={result.isNew ? "ok" : "dim"}>
            {result.isNew ? "★ new high score!" : `best: ${result.best}`}
          </p>
          {result.score < 20 && (
            <p className="dim cab__small">
              squash 20 in one round for a trophy
            </p>
          )}
          <div className="cab__actions">
            <button className="btn btn--solid" onClick={start} autoFocus>
              ↻ again
            </button>
            <button className="btn" onClick={closeBugs}>
              close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
