// The arcade's cartridge list: shown in ~/arcade and used by `play <game>`.
export const GAMES = [
  {
    id: "snake",
    file: "snake.exe",
    title: "Snake",
    blurb:
      "Eat the letters in order to spell qich3n. Each letter grows the tail.",
    controls: "arrows / wasd · swipe on touch",
    scoreLabel: "score",
    preview: [
      "·  ·  ·  ·  ·  ·  ·  ·",
      "·  q  i  c  h  ■  ·  ·",
      "·  ·  ·  ·  ·  ■  ·  3",
      "·  ·  ·  ·  ·  ▶  ·  ·"
    ]
  },
  {
    id: "breakout",
    file: "breakout.exe",
    title: "Breakout",
    blurb: "Smash a wall built from my handle. The 3s are worth triple.",
    controls: "mouse / arrows · space to launch",
    scoreLabel: "score",
    preview: [
      "▆▆▆ ▆▆▆ ▆▆▆ ▆ ▆ ▆▆▆ ▆ ▆",
      "▆ ▆  ▆  ▆   ▆▆▆  ▆▆ ▆▆▆",
      "▆▆▆ ▆▆▆ ▆▆▆ ▆ ▆ ▆▆▆ ▆ ▆",
      "        ●    ▔▔▔▔▔     "
    ]
  },
  {
    id: "type",
    file: "type.exe",
    title: "Type racer",
    blurb:
      "Type real shell commands for 30 seconds. Score is words per minute.",
    controls: "just type",
    scoreLabel: "wpm",
    preview: ["qi@chen:~$ git push origin█", "", "⏱ 18s   wpm 64   acc 97%", ""]
  },
  {
    id: "bugs",
    file: "bugs.exe",
    title: "Bug hunt",
    blurb:
      "Bugs are loose on this page. Squash as many as you can in 20 seconds.",
    controls: "click / tap the bugs",
    scoreLabel: "bugs",
    preview: [
      " \\ /        \\ /",
      "-(o)-  ⟶   -(o)-   ✶",
      " / \\        / \\",
      ""
    ]
  }
];

export const GAME_BY_ID = Object.fromEntries(GAMES.map(g => [g.id, g]));
