import {useEffect, useRef, useState} from "react";
import {hideMatrix} from "./store";
import {MONO, readColors, setupCanvas, withAlpha} from "./canvas";

const CHARS =
  "qich3n01アイウエオカキクケコサシスセソタチツテトナニヌネノ<>/{}$#".split("");
const SIZE = 16;

// Digital rain: shown for the Konami code and the `matrix` command.
export default function MatrixRain({message}) {
  const canvasRef = useRef(null);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ctx = setupCanvas(canvas, w, h);
    const c = readColors();
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, w, h);
    const cols = Math.ceil(w / SIZE);
    const drops = Array.from({length: cols}, () => Math.random() * -50);
    let raf;
    let last = 0;
    const frame = now => {
      if (now - last > 45) {
        last = now;
        ctx.fillStyle = withAlpha(c.bg, 0.16);
        ctx.fillRect(0, 0, w, h);
        ctx.font = `600 ${SIZE - 2}px ${MONO}`;
        for (let i = 0; i < cols; i++) {
          const y = drops[i] * SIZE;
          if (y > 0) {
            ctx.fillStyle = Math.random() < 0.08 ? c.fg : c.accent;
            ctx.fillText(
              CHARS[Math.floor(Math.random() * CHARS.length)],
              i * SIZE,
              y
            );
          }
          if (y > h && Math.random() > 0.97) drops[i] = 0;
          drops[i] += 1;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const end = () => setFading(true);
    const timer = setTimeout(end, message ? 5200 : 4200);
    const arm = setTimeout(() => {
      window.addEventListener("keydown", end);
      window.addEventListener("pointerdown", end);
    }, 600);
    return () => {
      clearTimeout(timer);
      clearTimeout(arm);
      window.removeEventListener("keydown", end);
      window.removeEventListener("pointerdown", end);
    };
  }, [message]);

  useEffect(() => {
    if (!fading) return;
    const t = setTimeout(hideMatrix, 600);
    return () => clearTimeout(t);
  }, [fading]);

  return (
    <div
      className={`matrix ${fading ? "is-fading" : ""}`}
      aria-hidden={!message}
    >
      <canvas ref={canvasRef} />
      <div className="matrix__msg" role={message ? "status" : undefined}>
        <p className="glow">
          {message ? "cheat code accepted" : "wake up, guest…"}
        </p>
        {message && <p>{message}</p>}
      </div>
    </div>
  );
}
