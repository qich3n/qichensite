import {useEffect, useRef, useState} from "react";
import {profile, about, work, projects, tools, education} from "../data";

const SECTIONS = ["about", "work", "projects", "stack", "education", "contact"];
const THEMES = ["amber", "green", "paper"];

const HELP = [
  ["help", "list commands"],
  ["whoami", "the short version"],
  ["about", "the longer version"],
  ["work", "where I've worked"],
  ["projects", "things I've built"],
  ["stack", "tools I use"],
  ["education", "degrees"],
  ["contact", "how to reach me"],
  ["resume", "open my resume"],
  ["github · linkedin · email", "open a link"],
  ["cd <section>", "jump to a section, e.g. cd projects"],
  ["theme [amber|green|paper]", "change the colors"],
  ["reboot", "watch the boot screen again"],
  ["clear · history · exit", ""]
];

const COMMANDS = [
  "help",
  "whoami",
  "about",
  "work",
  "projects",
  "ls",
  "stack",
  "skills",
  "education",
  "contact",
  "resume",
  "github",
  "linkedin",
  "email",
  "cd",
  "theme",
  "reboot",
  "clear",
  "history",
  "date",
  "echo",
  "sudo",
  "exit"
];

const open = url => window.open(url, "_blank", "noopener,noreferrer");
const Link = ({href, children}) => (
  <a href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);

export default function Terminal({isOpen, onClose, theme, setTheme, onReboot}) {
  const [lines, setLines] = useState(() => [
    {kind: "out", node: "qich3n.me shell. Type 'help' to see what I can do."}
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

  function run(raw) {
    const text = raw.trim();
    const [cmd = "", ...args] = text.split(/\s+/);
    const arg = args.join(" ");
    const out = [];
    const say = node => out.push({kind: "out", node});

    switch (cmd.toLowerCase()) {
      case "":
        break;
      case "help":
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
        work.forEach(w =>
          say(
            <span>
              <span className="accent">{w.date.padEnd(20)}</span>
              {w.role} @ {w.company}
            </span>
          )
        );
        break;
      case "projects":
      case "ls":
        projects.forEach(p =>
          say(
            <span>
              <span className="accent">{(p.slug + "/").padEnd(16)}</span>
              {p.blurb} <Link href={p.url}>open ↗</Link>
            </span>
          )
        );
        break;
      case "stack":
      case "skills":
        say(tools.join(" · "));
        break;
      case "education":
        education.forEach(e =>
          say(
            <span>
              <span className="accent">{e.date.padEnd(10)}</span>
              {e.degree}, {e.school}
            </span>
          )
        );
        break;
      case "contact":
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
      case "theme":
        if (!arg) {
          say(`current theme: ${theme}. Options: ${THEMES.join(", ")}`);
        } else if (THEMES.includes(arg)) {
          setTheme(arg);
          say(`theme set to ${arg}`);
        } else {
          say(`theme: unknown theme '${arg}'. Options: ${THEMES.join(", ")}`);
        }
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
          say("[sudo] password for guest: ********");
          say("permission granted. Opening an email to Qi…");
          window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(
            "Let's talk"
          )}`;
        } else {
          say(
            "guest is not in the sudoers file. This incident will be reported."
          );
          say(<span className="dim">(hint: try `sudo hire qi`)</span>);
        }
        break;
      case "rm":
        say("nice try.");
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

  function onKeyDown(e) {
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
      const [cmd, ...rest] = input.split(" ");
      if (rest.length === 0) {
        const match = COMMANDS.filter(c => c.startsWith(cmd.toLowerCase()));
        if (match.length === 1) setInput(match[0] + " ");
        else if (match.length > 1)
          setLines(prev => [...prev, {kind: "out", node: match.join("  ")}]);
      } else if (cmd === "cd" || cmd === "theme") {
        const pool = cmd === "cd" ? SECTIONS : THEMES;
        const match = pool.filter(s => s.startsWith(rest.join(" ")));
        if (match.length === 1) setInput(`${cmd} ${match[0]}`);
      }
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
