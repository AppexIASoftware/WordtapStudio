"use client";

import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

export const CONFIRM_ACTION_VARIANT = {
  DESTRUCTIVE: "destructive",
  WARNING: "warning",
  SUCCESS: "success",
} as const;

export type ConfirmActionVariant =
  (typeof CONFIRM_ACTION_VARIANT)[keyof typeof CONFIRM_ACTION_VARIANT];

interface ConfirmActionModalProps {
  isOpen: boolean;
  title: string;
  entityLabel?: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  submittingLabel?: string;
  variant?: ConfirmActionVariant;
  isSubmitting?: boolean;
  errorMsg?: string | null;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
}

const VARIANT_META: Record<
  ConfirmActionVariant,
  { confirmClass: string; accentClass: string; icon: ReactNode }
> = {
  [CONFIRM_ACTION_VARIANT.DESTRUCTIVE]: {
    confirmClass: "bg-rose-600 hover:bg-rose-500 text-white",
    accentClass: "bg-rose-500/10 text-rose-400",
    icon: <AlertTriangle size={16} />,
  },
  [CONFIRM_ACTION_VARIANT.WARNING]: {
    confirmClass: "bg-amber-500 hover:bg-amber-400 text-canvas",
    accentClass: "bg-amber-500/10 text-amber-400",
    icon: <AlertTriangle size={16} />,
  },
  [CONFIRM_ACTION_VARIANT.SUCCESS]: {
    confirmClass: "bg-emerald-brand hover:bg-mint-brand text-canvas",
    accentClass: "bg-emerald-brand/10 text-emerald-brand",
    icon: <CheckCircle2 size={16} />,
  },
};

/**
 * Modal de confirmación para acciones destructivas y cambios de estado.
 * Muestra la entidad afectada, el impacto, bloquea botones durante el envío
 * y deja el error visible dentro del propio modal sin cerrarlo.
 */
export function ConfirmActionModal({
  isOpen,
  title,
  entityLabel,
  description,
  confirmLabel,
  cancelLabel = "Cancelar",
  submittingLabel = "Aplicando...",
  variant = CONFIRM_ACTION_VARIANT.DESTRUCTIVE,
  isSubmitting = false,
  errorMsg = null,
  onClose,
  onConfirm,
}: ConfirmActionModalProps) {
  if (!isOpen) return null;

  const meta = VARIANT_META[variant];

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-[70] flex items-center justify-center p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md bg-card border border-border-default rounded-3xl p-6 text-xs space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-default pb-3">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${meta.accentClass}`}>
              {meta.icon}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{title}</h3>
              <p className="text-[11px] text-slate-muted">Confirmación de seguridad</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Cerrar"
            className="w-7 h-7 rounded-lg bg-canvas text-slate-muted hover:text-white flex items-center justify-center cursor-pointer transition-colors disabled:opacity-50"
          >
            <X size={15} />
          </button>
        </div>

        {entityLabel ? (
          <div className="p-3 rounded-xl bg-canvas border border-border-default font-bold text-white break-words">
            {entityLabel}
          </div>
        ) : null}

        <p className="text-slate-300 leading-relaxed">{description}</p>

        {errorMsg ? (
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-start gap-2 text-[11px]">
            <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border-default">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-3.5 py-2 rounded-xl text-slate-muted hover:text-white font-semibold cursor-pointer transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => void onConfirm()}
            disabled={isSubmitting}
            className={`px-4 py-2 rounded-xl font-bold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${meta.confirmClass}`}
          >
            {isSubmitting ? submittingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
