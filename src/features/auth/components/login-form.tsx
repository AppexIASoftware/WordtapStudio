"use client";

import Script from "next/script";
import { useLogin } from "../hooks/use-login";
import {
  ShieldCheck,
  Sparkles,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
} from "lucide-react";

export function LoginForm() {
  const {
    googleButtonRef,
    googleButtonMounted,
    statusMessage,
    renderGoogleButton,
    handleGoogleLoadError,
  } = useLogin();

  const isSuspended =
    statusMessage?.toLowerCase().includes("suspend") ||
    statusMessage?.toLowerCase().includes("inactiv");
  const isErrorMessage =
    isSuspended ||
    statusMessage?.toLowerCase().includes("error") ||
    statusMessage?.toLowerCase().includes("bloqueó") ||
    statusMessage?.toLowerCase().includes("denegad") ||
    statusMessage?.toLowerCase().includes("falló") ||
    statusMessage?.toLowerCase().startsWith("no se pudo");

  return (
    <div className="bg-card border border-border-default rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 relative overflow-hidden backdrop-blur-xl">
      {/* Barra superior de acento */}
      <div className="h-1 w-full bg-gradient-to-r from-emerald-brand via-mint-brand to-emerald-dark absolute top-0 left-0" />

      {/* Cabecera */}
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-sm sm:text-base font-bold text-white">Acceso Institucional</h2>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-brand/10 text-emerald-brand border border-emerald-brand/30 flex items-center gap-1 font-semibold">
            <LockKeyhole className="w-2.5 h-2.5" />
            Acceso Seguro
          </span>
        </div>
        <p className="text-[11px] text-slate-muted mt-1 leading-relaxed">
          Ingreso restringido a docentes, moderadores y personal autorizados en el sistema.
        </p>
      </div>

      {/* Banner de autenticación delegada */}
      <div className="p-3 rounded-2xl bg-canvas/80 border border-border-default space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-brand flex-shrink-0" />
          <span>Autenticación institucional oficial</span>
        </div>
        <p className="text-[10.5px] text-slate-muted leading-relaxed">
          Iniciá sesión directamente con tu cuenta autorizada de Google para ingresar a tu panel correspondiente.
        </p>
      </div>

      {/* Mensaje de estado dinámico */}
      {statusMessage && (
        <div
          role="status"
          className={`p-3 rounded-2xl border text-xs font-medium flex items-start gap-2.5 transition-all ${
            isSuspended
              ? "bg-rose-500/15 border-rose-500/40 text-rose-200"
              : isErrorMessage
              ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
              : "bg-emerald-brand/10 border-emerald-brand/30 text-emerald-brand"
          }`}
        >
          {isSuspended ? (
            <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
          ) : isErrorMessage ? (
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
          ) : (
            <Sparkles className="w-4 h-4 text-emerald-brand flex-shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            {isSuspended && (
              <p className="font-bold text-rose-300 text-xs">
                Acceso Bloqueado • Cuenta Suspendida
              </p>
            )}
            <p className="leading-relaxed text-[11px]">{statusMessage}</p>
          </div>
        </div>
      )}

      {/* Sección principal de inicio de sesión con Google */}
      <div className="relative mx-auto min-h-[42px] w-full max-w-[362px]">
        <div
          ref={googleButtonRef}
          className="flex min-h-[42px] w-full justify-center rounded border border-transparent bg-card [color-scheme:only_light] dark:border-[#3c4043]"
        />

        {!googleButtonMounted && !statusMessage && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-px rounded bg-slate-200 motion-safe:animate-pulse dark:bg-slate-800"
          />
        )}
      </div>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={renderGoogleButton}
        onError={handleGoogleLoadError}
      />

      {/* Aviso de seguridad y cumplimiento institucional */}
      <div className="pt-2 border-t border-border-default/60 flex items-center justify-center gap-1.5 text-[10px] text-slate-subtle text-center">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-brand flex-shrink-0" />
        <span>Acceso institucional protegido • Conexión cifrada de extremo a extremo</span>
      </div>
    </div>
  );
}
