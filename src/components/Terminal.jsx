import {useEffect, useRef, useState} from "react";
import {profile, about, work, projects, tools, education} from "../data";
import {GAMES} from "../arcade/games";
import {
  ACHIEVEMENTS,
  SECRET_THEMES,
  availableThemes,
  achievementStore,
  play,
  scoreStore,
  showMatrix,
  startSaver,
  unlock
} from "../arcade/store";
import {setSound, sfx, soundStore} from "../arcade/sound";
import {LOGO} from "./logo";

const SECTIONS = [
  "about",
  "work",
  "projects",
  "stack",
  "education",
  "arcade",
  "contact"
];

const HELP = [
  ["help", "list commands"],
  ["whoami · about", "the short and the long version"],
  ["work · projects · stack · education", "the resume, as text"],
  ["contact · resume · github · linkedin", "get in touch"],
  ["ls [-a] · cat <file> · cd <section>", "look around"],
  ["games · play <game>", "snake, breakout, type, bugs"],
  ["trophies", "achievements you've unlocked"],
  ["theme [name] · sound [on|off]", "colors and beeps"],
  ["neofetch · fortune · cowsay <text>", "the classics"],
  ["matrix · screensaver · uptime", "more classics"],
  ["reboot · clear · history · exit", ""]
];

const COMMANDS = [
  "about",
  "achievements",
  "cat",
  "cd",
  "clear",
  "contact",
  "cowsay",
  "date",
  "echo",
  "education",
  "email",
  "exit",
  "fortune",
  "games",
  "github",
  "help",
  "history",
  "linkedin",
  "ls",
  "matrix",
  "neofetch",
  "play",
  "projects",
  "pwd",
  "reboot",
  "resume",
  "screensaver",
  "sound",
  "stack",
  "sudo",
  "theme",
  "trophies",
  "uptime",
  "whoami",
  "work"
];

const FILES = [
  "about.md",
  "stack.txt",
  "education.log",
  "contact.sh",
  "resume.pdf"
];
const HIDDEN = [".secrets", ".bash_history"];
const DIRS = ["projects", "arcade"];

const GAME_ALIASES = {
  snake: "snake",
  breakout: "breakout",
  type: "type",
  typing: "type",
  typeracer: "type",
  "type-racer": "type",
  bugs: "bugs",
  bug: "bugs",
  bughunt: "bugs",
  "bug-hunt": "bugs"
};

const THEME_HINTS = {
  synth: "an old school cheat code unlocks it",
  gold: "unlock every trophy first"
};

const FORTUNES = [
  [
    "Programs must be written for people to read, and only incidentally for machines to execute.",
    "Harold Abelson"
  ],
  ["Talk is cheap. Show me the code.", "Linus Torvalds"],
  ["Simplicity is prerequisite for reliability.", "Edsger W. Dijkstra"],
  [
    "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
    "Martin Fowler"
  ],
  ["Make it work, make it right, make it fast.", "Kent Beck"],
  [
    "Debugging is twice as hard as writing the code in the first place.",
    "Brian Kernighan"
  ],
  [
    "There are only two hard things in Computer Science: cache invalidation and naming things.",
    "Phil Karlton"
  ],
  ["First, solve the problem. Then, write the code.", "John Johnson"],
  ["It works on my machine.", "every developer, at least once"],
  ["There's no place like 127.0.0.1.", "unknown"]
];

const BASH_HISTORY = [
  "npm create vite@latest qich3n.me",
  "rm -rf node_modules && npm install",
  'git commit -m "boot sequence"',
  'git commit -m "fix: boot sequence too long"',
  'git commit -m "fix: boot sequence too short"',
  "./snake.exe --god-mode   # didn't work",
  "sudo hire qi"
];

const SECRETS = [
  ["↑ ↑ ↓ ↓ ← → ← → B A", "anywhere on the page"],
  ["hover (or tap) my name", "up at the top"],
  ["leave the page alone", "for a minute or so"],
  ["something crawls by", "now and then. catch it."],
  ["play bugs", "then squash 20 in one round"],
  ["sudo hire qi", "you know you want to"]
];

const open = url => window.open(url, "_blank", "noopener,noreferrer");
const Link = ({href, children}) => (
  <a href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);

function uptime() {
  const s = Math.floor(performance.now() / 1000);
  const m = Math.floor(s / 60);
  const clock = `${m}:${String(s % 60).padStart(2, "0")}`;
  const load = [0.42, 0.13, 0.37].map(n => (n + Math.random() / 5).toFixed(2));
  return `up ${clock}, 1 user, load averages: ${load.join(" ")}`;
}

function wrap(text, width) {
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if (line && (line + " " + word).length > width) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines.flatMap(l =>
    l.length > width ? l.match(new RegExp(`.{1,${width}}`, "g")) : [l]
  );
}

function cowsay(text) {
  const lines = wrap(text || "moo. hire qi.", 36);
  const w = Math.max(...lines.map(l => l.length));
  const pad = l => l.padEnd(w);
  const body =
    lines.length === 1
      ? [`< ${pad(lines[0])} >`]
      : lines.map((l, i) => {
          const [a, b] =
            i === 0
              ? ["/", "\\"]
              : i === lines.length - 1
                ? ["\\", "/"]
                : ["|", "|"];
          return `${a} ${pad(l)} ${b}`;
        });
  return [
    ` ${"_".repeat(w + 2)}`,
    ...body,
    ` ${"-".repeat(w + 2)}`,
    "        \\   ^__^",
    "         \\  (oo)\\_______",
    "            (__)\\       )\\/\\",
    "                ||----w |",
    "                ||     ||"
  ].join("\n");
}

export default function Terminal({isOpen, onClose, theme, setTheme, onReboot}) {
  const [lines, setLines] = useState(() => [
    {
      kind: "out",
      node: "qich3n.me shell. Type 'help' to see what I can do, or 'games' to play."
    }
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [hIndex, setHIndex] = useState(-1);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const lastFocus = useRef(null);

  useEffect(() => {
    if (isOpen) {
      lastFocus.current = document.activeElement;
      setTimeout(() => inputRef.current?.focus(), 30);
      unlock("shell");
    } else if (lastFocus.current) {
      lastFocus.current.focus?.();
    }
  }, [isOpen]);

  useEffect(() => {
    scrollRef.current?.scrollTo({top: scrollRef.current.scrollHeight});
  }, [lines]);

  function goTo(section) {
    onClose();
    setTimeout(() => {
      const el = document.getElementById(section === "~" ? "top" : section);
      el?.scrollIntoView({behavior: "smooth", block: "start"});
    }, 120);
  }

  // Closes the terminal, then runs `fn` once it has slid away.
  function thenClose(fn) {
    setTimeout(() => {
      onClose();
      setTimeout(fn, 160);
    }, 220);
  }

  function run(raw) {
    const text = raw.trim();
    const [cmd = "", ...args] = text.split(/\s+/);
    const arg = args.join(" ");
    const out = [];
    const say = node => out.push({kind: "out", node});

    const listProjects = () =>
      projects.forEach(p =>
        say(
          <span>
            <span className="accent">{(p.slug + "/").padEnd(16)}</span>
            {p.blurb} <Link href={p.url}>open ↗</Link>
          </span>
        )
      );

    const listGames = () => {
      const best = scoreStore.get().best;
      GAMES.forEach(g =>
        say(
          <span>
            <span className="accent">{g.file.padEnd(14)}</span>
            {g.blurb}{" "}
            <span className="dim">
              (best: {best[g.id] ?? 0} {g.scoreLabel})
            </span>
          </span>
        )
      );
      say(<span className="dim">run one with: play snake</span>);
    };

    const launch = name => {
      const id = GAME_ALIASES[name.toLowerCase()];
      if (!id) {
        say(`play: no such game: ${name}. Try: snake, breakout, type, bugs`);
        return;
      }
      const g = GAMES.find(x => x.id === id);
      say(`launching ${g.file}…`);
      thenClose(() => play(id));
    };

    const showWork = () =>
      work.forEach(w =>
        say(
          <span>
            <span className="accent">{w.date.padEnd(20)}</span>
            {w.role} @ {w.company}
          </span>
        )
      );

    const showEducation = () =>
      education.forEach(e =>
        say(
          <span>
            <span className="accent">{e.date.padEnd(10)}</span>
            {e.degree}, {e.school}
          </span>
        )
      );

    const showContact = () => {
      say(
        <span>
          email&nbsp;&nbsp;&nbsp;&nbsp;
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </span>
      );
      say(
        <span>
          github&nbsp;&nbsp;&nbsp;
          <Link href={profile.github}>{profile.github}</Link>
        </span>
      );
      say(
        <span>
          linkedin <Link href={profile.linkedin}>{profile.linkedin}</Link>
        </span>
      );
    };

    // Runs a game straight from ~/arcade: ./snake.exe
    const exe = /^\.\/(\w+)\.exe$/.exec(cmd);
    if (exe) {
      launch(exe[1]);
      setLines(prev => [...prev, {kind: "in", node: text}, ...out]);
      return;
    }

    switch (cmd.toLowerCase()) {
      case "":
        break;
      case "help":
        unlock("help");
        say(
          <div className="term__table">
            {HELP.map(([c, d]) => (
              <div key={c}>
                <span className="accent">{c}</span>
                <span className="dim">{d}</span>
              </div>
            ))}
          </div>
        );
        break;
      case "whoami":
        say(
          `${profile.name}: ${profile.role.toLowerCase()}. ${profile.tagline}`
        );
        break;
      case "about":
        about.forEach(p => say(p));
        break;
      case "work":
      case "experience":
        showWork();
        break;
      case "git":
        if (args[0] === "log") showWork();
        else say("git: this repo only supports 'git log'.");
        break;
      case "projects":
        listProjects();
        break;
      case "ls": {
        const all = args.some(a => /^-\w*a/.test(a));
        const path = (args.find(a => !a.startsWith("-")) || "~")
          .replace(/^~\/?/, "")
          .replace(/\/$/, "");
        if (!path || path === "~") {
          const names = [
            ...(all ? [".", "..", ...HIDDEN] : []),
            ...FILES,
            ...DIRS.map(d => d + "/")
          ];
          say(
            <span className="term__ls">
              {names.map(n => (
                <span
                  key={n}
                  className={
                    n.endsWith("/") ? "accent" : n.startsWith(".") ? "dim" : ""
                  }
                >
                  {n}
                </span>
              ))}
            </span>
          );
        } else if (path === "projects") {
          listProjects();
        } else if (path === "arcade") {
          listGames();
        } else {
          say(`ls: cannot access '${path}': No such file or directory`);
        }
        break;
      }
      case "cat": {
        const file = arg.replace(/^~\//, "");
        if (!file) say("cat: missing file name. Try: ls -a");
        else if (file === "about.md") about.forEach(p => say(p));
        else if (file === "stack.txt") say(tools.join(" · "));
        else if (file === "education.log") showEducation();
        else if (file === "contact.sh")
          say("#!/bin/sh — it's a script. Run it: ./contact.sh");
        else if (file === "resume.pdf") {
          say("binary file. Opening it in a new tab instead…");
          open(profile.resume);
        } else if (file === ".secrets") {
          unlock("secrets");
          say(<span className="dim"># things worth trying on qich3n.me</span>);
          SECRETS.forEach(([what, where]) =>
            say(
              <span>
                <span className="accent">{what.padEnd(24)}</span>
                <span className="dim">{where}</span>
              </span>
            )
          );
        } else if (file === ".bash_history") {
          BASH_HISTORY.forEach((h, i) =>
            say(`${String(i + 1).padStart(4)}  ${h}`)
          );
        } else if (DIRS.includes(file.replace(/\/$/, "")))
          say(`cat: ${file}: Is a directory`);
        else say(`cat: ${file}: No such file or directory`);
        break;
      }
      case "./contact.sh":
      case "contact":
        showContact();
        break;
      case "stack":
      case "skills":
        say(tools.join(" · "));
        break;
      case "education":
        showEducation();
        break;
      case "resume":
        say("opening resume…");
        open(profile.resume);
        break;
      case "github":
        say("opening github…");
        open(profile.github);
        break;
      case "linkedin":
        say("opening linkedin…");
        open(profile.linkedin);
        break;
      case "email":
      case "mail":
        say(`opening a new email to ${profile.email}…`);
        window.location.href = `mailto:${profile.email}`;
        break;
      case "games":
      case "arcade":
        listGames();
        break;
      case "play":
        if (!arg) listGames();
        else launch(args[0]);
        break;
      case "snake":
      case "breakout":
      case "bugs":
      case "typeracer":
        launch(cmd);
        break;
      case "trophies":
      case "achievements": {
        const {unlocked} = achievementStore.get();
        const got = ACHIEVEMENTS.filter(a => unlocked[a.id]).length;
        say(`${got}/${ACHIEVEMENTS.length} unlocked`);
        ACHIEVEMENTS.forEach(a =>
          say(
            unlocked[a.id] ? (
              <span>
                <span className="ok">[x]</span> {a.title.padEnd(16)}
                <span className="dim">{a.desc}</span>
              </span>
            ) : (
              <span className="dim">
                [ ] {a.title.padEnd(16)}
                {a.hint}
              </span>
            )
          )
        );
        break;
      }
      case "sound": {
        const on = soundStore.get().on;
        const next = arg === "on" ? true : arg === "off" ? false : !on;
        setSound(next);
        say(`sound ${next ? "on. beep boop." : "off."}`);
        break;
      }
      case "cd": {
        const target = arg.replace(/^~\/?/, "").replace(/\/$/, "") || "~";
        if (target === "~" || SECTIONS.includes(target)) {
          say(`cd ${target === "~" ? "~" : "~/" + target}`);
          goTo(target);
        } else {
          say(`cd: no such directory: ${arg}. Try: ${SECTIONS.join(", ")}`);
        }
        break;
      }
      case "pwd":
        say("/home/guest");
        break;
      case "theme": {
        const options = availableThemes();
        if (!arg) {
          say(`current theme: ${theme}. Options: ${options.join(", ")}`);
        } else if (options.includes(arg)) {
          setTheme(arg);
          say(`theme set to ${arg}`);
        } else if (SECRET_THEMES[arg]) {
          say(`theme: '${arg}' is locked. Hint: ${THEME_HINTS[arg]}.`);
        } else {
          say(`theme: unknown theme '${arg}'. Options: ${options.join(", ")}`);
        }
        break;
      }
      case "neofetch": {
        const {unlocked} = achievementStore.get();
        const rows = [
          ["os", "qich3n.me (react + vite)"],
          ["host", "your browser"],
          ["uptime", uptime().split(",")[0].replace("up ", "")],
          ["shell", "zsh (it's react)"],
          ["theme", theme],
          ["user", `${profile.name}, ${profile.role.toLowerCase()}`],
          ["trophies", `${Object.keys(unlocked).length}/${ACHIEVEMENTS.length}`]
        ];
        say(
          <span className="term__fetch">
            <span className="accent term__logo">{LOGO.join("\n")}</span>
            <span>
              <span className="accent">guest</span>@
              <span className="accent">qich3n.me</span>
              {"\n"}
              <span className="dim">{"-".repeat(15)}</span>
              {rows.map(([k, v]) => (
                <span key={k}>
                  {"\n"}
                  <span className="accent">{k.padEnd(9)}</span>
                  {v}
                </span>
              ))}
            </span>
          </span>
        );
        break;
      }
      case "fortune": {
        const [q, who] = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
        say(`"${q}"`);
        say(<span className="dim"> — {who}</span>);
        break;
      }
      case "cowsay":
        say(<span className="term__pre">{cowsay(arg)}</span>);
        break;
      case "matrix":
        say("wake up, guest…");
        thenClose(() => showMatrix(null));
        break;
      case "screensaver":
        say("starting screensaver. Move the mouse or press a key to wake.");
        thenClose(startSaver);
        break;
      case "uptime":
        say(uptime());
        break;
      case "reboot":
        say("rebooting…");
        setTimeout(() => {
          onClose();
          onReboot();
        }, 250);
        break;
      case "clear":
        setLines([]);
        return;
      case "history":
        [...history]
          .reverse()
          .forEach((h, i) => say(`${String(i + 1).padStart(3)}  ${h}`));
        break;
      case "date":
        say(new Date().toString());
        break;
      case "echo":
        say(arg);
        break;
      case "sudo":
        if (/hire/i.test(arg)) {
          unlock("hire");
          say("[sudo] password for guest: ********");
          say("permission granted. Opening an email to Qi…");
          window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(
            "Let's talk"
          )}`;
        } else {
          unlock("sudo");
          say(
            "guest is not in the sudoers file. This incident will be reported."
          );
          say(<span className="dim">(hint: try `sudo hire qi`)</span>);
        }
        break;
      case "rm":
        say("nice try.");
        break;
      case "vim":
      case "vi":
      case "nano":
      case "emacs":
        say("this is a read-only file system. (also, you'd never get out.)");
        break;
      case "hi":
      case "hello":
      case "hey":
        say("hey! Type 'help' to look around, or 'games' to play.");
        break;
      case "ping":
        say("pong");
        break;
      case "coffee":
        say("418: I'm a teapot.");
        break;
      case "exit":
      case "quit":
      case "logout":
        onClose();
        break;
      default:
        say(`command not found: ${cmd}. Type 'help' for a list.`);
    }

    setLines(prev => [...prev, {kind: "in", node: text}, ...out]);
  }

  function complete() {
    const [cmd, ...rest] = input.split(" ");
    if (rest.length === 0) {
      const match = COMMANDS.filter(c => c.startsWith(cmd.toLowerCase()));
      if (match.length === 1) setInput(match[0] + " ");
      else if (match.length > 1)
        setLines(prev => [...prev, {kind: "out", node: match.join("  ")}]);
      return;
    }
    const pools = {
      cd: SECTIONS,
      theme: availableThemes(),
      play: GAMES.map(g => g.id),
      sound: ["on", "off"],
      ls: ["projects", "arcade", "-a"],
      cat: [...FILES, ...HIDDEN]
    };
    const pool = pools[cmd];
    if (!pool) return;
    const part = rest.join(" ");
    const match = pool.filter(
      s => s.startsWith(part) && (part.startsWith(".") || !s.startsWith("."))
    );
    if (match.length === 1) setInput(`${cmd} ${match[0]}`);
    else if (match.length > 1)
      setLines(prev => [...prev, {kind: "out", node: match.join("  ")}]);
  }

  function onKeyDown(e) {
    if (e.key.length === 1 || e.key === "Backspace") sfx.key();
    if (e.key === "Enter") {
      run(input);
      if (input.trim()) setHistory(h => [input.trim(), ...h]);
      setInput("");
      setHIndex(-1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const i = Math.min(hIndex + 1, history.length - 1);
      if (i >= 0) {
        setHIndex(i);
        setInput(history[i]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const i = hIndex - 1;
      setHIndex(Math.max(i, -1));
      setInput(i >= 0 ? history[i] : "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "Escape") {
      onClose();
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  }

  return (
    <div
      className={`term ${isOpen ? "is-open" : ""}`}
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      <div className="term__backdrop" onClick={onClose} />
      <div
        className="term__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Interactive terminal"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="term__bar">
          <span>guest@qich3n.me — zsh</span>
          <button
            className="term__close"
            onClick={onClose}
            aria-label="Close terminal"
          >
            esc ✕
          </button>
        </div>
        <div className="term__scroll" ref={scrollRef}>
          {lines.map((l, i) =>
            l.kind === "in" ? (
              <div key={i} className="term__line">
                <span className="prompt">guest@qich3n:~$</span> {l.node}
              </div>
            ) : (
              <div key={i} className="term__line term__line--out">
                {l.node}
              </div>
            )
          )}
          <label className="term__input">
            <span className="prompt">guest@qich3n:~$</span>
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              spellCheck="false"
              autoComplete="off"
              autoCapitalize="off"
              aria-label="Terminal command"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
