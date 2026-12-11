import {useEffect, useRef, useState} from "react";

// 30-second typing test made of shell commands from Qi's world.
const DURATION = 30;
const LINES = [
  "npm run build",
  'git commit -m "ship the redesign"',
  "git push origin master",
  "cd ~/projects/senzu && npm start",
  "docker compose up -d",
  "python3 train.py --epochs 10",
  "pip install -r requirements.txt",
  "curl -s https://qich3n.me | grep hire",
  "SELECT name FROM projects WHERE live = true;",
  'const qi = { role: "software engineer" };',
  "dotnet build MachineControl.sln",
  "kubectl get pods --all-namespaces",
  'grep -rn "TODO" src/ | wc -l',
  'echo "open to work" > status.txt',
  "npx vite build",
  "ssh guest@qich3n.me",
  "git checkout -b feature/arcade",
  "sudo hire qi"
];

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const countCorrect = (typed, target) => {
  let n = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) n++;
  return n;
};

export default function TypeRacer({status, api}) {
  const [order] = useState(() => shuffle(LINES));
  const [lineIdx, setLineIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [startAt, setStartAt] = useState(null);
  const [now, setNow] = useState(0);
  const stats = useRef({doneChars: 0, keys: 0, errors: 0, lines: 0});
  const finished = useRef(false);
  const inputRef = useRef(null);

  const target = order[lineIdx % order.length];
  const next = order[(lineIdx + 1) % order.length];
  const elapsed =
    startAt == null ? 0 : Math.min(DURATION, (now - startAt) / 1000);
  const correct = stats.current.doneChars + countCorrect(typed, target);
  const wpm = elapsed > 1 ? Math.round(correct / 5 / (elapsed / 60)) : 0;
  const {keys, errors} = stats.current;
  const acc = keys ? Math.round((100 * (keys - errors)) / keys) : 100;

  useEffect(() => {
    if (status === "playing") inputRef.current?.focus();
  }, [status]);

  useEffect(() => {
    if (status !== "playing" || startAt == null) return;
    const id = setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(id);
  }, [status, startAt]);

  useEffect(() => {
    api.score(wpm);
  }, [wpm, api]);

  useEffect(() => {
    if (finished.current || startAt == null || elapsed < DURATION) return;
    finished.current = true;
    const final = Math.round(correct / 5 / (DURATION / 60));
    if (final >= 40) api.unlock("typist");
    api.sfx.win();
    api.over({
      score: final,
      extra: `${acc}% accuracy · ${stats.current.lines} command${stats.current.lines === 1 ? "" : "s"}`
    });
  }, [elapsed, startAt, correct, acc, api]);

  const onChange = e => {
    if (status !== "playing" || finished.current) return;
    const val = e.target.value;
    if (startAt == null && val.length) {
      const t = performance.now();
      setStartAt(t);
      setNow(t);
    }
    if (val.length > typed.length) {
      for (let i = typed.length; i < val.length; i++) {
        stats.current.keys += 1;
        if (val[i] !== target[i]) stats.current.errors += 1;
      }
      api.sfx.key();
    }
    if (val.length >= target.length) {
      stats.current.doneChars += countCorrect(val, target);
      stats.current.lines += 1;
      setLineIdx(i => i + 1);
      setTyped("");
      api.sfx.blip();
    } else {
      setTyped(val);
    }
  };

  return (
    <div className="game type" onClick={() => inputRef.current?.focus()}>
      <div className="type__hud">
        <span>
          ⏱ <b>{Math.ceil(DURATION - elapsed)}s</b>
        </span>
        <span>
          wpm <b>{wpm}</b>
        </span>
        <span>
          acc <b>{acc}%</b>
        </span>
        <span className="dim">done {stats.current.lines}</span>
      </div>
      <div className="type__bar" aria-hidden="true">
        <span style={{transform: `scaleX(${elapsed / DURATION})`}} />
      </div>
      <p className="type__line" aria-hidden="true">
        <span className="prompt">qi@chen:~$ </span>
        {[...target].map((ch, i) => {
          const t = typed[i];
          const cls =
            t == null
              ? i === typed.length
                ? "is-cur"
                : ""
              : t === ch
                ? "is-ok"
                : "is-bad";
          return (
            <span key={i} className={cls}>
              {ch === " " && cls === "is-bad" ? "·" : ch}
            </span>
          );
        })}
      </p>
      <p className="type__next" aria-hidden="true">
        <span className="dim">next:</span> {next}
      </p>
      {status === "playing" && startAt == null && (
        <p className="type__hint dim">the clock starts on your first key</p>
      )}
      <input
        ref={inputRef}
        className="type__input"
        value={typed}
        onChange={onChange}
        onKeyDown={e => e.key === "Enter" && e.preventDefault()}
        maxLength={target.length}
        disabled={status !== "playing"}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
        aria-label={`Type this command: ${target}`}
      />
    </div>
  );
}
