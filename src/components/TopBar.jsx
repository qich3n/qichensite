import {useEffect, useRef, useState} from "react";
import {unlock} from "../arcade/store";

const LINKS = ["about", "work", "projects", "stack", "arcade", "contact"];
const ALL_SECTIONS = [
  "about",
  "work",
  "projects",
  "stack",
  "education",
  "arcade",
  "contact"
];

export default function TopBar({onOpenTerminal}) {
  const [active, setActive] = useState("");
  const progressRef = useRef(null);

  // Highlight the section you're in; visiting all of them earns a trophy.
  useEffect(() => {
    const seen = new Set();
    const els = ["top", ...ALL_SECTIONS]
      .map(id => document.getElementById(id))
      .filter(Boolean);
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          const id = e.target.id;
          if (id === "top") {
            setActive("");
            return;
          }
          if (LINKS.includes(id)) setActive(id);
          seen.add(id);
          if (seen.size === ALL_SECTIONS.length) unlock("explorer");
        });
      },
      {rootMargin: "-45% 0px -50% 0px"}
    );
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Reading progress along the bottom edge of the bar.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (progressRef.current)
        progressRef.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, {passive: true});
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <nav className="topbar" aria-label="Main">
      <a href="#top" className="topbar__home">
        <span className="accent">qi@chen</span>:~
        <span className="sr-only"> (back to top)</span>
      </a>
      <ul className="topbar__links">
        {LINKS.map(id => (
          <li key={id} className={`topbar__link--${id}`}>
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
      <span className="topbar__progress" ref={progressRef} aria-hidden="true" />
    </nav>
  );
}
