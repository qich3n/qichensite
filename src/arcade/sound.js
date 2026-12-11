import {createStore, local} from "./createStore";

// Retro beeps synthesized with WebAudio. Off by default; the choice is saved.
const KEY = "qich3n:sound";
export const soundStore = createStore({on: local.get(KEY, false)});

export function setSound(on) {
  soundStore.set({on});
  local.set(KEY, on);
  if (on) sfx.blip();
}

let ctx = null;
function audio() {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone({
  freq = 440,
  dur = 0.08,
  type = "square",
  vol = 0.035,
  slide = 0,
  delay = 0
}) {
  if (!soundStore.get().on) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(30, freq + slide),
      t + dur
    );
  }
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise({dur = 0.08, vol = 0.05}) {
  if (!soundStore.get().on) return;
  const c = audio();
  if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++)
    data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  const gain = c.createGain();
  gain.gain.value = vol;
  src.buffer = buf;
  src.connect(gain).connect(c.destination);
  src.start();
}

export const sfx = {
  key: () => tone({freq: 1100 + Math.random() * 300, dur: 0.018, vol: 0.012}),
  blip: () => tone({freq: 660, dur: 0.06}),
  boot: () => tone({freq: 988, dur: 0.14, type: "square", vol: 0.03}),
  eat: () => {
    tone({freq: 520, dur: 0.05});
    tone({freq: 780, dur: 0.07, delay: 0.05});
  },
  hit: () => tone({freq: 240, dur: 0.05, type: "triangle", vol: 0.05}),
  brick: (row = 0) => tone({freq: 880 - row * 60, dur: 0.05, vol: 0.03}),
  squash: () => {
    noise({dur: 0.07, vol: 0.06});
    tone({freq: 160, dur: 0.08, type: "triangle", vol: 0.05});
  },
  lose: () =>
    tone({freq: 330, dur: 0.45, type: "sawtooth", vol: 0.03, slide: -250}),
  win: () =>
    [523, 659, 784, 1047].forEach((f, i) =>
      tone({freq: f, dur: 0.13, delay: i * 0.09, vol: 0.03})
    ),
  unlock: () =>
    [784, 1175, 1568].forEach((f, i) =>
      tone({freq: f, dur: 0.12, delay: i * 0.07, type: "triangle", vol: 0.05})
    ),
  corner: () =>
    [523, 784, 1047, 1568].forEach((f, i) =>
      tone({freq: f, dur: 0.18, delay: i * 0.11, type: "triangle", vol: 0.05})
    )
};
