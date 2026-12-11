import {useEffect, useRef, useState} from "react";
import {MONO, isCoarsePointer, roundRect, setupCanvas} from "../canvas";

// Snake, but the food is the letters of "qich3n", in order. Every letter
// eaten joins the tail, so the snake ends up spelling the handle.
const COLS = 24;
const ROWS = 16;
const CELL = 20;
const W = COLS * CELL;
const H = ROWS * CELL;
const WORD = "qich3n";
const KEYS = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  w: [0, -1],
  s: [0, 1],
  a: [-1, 0],
  d: [1, 0]
};

function placeFood(s) {
  const taken = new Set(s.snake.map(p => `${p.x},${p.y}`));
  const free = [];
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++)
      if (!taken.has(`${x},${y}`)) free.push({x, y});
  const spot = free[Math.floor(Math.random() * free.length)];
  s.food = {...spot, ch: WORD[s.idx]};
}

function freshState() {
  const s = {
    snake: [
      {x: 6, y: 8},
      {x: 5, y: 8},
      {x: 4, y: 8}
    ],
    dir: {x: 1, y: 0},
    queue: [],
    eaten: "",
    idx: 0,
    words: 0,
    score: 0,
    speed: 135,
    acc: 0,
    alive: true,
    flash: -1e9,
    food: null
  };
  placeFood(s);
  return s;
}

function draw(ctx, s, now, c) {
  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = c.line;
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++)
      ctx.fillRect(x * CELL + CELL / 2 - 1, y * CELL + CELL / 2 - 1, 2, 2);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // food: the next letter, pulsing
  const pulse = 0.5 + 0.5 * Math.sin(now / 160);
  ctx.save();
  ctx.font = `800 ${CELL + 2}px ${MONO}`;
  ctx.fillStyle = s.food.ch === "3" ? c.ok : c.accent;
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 6 + 12 * pulse;
  ctx.fillText(
    s.food.ch,
    s.food.x * CELL + CELL / 2,
    s.food.y * CELL + CELL / 2 + 1
  );
  ctx.restore();

  // snake: letters eaten so far sit on the tail end, in order
  const n = s.snake.length;
  ctx.font = `800 ${Math.round(CELL * 0.72)}px ${MONO}`;
  for (let i = n - 1; i >= 0; i--) {
    const p = s.snake[i];
    const fromTail = n - 1 - i;
    const ch = fromTail < s.eaten.length ? s.eaten[fromTail] : null;
    const x = p.x * CELL;
    const y = p.y * CELL;
    ctx.save();
    ctx.fillStyle = s.alive ? c.accent : c.err;
    if (i === 0) {
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 16;
    }
    roundRect(ctx, x + 1.5, y + 1.5, CELL - 3, CELL - 3, i === 0 ? 6 : 4);
    ctx.fill();
    ctx.restore();
    if (ch) {
      ctx.fillStyle = c.bg;
      ctx.fillText(ch, x + CELL / 2, y + CELL / 2 + 1);
    } else if (i === 0) {
      // eyes, looking where it's going
      const cx = x + CELL / 2;
      const cy = y + CELL / 2;
      const fx = s.dir.x * 4;
      const fy = s.dir.y * 4;
      const px = -s.dir.y * 4;
      const py = s.dir.x * 4;
      ctx.fillStyle = c.bg;
      ctx.fillRect(cx + fx + px - 1.5, cy + fy + py - 1.5, 3, 3);
      ctx.fillRect(cx + fx - px - 1.5, cy + fy - py - 1.5, 3, 3);
    }
  }

  // "qich3n ✓" when a word is completed
  const since = now - s.flash;
  if (since < 1200) {
    ctx.save();
    ctx.globalAlpha = 1 - since / 1200;
    ctx.font = `800 56px ${MONO}`;
    ctx.fillStyle = c.accent;
    ctx.shadowColor = c.accent;
    ctx.shadowBlur = 28;
    ctx.fillText("qich3n ✓", W / 2, H / 2 - since / 25);
    ctx.restore();
  }
}

export default function Snake({status, api, colors}) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  if (!stateRef.current) stateRef.current = freshState();
  const overTimer = useRef(null);
  const swipe = useRef(null);
  const [progress, setProgress] = useState({idx: 0, words: 0});
  const [coarse] = useState(isCoarsePointer);

  function turn(dx, dy) {
    const s = stateRef.current;
    const last = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
    if ((last.x === -dx && last.y === -dy) || (last.x === dx && last.y === dy))
      return;
    if (s.queue.length < 3) s.queue.push({x: dx, y: dy});
  }

  function step(s) {
    if (s.queue.length) s.dir = s.queue.shift();
    const head = s.snake[0];
    const nx = head.x + s.dir.x;
    const ny = head.y + s.dir.y;
    const eating = nx === s.food.x && ny === s.food.y;
    const body = eating ? s.snake : s.snake.slice(0, -1);
    const hitWall = nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS;
    if (hitWall || body.some(p => p.x === nx && p.y === ny)) {
      s.alive = false;
      api.sfx.lose();
      const extra = s.words
        ? `spelled qich3n ×${s.words}`
        : `${s.eaten.length} letter${s.eaten.length === 1 ? "" : "s"} eaten`;
      overTimer.current = setTimeout(
        () => api.over({score: s.score, extra}),
        700
      );
      return;
    }
    s.snake.unshift({x: nx, y: ny});
    if (!eating) {
      s.snake.pop();
      return;
    }
    s.eaten += s.food.ch;
    s.idx += 1;
    s.score += 10;
    if (s.idx === WORD.length) {
      s.idx = 0;
      s.words += 1;
      s.score += 50;
      s.flash = performance.now();
      api.unlock("snake");
      api.sfx.win();
    } else {
      api.sfx.eat();
    }
    s.speed = Math.max(65, s.speed - 3);
    api.score(s.score);
    setProgress({idx: s.idx, words: s.words});
    placeFood(s);
  }

  // keyboard
  useEffect(() => {
    const onKey = e => {
      const d = KEYS[e.key] || KEYS[e.key.toLowerCase()];
      if (!d) return;
      e.preventDefault();
      if (status === "playing") turn(d[0], d[1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [status]);

  // game loop: fixed-rate steps, drawn every frame
  useEffect(() => {
    const ctx = setupCanvas(canvasRef.current, W, H);
    let raf;
    let last = performance.now();
    const frame = now => {
      const s = stateRef.current;
      const dt = Math.min(now - last, 100);
      last = now;
      if (status === "playing" && s.alive) {
        s.acc += dt;
        while (s.acc >= s.speed && s.alive) {
          s.acc -= s.speed;
          step(s);
        }
      }
      draw(ctx, s, now, colors);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, colors]);

  useEffect(() => () => clearTimeout(overTimer.current), []);

  const onPointerDown = e => {
    swipe.current = {x: e.clientX, y: e.clientY};
  };
  const onPointerUp = e => {
    const t = swipe.current;
    swipe.current = null;
    if (!t || status !== "playing") return;
    const dx = e.clientX - t.x;
    const dy = e.clientY - t.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0);
    else turn(0, Math.sign(dy));
  };

  return (
    <div className="game game--snake">
      <div className="snake__word" aria-label={`${progress.idx} of 6 letters`}>
        {WORD.split("").map((ch, i) => (
          <span
            key={i}
            className={
              i < progress.idx
                ? "is-eaten"
                : i === progress.idx
                  ? "is-next"
                  : ""
            }
          >
            {ch}
          </span>
        ))}
        <span className="dim snake__count">×{progress.words}</span>
      </div>
      <canvas
        ref={canvasRef}
        className="game__canvas"
        style={{aspectRatio: `${W} / ${H}`}}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        aria-label="Snake board. Use the arrow keys to steer."
        role="img"
      />
      {coarse && (
        <div className="dpad" aria-hidden="true">
          <button onPointerDown={() => turn(0, -1)}>▲</button>
          <button onPointerDown={() => turn(-1, 0)}>◀</button>
          <button onPointerDown={() => turn(0, 1)}>▼</button>
          <button onPointerDown={() => turn(1, 0)}>▶</button>
        </div>
      )}
    </div>
  );
}
