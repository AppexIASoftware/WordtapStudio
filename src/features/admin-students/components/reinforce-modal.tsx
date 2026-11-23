"use client";

import { useState } from "react";
import { AlertCircle, Check, Send, Sparkles, X } from "lucide-react";
import { ApiReinforceTermInput } from "@/services/api";

interface ReinforceOption {
  item_id: string;
  item_kind: string;
  term: string;
  translation: string;
  fail_rate_percent: number;
}

interface ReinforceModalProps {
  studentName: string;
  studentEmail: string;
  terms: ReinforceOption[];
  onConfirm: (payload: {
    terms: ApiReinforceTermInput[];
    title: string;
    message: string;
  }) => Promise<void>;
  onClose: () => void;
}

export function ReinforceModal({
  studentName,
  studentEmail,
  terms,
  onConfirm,
  onClose,
}: ReinforceModalProps) {
  const [selectedKeys, setSelectedKeys] = useState<string[]>(() =>
    terms.slice(0, 6).map((t) => `${t.item_kind}:${t.item_id}:${t.term}`)
  );
  const [title, setTitle] = useState("Refuerzo recomendado listo para hoy");
  const [message, setMessage] = useState(
    "Programamos términos prioritarios para tu práctica de hoy."
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleKey = (key: string) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSubmit = async () => {
    const picked = terms.filter((t) =>
      selectedKeys.includes(`${t.item_kind}:${t.item_id}:${t.term}`)
    );
    if (picked.length === 0) {
      setError("Selecciona al menos un término para programar el refuerzo.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onConfirm({
        terms: picked.map((p) => ({
          item_id: p.item_id,
          item_kind: p.item_kind,
          term: p.term,
        })),
        title: title.trim(),
        message: message.trim(),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo programar el refuerzo del estudiante."
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl bg-card border border-border-default shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-border-default flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Enviar repaso y notificación
              </h3>
              <p className="text-[11px] text-slate-muted">
                {studentName} · {studentEmail}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-muted hover:text-white hover:bg-card-hover cursor-pointer disabled:opacity-50"
            aria-label="Cerrar confirmación"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <p className="text-xs text-slate-light">
            Los términos seleccionados quedarán pendientes para repaso hoy en la
            aplicación móvil y se enviará un recordatorio al dispositivo del
            estudiante.
          </p>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">
                Términos a reforzar
              </span>
              <span className="font-mono text-[11px] text-slate-muted">
                {selectedKeys.length} seleccionados
              </span>
            </div>

            {terms.length === 0 ? (
              <p className="p-3 rounded-xl bg-canvas border border-border-default text-xs text-slate-muted">
                Este estudiante no tiene términos registrados para programar.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {terms.map((t) => {
                  const key = `${t.item_kind}:${t.item_id}:${t.term}`;
                  const active = selectedKeys.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => toggleKey(key)}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                        active
                          ? "bg-amber-500/10 border-amber-500/40 text-white"
                          : "bg-canvas border-border-default text-slate-muted hover:text-white"
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-semibold truncate block">
                          {t.term}
                        </span>
                        <span className="text-[11px] text-slate-muted truncate block">
                          {t.translation || "Sin traducción"} · {t.fail_rate_percent}% fallos
                        </span>
                      </div>
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                          active
                            ? "bg-amber-400 text-canvas"
                            : "border border-border-default"
                        }`}
                      >
                        {active && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-white block">
              Título del aviso
            </label>
            <input
              type="text"
              value={title}
              disabled={isSubmitting}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-canvas border border-border-default text-xs text-white outline-none focus:border-purple-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-white block">
              Mensaje
            </label>
            <textarea
              rows={2}
              value={message}
              disabled={isSubmitting}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-canvas border border-border-default text-xs text-white outline-none focus:border-purple-500 resize-none"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-border-default bg-card-hover/30 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl bg-canvas border border-border-default text-xs font-semibold text-slate-light hover:text-white cursor-pointer disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={isSubmitting || terms.length === 0}
            onClick={() => void handleSubmit()}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-canvas text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSubmitting ? "Enviando..." : "Programar y notificar"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
