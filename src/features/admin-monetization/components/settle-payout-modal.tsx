"use client";

import { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import {
  settleMonetizationOrderApi,
  settleMonetizationTeacherApi,
} from "@/services/api/monetization";
import { formatPen } from "../utils/payments-helpers";

export interface SettlePayoutTarget {
  type: "order" | "teacher";
  id: string;
  title: string;
  subtitle?: string;
  amountCents: number;
}

interface SettlePayoutModalProps {
  target: SettlePayoutTarget | null;
  onClose: () => void;
  onSettled: (count: number) => Promise<void> | void;
}

export function SettlePayoutModal({
  target,
  onClose,
  onSettled,
}: SettlePayoutModalProps) {
  const [reference, setReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!target) return null;

  const handleConfirm = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    const res =
      target.type === "order"
        ? await settleMonetizationOrderApi(target.id, reference.trim())
        : await settleMonetizationTeacherApi(target.id, reference.trim());
    setSubmitting(false);
    if (res.error || !res.data) {
      setError(res.error || "No se pudo registrar la liquidación.");
      return;
    }
    setReference("");
    await onSettled(res.data.settled_count);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-2xl bg-card border border-border-default p-6 shadow-card-soft space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-brand" />
              <span>Registrar Liquidación Manual</span>
            </h3>
            <p className="text-xs text-slate-muted mt-1">{target.title}</p>
            {target.subtitle && (
              <p className="text-[11px] text-slate-400">{target.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors"
            aria-label="Cerrar"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-canvas border border-border-default flex items-center justify-between">
          <span className="text-xs text-slate-400">Monto a transferir al docente</span>
          <strong className="text-base font-black font-mono text-emerald-brand">
            {formatPen(target.amountCents)}
          </strong>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[11px] text-slate-subtle">
            Referencia de transferencia manual (opcional):
          </label>
          <input
            type="text"
            maxLength={120}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Ej. Yape / BCP / PayPal #OP-1042"
            className="w-full bg-canvas border border-border-default rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-brand focus:outline-none"
          />
        </div>

        {error && (
          <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-3.5 py-2 rounded-xl border border-border-default text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="px-4 py-2 rounded-xl bg-emerald-brand text-canvas font-bold text-xs hover:bg-mint-brand transition-colors disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Guardando..." : "Marcar como liquidado"}
          </button>
        </div>
      </div>
    </div>
  );
}
