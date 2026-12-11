import {useEffect, useRef, useState} from "react";
import {MONO, clamp, roundRect, setupCanvas, toCanvas} from "../canvas";

// Breakout where the wall is "QICH3N" in a 5×7 pixel font.
// Every pixel is a brick; bricks in the 3 are worth triple.
const W = 480;
const H = 360;
const WORD = "QICH3N";
const FONT = {
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  3: ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  N: ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"]
};
const BW = 12;
const BH = 10;
const GRID_COLS = WORD.length * 6 - 1;
const LEFT = (W - GRID_COLS * BW) / 2;
const TOP = 52;
const PADDLE_W = 78;
const PADDLE_H = 8;
const PADDLE_Y = H - 26;
const R = 4;
const START_SPEED = 270;
const MAX_SPEED = 470;

function buildBricks() {
  const bricks = [];
  [...WORD].forEach((ch, li) => {
    FONT[ch].forEach((row, r) => {
      [...row].forEach((cell, c) => {
        if (cell !== "#") return;
        bricks.push({
          x: LEFT + (li * 6 + c) * BW,
          y: TOP + r * BH,
          row: r,
          three: ch === "3",
          alive: true
        });
      });
    });
  });
  return bricks;
}

function freshState() {
  return {
    bricks: buildBricks(),
    paddle: {x: W / 2 - PADDLE_W / 2, target: null},
    ball: {x: W / 2, y: PADDLE_Y - R - 1, vx: 0, vy: 0, stuck: true},
    speed: START_SPEED,
    lives: 3,
    score: 0,
    particles: [],
    keys: {left: false, right: false},
    done: false
  };
}

function hitBrick(s, b) {
  for (const k of s.bricks) {
    if (
      k.alive &&
      b.x + R > k.x &&
      b.x - R < k.x + BW &&
      b.y + R > k.y &&
      b.y - R < k.y + BH
    )
      return k;
  }
  return null;
}

function draw(ctx, s, now, c) {
  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, W, H);

  // bricks
  ctx.save();
  ctx.shadowBlur = 8;
  for (const k of s.bricks) {
    if (!k.alive) continue;
    ctx.fillStyle = k.three ? c.ok : c.accent;
    ctx.shadowColor = ctx.fillStyle;
    ctx.fillRect(k.x + 1, k.y + 1, BW - 2, BH - 2);
  }
  ctx.restore();

  // particles
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, p.life / 0.6);
    ctx.fillStyle = p.three ? c.ok : c.accent;
    ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
  }
  ctx.globalAlpha = 1;

  // paddle
  ctx.fillStyle = c.fg;
  roundRect(ctx, s.paddle.x, PADDLE_Y, PADDLE_W, PADDLE_H, 3);
  ctx.fill();

  // ball
  ctx.save();
  ctx.fillStyle = c.accent;
  ctx.shadowColor = c.accent;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(s.ball.x, s.ball.y, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // HUD
  ctx.font = `600 12px ${MONO}`;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillStyle = c.muted;
  ctx.fillText("lives", 12, 12);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < s.lives ? c.err : c.line;
    ctx.beginPath();
    ctx.arc(62 + i * 14, 19, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = "right";
  ctx.fillStyle = c.muted;
  const left = s.bricks.filter(k => k.alive).length;
  ctx.fillText(`bricks ${left}`, W - 12, 12);

  if (s.ball.stuck && !s.done) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = c.muted;
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(now / 250);
    ctx.fillText("click, tap or press space to launch", W / 2, PADDLE_Y - 40);
    ctx.globalAlpha = 1;
  }
}

export default function Breakout({status, api, colors}) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  if (!stateRef.current) stateRef.current = freshState();
  const timers = useRef([]);
  const [, force] = useState(0);

  function later(fn, ms) {
    timers.current.push(setTimeout(fn, ms));
  }

  function launch() {
    const s = stateRef.current;
    if (!s.ball.stuck || s.done) return;
    const ang = Math.random() * 0.6 - 0.3;
    s.ball.vx = s.speed * Math.sin(ang);
    s.ball.vy = -s.speed * Math.cos(ang);
    s.ball.stuck = false;
    api.sfx.blip();
  }

  function breakBrick(s, k) {
    k.alive = false;
    s.score += k.three ? 30 : 10;
    api.score(s.score);
    api.sfx.brick(k.row);
    s.speed = Math.min(MAX_SPEED, s.speed + 3);
    const b = s.ball;
    const m = Math.hypot(b.vx, b.vy) || 1;
    b.vx = (b.vx / m) * s.speed;
    b.vy = (b.vy / m) * s.speed;
    for (let i = 0; i < 7; i++) {
      s.particles.push({
        x: k.x + BW / 2,
        y: k.y + BH / 2,
        vx: (Math.random() - 0.5) * 180,
        vy: (Math.random() - 0.5) * 180,
        life: 0.6,
        three: k.three
      });
    }
    if (s.bricks.every(x => !x.alive)) {
      s.done = true;
      const bonus = s.lives * 100;
      s.score += bonus;
      api.score(s.score);
      api.unlock("breakout");
      api.sfx.win();
      later(
        () =>
          api.over({
            score: s.score,
            win: true,
            extra: `+${bonus} bonus for ${s.lives} ${s.lives === 1 ? "life" : "lives"} left`
          }),
        800
      );
    }
  }

  function loseLife(s) {
    s.lives -= 1;
    api.sfx.lose();
    force(n => n + 1);
    if (s.lives <= 0) {
      s.done = true;
      const broken = s.bricks.filter(k => !k.alive).length;
      later(
        () =>
          api.over({
            score: s.score,
            extra: `${broken}/${s.bricks.length} bricks smashed`
          }),
        600
      );
    } else {
      s.ball.stuck = true;
      s.ball.vx = s.ball.vy = 0;
    }
  }

  function update(s, dt) {
    const p = s.paddle;
    if (s.keys.left) p.x -= 470 * dt;
    if (s.keys.right) p.x += 470 * dt;
    if (p.target != null)
      p.x += (p.target - PADDLE_W / 2 - p.x) * Math.min(1, dt * 20);
    p.x = clamp(p.x, 4, W - PADDLE_W - 4);

    const b = s.ball;
    if (b.stuck) {
      b.x = p.x + PADDLE_W / 2;
      b.y = PADDLE_Y - R - 1;
      return;
    }
    const steps = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vy) * dt) / 3));
    const sdt = dt / steps;
    for (let i = 0; i < steps && !s.done; i++) {
      b.x += b.vx * sdt;
      if (b.x - R < 0) {
        b.x = R;
        b.vx = Math.abs(b.vx);
        api.sfx.hit();
      } else if (b.x + R > W) {
        b.x = W - R;
        b.vx = -Math.abs(b.vx);
        api.sfx.hit();
      }
      let k = hitBrick(s, b);
      if (k) {
        b.x -= b.vx * sdt;
        b.vx = -b.vx;
        breakBrick(s, k);
      }

      b.y += b.vy * sdt;
      if (b.y - R < 0) {
        b.y = R;
        b.vy = Math.abs(b.vy);
        api.sfx.hit();
      }
      k = hitBrick(s, b);
      if (k) {
        b.y -= b.vy * sdt;
        b.vy = -b.vy;
        breakBrick(s, k);
      }

      const onPaddle =
        b.vy > 0 &&
        b.y + R >= PADDLE_Y &&
        b.y + R <= PADDLE_Y + PADDLE_H + 6 &&
        b.x >= p.x - R &&
        b.x <= p.x + PADDLE_W + R;
      if (onPaddle) {
        const rel = clamp((b.x - (p.x + PADDLE_W / 2)) / (PADDLE_W / 2), -1, 1);
        const ang = rel * (Math.PI / 3);
        b.vx = s.speed * Math.sin(ang);
        b.vy = -s.speed * Math.cos(ang);
        b.y = PADDLE_Y - R - 0.5;
        api.sfx.hit();
      }

      if (b.y - R > H) {
        loseLife(s);
        return;
      }
    }
  }

  // keyboard
  useEffect(() => {
    const set = (e, down) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") {
        stateRef.current.keys.left = down;
        stateRef.current.paddle.target = null;
        e.preventDefault();
      } else if (k === "arrowright" || k === "d") {
        stateRef.current.keys.right = down;
        stateRef.current.paddle.target = null;
        e.preventDefault();
      } else if (down && e.key === " " && status === "playing") {
        e.preventDefault();
        launch();
      }
    };
    const onDown = e => set(e, true);
    const onUp = e => set(e, false);
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // loop
  useEffect(() => {
    const ctx = setupCanvas(canvasRef.current, W, H);
    let raf;
    let last = performance.now();
    const frame = now => {
      const s = stateRef.current;
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      if (status === "playing") {
        if (!s.done) update(s, dt);
        for (const p of s.particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 300 * dt;
          p.life -= dt;
        }
        s.particles = s.particles.filter(p => p.life > 0);
      }
      draw(ctx, s, now, colors);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, colors]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const onPointerMove = e => {
    if (e.pointerType !== "mouse" && e.buttons === 0) return;
    stateRef.current.paddle.target = toCanvas(e, canvasRef.current, W, H).x;
  };
  const onPointerDown = e => {
    stateRef.current.paddle.target = toCanvas(e, canvasRef.current, W, H).x;
    if (status === "playing") launch();
  };

  return (
    <div className="game">
      <canvas
        ref={canvasRef}
        className="game__canvas"
        style={{aspectRatio: `${W} / ${H}`}}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
        role="img"
        aria-label="Breakout. Move the paddle with the mouse or arrow keys; space launches the ball."
      />
    </div>
  );
}
