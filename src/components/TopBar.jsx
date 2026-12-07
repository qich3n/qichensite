import {useEffect, useState} from "react";

const LINKS = ["about", "work", "projects", "stack", "contact"];

export default function TopBar({onOpenTerminal}) {
  const [active, setActive] = useState("");

  useEffect(() => {
    const els = LINKS.map(id => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => e.isIntersecting && setActive(e.target.id));
      },
      {rootMargin: "-45% 0px -50% 0px"}
    );
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <nav className="topbar" aria-label="Main">
      <a href="#top" className="topbar__home">
        <span className="accent">qi@chen</span>:~
        <span className="sr-only"> (back to top)</span>
      </a>
      <ul className="topbar__links">
        {LINKS.map(id => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? "true" : undefined}
            >
              ~/{id}
            </a>
          </li>
        ))}
      </ul>
      <button className="topbar__term" onClick={onOpenTerminal}>
        <span aria-hidden="true">&gt;_</span>
        <span className="topbar__term-label">terminal</span>
        <kbd>/</kbd>
      </button>
    </nav>
  );
}
