import {useEffect, useRef, useState} from "react";

export function useReducedMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

// True once the element has scrolled into view (stays true).
export function useInView(options = {threshold: 0.2}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  return [ref, inView];
}

// Types `text` out once `start` is true. Returns [shown, done].
export function useTypewriter(text, start, {speed = 38, delay = 0} = {}) {
  const reduced = useReducedMotion();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    if (reduced) {
      setCount(text.length);
      return;
    }
    let i = 0;
    let timer = setTimeout(function tick() {
      i += 1;
      setCount(i);
      if (i < text.length) timer = setTimeout(tick, speed);
    }, delay);
    return () => clearTimeout(timer);
  }, [text, start, speed, delay, reduced]);
  return [text.slice(0, count), count >= text.length];
}

const KONAMI = [
  "arrowup",
  "arrowup",
  "arrowdown",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowleft",
  "arrowright",
  "b",
  "a"
];

// Calls onCode when the Konami code is typed (outside of text fields).
export function useKonami(onCode) {
  useEffect(() => {
    let recent = [];
    const onKey = e => {
      if (/input|textarea|select/i.test(e.target.tagName)) return;
      recent = [...recent, e.key.toLowerCase()].slice(-KONAMI.length);
      if (recent.join() === KONAMI.join()) {
        recent = [];
        onCode();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCode]);
}
