import {createStore, local, useStore} from "./createStore";
import {sfx} from "./sound";

/* ------------------------------------------------------------------ *
 * Achievements                                                        *
 * ------------------------------------------------------------------ */

export const ACHIEVEMENTS = [
  {
    id: "boot",
    icon: "[ok]",
    title: "Patience",
    hint: "Watch the whole boot sequence",
    desc: "Watched the whole boot sequence."
  },
  {
    id: "skip",
    icon: ">>",
    title: "Speedrunner",
    hint: "Skip the boot sequence",
    desc: "Skipped the boot sequence."
  },
  {
    id: "shell",
    icon: ">_",
    title: "Shell access",
    hint: "Open the terminal",
    desc: "Opened the terminal."
  },
  {
    id: "help",
    icon: "?",
    title: "RTFM",
    hint: "Ask the terminal for help",
    desc: "Read the manual."
  },
  {
    id: "sudo",
    icon: "#",
    title: "Nice try",
    hint: "Try to become root",
    desc: "This incident will be reported."
  },
  {
    id: "hire",
    icon: "@",
    title: "Hired?",
    hint: "Use sudo for good",
    desc: "Ran sudo hire qi."
  },
  {
    id: "theme",
    icon: "◐",
    title: "Chameleon",
    hint: "Change the theme",
    desc: "Changed the theme."
  },
  {
    id: "painter",
    icon: "▧",
    title: "Painter",
    hint: "Click a color in the neofetch card",
    desc: "Picked a new accent color."
  },
  {
    id: "explorer",
    icon: "~/",
    title: "Explorer",
    hint: "Visit every section",
    desc: "Scrolled through every section."
  },
  {
    id: "secrets",
    icon: "..",
    title: "Curious",
    hint: "Look for hidden files",
    desc: "Found the hidden file."
  },
  {
    id: "konami",
    icon: "↑↑",
    title: "Old school",
    hint: "↑ ↑ ↓ ↓ ← → ← → B A",
    desc: "Entered the Konami code."
  },
  {
    id: "snake",
    icon: "~~",
    title: "Snake charmer",
    hint: "Spell qich3n in Snake",
    desc: "Spelled qich3n in Snake."
  },
  {
    id: "breakout",
    icon: "▦",
    title: "Brick by brick",
    hint: "Clear the wall in Breakout",
    desc: "Smashed every brick."
  },
  {
    id: "typist",
    icon: "wpm",
    title: "Fast fingers",
    hint: "Type 40+ WPM in Type racer",
    desc: "Typed 40+ words per minute."
  },
  {
    id: "exterminator",
    icon: "x_x",
    title: "Exterminator",
    hint: "Squash 20 bugs in one round",
    desc: "Squashed 20 bugs in one round."
  },
  {
    id: "wildbug",
    icon: "*",
    title: "Pest control",
    hint: "Catch the bug that got loose",
    desc: "Caught the bug that got loose."
  },
  {
    id: "corner",
    icon: "⌟",
    title: "Perfect corner",
    hint: "Leave the screen alone for a while",
    desc: "Saw the logo hit the corner."
  },
  {
    id: "all",
    icon: "★",
    title: "Completionist",
    hint: "Unlock everything else",
    desc: "Unlocked everything. Theme 'gold' is yours."
  }
];

const BY_ID = Object.fromEntries(ACHIEVEMENTS.map(a => [a.id, a]));
const ACH_KEY = "qich3n:achievements";

export const achievementStore = createStore({unlocked: local.get(ACH_KEY, {})});

export function useUnlocked() {
  return useStore(achievementStore, s => s.unlocked);
}

export function isUnlocked(id) {
  return !!achievementStore.get().unlocked[id];
}

export function unlock(id) {
  const {unlocked} = achievementStore.get();
  if (unlocked[id] || !BY_ID[id]) return false;
  const next = {...unlocked, [id]: Date.now()};
  achievementStore.set({unlocked: next});
  local.set(ACH_KEY, next);
  const count = Object.keys(next).length;
  pushToast({...BY_ID[id], count, total: ACHIEVEMENTS.length});
  sfx.unlock();
  const everythingElse = ACHIEVEMENTS.every(a => a.id === "all" || next[a.id]);
  if (id !== "all" && everythingElse) setTimeout(() => unlock("all"), 1400);
  return true;
}

/* ------------------------------------------------------------------ *
 * Toasts                                                              *
 * ------------------------------------------------------------------ */

export const toastStore = createStore({list: []});
let toastId = 0;

export function pushToast(toast) {
  const id = ++toastId;
  toastStore.set(s => ({list: [...s.list, {...toast, key: id}].slice(-3)}));
  setTimeout(() => dismissToast(id), 5200);
}

export function dismissToast(id) {
  toastStore.set(s => ({list: s.list.filter(t => t.key !== id)}));
}

/* ------------------------------------------------------------------ *
 * High scores                                                         *
 * ------------------------------------------------------------------ */

const BEST_KEY = "qich3n:best";
export const scoreStore = createStore({best: local.get(BEST_KEY, {})});

export function useBest(game) {
  return useStore(scoreStore, s => s.best[game] ?? 0);
}

// Records a finished run. Returns {best, isNew}.
export function submitScore(game, score) {
  const prev = scoreStore.get().best[game] ?? 0;
  if (score <= prev) return {best: prev, isNew: false};
  const best = {...scoreStore.get().best, [game]: score};
  scoreStore.set({best});
  local.set(BEST_KEY, best);
  return {best: score, isNew: true};
}

/* ------------------------------------------------------------------ *
 * Themes and accent color                                             *
 * ------------------------------------------------------------------ */

export const BASE_THEMES = ["amber", "green", "paper"];
// secret theme -> achievement that unlocks it
export const SECRET_THEMES = {synth: "konami", gold: "all"};

export function availableThemes(unlocked = achievementStore.get().unlocked) {
  const secret = Object.entries(SECRET_THEMES)
    .filter(([, ach]) => unlocked[ach])
    .map(([t]) => t);
  return [...BASE_THEMES, ...secret];
}

export const ACCENTS = [
  {name: "amber", hex: "#ffb000"},
  {name: "mint", hex: "#3dff8f"},
  {name: "cyan", hex: "#36d6ff"},
  {name: "violet", hex: "#a98bff"},
  {name: "pink", hex: "#ff5fcf"},
  {name: "coral", hex: "#ff7a59"}
];

const ACCENT_KEY = "qich3n:accent";
export const accentStore = createStore({accent: local.get(ACCENT_KEY, null)});

export function useAccent() {
  return useStore(accentStore, s => s.accent);
}

export function setAccent(hex) {
  accentStore.set({accent: hex});
  local.set(ACCENT_KEY, hex);
  if (hex) unlock("painter");
}

/* ------------------------------------------------------------------ *
 * What's open: a cabinet game, the bug hunt, or the digital rain      *
 * ------------------------------------------------------------------ */

export const arcadeStore = createStore({
  game: null,
  bugs: false,
  matrix: null,
  saver: false
});

export function useArcade() {
  return useStore(arcadeStore);
}

export function play(id) {
  if (id === "bugs") arcadeStore.set({bugs: true, game: null});
  else arcadeStore.set({game: id, bugs: false});
}

export const closeGame = () => arcadeStore.set({game: null});
export const closeBugs = () => arcadeStore.set({bugs: false});
export const showMatrix = (message = null) =>
  arcadeStore.set({matrix: {message, at: Date.now()}});
export const hideMatrix = () => arcadeStore.set({matrix: null});
export const startSaver = () => arcadeStore.set({saver: true});
export const stopSaver = () => arcadeStore.set({saver: false});
