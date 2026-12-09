"use client";

import { AlertTriangle, FileText, X } from "lucide-react";

interface PublishConfirmModalProps {
  open: boolean;
  slugLabel: string;
  title: string;
  isSubmitting: boolean;
  errorMsg: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function PublishConfirmModal({
  open,
  slugLabel,
  title,
  isSubmitting,
  errorMsg,
  onClose,
  onConfirm,
}: PublishConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-card border border-border-default rounded-3xl p-6 text-xs space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-default pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-emerald-brand/10 text-emerald-brand">
              <FileText size={16} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Publicar documento legal</h3>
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

        <p className="text-slate-300 leading-relaxed">
          Se publicará una nueva versión vigente de <strong className="text-white">{slugLabel}</strong>
          {title ? (
            <>
              {" "}
              («<span className="text-white">{title}</span>»)
            </>
          ) : null}
          . La versión anterior dejará de estar vigente y la app pedirá aceptar la nueva a las personas usuarias.
        </p>

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-start gap-2 text-[11px]">
            <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border-default">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-3.5 py-2 rounded-xl text-slate-muted hover:text-white font-semibold cursor-pointer transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl font-bold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed bg-emerald-brand text-canvas hover:bg-mint-brand"
          >
            {isSubmitting ? "Publicando..." : "Publicar versión"}
          </button>
        </div>
      </div>
    </div>
  );
}
