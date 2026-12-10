"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../auth-context";

export function useLogin() {
  const auth = useAuth();
  const authRef = useRef(auth);
  useEffect(() => {
    authRef.current = auth;
  }, [auth]);

  const isGoogleInitialized = useRef(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [googleClientReady, setGoogleClientReady] = useState(false);
  const [promptSuppressed, setPromptSuppressed] = useState(false);
  const promptPendingRef = useRef(false);
  const promptTimeoutRef = useRef<number | null>(null);

  const initGoogleIdentity = useCallback((clientId: string) => {
    if (isGoogleInitialized.current) return;
    if (typeof window === "undefined" || !window.google?.accounts?.id) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        promptPendingRef.current = false;
        if (response.credential) {
          setIsLoading(true);
          setStatusMessage("Validando credenciales con WordtapAPI...");
          const res = await authRef.current.loginWithGoogleToken(response.credential);
          setIsLoading(false);
          if (!res.success) {
            setStatusMessage(`Error: ${res.error}`);
          }
        }
      },
    });
    isGoogleInitialized.current = true;
  }, []);

  const handleGoogleSso = () => {
    if (isLoading) return;

    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

    if (!clientId) {
      setStatusMessage("Falta configurar NEXT_PUBLIC_GOOGLE_CLIENT_ID en .env.local.");
      return;
    }

    if (typeof window === "undefined" || !window.google?.accounts?.id) {
      setStatusMessage("Cargando servicios de Google, reintenta en unos segundos...");
      return;
    }

    initGoogleIdentity(clientId);

    setIsLoading(true);
    setStatusMessage("Abriendo diálogo de Google Workspace...");

    promptPendingRef.current = true;
    window.google.accounts.id.prompt((notification) => {
      promptPendingRef.current = false;
      setIsLoading(false);
      if (
        notification.isDismissedMoment() &&
        notification.getDismissedReason() !== "credential_returned"
      ) {
        setPromptSuppressed(true);
      }
    });

    promptTimeoutRef.current = window.setTimeout(() => {
      if (!promptPendingRef.current) return;
      promptPendingRef.current = false;
      setIsLoading(false);
      setPromptSuppressed(true);
    }, 3000);
  };

  const renderGoogleButton = useCallback(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || typeof window === "undefined" || !window.google?.accounts?.id) return;

    initGoogleIdentity(clientId);

    const container = document.getElementById("google-signin-container");
    if (!container) return;

    if (container.childElementCount === 0) {
      window.google.accounts.id.renderButton(container, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: 360,
      });
    }

    setGoogleClientReady(true);
  }, [initGoogleIdentity]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (window.google?.accounts?.id) {
      queueMicrotask(() => renderGoogleButton());
      return;
    }

    const script = document.querySelector<HTMLScriptElement>(
      'script[src*="accounts.google.com/gsi/client"]'
    );
    if (script) {
      const handleLoad = () => renderGoogleButton();
      script.addEventListener("load", handleLoad);
      return () => script.removeEventListener("load", handleLoad);
    }
  }, [renderGoogleButton]);

  const [gisLoadTimedOut, setGisLoadTimedOut] = useState(false);

  useEffect(() => {
    if (googleClientReady || typeof window === "undefined") return;
    if (!["localhost", "127.0.0.1"].includes(window.location.hostname)) return;
    const timer = window.setTimeout(() => setGisLoadTimedOut(true), 5000);
    return () => window.clearTimeout(timer);
  }, [googleClientReady]);

  const showLocalOriginHint =
    typeof window !== "undefined" &&
    ["localhost", "127.0.0.1"].includes(window.location.hostname) &&
    !statusMessage &&
    (promptSuppressed || gisLoadTimedOut);

  useEffect(() => {
    return () => {
      if (promptTimeoutRef.current) window.clearTimeout(promptTimeoutRef.current);
    };
  }, []);

  return {
    isLoading,
    statusMessage,
    googleClientReady,
    promptSuppressed,
    showLocalOriginHint,
    handleGoogleSso,
  };
}
