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

  const initGoogleIdentity = useCallback((clientId: string) => {
    if (isGoogleInitialized.current) return;
    if (typeof window === "undefined" || !window.google?.accounts?.id) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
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

    window.google.accounts.id.prompt((notification) => {
      setIsLoading(false);
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        setStatusMessage(
          "El navegador bloqueó el prompt de Google. Permití ventanas emergentes para continuar."
        );
      }
    });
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

  return {
    isLoading,
    statusMessage,
    googleClientReady,
    handleGoogleSso,
  };
}
