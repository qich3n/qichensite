import {useState} from "react";
import {
  about,
  work,
  projects,
  strengths,
  tools,
  education,
  profile
} from "../data";
import {useInView, useTypewriter} from "../hooks";
import {GAMES} from "../arcade/games";
import {ACHIEVEMENTS, play, useBest, useUnlocked} from "../arcade/store";
import {setSound, soundStore} from "../arcade/sound";
import {useStore} from "../arcade/createStore";

// Every section opens with a command that types itself when scrolled into view.
export function Section({id, num, title, cmd, children}) {
  const [ref, inView] = useInView({
    threshold: 0.15,
    rootMargin: "0px 0px -10% 0px"
  });
  const [typed, done] = useTypewriter(cmd, inView, {speed: 32});
  return (
    <section id={id} ref={ref} className="section" aria-labelledby={`${id}-h`}>
      <div className="section__head">
        <h2 id={`${id}-h`} className="section__cmd">
          <span className="sr-only">{title}</span>
          <span aria-hidden="true">
            <span className="prompt">qi@chen:~$</span> {typed}
            {inView && !done && <span className="cursor" />}
          </span>
        </h2>
        <span className="section__num" aria-hidden="true">
          {num} / {title.toLowerCase()}
        </span>
      </div>
      <div className={`section__body ${done ? "is-in" : ""}`}>{children}</div>
    </section>
  );
}

export function About() {
  return (
    <Section id="about" num="01" title="About" cmd="cat about.md">
      <div className="about">
        {about.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </Section>
  );
}

export function Work() {
  return (
    <Section id="work" num="02" title="Work" cmd="git log --author=qi --work">
      <ol className="gitlog">
        {work.map((job, i) => (
          <li key={job.hash} className="commit" style={{"--d": `${i * 120}ms`}}>
            <div className="commit__graph" aria-hidden="true">
              *
            </div>
            <div className="commit__body">
              <p className="commit__hash">
                commit {job.hash}
                {i === 0 && <span className="commit__ref"> (most recent)</span>}
              </p>
              <p className="dim">Date: {job.date}</p>
              <div className="commit__msg">
                <span className="logo-tile">
                  <img
                    src={job.logo}
                    alt={`${job.company} logo`}
                    loading="lazy"
                  />
                </span>
                <h3>
                  {job.role} <span className="at">@</span> {job.company}
                </h3>
              </div>
              <ul className="commit__bullets">
                {job.bullets.map((b, j) => (
                  <li key={j}>{b}</li>
                ))}
              </ul>
              <p className="tags">
                {job.tags.map(t => (
                  <span key={t} className="tag">
                    {t}
                  </span>
                ))}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Projects() {
  return (
    <Section id="projects" num="03" title="Projects" cmd="ls ~/projects">
      <ul className="projects">
        {projects.map((p, i) => (
          <li key={p.slug} className="window" style={{"--d": `${i * 90}ms`}}>
            <div className="window__bar" aria-hidden="true">
              <span className="window__dots">
                <i />
                <i />
                <i />
              </span>
              <span>~/projects/{p.slug}</span>
              <span className="window__num">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="window__img">
              <img src={p.image} alt={`${p.name} artwork`} loading="lazy" />
            </div>
            <div className="window__body">
              <h3>{p.name}</h3>
              <p>{p.blurb}</p>
              <a
                className="stretched"
                href={p.url}
                target="_blank"
                rel="noreferrer"
              >
                $ open live site <span aria-hidden="true">↗</span>
                <span className="sr-only">
                  {" "}
                  for {p.name} (opens in a new tab)
                </span>
              </a>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

const BAR_WIDTH = 20;
const filledCells = level => Math.round((level / 100) * BAR_WIDTH);

export function Stack() {
  return (
    <Section id="stack" num="04" title="Stack" cmd="cat stack.txt">
      <div className="stack">
        <div className="bars">
          {strengths.map((s, i) => (
            <div key={s.area} className="bar" style={{"--d": `${i * 150}ms`}}>
              <span className="bar__label">{s.area}</span>
              <span className="bar__track" aria-hidden="true">
                [
                <span className="bar__fill">
                  {"█".repeat(filledCells(s.level))}
                </span>
                <span className="bar__empty">
                  {"░".repeat(BAR_WIDTH - filledCells(s.level))}
                </span>
                ]
              </span>
              <span className="bar__pct">{s.level}%</span>
            </div>
          ))}
        </div>
        <ul className="tools" aria-label="Tools and languages">
          {tools.map(t => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export function Education() {
  return (
    <Section id="education" num="05" title="Education" cmd="cat education.log">
      <ul className="edu">
        {education.map(e => (
          <li key={e.school} className="edu__row">
            <span className="logo-tile">
              <img src={e.logo} alt={`${e.school} logo`} loading="lazy" />
            </span>
            <div>
              <h3>{e.degree}</h3>
              <p className="dim">{e.school}</p>
            </div>
            <p className="edu__date">
              <span className="ok">[ done ]</span> {e.date}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function GameCard({game, i}) {
  const best = useBest(game.id);
  return (
    <li className="cart" style={{"--d": `${i * 90}ms`}}>
      <div className="window__bar" aria-hidden="true">
        <span className="window__dots">
          <i />
          <i />
          <i />
        </span>
        <span>~/arcade/{game.file}</span>
        <span className="window__num">{String(i + 1).padStart(2, "0")}</span>
      </div>
      <pre className="cart__screen" aria-hidden="true">
        {game.preview.join("\n")}
      </pre>
      <div className="cart__body">
        <h3>{game.title}</h3>
        <p className="cart__blurb">{game.blurb}</p>
        <p className="cart__meta">
          <span className="dim">{game.controls}</span>
          <span>
            best <b className="accent">{best || "—"}</b>
            {best > 0 && <span className="dim"> {game.scoreLabel}</span>}
          </span>
        </p>
        <button className="cart__play" onClick={() => play(game.id)}>
          <span aria-hidden="true">▶ </span>play
          <span className="sr-only"> {game.title}</span>
        </button>
      </div>
    </li>
  );
}

function Trophies() {
  const unlocked = useUnlocked();
  const soundOn = useStore(soundStore, s => s.on);
  const got = ACHIEVEMENTS.filter(a => unlocked[a.id]).length;
  const total = ACHIEVEMENTS.length;
  return (
    <div className="trophies">
      <div className="trophies__head">
        <h3>
          trophies{" "}
          <span className="dim">
            {got}/{total}
          </span>
        </h3>
        <span className="trophies__bar" aria-hidden="true">
          [<span className="accent">{"█".repeat(got)}</span>
          <span className="bar__empty">{"░".repeat(total - got)}</span>]
        </span>
        <button
          className="link-btn trophies__sound"
          onClick={() => setSound(!soundOn)}
          aria-pressed={soundOn}
        >
          ♪ sound: {soundOn ? "on" : "off"}
        </button>
      </div>
      <ul className="trophies__grid">
        {ACHIEVEMENTS.map(a => {
          const has = !!unlocked[a.id];
          return (
            <li key={a.id} className={`trophy ${has ? "is-got" : ""}`}>
              <span className="trophy__icon" aria-hidden="true">
                {has ? a.icon : "?"}
              </span>
              <span className="trophy__text">
                <b>{a.title}</b>
                <span className="sr-only">
                  {has ? " (unlocked): " : " (locked): "}
                </span>
                <span className="dim">{has ? a.desc : a.hint}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="dim trophies__note">
        Scores and trophies are saved in this browser only.
      </p>
    </div>
  );
}

export function Arcade() {
  return (
    <Section id="arcade" num="06" title="Arcade" cmd="ls ~/arcade">
      <p className="arcade__lead">
        Things to do here besides reading. Four small games I built for this
        site, plus a few secrets hidden around the page.
      </p>
      <ul className="carts">
        {GAMES.map((g, i) => (
          <GameCard key={g.id} game={g} i={i} />
        ))}
      </ul>
      <Trophies />
    </Section>
  );
}

export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };
  const rows = [
    ["github", profile.github.replace("https://", ""), profile.github],
    ["linkedin", "linkedin.com/in/qi-chen", profile.linkedin],
    ["resume", "open in google drive", profile.resume]
  ];
  return (
    <Section id="contact" num="07" title="Contact" cmd="./contact.sh">
      <div className="contact">
        <p className="contact__lead">
          Let's build <span className="glow">something.</span>
        </p>
        <p className="dim">
          {profile.openToWork
            ? "I'm open to software engineering roles. My inbox is open too."
            : "My inbox is always open."}
        </p>
        <div className="contact__email">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <button className="btn btn--ghost" onClick={copy} aria-live="polite">
            {copied ? "copied ✓" : "copy"}
          </button>
        </div>
        <dl className="contact__links">
          {rows.map(([k, label, href]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>
                <a href={href} target="_blank" rel="noreferrer">
                  {label} <span aria-hidden="true">↗</span>
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
