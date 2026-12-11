import {useSyncExternalStore} from "react";

// A tiny external store: get / set / subscribe, plus a React hook.
// Selectors passed to useStore must return stable values (primitives or
// objects that only change identity when the state changes).
export function createStore(initial) {
  let state = initial;
  const subs = new Set();
  return {
    get: () => state,
    set(patch) {
      const next =
        typeof patch === "function" ? patch(state) : {...state, ...patch};
      if (next === state) return;
      state = next;
      subs.forEach(fn => fn());
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    }
  };
}

export function useStore(store, selector = s => s) {
  const read = () => selector(store.get());
  return useSyncExternalStore(store.subscribe, read, read);
}

export const local = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* private mode or full storage: the site still works */
    }
  }
};
