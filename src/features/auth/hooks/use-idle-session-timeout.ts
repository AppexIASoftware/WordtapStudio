"use client";

import { useEffect, useRef } from "react";

/** Inactividad maxima en Wordtap Studio: vencida la ventana, la sesion se cierra. */
export const SESSION_IDLE_TIMEOUT_MS = 60 * 60 * 1000;

const LAST_ACTIVITY_KEY = "wordtap_studio_last_activity_at";
const ACTIVITY_EVENTS = ["pointerdown", "keydown", "touchstart", "mousemove"] as const;
const ACTIVITY_EVENT_THROTTLE_MS = 1_000;
const ACTIVITY_WRITE_THROTTLE_MS = 5_000;

/** Marca actividad ahora; se llama al iniciar sesion para abrir la ventana de inactividad. */
export function markSessionActivity(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
  } catch {
    // Storage no disponible: el timer en memoria sigue operando en esta pestaña.
  }
}

function readLastActivityAt(): number | null {
  try {
    const raw = window.localStorage.getItem(LAST_ACTIVITY_KEY);
    const ts = raw ? Number(raw) : NaN;
    return Number.isFinite(ts) ? ts : null;
  } catch {
    return null;
  }
}

interface UseIdleSessionTimeoutOptions {
  enabled: boolean;
  onTimeout: () => void;
}

/**
 * Cierra la sesion tras SESSION_IDLE_TIMEOUT_MS sin actividad del usuario.
 * La actividad se comparte entre pestañas via localStorage (evento storage) y
 * al reabrir el navegador se valida la ultima actividad guardada: si ya vencio,
 * el timeout dispara de inmediato en vez de resucitar la sesion.
 */
export function useIdleSessionTimeout({ enabled, onTimeout }: UseIdleSessionTimeoutOptions) {
  const onTimeoutRef = useRef(onTimeout);
  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    let timer: number | undefined;
    let fired = false;
    let lastActivityAt = readLastActivityAt() ?? Date.now();
    let lastEventAt = 0;
    let lastWriteAt = 0;

    const fireTimeout = () => {
      if (fired) return;
      fired = true;
      onTimeoutRef.current();
    };

    const schedule = () => {
      window.clearTimeout(timer);
      const remaining = SESSION_IDLE_TIMEOUT_MS - (Date.now() - lastActivityAt);
      if (remaining <= 0) {
        fireTimeout();
        return;
      }
      timer = window.setTimeout(fireTimeout, remaining);
    };

    const recordActivity = (ts: number) => {
      lastActivityAt = ts;
      schedule();
      if (ts - lastWriteAt >= ACTIVITY_WRITE_THROTTLE_MS) {
        lastWriteAt = ts;
        try {
          window.localStorage.setItem(LAST_ACTIVITY_KEY, String(ts));
        } catch {
          // Storage no disponible: alcanza con el timer en memoria.
        }
      }
    };

    const onActivity = () => {
      const now = Date.now();
      if (now - lastEventAt < ACTIVITY_EVENT_THROTTLE_MS) return;
      lastEventAt = now;
      recordActivity(now);
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key !== LAST_ACTIVITY_KEY || !event.newValue) return;
      const ts = Number(event.newValue);
      if (!Number.isFinite(ts)) return;
      lastActivityAt = ts;
      schedule();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") schedule();
    };

    if (readLastActivityAt() === null) {
      lastWriteAt = lastActivityAt;
      try {
        window.localStorage.setItem(LAST_ACTIVITY_KEY, String(lastActivityAt));
      } catch {
        // Storage no disponible: alcanza con el timer en memoria.
      }
    }
    schedule();

    ACTIVITY_EVENTS.forEach((eventName) =>
      window.addEventListener(eventName, onActivity, { passive: true }),
    );
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      ACTIVITY_EVENTS.forEach((eventName) => window.removeEventListener(eventName, onActivity));
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.clearTimeout(timer);
    };
  }, [enabled]);
}
