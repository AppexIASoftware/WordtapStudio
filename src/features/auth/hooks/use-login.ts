"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "../auth-context";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const GOOGLE_UNAVAILABLE_MESSAGE =
  "No se pudo cargar el acceso con Google. Recargá la página para volver a intentarlo.";

export function useLogin() {
  const { loginWithGoogleToken } = useAuth();
  const loginRef = useRef(loginWithGoogleToken);
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const submissionPending = useRef(false);
  const [googleButtonMounted, setGoogleButtonMounted] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(
    GOOGLE_CLIENT_ID ? null : GOOGLE_UNAVAILABLE_MESSAGE
  );

  useEffect(() => {
    loginRef.current = loginWithGoogleToken;
  }, [loginWithGoogleToken]);

  const handleGoogleLoadError = () => setStatusMessage(GOOGLE_UNAVAILABLE_MESSAGE);

  const renderGoogleButton = () => {
    const container = googleButtonRef.current;
    const googleIdentity = window.google?.accounts?.id;
    if (!container || container.childElementCount > 0) return;
    if (!GOOGLE_CLIENT_ID || !googleIdentity) {
      handleGoogleLoadError();
      return;
    }

    googleIdentity.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: async ({ credential }) => {
        if (!credential || submissionPending.current) return;
        submissionPending.current = true;
        setStatusMessage("Estamos verificando tu cuenta de Google…");
        try {
          const result = await loginRef.current(credential);
          if (!result.success) {
            setStatusMessage(`Error: ${result.error ?? "No se pudo completar el acceso con Google."}`);
          }
        } catch {
          setStatusMessage("No se pudo completar el acceso con Google. Volvé a intentarlo.");
        } finally {
          submissionPending.current = false;
        }
      },
    });

    googleIdentity.renderButton(container, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      width: container.clientWidth,
    });
    setGoogleButtonMounted(true);
  };

  return {
    googleButtonRef,
    googleButtonMounted,
    statusMessage,
    renderGoogleButton,
    handleGoogleLoadError,
  };
}
