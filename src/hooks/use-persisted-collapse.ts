"use client";

import { useCallback, useSyncExternalStore } from "react";

const COLLAPSE_CHANGE_EVENT = "wordtap-collapse-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(COLLAPSE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(COLLAPSE_CHANGE_EVENT, callback);
  };
}

function readPersistedBoolean(storageKey: string, fallback: boolean): boolean {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw === "true") return true;
    if (raw === "false") return false;
  } catch {
    // Ignore storage access errors in restricted/private browser modes.
  }
  return fallback;
}

/** SSR-safe persisted collapse state synced via localStorage and useSyncExternalStore. */
export function usePersistedCollapse(storageKey: string, defaultCollapsed = false) {
  const collapsed = useSyncExternalStore(
    subscribe,
    () => readPersistedBoolean(storageKey, defaultCollapsed),
    () => defaultCollapsed
  );

  const toggle = useCallback(() => {
    const next = !readPersistedBoolean(storageKey, defaultCollapsed);
    try {
      window.localStorage.setItem(storageKey, String(next));
    } catch {
      // Ignore quota/permission errors.
    }
    window.dispatchEvent(new Event(COLLAPSE_CHANGE_EVENT));
  }, [storageKey, defaultCollapsed]);

  return [collapsed, toggle] as const;
}
