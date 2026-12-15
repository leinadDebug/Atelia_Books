import { useSyncExternalStore } from 'react';

/**
 * Minimal external store (no dependency). `useStore` subscribes to a slice; the selector must
 * return a stable reference (a field, not a freshly built array).
 */
export function createStore<S>(initial: S) {
  const listeners = new Set<() => void>();
  let state = initial;

  const getState = (): S => state;

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const set = (patch: Partial<S> | ((s: S) => Partial<S>)) => {
    state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
    listeners.forEach((listener) => listener());
  };

  const useStore = <T,>(selector: (s: S) => T): T =>
    useSyncExternalStore(subscribe, () => selector(state), () => selector(state));

  return { getState, set, subscribe, useStore };
}
