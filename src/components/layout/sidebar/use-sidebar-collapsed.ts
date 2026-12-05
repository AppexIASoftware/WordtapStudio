"use client";

import { useSyncExternalStore } from "react";

const SIDEBAR_STORAGE_KEY = "wordtap_studio_sidebar_collapsed";
const SIDEBAR_STORAGE_EVENT = "wordtap-sidebar-collapsed-change";

function subscribeSidebarCollapsed(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(SIDEBAR_STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SIDEBAR_STORAGE_EVENT, callback);
  };
}

function getSidebarCollapsedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setSidebarCollapsedStorage(next: boolean): void {
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    window.dispatchEvent(new Event(SIDEBAR_STORAGE_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

/** Sincroniza el estado colapsado del sidebar con localStorage de forma segura para SSR. */
export function useSidebarCollapsed(): boolean {
  return useSyncExternalStore(
    subscribeSidebarCollapsed,
    getSidebarCollapsedSnapshot,
    () => false
  );
}
